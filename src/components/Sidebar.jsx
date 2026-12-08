import {
  ActivityIcon,
  ArchiveIcon,
  BarChartIcon,
  CheckCircleIcon,
  ClipboardCheckIcon,
  ColumnsIcon,
  FileTextIcon,
  KanbanIcon,
  LayersIcon,
  ListIcon,
  PackageCheckIcon,
  PackagePlusIcon,
  PlusCircleIcon,
  ReceiptIcon,
  ShoeIcon,
  SlidersIcon,
  UsersIcon,
} from './Icons';

const NAV_GROUPS = [
  {
    group: 'Utama',
    items: [
      { id: 'dashboard-manager', label: 'Dashboard Manajer', icon: BarChartIcon },
    ],
  },
  {
    group: 'Intake & Kasir',
    items: [
      { id: 'orders-list', label: 'Daftar Pesanan', icon: ListIcon },
      { id: 'new-order', label: 'Pesanan Baru', icon: PlusCircleIcon },
      { id: 'order-success', label: 'Pesanan Berhasil', icon: CheckCircleIcon },
      { id: 'order-detail', label: 'Detail Pesanan', icon: FileTextIcon },
      { id: 'handover-payment', label: 'Serah Terima & Pelunasan', icon: PackageCheckIcon },
      { id: 'daily-cash-recap', label: 'Rekap Kas Harian', icon: ReceiptIcon },
    ],
  },
  {
    group: 'Workshop & QC',
    items: [
      { id: 'kanban-workshop', label: 'Kanban Workshop', icon: KanbanIcon },
      { id: 'qc-queue', label: 'Antrean QC', icon: ClipboardCheckIcon },
      { id: 'qc-comparison', label: 'Before-After QC', icon: ColumnsIcon },
    ],
  },
  {
    group: 'Inventaris & Layanan',
    items: [
      { id: 'inventory', label: 'Inventaris', icon: ArchiveIcon },
      { id: 'stock-in-history', label: 'Stok Masuk & Riwayat', icon: PackagePlusIcon },
      { id: 'manage-ingredients', label: 'Kelola Bahan Baku', icon: SlidersIcon },
      { id: 'manage-services', label: 'Kelola Layanan', icon: LayersIcon },
    ],
  },
  {
    group: 'Akses & Sistem',
    items: [
      { id: 'manage-users', label: 'Kelola Pengguna', icon: UsersIcon },
      { id: 'activity-log', label: 'Log Aktivitas', icon: ActivityIcon },
    ],
  },
];

export function Sidebar({ activePage, onSelectPage }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <ShoeIcon size={32} />
        </div>
        <div className="sidebar-brand-title">Laundry Sepatu</div>
      </div>

      <nav className="sidebar-nav" style={{ gap: '12px' }}>
        {NAV_GROUPS.map((section) => (
          <div key={section.group} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div className="sidebar-section-label">{section.group}</div>
            {section.items.map((item) => {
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
          </div>
        ))}
      </nav>
    </aside>
  );
}
