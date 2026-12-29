# Product Listing Page: Development Journal

A record of what was decided, why, what was checked and what is still open. Related documents: [Requirements](Requirements.md), [Solution Design](Solution-Design.md), [Implementation Plan](implementation-plan.md).

**Current status (2026-12-28):** planning complete, no application code written. Next is Phase 1.

**Keeping it current:** update this file at the end of each phase. Record only results that were observed, including failures. If a decision changes, add a new entry that names the one it replaces.

## 1. Technical decisions

J-1 to J-8 come from the approved design. J-9 to J-11 were made while planning. Product decisions D-1 to D-6 are in the [requirements](Requirements.md#4-decisions).

| ID | Decision | Rationale | Alternatives considered | Trade-off accepted |
| -- | -------- | --------- | ----------------------- | ------------------ |
| J-1 | Place rich content by grouping products into visual rows in a pure function | Easy to test, and HTML order matches what is on screen | CSS-only placement: HTML order can differ, and short lists leave a gap. One copy per breakpoint: duplicates content | The grid must read the column count at runtime |
| J-2 | CSS owns the column count, and React reads it from `--columns` | Breakpoints exist in one place, so layout and placement cannot disagree | Repeating the breakpoints in JavaScript | Needs a small hook that listens for resizes |
| J-3 | Fetch in the browser | Simple Retry, and avoids possible Cloudflare blocks on server requests | Fetching in a Server Component | Slower first product display and weaker SEO |
| J-4 | Fetch all products once, then filter and reveal in memory | The API has 20 products and no working pagination | A request per batch or per category | Unsuitable for a large catalogue |
| J-5 | Keep the selected category only in the URL | One source of truth. Reload, sharing and Back/Forward work without syncing | React state, or state copied to the URL | Requires a Suspense boundary for the production build |
| J-6 | Choose the rich content component with an exhaustive `switch` | The compiler reports a missing type, with no casts | A component registry object | None significant with two types |
| J-7 | Plain `<img loading="lazy">` | Avoids fetching images through the Next.js server, which could be blocked | `next/image` | Images are not resized or converted |
| J-8 | CSS Modules and no extra runtime dependencies | Enough for a simple design | Tailwind | More hand-written CSS |
| J-9 | Set up the project by hand | The folder already contains files, and only a few packages are needed | `create-next-app` | A few configuration files are written manually |
| J-10 | Turn on `strict` and `allowImportingTsExtensions` | Next.js generates `strict: false`. The second setting is needed for the test to run directly in Node (see V-6) | A separate test runner, or excluding tests from the type check | One non-default compiler setting |
| J-11 | Validate the API response from Phase 1, and add Retry, timeout and styled states in Phase 4 | Bad data should never reach the grid, while presentation can wait | Building all state handling in Phase 1, or all of it in Phase 4 | Loading and error are plain text until Phase 4 |

## 2. Known limitations

- **Batch size depends on the column count.** Batches of 6 complete every row at 1, 2 or 3 columns. A 4-column layout would need a different batch size.
- **The catalogue must stay small.** A large one needs server-side pagination and filtering. Row placement would still work.
- **The banner can end the list.** On desktop every category has two rows, so the banner comes last when a category is selected.
- **Scroll depth is not saved.** Reloading or changing category returns to the first batch.
- **Tall screens may load more than 6 products at once.** If the end of the first batch is already within 200px of the viewport, the next batch loads without scrolling.
- **The empty state needs simulated data.** No current category is empty.

## 3. Validation results

### Planning, 2026-12-28

Checked against the live API with Node 24.21.0. The build checks used a throwaway project outside this repository, so they prove the tools work together, not that the application does.

| ID | Check | Result |
| -- | ----- | ------ |
| V-1 | `GET /products` | Status 200 with 20 products and 20 unique IDs. Every product has the fields a tile needs |
| V-2 | Products per category | Electronics 6, women's clothing 6, men's clothing 4, jewelery 4. Matches the requirements |
| V-3 | Pagination with `?limit=5&page=2` | Returns IDs 1 to 5, so `page` is ignored. Supports J-4 |
| V-4 | Cross-origin access | The API sends `access-control-allow-origin: *`, so browser requests are allowed. Supports J-3 |
| V-5 | Next.js 16.5.3, React 19.3.1 and TypeScript 7.1.2 together | A minimal app builds and type checks |
| V-6 | Node running a TypeScript test without a test library | The test passes. The Next.js build first **failed** with error TS5097 because the test imports a `.ts` path. Turning on `allowImportingTsExtensions` fixed it (J-10) |

### Phases 1 to 4

Not started. Add a dated section for each phase, with the result of every verification step in the plan.

## 4. Issues found and resolved

| Date | Issue | Resolution |
| ---- | ----- | ---------- |
| 2026-12-28 | The placement test would have broken the production build (V-6) | Compiler setting added to Phase 1 |
| 2026-12-28 | The Next.js default `tsconfig.json` turns strict checking off | `strict: true` made a constraint for every phase |

## 5. Open issues

| ID | Issue | Proposed action | Status |
| -- | ----- | --------------- | ------ |
| O-1 | The assignment requires a continuous, unedited video of the session, from planning to demonstration. The requirements document does not list it | Add it as a delivery requirement, and confirm the recording is running | Needs the author |
| O-2 | The wireframe shows "Continue loading products" below the grid, but the design does not mention it | Show the text in the element that triggers loading (Phase 2) | Included in the plan, awaiting review |
| O-3 | The assignment PDF is in the project folder but not in Git | Decide whether it should be in the shared repository | Needs the author |
| O-4 | Cloudflare may block some automated API requests | Browser fetching reduces the risk, and the error state with Retry covers it | Monitor during testing |
| O-5 | URL updates, the scroll observer and reading `--columns` have not been tried in a browser | Covered by Phase 2 and Phase 3 verification | Open |
