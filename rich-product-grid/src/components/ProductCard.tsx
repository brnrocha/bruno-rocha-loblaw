import type { Product } from "@/lib/products";
import styles from "./ProductCard.module.css";

const priceFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function ProductCard({ product }: { product: Product }) {
  const { title, price, image, rating } = product;

  return (
    <article className={styles.card}>
      <div className={styles.imageBox}>
        {/* Plain <img> by design: next/image would fetch through our server (J-7). */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.image} src={image} alt="" loading="lazy" />
      </div>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.price}>{priceFormat.format(price)}</p>
      <p className={styles.rating}>
        <span aria-hidden="true">★ </span>
        {rating.rate} out of 5 ({rating.count} reviews)
      </p>
      {/* Intentionally has no action: cart functionality is out of scope (D-6). */}
      <button
        type="button"
        className={styles.button}
        aria-label={`Add to Cart: ${title}`}
      >
        Add to Cart
      </button>
    </article>
  );
}
