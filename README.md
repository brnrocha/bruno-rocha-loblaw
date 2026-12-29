# Rich Product Listing Page

A product listing page with a category filter, infinite scroll and full-width promotional content placed in the grid by configuration. It is built with Next.js, React and TypeScript, and uses products from the [Fake Store API](https://fakestoreapi.com).

## Run it locally

You need Node.js 24 (tested with 24.21.0) and an internet connection.

```bash
cd rich-product-grid
npm install
npm run dev
```

Open http://localhost:3000. No environment variables or API keys are needed.

| Command | Purpose |
| ------- | ------- |
| `npm run dev` | Start the development server |
| `npm run build`, then `npm start` | Build and run the production version |
| `npm test` | Run the rich content placement test |
| `npm run typecheck` | Check types |
| `npm run lint` | Run ESLint |

## Features

- Responsive grid: 4 columns on desktop, 2 on tablet and 1 on mobile
- Category filter stored in the URL, so reload, shared links and Back/Forward work
- Infinite scroll in batches of 8, with no duplicates
- Promotional banner after product row 2 at every screen size
- Loading, empty and error states, with Retry

Add to Cart is visible but does nothing, because the assignment excludes cart functionality.

## Move or change the rich content

Edit `rich-product-grid/src/config/rich-content.ts`. No grid code changes.

```ts
{
  id: "discover",
  type: "promoBanner", // or "sectionHeader", which has a title but no text
  afterRow: 2,         // starts at 1 and counts product rows only
  title: "Discover more products",
  text: "Find something new in every category.",
}
```

If the configured row does not exist, the content is hidden.

### Add a new content type

1. Create its component in `src/components/`.
2. Add its shape to the `RichContent` type in `src/config/rich-content.ts`.
3. Add a `case` to `src/components/RichContentRenderer.tsx`. The type check fails if you forget this step.

## How it works

```
fetch once → filter by category → take the visible batch → group into rows → render
```

- **Data:** `useProducts` fetches and validates all 20 products once, in the browser. Filtering and scrolling work in memory.
- **Columns:** CSS sets the column count in `src/app/globals.css`, and `useColumns` reads it. Breakpoints are defined only there.
- **Placement:** `buildGridItems` is a pure function that groups products into rows and inserts content after its row.

Source code is in `rich-product-grid/src/`.

| Document | Contents |
| -------- | -------- |
| [Requirements](docs/Requirements.md) | Scope, acceptance criteria and product decisions |
| [Solution design](docs/Solution-Design.md) | Architecture and alternatives considered |
| [Implementation plan](docs/implementation-plan.md) | Phases and checks |
| [Development journal](docs/development-journal.md) | Decisions, test results and issues found |
| [Change request 01](docs/change-request-01.md) | The move from 3 to 4 desktop columns |

## AI tools used

- **Claude Code (Claude Opus 5.6)** wrote the code, tests and documentation, one phase at a time. The author directed the work and approved each phase before the next began.
- **Playwright**, driven by Claude Code, ran the browser checks.

## Known limitations

- On desktop, men's clothing and Jewelry show no banner. They have 4 products each, which is one row, so row 2 does not exist.
- The batch size (8) fits 4, 2 and 1 columns. A 3-column layout would need a different batch size.
- All products are loaded at once, which suits 20 products but not a large catalogue.
- Products are fetched in the browser, so they are not in the initial HTML. This is weaker for search engines.
- Reloading or changing category returns to the first 8 products.
- The empty state appears only with simulated data, because every category has products.
- Automated tests cover only rich content placement. Everything else was checked in Chromium, not in other browsers.
