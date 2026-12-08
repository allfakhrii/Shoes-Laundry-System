import { useMemo, useState } from 'react';
import { BarcodeSvg } from '../components/BarcodeSvg';
import {
  AlertTriangleIcon,
  BarcodeIcon,
  CheckIcon,
  CloseIcon,
  InboxIcon,
  PackageCheckIcon,
  SearchIcon,
  WalletIcon,
} from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';
import { formatRupiah } from '../data/mockData';

export function HandoverPaymentPage({
  orders,
  selectedOrderId,
  onSelectOrder,
  onRecordPayment,
  onConfirmHandover,
  onOpenOrderDetail,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [paymentInput, setPaymentInput] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [completedHandover, setCompletedHandover] = useState(null);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (item) =>
        item.id_pesanan.toLowerCase().includes(q) ||
        item.pelanggan.nama.toLowerCase().includes(q) ||
        item.sepatu.merek.toLowerCase().includes(q)
    );
  }, [orders, searchQuery]);

  const activeOrder = useMemo(() => {
    return (
      orders.find((item) => item.id_pesanan === selectedOrderId) ??
      filteredOrders[0] ??
      null
    );
  }, [orders, selectedOrderId, filteredOrders]);

  const totalDibayar = useMemo(
    () => (activeOrder?.pembayaran ?? []).reduce((sum, pay) => sum + pay.jumlah, 0),
    [activeOrder]
  );

  const sisaTagihan = activeOrder
    ? Math.max(0, activeOrder.total_tagihan - totalDibayar)
    : 0;

  const qcApproved = activeOrder?.qc?.hasil === 'disetujui';
  const isPaidOff = Boolean(activeOrder) && sisaTagihan === 0;
  const alreadyHandedOver = activeOrder?.status === 'diserahkan';
  const canHandover = Boolean(activeOrder) && qcApproved && isPaidOff && !alreadyHandedOver;

  function handleSelectOrder(orderId) {
    onSelectOrder(orderId);
    setPaymentInput('');
    setPaymentError('');
    setCompletedHandover(null);
  }

  function handlePaymentSubmit(event) {
    event.preventDefault();
    if (!activeOrder) return;

    const amount = Number(paymentInput);
    if (paymentInput === '' || Number.isNaN(amount) || amount <= 0) {
      setPaymentError('Jumlah pembayaran harus lebih dari 0.');
      return;
    }

    if (amount > sisaTagihan) {
      setPaymentError(
        `Total pembayaran tidak boleh melebihi total tagihan (maksimal ${formatRupiah(sisaTagihan)}).`
      );
      return;
    }

    setPaymentError('');
    onRecordPayment(activeOrder.id_pesanan, amount);
    setPaymentInput('');
  }

  function handleConfirmHandover() {
    if (!activeOrder || !canHandover) return;
    const handoverTime = onConfirmHandover(activeOrder.id_pesanan);
    setConfirmModalOpen(false);
    setCompletedHandover({
      id_pesanan: activeOrder.id_pesanan,
      pelanggan: activeOrder.pelanggan.nama,
      whatsapp: activeOrder.pelanggan.whatsapp,
      merek: activeOrder.sepatu.merek,
      layanan: activeOrder.layanan.map((s) => s.nama).join(', '),
      total_tagihan: activeOrder.total_tagihan,
      waktu_serah_terima: handoverTime,
    });
  }

  // Layar Berhasil Serah Terima (Kondisi Wajib Layar #17)
  if (completedHandover) {
    return (
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="banner-bone" style={{ backgroundColor: 'var(--color-success-surface)', borderColor: 'var(--color-success-border)' }}>
          <div className="banner-icon-navy" style={{ backgroundColor: 'var(--color-success-text)' }}>
            <CheckIcon size={20} />
          </div>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--color-success-text)' }}>
              Serah Terima Berhasil!
            </h2>
            <p style={{ fontSize: '13.5px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
              Pesanan telah lunas, lolos QC, dan resmi diserahkan kepada pelanggan.
            </p>
          </div>
        </div>

        <div className="card-subtle" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <strong style={{ fontSize: '16px', color: 'var(--color-royal-blue)' }}>
              {completedHandover.id_pesanan}
            </strong>
            <StatusBadge status="diserahkan" />
          </div>

          <div className="detail-kv-list">
            <div className="detail-kv-row">
              <span className="detail-kv-label">Pelanggan</span>
              <strong className="detail-kv-value">
                {completedHandover.pelanggan} ({completedHandover.whatsapp})
              </strong>
            </div>
            <div className="detail-kv-row">
              <span className="detail-kv-label">Sepatu</span>
              <span className="detail-kv-value">{completedHandover.merek}</span>
            </div>
            <div className="detail-kv-row">
              <span className="detail-kv-label">Layanan</span>
              <span className="detail-kv-value">{completedHandover.layanan}</span>
            </div>
            <div className="detail-kv-row">
              <span className="detail-kv-label">Total Dibayar</span>
              <strong className="detail-kv-value" style={{ color: 'var(--color-success-text)' }}>
                {formatRupiah(completedHandover.total_tagihan)} (Lunas)
              </strong>
            </div>
            <div className="detail-kv-row">
              <span className="detail-kv-label">Waktu Serah Terima</span>
              <span className="detail-kv-value">{completedHandover.waktu_serah_terima}</span>
            </div>
          </div>
        </div>

        <div className="action-footer-bar">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onOpenOrderDetail(completedHandover.id_pesanan)}
          >
            Lihat Detail Pesanan
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setCompletedHandover(null)}
          >
            Proses Serah Terima Lainnya
          </button>
        </div>
      </section>
    );
  }

  return (
    <>
      {/* Pencarian & Scan Barcode */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="page-header-block">
          <div>
            <h2 className="page-heading">Serah Terima dan Pelunasan</h2>
            <p className="page-subheading">
              Cari pesanan atau scan barcode tag untuk mencatat pelunasan dan verifikasi syarat serah terima
            </p>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setScanModalOpen(true)}
          >
            <BarcodeIcon />
            Scan Barcode Tag
          </button>
        </div>

        <div className="toolbar-row">
          <div className="input-with-icon" style={{ flex: 1, minWidth: '250px' }}>
            <span className="input-icon-left">
              <SearchIcon />
            </span>
            <input
              type="search"
              className="input has-left-icon"
              placeholder="Cari ID Pesanan (barcode), nama pelanggan, atau merek sepatu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          {searchQuery && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setSearchQuery('')}
            >
              Reset
            </button>
          )}
        </div>

        <div className="chip-list">
          {filteredOrders.map((item) => {
            const active = activeOrder?.id_pesanan === item.id_pesanan;
            const paid = item.pembayaran.reduce((s, p) => s + p.jumlah, 0);
            const unpaid = Math.max(0, item.total_tagihan - paid);
            const ready = item.qc?.hasil === 'disetujui' && item.status !== 'diserahkan';
            return (
              <button
                key={item.id_pesanan}
                type="button"
                className={`chip-btn ${active ? 'is-active' : ''}`}
                onClick={() => handleSelectOrder(item.id_pesanan)}
              >
                <span>{item.id_pesanan}</span>
                <span style={{ opacity: active ? 0.88 : 0.65, fontWeight: 500 }}>
                  · {item.pelanggan.nama}
                </span>
                {ready && unpaid === 0 && (
                  <span
                    className="badge badge-selesai"
                    style={{ fontSize: '10.5px', padding: '1px 7px' }}
                  >
                    Siap
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {!activeOrder ? (
        <section className="card">
          <div className="empty-state">
            <div className="empty-icon">
              <InboxIcon />
            </div>
            <h3>Pesanan tidak ditemukan</h3>
            <p className="page-subheading">
              Coba masukkan ID pesanan yang sesuai atau gunakan tombol Scan Barcode Tag.
            </p>
          </div>
        </section>
      ) : (
        <div className="two-col-weighted">
          {/* Kolom Kiri: Ringkasan Pesanan + Checklist Syarat */}
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div className="section-card-header" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h3 className="section-card-title">{activeOrder.id_pesanan}</h3>
                <StatusBadge status={activeOrder.status} />
              </div>

              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => onOpenOrderDetail(activeOrder.id_pesanan)}
              >
                Lihat Detail Pesanan
              </button>
            </div>

            <div className="detail-kv-list">
              <div className="detail-kv-row">
                <span className="detail-kv-label">Pelanggan</span>
                <strong className="detail-kv-value">
                  {activeOrder.pelanggan.nama} ({activeOrder.pelanggan.whatsapp})
                </strong>
              </div>
              <div className="detail-kv-row">
                <span className="detail-kv-label">Sepatu</span>
                <strong className="detail-kv-value">{activeOrder.sepatu.merek}</strong>
              </div>
              <div className="detail-kv-row">
                <span className="detail-kv-label">Layanan</span>
                <span className="detail-kv-value">
                  {activeOrder.layanan.map((s) => s.nama).join(', ')}
                </span>
              </div>
              <div className="detail-kv-row">
                <span className="detail-kv-label">Estimasi Selesai</span>
                <span className="detail-kv-value">{activeOrder.estimasi_selesai}</span>
              </div>
            </div>

            {/* Checklist 2 Syarat Wajib Serah Terima */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span className="form-label">Checklist Syarat Serah Terima</span>
              <div className="checklist-grid">
                <div className={`checklist-card ${qcApproved ? 'is-passed' : 'is-pending'}`}>
                  <div className="checklist-icon">
                    {qcApproved ? <CheckIcon size={17} /> : <AlertTriangleIcon size={17} />}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <strong style={{ fontSize: '13.5px', color: 'var(--color-royal-blue)' }}>
                      1. Pemeriksaan QC Disetujui
                    </strong>
                    <span style={{ fontSize: '12.5px', color: 'var(--color-text-muted)' }}>
                      {qcApproved
                        ? `Disetujui oleh ${activeOrder.qc.pemeriksa} (${activeOrder.qc.waktu})`
                        : activeOrder.qc?.hasil === 'revisi'
                          ? 'Masih dalam status revisi QC, belum disetujui.'
                          : 'Pesanan belum melewati persetujuan QC.'}
                    </span>
                  </div>
                </div>

                <div className={`checklist-card ${isPaidOff ? 'is-passed' : 'is-pending'}`}>
                  <div className="checklist-icon">
                    {isPaidOff ? <CheckIcon size={17} /> : <WalletIcon size={17} />}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <strong style={{ fontSize: '13.5px', color: 'var(--color-royal-blue)' }}>
                      2. Tagihan Lunas
                    </strong>
                    <span style={{ fontSize: '12.5px', color: 'var(--color-text-muted)' }}>
                      {isPaidOff
                        ? `Seluruh tagihan ${formatRupiah(activeOrder.total_tagihan)} telah lunas.`
                        : `Masih terdapat sisa tagihan ${formatRupiah(sisaTagihan)}.`}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Aksi Serah Terima */}
            <div className="action-footer-bar">
              <div style={{ fontSize: '12.5px', color: 'var(--color-text-muted)' }}>
                {alreadyHandedOver
                  ? 'Pesanan ini sudah diserahkan ke pelanggan.'
                  : canHandover
                    ? 'Kedua syarat terpenuhi. Sepatu siap diserahkan.'
                    : 'Tombol Serah Terima aktif setelah QC disetujui dan tagihan lunas.'}
              </div>

              <button
                type="button"
                className="btn btn-primary"
                disabled={!canHandover}
                onClick={() => setConfirmModalOpen(true)}
              >
                <PackageCheckIcon size={17} />
                {alreadyHandedOver ? 'Sudah Diserahkan' : 'Serah Terima'}
              </button>
            </div>
          </section>

          {/* Kolom Kanan: Rincian Tagihan & Input Pelunasan (F-19) */}
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <h3 className="section-card-title">Pelunasan Pembayaran</h3>

            <div
              style={{
                backgroundColor: 'var(--color-powder-blue-soft)',
                borderRadius: 'var(--radius-md)',
                padding: '15px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                fontSize: '13.5px',
              }}
            >
              <div className="receipt-row">
                <span>Total Tagihan</span>
                <strong>{formatRupiah(activeOrder.total_tagihan)}</strong>
              </div>
              <div className="receipt-row">
                <span>Total Dibayar (DP / Pelunasan)</span>
                <strong style={{ color: 'var(--color-success-text)' }}>
                  {formatRupiah(totalDibayar)}
                </strong>
              </div>
              <hr style={{ border: 'none', borderTop: '1px solid rgba(22, 38, 96, 0.14)', margin: '2px 0' }} />
              <div className="receipt-row">
                <strong>Sisa Tagihan</strong>
                <strong
                  style={{
                    fontSize: '18px',
                    color: sisaTagihan > 0 ? 'var(--color-danger-text)' : 'var(--color-success-text)',
                  }}
                >
                  {formatRupiah(sisaTagihan)}
                </strong>
              </div>
            </div>

            {sisaTagihan > 0 && !alreadyHandedOver ? (
              <form
                onSubmit={handlePaymentSubmit}
                style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
              >
                <div className="form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <label className="form-label" htmlFor="pelunasan-amount">
                      Nominal Pelunasan (Rp)
                    </label>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ padding: '3px 10px', fontSize: '11.5px' }}
                      onClick={() => {
                        setPaymentInput(String(sisaTagihan));
                        setPaymentError('');
                      }}
                    >
                      Isi Pas ({formatRupiah(sisaTagihan)})
                    </button>
                  </div>
                  <input
                    id="pelunasan-amount"
                    type="number"
                    className={`input ${paymentError ? 'has-error' : ''}`}
                    placeholder={`Maksimal ${sisaTagihan}`}
                    value={paymentInput}
                    onChange={(e) => {
                      setPaymentInput(e.target.value);
                      if (paymentError) setPaymentError('');
                    }}
                  />
                  {paymentError && <span className="error-text">{paymentError}</span>}
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                  Catat Pelunasan
                </button>
              </form>
            ) : (
              <div
                style={{
                  backgroundColor: 'var(--color-success-bg)',
                  color: 'var(--color-success-text)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '12px 14px',
                  fontSize: '13px',
                  fontWeight: 600,
                }}
              >
                Pembayaran sudah lunas. Tidak ada sisa tagihan.
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="form-label">Riwayat Pembayaran Pesanan</span>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Waktu</th>
                      <th>Jenis</th>
                      <th style={{ textAlign: 'right' }}>Jumlah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeOrder.pembayaran.map((pay) => (
                      <tr key={pay.id}>
                        <td style={{ fontSize: '12px', whiteSpace: 'nowrap' }}>{pay.waktu}</td>
                        <td>
                          <span
                            className={`badge ${
                              pay.jenis === 'pelunasan' ? 'badge-selesai' : 'badge-antrean'
                            }`}
                          >
                            {pay.jenis === 'dp' ? 'DP' : 'Pelunasan'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }}>
                          {formatRupiah(pay.jumlah)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Modal Simulasi Scan Barcode Tag */}
      {scanModalOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setScanModalOpen(false)}
        >
          <div
            className="modal-card modal-card-wide"
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ fontSize: '18px' }}>Scan Barcode Tag Pesanan</h3>
                <p style={{ fontSize: '12.5px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                  Pilih barcode tag (berisi <code>id_pesanan</code>) untuk mensimulasikan pemindaian
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                aria-label="Tutup"
                onClick={() => setScanModalOpen(false)}
              >
                <CloseIcon size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '360px', overflowY: 'auto' }}>
              {orders.map((item) => (
                <button
                  key={item.id_pesanan}
                  type="button"
                  onClick={() => {
                    handleSelectOrder(item.id_pesanan);
                    setScanModalOpen(false);
                  }}
                  style={{
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-md)',
                    padding: '12px 14px',
                    backgroundColor: 'var(--color-surface)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '14px',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <strong style={{ color: 'var(--color-royal-blue)', fontSize: '14px' }}>
                      {item.id_pesanan}
                    </strong>
                    <span style={{ fontSize: '12.5px', color: 'var(--color-text)' }}>
                      {item.pelanggan.nama} · {item.sepatu.merek}
                    </span>
                    <div>
                      <StatusBadge status={item.status} />
                    </div>
                  </div>
                  <div style={{ transform: 'scale(0.68)', transformOrigin: 'right center' }}>
                    <BarcodeSvg value={item.id_pesanan} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Serah Terima */}
      {confirmModalOpen && activeOrder && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="logout-modal-body">
              <div className="logout-alert-circle">
                <PackageCheckIcon size={22} />
              </div>
              <h3 style={{ fontSize: '18px' }}>Konfirmasi Serah Terima</h3>
              <p style={{ fontSize: '13.5px', color: 'var(--color-text-muted)' }}>
                Pastikan sepatu <strong>{activeOrder.sepatu.merek}</strong> milik{' '}
                <strong>{activeOrder.pelanggan.nama}</strong> ({activeOrder.id_pesanan}) telah
                diperiksa bersama pelanggan. Status pesanan akan diubah menjadi{' '}
                <code>diserahkan</code>.
              </p>
            </div>
            <div className="modal-actions is-centered">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setConfirmModalOpen(false)}
              >
                Batal
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleConfirmHandover}
              >
                Ya, Serahkan
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
