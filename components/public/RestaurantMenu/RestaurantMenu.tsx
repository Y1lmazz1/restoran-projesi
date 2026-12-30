'use client';

import { useState, useRef, useMemo } from 'react';
import styles from './RestaurantMenu.module.css';

export interface PublicMenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  weight?: string;
  allergens?: string[];
  featured?: boolean;
}

const ITEMS_PER_PAGE = 4;

const CATEGORY_META: Record<string, { subtitle: string; shortLabel: string }> = {
  'Çorbalar & Başlangıçlar': {
    subtitle: 'Günlük taze pişen sıcak çorbalar ve yöresel başlangıçlar',
    shortLabel: 'Çorbalar',
  },
  'Mezeler & Salatalar': {
    subtitle: 'Mevsim yeşillikleri, taş dibek ezmeler ve soğuk mezeler',
    shortLabel: 'Mezeler',
  },
  'Ocakbaşı & Kebaplar': {
    subtitle: 'Meşe közünde zırh kıyması ve dinlendirilmiş etler',
    shortLabel: 'Kebaplar',
  },
  'Taş Fırın': {
    subtitle: 'Odun ateşinde ince açılmış çıtır lahmacun ve pideler',
    shortLabel: 'Taş Fırın',
  },
  'Tatlılar': {
    subtitle: 'Geleneksel şerbetli ve fırın sütlü tatlılar',
    shortLabel: 'Tatlılar',
  },
  'İçecekler': {
    subtitle: 'Bakır kupada yayık ayranı, şalgam ve soğuk içecekler',
    shortLabel: 'İçecekler',
  },
};

interface BookPage {
  category: string;
  partIndex: number;
  totalParts: number;
  items: PublicMenuItem[];
}

function MenuThumb({ item }: { item: PublicMenuItem }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={styles.thumb}>
      {item.imageUrl && !failed ? (
        <img
          src={item.imageUrl}
          alt={item.name}
          className={styles.thumbImg}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className={styles.thumbFallback} aria-hidden="true">🍽️</span>
      )}
    </div>
  );
}

