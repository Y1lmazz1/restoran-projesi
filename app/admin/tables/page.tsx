'use client';

import { useState } from 'react';
import Link from 'next/link';
import HelpTour, { type TourStep } from '@/components/common/HelpTour/HelpTour';
import styles from './page.module.css';

type TableStatus = 'Boş' | 'Dolu' | 'Rezerve';

interface SalonTable {
  id: number;
  name: string;
  area: string;
  status: TableStatus;
  capacity: number;
  total: string;
}

const INITIAL_TABLES: SalonTable[] = [
  { id: 1, name: 'Masa 1', area: 'Salon', status: 'Dolu', capacity: 4, total: '₺420' },
  { id: 2, name: 'Masa 2', area: 'Salon', status: 'Boş', capacity: 2, total: '₺0' },
  { id: 3, name: 'Masa 3', area: 'Salon', status: 'Dolu', capacity: 6, total: '₺1.150' },
  { id: 4, name: 'Masa 4', area: 'Ocakbaşı Önü', status: 'Rezerve', capacity: 4, total: '₺0' },
  { id: 5, name: 'Masa 5', area: 'Teras', status: 'Boş', capacity: 4, total: '₺0' },
  { id: 6, name: 'Masa 6', area: 'Teras', status: 'Boş', capacity: 4, total: '₺0' },
];

const TABLES_TOUR: TourStep[] = [
  {
    target: 'table-add-btn',
    title: 'Yeni Masa & QR Oluştur',
    description: '+ Yeni Masa butonuna basarak kapasite ve bölüm belirleyip anında yeni QR masa açabilirsiniz.',
  },
  {
    target: 'table-grid',
    title: 'Durum & QR İşlemleri',
    description: 'Her masada durumu tek tıkla değiştirebilir, QR Menü Önizle ile müşterinin göreceği sayfayı açabilir veya QR bağlantısını kopyalayabilirsiniz.',
  },
];

export default function TablesPage() {
  const [tables, setTables] = useState<SalonTable[]>(INITIAL_TABLES);
  const [statusFilter, setStatusFilter] = useState<'Tümü' | TableStatus>('Tümü');
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newArea, setNewArea] = useState('Salon');
  const [newCapacity, setNewCapacity] = useState('4');

  const filteredTables =
    statusFilter === 'Tümü' ? tables : tables.filter((t) => t.status === statusFilter);

  const toggleStatus = (id: number) => {
    setTables((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextStatus: TableStatus =
          t.status === 'Boş' ? 'Dolu' : t.status === 'Dolu' ? 'Rezerve' : 'Boş';
        return { ...t, status: nextStatus };
      })
    );
  };

  const copyQrLink = async (id: number) => {
    const url = `${window.location.origin}/qr/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      alert(`QR Adresi: ${url}`);
    }
  };

  const handleAddTable = (e: React.FormEvent) => {
    e.preventDefault();
    const nextId = Math.max(0, ...tables.map((t) => t.id)) + 1;
    setTables((prev) => [
      ...prev,
      {
        id: nextId,
        name: newName.trim() || `Masa ${nextId}`,
        area: newArea,
        status: 'Boş',
        capacity: Number(newCapacity) || 4,
        total: '₺0',
      },
    ]);
    setNewName('');
    setNewCapacity('4');
    setIsModalOpen(false);
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>Salon, Masa &amp; QR Yönetimi</h1>
            <HelpTour
              title="Masa & QR"
              intro="Masa durumlarını güncelleme ve her masaya özel QR menü linkini kullanmayı inceleyin."
              steps={TABLES_TOUR}
              storageKey="kor_admin_tables_tour"
            />
          </div>
          <p className={styles.subtitle}>
            Toplam {tables.length} masa · Dolu: {tables.filter((t) => t.status === 'Dolu').length}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className={styles.addBtn}
          data-tour="table-add-btn"
        >
          + Yeni Masa
        </button>
      </header>

      <div className={styles.filterBar}>
        {(['Tümü', 'Boş', 'Dolu', 'Rezerve'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={statusFilter === st ? styles.pillActive : styles.pill}
          >
            {st}
          </button>
        ))}
      </div>

      <section className={styles.grid} data-tour="table-grid">
        {filteredTables.map((table) => (
          <article key={table.id} className={styles.tableCard}>
            <div className={styles.cardTop}>
              <div>
                <strong className={styles.tableName}>{table.name}</strong>
                <span className={styles.tableMeta}>
                  {table.area} · {table.capacity} Kişilik
                </span>
              </div>

              <span
                className={`${styles.statusBadge} ${
                  table.status === 'Dolu'
                    ? styles.statusOccupied
                    : table.status === 'Rezerve'
                    ? styles.statusReserved
                    : styles.statusEmpty
                }`}
              >
                {table.status}
              </span>
            </div>

            <div className={styles.cardMid}>
              <span className={styles.qrCodePath}>/qr/{table.id}</span>
              <strong className={styles.tableTotal}>{table.total}</strong>
            </div>

            <div className={styles.cardActions}>
              <button
                type="button"
                onClick={() => toggleStatus(table.id)}
                className={styles.secondaryBtn}
              >
                Durum Değiştir
              </button>
              <Link href={`/qr/${table.id}`} className={styles.qrLinkBtn}>
                QR Menüyü Aç ↗
              </Link>
              <button
                type="button"
                onClick={() => copyQrLink(table.id)}
                className={styles.secondaryBtn}
              >
                {copiedId === table.id ? 'Kopyalandı ✓' : 'Linki Kopyala'}
              </button>
            </div>
          </article>
        ))}
      </section>

      {isModalOpen && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-label="Yeni Masa Ekle">
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>+ Yeni Masa Oluştur</h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className={styles.closeBtn}
                aria-label="Kapat"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddTable} className={styles.form}>
              <div className={styles.field}>
                <label htmlFor="t-name" className={styles.label}>Masa Adı</label>
                <input
                  id="t-name"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={`Masa ${tables.length + 1}`}
                  className={styles.input}
                />
              </div>

              <div className={styles.twoFields}>
                <div className={styles.field}>
                  <label htmlFor="t-area" className={styles.label}>Bölüm</label>
                  <select
                    id="t-area"
                    value={newArea}
                    onChange={(e) => setNewArea(e.target.value)}
                    className={styles.input}
                  >
                    <option value="Salon">Salon</option>
                    <option value="Ocakbaşı Önü">Ocakbaşı Önü</option>
                    <option value="Teras">Teras</option>
                    <option value="Bahçe">Bahçe</option>
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="t-cap" className={styles.label}>Kapasite</label>
                  <input
                    id="t-cap"
                    type="number"
                    min={1}
                    max={20}
                    value={newCapacity}
                    onChange={(e) => setNewCapacity(e.target.value)}
                    className={styles.input}
                  />
                </div>
              </div>

              <div className={styles.modalActions}>
                <button type="button" onClick={() => setIsModalOpen(false)} className={styles.secondaryBtn}>
                  İptal
                </button>
                <button type="submit" className={styles.addBtn}>
                  Masayı Ekle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
