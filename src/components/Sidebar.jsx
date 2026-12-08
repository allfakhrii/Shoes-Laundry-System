import {
  ActivityIcon,
  CheckCircleIcon,
  ClipboardCheckIcon,
  LayersIcon,
  PaletteIcon,
  ShoeIcon,
} from './Icons';

const NAV_ITEMS = [
  { id: 'design-system', label: 'Design System', role: 'Tim', icon: PaletteIcon },
  { id: 'qc-queue', label: 'Antrean QC', role: 'QC', icon: ClipboardCheckIcon },
  { id: 'order-success', label: 'Pesanan Berhasil', role: 'Kasir', icon: CheckCircleIcon },
  { id: 'manage-services', label: 'Kelola Layanan', role: 'Admin', icon: LayersIcon },
  { id: 'activity-log', label: 'Log Aktivitas', role: 'Admin', icon: ActivityIcon },
];

export function Sidebar({ activePage, onSelectPage }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <ShoeIcon size={22} />
        </div>
        <div>
          <div className="sidebar-brand-title">Laundry Sepatu</div>
          <div className="sidebar-brand-sub">Sistem Operasional</div>
        </div>
      </div>

      <div>
        <div className="sidebar-section-label">Navigasi Halaman</div>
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
                <span className="sidebar-link-main">
                  <Icon />
                  <span>{item.label}</span>
                </span>
                <span className="sidebar-role-tag">{item.role}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-footer">
        <strong>Design Tokens</strong>
        <br />
        Royal Blue #162660
        <br />
        Powder Blue #D0E6FD
        <br />
        Bone #F1E4D1
      </div>
    </aside>
  );
}
