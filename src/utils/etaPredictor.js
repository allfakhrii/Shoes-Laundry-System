/**
 * Model Hybrid Clustering + Regresi Linear Berganda + Penjadwalan SLA (EDF & Reserved Buffer)
 * untuk memprediksi durasi pengerjaan, tanggal, dan jam selesai pesanan laundry sepatu.
 *
 * Tahap 1 — Clustering 3 Dimensi:
 *  1. Klaster Layanan (Express/Fast, Cuci Reguler, Restorasi Berat)
 *  2. Klaster Beban Teknisi (rasio order aktif per teknisi aktif: Ringan / Sedang / Padat)
 *  3. Klaster Pola Tanggal (Hari Kerja Normal vs Akhir Pekan / Puncak)
 *
 * Tahap 2 — Perlindungan SLA (Reserved Fast-Track Buffer & Deadline Guard):
 *  - Order Reguler/Restorasi yang sudah masuk dan tercatat di struk memiliki SLA terkunci.
 *  - Order Fast Clean menggunakan kuota cadangan (buffer per teknisi). Jika kuota Fast
 *    penuh atau antrean workshop padat sehingga berisiko membuat order aktif molor,
 *    Deadline Guard otomatis menggeser estimasi order Fast ke shift berikutnya.
 *
 * Tahap 3 — Regresi & Konversi Jam Operasional Workshop (09:00 - 21:00 WIB):
 *  - Menghasilkan predictedHours, predictedDays, predictedDateISO, predictedTime (HH:MM WIB),
 *    dan label lengkap tanggal + jam untuk dicetak di Nota/Struk.
 */

const HEAVY_CONDITION_KEYWORDS = [
  'parah',
  'jamur',
  'lepas',
  'kuning',
  'menguning',
  'lumpur',
  'sobek',
  'berat',
  'membandel',
  'bau',
  'retak',
];

const OPEN_HOUR = 9;
const CLOSE_HOUR = 21;
const OPEN_MIN = OPEN_HOUR * 60;
const CLOSE_MIN = CLOSE_HOUR * 60;
const FAST_BUFFER_PER_TECH = 2; // 2 slot cadangan Fast-Track per teknisi aktif agar SLA reguler aman
const MAX_REGULAR_PER_TECH_FOR_FAST = 5;

