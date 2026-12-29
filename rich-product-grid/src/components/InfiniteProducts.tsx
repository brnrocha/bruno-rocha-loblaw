import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/products";
import styles from "./InfiniteProducts.module.css";
import { ProductGrid } from "./ProductGrid";

// Must fill complete rows at every column count (4, 2 and 1). See D-8.
const BATCH_SIZE = 8;

export function InfiniteProducts({ products }: { products: Product[] }) {
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const loadMoreRef = useRef<HTMLParagraphElement>(null);
  const hasMore = visibleCount < products.length;

  // Re-created after each batch: an observer only reports changes in visibility,
  // so loading would stall on tall screens where the target never leaves view.
  useEffect(() => {
    const target = loadMoreRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect();
          setVisibleCount((count) => count + BATCH_SIZE);
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [visibleCount, hasMore]);

  return (
    <>
      <ProductGrid products={products.slice(0, visibleCount)} />
      {hasMore && (
        <p ref={loadMoreRef} className={styles.loadMore}>
          Continue loading products
        </p>
      )}
    </>
  );
}
