import styles from './KitchenDashboard.module.css';
import { Order } from './KitchenDashboard';

interface OrdersTabProps {
  orders: Order[];
  onNextStatus: (orderId: number) => void;
  onCompleteOrder: (orderId: number) => void;
}

export default function OrdersTab({ orders, onNextStatus, onCompleteOrder }: OrdersTabProps) {
  return (
    <>
      <div className={styles.contentHeader}>
        <h1 className={styles.title}>Mutfak Sipariş Fişleri</h1>
        <span className={styles.counterBadge}>
          Aktif Fiş: <strong>{orders.length}</strong>
        </span>
      </div>

      <div className={styles.ticketGrid}>
        {orders.map((order) => {
          let ticketModifier = '';
          let badgeClass = styles.statusBadgeNew;
          let badgeText = 'YENİ FİŞ';

          if (order.status === 'HAZIRLANIYOR') {
            ticketModifier = styles.ticketPreparing;
            badgeClass = styles.statusBadgePreparing;
            badgeText = 'HAZIRLANIYOR';
          } else if (order.status === 'HAZIR') {
            ticketModifier = styles.ticketReady;
            badgeClass = styles.statusBadgeReady;
            badgeText = 'HAZIR · GARSON BEKLİYOR';
          }

          return (
            <article key={order.id} className={`${styles.ticket} ${ticketModifier}`}>
              <div className={styles.ticketHeader}>
                <div>
                  <span className={styles.ticketTable}>{order.tableNo}</span>
                  <span className={styles.ticketNumber}>FİŞ #{order.id}</span>
                </div>
                <span className={styles.ticketTime}>{order.time}</span>
              </div>

              <div className={styles.ticketStatusRow}>
                <span className={badgeClass}>{badgeText}</span>
                <span>{order.items.reduce((sum, i) => sum + i.quantity, 0)} Porsiyon</span>
              </div>

              <ul className={styles.ticketItems}>
                {order.items.map((item) => (
                  <li key={item.id} className={styles.ticketItem}>
                    <div className={styles.ticketItemRow}>
                      <span>{item.name}</span>
                      <strong className={styles.ticketQty}>x{item.quantity}</strong>
                    </div>
                    {item.note && (
                      <div className={styles.ticketNote}>Not: {item.note}</div>
                    )}
                  </li>
                ))}
              </ul>

              <div className={styles.ticketFooter}>
                {order.status !== 'HAZIR' ? (
                  <button
                    onClick={() => onNextStatus(order.id)}
                    className={order.status === 'BEKLIYOR' ? styles.actionButtonPreparing : styles.actionButtonReady}
                  >
                    {order.status === 'BEKLIYOR' ? 'Hazırlamaya Başla' : 'Hazır İşaretle'}
                  </button>
                ) : (
                  <button
                    onClick={() => onCompleteOrder(order.id)}
                    className={styles.actionButtonComplete}
                  >
                    Garsona Teslim Edildi
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
