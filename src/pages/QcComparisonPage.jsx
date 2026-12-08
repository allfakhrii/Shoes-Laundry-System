import { useMemo, useState } from 'react';
import { CheckIcon, CloseIcon, InboxIcon, ZoomInIcon } from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';
import { INITIAL_ORDERS } from '../data/mockData';

const ANGLES = ['Depan', 'Belakang', 'Samping', 'Atas'];

export function QcComparisonPage({
  orders = INITIAL_ORDERS,
  selectedOrderId,
  onSelectOrder,
  onApproveQc,
  onRequestRevision,
}) {
  const qcOrders = useMemo(
    () => orders.filter((o) => o.status === 'inspeksi_qc'),
    [orders]
  );

  const activeOrder = useMemo(() => {
    const byId = orders.find((o) => o.id_pesanan === selectedOrderId && o.status === 'inspeksi_qc');
    return byId ?? qcOrders[0] ?? null;
  }, [orders, selectedOrderId, qcOrders]);

  const [angle, setAngle] = useState('Depan');
  const [zoomPhoto, setZoomPhoto] = useState(null);
  const [approveModalOpen, setApproveModalOpen] = useState(false);
  const [revisionNote, setRevisionNote] = useState('');
  const [revisionTarget, setRevisionTarget] = useState('proses_cuci');
  const [revisionError, setRevisionError] = useState('');

  if (!activeOrder) {
    return (
      <section className="card">
        <div className="empty-state">
          <div className="empty-icon">
            <InboxIcon />
          </div>
          <h3>Tidak ada pesanan untuk diperiksa QC</h3>
          <p className="page-subheading">
            Semua pesanan berstatus <code>inspeksi_qc</code> telah selesai diperiksa.
          </p>
        </div>
      </section>
    );
  }

  const beforePhoto =
    activeOrder.media.find((m) => m.tahap === 'intake' && m.sudut === angle) ??
    activeOrder.media.find((m) => m.tahap === 'intake');
  const afterPhotos = activeOrder.media.filter((m) => m.tahap === 'hasil_akhir');
  const afterPhoto =
    afterPhotos.find((m) => m.sudut === angle) ?? afterPhotos[0] ?? null;

  function handleRevisionSubmit(e) {
    e.preventDefault();
    if (!revisionNote.trim()) {
      setRevisionError('Catatan wajib diisi saat memilih Revisi.');
      return;
    }
    setRevisionError('');
    onRequestRevision(activeOrder.id_pesanan, revisionTarget, revisionNote.trim());
    setRevisionNote('');
  }

  return (
    <>
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div className="page-header-block">
          <div>
            <h2 className="page-heading">Perbandingan Before-After</h2>
            <p className="page-subheading">
              Bandingkan foto intake dan hasil akhir sebelum memutuskan Setujui atau Revisi
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              className="select"
              style={{ width: '240px' }}
              aria-label="Pilih pesanan QC"
              value={activeOrder.id_pesanan}
              onChange={(e) => {
                setRevisionError('');
                onSelectOrder(e.target.value);
              }}
            >
              {qcOrders.map((o) => (
                <option key={o.id_pesanan} value={o.id_pesanan}>
                  {o.id_pesanan} · {o.sepatu.merek}
                </option>
              ))}
            </select>
            <StatusBadge status={activeOrder.status} />
          </div>
        </div>

        <div className="chip-list">
          {ANGLES.map((ang) => (
            <button
              key={ang}
              type="button"
              className={`chip-btn ${angle === ang ? 'is-active' : ''}`}
              onClick={() => setAngle(ang)}
            >
              Sudut {ang}
            </button>
          ))}
        </div>

        <div className="comparison-grid">
          <div className="comparison-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge badge-bone">Before (Intake · {angle})</span>
              {beforePhoto && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setZoomPhoto({ title: `Before · ${angle}`, url: beforePhoto.url })}
                >
                  <ZoomInIcon size={14} />
                  Perbesar
                </button>
              )}
            </div>
            <div className="comparison-frame">
              {beforePhoto ? (
                <img src={beforePhoto.url} alt={`Before ${angle}`} />
              ) : (
                <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                  Foto intake belum tersedia
                </span>
              )}
            </div>
          </div>

          <div className="comparison-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="badge badge-selesai">After (Hasil Akhir · {angle})</span>
              {afterPhoto && (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setZoomPhoto({ title: `After · ${angle}`, url: afterPhoto.url })}
                >
                  <ZoomInIcon size={14} />
                  Perbesar
                </button>
              )}
            </div>
            <div className="comparison-frame">
              {afterPhoto ? (
                <img src={afterPhoto.url} alt={`After ${angle}`} />
              ) : (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <strong style={{ color: 'var(--color-warning-text)' }}>
                    Foto hasil akhir belum ada
                  </strong>
                  <p style={{ fontSize: '12.5px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                    Teknisi belum mengunggah foto tahap <code>hasil_akhir</code> untuk pesanan ini.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="two-col-grid">
          <div className="card-subtle" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '16px' }}>Setujui Hasil QC</h3>
            <p style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
              Jika seluruh sudut sudah bersih dan sesuai standar, setujui agar pesanan masuk ke tahap <strong>selesai</strong> dan siap diserahkan oleh kasir.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => setApproveModalOpen(true)}
            >
              <CheckIcon size={16} />
              Setujui
            </button>
          </div>

          <form
            onSubmit={handleRevisionSubmit}
            className="card-subtle"
            style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
          >
            <h3 style={{ fontSize: '16px' }}>Minta Revisi</h3>
            <div className="form-group">
              <label className="form-label" htmlFor="rev-target">Kembalikan ke Tahap</label>
              <select
                id="rev-target"
                className="select"
                value={revisionTarget}
                onChange={(e) => setRevisionTarget(e.target.value)}
              >
                <option value="proses_cuci">Proses Cuci</option>
                <option value="repaint_reglue">Repaint / Reglue</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="rev-note">Catatan Revisi (Wajib)</label>
              <input
                id="rev-note"
                className={`input ${revisionError ? 'has-error' : ''}`}
                placeholder="Jelaskan bagian yang perlu diperbaiki..."
                value={revisionNote}
                onChange={(e) => {
                  setRevisionError('');
                  setRevisionNote(e.target.value);
                }}
              />
              {revisionError && <span className="error-text">{revisionError}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-outline"
              style={{ alignSelf: 'flex-start', color: 'var(--color-danger-text)', borderColor: 'var(--color-danger-border)' }}
            >
              Kirim Revisi
            </button>
          </form>
        </div>
      </section>

      {approveModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setApproveModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="logout-modal-body">
              <div className="logout-alert-circle">✓</div>
              <h3 style={{ fontSize: '18px' }}>Setujui Hasil QC?</h3>
              <p className="page-subheading">
                Pesanan <strong>{activeOrder.id_pesanan}</strong> ({activeOrder.sepatu.merek}) akan berstatus <strong>selesai</strong>.
              </p>
            </div>
            <div className="modal-actions is-centered">
              <button type="button" className="btn btn-outline" onClick={() => setApproveModalOpen(false)}>
                Batal
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setApproveModalOpen(false);
                  onApproveQc(activeOrder.id_pesanan);
                }}
              >
                Ya, Setujui
              </button>
            </div>
          </div>
        </div>
      )}

      {zoomPhoto && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setZoomPhoto(null)}>
          <div className="modal-card modal-card-wide" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '17px' }}>{zoomPhoto.title}</h3>
              <button
                type="button"
                onClick={() => setZoomPhoto(null)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--color-text-muted)' }}
              >
                <CloseIcon />
              </button>
            </div>
            <img src={zoomPhoto.url} alt={zoomPhoto.title} style={{ width: '100%', borderRadius: 'var(--radius-sm)' }} />
          </div>
        </div>
      )}
    </>
  );
}
