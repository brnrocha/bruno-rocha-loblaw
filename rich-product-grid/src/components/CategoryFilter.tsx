import styles from "./CategoryFilter.module.css";

type CategoryFilterProps = {
  categories: string[];
  selected: string;
  disabled: boolean;
  onChange: (category: string) => void;
};

function categoryLabel(category: string): string {
  // The API misspells this value. Only the label is corrected.
  if (category === "jewelery") return "Jewelry";
  return category.charAt(0).toUpperCase() + category.slice(1);
}

export function CategoryFilter({
  categories,
  selected,
  disabled,
  onChange,
}: CategoryFilterProps) {
  return (
    <label className={styles.filter}>
      Category
      <select
        className={styles.select}
        value={selected}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">All categories</option>
        {categories.map((category) => (
          <option key={category} value={category}>
            {categoryLabel(category)}
          </option>
        ))}
      </select>
    </label>
  );
}
