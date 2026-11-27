# Rolling Plant Equipment History & Maintenance Command Center - PRD

## Overview & Scope
A responsive industrial web application (desktop workstation & mobile floor optimized) designed for mechanical maintenance engineers, shift supervisors, and plant heads in a continuous steel rolling mill. Upgrades the existing Google Apps Script application (`https://tinyurl.com/RP-MECHANICAL`) into a high-performance, professional Command Center.

## Key Capabilities
1. **Interactive KPI & Breakdown Hub**:
   - Total Jobs (113 seeded records), Breakdown vs. Planned distribution (🚨 29 emergency trips vs. 84 planned PM), Caster workload (66 jobs, 58%), Fluid systems (Pump/PHE), Heavy Chock & Bearing swaps, and Total Spares Cost incurred (₹ INR).
   - Area distribution bar chart and instant category quick-filter pills.
2. **Multi-Filter & Diagnostic Job History**:
   - Filters: Work Type (Breakdown/Planned), Plant Area (13+ areas), Subarea/Tag (46+ units), Category (8 types), Month, Custom Date Range, Technical Remarks presence, Search query, and multi-mode Sorting.
   - Dual view modes: High-density desktop Table with expandable remarks and tactile touch-friendly Mobile Cards with photo thumbnails.
3. **Log Equipment Maintenance Job**:
   - Fields: Execution Date (DD.MM.YYYY), Maintenance Classification (Breakdown vs. Planned), Plant Area (+ Add New Area), Subarea / Tag, Job Category, Description, Technical Remarks (bearing swap tracking), Equipment Photo capture/upload, and Spares used with replacement cost in INR (₹).
4. **Direct Excel Batch Import & Date Sync**:
   - Drag-and-drop `.xlsx`/`.xls` upload parser that reads shift maintenance logs, previews mapped rows with data health checks, and synchronizes records into the plant database organized by execution date.
5. **Security & Data Integrity**:
   - 4-digit PIN unlock requirement for adding, editing, or importing jobs to prevent accidental floor edits while preserving instant read-only visibility for all plant operators.

## Visual Design System
- **Style**: Clean Light Industrial (solid white cards, subtle steel-blue canvas `oklch(0.985 0.005 240)`, industrial steel structures `oklch(0.320 0.035 255)`, and safety-orange focal accents `oklch(0.640 0.170 48)`).
- **Typography**: IBM Plex Sans (tabular figures, crisp industrial legibility) with JetBrains Mono strictly for Job IDs, machine tags, and PIN tokens.
- **Accessibility**: 100% WCAG 2.1 AA compliant contrast ratios verified via programmatic sRGB conversion.
