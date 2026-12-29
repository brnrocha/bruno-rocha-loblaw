import cardStyles from "./ProductCard.module.css";
import gridStyles from "./ProductGrid.module.css";
import styles from "./ProductGridSkeleton.module.css";

const TILE_COUNT = 8; // One batch of products.

export function ProductGridSkeleton() {
  return (
    <div role="status">
      <span className="visuallyHidden">Loading products…</span>
      <div className={gridStyles.grid} aria-hidden="true">
        {Array.from({ length: TILE_COUNT }, (_, index) => (
          <div key={index} className={`${cardStyles.card} ${styles.tile}`}>
            <div className={`${cardStyles.imageBox} ${styles.block}`} />
            <div className={`${styles.block} ${styles.title}`} />
            <div className={`${styles.block} ${styles.price}`} />
            <div className={`${styles.block} ${styles.button}`} />
          </div>
        ))}
      </div>
    </div>
  );
}
