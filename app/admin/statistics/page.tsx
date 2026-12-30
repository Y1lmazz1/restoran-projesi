'use client';

import { useState, useMemo } from 'react';
import HelpTour, { type TourStep } from '@/components/common/HelpTour/HelpTour';
import styles from './page.module.css';

type PeriodKey = 'today' | 'week' | 'month' | 'quarter';
type ChartMetric = 'revenue' | 'orders';
type SortBy = 'portions' | 'revenue';

interface PeriodDataset {
  label: string;
  revenue: number;
  revenueDelta: string;
  orders: number;
  ordersDelta: string;
  avgTicket: number;
  avgDurationMin: number;
  reservationRate: number;
  series: { label: string; revenue: number; orders: number }[];
  categories: { name: string; share: number; revenue: number }[];
  topItems: {
    name: string;
    category: string;
    portions: number;
    revenue: number;
    trend: string;
  }[];
  payments: { method: string; share: number; amount: number }[];
}

const DATASETS: Record<PeriodKey, PeriodDataset> = {
  today: {
    label: 'Bugün',
    revenue: 18450,
    revenueDelta: '+%12 düne göre',
    orders: 46,
    ordersDelta: '+5 adisyon',
    avgTicket: 401,
    avgDurationMin: 46,
    reservationRate: 84,
    series: [
      { label: '12:00', revenue: 2100, orders: 6 },
      { label: '14:00', revenue: 2850, orders: 8 },
      { label: '16:00', revenue: 1400, orders: 4 },
      { label: '18:00', revenue: 3200, orders: 8 },
      { label: '20:00', revenue: 5100, orders: 12 },
      { label: '22:00', revenue: 3800, orders: 8 },
    ],
    categories: [
      { name: 'Ocakbaşı & Kebaplar', share: 52, revenue: 9594 },
      { name: 'Taş Fırın', share: 17, revenue: 3136 },
      { name: 'Mezeler & Salatalar', share: 13, revenue: 2398 },
      { name: 'Tatlılar', share: 10, revenue: 1845 },
      { name: 'İçecekler & Çorba', share: 8, revenue: 1477 },
    ],
    topItems: [
      { name: 'Adana Kebap', category: 'Ocakbaşı & Kebaplar', portions: 28, revenue: 8120, trend: '+%14' },
      { name: 'Çıtır Lahmacun', category: 'Taş Fırın', portions: 34, revenue: 3570, trend: '+%9' },
      { name: 'Antep Fıstıklı Künefe', category: 'Tatlılar', portions: 16, revenue: 2560, trend: '+%18' },
      { name: 'Kuzu Şiş', category: 'Ocakbaşı & Kebaplar', portions: 11, revenue: 3740, trend: '+%6' },
      { name: 'Gavurdağı Salatası', category: 'Mezeler & Salatalar', portions: 18, revenue: 2160, trend: '+%4' },
    ],
    payments: [
      { method: 'Kredi / Banka Kartı', share: 64, amount: 11808 },
      { method: 'Nakit', share: 22, amount: 4059 },
      { method: 'Yemek Kartı / QR', share: 14, amount: 2583 },
    ],
  },
  week: {
    label: 'Son 7 Gün',
    revenue: 112800,
    revenueDelta: '+%15 geçen haftaya göre',
    orders: 284,
    ordersDelta: '+31 adisyon',
    avgTicket: 397,
    avgDurationMin: 48,
    reservationRate: 88,
    series: [
      { label: 'Pzt', revenue: 10800, orders: 28 },
      { label: 'Sal', revenue: 13400, orders: 35 },
      { label: 'Çar', revenue: 12900, orders: 33 },
      { label: 'Per', revenue: 15600, orders: 39 },
      { label: 'Cum', revenue: 21400, orders: 53 },
      { label: 'Cmt', revenue: 23200, orders: 58 },
      { label: 'Paz', revenue: 15500, orders: 38 },
    ],
    categories: [
      { name: 'Ocakbaşı & Kebaplar', share: 54, revenue: 60912 },
      { name: 'Taş Fırın', share: 16, revenue: 18048 },
      { name: 'Mezeler & Salatalar', share: 12, revenue: 13536 },
      { name: 'Tatlılar', share: 10, revenue: 11280 },
      { name: 'İçecekler & Çorba', share: 8, revenue: 9024 },
    ],
    topItems: [
      { name: 'Adana Kebap', category: 'Ocakbaşı & Kebaplar', portions: 168, revenue: 48720, trend: '+%16' },
      { name: 'Kuzu Şiş', category: 'Ocakbaşı & Kebaplar', portions: 82, revenue: 27880, trend: '+%11' },
      { name: 'Çıtır Lahmacun', category: 'Taş Fırın', portions: 196, revenue: 20580, trend: '+%12' },
      { name: 'Antep Fıstıklı Künefe', category: 'Tatlılar', portions: 94, revenue: 15040, trend: '+%21' },
      { name: 'Beyti Sarma', category: 'Ocakbaşı & Kebaplar', portions: 51, revenue: 16830, trend: '+%8' },
    ],
    payments: [
      { method: 'Kredi / Banka Kartı', share: 66, amount: 74448 },
      { method: 'Nakit', share: 20, amount: 22560 },
      { method: 'Yemek Kartı / QR', share: 14, amount: 15792 },
    ],
  },
  month: {
    label: 'Bu Ay',
    revenue: 384500,
    revenueDelta: '+%18 geçen aya göre',
    orders: 962,
    ordersDelta: '+118 adisyon',
    avgTicket: 400,
    avgDurationMin: 48,
    reservationRate: 91,
    series: [
      { label: '1. Hafta', revenue: 84200, orders: 212 },
      { label: '2. Hafta', revenue: 92600, orders: 234 },
      { label: '3. Hafta', revenue: 98400, orders: 245 },
      { label: '4. Hafta', revenue: 109300, orders: 271 },
    ],
    categories: [
      { name: 'Ocakbaşı & Kebaplar', share: 55, revenue: 211475 },
      { name: 'Taş Fırın', share: 15, revenue: 57675 },
      { name: 'Mezeler & Salatalar', share: 12, revenue: 46140 },
      { name: 'Tatlılar', share: 10, revenue: 38450 },
      { name: 'İçecekler & Çorba', share: 8, revenue: 30760 },
    ],
    topItems: [
      { name: 'Adana Kebap', category: 'Ocakbaşı & Kebaplar', portions: 540, revenue: 156600, trend: '+%19' },
      { name: 'Kuzu Şiş', category: 'Ocakbaşı & Kebaplar', portions: 265, revenue: 90100, trend: '+%14' },
      { name: 'Kor Karışık Ocakbaşı', category: 'Ocakbaşı & Kebaplar', portions: 142, revenue: 69580, trend: '+%24' },
      { name: 'Çıtır Lahmacun', category: 'Taş Fırın', portions: 620, revenue: 65100, trend: '+%10' },
      { name: 'Antep Fıstıklı Künefe', category: 'Tatlılar', portions: 310, revenue: 49600, trend: '+%22' },
    ],
    payments: [
      { method: 'Kredi / Banka Kartı', share: 68, amount: 261460 },
      { method: 'Nakit', share: 19, amount: 73055 },
      { method: 'Yemek Kartı / QR', share: 13, amount: 49985 },
    ],
  },
  quarter: {
    label: 'Son 3 Ay',
    revenue: 1124000,
    revenueDelta: '+%21 önceki çeyreğe göre',
    orders: 2810,
    ordersDelta: '+340 adisyon',
    avgTicket: 400,
    avgDurationMin: 47,
    reservationRate: 89,
    series: [
      { label: 'Ekim', revenue: 342000, orders: 860 },
      { label: 'Kasım', revenue: 397500, orders: 988 },
      { label: 'Aralık', revenue: 384500, orders: 962 },
    ],
    categories: [
      { name: 'Ocakbaşı & Kebaplar', share: 54, revenue: 606960 },
      { name: 'Taş Fırın', share: 16, revenue: 179840 },
      { name: 'Mezeler & Salatalar', share: 12, revenue: 134880 },
      { name: 'Tatlılar', share: 10, revenue: 112400 },
      { name: 'İçecekler & Çorba', share: 8, revenue: 89920 },
    ],
    topItems: [
      { name: 'Adana Kebap', category: 'Ocakbaşı & Kebaplar', portions: 1580, revenue: 458200, trend: '+%20' },
      { name: 'Kuzu Şiş', category: 'Ocakbaşı & Kebaplar', portions: 790, revenue: 268600, trend: '+%15' },
      { name: 'Kor Karışık Ocakbaşı', category: 'Ocakbaşı & Kebaplar', portions: 410, revenue: 200900, trend: '+%26' },
      { name: 'Çıtır Lahmacun', category: 'Taş Fırın', portions: 1840, revenue: 193200, trend: '+%11' },
      { name: 'Antep Fıstıklı Künefe', category: 'Tatlılar', portions: 910, revenue: 145600, trend: '+%23' },
    ],
    payments: [
      { method: 'Kredi / Banka Kartı', share: 67, amount: 753080 },
      { method: 'Nakit', share: 20, amount: 224800 },
      { method: 'Yemek Kartı / QR', share: 13, amount: 146120 },
    ],
  },
};

