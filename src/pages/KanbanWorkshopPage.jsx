import { useMemo, useState } from 'react';
import { CameraIcon, CloseIcon, UploadIcon } from '../components/Icons';
import { ORDER_STATUS_MAP, StatusBadge } from '../components/StatusBadge';
import {
  INITIAL_MATERIALS,
  INITIAL_ORDERS,
  INITIAL_RECIPES,
  createShoePhotoDataUrl,
} from '../data/mockData';

const KANBAN_COLUMNS = [
  'antrean_masuk',
  'proses_cuci',
  'repaint_reglue',
  'inspeksi_qc',
  'selesai',
];

const ALL_STAGE_OPTIONS = [
  { value: 'antrean_masuk', label: 'Antrean Masuk' },
  { value: 'proses_cuci', label: 'Proses Cuci' },
  { value: 'repaint_reglue', label: 'Repaint / Reglue' },
  { value: 'inspeksi_qc', label: 'Inspeksi QC' },
  { value: 'selesai', label: 'Selesai (Khusus QC)' },
  { value: 'diserahkan', label: 'Diserahkan (Khusus Kasir)' },
];

const VALID_TECHNICIAN_TARGETS = ['proses_cuci', 'repaint_reglue', 'inspeksi_qc'];

function getSlaMeta(estimasiStr) {
  const match = String(estimasiStr || '').match(/^(\d{2})/);
  const day = match ? Number(match[1]) : 10;
  if (day <= 8) return { label: 'SLA Hari Ini', className: 'badge-danger' };
  if (day <= 10) return { label: 'SLA Dekat', className: 'badge-bone' };
  return { label: 'SLA Aman', className: 'badge-selesai' };
}

