import { useState } from 'react';
import { BarcodeSvg } from '../components/BarcodeSvg';
import { BarcodeIcon, CheckCircleIcon, PrinterIcon } from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';
import { SAMPLE_ORDER_SUCCESS, formatRupiah } from '../data/mockData';

export function OrderSuccessPage({ onNotify }) {
  const [previewMode, setPreviewMode] = useState(null); // 'nota' | 'barcode' | null
  const order = SAMPLE_ORDER_SUCCESS;

  return (
    <>
      <section className="card" style={{ maxWidth: '760px', margin: '0 auto', width: '100%' }}>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '10px',
            paddingBottom: '20px',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-success-bg)',
              color: 'var(--color-success-text)',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <CheckCircleIcon size={30} />
          </div>
          <h2 style={{ fontSize: '22px' }}>Pesanan Berhasil Dibuat</h2>
          <p className="card-subtitle">
            Pesanan telah masuk ke antrean workshop dengan ID berikut:
          </p>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              backgroundColor: 'var(--color-powder-blue-soft)',
              padding: '8px 16px',
              borderRadius: 'var(--radius-pill)',
            }}
          >
            <strong style={{ fontSize: '16px', color: 'var(--color-royal-blue)' }}>
              {order.id_pesanan}
            </strong>
            <StatusBadge status="antrean_masuk" />
          </div>
        </div>

        <div className="grid-2" style={{ marginTop: '20px' }}>
          <div className="card-bone">
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '8px' }}>
              DATA PELANGGAN & SEPATU
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '14px' }}>
              <div>
                <strong>Pelanggan:</strong> {order.pelanggan.nama}
              </div>
              <div>
                <strong>WhatsApp:</strong> {order.pelanggan.whatsapp}
              </div>
              <div>
                <strong>Merek Sepatu:</strong> {order.sepatu.merek}
              </div>
              <div>
                <strong>Catatan Kondisi:</strong> {order.sepatu.catatan_kondisi}
              </div>
              <div>
                <strong>Estimasi Selesai:</strong> {order.estimasi_selesai}
              </div>
            </div>
          </div>

          <div className="card-bone">
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: '8px' }}>
              RINCIAN LAYANAN & PEMBAYARAN
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
              {order.layanan.map((item) => (
                <div key={item.nama} className="receipt-row">
                  <span>{item.nama}</span>
                  <strong>{formatRupiah(item.harga)}</strong>
                </div>
              ))}
              <hr style={{ border: 'none', borderTop: '1px solid rgba(22,38,96,0.12)', margin: '2px 0' }} />
              <div className="receipt-row">
                <span>Total Tagihan</span>
                <strong>{formatRupiah(order.total_tagihan)}</strong>
              </div>
              <div className="receipt-row">
                <span>DP Dibayar</span>
                <span style={{ color: 'var(--color-success-text)', fontWeight: 600 }}>
                  {formatRupiah(order.dp_dibayar)}
                </span>
              </div>
              <div className="receipt-row">
                <span>Sisa Tagihan</span>
                <strong style={{ color: 'var(--color-royal-blue)' }}>
                  {formatRupiah(order.sisa_tagihan)}
                </strong>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            justifyContent: 'center',
            marginTop: '24px',
          }}
        >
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
            className="btn btn-secondary"
            onClick={() => setPreviewMode('barcode')}
          >
            <BarcodeIcon />
            Cetak Barcode Tag
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onNotify('Navigasi ke langkah 1: Pesanan Baru')}
          >
            Pesanan Baru
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onNotify('Navigasi ke halaman Daftar Pesanan')}
          >
            Ke Daftar
          </button>
        </div>
      </section>

      {previewMode === 'nota' && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card modal-card-wide">
            <h3 style={{ fontSize: '18px' }}>Pratinjau Nota Pesanan</h3>
            <div className="receipt-box">
              <div style={{ textAlign: 'center', fontWeight: 700, fontSize: '15px' }}>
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
                <span>{formatRupiah(order.dp_dibayar)}</span>
              </div>
              <div className="receipt-row">
                <strong>Sisa Tagihan</strong>
                <strong>{formatRupiah(order.sisa_tagihan)}</strong>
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
            <h3 style={{ fontSize: '18px' }}>Pratinjau Barcode Tag</h3>
            <p className="card-subtitle">
              Isi barcode menggunakan <code>id_pesanan</code> untuk ditempel pada tag sepatu.
            </p>
            <div className="barcode-box">
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--color-text-muted)' }}>
                {order.sepatu.merek} · {order.pelanggan.nama}
              </div>
              <BarcodeSvg value={order.id_pesanan} />
              <strong style={{ letterSpacing: '0.06em', color: 'var(--color-royal-blue)' }}>
                {order.id_pesanan}
              </strong>
              <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                Est. Selesai: {order.estimasi_selesai}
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
