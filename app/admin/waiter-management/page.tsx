'use client';

import { useState, useMemo } from 'react';
import HelpTour, { type TourStep } from '@/components/common/HelpTour/HelpTour';
import styles from './page.module.css';

type StaffRole = 'Garson' | 'Şef' | 'Ocakbaşı Ustası' | 'Komi';
type StaffStatus = 'Aktif' | 'Mola' | 'İzinli';
type ShiftType = 'Sabah (08:00 - 16:00)' | 'Akşam (16:00 - 00:00)';

interface StaffMember {
  id: number;
  name: string;
  role: StaffRole;
  shift: ShiftType;
  area: string;
  pin: string;
  status: StaffStatus;
  phone: string;
}

const INITIAL_STAFF: StaffMember[] = [
  {
    id: 1,
    name: 'Ahmet Yılmaz',
    role: 'Garson',
    shift: 'Sabah (08:00 - 16:00)',
    area: 'Salon (Masa 1–4)',
    pin: '1453',
    status: 'Aktif',
    phone: '0532 410 22 11',
  },
  {
    id: 2,
    name: 'Mehmet Demir',
    role: 'Şef',
    shift: 'Akşam (16:00 - 00:00)',
    area: 'Ana Mutfak',
    pin: '2024',
    status: 'Aktif',
    phone: '0533 812 44 09',
  },
  {
    id: 3,
    name: 'Ayşe Kaya',
    role: 'Garson',
    shift: 'Akşam (16:00 - 00:00)',
    area: 'Teras (Masa 5–8)',
    pin: '3891',
    status: 'Mola',
    phone: '0541 209 77 30',
  },
  {
    id: 4,
    name: 'Ali Usta',
    role: 'Ocakbaşı Ustası',
    shift: 'Sabah (08:00 - 16:00)',
    area: 'Meşe Közü / Izgara',
    pin: '4710',
    status: 'Aktif',
    phone: '0535 640 19 88',
  },
  {
    id: 5,
    name: 'Emre Can',
    role: 'Komi',
    shift: 'Akşam (16:00 - 00:00)',
    area: 'Salon & Servis',
    pin: '5512',
    status: 'İzinli',
    phone: '0544 331 08 45',
  },
];

const STAFF_TOUR_STEPS: TourStep[] = [
  {
    target: 'staff-add-form',
    title: 'Yeni Personel & PIN Tanımla',
    description: 'Ad, rol, vardiya, sorumlu alan ve 4 haneli giriş PIN’i belirleyerek ekibe yeni personel ekleyin.',
  },
  {
    target: 'staff-filters',
    title: 'Rol & İsim Filtresi',
    description: 'Garson, Şef veya Ocakbaşı Ustası olarak filtreleyin ya da isimle arayın.',
  },
  {
    target: 'staff-list',
    title: 'Anlık Durum & Vardiya Kontrolü',
    description: 'Her personelin durumunu tek tıkla Aktif / Mola / İzinli yapabilir, vardiyasını değiştirebilir veya giriş PIN’ini görüntüleyebilirsiniz.',
  },
];

