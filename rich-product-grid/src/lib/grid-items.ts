import type { RichContent } from "@/config/rich-content";
import type { Product } from "@/lib/products";

export type GridItem =
  | { kind: "product"; product: Product }
  | { kind: "richContent"; content: RichContent };

/** Groups products into visual rows and places each item after its row. */
export function buildGridItems(
  products: Product[],
  richContent: RichContent[],
  columns: number,
): GridItem[] {
  const items: GridItem[] = [];

  for (let start = 0, row = 1; start < products.length; start += columns, row++) {
    for (const product of products.slice(start, start + columns)) {
      items.push({ kind: "product", product });
    }
    for (const content of richContent) {
      if (content.afterRow === row) items.push({ kind: "richContent", content });
    }
  }

  return items;
}
