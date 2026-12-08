export const ORDER_STATUS_MAP = {
  antrean_masuk: { label: 'Antrean Masuk', className: 'badge-antrean' },
  proses_cuci: { label: 'Proses Cuci', className: 'badge-cuci' },
  repaint_reglue: { label: 'Repaint / Reglue', className: 'badge-repaint' },
  inspeksi_qc: { label: 'Inspeksi QC', className: 'badge-qc' },
  selesai: { label: 'Selesai', className: 'badge-selesai' },
  diserahkan: { label: 'Diserahkan', className: 'badge-diserahkan' },
};

export function StatusBadge({ status }) {
  const meta = ORDER_STATUS_MAP[status] ?? {
    label: status,
    className: 'badge-diserahkan',
  };

  return <span className={`badge ${meta.className}`}>{meta.label}</span>;
}
