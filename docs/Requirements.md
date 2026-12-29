# Product Listing Page: Requirements

- **Source:** "Web Interview Assignment: Building a Rich Product Listing Page with Agentic AI"
- **Stack:** Next.js, React, TypeScript
- **Data:** [Fake Store API](https://fakestoreapi.com)
- **Time:** 45 minute target, 60 minute maximum including the demo

IDs are stable: they are never renumbered or reused.

## 1. Functional requirements

### Explicit (from the assignment)

| ID     | Requirement                            | Acceptance criteria                                                                                        |
| ------ | -------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| FR-001 | Responsive product grid                | 4 columns on desktop, 2 on tablet, 1 on mobile. No horizontal scroll at 375px.                             |
| FR-002 | Reusable product tile                  | Shows image, title, price, customer rating and an Add to Cart button. The button changes no cart state.    |
| FR-003 | Category filter                        | Selecting a category shows only its products, without a page refresh.                                      |
| FR-004 | Clear filter                           | Choosing "All categories" restores the full list, without a page refresh.                                  |
| FR-005 | Infinite scroll                        | 8 products show first. Nearing the end of the list reveals up to 8 more.                                   |
| FR-006 | No duplicates, clear stop              | Each product ID appears once. Loading stops when all matching products are shown.                          |
| FR-007 | Full-width rich content in the grid    | A promotional banner spans every column and appears after product row 2, with later product rows below it. |
| FR-008 | Configuration-driven type and row      | Editing only the local configuration changes a component's type or row. No grid code changes.              |
| FR-009 | Rich content works with other features | After resizing, filtering or scrolling, each item appears at most once and after its configured row.       |
| FR-010 | Loading, empty and error states        | Each state is visibly distinct and can be demonstrated.                                                    |

### Approved enhancements (not required by the assignment)

| ID     | Requirement              | Acceptance criteria                                                                                                                     |
| ------ | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| FR-011 | Retry button             | The error state has a Retry button that requests the products again and shows the grid on success.                                      |
| FR-012 | Filter in the URL        | The selected category is in the query string. Reload, shared links and Back/Forward restore it. An unknown category shows all products. |
| FR-013 | Skeleton loaders         | Placeholder tiles in the same grid layout show during the initial load.                                                                 |
| FR-014 | Second rich content type | A section header can be placed through the same configuration as the banner.                                                            |

## 2. Non-functional requirements

| ID      | Requirement                           | Acceptance criteria                                                                                                        |
| ------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| NFR-001 | Next.js, React and TypeScript         | Type check and production build pass.                                                                                      |
| NFR-002 | Extensible rich content               | A new type needs only its component, its type definition and its registration.                                             |
| NFR-003 | Maintainable components               | Data fetching, rich content placement and tile display are separate.                                                       |
| NFR-004 | Efficient fetching and rendering      | Scrolling and filtering do not refetch products already loaded.                                                            |
| NFR-005 | Simple, usable design                 | Follows the assignment wireframe. The filter and buttons work by keyboard.          |
| NFR-006 | Placement test (approved enhancement) | One small automated test covers rich content placement: different column counts, an incomplete last row, and too few rows. |

## 3. Delivery requirements

| ID     | Requirement                                                                                           |
| ------ | ----------------------------------------------------------------------------------------------------- |
| DR-001 | An accessible Git repository with a README covering local setup, AI tools used and known limitations. |
| DR-002 | No credentials or sensitive information in the submission.                                            |

## 4. Decisions

| ID  | Decision                                                     | Reason                                                                                                       |
| --- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| D-1 | **Replaced by D-7.** Desktop uses 3 columns, not the 4 in the wireframe.          | The smallest category has 4 products, so every category reaches row 2 and the banner always has a place.     |
| D-2 | A "row" is a visual row at the current column count.         | The banner follows row 2 on every screen size: after 8 products on desktop, 4 on tablet and 2 on mobile.     |
| D-3 | **Replaced by D-8.** Batches contain 6 products.                                  | 6 divides evenly by 3, 2 and 1, so rows stay complete while scrolling. The full list loads as 6, 6, 6 and 2. |
| D-4 | An incomplete last row counts as a row.                      | On desktop, a 6-product category has rows of 4 and 2, with the banner after the second.                      |
| D-5 | Rich content is hidden if its configured row does not exist. | This avoids several items stacking at the end of a short list.                                               |
| D-6 | Add to Cart is visible but does nothing.                     | The assignment excludes cart functionality.                                                                  |
| D-7 | Desktop uses 4 columns. Replaces D-1. | Requested in [change request 01](change-request-01.md), and matches the wireframe. On desktop, 4-product categories have one row, so they show no banner (D-5). |
| D-8 | Batches contain 8 products. Replaces D-3. | 8 divides evenly by 4, 2 and 1, so rows stay complete while scrolling. The full list loads as 8, 8 and 4. |

## 5. API constraints

Observed by calling the live API:

- There are 20 products: electronics 6, women's clothing 6, men's clothing 4, jewelery 4.
- Pagination does not work: `?limit=5&page=2` returns the same products as `?limit=5`. Products are therefore fetched once and revealed in batches in the browser.
- The API spells the category `jewelery`. Requests and filters use that value; the page displays "Jewelry".
- An unknown product ID returns status 200 with an empty body, so a 200 status alone does not prove the data is valid.
- GET requests succeeded, but a HEAD request received a 403 from Cloudflare. Some automated requests may be blocked, which would trigger the error state.

## 6. Out of scope

Shopping cart, sorting, authentication, search, product detail pages, comprehensive automated testing and production-grade optimization.
