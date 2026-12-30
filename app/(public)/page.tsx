'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import MenuFilterBar from '@/components/public/MenuFilterBar/MenuFilterBar';
import RestaurantMenu from '@/components/public/RestaurantMenu/RestaurantMenu';
import ReservationCard from '@/components/public/ReservationCard/ReservationCard';
import { MENU_CATEGORIES, RESTAURANT_MENU_ITEMS } from '@/lib/menuData';
import HelpTour, { type TourStep } from '@/components/common/HelpTour/HelpTour';
import styles from './page.module.css';

interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  weight?: string;
}

const MENU_TOUR_STEPS: TourStep[] = [
  {
    target: 'restaurant-intro',
    title: 'Restoran Özeti',
    description: 'Kor Ocakbaşı’nın mutfak yaklaşımını, servis saatlerini ve temel bilgilerini burada görebilirsiniz.',
  },
  {
    target: 'menu-search',
    title: 'Hızlı Arama',
    description: 'İstediğiniz yemeği veya malzemeyi yazarak menüyü anında daraltabilirsiniz.',
  },
  {
    target: 'menu-categories',
    title: 'Kategori Filtresi',
    description: 'Ana Yemekler, Çorbalar, Tatlılar gibi kategorilere dokunarak tek tıkla geçiş yapın.',
  },
  {
    target: 'reservation-section',
    title: 'Doğrudan Masa Rezervasyonu',
    description: 'Menüyü inceledikten sonra başka sayfaya geçmeden buradan tarih, saat ve kişi sayısını seçip masanızı ayırtabilirsiniz.',
  },
];

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>(MENU_CATEGORIES[0]);
  const [searchTerm, setSearchTerm] = useState('');

  const heroImages = [
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=1200&q=80',
  ];
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHeroIndex((prevIndex) => (prevIndex + 1) % heroImages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [heroImages.length]);

  const filteredMenu = RESTAURANT_MENU_ITEMS.filter((item) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  const todayISO = new Date().toISOString().split('T')[0];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true">🔥</span>
            <div>
              <h1 className={styles.brandTitle}>Kor Ocakbaşı</h1>
              <span className={styles.brandSub}>Geleneksel Odun &amp; Kömür Ateşi</span>
            </div>
          </Link>

          <nav className={styles.navActions} aria-label="Hızlı erişim">
            <a href="#rezervasyon" className={styles.primaryNavBtn}>
              Masa Ayırt
            </a>
            <a href="#menu" className={styles.secondaryNavBtn}>
              Menü
            </a>
            <Link href="/qr/1" className={styles.secondaryNavBtn}>
              Masa QR Örnek
            </Link>
            <Link href="/login" className={styles.ghostNavBtn}>
              Personel
            </Link>
          </nav>
        </div>
      </header>

      <main className={styles.main}>
        {/* Restoran Özeti & Hero Bölümü */}
        <section className={styles.heroCard} data-tour="restaurant-intro" aria-label="Restoran özeti">
          <div className={styles.heroMedia}>
            {heroImages.map((img, index) => (
              <div
                key={img}
                className={`${styles.heroSlide} ${index === currentHeroIndex ? styles.heroSlideActive : ''}`}
                style={{ backgroundImage: `url(${img})` }}
              />
            ))}
            <div className={styles.heroScrim} />
            <span className={styles.stockNotice}>Temsili görsel</span>
          </div>

          <div className={styles.heroBody}>
            <div className={styles.heroText}>
              <span className={styles.eyebrow}>Restoran Özeti · Ocakbaşı</span>
              <h2 className={styles.heroTitle}>Kor Ocakbaşı: Meşe Közünde Günlük Taze Lezzetler</h2>
              <p className={styles.heroSubtitle}>
                Kor Ocakbaşı, zırh kıymasıyla hazırlanan geleneksel kebapları, taş fırın
                lahmacunları ve günlük taze salata/mezeleri meşe közünde sunan bir ocakbaşı
                restoranıdır. Aşağıdan güncel menümüzü inceleyebilir, hemen altındaki formdan
                masanızı ayırtabilirsiniz.
              </p>
            </div>

            <div className={styles.infoGrid}>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Mutfak</span>
                <strong className={styles.infoValue}>Kebap, Taş Fırın, Tatlı</strong>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Servis Saatleri</span>
                <strong className={styles.infoValue}>Her gün 11:30 – 23:30</strong>
              </div>
              <div className={styles.infoItem}>
                <span className={styles.infoLabel}>Masa QR</span>
                <strong className={styles.infoValue}>Masada QR ile garson &amp; hesap</strong>
              </div>
            </div>

            <div className={styles.heroActions}>
              <a href="#rezervasyon" className={styles.heroPrimaryBtn}>
                Masa Rezervasyonu Yap →
              </a>
              <a href="#menu" className={styles.heroSecondaryBtn}>
                Menüyü Gör ({RESTAURANT_MENU_ITEMS.length} çeşit)
              </a>
              <div className={styles.heroDots} aria-label="Görsel seçici">
                {heroImages.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    className={`${styles.heroDot} ${index === currentHeroIndex ? styles.heroDotActive : ''}`}
                    onClick={() => setCurrentHeroIndex(index)}
                    aria-label={`Slayt ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Menü Bölümü + Etkileşimli ? Yardım */}
        <section id="menu" className={styles.menuSection} aria-labelledby="menu-heading">
          <div className={styles.sectionHeader}>
            <div className={styles.sectionTitleGroup}>
              <h2 id="menu-heading" className={styles.sectionTitle}>
                Restoran Menüsü
              </h2>
              <HelpTour
                title="Site Kullanımı"
                intro="Restoran özeti, menü filtreleme ve doğrudan masa rezervasyonu adımlarını inceleyin."
                steps={MENU_TOUR_STEPS}
                storageKey="kor_menu_tour"
              />
            </div>
            <span className={styles.countBadge}>{filteredMenu.length} çeşit</span>
          </div>

          <MenuFilterBar
            categories={[]}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />

          <RestaurantMenu
            items={filteredMenu}
            categories={MENU_CATEGORIES}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchTerm={searchTerm}
            onResetFilters={() => {
              setSelectedCategory(MENU_CATEGORIES[0]);
              setSearchTerm('');
            }}
          />
        </section>

        {/* Doğrudan Masa Rezervasyonu Bölümü */}
        <ReservationCard />
      </main>
    </div>
  );
}
