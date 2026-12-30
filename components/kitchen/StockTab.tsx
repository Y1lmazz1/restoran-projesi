import { useState } from 'react';
import styles from './KitchenDashboard.module.css';
import { StockItem } from './KitchenDashboard';

interface StockTabProps {
  stocks: StockItem[];
  categories: string[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  onUpdateStock: (id: number, amount: number) => void;
  onDeleteStock: (id: number) => void;
  onAddStock: (newItem: Omit<StockItem, 'id'>) => void;
}

export default function StockTab({
  stocks,
  categories,
  selectedCategory,
  onSelectCategory,
  onUpdateStock,
  onDeleteStock,
  onAddStock,
}: StockTabProps) {
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Etler');
  const [newQuantity, setNewQuantity] = useState('');
  const [newUnit, setNewUnit] = useState('kg');
  const [newCritical, setNewCritical] = useState('');

  const filteredStocks = stocks.filter((s) => {
    const matchesCat = selectedCategory === 'Tümü' || s.category === selectedCategory;
    const matchesSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const criticalCount = stocks.filter((s) => s.quantity <= s.criticalLevel).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newQuantity) return;

    onAddStock({
      name: newName,
      category: newCategory,
      quantity: Number(newQuantity),
      unit: newUnit,
      criticalLevel: newCritical ? Number(newCritical) : 5,
    });

    setIsStockModalOpen(false);
    setNewName('');
    setNewQuantity('');
    setNewCritical('');
  };

  return (
    <>
      <div className={styles.contentHeader}>
        <div>
          <h1 className={styles.title}>Stok Defteri</h1>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
            Siparişler hazırlandığında tanımlı reçetelere göre otomatik düşer.
          </p>
        </div>
        <button onClick={() => setIsStockModalOpen(true)} className={styles.addStockButton}>
          + Yeni Malzeme
        </button>
      </div>

      <div className={styles.stockToolbar}>
        <div className={styles.stockSummaryPills}>
          <span className={styles.stockPill}>Toplam Kalem: {stocks.length}</span>
          <span className={`${styles.stockPill} ${criticalCount > 0 ? styles.stockPillCritical : ''}`}>
            Kritik Seviye: {criticalCount}
          </span>
        </div>

        <input
          type="text"
          placeholder="Malzeme ara..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={styles.stockSearchInput}
          aria-label="Stok ara"
        />
      </div>

      <div className={styles.categoryFilterContainer}>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => onSelectCategory(cat)}
            className={selectedCategory === cat ? styles.categoryBtnActive : styles.categoryBtn}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className={styles.stockListWrap}>
        {filteredStocks.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
            Eşleşen stok kalemi bulunamadı.
          </div>
        ) : (
          filteredStocks.map((stock) => {
            const isCritical = stock.quantity <= stock.criticalLevel;

            return (
              <div
                key={stock.id}
                className={`${styles.stockRow} ${isCritical ? styles.stockRowCritical : ''}`}
              >
                <div className={styles.stockMain}>
                  <span className={styles.stockName}>{stock.name}</span>
                  <span className={styles.stockMeta}>
                    {stock.category} · Kritik eşik: {stock.criticalLevel} {stock.unit}
                  </span>
                </div>

                <div className={styles.stockQtyCell}>
                  <span className={styles.stockQtyValue}>
                    {stock.quantity} {stock.unit}
                  </span>
                  <span className={isCritical ? styles.criticalBadge : styles.normalBadge}>
                    {isCritical ? 'Kritik' : 'Yeterli'}
                  </span>
                </div>

                <div className={styles.stockActionsCell}>
                  <button
                    onClick={() => onUpdateStock(stock.id, -1)}
                    className={styles.compactBtn}
                    title="1 azalt"
                  >
                    -1
                  </button>
                  <button
                    onClick={() => onUpdateStock(stock.id, 5)}
                    className={styles.compactBtnPlus}
                    title="5 ekle"
                  >
                    +5
                  </button>
                  <button
                    onClick={() => onDeleteStock(stock.id)}
                    className={styles.compactBtnDanger}
                    title="Malzemeyi Sil"
                  >
                    Sil
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {isStockModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h2 className={styles.modalTitle}>Yeni Stok Malzemesi Ekle</h2>
            <form onSubmit={handleSubmit} className={styles.modalForm}>
              <div className={styles.formGroup}>
                <label>Malzeme Adı</label>
                <input
                  type="text"
                  placeholder="Örn: Kuzu Şiş"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  required
                  className={styles.formInput}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Kategori</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className={styles.formSelect}
                >
                  {categories.filter((c) => c !== 'Tümü').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Miktar</label>
                  <input
                    type="number"
                    step="any"
                    placeholder="Örn: 10"
                    value={newQuantity}
                    onChange={(e) => setNewQuantity(e.target.value)}
                    required
                    className={styles.formInput}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Birim</label>
                  <select
                    value={newUnit}
                    onChange={(e) => setNewUnit(e.target.value)}
                    className={styles.formSelect}
                  >
                    <option value="kg">kg</option>
                    <option value="adet">adet</option>
                    <option value="lt">lt</option>
                    <option value="paket">paket</option>
                  </select>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Kritik Eşik Seviyesi</label>
                <input
                  type="number"
                  step="any"
                  placeholder="Varsayılan: 5"
                  value={newCritical}
                  onChange={(e) => setNewCritical(e.target.value)}
                  className={styles.formInput}
                />
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setIsStockModalOpen(false)}
                  className={styles.cancelBtn}
                >
                  İptal
                </button>
                <button type="submit" className={styles.submitBtn}>
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
