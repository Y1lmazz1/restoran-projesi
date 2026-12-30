import Link from 'next/link';
import styles from './page.module.css';

interface PageProps {
  searchParams: Promise<{
    name?: string;
    date?: string;
    time?: string;
    guests?: string;
  }>;
}

export default async function ReservationSuccessPage({ searchParams }: PageProps) {
  const { name, date, time, guests } = await searchParams;

  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <article className={styles.ticketCard}>
          <div className={styles.ticketTop}>
            <div className={styles.checkSeal} aria-hidden="true">✓</div>
            <span className={styles.statusPill}>Durum: Onay Bekliyor</span>
            <h1 className={styles.title}>Rezervasyon Talebiniz Alındı</h1>
            <p className={styles.subtitle}>
              {name ? `Teşekkürler, ${name}. ` : ''}
              Talebiniz ekibimize ulaştı; masa uygunluğu kontrol edildikten sonra teyit edilecektir.
            </p>
          </div>

          <div className={styles.perforation} aria-hidden="true">
            <span className={styles.notchLeft} />
            <span className={styles.dashedLine} />
            <span className={styles.notchRight} />
          </div>

          <div className={styles.ticketBottom}>
            {(date || time || guests) && (
              <div className={styles.summaryGrid}>
                {date && (
                  <div className={styles.summaryBox}>
                    <span className={styles.summaryLabel}>Tarih</span>
                    <strong className={styles.summaryValue}>{date}</strong>
                  </div>
                )}
                {time && (
                  <div className={styles.summaryBox}>
                    <span className={styles.summaryLabel}>Saat</span>
                    <strong className={styles.summaryValue}>{time}</strong>
                  </div>
                )}
                {guests && (
                  <div className={styles.summaryBox}>
                    <span className={styles.summaryLabel}>Kişi</span>
                    <strong className={styles.summaryValue}>{guests} Kişi</strong>
                  </div>
                )}
              </div>
            )}

            <div className={styles.actions}>
              <Link href="/" className={styles.primaryBtn}>
                Menüye Dön
              </Link>
              <Link href="/reservation" className={styles.secondaryBtn}>
                Yeni Rezervasyon
              </Link>
            </div>
          </div>
        </article>
      </main>
    </div>
  );
}
