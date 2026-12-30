import { useState } from 'react';
import styles from './KitchenDashboard.module.css';
import { StockItem } from './KitchenDashboard';

interface CountTabProps {
  stocks: StockItem[];
  onSaveCounts: (countInputs: Record<number, string>) => void;
}

export default function CountTab({ stocks, onSaveCounts }: CountTabProps) {
  const [countInputs, setCountInputs] = useState<Record<number, string>>({});

  const enteredCount = Object.values(countInputs).filter((v) => v !== '').length;

  const handleConfirm = () => {
    onSaveCounts(countInputs);
    setCountInputs({});
  };

  return (
    <>
      <div className={styles.contentHeader} style={{ maxWidth: '860px', margin: '0 auto 16px auto' }}>
        <div>
          <h1 className={styles.title}>Gün Sonu Fiziki Sayım Cetveli</h1>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
            Dolapta sayılan gerçek miktarları girin; farklar anlık hesaplanır.
          </p>
        </div>
        <button onClick={handleConfirm} className={styles.addStockButton}>
          Sayımı Onayla ({enteredCount}/{stocks.length})
        </button>
      </div>

      <div className={styles.countSheet}>
        {stocks.map((stock) => {
          const currentInput = countInputs[stock.id] ?? '';
          const diff = currentInput !== '' ? Number((Number(currentInput) - stock.quantity).toFixed(2)) : 0;

          return (
            <div key={stock.id} className={styles.countRow}>
              <div className={styles.stockMain}>
                <span className={styles.stockName}>{stock.name}</span>
                <span className={styles.stockMeta}>
                  {stock.category} · Sistem: <strong>{stock.quantity} {stock.unit}</strong>
                </span>
              </div>

              <div className={styles.countInputWrap}>
                <input
                  type="number"
                  step="any"
                  placeholder={String(stock.quantity)}
                  value={currentInput}
                  onChange={(e) =>
                    setCountInputs({ ...countInputs, [stock.id]: e.target.value })
                  }
                  className={styles.countInput}
                  aria-label={`${stock.name} fiziki sayım`}
                />
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', minWidth: '30px' }}>
                  {stock.unit}
                </span>
                <span
                  className={styles.countDiff}
                  style={{
                    color:
                      currentInput === ''
                        ? 'var(--text-muted)'
                        : diff < 0
                        ? 'var(--danger)'
                        : diff > 0
                        ? 'var(--info)'
                        : 'var(--olive)',
                  }}
                >
                  {currentInput === ''
                    ? 'Girilmedi'
                    : diff < 0
                    ? `Kayıp: ${diff} ${stock.unit}`
                    : diff > 0
                    ? `Fazla: +${diff} ${stock.unit}`
                    : 'Eşit'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
