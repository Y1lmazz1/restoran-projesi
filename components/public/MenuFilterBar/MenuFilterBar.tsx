'use client';

import styles from './MenuFilterBar.module.css';

interface MenuFilterBarProps {
  categories?: string[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
}

export default function MenuFilterBar({
  categories = [],
  selectedCategory,
  onSelectCategory,
  searchTerm,
  onSearchChange,
}: MenuFilterBarProps) {
  return (
    <div className={styles.filterWrap}>
      <input
        type="text"
        placeholder="Lezzet, malzeme veya yemek ara..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className={styles.searchInput}
        data-tour="menu-search"
        aria-label="Menüde ara"
      />

      <div className={styles.categoriesContainer} data-tour="menu-categories">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelectCategory(cat)}
              className={`${styles.categoryButton} ${isActive ? styles.categoryButtonActive : ''}`}
            >
              {cat}
            </button>
          );
        })}
      </div>
    </div>
  );
}
