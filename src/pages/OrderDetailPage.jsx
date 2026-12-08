import { useMemo, useState } from 'react';
import {
  CameraIcon,
  CloseIcon,
  PhoneIcon,
  ZoomInIcon,
} from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';
import { formatRupiah } from '../data/mockData';

const MEDIA_STAGES = [
  { id: 'intake', label: 'Intake (4 Sudut)' },
  { id: 'progres', label: 'Progres' },
  { id: 'hasil_akhir', label: 'Hasil Akhir' },
];

export function OrderDetailPage({ orders, selectedOrderId, onSelectOrder, onGoToHandover }) {
  const [activeMediaStage, setActiveMediaStage] = useState('intake');
  const [simulateNoFinalPhoto, setSimulateNoFinalPhoto] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  const order = useMemo(() => {
    return orders.find((item) => item.id_pesanan === selectedOrderId) ?? orders[0];
  }, [orders, selectedOrderId]);

  const totalDibayar = useMemo(
    () => (order?.pembayaran ?? []).reduce((sum, pay) => sum + pay.jumlah, 0),
    [order]
  );

  const sisaTagihan = Math.max(0, (order?.total_tagihan ?? 0) - totalDibayar);
  const isLunas = sisaTagihan === 0;

  const mediaByStage = useMemo(() => {
    const grouped = { intake: [], progres: [], hasil_akhir: [] };
    if (!order) return grouped;
    for (const item of order.media) {
      if (item.tahap === 'hasil_akhir' && simulateNoFinalPhoto) continue;
      if (grouped[item.tahap]) {
        grouped[item.tahap].push(item);
      }
    }
    return grouped;
  }, [order, simulateNoFinalPhoto]);

  const currentMedia = mediaByStage[activeMediaStage] ?? [];

  if (!order) return null;

  return (
    <>
      {/* Header & Pemilih Pesanan */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="page-header-block">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <h2 className="page-heading">{order.id_pesanan}</h2>
              <StatusBadge status={order.status} />
              {isLunas ? (
                <span className="badge badge-selesai">Lunas</span>
              ) : (
                <span className="badge badge-revisi">Belum Lunas</span>
              )}
            </div>
            <p className="page-subheading">
              Detail data pelanggan, sepatu, timeline status pengerjaan, galeri foto per tahap, dan rincian pembayaran
            </p>
          </div>

          <div className="action-group">
            <button
              type="button"
              className={`btn btn-sm ${simulateNoFinalPhoto ? 'btn-secondary' : 'btn-outline'}`}
              onClick={() => {
                setSimulateNoFinalPhoto((prev) => !prev);
                setActiveMediaStage('hasil_akhir');
              }}
            >
              {simulateNoFinalPhoto
                ? 'Tampilkan Foto Hasil Akhir'
                : 'Simulasikan Belum Ada Foto Akhir'}
            </button>

            {order.status === 'selesai' && onGoToHandover && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onGoToHandover(order.id_pesanan)}
              >
                Proses Serah Terima
              </button>
            )}
          </div>
        </div>

        <div
          style={{
            backgroundColor: 'var(--color-bone-soft)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 14px',
            border: '1px solid rgba(22, 38, 96, 0.06)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
          }}
        >
          <span className="form-label">Pilih Pesanan untuk Ditinjau</span>
          <div className="chip-list">
            {orders.map((item) => {
              const active = item.id_pesanan === order.id_pesanan;
              return (
                <button
                  key={item.id_pesanan}
                  type="button"
                  className={`chip-btn ${active ? 'is-active' : ''}`}
                  onClick={() => {
                    onSelectOrder(item.id_pesanan);
                    setSimulateNoFinalPhoto(false);
                  }}
                >
                  <span>{item.id_pesanan}</span>
                  <span style={{ opacity: active ? 0.85 : 0.65, fontWeight: 500 }}>
                    · {item.pelanggan.nama}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Baris Utama: Data Pelanggan & Sepatu + Rincian Layanan & Pembayaran */}
      <div className="two-col-grid">
        {/* Data Pelanggan & Sepatu */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="section-card-header" style={{ marginBottom: 0 }}>
            <h3 className="section-card-title">Data Pelanggan &amp; Sepatu</h3>
            <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
              Kasir: {order.kasir}
            </span>
          </div>

          <div className="detail-kv-list">
            <div className="detail-kv-row">
              <span className="detail-kv-label">Nama Pelanggan</span>
              <strong className="detail-kv-value">{order.pelanggan.nama}</strong>
            </div>
            <div className="detail-kv-row">
              <span className="detail-kv-label">No. WhatsApp</span>
              <span className="detail-kv-value" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <PhoneIcon size={14} />
                {order.pelanggan.whatsapp}
              </span>
            </div>
            <div className="detail-kv-row">
              <span className="detail-kv-label">Tanggal Masuk</span>
              <span className="detail-kv-value">{order.tanggal_masuk}</span>
            </div>
            <div className="detail-kv-row">
              <span className="detail-kv-label">Estimasi Selesai</span>
              <strong className="detail-kv-value" style={{ color: 'var(--color-royal-blue)' }}>
                {order.estimasi_selesai}
              </strong>
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: 0 }} />

          <div className="detail-kv-list">
            <div className="detail-kv-row">
              <span className="detail-kv-label">Merek Sepatu</span>
              <strong className="detail-kv-value">{order.sepatu.merek}</strong>
            </div>
            <div className="detail-kv-row">
              <span className="detail-kv-label">Catatan Kondisi</span>
              <span className="detail-kv-value">{order.sepatu.catatan_kondisi}</span>
            </div>
          </div>

          {order.qc && (
            <div
              style={{
                backgroundColor:
                  order.qc.hasil === 'disetujui'
                    ? 'var(--color-success-bg)'
                    : 'var(--color-warning-bg)',
                color:
                  order.qc.hasil === 'disetujui'
                    ? 'var(--color-success-text)'
                    : 'var(--color-warning-text)',
                borderRadius: 'var(--radius-sm)',
                padding: '12px 14px',
                fontSize: '13px',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                <strong>
                  Hasil QC: {order.qc.hasil === 'disetujui' ? 'Disetujui' : 'Perlu Revisi'}
                </strong>
                <span style={{ fontSize: '12px', opacity: 0.85 }}>
                  {order.qc.pemeriksa} · {order.qc.waktu}
                </span>
              </div>
              <span>{order.qc.catatan}</span>
            </div>
          )}
        </section>

        {/* Rincian Layanan & Pembayaran */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="section-card-header" style={{ marginBottom: 0 }}>
            <h3 className="section-card-title">Rincian Layanan &amp; Pembayaran</h3>
            <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
              {order.layanan.length} layanan dipilih
            </span>
          </div>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Layanan</th>
                  <th style={{ textAlign: 'right' }}>Harga Saat Transaksi</th>
                </tr>
              </thead>
              <tbody>
                {order.layanan.map((srv) => (
                  <tr key={srv.id}>
                    <td style={{ fontWeight: 600 }}>{srv.nama}</td>
                    <td style={{ textAlign: 'right' }}>{formatRupiah(srv.harga)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              backgroundColor: 'var(--color-powder-blue-soft)',
              borderRadius: 'var(--radius-sm)',
              padding: '14px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '7px',
              fontSize: '13.5px',
            }}
          >
            <div className="receipt-row">
              <span>Total Tagihan</span>
              <strong style={{ color: 'var(--color-royal-blue)' }}>
                {formatRupiah(order.total_tagihan)}
              </strong>
            </div>
            <div className="receipt-row">
              <span>Total Dibayar</span>
              <strong style={{ color: 'var(--color-success-text)' }}>
                {formatRupiah(totalDibayar)}
              </strong>
            </div>
            <hr style={{ border: 'none', borderTop: '1px solid rgba(22, 38, 96, 0.14)', margin: '2px 0' }} />
            <div className="receipt-row">
              <strong>Sisa Tagihan</strong>
              <strong
                style={{
                  color: sisaTagihan > 0 ? 'var(--color-danger-text)' : 'var(--color-success-text)',
                  fontSize: '15px',
                }}
              >
                {formatRupiah(sisaTagihan)}
              </strong>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span className="form-label">Riwayat Pembayaran</span>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Waktu</th>
                    <th>Jenis</th>
                    <th>Kasir</th>
                    <th style={{ textAlign: 'right' }}>Jumlah</th>
                  </tr>
                </thead>
                <tbody>
                  {order.pembayaran.map((pay) => (
                    <tr key={pay.id}>
                      <td style={{ whiteSpace: 'nowrap', fontSize: '12.5px' }}>{pay.waktu}</td>
                      <td>
                        <span className={`badge ${pay.jenis === 'pelunasan' ? 'badge-selesai' : 'badge-antrean'}`}>
                          {pay.jenis === 'dp' ? 'DP' : 'Pelunasan'}
                        </span>
                      </td>
                      <td style={{ fontSize: '13px' }}>{pay.kasir}</td>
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

      {/* Baris Kedua: Timeline Status + Galeri Foto per Tahap */}
      <div className="two-col-weighted">
        {/* Galeri Foto per Tahap */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="section-card-header" style={{ marginBottom: 0 }}>
            <div>
              <h3 className="section-card-title">Galeri Media per Tahap</h3>
              <p style={{ fontSize: '12.5px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                Klik foto untuk memperbesar tampilan
              </p>
            </div>

            <div className="tab-group" role="tablist" aria-label="Tahap Media">
              {MEDIA_STAGES.map((stage) => (
                <button
                  key={stage.id}
                  type="button"
                  role="tab"
                  aria-selected={activeMediaStage === stage.id}
                  className={`tab-btn ${activeMediaStage === stage.id ? 'is-active' : ''}`}
                  onClick={() => setActiveMediaStage(stage.id)}
                >
                  <span>{stage.label}</span>
                  <span style={{ opacity: 0.78, fontSize: '11.5px' }}>
                    ({mediaByStage[stage.id].length})
                  </span>
                </button>
              ))}
            </div>
          </div>

          {currentMedia.length === 0 ? (
            <div className="empty-state" style={{ padding: '36px 20px' }}>
              <div className="empty-icon">
                <CameraIcon size={24} />
              </div>
              <h3>
                {activeMediaStage === 'hasil_akhir'
                  ? 'Belum ada foto hasil akhir'
                  : 'Belum ada dokumentasi pada tahap ini'}
              </h3>
              <p className="page-subheading" style={{ maxWidth: '400px' }}>
                {activeMediaStage === 'hasil_akhir'
                  ? 'Teknisi belum mengunggah foto hasil akhir pengerjaan untuk pesanan ini.'
                  : 'Dokumentasi progres akan muncul setelah teknisi mengunggah foto atau video.'}
              </p>
              {simulateNoFinalPhoto && activeMediaStage === 'hasil_akhir' && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSimulateNoFinalPhoto(false)}
                >
                  Tampilkan Foto Hasil Akhir
                </button>
              )}
            </div>
          ) : (
            <div className="photo-grid">
              {currentMedia.map((media) => (
                <button
                  key={media.id}
                  type="button"
                  className="photo-card"
                  onClick={() => setLightboxPhoto(media)}
                >
                  <div className="photo-thumb-wrap">
                    <img src={media.url} alt={`${order.sepatu.merek} - ${media.sudut}`} />
                    <span className="photo-zoom-hint" aria-hidden="true">
                      <ZoomInIcon size={14} />
                    </span>
                  </div>
                  <div className="photo-meta">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                      <strong style={{ fontSize: '13px', color: 'var(--color-royal-blue)' }}>
                        {media.sudut}
                      </strong>
                      <span className="badge badge-bone" style={{ fontSize: '11px', padding: '2px 8px' }}>
                        {media.jenis}
                      </span>
                    </div>
                    <span style={{ fontSize: '11.5px', color: 'var(--color-text-muted)' }}>
                      {media.waktu}
                    </span>
                    <span style={{ fontSize: '11.5px', color: 'var(--color-text-muted)' }}>
                      {media.pengunggah}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Timeline Status */}
        <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div className="section-card-header" style={{ marginBottom: 0 }}>
            <h3 className="section-card-title">Timeline Status</h3>
            <span className="badge badge-bone">{order.riwayat_status.length} tahap</span>
          </div>

          <div className="timeline">
            {order.riwayat_status.map((step, index) => {
              const isLatest = index === order.riwayat_status.length - 1;
              return (
                <div
                  key={step.id}
                  className={`timeline-item ${isLatest ? 'is-latest' : ''}`}
                >
                  <div className="timeline-marker-col">
                    <span className="timeline-dot" />
                    <span className="timeline-line" />
                  </div>
                  <div className="timeline-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <StatusBadge status={step.status_baru} />
                      <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                        {step.waktu}
                      </span>
                    </div>
                    <div style={{ fontSize: '12.5px', color: 'var(--color-text)' }}>
                      Oleh <strong>{step.pengguna}</strong>{' '}
                      <span style={{ color: 'var(--color-text-muted)' }}>({step.peran})</span>
                    </div>
                    {step.kendala_material && (
                      <div className="timeline-note">
                        <strong>Catatan / Kendala Material:</strong> {step.kendala_material}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Modal Lightbox Zoom Foto */}
      {lightboxPhoto && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="modal-card modal-card-wide"
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
              <div>
                <h3 style={{ fontSize: '17px' }}>
                  {order.sepatu.merek} · {lightboxPhoto.sudut}
                </h3>
                <p style={{ fontSize: '12.5px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                  Tahap {lightboxPhoto.tahap} ({lightboxPhoto.jenis}) · {lightboxPhoto.waktu} · {lightboxPhoto.pengunggah}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup pratinjau"
                className="btn btn-outline btn-sm"
                onClick={() => setLightboxPhoto(null)}
              >
                <CloseIcon size={16} />
              </button>
            </div>
            <img
              src={lightboxPhoto.url}
              alt={lightboxPhoto.sudut}
              style={{
                width: '100%',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
