import styles from "./StateMessage.module.css";

export function EmptyState() {
  return (
    <div role="status" className={styles.message}>
      <h2 className={styles.title}>No products found</h2>
    </div>
  );
}
