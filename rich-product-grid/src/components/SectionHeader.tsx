import styles from "./SectionHeader.module.css";

export function SectionHeader({ title }: { title: string }) {
  return <h2 className={styles.header}>{title}</h2>;
}
