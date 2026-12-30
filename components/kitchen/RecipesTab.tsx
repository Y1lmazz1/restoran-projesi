import { useState } from 'react';
import styles from './KitchenDashboard.module.css';
import { StockItem, RecipesMap, RecipeItem, AllergensMap } from './KitchenDashboard';

const COMMON_ALLERGENS = [
  'Gluten',
  'Süt Ürünü',
  'Kuruyemiş / Fıstık',
  'Susam',
  'Yumurta',
  'Soya',
  'Acı / Baharat',
];

interface RecipesTabProps {
  stocks: StockItem[];
  recipes: RecipesMap;
  allergens: AllergensMap;
  menuDishes: string[];
  onSaveRecipe: (dishName: string, items: RecipeItem[], dishAllergens: string[]) => void;
  onDeleteRecipe: (dishName: string) => void;
}

export default function RecipesTab({
  stocks,
  recipes,
  allergens,
  menuDishes,
  onSaveRecipe,
  onDeleteRecipe,
}: RecipesTabProps) {
  const initialDish = menuDishes[0] || '';
  const [dishInputMode, setDishInputMode] = useState<'select' | 'custom'>('select');
  const [selectedRecipeDish, setSelectedRecipeDish] = useState<string>(initialDish);
  const [customDishName, setCustomDishName] = useState<string>('');
  const [recipeFormItems, setRecipeFormItems] = useState<{ materialId: number; amount: string }[]>(() => {
    const existing = recipes[initialDish] || [];
    return existing.length > 0
      ? existing.map((i) => ({ materialId: i.materialId, amount: String(i.amountPerPortion) }))
      : [{ materialId: stocks[0]?.id || 1, amount: '' }];
  });
  const [selectedAllergens, setSelectedAllergens] = useState<string[]>(() => allergens[initialDish] || []);
  const [customAllergen, setCustomAllergen] = useState('');

  const loadDishData = (dish: string) => {
    const existing = recipes[dish] || [];
    setRecipeFormItems(
      existing.length > 0
        ? existing.map((i) => ({ materialId: i.materialId, amount: String(i.amountPerPortion) }))
        : [{ materialId: stocks[0]?.id || 1, amount: '' }]
    );
    setSelectedAllergens(allergens[dish] || []);
  };

  const toggleAllergen = (tag: string) => {
    setSelectedAllergens((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const addCustomAllergen = () => {
    const trimmed = customAllergen.trim();
    if (!trimmed) return;
    if (!selectedAllergens.includes(trimmed)) {
      setSelectedAllergens((prev) => [...prev, trimmed]);
    }
    setCustomAllergen('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dishName = dishInputMode === 'select' ? selectedRecipeDish : customDishName.trim();

    if (!dishName) {
      alert('Lütfen yemek adını belirtin!');
      return;
    }

    const formattedItems: RecipeItem[] = recipeFormItems
      .filter((item) => item.amount !== '' && Number(item.amount) > 0)
      .map((item) => ({
        materialId: Number(item.materialId),
        amountPerPortion: Number(item.amount),
      }));

    if (formattedItems.length === 0) {
      alert('Lütfen en az bir geçerli malzeme ve miktar ekleyin.');
      return;
    }

    onSaveRecipe(dishName, formattedItems, selectedAllergens);

    if (dishInputMode === 'custom') {
      setCustomDishName('');
      setDishInputMode('select');
      setSelectedRecipeDish(dishName);
    }

    alert(`"${dishName}" reçetesi ve alerjen bilgileri kaydedildi!`);
  };

  const handleEditClick = (dishName: string) => {
    setDishInputMode('select');
    setSelectedRecipeDish(dishName);
    loadDishData(dishName);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addRow = () => {
    if (stocks.length === 0) return;
    setRecipeFormItems([...recipeFormItems, { materialId: stocks[0].id, amount: '' }]);
  };

  return (
    <>
      <div className={styles.contentHeader}>
        <div>
          <h1 className={styles.title}>Reçete &amp; Alerjen Yönetimi</h1>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
            1 porsiyon malzeme gramajlarını ve alerjisi olan misafirler için içerik uyarılarını tanımlayın.
          </p>
        </div>
      </div>

      <div className={styles.orderCard} style={{ maxWidth: '820px', margin: '0 auto 24px auto', padding: '18px' }}>
        <h3 style={{ fontSize: '15px', color: 'var(--ember)', margin: '0 0 12px 0', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '8px' }}>
          Reçete ve Alerjen Düzenle
        </h3>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
          <button
            type="button"
            onClick={() => setDishInputMode('select')}
            className={dishInputMode === 'select' ? styles.categoryBtnActive : styles.categoryBtn}
          >
            Mevcut Yemeklerden Seç
          </button>
          <button
            type="button"
            onClick={() => {
              setDishInputMode('custom');
              setSelectedAllergens([]);
            }}
            className={dishInputMode === 'custom' ? styles.categoryBtnActive : styles.categoryBtn}
          >
            + Yeni Yemek Adı Yaz
          </button>
        </div>

        <form onSubmit={handleFormSubmit}>
          {dishInputMode === 'select' ? (
            <div className={styles.formGroup} style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '13px', fontWeight: 700 }}>Yemek Seçimi</label>
              <select
                value={selectedRecipeDish}
                onChange={(e) => {
                  const dish = e.target.value;
                  setSelectedRecipeDish(dish);
                  loadDishData(dish);
                }}
                className={styles.formSelect}
                style={{ marginTop: '6px' }}
              >
                {menuDishes.map((dish) => (
                  <option key={dish} value={dish}>
                    {dish} {recipes[dish] ? '✓ (Tanımlı)' : ''}
                  </option>
                ))}
                {Object.keys(recipes)
                  .filter((d) => !menuDishes.includes(d))
                  .map((customDish) => (
                    <option key={customDish} value={customDish}>
                      {customDish} ✓ (Özel)
                    </option>
                  ))}
              </select>
            </div>
          ) : (
            <div className={styles.formGroup} style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '13px', fontWeight: 700 }}>Yeni Yemek Adı</label>
              <input
                type="text"
                placeholder="Örn: Çoban Salatası"
                value={customDishName}
                onChange={(e) => setCustomDishName(e.target.value)}
                required
                className={styles.formInput}
                style={{ marginTop: '6px' }}
              />
            </div>
          )}

          <h4 style={{ fontSize: '13px', fontWeight: 700, margin: '0 0 8px 0' }}>
            1 Porsiyon Malzemeleri
          </h4>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
            {recipeFormItems.map((item, index) => {
              const matchedStock = stocks.find((s) => s.id === item.materialId);

              return (
                <div key={index} style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                  <select
                    value={item.materialId}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setRecipeFormItems(
                        recipeFormItems.map((ri, i) => (i === index ? { ...ri, materialId: val } : ri))
                      );
                    }}
                    className={styles.formSelect}
                    style={{ flex: '2 1 180px' }}
                  >
                    {stocks.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.unit})
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    step="any"
                    placeholder="Miktar"
                    value={item.amount}
                    onChange={(e) => {
                      const val = e.target.value;
                      setRecipeFormItems(
                        recipeFormItems.map((ri, i) => (i === index ? { ...ri, amount: val } : ri))
                      );
                    }}
                    required
                    className={styles.formInput}
                    style={{ flex: '1 1 90px' }}
                  />

                  <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--copper)', minWidth: '36px' }}>
                    {matchedStock ? matchedStock.unit : ''}
                  </span>

                  <button
                    type="button"
                    onClick={() => setRecipeFormItems(recipeFormItems.filter((_, i) => i !== index))}
                    className={styles.compactBtnDanger}
                  >
                    Sil
                  </button>
                </div>
              );
            })}
          </div>

          <h4 style={{ fontSize: '13px', fontWeight: 700, margin: '0 0 8px 0' }}>
            Alerjen &amp; İçerik Uyarıları (Alerjisi olan misafirler için)
          </h4>

          <div className={styles.allergenGrid}>
            {COMMON_ALLERGENS.map((tag) => {
              const active = selectedAllergens.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleAllergen(tag)}
                  className={`${styles.allergenChip} ${active ? styles.allergenChipActive : ''}`}
                >
                  {active ? `⚠️ ${tag}` : tag}
                </button>
              );
            })}
            {selectedAllergens
              .filter((t) => !COMMON_ALLERGENS.includes(t))
              .map((extra) => (
                <button
                  key={extra}
                  type="button"
                  onClick={() => toggleAllergen(extra)}
                  className={`${styles.allergenChip} ${styles.allergenChipActive}`}
                >
                  ⚠️ {extra} ×
                </button>
              ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
            <input
              type="text"
              placeholder="Özel alerjen ekle (örn: Ceviz, Nar ekşisi)"
              value={customAllergen}
              onChange={(e) => setCustomAllergen(e.target.value)}
              className={styles.formInput}
              style={{ flex: '1 1 200px' }}
            />
            <button type="button" onClick={addCustomAllergen} className={styles.compactBtn}>
              + Alerjen Ekle
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <button type="button" onClick={addRow} className={styles.categoryBtn}>
              + Malzeme Satırı Ekle
            </button>
            <button type="submit" className={styles.addStockButton}>
              Reçete &amp; Alerjenleri Kaydet
            </button>
          </div>
        </form>
      </div>

      <div style={{ maxWidth: '820px', margin: '0 auto' }}>
        <h2 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px' }}>
          Tanımlı Reçeteler ve Alerjen Bilgileri ({Object.keys(recipes).length})
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {Object.entries(recipes).map(([dishName, ingredients]) => {
            const dishAllergens = allergens[dishName] || [];
            return (
              <div key={dishName} className={styles.orderCard} style={{ padding: '14px 16px' }}>
                <div className={styles.cardHeader} style={{ marginBottom: '10px' }}>
                  <span className={styles.tableNo} style={{ fontSize: '15px' }}>{dishName}</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    <button onClick={() => handleEditClick(dishName)} className={styles.compactBtn}>
                      Düzenle
                    </button>
                    <button onClick={() => onDeleteRecipe(dishName)} className={styles.compactBtnDanger}>
                      Sil
                    </button>
                  </div>
                </div>

                <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                  {ingredients.map((ing, idx) => {
                    const stockObj = stocks.find((s) => s.id === ing.materialId);
                    return (
                      <li
                        key={idx}
                        style={{
                          background: 'var(--bg-surface-soft)',
                          padding: '4px 10px',
                          borderRadius: '8px',
                          fontSize: '12.5px',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <strong>{stockObj ? stockObj.name : `Malzeme #${ing.materialId}`}</strong>: {ing.amountPerPortion} {stockObj?.unit || ''}
                      </li>
                    );
                  })}
                </ul>

                {dishAllergens.length > 0 ? (
                  <div className={styles.allergenWarningBar}>
                    <span>⚠️ Alerjen Uyarısı:</span>
                    {dishAllergens.map((a) => (
                      <span key={a} className={styles.allergenTag}>{a}</span>
                    ))}
                  </div>
                ) : (
                  <div style={{ marginTop: '8px', fontSize: '12px', color: 'var(--olive)', fontWeight: 600 }}>
                    Bilinen alerjen işaretlenmemiş
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