export default function StaffManagementPage() {
  const [staffList, setStaffList] = useState<StaffMember[]>(INITIAL_STAFF);
  const [roleFilter, setRoleFilter] = useState<'Tümü' | StaffRole>('Tümü');
  const [searchTerm, setSearchTerm] = useState('');
  const [revealedPins, setRevealedPins] = useState<Record<number, boolean>>({});
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [role, setRole] = useState<StaffRole>('Garson');
  const [shift, setShift] = useState<ShiftType>('Sabah (08:00 - 16:00)');
  const [area, setArea] = useState('Salon (Masa 1–4)');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState(() => String(Math.floor(1000 + Math.random() * 9000)));

  const filteredStaff = useMemo(() => {
    return staffList.filter((s) => {
      const matchRole = roleFilter === 'Tümü' || s.role === roleFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.area.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q);
      return matchRole && matchSearch;
    });
  }, [staffList, roleFilter, searchTerm]);

  const activeCount = staffList.filter((s) => s.status === 'Aktif').length;
  const breakCount = staffList.filter((s) => s.status === 'Mola').length;
  const kitchenCount = staffList.filter(
    (s) => s.role === 'Şef' || s.role === 'Ocakbaşı Ustası'
  ).length;

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const cleanPin = pin.replace(/\D/g, '').slice(0, 4).padEnd(4, '0');
    const newMember: StaffMember = {
      id: Date.now(),
      name: name.trim(),
      role,
      shift,
      area: area.trim() || 'Salon',
      phone: phone.trim() || 'Belirtilmedi',
      pin: cleanPin,
      status: 'Aktif',
    };

    setStaffList((prev) => [newMember, ...prev]);
    setName('');
    setPhone('');
    setPin(String(Math.floor(1000 + Math.random() * 9000)));
    setIsAddModalOpen(false);
  };

  const updateStatus = (id: number, status: StaffStatus) => {
    setStaffList((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
  };

  const toggleShift = (id: number) => {
    setStaffList((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              shift:
                s.shift === 'Sabah (08:00 - 16:00)'
                  ? 'Akşam (16:00 - 00:00)'
                  : 'Sabah (08:00 - 16:00)',
            }
          : s
      )
    );
  };

  const removeStaff = (id: number, memberName: string) => {
    if (confirm(`"${memberName}" personelini listeden kaldırmak istediğinize emin misiniz?`)) {
      setStaffList((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const togglePinVisibility = (id: number) => {
    setRevealedPins((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>Personel &amp; Vardiya Yönetimi</h1>
            <HelpTour
              title="Personel Yönetimi"
              intro="Ekip ekleme, vardiya değiştirme, mola/izin takibi ve giriş PIN yönetimini inceleyin."
              steps={STAFF_TOUR_STEPS}
              storageKey="kor_staff_tour"
            />
          </div>
          <p className={styles.subtitle}>
            Garson, şef ve ocakbaşı ekibinin vardiyalarını, sorumlu alanlarını ve giriş PIN kodlarını yönetin.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className={styles.addTriggerBtn}
          data-tour="staff-add-form"
        >
          + Yeni Personel
        </button>
      </header>

      {/* Özet KPI Şeridi */}
      <section className={styles.kpiGrid} aria-label="Personel özeti">
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Toplam Personel</span>
          <strong className={styles.kpiValue}>{staffList.length}</strong>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Aktif Vardiyada</span>
          <strong className={styles.kpiValueOlive}>{activeCount}</strong>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Molada</span>
          <strong className={styles.kpiValueAmber}>{breakCount}</strong>
        </div>
        <div className={styles.kpiCard}>
          <span className={styles.kpiLabel}>Mutfak &amp; Ocakbaşı</span>
          <strong className={styles.kpiValue}>{kitchenCount}</strong>
        </div>
      </section>

      {/* Tam Genişlik Personel Listesi */}
      <section className={styles.listSection}>
          <div className={styles.filterBar} data-tour="staff-filters">
            <div className={styles.rolePills}>
              {(['Tümü', 'Garson', 'Şef', 'Ocakbaşı Ustası', 'Komi'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  className={roleFilter === r ? styles.pillActive : styles.pill}
                >
                  {r}
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="İsim veya alan ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={styles.searchInput}
              aria-label="Personel ara"
            />
          </div>

          <div className={styles.staffList} data-tour="staff-list">
            {filteredStaff.length === 0 ? (
              <div className={styles.emptyState}>
                Aranan kriterde personel bulunamadı.
              </div>
            ) : (
              filteredStaff.map((member) => {
                const isPinShown = !!revealedPins[member.id];
                return (
                  <article key={member.id} className={styles.staffCard}>
                    <div className={styles.staffTop}>
                      <div className={styles.staffIdentity}>
                        <div className={styles.avatar}>
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className={styles.nameRow}>
                            <strong className={styles.staffName}>{member.name}</strong>
                            <span className={styles.roleBadge}>{member.role}</span>
                          </div>
                          <span className={styles.staffMeta}>
                            {member.area} · {member.phone}
                          </span>
                        </div>
                      </div>

                      <div className={styles.statusGroup}>
                        {(['Aktif', 'Mola', 'İzinli'] as StaffStatus[]).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => updateStatus(member.id, st)}
                            className={`${styles.statusBtn} ${
                              member.status === st
                                ? st === 'Aktif'
                                  ? styles.statusAktif
                                  : st === 'Mola'
                                  ? styles.statusMola
                                  : styles.statusIzinli
                                : ''
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className={styles.staffBottom}>
                      <div className={styles.staffDetails}>
                        <span className={styles.detailChip}>🕒 {member.shift}</span>
                        <button
                          type="button"
                          onClick={() => togglePinVisibility(member.id)}
                          className={styles.pinBtn}
                          title="PIN kodunu göster/gizle"
                        >
                          🔑 PIN: {isPinShown ? member.pin : '••••'}
                        </button>
                      </div>

                      <div className={styles.staffActions}>
                        <button
                          type="button"
                          onClick={() => toggleShift(member.id)}
                          className={styles.actionBtn}
                        >
                          Vardiya Değiştir
                        </button>
                        <button
                          type="button"
                          onClick={() => removeStaff(member.id, member.name)}
                          className={styles.deleteBtn}
                        >
                          Sil
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>

      {isAddModalOpen && (
        <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-label="Yeni Personel Ekle">
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h2 className={styles.cardTitle}>+ Yeni Personel Ekle</h2>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className={styles.closeBtn}
                aria-label="Kapat"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddStaff} className={styles.form}>
              <div className={styles.field}>
                <label htmlFor="staff-name" className={styles.label}>Ad Soyad *</label>
                <input
                  id="staff-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Örn: Hasan Çelik"
                  className={styles.input}
                />
              </div>

              <div className={styles.twoFields}>
                <div className={styles.field}>
                  <label htmlFor="staff-role" className={styles.label}>Rol</label>
                  <select
                    id="staff-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as StaffRole)}
                    className={styles.select}
                  >
                    <option value="Garson">Garson</option>
                    <option value="Şef">Şef</option>
                    <option value="Ocakbaşı Ustası">Ocakbaşı Ustası</option>
                    <option value="Komi">Komi</option>
                  </select>
                </div>

                <div className={styles.field}>
                  <label htmlFor="staff-pin" className={styles.label}>4 Haneli PIN</label>
                  <input
                    id="staff-pin"
                    type="text"
                    maxLength={4}
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    className={styles.monoInput}
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="staff-shift" className={styles.label}>Vardiya</label>
                <select
                  id="staff-shift"
                  value={shift}
                  onChange={(e) => setShift(e.target.value as ShiftType)}
                  className={styles.select}
                >
                  <option value="Sabah (08:00 - 16:00)">Sabah (08:00 - 16:00)</option>
                  <option value="Akşam (16:00 - 00:00)">Akşam (16:00 - 00:00)</option>
                </select>
              </div>

              <div className={styles.field}>
                <label htmlFor="staff-area" className={styles.label}>Sorumlu Alan</label>
                <input
                  id="staff-area"
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="Salon (Masa 1–4), Teras vb."
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label htmlFor="staff-phone" className={styles.label}>Telefon</label>
                <input
                  id="staff-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05xx xxx xx xx"
                  className={styles.input}
                />
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className={styles.actionBtn}
                >
                  İptal
                </button>
                <button type="submit" className={styles.submitBtn}>
                  Personeli Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