const HOURLY_DENSITY = [
  { hour: '12:00', pct: 45, level: 'Orta' },
  { hour: '13:00', pct: 68, level: 'Yoğun' },
  { hour: '14:00', pct: 55, level: 'Orta' },
  { hour: '15:00', pct: 32, level: 'Sakin' },
  { hour: '16:00', pct: 28, level: 'Sakin' },
  { hour: '17:00', pct: 42, level: 'Orta' },
  { hour: '18:00', pct: 74, level: 'Yoğun' },
  { hour: '19:00', pct: 92, level: 'Pik Saat' },
  { hour: '20:00', pct: 98, level: 'Pik Saat' },
  { hour: '21:00', pct: 86, level: 'Yoğun' },
  { hour: '22:00', pct: 60, level: 'Orta' },
  { hour: '23:00', pct: 30, level: 'Sakin' },
];

const STATS_TOUR_STEPS: TourStep[] = [
  {
    target: 'stats-period-bar',
    title: 'Dönem Seçimi & Dışa Aktarım',
    description: 'Bugün, Son 7 Gün, Bu Ay veya Son 3 Ay seçenekleriyle tüm grafikleri ve tabloları anlık filtreleyin; isterseniz CSV olarak indirin.',
  },
  {
    target: 'stats-chart',
    title: 'Ciro & Sipariş Grafiği',
    description: 'Ciro (₺) ve Sipariş Adedi görünümleri arasında geçiş yaparak yoğun gün veya saatleri karşılaştırın.',
  },
  {
    target: 'stats-top-items',
    title: 'Ürün Performans Tablosu',
    description: 'En çok satan yemekleri porsiyon veya ciroya göre sıralayarak menü kârlılığınızı analiz edin.',
  },
];

