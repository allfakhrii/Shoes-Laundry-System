import {
  ActivityIcon,
  CheckCircleIcon,
  ClipboardCheckIcon,
  LayersIcon,
  ShoeIcon,
} from './Icons';

const NAV_ITEMS = [
  { id: 'order-success', label: 'Pesanan Berhasil', icon: CheckCircleIcon },
  { id: 'qc-queue', label: 'Antrean QC', icon: ClipboardCheckIcon },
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