function addDaysISO(baseIso, days) {
  const [y, m, d] = baseIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yyyy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function formatIsoToIndoDate(iso) {
  if (!iso || !iso.includes('-')) return '-';
  const [yyyy, mm, dd] = iso.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${dd} ${months[Number(mm) - 1] ?? 'Des'} ${yyyy}`;
}

export function detectHeavyCondition(catatanKondisi = '') {
  const text = catatanKondisi.trim().toLowerCase();
  if (!text) return false;
  return HEAVY_CONDITION_KEYWORDS.some((kw) => text.includes(kw));
}

function isFastServiceItem(service) {
  const id = String(service?.id || '').toUpperCase();
  const name = String(service?.name || service?.nama || '').toLowerCase();
  return id === 'SRV-02' || name.includes('fast') || Number(service?.durationDays) === 1;
}

function isHeavyServiceItem(service) {
  const id = String(service?.id || '').toUpperCase();
  const name = String(service?.name || service?.nama || '').toLowerCase();
  return (
    id === 'SRV-03' ||
    id === 'SRV-05' ||
    name.includes('repaint') ||
    name.includes('reglue') ||
    Number(service?.durationDays) >= 3
  );
}

/**
 * Klaster 1: Segmentasi profil layanan & kondisi sepatu.
 */
function classifyServiceCluster(selectedServices, hasHeavyCondition) {
  if (selectedServices.length === 0) {
    return {
      id: 'none',
      code: '-',
      label: 'Belum Dipilih',
      badgeClass: 'badge-info',
      description: 'Pilih layanan untuk menentukan klaster pengerjaan.',
    };
  }

  const allFast = selectedServices.every(isFastServiceItem) && !hasHeavyCondition;
  if (allFast) {
    return {
      id: 'fast',
      code: 'Klaster A',
      label: 'Klaster A · Express / Fast',
      badgeClass: 'badge-info',
      description: 'Jalur cepat berdurasi pendek dengan kuota buffer khusus.',
    };
  }

  const hasRestoration =
    selectedServices.some(isHeavyServiceItem) ||
    selectedServices.length >= 3 ||
    hasHeavyCondition;

  if (hasRestoration) {
    return {
      id: 'restoration',
      code: 'Klaster C',
      label: 'Klaster C · Restorasi & Penanganan Khusus',
      badgeClass: 'badge-repaint_reglue',
      description: 'Membutuhkan curing/lem ekstra, multi-tahap, atau penanganan noda berat.',
    };
  }

  return {
    id: 'regular',
    code: 'Klaster B',
    label: 'Klaster B · Cuci & Perawatan Reguler',
    badgeClass: 'badge-proses_cuci',
    description: 'Cuci mendalam & pengeringan standar dengan SLA terlindungi.',
  };
}

/**
 * Klaster 2: Segmentasi kesibukan / beban kerja teknisi aktif.
 */
function classifyTechnicianCluster(activeOrdersCount, techniciansCount) {
  const effectiveTech = Math.max(1, Number(techniciansCount) || 1);
  const ratio = activeOrdersCount / effectiveTech;

  if (ratio <= 2) {
    return {
      id: 'light',
      label: 'Ringan (Teknisi Longgar)',
      effectiveTech,
      ordersPerTech: Number(ratio.toFixed(1)),
      queueHours: 0,
    };
  }

  if (ratio <= 4.5) {
    return {
      id: 'moderate',
      label: 'Sedang (Antrean Normal)',
      effectiveTech,
      ordersPerTech: Number(ratio.toFixed(1)),
      queueHours: Math.round((ratio - 2) * 1.8),
    };
  }

  return {
    id: 'busy',
    label: 'Padat (Teknisi Sibuk)',
    effectiveTech,
    ordersPerTech: Number(ratio.toFixed(1)),
    queueHours: Math.round(4.5 + (ratio - 4.5) * 2.4),
  };
}

/**
 * Klaster 3: Segmentasi pola tanggal (Hari Kerja Normal vs Akhir Pekan / Puncak).
 */
function classifyDayCluster(isoDate) {
  const [y, m, d] = (isoDate || '2026-12-08').split('-').map(Number);
  const utcDay = new Date(Date.UTC(y, (m || 1) - 1, d || 1)).getUTCDay();
  const isPeak = utcDay === 0 || utcDay === 5 || utcDay === 6; // Jumat, Sabtu, Minggu
  return {
    id: isPeak ? 'peak' : 'weekday',
    label: isPeak ? 'Akhir Pekan / Puncak' : 'Hari Kerja Normal',
    peakHours: isPeak ? 2 : 0,
  };
}

/**
 * Menghitung tanggal dan jam selesai (HH:MM WIB) dengan jam operasional 09:00 - 21:00 WIB.
 */
function projectCompletionSchedule(intakeDateISO, intakeTime = '14:00', durationHours = 8) {
  const [rawH, rawM] = String(intakeTime || '14:00').split(':').map(Number);
  let currentMinutes = (Number.isFinite(rawH) ? rawH : 14) * 60 + (Number.isFinite(rawM) ? rawM : 0);
  let dayOffset = 0;

  if (currentMinutes < OPEN_MIN) {
    currentMinutes = OPEN_MIN;
  } else if (currentMinutes >= CLOSE_MIN) {
    dayOffset += 1;
    currentMinutes = OPEN_MIN;
  }

  let remainingWorkMinutes = Math.max(60, Math.round(durationHours * 60));

  while (remainingWorkMinutes > 0) {
    const availableToday = CLOSE_MIN - currentMinutes;
    if (remainingWorkMinutes <= availableToday) {
      currentMinutes += remainingWorkMinutes;
      remainingWorkMinutes = 0;
    } else {
      remainingWorkMinutes -= availableToday;
      dayOffset += 1;
      currentMinutes = OPEN_MIN;
    }
  }

  // Bulatkan ke kelipatan 15 menit terdekat agar jam estimasi di struk rapi
  let roundedMin = Math.round(currentMinutes / 15) * 15;
  if (roundedMin >= CLOSE_MIN) {
    if (roundedMin > CLOSE_MIN) {
      dayOffset += 1;
      roundedMin = OPEN_MIN + (roundedMin - CLOSE_MIN);
    } else {
      roundedMin = CLOSE_MIN;
    }
  }

  const hh = String(Math.floor(roundedMin / 60)).padStart(2, '0');
  const mm = String(roundedMin % 60).padStart(2, '0');
  const predictedTime = `${hh}:${mm}`;
  const predictedDateISO = addDaysISO(intakeDateISO, dayOffset);

  return {
    dayOffset,
    predictedDateISO,
    predictedTime,
    predictedTimeLabel: `${predictedTime} WIB`,
  };
}

export function predictOrderEta({
  selectedServices = [],
  orders = [],
  activeOrdersCount,
  techniciansCount = 1,
  catatanKondisi = '',
  todayISO = '2026-12-08',
  intakeTime = '14:00',
}) {
  const activeOrders = Array.isArray(orders)
    ? orders.filter((o) => o.status !== 'selesai' && o.status !== 'diserahkan')
    : [];

  const resolvedActiveCount =
    typeof activeOrdersCount === 'number' ? activeOrdersCount : activeOrders.length;

  const activeFastOrdersCount = activeOrders.filter((o) =>
    (o.layanan ?? []).some(isFastServiceItem)
  ).length;

  const activeRegularOrdersCount = Math.max(0, resolvedActiveCount - activeFastOrdersCount);

  const hasHeavyCondition = detectHeavyCondition(catatanKondisi);
  const serviceCluster = classifyServiceCluster(selectedServices, hasHeavyCondition);
  const technicianCluster = classifyTechnicianCluster(resolvedActiveCount, techniciansCount);
  const dayCluster = classifyDayCluster(todayISO);

  // Reserved Capacity & Deadline Guard untuk menjaga SLA order reguler yang sudah tercatat di struk
  const fastCapacity = technicianCluster.effectiveTech * FAST_BUFFER_PER_TECH;
  const fastRemainingSlots = Math.max(0, fastCapacity - activeFastOrdersCount);
  const regularQueueSaturated =
    activeRegularOrdersCount >= technicianCluster.effectiveTech * MAX_REGULAR_PER_TECH_FOR_FAST;

  const isFastOrder = serviceCluster.id === 'fast';
  const deadlineGuardTriggered =
    selectedServices.length > 0 &&
    isFastOrder &&
    (fastRemainingSlots === 0 || regularQueueSaturated);

  const slaProtection = {
    mode: isFastOrder ? 'fast-buffer' : 'locked-edf',
    fastCapacity,
    fastUsed: activeFastOrdersCount,
    fastRemainingSlots,
    activeRegularOrdersCount,
    deadlineGuardTriggered,
    badgeLabel: !selectedServices.length
      ? 'Menunggu pilihan layanan'
      : deadlineGuardTriggered
        ? 'Deadline Guard Aktif · Dialihkan ke Shift Berikutnya'
        : isFastOrder
          ? `Slot Fast Aman (${fastRemainingSlots}/${fastCapacity} tersedia)`
          : 'SLA Terkunci · Terlindungi Priority EDF',
    explanation: !selectedServices.length
      ? 'Pilih layanan terlebih dahulu untuk mengecek ketersediaan slot & SLA.'
      : deadlineGuardTriggered
        ? 'Kuota buffer Fast Clean penuh atau antrean reguler padat. Estimasi Fast digeser ke shift berikutnya agar pesanan reguler yang sudah berjanji di struk tidak molor.'
        : isFastOrder
          ? 'Masuk melalui jalur cadangan Fast-Track tanpa menggeser deadline pesanan reguler yang sudah tercatat.'
          : 'Jadwal selesai pada struk akan dikunci (Earliest Deadline First) sehingga order Fast yang masuk belakangan tidak menggeser target selesaimu.',
  };

  if (selectedServices.length === 0) {
    return {
      hasServices: false,
      predictedHours: 0,
      predictedDays: 2,
      predictedDateISO: addDaysISO(todayISO, 2),
      predictedDateLabel: formatIsoToIndoDate(addDaysISO(todayISO, 2)),
      predictedTime: '17:00',
      predictedTimeLabel: '17:00 WIB',
      predictedFullLabel: `${formatIsoToIndoDate(addDaysISO(todayISO, 2))}, 17:00 WIB`,
      clusters: {
        service: serviceCluster,
        technician: technicianCluster,
        day: dayCluster,
      },
      slaProtection,
      breakdown: {
        baseHours: 0,
        serviceHours: 0,
        queueHours: 0,
        conditionHours: 0,
        peakHours: 0,
        guardDelayHours: 0,
        activeOrdersCount: resolvedActiveCount,
        hasHeavyCondition: false,
      },
    };
  }

  // Regresi per klaster (jam kerja operasional workshop)
  const baseHours = isFastOrder ? 1.5 : 3;

  const sortedDurations = [...selectedServices]
    .map((s) => (isFastServiceItem(s) ? 4 : Number(s.durationDays || 1) * 9))
    .sort((a, b) => b - a);

  const serviceHours = sortedDurations.reduce((sum, hrs, idx) => {
    const weight = idx === 0 ? 1.0 : 0.65;
    return sum + hrs * weight;
  }, 0);

  const queueHours = isFastOrder
    ? Math.min(2, Math.round(technicianCluster.queueHours * 0.4))
    : technicianCluster.queueHours;

  const conditionHours = hasHeavyCondition ? 5 : 0;
  const peakHours = isFastOrder ? 0 : dayCluster.peakHours;
  const guardDelayHours = deadlineGuardTriggered ? 8 : 0;

  const predictedHours = Math.max(
    4,
    Math.round(baseHours + serviceHours + queueHours + conditionHours + peakHours + guardDelayHours)
  );

  const schedule = projectCompletionSchedule(todayISO, intakeTime, predictedHours);
  const predictedDays = Math.max(isFastOrder && schedule.dayOffset === 0 ? 0 : 1, schedule.dayOffset);
  const predictedDateLabel = formatIsoToIndoDate(schedule.predictedDateISO);

  return {
    hasServices: true,
    predictedHours,
    predictedDays,
    dayOffset: schedule.dayOffset,
    predictedDateISO: schedule.predictedDateISO,
    predictedDateLabel,
    predictedTime: schedule.predictedTime,
    predictedTimeLabel: schedule.predictedTimeLabel,
    predictedFullLabel: `${predictedDateLabel}, ${schedule.predictedTimeLabel}`,
    clusters: {
      service: serviceCluster,
      technician: technicianCluster,
      day: dayCluster,
    },
    slaProtection,
    breakdown: {
      baseHours,
      serviceHours: Math.round(serviceHours),
      queueHours,
      conditionHours,
      peakHours,
      guardDelayHours,
      activeOrdersCount: resolvedActiveCount,
      hasHeavyCondition,
    },
  };
}