interface RestaurantMenuProps {
  items: PublicMenuItem[];
  categories: readonly string[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  searchTerm: string;
  onResetFilters: () => void;
}

export default function RestaurantMenu({
  items,
  categories,
  selectedCategory,
  onSelectCategory,
  searchTerm,
  onResetFilters,
}: RestaurantMenuProps) {
  const [currentPageIdx, setCurrentPageIdx] = useState(0);
  const [flipDir, setFlipDir] = useState<'forward' | 'backward' | null>(null);
  const [flipKey, setFlipKey] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const isSearching = searchTerm.trim().length > 0;

  // Her kategoriyi en fazla 4 ürünlük sayfalara böl
  const bookPages = useMemo<BookPage[]>(() => {
    const pages: BookPage[] = [];
    categories.forEach((cat) => {
      const catItems = items.filter((i) => i.category === cat);
      if (catItems.length === 0) return;
      const totalParts = Math.ceil(catItems.length / ITEMS_PER_PAGE);
      for (let p = 0; p < totalParts; p++) {
        pages.push({
          category: cat,
          partIndex: p + 1,
          totalParts,
          items: catItems.slice(p * ITEMS_PER_PAGE, (p + 1) * ITEMS_PER_PAGE),
        });
      }
    });
    return pages;
  }, [categories, items]);

  const safePageIdx = Math.min(currentPageIdx, Math.max(0, bookPages.length - 1));
  const activePage = bookPages[safePageIdx];
  const activeCategory = activePage?.category ?? selectedCategory;

  const goToPage = (targetIdx: number) => {
    if (bookPages.length === 0) return;
    const bounded = ((targetIdx % bookPages.length) + bookPages.length) % bookPages.length;
    if (bounded !== safePageIdx) {
      setFlipDir(bounded > safePageIdx ? 'forward' : 'backward');
      setFlipKey((k) => k + 1);
      setCurrentPageIdx(bounded);
      onSelectCategory(bookPages[bounded].category);
    }
  };

  const jumpToCategory = (cat: string) => {
    const targetIdx = bookPages.findIndex((p) => p.category === cat);
    if (targetIdx !== -1) {
      goToPage(targetIdx);
    } else {
      onSelectCategory(cat);
    }
  };

  const handlePrevPage = () => {
    setFlipDir('backward');
    setFlipKey((k) => k + 1);
    const prev = safePageIdx > 0 ? safePageIdx - 1 : bookPages.length - 1;
    setCurrentPageIdx(prev);
    if (bookPages[prev]) onSelectCategory(bookPages[prev].category);
  };

  const handleNextPage = () => {
    setFlipDir('forward');
    setFlipKey((k) => k + 1);
    const next = safePageIdx < bookPages.length - 1 ? safePageIdx + 1 : 0;
    setCurrentPageIdx(next);
    if (bookPages[next]) onSelectCategory(bookPages[next].category);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || isSearching) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) > 48) {
      if (diff < 0) handleNextPage();
      else handlePrevPage();
    }
  };

  const pageFlipClass =
    flipDir === 'forward'
      ? styles.pageFlipForward
      : flipDir === 'backward'
      ? styles.pageFlipBackward
      : '';

  const pageNumberStr = String(safePageIdx + 1).padStart(2, '0');

  return (
    <div className={styles.bookWrapper} data-tour="menu-list">
      {/* Üst Kitap Ayracı Sekmeleri — Doğrudan o kategori sayfasına animasyonla açılır */}
      <nav className={styles.bookmarkTabs} data-tour="menu-categories" aria-label="Menü kitabı bölümleri">
        {categories.map((cat, idx) => {
          const meta = CATEGORY_META[cat];
          const firstPageForCat = bookPages.findIndex((p) => p.category === cat);
          const isActive = !isSearching && activeCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => jumpToCategory(cat)}
              disabled={firstPageForCat === -1}
              className={`${styles.bookmarkTab} ${isActive ? styles.bookmarkTabActive : ''}`}
            >
              <span className={styles.bookmarkNo}>0{idx + 1}</span>
              <span>{meta?.shortLabel ?? cat}</span>
            </button>
          );
        })}
      </nav>

      {/* Ciltli Menü Kitabı */}
      <div
        className={styles.boundBook}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className={styles.bookSpine} aria-hidden="true">
          <span className={styles.spineBrand}>KOR OCAKBAŞI</span>
        </div>

        <div className={styles.pageStage}>
          <div key={flipKey} className={`${styles.menuPage} ${pageFlipClass}`}>
            <div className={styles.pageInnerFrame}>
              <div className={styles.pageTopBar}>
                <span className={styles.crest}>✦ KOR OCAKBAŞI ✦</span>
                <span className={styles.representativeNote}>Temsili sunum görselleri</span>
              </div>

              <div className={styles.pageContentArea}>
                {items.length === 0 ? (
                  <div className={styles.emptyState}>
                    <p>Aradığınız kritere uygun ürün bulunamadı.</p>
                    <button type="button" onClick={onResetFilters} className={styles.resetBtn}>
                      Filtreleri Temizle
                    </button>
                  </div>
                ) : isSearching ? (
                  <div className={styles.sections}>
                    {categories
                      .filter((cat) => items.some((i) => i.category === cat))
                      .map((categoryName) => (
                        <section key={categoryName} className={styles.categorySection}>
                          <header className={styles.categoryHeader}>
                            <div className={styles.categoryRule} />
                            <div className={styles.categoryTitleWrap}>
                              <h3 className={styles.categoryTitle}>{categoryName}</h3>
                            </div>
                            <div className={styles.categoryRule} />
                          </header>
                          <ul className={styles.dishList}>
                            {items
                              .filter((i) => i.category === categoryName)
                              .map((item) => (
                                <li key={item.id} className={styles.dishRow}>
                                  <MenuThumb item={item} />
                                  <div className={styles.dishBody}>
                                    <div className={styles.dishTopLine}>
                                      <span className={styles.dishName}>
                                        {item.name}
                                        {item.featured && (
                                          <span className={styles.featuredTag}>Şefin Önerisi</span>
                                        )}
                                      </span>
                                      <span className={styles.dottedLeader} aria-hidden="true" />
                                      <span className={styles.dishPrice}>₺{item.price}</span>
                                    </div>
                                    <p className={styles.dishDesc}>{item.description}</p>
                                    {(item.weight || (item.allergens && item.allergens.length > 0)) && (
                                      <div className={styles.dishMetaRow}>
                                        {item.weight && (
                                          <span className={styles.weightTag}>{item.weight}</span>
                                        )}
                                        {item.allergens && item.allergens.length > 0 && (
                                          <span className={styles.allergenNote}>
                                            Alerjen: {item.allergens.join(', ')}
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </li>
                              ))}
                          </ul>
                        </section>
                      ))}
                  </div>
                ) : activePage ? (
                  <section className={styles.categorySection}>
                    <header className={styles.categoryHeader}>
                      <div className={styles.categoryRule} />
                      <div className={styles.categoryTitleWrap}>
                        <span className={styles.pageNoBadge}>
                          SAYFA {pageNumberStr}
                          {activePage.totalParts > 1
                            ? ` · BÖLÜM ${activePage.partIndex}/${activePage.totalParts}`
                            : ''}
                        </span>
                        <h3 className={styles.categoryTitle}>{activePage.category}</h3>
                        {CATEGORY_META[activePage.category] && (
                          <p className={styles.categorySub}>
                            {CATEGORY_META[activePage.category].subtitle}
                          </p>
                        )}
                      </div>
                      <div className={styles.categoryRule} />
                    </header>

                    <ul className={styles.dishList}>
                      {activePage.items.map((item) => (
                        <li key={item.id} className={styles.dishRow}>
                          <MenuThumb item={item} />

                          <div className={styles.dishBody}>
                            <div className={styles.dishTopLine}>
                              <span className={styles.dishName}>
                                {item.name}
                                {item.featured && (
                                  <span className={styles.featuredTag}>Şefin Önerisi</span>
                                )}
                              </span>
                              <span className={styles.dottedLeader} aria-hidden="true" />
                              <span className={styles.dishPrice}>₺{item.price}</span>
                            </div>

                            <p className={styles.dishDesc}>{item.description}</p>

                            {(item.weight || (item.allergens && item.allergens.length > 0)) && (
                              <div className={styles.dishMetaRow}>
                                {item.weight && (
                                  <span className={styles.weightTag}>{item.weight}</span>
                                )}
                                {item.allergens && item.allergens.length > 0 && (
                                  <span className={styles.allergenNote}>
                                    Alerjen: {item.allergens.join(', ')}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                ) : null}
              </div>

              {/* Sayfa Altı Çevirme Kontrolü */}
              {!isSearching && bookPages.length > 0 && (
                <footer className={styles.pageFooter}>
                  <button type="button" onClick={handlePrevPage} className={styles.flipBtn}>
                    ← Önceki Sayfa
                  </button>
                  <span className={styles.pageCounter}>
                    Sayfa {safePageIdx + 1} / {bookPages.length}
                  </span>
                  <button type="button" onClick={handleNextPage} className={styles.flipBtnPrimary}>
                    Sonraki Sayfa →
                  </button>
                </footer>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
