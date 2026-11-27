# Regression tests for RP Mechanical equipment maintenance API (jobs, PIN auth, upload, excel import)
import io
import os
import struct
import zlib

import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"
PIN = "1234"
SAMPLE = "/app/tests/sample_import.xlsx"
CREATED_IDS = []


def tiny_png() -> bytes:
    raw = b"\x00\xff\x00\x00"
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b""))


@pytest.fixture(scope="module")
def token():
    r = requests.post(f"{API}/auth/pin", json={"pin": PIN})
    if r.status_code != 200:
        pytest.skip(f"PIN auth failed {r.status_code} {r.text}")
    return r.json()["token"]


@pytest.fixture(scope="module")
def hdr(token):
    return {"X-Edit-Token": token}


@pytest.fixture(scope="module", autouse=True)
def cleanup():
    yield
    t = requests.post(f"{API}/auth/pin", json={"pin": PIN}).json().get("token")
    for jid in CREATED_IDS:
        requests.delete(f"{API}/jobs/{jid}", headers={"X-Edit-Token": t})


def job_payload(**kw):
    p = {"date": "2026-11-25", "area": "TEST_Area", "unit": "TEST_Unit", "category": "Bearing / Chock",
         "work_type": "Breakdown", "description": "TEST_ bearing changed", "remarks": "r", "spares": "6310 x2",
         "cost": 1500}
    p.update(kw)
    return p


# --- jobs listing
class TestJobsList:
    def test_list_seeded(self):
        r = requests.get(f"{API}/jobs")
        assert r.status_code == 200
        d = r.json()
        assert len([j for j in d if j["job_no"] <= 113]) == 113
        assert all("_id" not in j and "dedupe_key" not in j for j in d)
        nos = [j["job_no"] for j in d]
        assert nos == sorted(nos, reverse=True)


# --- PIN auth
class TestPin:
    def test_correct_pin(self):
        r = requests.post(f"{API}/auth/pin", json={"pin": PIN})
        assert r.status_code == 200
        assert "." in r.json()["token"] and r.json()["expires_at"] > 0

    def test_check(self, hdr):
        assert requests.get(f"{API}/auth/check", headers=hdr).status_code == 200
        assert requests.get(f"{API}/auth/check").status_code == 401
        assert requests.get(f"{API}/auth/check", headers={"X-Edit-Token": "123.abc"}).status_code == 401
        assert requests.get(f"{API}/auth/check", headers={"X-Edit-Token": "garbage"}).status_code == 401


# --- jobs CRUD
class TestJobsCrud:
    def test_requires_token(self):
        assert requests.post(f"{API}/jobs", json=job_payload()).status_code == 401
        assert requests.put(f"{API}/jobs/x", json=job_payload()).status_code == 401
        assert requests.delete(f"{API}/jobs/x").status_code == 401

    def test_crud_flow(self, hdr):
        r = requests.post(f"{API}/jobs", json=job_payload(), headers=hdr)
        assert r.status_code == 200, r.text
        j = r.json()
        CREATED_IDS.append(j["id"])
        assert j["job_no"] >= 114 and j["cost"] == 1500 and j["work_type"] == "Breakdown"
        lst = requests.get(f"{API}/jobs").json()
        assert any(x["id"] == j["id"] for x in lst)
        # update
        r = requests.put(f"{API}/jobs/{j['id']}", json=job_payload(description="TEST_ updated", work_type="Planned"), headers=hdr)
        assert r.status_code == 200 and r.json()["description"] == "TEST_ updated" and r.json()["job_no"] == j["job_no"]
        got = [x for x in requests.get(f"{API}/jobs").json() if x["id"] == j["id"]][0]
        assert got["work_type"] == "Planned"
        # delete soft
        assert requests.delete(f"{API}/jobs/{j['id']}", headers=hdr).status_code == 200
        assert not any(x["id"] == j["id"] for x in requests.get(f"{API}/jobs").json())
        assert requests.delete(f"{API}/jobs/{j['id']}", headers=hdr).status_code == 404
        assert requests.put(f"{API}/jobs/{j['id']}", json=job_payload(), headers=hdr).status_code == 404

    def test_job_no_increments(self, hdr):
        a = requests.post(f"{API}/jobs", json=job_payload(description="TEST_ a"), headers=hdr).json()
        b = requests.post(f"{API}/jobs", json=job_payload(description="TEST_ b"), headers=hdr).json()
        CREATED_IDS.extend([a["id"], b["id"]])
        assert b["job_no"] == a["job_no"] + 1

    def test_dd_mm_date_and_category_normalize(self, hdr):
        r = requests.post(f"{API}/jobs", json=job_payload(date="05.11.2026", category="crane brake liner", description="TEST_ norm"), headers=hdr)
        assert r.status_code == 200
        CREATED_IDS.append(r.json()["id"])
        assert r.json()["date"] == "2026-11-05" and r.json()["category"] == "Crane / Brake / Rope"

    @pytest.mark.parametrize("bad", [{"date": "nope"}, {"area": ""}, {"description": "ab"}, {"cost": -5}, {"work_type": "X"}])
    def test_validation(self, hdr, bad):
        assert requests.post(f"{API}/jobs", json=job_payload(**bad), headers=hdr).status_code == 422


