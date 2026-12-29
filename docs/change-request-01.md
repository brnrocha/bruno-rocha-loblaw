# Change Request 01: Four Desktop Columns

- **Date:** 2026-12-28
- **Requested by:** the author, after reviewing Phase 1
- **Status:** Grid and batch size implemented and checked. The banner change is documented for Phase 3.

## Request

Show 4 product columns on desktop instead of 3. Tablet (2) and mobile (1) stay the same, as do the breakpoints. This also matches the assignment wireframe.

## Impact

| Area | Before | After |
| ---- | ------ | ----- |
| Desktop columns (1024px and up) | 3 | 4 |
| Products per batch | 6 | 8 |
| Full list loads as | 6, 6, 6, 2 | 8, 8, 4 |
| Banner after row 2 on desktop | After product 6 | After product 8 |
| Banner in 4-product categories on desktop | Shown after the second row | Not shown |

**Why the batch size changes:** 6 products do not fill complete rows of 4, so the banner could move as more products load. 8 fills complete rows at 4, 2 and 1 columns.

**Why some categories lose the banner on desktop:** men's clothing and Jewelry have 4 products each, which is now a single row. The banner is set to follow row 2, and content is hidden when its row does not exist (D-5). It still appears in these categories on tablet and mobile. The author accepted this on 2026-12-28.

## Decisions

| New decision | Replaces |
| ------------ | -------- |
| D-7: desktop uses 4 columns | D-1 |
| D-8: batches contain 8 products | D-3 |

The technical reasoning and alternatives are in the [journal](development-journal.md) as J-14.

## Files changed

| File | Change |
| ---- | ------ |
| `rich-product-grid/src/app/globals.css` | `--columns` is 4 at 1024px and up. This is the only code change, because the column count is defined in one place |
| [Requirements.md](Requirements.md) | FR-001, FR-005, NFR-005, D-1 to D-4, and new D-7 and D-8 |
| [Solution-Design.md](Solution-Design.md) | Columns, batch size, placement cases, verification and limitations |
| [implementation-plan.md](implementation-plan.md) | Criteria and checks in Phases 1 to 3, placement test cases, and skeleton count in Phase 4 |
| [development-journal.md](development-journal.md) | J-14, limitations, and results V-15 to V-18 |

## Validation

| Check | Result |
| ----- | ------ |
| Columns at 375, 639, 640, 1023, 1024 and 1440px | 1, 1, 2, 2, 4, 4 |
| Horizontal scroll or clipped tiles at those widths | None |
| Products shown | All 20 |
| Build, type check and lint | Pass |

Batches of 8 were checked in Phase 2 (V-20 in the journal). **Still to check:** the banner position in Phase 3.
