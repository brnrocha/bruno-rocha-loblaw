# Product Listing Page: Implementation Plan

- **Status:** Not started
- **Goal:** Build the product listing page in four phases, each leaving a working, demonstrable app.
- **Requirements:** [Requirements.md](Requirements.md) (source of all FR, NFR, DR and D IDs)
- **Design:** [Solution-Design.md](Solution-Design.md) (component boundaries, placement algorithm, state ownership)
- **Decisions and results:** [development-journal.md](development-journal.md)

> **For agentic workers:** use `superpowers:executing-plans` or `superpowers:subagent-driven-development`. Read the requirements and design first; this plan does not repeat them.

## How to use this plan

Work through the phases in order. A phase is finished when every verification step has been run and its result recorded in the journal. Then commit and start the next one.

| Phase | Delivers | Requirements |
| ----- | -------- | ------------ |
| 1. Foundation and Product Grid | All 20 live products in a responsive grid | FR-001, FR-002, NFR-001, NFR-003 |
| 2. Filtering and Infinite Scroll | Category filter in the URL, batches of 6 | FR-003 to FR-006, FR-012, NFR-004 |
| 3. Configuration-driven Rich Product Grid | Banner after row 2, movable by configuration | FR-007 to FR-009, FR-014, NFR-002, NFR-006 |
| 4. Application States, Verification and Documentation | Finished states, full check, README | FR-010, FR-011, FR-013, NFR-005, DR-001, DR-002 |

**If time runs short**, drop approved enhancements before any explicit requirement, in this order: FR-014 (section header), FR-013 (skeletons, keeping a plain loading message), FR-012 (filter in the URL, keeping the filter in React state). Record anything dropped in the journal and README.

## Constraints for every phase

- Runtime dependencies are `next`, `react` and `react-dom` only. Development dependencies are `typescript` and the `@types` packages for Node, React and React DOM.
- TypeScript runs with `strict: true`. Next.js generates `strict: false`, so this must be set by hand.
- Breakpoints (640px and 1024px) are defined once, in `app/globals.css`, through `--columns`.
- The API value `jewelery` is never changed in data or URLs. Only its label reads "Jewelry".
- `ProductGrid` and `buildGridItems` never mention a specific rich content type or product index.

---

## Phase 1: Foundation and Product Grid

### Requirements mapping

| ID | Covered here |
| -- | ------------ |
| FR-001 | 3, 2 and 1 column grid |
| FR-002 | Product tile |
| NFR-001 | Project setup, type check, production build |
| NFR-003 | Fetching separated from display |

### Scope

