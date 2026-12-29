import assert from "node:assert/strict";
import { test } from "node:test";
import type { RichContent } from "@/config/rich-content";
import type { Product } from "@/lib/products";
import { buildGridItems } from "./grid-items.ts";

const banner: RichContent = {
  id: "banner",
  type: "promoBanner",
  afterRow: 2,
  title: "Title",
  text: "Text",
};

function makeProducts(count: number): Product[] {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    title: `Product ${index + 1}`,
    price: 1,
    image: "",
    category: "",
    rating: { rate: 1, count: 1 },
  }));
}

const cases = [
  { products: 9, columns: 4, bannerAfter: 8 },
  { products: 9, columns: 2, bannerAfter: 4 },
  { products: 9, columns: 1, bannerAfter: 2 },
  { products: 6, columns: 4, bannerAfter: 6 }, // incomplete last row (D-4)
  { products: 4, columns: 4, bannerAfter: null }, // no row 2 (D-5)
];

for (const { products, columns, bannerAfter } of cases) {
  test(`${products} products in ${columns} columns: banner after ${bannerAfter ?? "nothing (hidden)"}`, () => {
    const input = makeProducts(products);
    const expected: (number | string)[] = input.map((product) => product.id);
    if (bannerAfter !== null) expected.splice(bannerAfter, 0, "banner");

    const items = buildGridItems(input, [banner], columns);

    // Also proves that every product remains, in its original order.
    assert.deepEqual(
      items.map((item) =>
        item.kind === "product" ? item.product.id : item.content.id,
      ),
      expected,
    );
  });
}
