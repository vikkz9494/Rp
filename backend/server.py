import asyncio
import hashlib
import hmac
import io
import logging
import os
import time
import uuid
from contextlib import suppress
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Literal

import requests
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, FastAPI, File, Header, HTTPException, Request, UploadFile
from fastapi.responses import Response
from motor.motor_asyncio import AsyncIOMotorClient
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from pydantic import BaseModel, Field, field_validator
from pymongo import ASCENDING, DESCENDING, IndexModel, ReturnDocument
from starlette.middleware.cors import CORSMiddleware

from job_utils import CATEGORIES, dedupe_key, normalize_category, parse_date, parse_workbook
from seed_data import CAT_CODES, SEED_TEXT

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

client = AsyncIOMotorClient(os.environ["MONGO_URL"])
db = client[os.environ["DB_NAME"]]
ADMIN_PIN = os.environ["ADMIN_PIN"]
TOKEN_SECRET = os.environ["EDIT_TOKEN_SECRET"].encode()
TOKEN_TTL = 12 * 3600
APP_NAME = "rp-mechanical"
STORAGE_BASE = (os.environ.get("INTEGRATION_PROXY_URL") or "").strip() or "https://integrations.emergentagent.com"
STORAGE_URL = STORAGE_BASE.rstrip("/") + "/objstore/api/v1/storage"
EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY")
storage_key = None

logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(name)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

