# Product Listing Page: Development Journal

A record of what was decided, why, what was checked and what is still open. Related documents: [Requirements](Requirements.md), [Solution Design](Solution-Design.md), [Implementation Plan](implementation-plan.md).

**Current status (2026-12-28):** All four phases complete, including [change request 01](change-request-01.md) (4 desktop columns). The work is approved and merged into `main`. The demonstration has not been rehearsed.

**Keeping it current:** update this file at the end of each phase. Record only results that were observed, including failures. If a decision changes, add a new entry that names the one it replaces.

## 1. Technical decisions

J-1 to J-8 come from the approved design. J-9 to J-11 were made while planning, J-12 during setup, J-13 in Phase 1 and J-14 for change request 01. Product decisions D-1 to D-8 are in the [requirements](Requirements.md#4-decisions).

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
| J-9 | **Replaced by J-12.** Set up the project by hand | The folder already contains files, and only a few packages are needed | `create-next-app` | A few configuration files are written manually |
| J-10 | Turn on `strict` and `allowImportingTsExtensions` | Next.js generates `strict: false`. The second setting is needed for the test to run directly in Node (see V-6) | A separate test runner, or excluding tests from the type check | One non-default compiler setting |
| J-11 | Validate the API response from Phase 1, and add Retry, timeout and styled states in Phase 4 | Bad data should never reach the grid, while presentation can wait | Building all state handling in Phase 1, or all of it in Phase 4 | Loading and error are plain text until Phase 4 |
| J-12 | Set up the project with `create-next-app` in the `rich-product-grid/` subfolder, using `src/`. Replaces J-9 | A subfolder avoids the conflict with existing files that led to J-9, and gives a standard, working configuration | Setting up by hand in the repository root (J-9) | Adds ESLint, which the plan did not include. Tailwind and the sample files were also added, then removed (O-6) |
| J-13 | Name the tile component `ProductCard` | Requested by the author when starting Phase 1 | `ProductTile`, the original name in the design | None |
| J-14 | Use 4 desktop columns and batches of 8 (D-7 and D-8, replacing D-1 and D-3) | 4 columns were requested by the author. 8 is the smallest batch that fills complete rows at 4, 2 and 1 columns and still reaches row 2 on desktop | Keep batches of 6: rows would be incomplete and the banner could move. Batches of 4: the first batch has no row 2 on desktop | On desktop, the two 4-product categories show no banner |

## 2. Known limitations

- **Batch size depends on the column count.** Batches of 8 complete every row at 1, 2 or 4 columns. A 3-column layout would need a different batch size.
- **The catalogue must stay small.** A large one needs server-side pagination and filtering. Row placement would still work.
- **The banner can end the list.** On desktop, electronics and women's clothing have two rows, so the banner comes last when one is selected.
- **Small categories have no banner on desktop.** Men's clothing and Jewelry fill only one row of 4, so row 2 does not exist (D-5).
- **Scroll depth is not saved.** Reloading or changing category returns to the first batch.
- **Tall screens may load more than 8 products at once.** If the end of the first batch is already within 200px of the viewport, the next batch loads without scrolling.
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

### Phase 1, 2026-12-28

Browser checks used Chromium against the development server and the live API, except where a response was simulated.

| ID | Check | Result |
| -- | ----- | ------ |
| V-7 | `npm run build`, `npm run typecheck`, `npm run lint` | All exit with code 0 |
| V-8 | Column count by width | 1 at 375 and 639px, 2 at 640 and 1023px, 3 at 1024 and 1440px |
| V-9 | Horizontal scroll | None at any of those widths |
| V-10 | Tile content | 20 unique tiles, each with a loaded image, title, price, rating and button |
| V-11 | Pressing Add to Cart | Nothing changes on the page |
| V-12 | Empty body, malformed data, status 500 and network failure (simulated) | Each shows the error message, without a crash |
| V-13 | Browser console during normal use | No errors or warnings |
| V-14 | Image box ratio at 375, 800 and 1280px | First **failed** in a visual check: tall images stretched their boxes. After the fix, every box is 4:3 before and after images load |

### Change request 01, 2026-12-28

This replaces the desktop result in V-8. Checked in Chromium against the development server and the live API.

| ID | Check | Result |
| -- | ----- | ------ |
| V-15 | Column count by width | 1 at 375 and 639px, 2 at 640 and 1023px, 4 at 1024 and 1440px |
| V-16 | Layout at those widths | No horizontal scroll or clipped tiles, and all 20 products present. The narrowest desktop tile is 232px, at 1024px |
| V-17 | Build, type check and lint | All exit with code 0 |
| V-18 | Browser console | No errors or warnings |

Batches of 8 are checked in Phase 2 below. The banner position is checked in Phase 3 below.

### Phase 2, 2026-12-28

Checked in Chromium against the production build and the live API, except where noted.

| ID | Check | Result |
| -- | ----- | ------ |
| V-19 | Build, type check and lint | All exit with code 0 |
| V-20 | Scrolling the full list at 375, 800 and 1280px | 8, 16, then 20 products, all different. The loading text then disappears |
| V-21 | Tall window (1440 × 2000) | All 20 load without scrolling, so loading does not stall |
| V-22 | Each category | Electronics 6, women's clothing 6, men's clothing 4, Jewelry 4, with no loading text |
| V-23 | Changing category after scrolling, then clearing | The list restarts at 8 products |
| V-24 | Back, Forward, reload and direct links | The list and the selected option match the URL. An unknown category shows all products |
| V-25 | Product requests while scrolling and filtering | One request in total, with no page reload |
| V-26 | Observer cleanup, using an instrumented `IntersectionObserver` | One active observer while more products remain, and none at the end of the list or in small categories. Still one after six quick category changes |
| V-27 | Grid updates while scrolling | Two, adding 8 and then 4 products. No existing tile is removed or re-created |
| V-28 | Empty result (simulated) | First **failed**: the page was blank below the filter. It now shows "No products found." |
| V-29 | Keyboard | Tab reaches the filter with a visible outline, and the arrow keys change it |
| V-30 | Filter while products load | Disabled |

### Phase 3, 2026-12-28

A component registry was considered again at the author's suggestion. The `switch` stays (J-6), because it passes each component its exact properties without casts and reports a missing type.

V-33 to V-36 were checked in Chromium against the production build and the live API. V-37 used the development server.

| ID | Check | Result |
| -- | ----- | ------ |
| V-31 | Placement test | Failed 4 of 5 cases against a stub, as intended. All 5 pass with the implementation |
| V-32 | Build, type check and lint. Then the type check with one `case` removed | All exit with code 0. Without the `case`, the type check fails with TS2366 |
| V-33 | Banner at 375, 639, 640, 1023, 1024 and 1440px | Full width, after product 2, 2, 4, 4, 8 and 8. No horizontal scroll |
| V-34 | Scrolling to the end at each of those widths | Always one banner, and it does not move as batches load |
| V-35 | Resizing across both breakpoints in both directions | The banner moves to the correct row each time, and existing elements are kept |
| V-36 | Every category at 1024, 640 and 375px | The banner follows row 2. It is absent only for men's clothing and Jewelry at 1024px, which have one row (D-5). No further product requests |
| V-37 | Changing only `rich-content.ts`: row 1, 3 and 99, then a section header | After product 4, after product 12, absent, then a section header after product 8. No other source file changed, and the original was restored |

### Phase 4, 2026-12-28

V-38 to V-44 were checked in Chromium against the production build. Loading, error, timeout and empty responses were simulated.

| ID | Check | Result |
| -- | ----- | ------ |
| V-38 | Loading at 375, 800 and 1280px | 8 skeleton tiles in 1, 2 and 4 columns. The grid does not shift when products arrive |
| V-39 | Error, then Retry | Error message with Retry. Retry shows the skeletons, then the products, without a page reload. A second failure shows the error again |
| V-40 | Request that never finishes | The error state appears after about 10 seconds |
| V-41 | Empty response | "No products found" |
| V-42 | Keyboard | Tab reached the filter, Retry and the first 8 Add to Cart buttons, each with a visible outline. Enter activates Retry |
| V-43 | Phase 2 and 3 checks repeated at six widths | Batches of 8, 16 and 20, one banner in the correct row, working filter and Back, no extra requests, no horizontal scroll |
| V-44 | Browser console during normal use | No errors or warnings |
| V-45 | README steps in a clean copy of the files | Install, test, build, lint and start work. The type check first **failed** because the Next.js types did not exist before a build. It passes after the fix |
| V-46 | Search for credentials, personal information and build output | None found in the files to be shared. The assignment PDF is not in Git (O-3) |

## 4. Issues found and resolved

| Date | Issue | Resolution |
| ---- | ----- | ---------- |
| 2026-12-28 | The placement test would have broken the production build (V-6) | Compiler setting added to Phase 1 |
| 2026-12-28 | The Next.js default `tsconfig.json` turns strict checking off | `strict: true` made a constraint for every phase |
| 2026-12-28 | Tall images stretched their boxes, so tiles in a row did not line up (V-14) | `min-height: 0` added to the image box |
| 2026-12-28 | An empty result left the page blank below the filter (V-28) | Plain "No products found." message added in Phase 2 instead of Phase 4 |
| 2026-12-28 | `npm run typecheck` failed in a new copy until the first build (V-45) | The script now runs `next typegen` first |

## 5. Open issues

| ID | Issue | Proposed action | Status |
| -- | ----- | --------------- | ------ |
| O-1 | The assignment requires a continuous, unedited video of the session, from planning to demonstration. The requirements document does not list it | Add it as a delivery requirement, and confirm the recording is running | Needs the author |
| O-2 | The wireframe shows "Continue loading products" below the grid, but the design does not mention it | Show the text in the element that triggers loading (Phase 2) | Closed, done in Phase 2 |
| O-3 | The assignment PDF is in the project folder but not in Git | Decide whether it should be in the shared repository | Needs the author |
| O-4 | Cloudflare may block some automated API requests | Browser fetching reduces the risk, and the error state with Retry covers it | Monitor during testing |
| O-5 | URL updates, the scroll observer and reading `--columns` have not been tried in a browser | URL updates and the observer passed in Phase 2. Reading `--columns` passed in Phase 3 | Closed |
| O-6 | The scaffold installed Tailwind, but J-8 chose CSS Modules | Tailwind removed on 2026-12-28, as approved by the author. J-8 stands | Closed |
