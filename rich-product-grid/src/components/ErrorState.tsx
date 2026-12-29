import styles from "./StateMessage.module.css";

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className={`${styles.message} ${styles.error}`}>
      <h2 className={styles.title}>Products could not be loaded</h2>
      <p className={styles.text}>Check your connection and try again.</p>
      <button type="button" className={styles.button} onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}