export default function StatisticsPage() {
  const [period, setPeriod] = useState<PeriodKey>('month');
  const [chartMetric, setChartMetric] = useState<ChartMetric>('revenue');
  const [sortBy, setSortBy] = useState<SortBy>('revenue');

  const data = DATASETS[period];

  const maxChartValue = useMemo(() => {
    return Math.max(
      ...data.series.map((s) => (chartMetric === 'revenue' ? s.revenue : s.orders)),
      1
    );
  }, [data, chartMetric]);

  const sortedItems = useMemo(() => {
    return [...data.topItems].sort((a, b) =>
      sortBy === 'revenue' ? b.revenue - a.revenue : b.portions - a.portions
    );
  }, [data, sortBy]);

  const handleExportCsv = () => {
    const rows = [
      ['Dönem', data.label],
      ['Toplam Ciro (TL)', String(data.revenue)],
      ['Toplam Sipariş', String(data.orders)],
      ['Ortalama Hesap (TL)', String(data.avgTicket)],
      [''],
      ['Ürün', 'Kategori', 'Porsiyon', 'Ciro (TL)', 'Trend'],
      ...sortedItems.map((i) => [
        i.name,
        i.category,
        String(i.portions),
        String(i.revenue),
        i.trend,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kor-ocakbasi-istatistik-${period}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>İşletme &amp; Satış Analizi</h1>
            <HelpTour
              title="İstatistik Analizi"
              intro="Dönemsel ciro, kategori payları, saatlik yoğunluk ve ürün performansını analiz edin."
              steps={STATS_TOUR_STEPS}
              storageKey="kor_stats_tour"
            />
            <span className={styles.demoTag}>Örnek Analiz Verisi</span>
          </div>
          <p className={styles.subtitle}>
            Döneme göre ciro, adisyon, kategori dağılımı, saatlik masa yoğunluğu ve ürün performansı.
          </p>
        </div>

        <div className={styles.toolbar} data-tour="stats-period-bar">
          <div className={styles.periodPills}>
            {(['today', 'week', 'month', 'quarter'] as PeriodKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setPeriod(key)}
                className={period === key ? styles.pillActive : styles.pill}
              >
                {DATASETS[key].label}
              </button>
            ))}
          </div>
          <button type="button" onClick={handleExportCsv} className={styles.exportBtn}>
            CSV İndir ↓
          </button>
        </div>
      </header>

      {/* 6'lı KPI Kartları */}
      <section className={styles.kpiGrid} aria-label="Temel performans göstergeleri">
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Toplam Ciro ({data.label})</span>
          <strong className={styles.kpiValue}>₺{data.revenue.toLocaleString('tr-TR')}</strong>
          <span className={styles.kpiPositive}>{data.revenueDelta}</span>
        </div>

        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Toplam Adisyon</span>
          <strong className={styles.kpiValue}>{data.orders.toLocaleString('tr-TR')}</strong>
          <span className={styles.kpiPositive}>{data.ordersDelta}</span>
        </div>

        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Ortalama Masa Hesabı</span>
          <strong className={styles.kpiValue}>₺{data.avgTicket}</strong>
          <span className={styles.kpiNeutral}>Adisyon başı ortalama</span>
        </div>

        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Ortalama Masa Süresi</span>
          <strong className={styles.kpiValue}>{data.avgDurationMin} dk</strong>
          <span className={styles.kpiPositive}>Devir hızı dengeli</span>
        </div>

        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>En Çok Satan</span>
          <strong className={styles.kpiValue}>{data.topItems[0]?.name}</strong>
          <span className={styles.kpiNeutral}>
            {data.topItems[0]?.portions} porsiyon
          </span>
        </div>

        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Rezervasyon Gerçekleşme</span>
          <strong className={styles.kpiValue}>%{data.reservationRate}</strong>
          <span className={styles.kpiPositive}>No-show oranı düşük</span>
        </div>
      </section>

      {/* Orta Bölüm: Ciro/Sipariş Grafiği + Kategori Dağılımı */}
      <section className={styles.twoCol}>
        <div className={styles.panel} data-tour="stats-chart">
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>{data.label} Trendi</h2>
            <div className={styles.toggleGroup}>
              <button
                type="button"
                onClick={() => setChartMetric('revenue')}
                className={chartMetric === 'revenue' ? styles.pillActive : styles.pill}
              >
                Ciro (₺)
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('orders')}
                className={chartMetric === 'orders' ? styles.pillActive : styles.pill}
              >
                Sipariş Adedi
              </button>
            </div>
          </div>

          <div className={styles.barChart}>
            {data.series.map((point) => {
              const val = chartMetric === 'revenue' ? point.revenue : point.orders;
              const pct = Math.max(10, Math.round((val / maxChartValue) * 100));
              return (
                <div key={point.label} className={styles.barCol}>
                  <span className={styles.barTopVal}>
                    {chartMetric === 'revenue'
                      ? `₺${(val / 1000).toFixed(1)}k`
                      : `${val}`}
                  </span>
                  <div className={styles.barTrack}>
                    <div className={styles.barFill} style={{ height: `${pct}%` }} />
                  </div>
                  <span className={styles.barLabel}>{point.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Kategori Bazlı Ciro Payı</h2>
          </div>

          <div className={styles.catList}>
            {data.categories.map((cat) => (
              <div key={cat.name} className={styles.catRow}>
                <div className={styles.catTop}>
                  <span className={styles.catName}>{cat.name}</span>
                  <span className={styles.catVal}>
                    %{cat.share} · ₺{cat.revenue.toLocaleString('tr-TR')}
                  </span>
                </div>
                <div className={styles.progressTrack}>
                  <div className={styles.progressFill} style={{ width: `${cat.share}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Saatlik Yoğunluk + Ödeme Yöntemleri */}
      <section className={styles.twoCol}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Saatlik Masa Yoğunluğu</h2>
            <span className={styles.panelHint}>Vardiya &amp; hazırlık planlaması</span>
          </div>

          <div className={styles.heatGrid}>
            {HOURLY_DENSITY.map((slot) => (
              <div
                key={slot.hour}
                className={`${styles.heatCell} ${
                  slot.pct >= 85
                    ? styles.heatPeak
                    : slot.pct >= 65
                    ? styles.heatBusy
                    : slot.pct >= 40
                    ? styles.heatMid
                    : styles.heatCalm
                }`}
              >
                <span className={styles.heatHour}>{slot.hour}</span>
                <strong className={styles.heatPct}>%{slot.pct}</strong>
                <span className={styles.heatLevel}>{slot.level}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Ödeme Yöntemi Dağılımı</h2>
          </div>

          <div className={styles.catList}>
            {data.payments.map((pay) => (
              <div key={pay.method} className={styles.catRow}>
                <div className={styles.catTop}>
                  <span className={styles.catName}>{pay.method}</span>
                  <span className={styles.catVal}>
                    %{pay.share} · ₺{pay.amount.toLocaleString('tr-TR')}
                  </span>
                </div>
                <div className={styles.progressTrack}>
                  <div className={styles.progressFillOlive} style={{ width: `${pay.share}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* En Çok Satan Ürünler Performans Tablosu */}
      <section className={styles.panel} data-tour="stats-top-items">
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>Ürün Performans Analizi ({data.label})</h2>
          <div className={styles.toggleGroup}>
            <button
              type="button"
              onClick={() => setSortBy('revenue')}
              className={sortBy === 'revenue' ? styles.pillActive : styles.pill}
            >
              Ciroya Göre
            </button>
            <button
              type="button"
              onClick={() => setSortBy('portions')}
              className={sortBy === 'portions' ? styles.pillActive : styles.pill}
            >
              Porsiyona Göre
            </button>
          </div>
        </div>

        <div className={styles.tableList}>
          {sortedItems.map((item, idx) => (
            <div key={item.name} className={styles.tableRow}>
              <div className={styles.itemLeft}>
                <span className={styles.rankBadge}>#{idx + 1}</span>
                <div>
                  <strong className={styles.itemName}>{item.name}</strong>
                  <span className={styles.itemCat}>{item.category}</span>
                </div>
              </div>

              <div className={styles.itemRight}>
                <span className={styles.itemStat}>{item.portions} porsiyon</span>
                <strong className={styles.itemRev}>
                  ₺{item.revenue.toLocaleString('tr-TR')}
                </strong>
                <span className={styles.trendBadge}>{item.trend}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
