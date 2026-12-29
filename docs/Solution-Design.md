# Product Listing Page: Solution Design

- **Status:** Design approved, Phases 1 and 2 implemented
- **Requirements:** [Requirements.md](Requirements.md) (IDs such as FR-007 and D-5 refer to that file)
- **Stack:** Next.js App Router, React, TypeScript, CSS Modules, native Fetch API

## 1. Summary

The browser fetches the 20-product catalogue once. Filtering, infinite scroll and rich content placement then work on that list in memory, with no further product requests.

Rich content is placed by **visual row**. CSS decides how many columns the grid has, the grid reads that number, and a pure function groups products into rows and inserts each configured item after its row. No product index appears in the configuration or the grid code.

The only runtime dependencies are Next.js and React.

## 2. Components

```
page.tsx                      server: page shell and Suspense boundary
└─ ProductListing             client: fetch status, category from the URL
   ├─ CategoryFilter          native <select>
   ├─ ProductGridSkeleton | ErrorState | EmptyState
   └─ InfiniteProducts        key={category}: visible count and scroll observer
      └─ ProductGrid          column count and placement
         ├─ ProductCard
         └─ RichContentRenderer → PromoBanner | SectionHeader
```

| Unit                                                            | Responsibility                                                         |
| --------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `useProducts`                                                   | Fetches and validates products. Exposes loading, error, ready and retry. |
| `ProductListing`                                                | Chooses which state to show. Reads and updates the category in the URL. |
| `InfiniteProducts`                                              | Decides how many products are visible.                                 |
| `ProductGrid`                                                   | Renders the ordered list of products and rich content.                 |
| `buildGridItems`                                                | Pure function that places rich content. Knows nothing about React.     |
| `useColumns`                                                    | Reads the current column count from CSS.                               |
| `RichContentRenderer`                                           | Maps a rich content type to its component.                             |
| `ProductCard`, `CategoryFilter`, `PromoBanner`, `SectionHeader` | Presentational: props in, markup out.                                  |

`page.tsx` needs the Suspense boundary because `ProductListing` calls `useSearchParams`; without it, the production build fails.

### Proposed files

```
app/          layout.tsx, page.tsx, globals.css
components/   the components above, with their CSS Modules
config/       rich-content.ts
hooks/        useProducts.ts, useColumns.ts
lib/          products.ts (types, fetch, validation)
              grid-items.ts, grid-items.test.ts
```

## 3. Data flow and state ownership

```
fetch once → filter by category → slice to visible count → group into rows → render
```

| State                                         | Owner                         |
| --------------------------------------------- | ----------------------------- |
| Products and request status                   | `useProducts`                 |
| Selected category                             | The URL query string only     |
| Visible product count                         | `InfiniteProducts`            |
| Column count                                  | CSS, read by `useColumns`     |
| Filtered list, category options, "has more"   | Calculated during render      |

### Category filter

- The options come from the loaded products, so there is no separate categories request. The filter is disabled until products load.
- Selecting a category calls `window.history.pushState`. Next.js keeps `useSearchParams` in sync with it, so the page updates without a server request, and Back/Forward works.
- "All categories" removes the parameter. An unknown category is treated as "All categories" (FR-012).
- The API value `jewelery` is kept for filtering and displayed as "Jewelry".

### Infinite scroll

- `InfiniteProducts` starts at 8 products and adds up to 8 more each time.
- `key={category}` remounts it when the category changes, which resets the count to 8 without a synchronizing effect.
- An `IntersectionObserver` watches an element below the grid, with a 200px margin so the next batch appears early. The element exists only while more products remain, so loading stops by itself.
- The observer is re-created after each batch. An observer only reports *changes* in visibility, so on a tall screen where the element never leaves view, loading would otherwise stall.
- Each batch extends one slice of a list with unique IDs, so scrolling cannot create duplicates.

## 4. Rich content placement

### Configuration

```ts
export type RichContent = { id: string; afterRow: number } & (
  | { type: 'promoBanner'; title: string; text: string }
  | { type: 'sectionHeader'; title: string }
);

export const richContent: RichContent[] = [
  {
    id: 'discover',
    type: 'promoBanner',
    afterRow: 2,
    title: 'Discover more products',
    text: 'Find something new in every category.',
  },
];
```

`afterRow` starts at 1 and counts product rows only, not rich content. Items configured for the same row appear in configuration order.

Only the banner is active by default. The section header is supported and can be shown by editing this file.

### Step 1: CSS owns the column count

```css
:root { --columns: 1; }
@media (min-width: 640px)  { :root { --columns: 2; } }
@media (min-width: 1024px) { :root { --columns: 4; } }

.grid      { display: grid; grid-template-columns: repeat(var(--columns), minmax(0, 1fr)); }
.fullWidth { grid-column: 1 / -1; }
```

Breakpoints are defined once, so the layout and the placement logic cannot disagree.

### Step 2: the grid reads it

`useColumns` uses `useSyncExternalStore` to read `--columns` and listens for window resizes. React re-renders only when the number changes, not on every resize event.

### Step 3: a pure function places the content

```ts
chunk(products, columns).flatMap((row, i) => [
  ...row.map(toProductItem),
  ...richContent.filter((c) => c.afterRow === i + 1),
]);
```

