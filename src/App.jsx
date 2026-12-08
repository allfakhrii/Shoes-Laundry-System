import { useEffect, useState } from 'react';
import { ProfileMenu } from './components/ProfileMenu';
import { Sidebar } from './components/Sidebar';
import { ActivityLogPage } from './pages/ActivityLogPage';
import { ManageServicesPage } from './pages/ManageServicesPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { QcQueuePage } from './pages/QcQueuePage';

const PAGE_META = {
  'order-success': {
    title: 'Pesanan Berhasil',
    user: { name: 'Sinta Maharani', role: 'Kasir' },
  },
  'qc-queue': {
    title: 'Antrean QC',
    user: { name: 'Aulia Putri', role: 'QC' },
  },
  'manage-services': {
    title: 'Kelola Layanan',
    user: { name: 'Hendra Wijaya', role: 'Admin' },
  },
  'activity-log': {
    title: 'Log Aktivitas',
    user: { name: 'Hendra Wijaya', role: 'Admin' },
  },
};

export function App() {
  const [activePage, setActivePage] = useState('order-success');
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const currentMeta = PAGE_META[activePage] ?? PAGE_META['order-success'];

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onSelectPage={setActivePage} />

      <div className="main-area">
        <header className="topbar">
          <h1 className="topbar-title">{currentMeta.title}</h1>

          <ProfileMenu
            user={currentMeta.user}
            onConfirmLogout={() =>
              setToast(`Logout berhasil untuk ${currentMeta.user.name} (${currentMeta.user.role}).`)
            }
          />
        </header>

        <main className="page-content">
          {activePage === 'order-success' && <OrderSuccessPage onNotify={setToast} />}
          {activePage === 'qc-queue' && <QcQueuePage onNotify={setToast} />}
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
