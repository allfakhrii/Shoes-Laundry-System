import { useState } from 'react';
import { BarcodeSvg } from '../components/BarcodeSvg';
import { BarcodeIcon, CheckIcon, PrinterIcon } from '../components/Icons';
import { SAMPLE_ORDER_SUCCESS, formatRupiah } from '../data/mockData';

export function OrderSuccessPage({
  order = SAMPLE_ORDER_SUCCESS,
  onNewOrder,
  onGoToOrders,
  onNotify,
}) {
  const [previewMode, setPreviewMode] = useState(null);
  const serviceNames = (order.layanan ?? []).map((item) => item.nama).join(', ');
  const totalPaid = order.pembayaran
    ? order.pembayaran.reduce((sum, p) => sum + p.jumlah, 0)
    : order.dp_dibayar ?? 0;
  const remaining = Math.max(0, (order.total_tagihan ?? 0) - totalPaid);
  const estimasiFull = order.estimasi_jam
    ? `${order.estimasi_selesai}, ${order.estimasi_jam}`
    : order.estimasi_selesai;
  const slaLabel =
    order.sla_status_label ||
    (remaining === 0 ? 'Lunas 100% · SLA Terkunci (EDF)' : 'SLA Terkunci (EDF)');
  const klasterLabel = order.klaster_layanan || 'Klaster B · Cuci & Perawatan Reguler';

  return (
    <>
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div className="banner-bone">
          <div className="banner-icon-navy">
            <CheckIcon size={20} />
          </div>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 800 }}>Pesanan berhasil dibuat!</h2>
            <p style={{ fontSize: '13.5px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
              Pesanan Anda telah tercatat dengan ID berikut:
            </p>
          </div>
        </div>

        <div className="order-success-grid">
          <div className="card-subtle" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
            <div className="detail-kv-list">
              <div className="detail-kv-row">
                <span className="detail-kv-label">ID Pesanan</span>
                <strong style={{ color: 'var(--color-text-brand)' }}>: {order.id_pesanan}</strong>
              </div>
              <div className="detail-kv-row">
                <span className="detail-kv-label">Pelanggan</span>
                <span className="detail-kv-value">: {order.pelanggan.nama}</span>
              </div>
              <div className="detail-kv-row">
                <span className="detail-kv-label">Sepatu</span>
                <span className="detail-kv-value">: {order.sepatu.merek}</span>
              </div>
              <div className="detail-kv-row">
                <span className="detail-kv-label">Estimasi Selesai</span>
                <strong style={{ color: 'var(--color-text-brand)' }}>: {estimasiFull}</strong>
              </div>
              <div className="detail-kv-row">
                <span className="detail-kv-label">Klaster Layanan</span>
                <span className="detail-kv-value">: {klasterLabel}</span>
              </div>
              <div className="detail-kv-row">
                <span className="detail-kv-label">Proteksi SLA</span>
                <span className="detail-kv-value">: {slaLabel}</span>
              </div>
              <div className="detail-kv-row">
                <span className="detail-kv-label">Layanan</span>
                <span className="detail-kv-value">: {serviceNames}</span>
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--color-border)', margin: 0 }} />

            <div className="detail-kv-list">
              <div className="detail-kv-row">
                <span className="detail-kv-label">Total</span>
                <strong style={{ color: 'var(--color-text-brand)' }}>: {formatRupiah(order.total_tagihan)}</strong>
              </div>
              <div className="detail-kv-row">
                <span className="detail-kv-label">DP</span>
                <span className="detail-kv-value">: {formatRupiah(totalPaid)}</span>
              </div>
              <div className="detail-kv-row">
                <span className="detail-kv-label">Sisa</span>
                <strong style={{ color: 'var(--color-text-brand)' }}>: {formatRupiah(remaining)}</strong>
              </div>
            </div>
          </div>

          <div className="receipt-mini-card">
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-text-brand)' }}>
              Nota Pembayaran
            </div>
            <div className="receipt-paper">
              <div style={{ textAlign: 'center', marginBottom: '4px' }}>
                <div style={{ fontWeight: 800, fontSize: '13.5px', color: 'var(--color-text-brand)' }}>
                  Laundry Sepatu
                </div>
                <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                  Nota Penerimaan Resmi
                </div>
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--color-text-muted)', textAlign: 'center', marginBottom: '4px' }}>
                ID Pesanan: {order.id_pesanan}
              </div>
              <hr style={{ border: 'none', borderTop: '1px dashed var(--color-border-strong)', margin: '2px 0' }} />
              <div className="receipt-row" style={{ fontSize: '11.5px' }}>
                <span>Est. Selesai</span>
                <strong style={{ color: 'var(--color-text-brand)' }}>{estimasiFull}</strong>
              </div>
              <div className="receipt-row" style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                <span>Proteksi</span>
                <span>{remaining === 0 ? 'Lunas · SLA Terkunci' : 'SLA Terkunci'}</span>
              </div>
              <hr style={{ border: 'none', borderTop: '1px dashed var(--color-border-strong)', margin: '2px 0' }} />
              <div className="receipt-row">
                <span>Total</span>
                <strong>{formatRupiah(order.total_tagihan)}</strong>
              </div>
              <div className="receipt-row">
                <span>DP</span>
                <span>{formatRupiah(totalPaid)}</span>
              </div>
              <div className="receipt-row">
                <span>Sisa</span>
                <strong>{formatRupiah(remaining)}</strong>
              </div>
              <hr style={{ border: 'none', borderTop: '1px dashed var(--color-border-strong)', margin: '4px 0 2px' }} />
              <div style={{ textAlign: 'center', fontSize: '11.5px', color: 'var(--color-text-muted)' }}>
                Terima Kasih!
              </div>
            </div>
          </div>

          <div className="barcode-preview-card">
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-text-brand)', alignSelf: 'flex-start' }}>
              Barcode Tag
            </div>
            <div className="barcode-scannable-wrap" style={{ margin: 'auto 0' }}>
              <BarcodeSvg value={order.id_pesanan} />
              <strong style={{ fontSize: '13.5px', letterSpacing: '0.04em', color: '#162660' }}>
                {order.id_pesanan}
              </strong>
            </div>
          </div>
        </div>

        <div className="action-footer-bar">
          <div className="action-group">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setPreviewMode('nota')}
            >
              <PrinterIcon />
              Cetak Nota
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setPreviewMode('barcode')}
            >
              <BarcodeIcon />
              Cetak Barcode Tag
            </button>
          </div>

          <div className="action-group">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() =>
                onNewOrder ? onNewOrder() : onNotify?.('Navigasi ke langkah 1: Pesanan Baru')
              }
            >
              Pesanan Baru
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() =>
                onGoToOrders ? onGoToOrders() : onNotify?.('Navigasi ke halaman Daftar Pesanan')
              }
            >
              Ke Daftar
            </button>
          </div>
        </div>
      </section>

      {previewMode === 'nota' && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card modal-card-wide">
            <h3 style={{ fontSize: '18px' }}>Cetak Nota Pembayaran</h3>
            <div className="receipt-paper" style={{ padding: '18px', fontSize: '13.5px' }}>
              <div style={{ textAlign: 'center', fontWeight: 800, fontSize: '15px', color: 'var(--color-text-brand)' }}>
                LAUNDRY SEPATU · NOTA RESMI
              </div>
              <div className="receipt-row">
                <span>ID Pesanan</span>
                <strong>{order.id_pesanan}</strong>
              </div>
              <div className="receipt-row">
                <span>Tanggal Masuk</span>
                <span>{order.tanggal_masuk}</span>
              </div>
              <div className="receipt-row">
                <span>Estimasi Selesai</span>
                <strong style={{ color: 'var(--color-text-brand)' }}>{estimasiFull}</strong>
              </div>
              <div className="receipt-row">
                <span>Klaster &amp; SLA</span>
                <span>{klasterLabel} ({remaining === 0 ? 'Lunas · SLA Terkunci' : 'SLA Terkunci'})</span>
              </div>
              <div className="receipt-row">
                <span>Kasir</span>
                <span>{order.kasir}</span>
              </div>
              <div className="receipt-row">
                <span>Pelanggan</span>
                <span>{order.pelanggan.nama} ({order.pelanggan.whatsapp})</span>
              </div>
              <div className="receipt-row">
                <span>Sepatu</span>
                <span>{order.sepatu.merek}</span>
              </div>
              <hr style={{ border: 'none', borderTop: '1px dashed var(--color-border-strong)' }} />
              {order.layanan.map((item) => (
                <div key={item.nama} className="receipt-row">
                  <span>{item.nama}</span>
                  <span>{formatRupiah(item.harga)}</span>
                </div>
              ))}
              <hr style={{ border: 'none', borderTop: '1px dashed var(--color-border-strong)' }} />
              <div className="receipt-row">
                <strong>Total</strong>
                <strong>{formatRupiah(order.total_tagihan)}</strong>
              </div>
              <div className="receipt-row">
                <span>DP Dibayar</span>
                <span>{formatRupiah(totalPaid)}</span>
              </div>
              <div className="receipt-row">
                <strong>Sisa Tagihan</strong>
                <strong>{formatRupiah(remaining)}</strong>
              </div>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setPreviewMode(null)}
              >
                Tutup
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  window.print();
                  setPreviewMode(null);
                }}
              >
                <PrinterIcon />
                Cetak Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      {previewMode === 'barcode' && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <h3 style={{ fontSize: '18px' }}>Cetak Barcode Tag</h3>
            <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
              Isi barcode menggunakan <code>id_pesanan</code> untuk ditempel pada tag sepatu.
            </p>
            <div className="barcode-preview-card">
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--color-text-muted)' }}>
                {order.sepatu.merek} · {order.pelanggan.nama}
              </div>
              <div className="barcode-scannable-wrap">
                <BarcodeSvg value={order.id_pesanan} />
                <strong style={{ letterSpacing: '0.06em', color: '#162660' }}>
                  {order.id_pesanan}
                </strong>
              </div>
              <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                Est. Selesai: {estimasiFull}
              </span>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setPreviewMode(null)}
              >
                Tutup
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  window.print();
                  setPreviewMode(null);
                }}
              >
                <PrinterIcon />
                Cetak Tag
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
