import { useEffect, useState } from 'react';
import { ProfileMenu } from './components/ProfileMenu';
import { Sidebar } from './components/Sidebar';
import {
  INITIAL_MATERIALS,
  INITIAL_ORDERS,
  INITIAL_STOCK_MOVEMENTS,
  formatRupiah,
} from './data/mockData';
import { ActivityLogPage } from './pages/ActivityLogPage';
import { HandoverPaymentPage } from './pages/HandoverPaymentPage';
import { ManageServicesPage } from './pages/ManageServicesPage';
import { ManagerDashboardPage } from './pages/ManagerDashboardPage';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { QcQueuePage } from './pages/QcQueuePage';
import { StockInHistoryPage } from './pages/StockInHistoryPage';

const PAGE_META = {
  'dashboard-manager': {
    title: 'Dashboard Manajer',
    user: { name: 'Bagas Saputra', role: 'Manajer' },
  },
  'order-success': {
    title: 'Pesanan Berhasil',
    user: { name: 'Sinta Maharani', role: 'Kasir' },
  },
  'order-detail': {
    title: 'Detail Pesanan',
    user: { name: 'Sinta Maharani', role: 'Kasir' },
  },
  'handover-payment': {
    title: 'Serah Terima dan Pelunasan',
    user: { name: 'Sinta Maharani', role: 'Kasir' },
  },
  'qc-queue': {
    title: 'Antrean QC',
    user: { name: 'Aulia Putri', role: 'QC' },
  },
  'stock-in-history': {
    title: 'Tambah Stok Masuk & Riwayat',
    user: { name: 'Bagas Saputra', role: 'Manajer' },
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

function getCurrentTimestampLabel() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `08 Des 2026, ${hh}:${mm}`;
}

export function App() {
  const [activePage, setActivePage] = useState('dashboard-manager');
  const [toast, setToast] = useState('');

  // Shared state untuk fitur Fakhri (Detail Pesanan, Serah Terima & Pelunasan, Stok Masuk, Dashboard Manajer)
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [selectedOrderId, setSelectedOrderId] = useState(INITIAL_ORDERS[0].id_pesanan);
  const [materials, setMaterials] = useState(INITIAL_MATERIALS);
  const [stockMovements, setStockMovements] = useState(INITIAL_STOCK_MOVEMENTS);
  const [preselectedMaterialId, setPreselectedMaterialId] = useState('');
  const [sessionExtraRevenue, setSessionExtraRevenue] = useState(0);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const currentMeta = PAGE_META[activePage] ?? PAGE_META['dashboard-manager'];

  function handleRecordPayment(orderId, amount) {
    const waktu = getCurrentTimestampLabel();
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id_pesanan !== orderId) return order;
        return {
          ...order,
          pembayaran: [
            ...order.pembayaran,
            {
              id: `PAY-${Date.now()}`,
              jenis: 'pelunasan',
              jumlah: amount,
              waktu,
              kasir: 'Sinta Maharani',
            },
          ],
        };
      })
    );
    setSessionExtraRevenue((prev) => prev + amount);
    setToast(`Pelunasan ${formatRupiah(amount)} untuk ${orderId} berhasil dicatat.`);
  }

  function handleConfirmHandover(orderId) {
    const waktu = getCurrentTimestampLabel();
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id_pesanan !== orderId) return order;
        return {
          ...order,
          status: 'diserahkan',
          riwayat_status: [
            ...order.riwayat_status,
            {
              id: `RS-${Date.now()}`,
              status_lama: order.status,
              status_baru: 'diserahkan',
              waktu,
              pengguna: 'Sinta Maharani',
              peran: 'Kasir',
              kendala_material: '',
            },
          ],
        };
      })
    );
    setToast(`Serah terima ${orderId} selesai. Status diperbarui menjadi diserahkan.`);
    return waktu;
  }

  function handleAddStockIn({ id_bahan, jumlah, waktu }) {
    const targetMaterial = materials.find((mat) => mat.id === id_bahan);
    if (!targetMaterial) return;

    setMaterials((prev) =>
      prev.map((mat) =>
        mat.id === id_bahan ? { ...mat, stok: mat.stok + jumlah } : mat
      )
    );

    setStockMovements((prev) => [
      {
        id: `STK-${Date.now()}`,
        waktu,
        id_bahan: targetMaterial.id,
        nama_bahan: targetMaterial.nama,
        satuan: targetMaterial.satuan,
        jenis: 'masuk',
        jumlah,
        id_pesanan: null,
      },
      ...prev,
    ]);

    setToast(
      `Stok masuk +${jumlah} ${targetMaterial.satuan} untuk ${targetMaterial.nama} berhasil disimpan.`
    );
  }

  function openOrderDetail(orderId) {
    setSelectedOrderId(orderId);
    setActivePage('order-detail');
  }

  function openHandoverForOrder(orderId) {
    setSelectedOrderId(orderId);
    setActivePage('handover-payment');
  }

  function openRestockForMaterial(materialId) {
    setPreselectedMaterialId(materialId);
    setActivePage('stock-in-history');
  }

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
          {activePage === 'dashboard-manager' && (
            <ManagerDashboardPage
              orders={orders}
              materials={materials}
              sessionExtraRevenue={sessionExtraRevenue}
              onGoToRestock={openRestockForMaterial}
            />
          )}
          {activePage === 'order-success' && <OrderSuccessPage onNotify={setToast} />}
          {activePage === 'order-detail' && (
            <OrderDetailPage
              orders={orders}
              selectedOrderId={selectedOrderId}
              onSelectOrder={setSelectedOrderId}
              onGoToHandover={openHandoverForOrder}
            />
          )}
          {activePage === 'handover-payment' && (
            <HandoverPaymentPage
              orders={orders}
              selectedOrderId={selectedOrderId}
              onSelectOrder={setSelectedOrderId}
              onRecordPayment={handleRecordPayment}
              onConfirmHandover={handleConfirmHandover}
              onOpenOrderDetail={openOrderDetail}
            />
          )}
          {activePage === 'qc-queue' && <QcQueuePage onNotify={setToast} />}
          {activePage === 'stock-in-history' && (
            <StockInHistoryPage
              materials={materials}
              movements={stockMovements}
              preselectedMaterialId={preselectedMaterialId}
              onAddStockIn={handleAddStockIn}
              onOpenOrderDetail={openOrderDetail}
            />
          )}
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
