import io
import re
from datetime import datetime, date, timedelta

from openpyxl import load_workbook

CATEGORIES = [
    "Overhauling", "Greasing / Lube", "Bearing / Chock", "PHE / Flushing",
    "Pump / Hydraulic", "Cylinder / Seal", "Fan / Blower / Belt", "Crane / Brake / Rope",
]
WORK_TYPES = ["Breakdown", "Planned", ""]

CATEGORY_RULES = [
    ("Crane / Brake / Rope", ("crane", "brake", "rope", "hoist")),
    ("Bearing / Chock", ("chock", "bearing", "plummer")),
    ("Cylinder / Seal", ("cylinder", "seal", "gasket", "piston")),
    ("Fan / Blower / Belt", ("fan", "blower", "belt")),
    ("PHE / Flushing", ("phe", "flush", "heat exchanger", "strainer", "radiator", "chemical")),
    ("Greasing / Lube", ("greas", "lube", "lubric", "oil", "coolant")),
    ("Pump / Hydraulic", ("pump", "hpp", "hpu", "valve", "hydraul", "hose", "regulator")),
]


def normalize_category(text: str) -> str:
    t = (text or "").strip().lower()
    for c in CATEGORIES:
        if t == c.lower():
            return c
    for cat, words in CATEGORY_RULES:
        if any(w in t for w in words):
            return cat
    return "Overhauling"


def normalize_work_type(text: str) -> str:
    t = (text or "").strip().lower()
    if "break" in t or t in ("bd", "b/d"):
        return "Breakdown"
    if any(w in t for w in ("plan", "prevent", "routine", "schedul")) or t in ("pm", "p"):
        return "Planned"
    return ""


def parse_date(value):
    if value is None or value == "":
        return None
    if isinstance(value, datetime):
        return value.date().isoformat()
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, (int, float)):
        if 20000 < value < 80000:
            return (date(1899, 12, 30) + timedelta(days=int(value))).isoformat()
        return None
    s = str(value).strip()
    m = re.match(r"^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})", s)
    if m:
        y, mo, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
    else:
        m = re.match(r"^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})", s)
        if not m:
            return None
        d, mo, y = int(m.group(1)), int(m.group(2)), int(m.group(3))
        if y < 100:
            y += 2000
    try:
        return date(y, mo, d).isoformat()
    except ValueError:
        return None


def parse_cost(value) -> float:
    if value is None:
        return 0.0
    if isinstance(value, (int, float)):
        return max(float(value), 0.0)
    s = re.sub(r"[^\d.]", "", str(value))
    try:
        return float(s) if s else 0.0
    except ValueError:
        return 0.0


def dedupe_key(d: str, area: str, description: str) -> str:
    desc = re.sub(r"\s+", " ", (description or "").strip().lower())
    return f"{d}|{(area or '').strip().lower()}|{desc}"


HEADER_RULES = [
    ("job_no", lambda h: bool(re.match(r"^(s\.?\s?no|sr\.?\s?no|sl\.?\s?no|#|serial|job\s?no)", h))),
    ("date", lambda h: "date" in h),
    ("remarks", lambda h: "remark" in h),
    ("cost", lambda h: "cost" in h or "amount" in h or "₹" in h),
    ("spares", lambda h: "spare" in h),
    ("work_type", lambda h: "breakdown" in h or "work type" in h or "classification" in h or "planned" in h or h == "type"),
    ("unit", lambda h: "sub" in h or "unit" in h or "equipment" in h or "tag" in h),
    ("area", lambda h: "area" in h or "plant" in h or "section" in h),
    ("category", lambda h: "category" in h),
    ("description", lambda h: any(w in h for w in ("job", "description", "work", "detail", "activity"))),
]


def _map_headers(row):
    mapping = {}
    for idx, cell in enumerate(row):
        h = str(cell or "").strip().lower()
        if not h:
            continue
        for field, rule in HEADER_RULES:
            if field not in mapping and rule(h):
                mapping[field] = idx
                break
    return mapping if "date" in mapping and "description" in mapping else None


def _cell(row, mapping, field):
    idx = mapping.get(field)
    if idx is None or idx >= len(row):
        return None
    return row[idx]


def _text(v) -> str:
    return "" if v is None else str(v).strip()


def parse_workbook(data: bytes):
    wb = load_workbook(io.BytesIO(data), data_only=True, read_only=True)
    for ws in wb.worksheets:
        rows = list(ws.iter_rows(values_only=True))
        for h_idx, header in enumerate(rows[:15]):
            mapping = _map_headers(header)
            if mapping:
                return _rows_from(rows[h_idx + 1:], mapping, h_idx + 2)
    raise ValueError("Could not find a header row with 'Date' and 'Job / Description' columns.")


def _rows_from(rows, mapping, first_row_no):
    out = []
    for i, row in enumerate(rows):
        raw_date = _cell(row, mapping, "date")
        desc = _text(_cell(row, mapping, "description"))
        if raw_date in (None, "") and not desc:
            continue
        iso = parse_date(raw_date)
        cat_raw = _text(_cell(row, mapping, "category"))
        item = {
            "row": first_row_no + i,
            "date": iso or "",
            "area": _text(_cell(row, mapping, "area")) or "General",
            "unit": _text(_cell(row, mapping, "unit")),
            "category": normalize_category(cat_raw or desc),
            "work_type": normalize_work_type(_text(_cell(row, mapping, "work_type"))),
            "description": desc,
            "remarks": _text(_cell(row, mapping, "remarks")),
            "spares": _text(_cell(row, mapping, "spares")),
            "cost": parse_cost(_cell(row, mapping, "cost")),
            "error": "",
        }
        if not iso:
            item["error"] = f"Invalid date: {_text(raw_date) or 'empty'}"
        elif len(desc) < 3:
            item["error"] = "Job description missing"
        out.append(item)
    return out
