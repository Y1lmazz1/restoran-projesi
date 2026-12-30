'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import Link from 'next/link';
import {
  Flame as FlameIcon,
  UtensilsCrossed,
  QrCode,
  ChefHat,
  CalendarDays,
  BarChart3,
  Receipt,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import HelpTour, { type TourStep } from '@/components/common/HelpTour/HelpTour';
import styles from './page.module.css';

type Burner = {
  id: string;
  name: string;
  href: string;
  icon: typeof UtensilsCrossed;
  badge?: string;
  top: string;
  left: string;
};

const BURNERS: Burner[] = [
  { id: 'orders', name: 'Siparişler', href: '/admin/dashboard', icon: Receipt, badge: '4', top: '14%', left: '50%' },
  { id: 'menu', name: 'Menü Yönetimi', href: '/admin/menu-management', icon: UtensilsCrossed, badge: '40', top: '32%', left: '82%' },
  { id: 'tables', name: 'Masa & QR', href: '/admin/tables', icon: QrCode, top: '68%', left: '82%' },
  { id: 'reservations', name: 'Rezervasyonlar', href: '/admin/reservations', icon: CalendarDays, badge: '12', top: '86%', left: '50%' },
  { id: 'waiters', name: 'Garsonlar', href: '/admin/waiter-management', icon: ChefHat, top: '68%', left: '18%' },
  { id: 'stats', name: 'İstatistikler', href: '/admin/statistics', icon: BarChart3, top: '32%', left: '18%' },
];

const ADMIN_TOUR_STEPS: TourStep[] = [
  {
    target: 'center-hearth',
    title: 'Ana Ocak & Marka Merkezi',
    description: 'Ortadaki büyük ocak gözü Kor Ocakbaşı yönetim merkezini temsil eder; etrafındaki 6 küçük göz ise tüm modüllere açılır.',
  },
  {
    target: 'burner-orders',
    title: 'Çevre Ocak Gözleri',
    description: 'Fareyle herhangi bir küçük ocak gözünün üzerine geldiğinizde o göz alevlenir; tıkladığınızda doğrudan ilgili sayfaya gidersiniz.',
  },
  {
    target: 'stove-knobs',
    title: 'Ön Kontrol Düğmeleri',
    description: 'Alttaki döner düğmeler de çevre gözlerle senkronize çalışır ve aynı modüllere tek tıkla ulaşmanızı sağlar.',
  },
];

export default function AdminHomePage() {
  const router = useRouter();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [ignitingId, setIgnitingId] = useState<string | null>(null);

  const handleGo = (burner: Burner) => {
    if (ignitingId) return;
    setIgnitingId(burner.id);
    setTimeout(() => {
      router.push(burner.href);
    }, 320);
  };

  return (
    <div className={styles.stage}>
      <header className={styles.topbar}>
        <div className={styles.brandGroup}>
          <h1 className={styles.brandTitle}>Kor Ocakbaşı · Yönetim Ocağı</h1>
          <HelpTour
            title="Ocak Kullanımı"
            intro="Ortadaki ana ocağın etrafındaki gözlere gelerek alevlendirin, tıklayarak doğrudan sayfaya geçin."
            steps={ADMIN_TOUR_STEPS}
            storageKey="kor_admin_ring_tour"
          />
        </div>

        <div className={styles.topActions}>
          <Link href="/" className={styles.siteLink}>
            <ExternalLink size={14} />
            Siteyi Gör
          </Link>
          <button
            type="button"
            onClick={() => router.push('/login')}
            className={styles.logoutBtn}
          >
            <LogOut size={14} />
            Çıkış
          </button>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.stoveOuter}>
          <div className={styles.stoveBody}>
            {/* Ocak Tablası: Ortada Büyük Ana Göz (Logo) + Etrafında 6 Küçük Göz */}
            <div className={styles.hearthRingField}>
              {/* İnce Bakır Bağlantı Halkası */}
              <div className={styles.ringTrack} aria-hidden="true" />

              {/* Ortadaki Büyük Ana Ocak Gözü (Kor Ocakbaşı Logosu) */}
              <div className={styles.centerHearth} data-tour="center-hearth">
                <span className={styles.centerGrateA} aria-hidden="true" />
                <span className={styles.centerGrateB} aria-hidden="true" />
                <div className={styles.centerCore}>
                  <FlameIcon size={24} className={styles.centerFlame} />
                  <span className={styles.centerLogo}>KOR OCAKBAŞI</span>
                  <span className={styles.centerSub}>Yönetim Ocağı</span>
                </div>
              </div>

              {/* Etrafındaki 6 Küçük Ocak Gözü */}
              <div className={styles.burnersLayer}>
                {BURNERS.map((burner) => {
                  const Icon = burner.icon;
                  const isLit = hoveredId === burner.id || ignitingId === burner.id;
                  const isIgniting = ignitingId === burner.id;

                  return (
                    <button
                      key={burner.id}
                      type="button"
                      data-tour={`burner-${burner.id}`}
                      style={{ '--bx': burner.left, '--by': burner.top } as React.CSSProperties}
                      onMouseEnter={() => setHoveredId(burner.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onFocus={() => setHoveredId(burner.id)}
                      onBlur={() => setHoveredId(null)}
                      onClick={() => handleGo(burner)}
                      className={`${styles.smallBurner} ${isLit ? styles.burnerLit : ''} ${
                        isIgniting ? styles.burnerGo : ''
                      }`}
                      aria-label={`${burner.name} sayfasına git`}
                    >
                      <span className={styles.grateCrossA} aria-hidden="true" />
                      <span className={styles.grateCrossB} aria-hidden="true" />

                      <svg viewBox="0 0 120 120" className={styles.flameSvg} aria-hidden="true">
                        <path
                          className={styles.flameOuter}
                          d="M60 10 C72 28, 95 38, 92 64 C90 86, 76 102, 60 104 C44 102, 30 86, 28 64 C25 38, 48 28, 60 10 Z"
                        />
                        <path
                          className={styles.flameInner}
                          d="M60 28 C68 42, 80 50, 78 68 C77 82, 69 92, 60 94 C51 92, 43 82, 42 68 C40 50, 52 42, 60 28 Z"
                        />
                      </svg>

                      <span className={styles.burnerCap}>
                        {burner.badge && <span className={styles.badge}>{burner.badge}</span>}
                        <Icon size={18} className={styles.capIcon} />
                      </span>

                      <span className={styles.burnerTitle}>{burner.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Alt Ön Kontrol Paneli */}
            <div className={styles.frontPanel} data-tour="stove-knobs">
              <div className={styles.panelLeft}>
                <span className={styles.panelLogo}>KOR OCAKBAŞI</span>
                <span className={styles.pilotDot} aria-hidden="true" />
              </div>

              <div className={styles.knobRow}>
                {BURNERS.map((burner) => {
                  const isLit = hoveredId === burner.id || ignitingId === burner.id;
                  return (
                    <button
                      key={burner.id}
                      type="button"
                      onMouseEnter={() => setHoveredId(burner.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => handleGo(burner)}
                      className={`${styles.knobBtn} ${isLit ? styles.knobLit : ''}`}
                      title={burner.name}
                      aria-label={`${burner.name} düğmesi`}
                    >
                      <span className={styles.knobDial}>
                        <span className={styles.knobPointer} />
                      </span>
                      <span className={styles.knobLabel}>{burner.name.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
