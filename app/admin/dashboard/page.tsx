'use client';

import { useState } from 'react';
import Link from 'next/link';
import HelpTour, { type TourStep } from '@/components/common/HelpTour/HelpTour';
import styles from './page.module.css';

type OrderStatus = 'Beklemede' | 'Hazırlanıyor' | 'Teslim Edildi';

interface AdminOrder {
  id: string;
  table: string;
  items: string;
  total: number;
  status: OrderStatus;
  time: string;
}

const INITIAL_ORDERS: AdminOrder[] = [
  { id: '104', table: 'Masa 4', items: '1x Kor Karışık Ocakbaşı, 2x Yayık Ayranı', total: 580, status: 'Beklemede', time: '2 dk önce' },
  { id: '103', table: 'Masa 1', items: '3x Çıtır Lahmacun, 1x Şalgam Suyu', total: 360, status: 'Beklemede', time: '5 dk önce' },
  { id: '102', table: 'Masa 3', items: '2x Adana Kebap, 2x Yayık Ayranı', total: 670, status: 'Hazırlanıyor', time: '11 dk önce' },
  { id: '101', table: 'Masa 7', items: '1x Antep Fıstıklı Künefe, 2x Türk Kahvesi', total: 290, status: 'Teslim Edildi', time: '19 dk önce' },
];

const DASHBOARD_TOUR_STEPS: TourStep[] = [
  {
    target: 'orders-kpis',
    title: 'Anlık Salon Özeti',
    description: 'Bugünkü ciro, dolu masa oranı, bekleyen siparişler ve rezervasyonları tek bakışta görün.',
  },
  {
    target: 'orders-filter',
    title: 'Durum Filtresi',
    description: 'Beklemede, Hazırlanıyor veya Teslim Edildi olarak siparişleri süzün.',
  },
  {
    target: 'orders-list',
    title: 'Sipariş Durumu Güncelleme',
    description: 'Her sipariş kartının sağındaki butonla siparişi bir sonraki aşamaya geçirebilirsiniz.',
  },
];

export default function AdminDashboardPage() {
  const [orders, setOrders] = useState<AdminOrder[]>(INITIAL_ORDERS);
  const [filter, setFilter] = useState<'Tümü' | OrderStatus>('Tümü');

  const filteredOrders =
    filter === 'Tümü' ? orders : orders.filter((o) => o.status === filter);

  const pendingCount = orders.filter((o) => o.status === 'Beklemede').length;
  const preparingCount = orders.filter((o) => o.status === 'Hazırlanıyor').length;

  const advanceStatus = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        const next: OrderStatus =
          o.status === 'Beklemede'
            ? 'Hazırlanıyor'
            : o.status === 'Hazırlanıyor'
            ? 'Teslim Edildi'
            : 'Teslim Edildi';
        return { ...o, status: next };
      })
    );
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>Canlı Sipariş Akışı</h1>
            <HelpTour
              title="Sipariş Yönetimi"
              intro="Anlık sipariş durumlarını takip edin ve aşamaları güncelleyin."
              steps={DASHBOARD_TOUR_STEPS}
              storageKey="kor_admin_orders_tour"
            />
          </div>
          <p className={styles.subtitle}>
            Salon masalarından ve mutfaktan gelen son sipariş hareketleri.
          </p>
        </div>

        <Link href="/kitchen" className={styles.kitchenLink}>
          Mutfak Ekranına Git →
        </Link>
      </header>

      <section className={styles.kpiGrid} data-tour="orders-kpis">
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Bugünkü Ciro</span>
          <strong className={styles.kpiValue}>₺14.250</strong>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Dolu Masalar</span>
          <strong className={styles.kpiValue}>8 / 15</strong>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Bekleyen Sipariş</span>
          <strong className={styles.kpiValueEmber}>{pendingCount}</strong>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Hazırlanan</span>
          <strong className={styles.kpiValueAmber}>{preparingCount}</strong>
        </div>
      </section>

      <div className={styles.filterBar} data-tour="orders-filter">
        {(['Tümü', 'Beklemede', 'Hazırlanıyor', 'Teslim Edildi'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={filter === st ? styles.pillActive : styles.pill}
          >
            {st}
          </button>
        ))}
      </div>

      <section className={styles.ordersList} data-tour="orders-list">
        {filteredOrders.map((order) => (
          <article key={order.id} className={styles.orderCard}>
            <div className={styles.orderMain}>
              <div className={styles.orderTop}>
                <span className={styles.orderId}>#{order.id}</span>
                <strong className={styles.orderTable}>{order.table}</strong>
                <span className={styles.orderTime}>{order.time}</span>
              </div>
              <p className={styles.orderItems}>{order.items}</p>
            </div>

            <div className={styles.orderRight}>
              <strong className={styles.orderTotal}>₺{order.total}</strong>
              <span
                className={`${styles.statusBadge} ${
                  order.status === 'Beklemede'
                    ? styles.statusWaiting
                    : order.status === 'Hazırlanıyor'
                    ? styles.statusPreparing
                    : styles.statusDelivered
                }`}
              >
                {order.status}
              </span>
              {order.status !== 'Teslim Edildi' && (
                <button
                  type="button"
                  onClick={() => advanceStatus(order.id)}
                  className={styles.advanceBtn}
                >
                  {order.status === 'Beklemede' ? 'Hazırlamaya Al' : 'Teslim Edildi'}
                </button>
              )}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