export function KanbanWorkshopPage({
  orders = INITIAL_ORDERS,
  materials = INITIAL_MATERIALS,
  recipes = INITIAL_RECIPES,
  onMoveStage,
  onUploadMedia,
}) {
  const [detailOrderId, setDetailOrderId] = useState(null);
  const [moveOrderId, setMoveOrderId] = useState(null);
  const [uploadOrderId, setUploadOrderId] = useState(null);

  // Dialog Pindah Tahap (#13)
  const [targetStage, setTargetStage] = useState('proses_cuci');
  const [materialIssue, setMaterialIssue] = useState('');
  const [moveError, setMoveError] = useState('');

  // Dialog Unggah Progres (#14)
  const [mediaSource, setMediaSource] = useState('kamera'); // 'kamera' | 'galeri'
  const [mediaKind, setMediaKind] = useState('foto'); // 'foto' | 'video'
  const [mediaStage, setMediaStage] = useState('progres'); // 'progres' | 'hasil_akhir'
  const [mediaAngle, setMediaAngle] = useState('Depan');
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadFailed, setUploadFailed] = useState(false);

  const materialsById = useMemo(
    () => Object.fromEntries(materials.map((m) => [m.id, m])),
    [materials]
  );

  const detailOrder = useMemo(
    () => orders.find((o) => o.id_pesanan === detailOrderId) ?? null,
    [orders, detailOrderId]
  );

  const moveOrder = useMemo(
    () => orders.find((o) => o.id_pesanan === moveOrderId) ?? null,
    [orders, moveOrderId]
  );

  const uploadOrder = useMemo(
    () => orders.find((o) => o.id_pesanan === uploadOrderId) ?? null,
    [orders, uploadOrderId]
  );

  function openMoveDialog(order, defaultTarget) {
    setMoveOrderId(order.id_pesanan);
    setTargetStage(defaultTarget ?? (order.status === 'antrean_masuk' ? 'proses_cuci' : 'inspeksi_qc'));
    setMaterialIssue('');
    setMoveError('');
  }

  function handleConfirmMove(e) {
    e.preventDefault();
    if (!moveOrder) return;

    if (targetStage === moveOrder.status) {
      setMoveError('Status baru harus berbeda dari status lama.');
      return;
    }

    if (!VALID_TECHNICIAN_TARGETS.includes(targetStage)) {
      setMoveError('Tahap tujuan tidak valid untuk peran ini');
      return;
    }

    setMoveError('');
    onMoveStage(moveOrder.id_pesanan, targetStage, materialIssue.trim());
    setMoveOrderId(null);
  }

  function openUploadDialog(order) {
    setUploadOrderId(order.id_pesanan);
    setMediaSource('kamera');
    setMediaKind('foto');
    setMediaStage('hasil_akhir');
    setMediaAngle('Depan');
    setPreviewUrl(
      createShoePhotoDataUrl({
        merek: order.sepatu.merek,
        tahap: 'hasil_akhir',
        sudut: 'Depan',
        accent: '#166534',
      })
    );
    setUploadProgress(0);
    setUploadFailed(false);
  }

  function handleMediaFilePick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(String(reader.result || ''));
      setUploadFailed(false);
    };
    reader.readAsDataURL(file);
  }

  function runUploadSimulation(shouldFail = false) {
    setUploadFailed(false);
    setUploadProgress(25);

    setTimeout(() => {
      setUploadProgress(70);
      setTimeout(() => {
        if (shouldFail) {
          setUploadProgress(0);
          setUploadFailed(true);
          return;
        }
        setUploadProgress(100);
        if (uploadOrder) {
          onUploadMedia(uploadOrder.id_pesanan, {
            jenis: mediaKind,
            tahap: mediaStage,
            sudut: mediaAngle,
            url:
              previewUrl ||
              createShoePhotoDataUrl({
                merek: uploadOrder.sepatu.merek,
                tahap: mediaStage,
                sudut: mediaAngle,
                accent: mediaStage === 'hasil_akhir' ? '#166534' : '#1d4ed8',
              }),
          });
        }
        setTimeout(() => {
          setUploadOrderId(null);
          setUploadProgress(0);
        }, 250);
      }, 220);
    }, 180);
  }

  function getRequiredIngredients(order) {
    const agg = {};
    (order?.layanan ?? []).forEach((srv) => {
      const list = recipes[srv.id] ?? [];
      list.forEach((item) => {
        agg[item.id_bahan] = (agg[item.id_bahan] || 0) + item.jumlah;
      });
    });
    return Object.entries(agg).map(([id_bahan, jumlah]) => ({
      id_bahan,
      jumlah,
      mat: materialsById[id_bahan],
    }));
  }

  return (
    <>
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div className="page-header-block">
          <div>
            <h2 className="page-heading">Kanban Workshop</h2>
            <p className="page-subheading">
              Pantau 5 tahap pengerjaan, SLA, tag revisi, unggah progres, dan ajukan ke QC
            </p>
          </div>
        </div>

        <div className="kanban-board">
          {KANBAN_COLUMNS.map((colKey) => {
            const colOrders = orders.filter((o) => o.status === colKey);
            const colMeta = ORDER_STATUS_MAP[colKey];
            return (
              <div key={colKey} className="kanban-column">
                <div className="kanban-col-header">
                  <StatusBadge status={colKey} />
                  <span className="badge badge-bone">{colOrders.length}</span>
                </div>

                {colOrders.length === 0 ? (
                  <div className="kanban-empty-col">
                    Kolom {colMeta.label} kosong
                  </div>
                ) : (
                  colOrders.map((order) => {
                    const sla = getSlaMeta(order.estimasi_selesai);
                    const isRevisi = order.qc?.hasil === 'revisi';
                    const thumb =
                      order.media?.find((m) => m.tahap === 'intake')?.url ??
                      createShoePhotoDataUrl({ merek: order.sepatu.merek, tahap: 'intake', sudut: 'Depan' });

                    return (
                      <article key={order.id_pesanan} className="kanban-card">
                        <div
                          className="kanban-card-thumb"
                          style={{ cursor: 'pointer' }}
                          onClick={() => setDetailOrderId(order.id_pesanan)}
                        >
                          <img src={thumb} alt={order.sepatu.merek} />
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => setDetailOrderId(order.id_pesanan)}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              padding: 0,
                              fontWeight: 700,
                              fontSize: '12px',
                              color: 'var(--color-text-brand)',
                              cursor: 'pointer',
                            }}
                          >
                            {order.id_pesanan}
                          </button>
                          {isRevisi && <span className="badge badge-danger">REVISI</span>}
                        </div>

                        <div
                          style={{ fontWeight: 700, fontSize: '14px', cursor: 'pointer' }}
                          onClick={() => setDetailOrderId(order.id_pesanan)}
                        >
                          {order.sepatu.merek}
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                          {order.layanan.map((s) => (
                            <span key={s.nama} className="badge badge-bone" style={{ fontSize: '11px' }}>
                              {s.nama}
                            </span>
                          ))}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px', gap: '6px' }}>
                          <span className={`badge ${sla.className}`} style={{ fontSize: '11px' }}>
                            {sla.label}
                          </span>
                          {colKey !== 'selesai' && colKey !== 'inspeksi_qc' && (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              style={{ padding: '4px 9px', fontSize: '11.5px' }}
                              onClick={() => openMoveDialog(order)}
                            >
                              Pindah ke...
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* LAYAR #12: DETAIL KARTU */}
      {detailOrder && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setDetailOrderId(null)}>
          <div
            className="modal-card modal-card-wide"
            style={{ maxWidth: '720px', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 700 }}>
                  {detailOrder.id_pesanan}
                </div>
                <h3 style={{ fontSize: '19px' }}>{detailOrder.sepatu.merek}</h3>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <StatusBadge status={detailOrder.status} />
                <button
                  type="button"
                  aria-label="Tutup detail kartu"
                  onClick={() => setDetailOrderId(null)}
                  style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--color-text-muted)' }}
                >
                  <CloseIcon />
                </button>
              </div>
            </div>

            <div className="card-subtle">
              <strong style={{ fontSize: '13px', color: 'var(--color-text-brand)' }}>Catatan Kondisi:</strong>
              <p style={{ fontSize: '13.5px', marginTop: '4px' }}>{detailOrder.sepatu.catatan_kondisi}</p>
            </div>

            <div>
              <strong style={{ fontSize: '13px', color: 'var(--color-text-brand)' }}>Foto Intake:</strong>
              <div className="photo-grid" style={{ marginTop: '8px' }}>
                {detailOrder.media
                  .filter((m) => m.tahap === 'intake')
                  .slice(0, 4)
                  .map((m) => (
                    <div key={m.id} className="photo-card" style={{ cursor: 'default' }}>
                      <div className="photo-thumb-wrap">
                        <img src={m.url} alt={m.sudut} />
                      </div>
                      <div className="photo-meta">
                        <strong style={{ fontSize: '12px' }}>{m.sudut}</strong>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div className="two-col-grid">
              <div className="card-subtle">
                <strong style={{ fontSize: '13px', color: 'var(--color-text-brand)' }}>
                  Layanan &amp; Bahan Dibutuhkan (Resep)
                </strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '8px', fontSize: '13px' }}>
                  {getRequiredIngredients(detailOrder).map((req) => (
                    <div key={req.id_bahan} className="receipt-row">
                      <span>{req.mat ? req.mat.nama : req.id_bahan}</span>
                      <strong>
                        {req.jumlah} {req.mat?.satuan ?? 'unit'} (Stok: {req.mat?.stok ?? 0})
                      </strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card-subtle">
                <strong style={{ fontSize: '13px', color: 'var(--color-text-brand)' }}>Timeline Status</strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px', fontSize: '12.5px' }}>
                  {detailOrder.riwayat_status.map((rs) => (
                    <div key={rs.id}>
                      <strong>{ORDER_STATUS_MAP[rs.status_baru]?.label ?? rs.status_baru}</strong> · {rs.waktu}
                      {rs.kendala_material && (
                        <div style={{ color: 'var(--color-warning-text)' }}>Kendala: {rs.kendala_material}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="modal-actions" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => openUploadDialog(detailOrder)}
              >
                <CameraIcon size={15} />
                Unggah Progres
              </button>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {detailOrder.status !== 'selesai' && detailOrder.status !== 'inspeksi_qc' && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => openMoveDialog(detailOrder)}
                  >
                    Pindah Tahap
                  </button>
                )}
                {(detailOrder.status === 'proses_cuci' || detailOrder.status === 'repaint_reglue') && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => openMoveDialog(detailOrder, 'inspeksi_qc')}
                  >
                    Ajukan ke QC
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAYAR #13: DIALOG PINDAH TAHAP */}
      {moveOrder && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setMoveOrderId(null)}>
          <form
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleConfirmMove}
          >
            <h3 style={{ fontSize: '18px' }}>Pindah Tahap · {moveOrder.id_pesanan}</h3>
            <p className="page-subheading" style={{ fontSize: '13px' }}>
              Tahap saat ini: <strong>{ORDER_STATUS_MAP[moveOrder.status]?.label}</strong>
            </p>

            <div className="form-group">
              <label className="form-label" htmlFor="move-target">Tahap Tujuan</label>
              <select
                id="move-target"
                className={`select ${moveError ? 'has-error' : ''}`}
                value={targetStage}
                onChange={(e) => {
                  setMoveError('');
                  setTargetStage(e.target.value);
                }}
              >
                {ALL_STAGE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {moveError && <span className="error-text">{moveError}</span>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="move-issue">Kendala Material (Opsional)</label>
              <input
                id="move-issue"
                className="input"
                placeholder="Catat jika ada kendala bahan baku..."
                value={materialIssue}
                onChange={(e) => setMaterialIssue(e.target.value)}
              />
            </div>

            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setMoveOrderId(null)}>
                Batal
              </button>
              <button type="submit" className="btn btn-primary">
                Simpan Tahap
              </button>
            </div>
          </form>
        </div>
      )}

      {/* LAYAR #14: UNGGAH PROGRES */}
      {uploadOrder && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setUploadOrderId(null)}>
          <div className="modal-card modal-card-wide" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '18px' }}>Unggah Progres · {uploadOrder.id_pesanan}</h3>

            <div className="two-col-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="up-source">Sumber Media</label>
                <select
                  id="up-source"
                  className="select"
                  value={mediaSource}
                  onChange={(e) => setMediaSource(e.target.value)}
                >
                  <option value="kamera">Kamera</option>
                  <option value="galeri">Galeri</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="up-kind">Jenis Media</label>
                <select
                  id="up-kind"
                  className="select"
                  value={mediaKind}
                  onChange={(e) => setMediaKind(e.target.value)}
                >
                  <option value="foto">Foto</option>
                  <option value="video">Video</option>
                </select>
              </div>
            </div>

            <div className="two-col-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="up-stage">Tahap</label>
                <select
                  id="up-stage"
                  className="select"
                  value={mediaStage}
                  onChange={(e) => {
                    const st = e.target.value;
                    setMediaStage(st);
                    setPreviewUrl(
                      createShoePhotoDataUrl({
                        merek: uploadOrder.sepatu.merek,
                        tahap: st,
                        sudut: mediaAngle,
                        accent: st === 'hasil_akhir' ? '#166534' : '#1d4ed8',
                      })
                    );
                  }}
                >
                  <option value="progres">Progres</option>
                  <option value="hasil_akhir">Hasil Akhir</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="up-angle">Sudut / Label</label>
                <select
                  id="up-angle"
                  className="select"
                  value={mediaAngle}
                  onChange={(e) => {
                    const ang = e.target.value;
                    setMediaAngle(ang);
                    setPreviewUrl(
                      createShoePhotoDataUrl({
                        merek: uploadOrder.sepatu.merek,
                        tahap: mediaStage,
                        sudut: ang,
                        accent: mediaStage === 'hasil_akhir' ? '#166534' : '#1d4ed8',
                      })
                    );
                  }}
                >
                  <option value="Depan">Depan</option>
                  <option value="Belakang">Belakang</option>
                  <option value="Samping">Samping</option>
                  <option value="Atas">Atas</option>
                </select>
              </div>
            </div>

            {mediaSource === 'galeri' && (
              <label className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start', cursor: 'pointer' }}>
                <UploadIcon size={15} />
                Pilih File dari Galeri
                <input
                  type="file"
                  accept={mediaKind === 'video' ? 'video/*' : 'image/*'}
                  style={{ display: 'none' }}
                  onChange={handleMediaFilePick}
                />
              </label>
            )}

            {previewUrl && (
              <div className="comparison-frame" style={{ aspectRatio: '16 / 9' }}>
                <img src={previewUrl} alt="Pratinjau progres" />
              </div>
            )}

            {uploadProgress > 0 && (
              <div>
                <div style={{ fontSize: '12px', marginBottom: '4px' }}>
                  Mengunggah... {uploadProgress}%
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            )}

            {uploadFailed && (
              <div className="login-error" role="alert">
                Unggah gagal. Periksa koneksi atau ukuran media, lalu coba lagi.
              </div>
            )}

            <div className="modal-actions" style={{ justifyContent: 'space-between' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => runUploadSimulation(true)}
              >
                Simulasi Gagal
              </button>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setUploadOrderId(null)}>
                  Batal
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => runUploadSimulation(false)}
                >
                  Unggah &amp; Simpan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
