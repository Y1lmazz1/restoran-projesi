'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import TableInfoBadge from '@/components/public/TableInfoBadge/TableInfoBadge';
import MenuFilterBar from '@/components/public/MenuFilterBar/MenuFilterBar';
import RestaurantMenu from '@/components/public/RestaurantMenu/RestaurantMenu';
import { MENU_CATEGORIES, RESTAURANT_MENU_ITEMS } from '@/lib/menuData';
import CallWaiterButton from '@/components/public/CallWaiterButton/CallWaiterButton';
import HelpTour, { type TourStep } from '@/components/common/HelpTour/HelpTour';
import styles from './page.module.css';

const QR_TOUR_STEPS: TourStep[] = [
  {
    target: 'menu-search',
    title: 'Menüde Arama',
    description: 'Masadayken istediğiniz yemeği adına veya içeriğine göre hızlıca bulun.',
  },
  {
    target: 'menu-categories',
    title: 'Kategori Seçimi',
    description: 'Ana yemek, çorba, içecek ve tatlılar arasında tek dokunuşla geçiş yapın.',
  },
  {
    target: 'qr-actions',
    title: 'Garson Çağır & Hesap İste',
    description: 'Alttaki butonlarla masanıza doğrudan garson çağırabilir veya hesap isteyebilirsiniz.',
  },
];

interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  weight?: string;
}

export default function QRMenuPage() {
  const params = useParams();
  const tableId = params.tableId as string;

  const [selectedCategory, setSelectedCategory] = useState<string>(MENU_CATEGORIES[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [callStatus, setCallStatus] = useState<string | null>(null);

  // Hero alanı için kayan mekan görselleri
  const heroImages = [
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=1200&q=80',
  ];
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHeroIndex((prevIndex) => (prevIndex + 1) % heroImages.length);
    }, 4000);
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

  const handleCallWaiter = (type: 'WAITER' | 'BILL') => {
    const message = type === 'WAITER' ? 'Garson çağrınız iletildi!' : 'Hesap talebiniz iletildi!';
    setCallStatus(message);

    const newNotification = {
      id: Date.now().toString(),
      tableId: tableId,
      type: type,
      time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
      read: false,
    };

    const existingNotifications = JSON.parse(localStorage.getItem('waiter_notifications') || '[]');
    const updatedNotifications = [newNotification, ...existingNotifications];

    localStorage.setItem('waiter_notifications', JSON.stringify(updatedNotifications));
    window.dispatchEvent(new Event('waiter-notification-updated'));

    setTimeout(() => {
      setCallStatus(null);
    }, 4000);
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <TableInfoBadge tableId={tableId} />
          <HelpTour
            title="Masa QR Menüsü"
            intro="Masadan menüyü inceleme ve garson/hesap çağırma adımlarını görün."
            steps={QR_TOUR_STEPS}
            storageKey="kor_qr_tour"
          />
        </div>
        <span className={styles.eyebrowBadge}>Masa QR Menü</span>
      </header>

      <main className={styles.main}>
        {/* Kayan Mekan / Hero Alanı */}
        <div className={styles.heroSlider}>
          {heroImages.map((img, index) => (
            <div
              key={index}
              className={`${styles.heroSlide} ${index === currentHeroIndex ? styles.heroSlideActive : ''}`}
              style={{ backgroundImage: `url(${img})` }}
            />
          ))}
          <div className={styles.heroOverlay}>
            <div className={styles.heroContent}>
              <h2 className={styles.heroTitle}>Geleneksel Ateşin Lezzeti</h2>
              <p className={styles.heroSubtitle}>Kor ateşinde pişen eşsiz ocakbaşı lezzetleriyle tanışın.</p>
            </div>
            <div className={styles.heroDots}>
              {heroImages.map((_, index) => (
                <button
                  key={index}
                  className={`${styles.heroDot} ${index === currentHeroIndex ? styles.heroDotActive : ''}`}
                  onClick={() => setCurrentHeroIndex(index)}
                  aria-label={`Slayt ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </div>

        <MenuFilterBar
          categories={[]}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />

        {callStatus && (
          <div className={styles.alertBox}>
            {callStatus} Ekibimiz en kısa sürede masanızda olacaktır.
          </div>
        )}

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
      </main>

      <div data-tour="qr-actions">
        <CallWaiterButton onCall={handleCallWaiter} />
      </div>
    </div>
  );
}