import { useEffect, useMemo, useState } from 'react';
import { CameraIcon, CheckIcon, SearchIcon, UploadIcon } from '../components/Icons';
import {
  INITIAL_CUSTOMERS,
  INITIAL_SERVICES,
  createShoePhotoDataUrl,
  formatRupiah,
} from '../data/mockData';
import { formatIsoToIndoDate, predictOrderEta } from '../utils/etaPredictor';

const STEPS = [
  { num: 1, title: 'Pelanggan' },
  { num: 2, title: 'Sepatu & Layanan' },
  { num: 3, title: 'Foto 4 Sudut' },
  { num: 4, title: 'Ringkasan & DP' },
];

const ANGLES = ['Depan', 'Belakang', 'Samping', 'Atas'];
const TODAY_ISO = '2026-12-08';

export function NewOrderStepperPage({
  customers = INITIAL_CUSTOMERS,
  services = INITIAL_SERVICES,
  orders = [],
  activeOrdersCount,
  techniciansCount = 1,
  onAddCustomer,
  onCreateOrder,
  onNotify,
  onCancel,
}) {
  const [step, setStep] = useState(1);

  // Langkah 1: Pelanggan
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id ?? '');
  const [showNewCustomerForm, setShowNewCustomerForm] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustWa, setNewCustWa] = useState('');
  const [custError, setCustError] = useState('');

  // Langkah 2: Sepatu & Layanan
  const [merek, setMerek] = useState('');
  const [catatanKondisi, setCatatanKondisi] = useState('');
  const [estimasiSelesaiISO, setEstimasiSelesaiISO] = useState('2026-12-10');
  const [estimasiJamWIB, setEstimasiJamWIB] = useState('17:00 WIB');
  const [isEstimasiManual, setIsEstimasiManual] = useState(false);
  const [selectedServiceIds, setSelectedServiceIds] = useState([]);
  const [step2Error, setStep2Error] = useState('');
  const [intakeTime] = useState(() => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  });

  // Langkah 3: Foto 4 Sudut
  const [photos, setPhotos] = useState({
    Depan: { status: 'empty', url: '' },
    Belakang: { status: 'empty', url: '' },
    Samping: { status: 'empty', url: '' },
    Atas: { status: 'empty', url: '' },
  });
  const [step3Notice, setStep3Notice] = useState('');

  // Langkah 4: Ringkasan & DP
  const [dpInput, setDpInput] = useState('');
  const [dpError, setDpError] = useState('');

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.nama.toLowerCase().includes(q) ||
        c.whatsapp.toLowerCase().includes(q)
    );
  }, [customers, customerSearch]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) ?? null,
    [customers, selectedCustomerId]
  );

  const selectedServices = useMemo(
    () => services.filter((s) => selectedServiceIds.includes(s.id)),
    [services, selectedServiceIds]
  );

  const etaPrediction = useMemo(
    () =>
      predictOrderEta({
        selectedServices,
        orders,
        activeOrdersCount,
        techniciansCount,
        catatanKondisi,
        todayISO: TODAY_ISO,
        intakeTime,
      }),
    [selectedServices, orders, activeOrdersCount, techniciansCount, catatanKondisi, intakeTime]
  );

  useEffect(() => {
    if (!isEstimasiManual && etaPrediction.hasServices) {
      setEstimasiSelesaiISO(etaPrediction.predictedDateISO);
      setEstimasiJamWIB(etaPrediction.predictedTimeLabel);
    }
  }, [
    isEstimasiManual,
    etaPrediction.hasServices,
    etaPrediction.predictedDateISO,
    etaPrediction.predictedTimeLabel,
  ]);

  const totalTagihan = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.price, 0),
    [selectedServices]
  );

  const allFourPhotosFilled = ANGLES.every((ang) => photos[ang].status === 'filled');

  function notify(msg) {
    if (onNotify) onNotify(msg);
  }

  function validateStep1() {
    if (!selectedCustomer) {
      const msg = 'Pilih atau tambahkan pelanggan terlebih dahulu.';
      setCustError(msg);
      notify(msg);
      return false;
    }
    return true;
  }

  function validateStep2() {
    if (!merek.trim()) {
      const msg = 'Merek sepatu wajib diisi terlebih dahulu.';
      setStep2Error(msg);
      notify(msg);
      return false;
    }
    if (!estimasiSelesaiISO || estimasiSelesaiISO < TODAY_ISO) {
      const msg = 'Estimasi selesai tidak boleh sebelum tanggal masuk.';
      setStep2Error(msg);
      notify(msg);
      return false;
    }
    if (selectedServiceIds.length === 0) {
      const msg = 'Belum ada layanan dipilih. Pilih minimal 1 layanan.';
      setStep2Error(msg);
      notify(msg);
      return false;
    }
    setStep2Error('');
    return true;
  }

  function validateStep3() {
    if (!allFourPhotosFilled) {
      const msg = 'Keempat foto sudut (Depan, Belakang, Samping, Atas) wajib diisi terlebih dahulu.';
      setStep3Notice(msg);
      notify(msg);
      return false;
    }
    setStep3Notice('');
    return true;
  }

  function handleStepClick(targetNum) {
    if (targetNum === step) return;

    // Bisa selalu kembali ke langkah sebelumnya
    if (targetNum < step) {
      setStep(targetNum);
      return;
    }

    // Cek validasi berurutan saat lompat ke langkah berikutnya
    if (targetNum >= 2 && !validateStep1()) {
      setStep(1);
      return;
    }
    if (targetNum >= 3 && !validateStep2()) {
      setStep(2);
      return;
    }
    if (targetNum >= 4 && !validateStep3()) {
      setStep(3);
      return;
    }

    setStep(targetNum);
  }

  function handleSaveNewCustomer(e) {
    e.preventDefault();
    const nama = newCustName.trim();
    const wa = newCustWa.trim();
    if (!nama || !wa) {
      const msg = 'Nama dan nomor WhatsApp wajib diisi.';
      setCustError(msg);
      notify(msg);
      return;
    }

    const normalizedWa = wa.replace(/[^0-9]/g, '');
    const duplicate = customers.some(
      (c) => c.whatsapp.replace(/[^0-9]/g, '') === normalizedWa
    );
    if (duplicate) {
      const msg = 'Nomor WhatsApp sudah terdaftar';
      setCustError(msg);
      notify(msg);
      return;
    }

    const created = onAddCustomer({ nama, whatsapp: wa });
    setSelectedCustomerId(created.id);
    setNewCustName('');
    setNewCustWa('');
    setCustError('');
    setShowNewCustomerForm(false);
    notify(`Pelanggan "${created.nama}" berhasil ditambahkan.`);
  }

  function toggleService(id) {
    setStep2Error('');
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function goToStep2() {
    if (!validateStep1()) return;
    setStep(2);
  }

  function goToStep3() {
    if (!validateStep2()) return;
    setStep(3);
  }

  function goToStep4() {
    if (!validateStep3()) return;
    setStep(4);
  }

  function fillSamplePhoto(angle) {
    setStep3Notice('');
    const url = createShoePhotoDataUrl({
      merek: merek.trim() || 'Sepatu Pelanggan',
      tahap: 'intake',
      sudut: angle,
    });
    setPhotos((prev) => ({
      ...prev,
      [angle]: { status: 'filled', url },
    }));
  }

  function simulateFailedPhoto(angle) {
    setPhotos((prev) => ({
      ...prev,
      [angle]: { status: 'failed', url: '' },
    }));
    notify(`Simulasi gagal unggah foto sudut ${angle}.`);
  }

  function handleFileUpload(angle, event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setStep3Notice('');
      setPhotos((prev) => ({
        ...prev,
        [angle]: { status: 'filled', url: String(reader.result || '') },
      }));
    };
    reader.onerror = () => simulateFailedPhoto(angle);
    reader.readAsDataURL(file);
  }

  function fillAllSamplePhotos() {
    setStep3Notice('');
    const next = {};
    ANGLES.forEach((angle) => {
      next[angle] = {
        status: 'filled',
        url: createShoePhotoDataUrl({
          merek: merek.trim() || 'Sepatu Pelanggan',
          tahap: 'intake',
          sudut: angle,
        }),
      };
    });
    setPhotos(next);
  }

  function handleSaveOrder(e) {
    e.preventDefault();
    const dp = Number(dpInput);
    if (!dpInput || Number.isNaN(dp) || dp <= 0 || dp > totalTagihan) {
      const msg = 'DP harus lebih dari 0 dan tidak melebihi total';
      setDpError(msg);
      notify(msg);
      return;
    }

    setDpError('');
    const estimasiLabel = formatIsoToIndoDate(estimasiSelesaiISO);
    const isFullPaid = dp >= totalTagihan;
    const slaStatusLabel = etaPrediction.slaProtection.deadlineGuardTriggered
      ? 'Deadline Guard · Shift Berikutnya'
      : isFullPaid
        ? 'Lunas 100% · SLA Terkunci (EDF)'
        : 'SLA Terkunci (EDF)';

    onCreateOrder({
      pelanggan: selectedCustomer,
      merek: merek.trim(),
      catatan_kondisi: catatanKondisi.trim() || 'Kondisi standar saat diterima.',
      estimasi_selesai: estimasiLabel,
      estimasi_jam: estimasiJamWIB,
      klaster_layanan: etaPrediction.clusters.service.label,
      sla_terkunci: true,
      sla_status_label: slaStatusLabel,
      layanan: selectedServices.map((s) => ({ id: s.id, nama: s.name, harga: s.price })),
      total_tagihan: totalTagihan,
      dp,
      photos: ANGLES.map((sudut) => ({ sudut, url: photos[sudut].url })),
    });
  }

  return (
    <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="page-header-block">
        <div>
          <h2 className="page-heading">Pesanan Baru</h2>
          <p className="page-subheading">
            Lengkapi 4 langkah penerimaan sepatu sebelum mencatat pesanan
          </p>
        </div>

        {onCancel && (
          <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
            Kembali ke Daftar
          </button>
        )}
      </div>

      <div className="stepper-bar">
        {STEPS.map((item) => {
          const isActive = step === item.num;
          const isDone = step > item.num;
          return (
            <button
              key={item.num}
              type="button"
              onClick={() => handleStepClick(item.num)}
              className={`step-item ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
              style={{ cursor: 'pointer', textAlign: 'left' }}
            >
              <span className="step-num">{isDone ? <CheckIcon size={14} /> : item.num}</span>
              <span>{item.title}</span>
            </button>
          );
        })}
      </div>

      {/* LANGKAH 1: PELANGGAN */}
      {step === 1 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="toolbar-row" style={{ justifyContent: 'space-between' }}>
            <div className="input-with-icon" style={{ flex: 1, minWidth: '240px', maxWidth: '420px' }}>
              <span className="input-icon-left">
                <SearchIcon />
              </span>
              <input
                type="search"
                className="input has-left-icon"
                placeholder="Cari pelanggan berdasarkan nama atau WhatsApp..."
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
              />
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setCustError('');
                setShowNewCustomerForm((prev) => !prev);
              }}
            >
              {showNewCustomerForm ? 'Tutup Form Pelanggan' : '+ Tambah Pelanggan Baru'}
            </button>
          </div>

          {showNewCustomerForm && (
            <form
              onSubmit={handleSaveNewCustomer}
              className="card-subtle"
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <h3 style={{ fontSize: '15px' }}>Tambah Pelanggan Baru</h3>
              <div className="two-col-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="cust-name">Nama Pelanggan</label>
                  <input
                    id="cust-name"
                    className="input"
                    placeholder="Contoh: Tania Permata"
                    value={newCustName}
                    onChange={(e) => setNewCustName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="cust-wa">Nomor WhatsApp</label>
                  <input
                    id="cust-wa"
                    className={`input ${custError ? 'has-error' : ''}`}
                    placeholder="Contoh: 0812-9988-7766"
                    value={newCustWa}
                    onChange={(e) => setNewCustWa(e.target.value)}
                  />
                </div>
              </div>
              {custError && <span className="error-text">{custError}</span>}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary btn-sm">
                  Simpan Pelanggan
                </button>
              </div>
            </form>
          )}

          <div
            className="card-subtle"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap', padding: '12px 16px' }}
          >
            <span style={{ fontSize: '13.5px', color: 'var(--color-text-muted)' }}>
              Pelanggan terpilih: <strong style={{ color: 'var(--color-text)' }}>{selectedCustomer?.nama ?? '-'}</strong>
            </span>
            <button type="button" className="btn btn-primary btn-sm" onClick={goToStep2}>
              Lanjut ke Sepatu &amp; Layanan →
            </button>
          </div>

          <div className="service-select-grid">
            {filteredCustomers.map((c) => {
              const selected = c.id === selectedCustomerId;
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`service-select-card ${selected ? 'is-selected' : ''}`}
                  onClick={() => {
                    setCustError('');
                    setSelectedCustomerId(c.id);
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--color-text-brand)' }}>{c.nama}</div>
                    <div style={{ fontSize: '12.5px', color: 'var(--color-text-muted)' }}>
                      WhatsApp: {c.whatsapp}
                    </div>
                  </div>
                  <span className={`badge ${selected ? 'badge-selesai' : 'badge-bone'}`}>
                    {selected ? 'Dipilih' : c.id}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="action-footer-bar">
            <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
              Pelanggan terpilih: <strong>{selectedCustomer?.nama ?? '-'}</strong>
            </span>
            <button type="button" className="btn btn-primary" onClick={goToStep2}>
              Lanjut ke Sepatu &amp; Layanan
            </button>
          </div>
        </div>
      )}

      {/* LANGKAH 2: SEPATU & LAYANAN */}
      {step === 2 && (
        <div className="two-col-weighted">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="two-col-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="shoe-brand">Merek Sepatu *</label>
                <input
                  id="shoe-brand"
                  className={`input ${step2Error && !merek.trim() ? 'has-error' : ''}`}
                  placeholder="Contoh: Nike Dunk Low Panda"
                  value={merek}
                  onChange={(e) => {
                    setStep2Error('');
                    setMerek(e.target.value);
                  }}
                />
              </div>
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <label className="form-label" htmlFor="shoe-est" style={{ marginBottom: 0 }}>
                    Estimasi Selesai {!isEstimasiManual && etaPrediction.hasServices ? '(Otomatis)' : ''}
                  </label>
                  {isEstimasiManual && etaPrediction.hasServices && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      style={{ padding: '2px 8px', fontSize: '11.5px', height: 'auto' }}
                      onClick={() => {
                        setIsEstimasiManual(false);
                        setEstimasiSelesaiISO(etaPrediction.predictedDateISO);
                        setEstimasiJamWIB(etaPrediction.predictedTimeLabel);
                      }}
                    >
                      Gunakan Prediksi
                    </button>
                  )}
                </div>
                <input
                  id="shoe-est"
                  type="date"
                  min={TODAY_ISO}
                  className="input"
                  value={estimasiSelesaiISO}
                  onChange={(e) => {
                    setStep2Error('');
                    setIsEstimasiManual(true);
                    setEstimasiSelesaiISO(e.target.value);
                  }}
                />
                {etaPrediction.hasServices && (
                  <span style={{ fontSize: '11.5px', color: 'var(--color-text-muted)' }}>
                    Target selesai: <strong>{estimasiJamWIB}</strong> (operasional 09:00–21:00 WIB)
                  </span>
                )}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="shoe-notes">Catatan Kondisi Sepatu</label>
              <input
                id="shoe-notes"
                className="input"
                placeholder="Contoh: Midsole menguning, noda di upper"
                value={catatanKondisi}
                onChange={(e) => setCatatanKondisi(e.target.value)}
              />
            </div>

            <div className="form-group">
              <span className="form-label">Pilih Layanan * (dapat lebih dari satu)</span>
              <div className="service-select-grid">
                {services.map((srv) => {
                  const active = selectedServiceIds.includes(srv.id);
                  return (
                    <button
                      key={srv.id}
                      type="button"
                      className={`service-select-card ${active ? 'is-selected' : ''}`}
                      onClick={() => toggleService(srv.id)}
                    >
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--color-text-brand)' }}>{srv.name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                          Estimasi {srv.durationDays} hari
                        </div>
                      </div>
                      <strong style={{ color: 'var(--color-text-brand)' }}>
                        {formatRupiah(srv.price)}
                      </strong>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="card-subtle" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '16px' }}>Total Otomatis</h3>
            {selectedServices.length === 0 ? (
              <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                Belum ada layanan dipilih.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13.5px' }}>
                {selectedServices.map((s) => (
                  <div key={s.id} className="receipt-row">
                    <span>{s.name}</span>
                    <strong>{formatRupiah(s.price)}</strong>
                  </div>
                ))}
              </div>
            )}
            <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: '2px 0' }} />
            <div className="receipt-row" style={{ fontSize: '16px' }}>
              <strong>Total Tagihan</strong>
              <strong style={{ color: 'var(--color-text-brand)' }}>
                {formatRupiah(totalTagihan)}
              </strong>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: '2px 0' }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '13px', fontWeight: 700 }}>
                  Prediksi Klaster &amp; Waktu Selesai
                </span>
                {etaPrediction.hasServices && (
                  <span className="badge badge-info" style={{ fontSize: '11px' }}>
                    {etaPrediction.predictedHours} jam kerja
                  </span>
                )}
              </div>

              {!etaPrediction.hasServices ? (
                <p style={{ fontSize: '12.5px', color: 'var(--color-text-muted)', margin: 0 }}>
                  Pilih minimal 1 layanan untuk mengelompokkan klaster layanan, cek kesibukan teknisi, dan menghitung tanggal + jam selesai.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12.5px', color: 'var(--color-text-muted)' }}>
                  <div className="receipt-row" style={{ alignItems: 'center' }}>
                    <span>Klaster Layanan</span>
                    <span className={`badge ${etaPrediction.clusters.service.badgeClass}`} style={{ fontSize: '11px' }}>
                      {etaPrediction.clusters.service.label}
                    </span>
                  </div>
                  <div className="receipt-row">
                    <span>Estimasi Selesai</span>
                    <strong style={{ color: 'var(--color-text-brand)', textAlign: 'right' }}>
                      {etaPrediction.predictedFullLabel}
                    </strong>
                  </div>
                  <div className="receipt-row">
                    <span>Beban Teknisi ({etaPrediction.clusters.technician.ordersPerTech} order/teknisi)</span>
                    <span>{etaPrediction.clusters.technician.label}</span>
                  </div>
                  <div className="receipt-row">
                    <span>Pola Tanggal</span>
                    <span>{etaPrediction.clusters.day.label}</span>
                  </div>
                  <div className="receipt-row">
                    <span>Rincian Jam (Layanan / Antrean)</span>
                    <span>
                      {etaPrediction.breakdown.serviceHours}j / {etaPrediction.breakdown.baseHours + etaPrediction.breakdown.queueHours}j
                      {etaPrediction.breakdown.hasHeavyCondition ? ` (+${etaPrediction.breakdown.conditionHours}j kondisi)` : ''}
                      {etaPrediction.breakdown.peakHours > 0 ? ` (+${etaPrediction.breakdown.peakHours}j puncak)` : ''}
                    </span>
                  </div>

                  <div
                    style={{
                      marginTop: '4px',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: `1px solid ${etaPrediction.slaProtection.deadlineGuardTriggered ? 'var(--color-warning, #d97706)' : 'var(--color-border)'}`,
                      background: 'var(--color-bg-card)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '3px',
                    }}
                  >
                    <strong style={{ fontSize: '11.5px', color: 'var(--color-text-brand)' }}>
                      {etaPrediction.slaProtection.badgeLabel}
                    </strong>
                    <span style={{ fontSize: '11.5px', lineHeight: 1.4 }}>
                      {etaPrediction.slaProtection.explanation}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {step2Error && (
              <div className="login-error" role="alert">
                {step2Error}
              </div>
            )}

            <div className="modal-actions" style={{ marginTop: '8px' }}>
              <button type="button" className="btn btn-outline" onClick={() => setStep(1)}>
                Kembali
              </button>
              <button type="button" className="btn btn-primary" onClick={goToStep3}>
                Lanjut ke Foto 4 Sudut
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LANGKAH 3: FOTO 4 SUDUT */}
      {step === 3 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="toolbar-row" style={{ justifyContent: 'space-between' }}>
            <p className="page-subheading">
              Keempat sudut foto wajib terisi sebelum dapat melanjutkan ke ringkasan dan DP.
            </p>
            <button type="button" className="btn btn-secondary btn-sm" onClick={fillAllSamplePhotos}>
              <CameraIcon size={15} />
              Isi 4 Foto Contoh Cepat
            </button>
          </div>

          {step3Notice && (
            <div className="login-error" role="alert">
              {step3Notice}
            </div>
          )}

          <div className="photo-slots-grid">
            {ANGLES.map((angle) => {
              const slot = photos[angle];
              return (
                <div
                  key={angle}
                  className={`photo-slot-card ${slot.status === 'filled' ? 'is-filled' : slot.status === 'failed' ? 'is-failed' : ''}`}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>Sudut {angle}</strong>
                    <span
                      className={`badge ${slot.status === 'filled' ? 'badge-selesai' : slot.status === 'failed' ? 'badge-danger' : 'badge-bone'}`}
                    >
                      {slot.status === 'filled' ? 'Terisi' : slot.status === 'failed' ? 'Gagal' : 'Kosong'}
                    </span>
                  </div>

                  {slot.status === 'filled' && slot.url ? (
                    <div className="comparison-frame" style={{ aspectRatio: '16 / 9' }}>
                      <img src={slot.url} alt={`Foto ${angle}`} />
                    </div>
                  ) : slot.status === 'failed' ? (
                    <div style={{ fontSize: '12.5px', color: 'var(--color-danger-text)', padding: '14px 0' }}>
                      Unggah foto sudut {angle.toLowerCase()} gagal. Silakan coba ulang.
                    </div>
                  ) : (
                    <div style={{ fontSize: '12.5px', color: 'var(--color-text-muted)', padding: '14px 0' }}>
                      Belum ada foto sudut {angle.toLowerCase()}.
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => fillSamplePhoto(angle)}
                    >
                      <CameraIcon size={14} />
                      Ambil Foto
                    </button>
                    <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                      <UploadIcon size={14} />
                      Pilih File
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={(e) => handleFileUpload(angle, e)}
                      />
                    </label>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => simulateFailedPhoto(angle)}
                    >
                      Simulasi Gagal
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="action-footer-bar">
            <button type="button" className="btn btn-outline" onClick={() => setStep(2)}>
              Kembali
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={!allFourPhotosFilled}
              onClick={goToStep4}
            >
              Lanjut ke Ringkasan &amp; DP
            </button>
          </div>
        </div>
      )}

      {/* LANGKAH 4: RINGKASAN & DP */}
      {step === 4 && (
        <form onSubmit={handleSaveOrder} className="two-col-weighted" noValidate>
          <div className="card-subtle" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '16px' }}>Ringkasan Pesanan</h3>
            <div className="detail-kv-list">
              <div className="detail-kv-row">
                <span className="detail-kv-label">Pelanggan</span>
                <span className="detail-kv-value">: {selectedCustomer?.nama} ({selectedCustomer?.whatsapp})</span>
              </div>
              <div className="detail-kv-row">
                <span className="detail-kv-label">Sepatu</span>
                <span className="detail-kv-value">: {merek}</span>
              </div>
              <div className="detail-kv-row">
                <span className="detail-kv-label">Kondisi</span>
                <span className="detail-kv-value">: {catatanKondisi || '-'}</span>
              </div>
              <div className="detail-kv-row">
                <span className="detail-kv-label">Klaster Layanan</span>
                <span className="detail-kv-value">: {etaPrediction.clusters.service.label}</span>
              </div>
              <div className="detail-kv-row">
                <span className="detail-kv-label">Estimasi Selesai</span>
                <span className="detail-kv-value">
                  : {formatIsoToIndoDate(estimasiSelesaiISO)}, {estimasiJamWIB}
                  {etaPrediction.hasServices && !isEstimasiManual
                    ? ` (${etaPrediction.predictedHours} jam kerja)`
                    : ''}
                </span>
              </div>
              <div className="detail-kv-row">
                <span className="detail-kv-label">Proteksi Jadwal</span>
                <span className="detail-kv-value">
                  : {Number(dpInput) >= totalTagihan && totalTagihan > 0
                    ? 'Lunas 100% · SLA Terkunci (EDF)'
                    : etaPrediction.slaProtection.badgeLabel}
                </span>
              </div>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: 0 }} />
            {selectedServices.map((s) => (
              <div key={s.id} className="receipt-row" style={{ fontSize: '13.5px' }}>
                <span>{s.name}</span>
                <strong>{formatRupiah(s.price)}</strong>
              </div>
            ))}
            <div className="receipt-row" style={{ fontSize: '16px', paddingTop: '6px', borderTop: '1px solid var(--color-border)' }}>
              <strong>Total Tagihan</strong>
              <strong style={{ color: 'var(--color-text-brand)' }}>{formatRupiah(totalTagihan)}</strong>
            </div>
          </div>

          <div className="card-subtle" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <h3 style={{ fontSize: '16px' }}>Pembayaran DP</h3>
            <div className="form-group">
              <label className="form-label" htmlFor="dp-input">Nominal DP (Rp) *</label>
              <input
                id="dp-input"
                type="number"
                className={`input ${dpError ? 'has-error' : ''}`}
                placeholder={`1 - ${totalTagihan}`}
                value={dpInput}
                onChange={(e) => {
                  setDpError('');
                  setDpInput(e.target.value);
                }}
              />
              {dpError && <span className="error-text">{dpError}</span>}
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setDpError('');
                  setDpInput(String(Math.round(totalTagihan / 2)));
                }}
              >
                DP 50%
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setDpError('');
                  setDpInput(String(totalTagihan));
                }}
              >
                Bayar Penuh
              </button>
            </div>

            <div className="modal-actions" style={{ marginTop: 'auto' }}>
              <button type="button" className="btn btn-outline" onClick={() => setStep(3)}>
                Kembali
              </button>
              <button type="submit" className="btn btn-primary">
                Simpan Pesanan
              </button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
}