INDEXES: dict[str, list[IndexModel]] = {
    "jobs": [
        IndexModel([("id", ASCENDING)], name="id", unique=True),
        IndexModel([("job_no", DESCENDING)], name="job_no_desc"),
        IndexModel([("date", DESCENDING)], name="date_desc"),
        IndexModel([("dedupe_key", ASCENDING)], name="dedupe_key"),
    ],
    "files": [IndexModel([("storage_path", ASCENDING)], name="storage_path", unique=True)],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


app = FastAPI()
api = APIRouter(prefix="/api")


# ---------- storage ----------
def init_storage(force: bool = False):
    global storage_key
    if storage_key and not force:
        return storage_key
    resp = requests.post(f"{STORAGE_URL}/init", json={"emergent_key": EMERGENT_KEY}, timeout=30)
    resp.raise_for_status()
    storage_key = resp.json()["storage_key"]
    return storage_key


def put_object(path: str, data: bytes, content_type: str) -> dict:
    resp = requests.put(f"{STORAGE_URL}/objects/{path}",
                        headers={"X-Storage-Key": init_storage(), "Content-Type": content_type},
                        data=data, timeout=120)
    if resp.status_code == 404:
        resp = requests.put(f"{STORAGE_URL}/objects/{path}",
                            headers={"X-Storage-Key": init_storage(True), "Content-Type": content_type},
                            data=data, timeout=120)
    resp.raise_for_status()
    return resp.json()


def get_object(path: str):
    resp = requests.get(f"{STORAGE_URL}/objects/{path}", headers={"X-Storage-Key": init_storage()}, timeout=60)
    resp.raise_for_status()
    return resp.content, resp.headers.get("Content-Type", "application/octet-stream")


# ---------- auth (PIN) ----------
def make_token():
    exp = int(time.time()) + TOKEN_TTL
    sig = hmac.new(TOKEN_SECRET, str(exp).encode(), hashlib.sha256).hexdigest()
    return f"{exp}.{sig}", exp


def require_edit(x_edit_token: str = Header(None)):
    try:
        exp_s, sig = (x_edit_token or "").split(".", 1)
        good = hmac.new(TOKEN_SECRET, exp_s.encode(), hashlib.sha256).hexdigest()
        if hmac.compare_digest(sig, good) and int(exp_s) > time.time():
            return True
    except ValueError:
        pass
    raise HTTPException(status_code=401, detail="PIN required. Please unlock editing.")


pin_failures: dict[str, list[float]] = {}


class PinIn(BaseModel):
    pin: str = Field(min_length=1, max_length=20)


@api.post("/auth/pin")
async def unlock(body: PinIn, request: Request):
    ip = request.headers.get("x-forwarded-for", request.client.host if request.client else "?").split(",")[-1].strip()
    now = time.time()
    fails = [t for t in pin_failures.get(ip, []) if now - t < 600]
    recent_all = sum(1 for v in pin_failures.values() for t in v if now - t < 600)
    if len(fails) >= 5 or recent_all >= 30:
        raise HTTPException(status_code=429, detail="Too many wrong attempts. Try again in 10 minutes.")
    if not hmac.compare_digest(body.pin.encode(), ADMIN_PIN.encode()):
        fails.append(now)
        pin_failures[ip] = fails
        left = 5 - len(fails)
        raise HTTPException(status_code=401, detail=f"Wrong PIN. {left} attempt{'s' if left != 1 else ''} left.")
    pin_failures.pop(ip, None)
    token, exp = make_token()
    return {"token": token, "expires_at": exp}


@api.get("/auth/check")
async def check(_: bool = Depends(require_edit)):
    return {"ok": True}


# ---------- jobs ----------
class JobIn(BaseModel):
    date: str
    area: str = Field(min_length=1, max_length=80)
    unit: str = Field("", max_length=120)
    category: str
    work_type: Literal["Breakdown", "Planned", ""] = ""
    description: str = Field(min_length=3, max_length=1000)
    remarks: str = Field("", max_length=2000)
    spares: str = Field("", max_length=1000)
    cost: float = Field(0, ge=0, le=1e9)
    photo_path: str = Field("", max_length=300)

    @field_validator("date")
    @classmethod
    def valid_date(cls, v):
        iso = parse_date(v)
        if not iso:
            raise ValueError("Invalid date")
        return iso

    @field_validator("category")
    @classmethod
    def valid_cat(cls, v):
        return v if v in CATEGORIES else normalize_category(v)

    @field_validator("area", "unit", "description", "remarks", "spares")
    @classmethod
    def strip(cls, v):
        return v.strip()


class Job(JobIn):
    id: str
    job_no: int
    created_at: str
    updated_at: str


def now_iso():
    return datetime.now(timezone.utc).isoformat()


async def next_job_no() -> int:
    doc = await db.counters.find_one_and_update({"_id": "job_no"}, {"$inc": {"seq": 1}},
                                                upsert=True, return_document=ReturnDocument.AFTER)
    return doc["seq"]


async def sync_counter():
    top = await db.jobs.find_one({}, {"job_no": 1}, sort=[("job_no", -1)])
    max_no = top["job_no"] if top else 0
    await db.counters.update_one({"_id": "job_no", "seq": {"$lt": max_no}}, {"$set": {"seq": max_no}})
    await db.counters.update_one({"_id": "job_no"}, {"$setOnInsert": {"seq": max_no}}, upsert=True)


def job_doc(data: JobIn, job_no: int) -> dict:
    ts = now_iso()
    return {**data.model_dump(), "id": str(uuid.uuid4()), "job_no": job_no,
            "dedupe_key": dedupe_key(data.date, data.area, data.description),
            "created_at": ts, "updated_at": ts}


PROJ = {"_id": 0, "dedupe_key": 0, "is_deleted": 0}
LIVE = {"is_deleted": {"$ne": True}}


@api.get("/jobs", response_model=List[Job])
async def list_jobs():
    return await db.jobs.find(LIVE, PROJ).sort("job_no", -1).to_list(20000)


@api.post("/jobs", response_model=Job)
async def create_job(body: JobIn, _: bool = Depends(require_edit)):
    doc = job_doc(body, await next_job_no())
    await db.jobs.insert_one(doc)
    return Job(**doc)


@api.put("/jobs/{job_id}", response_model=Job)
async def update_job(job_id: str, body: JobIn, _: bool = Depends(require_edit)):
    upd = {**body.model_dump(), "dedupe_key": dedupe_key(body.date, body.area, body.description), "updated_at": now_iso()}
    doc = await db.jobs.find_one_and_update({"id": job_id, **LIVE}, {"$set": upd}, projection=PROJ,
                                            return_document=ReturnDocument.AFTER)
    if not doc:
        raise HTTPException(status_code=404, detail="Job not found")
    return Job(**doc)


@api.delete("/jobs/{job_id}")
async def delete_job(job_id: str, _: bool = Depends(require_edit)):
    res = await db.jobs.update_one({"id": job_id, **LIVE}, {"$set": {"is_deleted": True, "updated_at": now_iso()}})
    if not res.modified_count:
        raise HTTPException(status_code=404, detail="Job not found")
    return {"ok": True}


# ---------- photos ----------
IMAGE_TYPES = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}


@api.post("/upload")
async def upload(file: UploadFile = File(...), _: bool = Depends(require_edit)):
    ctype = file.content_type or ""
    if ctype not in IMAGE_TYPES:
        raise HTTPException(status_code=400, detail="Only JPG, PNG or WEBP photos are allowed")
    data = await file.read()
    if len(data) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Photo must be under 10 MB")
    path = f"{APP_NAME}/photos/{uuid.uuid4()}.{IMAGE_TYPES[ctype]}"
    try:
        result = await asyncio.to_thread(put_object, path, data, ctype)
    except Exception as exc:
        logger.error("upload failed: %s", exc)
        raise HTTPException(status_code=502, detail="Photo upload failed, please retry")
    await db.files.insert_one({"id": str(uuid.uuid4()), "storage_path": result["path"],
                               "original_filename": file.filename, "content_type": ctype,
                               "size": result.get("size", len(data)), "is_deleted": False,
                               "created_at": now_iso()})
    return {"path": result["path"]}


