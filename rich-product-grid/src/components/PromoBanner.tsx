import styles from "./PromoBanner.module.css";

export function PromoBanner({ title, text }: { title: string; text: string }) {
  return (
    <section className={styles.banner}>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.text}>{text}</p>
    </section>
  );
}
