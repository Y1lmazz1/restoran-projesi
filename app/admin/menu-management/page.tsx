'use client';

import { useState, useMemo } from 'react';
import { MENU_CATEGORIES, RESTAURANT_MENU_ITEMS } from '@/lib/menuData';
import HelpTour, { type TourStep } from '@/components/common/HelpTour/HelpTour';
import styles from './page.module.css';

interface AdminMenuItem {
  id: number;
  name: string;
  category: string;
  price: number;
  weight?: string;
  allergens?: string[];
  active: boolean;
}

const MENU_ADMIN_TOUR: TourStep[] = [
  {
    target: 'menu-add-btn',
    title: 'Hızlı Ürün Ekleme',
    description: 'Sağ üstteki + Yeni Ürün butonuna basarak açılan pencereden menüye yeni yemek ekleyin.',
  },
  {
    target: 'menu-filter-bar',
    title: 'Kategori & Arama',
    description: '40 ürünlük menüyü kategoriye göre daraltın veya ürün adıyla arayın.',
  },
  {
    target: 'menu-admin-list',
    title: 'Fiyat & Yayında Kontrolü',
    description: 'Her ürünün fiyatını -10 / +10₺ ile anında güncelleyin veya tek tıkla yayından alın.',
  },
];

export default function MenuManagementPage() {
  const [items, setItems] = useState<AdminMenuItem[]>(() =>
    RESTAURANT_MENU_ITEMS.map((item) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      price: item.price,
      weight: item.weight,
      allergens: item.allergens,
      active: true,
    }))
  );
  const [selectedCat, setSelectedCat] = useState<string>('Tümü');
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Modal form
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState<string>(MENU_CATEGORIES[0]);
  const [newPrice, setNewPrice] = useState('');
  const [newWeight, setNewWeight] = useState('');

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const catOk = selectedCat === 'Tümü' || item.category === selectedCat;
      const q = searchTerm.trim().toLowerCase();
      const searchOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [items, selectedCat, searchTerm]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newPrice) return;
    setItems((prev) => [
      {
        id: Date.now(),
        name: newName.trim(),
        category: newCategory,
        price: Number(newPrice),
        weight: newWeight.trim() || undefined,
        active: true,
      },
      ...prev,
    ]);
    setNewName('');
    setNewPrice('');
    setNewWeight('');
    setIsModalOpen(false);
  };

  const adjustPrice = (id: number, delta: number) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, price: Math.max(5, i.price + delta) } : i))
    );
  };

  const toggleActive = (id: number) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, active: !i.active } : i))
    );
  };

  const deleteItem = (id: number, name: string) => {
    if (confirm(`"${name}" ürününü menüden silmek istediğinize emin misiniz?`)) {
      setItems((prev) => prev.filter((i) => i.id !== id));
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>Menü &amp; Ürün Yönetimi</h1>
            <HelpTour
              title="Menü Yönetimi"
              intro="Yeni ürün ekleme, hızlı fiyat güncelleme ve aktif/pasif durum yönetimini inceleyin."
              steps={MENU_ADMIN_TOUR}
              storageKey="kor_admin_menu_tour"
            />
          </div>
          <p className={styles.subtitle}>
            Toplam {items.length} ürün · Aktif: {items.filter((i) => i.active).length}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className={styles.addBtn}
          data-tour="menu-add-btn"
        >
          + Yeni Ürün
        </button>
      </header>

      <div className={styles.filterBar} data-tour="menu-filter-bar">
        <div className={styles.catPills}>
          {['Tümü', ...MENU_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={selectedCat === cat ? styles.pillActive : styles.pill}
            >
              {cat}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Ürün ara..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={styles.searchInput}
          aria-label="Menü ürünü ara"
        />
      </div>

      <section className={styles.listWrap} data-tour="menu-admin-list">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className={`${styles.itemRow} ${!item.active ? styles.itemRowInactive : ''}`}
          >
            <div className={styles.itemMain}>
              <div className={styles.itemTop}>
                <strong className={styles.itemName}>{item.name}</strong>
                <span className={styles.catTag}>{item.category}</span>
                {item.weight && <span className={styles.weightTag}>{item.weight}</span>}
              </div>
              {item.allergens && item.allergens.length > 0 && (
                <span className={styles.allergenText}>
                  Alerjen: {item.allergens.join(', ')}
                </span>
              )}
            </div>

            <div className={styles.itemActions}>
              <span className={styles.priceBadge}>₺{item.price}</span>
              <button
                type="button"
                onClick={() => adjustPrice(item.id, -10)}
                className={styles.miniBtn}
                title="10₺ azalt"
              >
                -10₺
              </button>
              <button
                type="button"
                onClick={() => adjustPrice(item.id, 10)}
                className={styles.miniBtn}
                title="10₺ artır"
              >
                +10₺
              </button>
              <button
                type="button"
                onClick={() => toggleActive(item.id)}
                className={item.active ? styles.statusActive : styles.statusPassive}
              >
                {item.active ? 'Yayında' : 'Pasif'}
              </button>
              <button
                type="button"
                onClick={() => deleteItem(item.id, item.name)}
                className={styles.deleteBtn}
              >
                Sil
              </button>
            </div>
          </div>
        ))}
      </section>

      {isModalOpen && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-label="Yeni Ürün Ekle">
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>+ Yeni Menü Ürünü</h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className={styles.closeBtn}
                aria-label="Kapat"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAdd} className={styles.form}>
              <div className={styles.field}>
                <label htmlFor="m-name" className={styles.label}>Ürün Adı *</label>
                <input
                  id="m-name"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Örn: Kuzu Tandır"
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="m-cat" className={styles.label}>Kategori</label>
                <select
                  id="m-cat"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className={styles.input}
                >
                  {MENU_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className={styles.twoFields}>
                <div className={styles.field}>
                  <label htmlFor="m-price" className={styles.label}>Fiyat (₺) *</label>
                  <input
                    id="m-price"
                    type="number"
                    required
                    min={1}
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="250"
                    className={styles.input}
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor="m-weight" className={styles.label}>Gramaj</label>
                  <input
                    id="m-weight"
                    type="text"
                    value={newWeight}
                    onChange={(e) => setNewWeight(e.target.value)}
                    placeholder="250 g"
                    className={styles.input}
                  />
                </div>
              </div>

              <div className={styles.modalActions}>
                <button type="button" onClick={() => setIsModalOpen(false)} className={styles.miniBtn}>
                  İptal
                </button>
                <button type="submit" className={styles.addBtn}>
                  Ürünü Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