| Case                                      | Result                                                                    |
| ----------------------------------------- | ------------------------------------------------------------------------- |
| Row 2 at 4, 2 or 1 columns                | Banner follows product 8, 4 or 2                                          |
| 6 products at 4 columns (rows of 4 and 2) | The incomplete second row counts, so the banner follows it (D-4)          |
| Configured row does not exist, such as row 2 with 4 products at 4 columns | The item is not shown (D-5) |
| More products load by scrolling           | An item appears once its row is visible, and earlier items stay in place  |
| Screen is resized                         | The item moves to its new position; stable keys avoid recreating it       |

The HTML order always matches the visual order, so keyboard and screen-reader users meet the banner where it appears on screen.

### Adding a content type

1. Create the component.
2. Add its shape to the `RichContent` type.
3. Add one `case` to the `switch` in `RichContentRenderer`.

The `switch` is exhaustive, so the compiler reports a missing case. `ProductGrid` and `buildGridItems` do not change.

## 5. Responsive behavior

| Screen  | Width           | Columns |
| ------- | --------------- | ------- |
| Mobile  | Below 640px     | 1       |
| Tablet  | 640px to 1023px | 2       |
| Desktop | 1024px and up   | 4       |

- `minmax(0, 1fr)` lets columns shrink below their content width, which prevents long titles from causing horizontal scroll at 375px.
- Images sit in a fixed-ratio box with `object-fit: contain`, so tiles do not jump as images load.
- Skeleton tiles use the same grid CSS, so they have the correct columns from the first paint.

## 6. Loading, empty and error states

| State   | Trigger                                                                              | Display                         | How to demonstrate                               |
| ------- | ------------------------------------------------------------------------------------ | ------------------------------- | ------------------------------------------------ |
| Loading | Request in progress                                                                  | Skeleton tiles                  | Slow network in DevTools                         |
| Error   | Network failure, non-2xx response, 10-second timeout or invalid data                 | Message and Retry button        | Block the API request in DevTools, then unblock it and retry |
| Empty   | No matching products                                                                 | "No products found" message     | Override the API response with `[]` in DevTools  |

- Because the API can return status 200 with an empty body, the response is validated before use: it must be an array whose items have the fields a tile needs. Anything else is an error.
- The empty state cannot be reached with today's live data, because every category has products and unknown categories show everything.
- The error message uses `role="alert"` and the loading state uses `role="status"`, so screen readers announce them.

## 7. Alternatives considered

### Rich content placement

| Option                                      | Decision     | Reason                                                                                                                                                       |
| ------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Group products into rows                    | **Selected** | Small, testable, and HTML order matches visual order. Needs a hook to read the column count.                                                                 |
| CSS only (`grid-row: 3; grid-column: 1 / -1`) | Rejected     | Needs no JavaScript, but HTML order can differ from visual order, and a short list leaves an empty gap instead of hiding the item.                            |
| One copy per breakpoint, shown by CSS       | Rejected     | Needs no measuring, but duplicates content and ties the configuration to breakpoints.                                                                        |

### Other choices

| Selected                       | Alternative               | Reason and cost                                                                                                                            |
| ------------------------------ | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Fetch in the browser           | Fetch in a Server Component | Retry is simple, and it avoids possible Cloudflare blocks on server requests. Cost: slower first product paint and weaker SEO.            |
| Fetch all products once        | Fetch per batch or category | The API has no working pagination and only 20 products. Cost: unsuitable for a large catalogue.                                          |
| Exhaustive `switch`            | Component registry object | Type-safe without casts or complex types. Cost: none at this size.                                                                          |
| Plain `<img loading="lazy">`   | `next/image`              | Next.js would fetch images from the server, with the same blocking risk. Cost: images are not resized or converted.                         |
| CSS Modules                    | Tailwind                  | No extra dependency.                                                                                                                        |

## 8. Verification

- **Automated:** one test for `buildGridItems` using Node's built-in test runner. It covers 4, 2 and 1 columns, an incomplete last row, and too few rows (NFR-006).
- **Build:** type check and production build pass (NFR-001).
- **Manual, in a browser:**
  - The banner follows row 2 at each column count, including while resizing. It is absent when there is no row 2.
  - Filter, clear, reload and Back/Forward behave as described.
  - Scrolling shows 8, 16 and then 20 products, with one products request in the production build.
  - Changing only `afterRow` or `type` in the configuration moves or replaces the content.
  - Each state in section 6 appears, and Retry recovers from an error.

## 9. Known limitations

- **Batch size and columns are linked.** Batches of 8 fill complete rows at 1, 2 or 4 columns. With 3 columns, a batch would end in an incomplete row and the banner could move as products load, so the batch size would have to change too.
- **Large catalogues need a different approach.** They would require server-side pagination and filtering. Row placement would still work, because it only needs the visible products.
- **Rich content can end the list.** On desktop, the 6-product categories have only two rows, so the banner is the last item when one is selected.
- **Small categories have no banner on desktop.** Men's clothing and Jewelry have 4 products, which is one row of 4. The banner still appears on tablet and mobile.
- **Scroll depth is not saved.** Reloading or changing category returns to the first 8 products.