@api.get("/files/{path:path}")
async def download(path: str):
    record = await db.files.find_one({"storage_path": path, "is_deleted": False})
    if not record:
        raise HTTPException(status_code=404, detail="File not found")
    data, ctype = await asyncio.to_thread(get_object, path)
    return Response(content=data, media_type=record.get("content_type", ctype),
                    headers={"Cache-Control": "public, max-age=86400"})


# ---------- excel import ----------
@api.post("/import/preview")
async def import_preview(file: UploadFile = File(...), _: bool = Depends(require_edit)):
    if not (file.filename or "").lower().endswith((".xlsx", ".xlsm")):
        raise HTTPException(status_code=400, detail="Please upload an Excel .xlsx file")
    data = await file.read()
    if len(data) > 25 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File must be under 25 MB")
    try:
        rows = await asyncio.to_thread(parse_workbook, data)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))
    except Exception:
        raise HTTPException(status_code=400, detail="Could not read this Excel file")
    keys = [dedupe_key(r["date"], r["area"], r["description"]) for r in rows]
    existing = {d["dedupe_key"] async for d in db.jobs.find({"dedupe_key": {"$in": keys}, **LIVE}, {"dedupe_key": 1})}
    for r, k in zip(rows, keys):
        r["status"] = "error" if r["error"] else ("existing" if k in existing else "new")
    return {"rows": rows,
            "summary": {s: sum(1 for r in rows if r["status"] == s) for s in ("new", "existing", "error")}}


class ImportCommit(BaseModel):
    rows: List[JobIn] = Field(max_length=5000)
    mode: Literal["skip", "update"] = "skip"


@api.post("/import/commit")
async def import_commit(body: ImportCommit, _: bool = Depends(require_edit)):
    added = updated = skipped = 0
    for row in sorted(body.rows, key=lambda r: r.date):
        key = dedupe_key(row.date, row.area, row.description)
        existing = await db.jobs.find_one({"dedupe_key": key, **LIVE}, {"id": 1, "photo_path": 1})
        if existing:
            if body.mode == "update":
                upd = row.model_dump()
                upd["photo_path"] = upd["photo_path"] or existing.get("photo_path", "")
                upd["updated_at"] = now_iso()
                await db.jobs.update_one({"id": existing["id"]}, {"$set": upd})
                updated += 1
            else:
                skipped += 1
            continue
        await db.jobs.insert_one(job_doc(row, await next_job_no()))
        added += 1
    return {"added": added, "updated": updated, "skipped": skipped}


TEMPLATE_HEADERS = ["Date", "Plant Area", "Unit / Subarea", "Job Category", "Work Type (Breakdown/Planned)",
                    "Job Description", "Technical Remarks", "Spares Used", "Spares Cost (Rs)"]


@api.get("/import/template")
async def import_template():
    wb = Workbook()
    ws = wb.active
    ws.title = "Jobs"
    ws.append(TEMPLATE_HEADERS)
    for c in ws[1]:
        c.font = Font(bold=True, color="FFFFFF")
        c.fill = PatternFill("solid", fgColor="2F3B4C")
    for col, w in zip("ABCDEFGHI", (12, 18, 18, 20, 16, 45, 40, 30, 14)):
        ws.column_dimensions[col].width = w
    guide = wb.create_sheet("Guide")
    guide.append(["Field", "How to fill"])
    for line in (["Date column", "DD.MM.YYYY, e.g. 07.11.2026"],
                 ["Category column", ", ".join(CATEGORIES)],
                 ["Work Type column", "Breakdown or Planned (can be left blank)"],
                 ["Duplicates", "Rows with same date + plant area + description are treated as already logged"]):
        guide.append(line)
    buf = io.BytesIO()
    wb.save(buf)
    return Response(content=buf.getvalue(),
                    media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    headers={"Content-Disposition": "attachment; filename=equipment_job_template.xlsx"})


# ---------- seed ----------
async def seed_jobs():
    if await db.jobs.count_documents({}) > 0:
        return
    docs = []
    for line in SEED_TEXT.strip().splitlines():
        no, d, area, unit, code, desc, remarks = line.split("|", 6)
        job = JobIn(date=d, area=area, unit=unit, category=CAT_CODES[code], description=desc, remarks=remarks)
        docs.append(job_doc(job, int(no)))
    await db.jobs.insert_many(docs)
    logger.info("Seeded %d jobs", len(docs))


app.include_router(api)
app.add_middleware(CORSMiddleware, allow_credentials=True,
                   allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
                   allow_methods=["*"], allow_headers=["*"])


@app.on_event("startup")
async def startup():
    app.state.index_task = asyncio.create_task(ensure_indexes())
    await seed_jobs()
    await sync_counter()
    try:
        await asyncio.to_thread(init_storage)
    except Exception as exc:
        logger.error("Storage init failed: %s", exc)


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
