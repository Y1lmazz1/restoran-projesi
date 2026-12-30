'use client';

import { useState } from 'react';
import HelpTour, { type TourStep } from '@/components/common/HelpTour/HelpTour';
import styles from './page.module.css';

type ResStatus = 'Onay Bekliyor' | 'Onaylandı' | 'İptal';

interface ReservationItem {
  id: number;
  customer: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  note: string;
  status: ResStatus;
}

const INITIAL_RESERVATIONS: ReservationItem[] = [
  {
    id: 1,
    customer: 'Caner Çelik',
    phone: '0532 111 22 33',
    date: '30.12.2026',
    time: '19:30',
    guests: 4,
    note: 'Pencere kenarı masa istiyor.',
    status: 'Onay Bekliyor',
  },
  {
    id: 2,
    customer: 'Selin Erdem',
    phone: '0543 444 55 66',
    date: '30.12.2026',
    time: '20:15',
    guests: 2,
    note: 'Fıstık alerjisi var — mutfak bilgilendirilmeli.',
    status: 'Onay Bekliyor',
  },
  {
    id: 3,
    customer: 'Murat Aksoy',
    phone: '0535 789 10 20',
    date: '31.12.2026',
    time: '21:00',
    guests: 6,
    note: 'Ocakbaşı önü masa tercihi.',
    status: 'Onaylandı',
  },
];

const RES_TOUR: TourStep[] = [
  {
    target: 'res-add-btn',
    title: 'Telefonla Gelen Rezervasyon',
    description: '+ Yeni Rezervasyon butonuna basarak telefonla gelen talepleri manuel ekleyebilirsiniz.',
  },
  {
    target: 'res-list',
    title: 'Onay & İptal İşlemleri',
    description: 'Bekleyen talepleri tek tıkla Onayla veya İptal Et diyerek durumlarını güncelleyin.',
  },
];

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<ReservationItem[]>(INITIAL_RESERVATIONS);
  const [filter, setFilter] = useState<'Tümü' | ResStatus>('Tümü');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [customer, setCustomer] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('30.12.2026');
  const [time, setTime] = useState('19:30');
  const [guests, setGuests] = useState('2');
  const [note, setNote] = useState('');

  const filtered =
    filter === 'Tümü' ? reservations : reservations.filter((r) => r.status === filter);

  const pendingCount = reservations.filter((r) => r.status === 'Onay Bekliyor').length;
  const approvedCount = reservations.filter((r) => r.status === 'Onaylandı').length;

  const updateStatus = (id: number, status: ResStatus) => {
    setReservations((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer.trim()) return;
    setReservations((prev) => [
      {
        id: Date.now(),
        customer: customer.trim(),
        phone: phone.trim() || 'Belirtilmedi',
        date,
        time,
        guests: Number(guests) || 2,
        note: note.trim(),
        status: 'Onaylandı',
      },
      ...prev,
    ]);
    setCustomer('');
    setPhone('');
    setNote('');
    setIsModalOpen(false);
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>Rezervasyon Yönetimi</h1>
            <HelpTour
              title="Rezervasyonlar"
              intro="Web sitesinden ve telefondan gelen rezervasyon taleplerini yönetin."
              steps={RES_TOUR}
              storageKey="kor_admin_res_tour"
            />
          </div>
          <p className={styles.subtitle}>
            Toplam {reservations.length} talep · Onay Bekleyen: {pendingCount} · Onaylanan: {approvedCount}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className={styles.addBtn}
          data-tour="res-add-btn"
        >
          + Yeni Rezervasyon
        </button>
      </header>

      <div className={styles.filterBar}>
        {(['Tümü', 'Onay Bekliyor', 'Onaylandı', 'İptal'] as const).map((st) => (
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

      <section className={styles.list} data-tour="res-list">
        {filtered.map((res) => (
          <article key={res.id} className={styles.resCard}>
            <div className={styles.resMain}>
              <div className={styles.resTop}>
                <strong className={styles.customerName}>{res.customer}</strong>
                <span className={styles.phoneTag}>{res.phone}</span>
                <span
                  className={`${styles.statusBadge} ${
                    res.status === 'Onaylandı'
                      ? styles.statusApproved
                      : res.status === 'İptal'
                      ? styles.statusCancelled
                      : styles.statusPending
                  }`}
                >
                  {res.status}
                </span>
              </div>

              <div className={styles.resMeta}>
                <span>📅 {res.date}</span>
                <span>🕒 {res.time}</span>
                <span>👥 {res.guests} Kişi</span>
              </div>

              {res.note && <p className={styles.resNote}>Not: {res.note}</p>}
            </div>

            <div className={styles.resActions}>
              {res.status !== 'Onaylandı' && (
                <button
                  type="button"
                  onClick={() => updateStatus(res.id, 'Onaylandı')}
                  className={styles.approveBtn}
                >
                  Onayla
                </button>
              )}
              {res.status !== 'İptal' && (
                <button
                  type="button"
                  onClick={() => updateStatus(res.id, 'İptal')}
                  className={styles.cancelBtn}
                >
                  İptal Et
                </button>
              )}
            </div>
          </article>
        ))}
      </section>

      {isModalOpen && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-label="Manuel Rezervasyon Ekle">
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>+ Manuel Rezervasyon Ekle</h2>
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
                <label htmlFor="r-cust" className={styles.label}>Misafir Adı *</label>
                <input
                  id="r-cust"
                  type="text"
                  required
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  placeholder="Ad Soyad"
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="r-phone" className={styles.label}>Telefon</label>
                <input
                  id="r-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05xx xxx xx xx"
                  className={styles.input}
                />
              </div>

              <div className={styles.threeFields}>
                <div className={styles.field}>
                  <label htmlFor="r-date" className={styles.label}>Tarih</label>
                  <input
                    id="r-date"
                    type="text"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className={styles.input}
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor="r-time" className={styles.label}>Saat</label>
                  <input
                    id="r-time"
                    type="text"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className={styles.input}
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor="r-guests" className={styles.label}>Kişi</label>
                  <input
                    id="r-guests"
                    type="number"
                    min={1}
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                    className={styles.input}
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="r-note" className={styles.label}>Not / Alerjen</label>
                <input
                  id="r-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Masa tercihi veya alerji notu"
                  className={styles.input}
                />
              </div>

              <div className={styles.modalActions}>
                <button type="button" onClick={() => setIsModalOpen(false)} className={styles.secondaryBtn}>
                  İptal
                </button>
                <button type="submit" className={styles.addBtn}>
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