**Create:** `package.json`, `tsconfig.json`, `.gitignore`, `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `lib/products.ts`, `hooks/useProducts.ts`, and `ProductListing`, `ProductGrid` and `ProductTile` in `components/` with their CSS Modules.

- [ ] Set up the project by hand, not with `create-next-app`, because the folder already contains files. Use `"type": "module"` and the scripts `dev`, `build`, `start`, `typecheck` (`tsc --noEmit`) and `test` (`node --test lib/grid-items.test.ts`).
- [ ] In `tsconfig.json`, set `strict` and `allowImportingTsExtensions` to `true`. The second lets the Phase 3 test import `./grid-items.ts` without failing the build.
- [ ] In `lib/products.ts`, define the interfaces that later phases use:

  ```ts
  type Product = {
    id: number; title: string; price: number; image: string;
    category: string; rating: { rate: number; count: number };
  };
  function parseProducts(data: unknown): Product[];          // throws if invalid
  function fetchProducts(signal: AbortSignal): Promise<Product[]>; // throws on non-2xx
  ```

- [ ] `useProducts()` returns `{ status: 'loading' }`, `{ status: 'error' }` or `{ status: 'ready', products }`. Abort the request on unmount.
- [ ] `ProductTile` shows the image, title, price in US dollars, rating with review count, and an Add to Cart button with no action (D-6).
- [ ] `ProductListing` shows plain text for loading and error. Phase 4 replaces it.

**Not in this phase:** filtering, batching, rich content, Retry, timeout, styled states.

### Acceptance criteria

- [ ] All 20 products appear, each with the five elements in FR-002.
- [ ] The grid has 3 columns at 1024px and up, 2 from 640px to 1023px, and 1 below 640px.
- [ ] There is no horizontal scroll at 375px.
- [ ] A response with status 200 and an empty or malformed body leads to the error message, not a crash.

### Verification steps

1. Run `npm run build`, then `npm run typecheck`. Both exit with code 0. Build first, because it generates the Next.js type files.
2. In a browser, check the column count at 375, 639, 640, 1023, 1024 and 1440px.
3. At 375px, confirm `document.documentElement.scrollWidth` is no larger than `window.innerWidth`.
4. In DevTools, override the products response with an empty body and confirm the error message appears.
5. Confirm the browser console has no errors.

---

## Phase 2: Filtering and Infinite Scroll

### Requirements mapping

| ID | Covered here |
| -- | ------------ |
| FR-003, FR-004 | Apply and clear the category filter |
| FR-005, FR-006 | Batches of 6, no duplicates, clear stop |
| FR-012 | Category in the query string |
| NFR-004 | No refetching when filtering or scrolling |

### Scope

**Create:** `components/CategoryFilter.tsx` and `components/InfiniteProducts.tsx`, with CSS Modules where needed.
**Modify:** `app/page.tsx` (Suspense boundary) and `ProductListing`.

- [ ] `CategoryFilter` is a labelled native `<select>`, disabled until products load. Its options come from the loaded products.
- [ ] `ProductListing` reads `category` with `useSearchParams` and changes it with `window.history.pushState`. "All categories" removes the parameter, and an unknown value is treated as "All categories".
- [ ] Wrap `ProductListing` in `<Suspense>` in `app/page.tsx`.
- [ ] `InfiniteProducts` receives the filtered products and is given `key={category}`. It starts at 6 and adds up to 6 when the element below the grid comes within 200px of the viewport.
- [ ] Re-create the `IntersectionObserver` after each batch, and render its target only while more products remain. The target shows "Continue loading products", as in the wireframe.

**Not in this phase:** rich content, preserving scroll depth, multiple filters.

### Acceptance criteria

- [ ] Each category shows only its own products: electronics 6, women's clothing 6, men's clothing 4, Jewelry 4.
- [ ] Clearing the filter restores the full list. Neither action reloads the page.
- [ ] Scrolling the full list shows 6, 12, 18 and then 20 unique products, then stops.
- [ ] Reload, a shared link, Back and Forward all restore the category.
- [ ] Filtering and scrolling send no further product requests.

### Verification steps

1. Run `npm run build` and `npm run typecheck`. A missing Suspense boundary fails the build.
2. Run `npm start` and use this production build for the request count, because React Strict Mode can run effects twice in development.
3. At 375px, scroll slowly and confirm the counts 6, 12, 18 and 20. Confirm all 20 titles are different and the loading text is gone.
4. On a tall window (for example 1440 × 2000), confirm loading does not stall. More than one batch may load without scrolling.
5. Scroll to 18 products, select a category, then clear it. The list restarts at the first batch.
6. Select two categories in turn, then use Back twice and Forward once. The list and the selected option match the URL each time.
7. Open `/?category=jewelery` and `/?category=unknown`. The first shows 4 products labelled "Jewelry"; the second shows all products.
8. Across steps 5 and 6, the Network panel shows one products request.
9. Operate the filter with the keyboard only.

---

## Phase 3: Configuration-driven Rich Product Grid

### Requirements mapping

| ID | Covered here |
| -- | ------------ |
| FR-007 | Full-width banner after row 2 |
| FR-008 | Type and row set by configuration only |
| FR-009 | Works with resizing, filtering and scrolling |
| FR-014 | Section header as a second type |
| NFR-002 | New types need three small changes |
| NFR-006 | Placement test |

### Scope

**Create:** `config/rich-content.ts`, `lib/grid-items.ts`, `lib/grid-items.test.ts`, `hooks/useColumns.ts`, and `RichContentRenderer`, `PromoBanner` and `SectionHeader` in `components/`.
**Modify:** `ProductGrid`.

- [ ] Add the `RichContent` type and default configuration exactly as written in section 4 of the design.
- [ ] Define the placement interface in `lib/grid-items.ts`. Use `import type` for its imports, so Node can run the test directly.

  ```ts
  type GridItem =
    | { kind: 'product'; product: Product }
    | { kind: 'richContent'; content: RichContent };
  function buildGridItems(
    products: Product[], richContent: RichContent[], columns: number,
  ): GridItem[];
  ```

- [ ] Write the test first and watch it fail. With one banner at `afterRow: 2`:

  | Products | Columns | Expected banner position |
  | -------- | ------- | ------------------------ |
  | 9 | 3 | After product 6 |
  | 9 | 2 | After product 4 |
  | 9 | 1 | After product 2 |
  | 4 | 3 | After product 4, as the last item (D-4) |
  | 3 | 3 | Not present (D-5) |

  Every case also asserts that all products remain, in their original order.
- [ ] Implement `buildGridItems` until the test passes.
- [ ] `useColumns()` reads `--columns` with `useSyncExternalStore` and listens for window resizes.
- [ ] `RichContentRenderer` uses an exhaustive `switch` on `type`. `ProductGrid` renders the items with stable keys that cannot collide between products and content.

**Not in this phase:** remote configuration, content targeted by category, more than two types.

### Acceptance criteria

- [ ] The banner spans every column and follows row 2: after 6, 4 or 2 products. Later rows continue below it.
- [ ] Changing only `afterRow` moves the banner. Changing only the configuration entry swaps it for a section header.
- [ ] After any mix of resizing, filtering and scrolling, the banner appears at most once, in the right place.
- [ ] The placement test passes.
- [ ] A type missing from the `switch` fails the type check.

### Verification steps

1. Run `npm test`, `npm run typecheck` and `npm run build`. All exit with code 0.
2. With all products shown, resize across 640px and 1024px in both directions. The banner moves to the correct row each time.
3. At 1024px, select each category. The banner follows row 2 every time, including the 4-product categories.
4. At each column count, scroll to the end. There is one banner, and it does not move as batches load.
5. Set `afterRow` to 1, then 3, then 99. The banner follows row 1, then row 3, then is absent. Restore 2.
6. Change the entry to a `sectionHeader`, confirm it appears, and restore the banner. `git diff` shows only the configuration file changed during steps 5 and 6.
7. Temporarily remove one `case`, confirm `npm run typecheck` fails, and restore it.

---

## Phase 4: Application States, Verification and Documentation

### Requirements mapping

| ID | Covered here |
| -- | ------------ |
| FR-010 | Distinct loading, empty and error states |
| FR-011 | Retry |
| FR-013 | Skeleton tiles |
| NFR-005 | Keyboard use and wireframe check |
| DR-001, DR-002 | README and submission safety |
| All others | Final regression check |

### Scope

**Create:** `ProductGridSkeleton`, `ErrorState` and `EmptyState` in `components/`, and `README.md`.
**Modify:** `useProducts`, `ProductListing`, `app/page.tsx`, and the documents in `docs/`.

- [ ] `ProductGridSkeleton` shows 6 placeholder tiles using the same grid CSS, with `role="status"`. Use it as the Suspense fallback too.
- [ ] `ErrorState` has `role="alert"` and a Retry button. `EmptyState` shows "No products found".
- [ ] Add `retry` to the error result of `useProducts`. It returns to the loading state and requests again.
- [ ] Add the 10-second timeout to the request. A timeout shows the error state; an abort on unmount does not.
- [ ] Write the README: setup, scripts, architecture summary, how to move or add rich content, AI tools used, known limitations.
- [ ] Record final results in the journal, and update the status lines in this plan and the design.

**Not in this phase:** new features, visual polish beyond the wireframe, a broader test suite.

### Acceptance criteria

- [ ] Loading, empty and error look clearly different, and each can be demonstrated.
- [ ] Retry recovers from an error without a page reload.
- [ ] The filter and every button are reachable by keyboard, with visible focus.
- [ ] Someone new can run the app using only the README.
- [ ] The repository contains no credentials or personal information that should not be shared.

### Verification steps

1. **Loading:** throttle the network in DevTools. Skeletons appear in the correct number of columns.
2. **Error:** block the API request and reload. Unblock it and press Retry. The skeletons and then the grid appear.
3. **Timeout:** hold the response for more than 10 seconds. The error state appears.
4. **Empty:** override the response with `[]`. "No products found" appears.
5. Repeat the Phase 2 and Phase 3 browser checks on the production build.
6. Run `npm test`, `npm run typecheck` and `npm run build` one last time.
7. Clone the repository into a new folder and follow the README from the start.
8. Review `git ls-files` and the full diff for secrets, build output and unintended files.
9. Rehearse the demonstration: features, moving the banner through configuration, architecture, adding a content type, and limitations. Reserve about five minutes for it.

## Requirement coverage

All 14 functional, 6 non-functional and 2 delivery requirements are assigned to a phase. The assignment also asks for a continuous video recording, which [Requirements.md](Requirements.md) does not list. It is not code work, so it is tracked as open issue O-1 in the [journal](development-journal.md#5-open-issues).
