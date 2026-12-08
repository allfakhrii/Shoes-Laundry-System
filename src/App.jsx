import { useEffect, useState } from 'react';
import { ProfileMenu } from './components/ProfileMenu';
import { Sidebar } from './components/Sidebar';
import { ActivityLogPage } from './pages/ActivityLogPage';
import { DesignSystemPage } from './pages/DesignSystemPage';
import { ManageServicesPage } from './pages/ManageServicesPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { QcQueuePage } from './pages/QcQueuePage';

const PAGE_META = {
  'design-system': {
    title: 'Design System',
    device: 'Tablet 1280×800 & Desktop 1440×900',
    user: { name: 'Hendra Wijaya', role: 'Admin' },
  },
  'qc-queue': {
    title: 'Antrean QC',
    device: 'Tablet 1280×800',
    user: { name: 'Aulia Putri', role: 'QC' },
  },
  'order-success': {
    title: 'Pesanan Berhasil',
    device: 'Tablet 1280×800',
    user: { name: 'Sinta Maharani', role: 'Kasir' },
  },
  'manage-services': {
    title: 'Kelola Layanan',
    device: 'Desktop 1440×900',
    user: { name: 'Hendra Wijaya', role: 'Admin' },
  },
  'activity-log': {
    title: 'Log Aktivitas',
    device: 'Desktop 1440×900',
    user: { name: 'Hendra Wijaya', role: 'Admin' },
  },
};

export function App() {
  const [activePage, setActivePage] = useState('design-system');
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const currentMeta = PAGE_META[activePage] ?? PAGE_META['design-system'];

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onSelectPage={setActivePage} />

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-title-group">
            <h1 className="topbar-title">{currentMeta.title}</h1>
            <span className="device-pill">{currentMeta.device}</span>
          </div>

          <ProfileMenu
            user={currentMeta.user}
            onConfirmLogout={() =>
              setToast(`Logout berhasil untuk ${currentMeta.user.name} (${currentMeta.user.role}).`)
            }
          />
        </header>

        <main className="page-content">
          {activePage === 'design-system' && <DesignSystemPage onNotify={setToast} />}
          {activePage === 'qc-queue' && <QcQueuePage onNotify={setToast} />}
          {activePage === 'order-success' && <OrderSuccessPage onNotify={setToast} />}
          {activePage === 'manage-services' && <ManageServicesPage onNotify={setToast} />}
          {activePage === 'activity-log' && <ActivityLogPage />}
        </main>
      </div>

      {toast && (
        <div className="toast" role="status">
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default App;
