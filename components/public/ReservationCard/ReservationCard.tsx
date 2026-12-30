'use client';

import { useState, useActionState } from 'react';
import Link from 'next/link';
import { createReservation, type ReservationFormState } from '@/app/(public)/reservation/actions';
import styles from './ReservationCard.module.css';

const initialReservationState: ReservationFormState = { error: null };

const TIME_SLOTS = ['12:30', '14:00', '18:30', '19:30', '20:30', '21:30'];
const GUEST_PRESETS = [2, 4, 6, 8];
const NOTE_CHIPS = ['Pencere kenarı', 'Sessiz masa', 'Bebek sandalyesi', 'Alerjen hassasiyeti'];

function formatISO(offsetDays: number) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export default function ReservationCard() {
  const [state, formAction, isPending] = useActionState(
    createReservation,
    initialReservationState
  );

  const todayISO = formatISO(0);
  const tomorrowISO = formatISO(1);
  const weekendOffset = (6 - new Date().getDay() + 7) % 7 || 7;
  const weekendISO = formatISO(weekendOffset);

  const [date, setDate] = useState(todayISO);
  const [time, setTime] = useState('19:30');
  const [guests, setGuests] = useState(2);
  const [notes, setNotes] = useState('');

  const appendNoteChip = (chip: string) => {
    setNotes((prev) => {
      const parts = prev
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (parts.includes(chip)) return prev;
      return parts.length > 0 ? `${parts.join(', ')}, ${chip}` : chip;
    });
  };

  return (
    <section
      id="rezervasyon"
      className={styles.card}
      data-tour="reservation-section"
      aria-labelledby="reservation-heading"
    >
      <div className={styles.cardHeader}>
        <div>
          <span className={styles.eyebrow}>✦ MASA REZERVASYONU ✦</span>
          <h2 id="reservation-heading" className={styles.title}>
            Masanızı Önceden Ayırtın
          </h2>
          <p className={styles.subtitle}>
            Tarih, saat ve kişi sayısını tek dokunuşla seçin; talebinizi ekibimize iletelim.
          </p>
        </div>

        <Link href="/reservation" className={styles.fullPageLink}>
          Tam Sayfa Form ↗
        </Link>
      </div>

      <form action={formAction} className={styles.form}>
        {/* 1. Hızlı Tarih Seçimi */}
        <div className={styles.group}>
          <span className={styles.groupLabel}>1. Tarih Seçin</span>
          <div className={styles.chipRow}>
            <button
              type="button"
              onClick={() => setDate(todayISO)}
              className={`${styles.chip} ${date === todayISO ? styles.chipActive : ''}`}
            >
              Bugün
            </button>
            <button
              type="button"
              onClick={() => setDate(tomorrowISO)}
              className={`${styles.chip} ${date === tomorrowISO ? styles.chipActive : ''}`}
            >
              Yarın
            </button>
            <button
              type="button"
              onClick={() => setDate(weekendISO)}
              className={`${styles.chip} ${date === weekendISO ? styles.chipActive : ''}`}
            >
              Hafta Sonu
            </button>
            <input
              id="home-date"
              name="date"
              type="date"
              required
              min={todayISO}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={styles.compactInput}
              aria-label="Özel tarih seçin"
            />
          </div>
        </div>

        {/* 2. Saat & Kişi Sayısı */}
        <div className={styles.twoCol}>
          <div className={styles.group}>
            <span className={styles.groupLabel}>2. Saat</span>
            <div className={styles.chipRow}>
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTime(slot)}
                  className={`${styles.chip} ${time === slot ? styles.chipActive : ''}`}
                >
                  {slot}
                </button>
              ))}
              <input
                id="home-time"
                name="time"
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className={styles.compactInput}
                aria-label="Özel saat seçin"
              />
            </div>
          </div>

          <div className={styles.group}>
            <span className={styles.groupLabel}>3. Kişi Sayısı</span>
            <div className={styles.chipRow}>
              {GUEST_PRESETS.map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setGuests(count)}
                  className={`${styles.chip} ${guests === count ? styles.chipActive : ''}`}
                >
                  {count} Kişi
                </button>
              ))}
              <input
                id="home-guests"
                name="guests"
                type="number"
                required
                min={1}
                max={20}
                value={guests}
                onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))}
                className={styles.guestInput}
                aria-label="Kişi sayısı"
              />
            </div>
          </div>
        </div>

        {/* 3. İletişim Bilgileri */}
        <div className={styles.twoCol}>
          <div className={styles.field}>
            <label htmlFor="home-name" className={styles.fieldLabel}>Ad Soyad *</label>
            <input
              id="home-name"
              name="name"
              type="text"
              required
              className={styles.input}
              placeholder="Adınız Soyadınız"
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="home-phone" className={styles.fieldLabel}>Telefon *</label>
            <input
              id="home-phone"
              name="phone"
              type="tel"
              required
              className={styles.input}
              placeholder="05xx xxx xx xx"
            />
          </div>
        </div>

        {/* 4. Masa Tercihi / Alerjen Notu */}
        <div className={styles.group}>
          <span className={styles.groupLabel}>Masa Tercihi veya Alerjen Notu (Opsiyonel)</span>
          <div className={styles.chipRow}>
            {NOTE_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => appendNoteChip(chip)}
                className={styles.noteChip}
              >
                + {chip}
              </button>
            ))}
          </div>
          <textarea
            id="home-notes"
            name="notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={styles.textarea}
            placeholder="Eklemek istediğiniz bir not varsa yazabilirsiniz..."
          />
        </div>

        {state?.error && (
          <p className={styles.errorBox} role="alert">
            {state.error}
          </p>
        )}

        {/* Alt Canlı Özet & Onay Barı */}
        <div className={styles.submitBar}>
          <div className={styles.liveSummary}>
            <span className={styles.summaryBadge}>📅 {date}</span>
            <span className={styles.summaryBadge}>🕒 {time}</span>
            <span className={styles.summaryBadge}>👥 {guests} Kişi</span>
          </div>

          <button type="submit" disabled={isPending} className={styles.submitBtn}>
            {isPending ? 'Gönderiliyor...' : 'Masanızı Ayırtın →'}
          </button>
        </div>
      </form>
    </section>
  );
}