# --- photo upload
class TestUpload:
    def test_upload_and_get(self, hdr):
        r = requests.post(f"{API}/upload", files={"file": ("t.png", tiny_png(), "image/png")}, headers=hdr, timeout=120)
        assert r.status_code == 200, r.text
        path = r.json()["path"]
        assert path.startswith("rp-mechanical/photos/")
        g = requests.get(f"{API}/files/{path}", timeout=60)
        assert g.status_code == 200 and g.headers["content-type"].startswith("image/png")
        assert g.content[:4] == b"\x89PNG"

    def test_upload_requires_token_and_type(self, hdr):
        assert requests.post(f"{API}/upload", files={"file": ("t.png", tiny_png(), "image/png")}).status_code == 401
        assert requests.post(f"{API}/upload", files={"file": ("t.txt", b"hi", "text/plain")}, headers=hdr).status_code == 400

    def test_missing_file_404(self):
        assert requests.get(f"{API}/files/rp-mechanical/photos/nope.png").status_code == 404


# --- excel import
class TestImport:
    def preview(self, hdr):
        with open(SAMPLE, "rb") as fh:
            return requests.post(f"{API}/import/preview", files={"file": ("sample_import.xlsx", fh)}, headers=hdr)

    def test_template(self):
        r = requests.get(f"{API}/import/template")
        assert r.status_code == 200 and r.content[:2] == b"PK"
        assert "spreadsheetml" in r.headers["content-type"]

    def test_preview_requires_token_and_xlsx(self, hdr):
        with open(SAMPLE, "rb") as fh:
            assert requests.post(f"{API}/import/preview", files={"file": ("s.xlsx", fh)}).status_code == 401
        assert requests.post(f"{API}/import/preview", files={"file": ("s.csv", b"a,b")}, headers=hdr).status_code == 400
        assert requests.post(f"{API}/import/preview", files={"file": ("s.xlsx", b"notexcel")}, headers=hdr).status_code == 400

    def test_preview_commit_flow(self, hdr):
        r = self.preview(hdr)
        assert r.status_code == 200, r.text
        d = r.json()
        assert d["summary"] == {"new": 2, "existing": 1, "error": 1}, d["summary"]
        by_row = {x["row"]: x for x in d["rows"]}
        assert by_row[2]["status"] == "existing"
        assert by_row[3]["date"] == "2026-11-20" and by_row[3]["work_type"] == "Breakdown" and by_row[3]["cost"] == 4500
        assert by_row[4]["date"] == "2026-11-21" and by_row[4]["work_type"] == "Planned"
        assert by_row[5]["status"] == "error"
        new_rows = [x for x in d["rows"] if x["status"] == "new"]
        c = requests.post(f"{API}/import/commit", json={"rows": new_rows, "mode": "skip"}, headers=hdr)
        assert c.status_code == 200 and c.json() == {"added": 2, "updated": 0, "skipped": 0}
        jobs = requests.get(f"{API}/jobs").json()
        mine = [j for j in jobs if j["description"] in ("TEST_ Pump 25 bearing replaced", "TEST_ Work roll greasing")]
        CREATED_IDS.extend(j["id"] for j in mine)
        assert len(mine) == 2
        # re-preview -> existing
        d2 = self.preview(hdr).json()
        assert d2["summary"] == {"new": 0, "existing": 3, "error": 1}
        # skip mode again -> skipped
        c2 = requests.post(f"{API}/import/commit", json={"rows": new_rows, "mode": "skip"}, headers=hdr)
        assert c2.json() == {"added": 0, "updated": 0, "skipped": 2}
        # update mode (only TEST rows, don't touch seed job 113)
        changed = [{**x, "remarks": "TEST_ updated remark"} for x in new_rows]
        c3 = requests.post(f"{API}/import/commit", json={"rows": changed, "mode": "update"}, headers=hdr)
        assert c3.json() == {"added": 0, "updated": 2, "skipped": 0}
        jobs = requests.get(f"{API}/jobs").json()
        mine = [j for j in jobs if j["id"] in CREATED_IDS and j["remarks"] == "TEST_ updated remark"]
        assert len(mine) == 2

    def test_commit_requires_token(self):
        assert requests.post(f"{API}/import/commit", json={"rows": [], "mode": "skip"}).status_code == 401
