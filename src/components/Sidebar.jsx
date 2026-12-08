import {
  ActivityIcon,
  BarChartIcon,
  CheckCircleIcon,
  ClipboardCheckIcon,
  FileTextIcon,
  LayersIcon,
  PackageCheckIcon,
  PackagePlusIcon,
  ShoeIcon,
} from './Icons';

const NAV_ITEMS = [
  { id: 'dashboard-manager', label: 'Dashboard Manajer', icon: BarChartIcon },
  { id: 'order-success', label: 'Pesanan Berhasil', icon: CheckCircleIcon },
  { id: 'order-detail', label: 'Detail Pesanan', icon: FileTextIcon },
  { id: 'handover-payment', label: 'Serah Terima & Pelunasan', icon: PackageCheckIcon },
  { id: 'qc-queue', label: 'Antrean QC', icon: ClipboardCheckIcon },
  { id: 'stock-in-history', label: 'Stok Masuk & Riwayat', icon: PackagePlusIcon },
  { id: 'manage-services', label: 'Kelola Layanan', icon: LayersIcon },
  { id: 'activity-log', label: 'Log Aktivitas', icon: ActivityIcon },
];

export function Sidebar({ activePage, onSelectPage }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <ShoeIcon size={34} />
        </div>
        <div className="sidebar-brand-title">Laundry Sepatu</div>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`sidebar-link ${active ? 'is-active' : ''}`}
              onClick={() => onSelectPage(item.id)}
            >
              <Icon />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
