# PRD – Rolling Plant Equipment History

## Original problem statement
"https://tinyurl.com/RP-MECHANICAL  I have made this web app. but i want you to make it more professional and better optimized for both mobile and laptop. i want it to look easy to understand such that i can easily log all my major equipment work and also have good dahboard which is easy to understand and sort any breakdown as per different filters"
Extra: "i should also have an option if i attach any excel sheet directly it should update the database accordingly to the date"
Choices: built-in DB with 113 jobs imported; view open, PIN to add/edit; extra fields: breakdown/planned, photo, spares + cost; clean light industrial style.

## Architecture
- FastAPI + MongoDB (`jobs`, `files`, `counters`), soft delete. Emergent object storage for photos.
- PIN (ADMIN_PIN in backend/.env) -> HMAC token (12h) in `X-Edit-Token`.
- Excel import: openpyxl, fuzzy header mapping, duplicate key = date + area + description, modes skip/update.
- React single page dashboard (shadcn, recharts), IBM Plex Sans.

## Personas
Mechanical maintenance engineer (logs on mobile), plant head (reviews dashboard on laptop).

## Implemented (2026-11-27)
- 113 original jobs seeded (work type "Not marked", since original had no breakdown flag)
- KPI tiles, area bars, category tiles, monthly breakdown/planned chart, most-worked equipment – all clickable to filter
- Filters: search, work type, area, unit, category, month, date range, remarks, sort; mobile bottom-sheet; CSV export
- Table/cards view, detail sheet, add/edit/delete with photo, spares, cost
- Excel import with preview + template download
- Fixes: month chart click, PIN brute-force limiter, non-ASCII PIN 500

## Backlog
- P1: Excel update mode should not blank fields empty in the sheet
- P1: DD.MM.YYYY date pickers instead of native date inputs
- P2: Mobile form footer background, work-type segment clipping on 390px, category panel empty space, tie-sort for areas
- P2: Photo cleanup for removed photos; bulk write for big imports
