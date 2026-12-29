import { richContent } from "@/config/rich-content";
import { useColumns } from "@/hooks/useColumns";
import { buildGridItems } from "@/lib/grid-items";
import type { Product } from "@/lib/products";
import { ProductCard } from "./ProductCard";
import styles from "./ProductGrid.module.css";
import { RichContentRenderer } from "./RichContentRenderer";

export function ProductGrid({ products }: { products: Product[] }) {
  const items = buildGridItems(products, richContent, useColumns());

  return (
    <ul className={styles.grid}>
      {items.map((item) =>
        item.kind === "product" ? (
          <li key={`product-${item.product.id}`}>
            <ProductCard product={item.product} />
          </li>
        ) : (
          <li key={`content-${item.content.id}`} className={styles.fullWidth}>
            <RichContentRenderer content={item.content} />
          </li>
        ),
      )}
    </ul>
  );
}
