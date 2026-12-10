import { useEffect, useState } from 'react';
import { ProfileMenu } from './components/ProfileMenu';
import { Sidebar } from './components/Sidebar';
import { ThemeToggle } from './components/ThemeToggle';
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_CUSTOMERS,
  INITIAL_MATERIALS,
  INITIAL_ORDERS,
  INITIAL_RECIPES,
  INITIAL_SERVICES,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_USERS,
  SAMPLE_ORDER_SUCCESS,
  formatRupiah,
} from './data/mockData';
import { ActivityLogPage } from './pages/ActivityLogPage';
import { DailyCashRecapPage } from './pages/DailyCashRecapPage';
import { HandoverPaymentPage } from './pages/HandoverPaymentPage';
import { InventoryPage } from './pages/InventoryPage';
import { KanbanWorkshopPage } from './pages/KanbanWorkshopPage';
import { LoginPage } from './pages/LoginPage';
import { ManageIngredientsPage } from './pages/ManageIngredientsPage';
import { ManageServicesPage } from './pages/ManageServicesPage';
import { ManageUsersPage } from './pages/ManageUsersPage';
import { ManagerDashboardPage } from './pages/ManagerDashboardPage';
import { NewOrderStepperPage } from './pages/NewOrderStepperPage';
import { OrderDetailPage } from './pages/OrderDetailPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { OrdersListPage } from './pages/OrdersListPage';
import { QcComparisonPage } from './pages/QcComparisonPage';
import { QcQueuePage } from './pages/QcQueuePage';
import { StockInHistoryPage } from './pages/StockInHistoryPage';

const PAGE_META = {
  'dashboard-manager': {
    title: 'Dashboard Manajer',
    user: { name: 'Bagas Saputra', role: 'Manajer' },
  },
  'orders-list': {
    title: 'Daftar Pesanan',
    user: { name: 'Sinta Maharani', role: 'Kasir' },
  },
  'new-order': {
    title: 'Pesanan Baru',
    user: { name: 'Sinta Maharani', role: 'Kasir' },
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
  'daily-cash-recap': {
    title: 'Rekap Kas Harian',
    user: { name: 'Sinta Maharani', role: 'Kasir' },
  },
  'kanban-workshop': {
    title: 'Kanban Workshop',
    user: { name: 'Rizky Ramadhan', role: 'Teknisi' },
  },
  'qc-queue': {
    title: 'Antrean QC',
    user: { name: 'Aulia Putri', role: 'QC' },
  },
  'qc-comparison': {
    title: 'Perbandingan Before-After',
    user: { name: 'Aulia Putri', role: 'QC' },
  },
  inventory: {
    title: 'Inventaris',
    user: { name: 'Bagas Saputra', role: 'Manajer' },
  },
  'stock-in-history': {
    title: 'Tambah Stok Masuk & Riwayat',
    user: { name: 'Bagas Saputra', role: 'Manajer' },
  },
  'manage-ingredients': {
    title: 'Kelola Bahan Baku',
    user: { name: 'Hendra Wijaya', role: 'Admin' },
  },
  'manage-services': {
    title: 'Kelola Layanan',
    user: { name: 'Hendra Wijaya', role: 'Admin' },
  },
  'manage-users': {
    title: 'Kelola Pengguna',
    user: { name: 'Hendra Wijaya', role: 'Admin' },
  },
  'activity-log': {
    title: 'Log Aktivitas',
    user: { name: 'Hendra Wijaya', role: 'Admin' },
  },
};

const HOME_PAGE_BY_ROLE = {
  kasir: 'orders-list',
  teknisi: 'kanban-workshop',
  qc: 'qc-queue',
  manajer: 'dashboard-manager',
  admin: 'manage-users',
};

function getCurrentTimestampLabel() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `08 Des 2026, ${hh}:${mm}`;
}

function getCurrentLogTimestamp() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `2026-12-08 ${hh}:${mm}`;
}

export function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('sl-theme') || 'light';
    } catch {
      return 'light';
    }
  });

  const [loggedInUser, setLoggedInUser] = useState(null);
  const [activePage, setActivePage] = useState('dashboard-manager');
  const [toast, setToast] = useState('');

  // Shared state lintas semua 24 layar
  const [users, setUsers] = useState(INITIAL_USERS);
  const [customers, setCustomers] = useState(INITIAL_CUSTOMERS);
  const [services, setServices] = useState(INITIAL_SERVICES);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [selectedOrderId, setSelectedOrderId] = useState(INITIAL_ORDERS[0].id_pesanan);
  const [lastCreatedOrderId, setLastCreatedOrderId] = useState('');
  const [qcOrderId, setQcOrderId] = useState('ORD-20261208-0139');
  const [materials, setMaterials] = useState(INITIAL_MATERIALS);
  const [recipes, setRecipes] = useState(INITIAL_RECIPES);
  const [stockMovements, setStockMovements] = useState(INITIAL_STOCK_MOVEMENTS);
  const [activityLogs, setActivityLogs] = useState(INITIAL_ACTIVITY_LOGS);
  const [preselectedMaterialId, setPreselectedMaterialId] = useState('');
  const [sessionExtraRevenue, setSessionExtraRevenue] = useState(0);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('sl-theme', theme);
    } catch {
      // Abaikan jika penyimpanan lokal tidak tersedia
    }
  }, [theme]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  function toggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  function appendLog({ pengguna, peran, aksi, tabel_terkait, id_data }) {
    setActivityLogs((prev) => [
      {
        id: Date.now() + Math.floor(Math.random() * 1000),
        waktu: getCurrentLogTimestamp(),
        tanggal: '2026-12-08',
        pengguna,
        peran,
        aksi,
        tabel_terkait,
        id_data,
      },
      ...prev,
    ]);
  }

  function handleLoginSuccess(user) {
    setLoggedInUser(user);
    const home = HOME_PAGE_BY_ROLE[user.peran] ?? 'dashboard-manager';
    setActivePage(home);
    appendLog({
      pengguna: user.name,
      peran: user.role,
      aksi: 'login',
      tabel_terkait: 'pengguna',
      id_data: user.id,
    });
    setToast(`Selamat datang, ${user.name} (${user.role}).`);
  }

  function handleLogout(activeProfile) {
    appendLog({
      pengguna: activeProfile.name,
      peran: activeProfile.role,
      aksi: 'logout',
      tabel_terkait: 'pengguna',
      id_data: loggedInUser?.id ?? 'USR-01',
    });
    setLoggedInUser(null);
    setToast(`Logout berhasil untuk ${activeProfile.name}.`);
  }

  function handleAddCustomer({ nama, whatsapp }) {
    const nextNum = String(customers.length + 1).padStart(2, '0');
    const created = { id: `PLG-${nextNum}`, nama, whatsapp };
    setCustomers((prev) => [...prev, created]);
    appendLog({
      pengguna: loggedInUser?.name ?? 'Sinta Maharani',
      peran: loggedInUser?.role ?? 'Kasir',
      aksi: 'tambah_data',
      tabel_terkait: 'pelanggan',
      id_data: created.id,
    });
    return created;
  }

  function handleCreateOrder({
    pelanggan,
    merek,
    catatan_kondisi,
    estimasi_selesai,
    estimasi_jam,
    klaster_layanan,
    sla_terkunci,
    sla_status_label,
    layanan,
    total_tagihan,
    dp,
    photos,
  }) {
    const waktu = getCurrentTimestampLabel();
    const kasirName = loggedInUser?.role === 'Kasir' ? loggedInUser.name : 'Sinta Maharani';
    const nextSeq = String(145 + orders.length).padStart(4, '0');
    const orderId = `ORD-20261208-${nextSeq}`;

    const newOrder = {
      id_pesanan: orderId,
      tanggal_masuk: waktu,
      estimasi_selesai,
      estimasi_jam: estimasi_jam || '17:00 WIB',
      klaster_layanan: klaster_layanan || 'Klaster B · Cuci & Perawatan Reguler',
      sla_terkunci: sla_terkunci ?? true,
      sla_status_label: sla_status_label || (dp >= total_tagihan ? 'Lunas 100% · SLA Terkunci (EDF)' : 'SLA Terkunci (EDF)'),
      status: 'antrean_masuk',
      pelanggan: {
        nama: pelanggan.nama,
        whatsapp: pelanggan.whatsapp,
      },
      sepatu: {
        merek,
        catatan_kondisi,
      },
      kasir: kasirName,
      layanan,
      total_tagihan,
      pembayaran: [
        {
          id: `PAY-${nextSeq}-1`,
          jenis: 'dp',
          jumlah: dp,
          waktu,
          kasir: kasirName,
        },
      ],
      qc: null,
      riwayat_status: [
        {
          id: `RS-${nextSeq}-1`,
          status_lama: null,
          status_baru: 'antrean_masuk',
          waktu,
          pengguna: kasirName,
          peran: 'Kasir',
          kendala_material: '',
        },
      ],
      media: photos.map((p, idx) => ({
        id: `MED-${nextSeq}-IN-${idx + 1}`,
        jenis: 'foto',
        tahap: 'intake',
        sudut: p.sudut,
        waktu,
        pengunggah: `${kasirName} (Kasir)`,
        url: p.url,
      })),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setSelectedOrderId(orderId);
    setLastCreatedOrderId(orderId);
    setSessionExtraRevenue((prev) => prev + dp);
    appendLog({
      pengguna: kasirName,
      peran: 'Kasir',
      aksi: 'tambah_data',
      tabel_terkait: 'pesanan',
      id_data: orderId,
    });
    setActivePage('order-success');
    setToast(`Pesanan ${orderId} berhasil disimpan.`);
  }

  function handleMoveOrderStage(orderId, targetStage, kendalaMaterial = '') {
    const targetOrder = orders.find((o) => o.id_pesanan === orderId);
    if (!targetOrder) return;

    const waktu = getCurrentTimestampLabel();
    const logWaktu = getCurrentLogTimestamp();
    const teknisiName = loggedInUser?.role === 'Teknisi' ? loggedInUser.name : 'Rizky Ramadhan';

    // Aturan F-16: Stok keluar otomatis saat pesanan pertama kali masuk tahap pengerjaan
    const enteringWork =
      targetOrder.status === 'antrean_masuk' &&
      (targetStage === 'proses_cuci' || targetStage === 'repaint_reglue');

    if (enteringWork) {
      const needed = {};
      targetOrder.layanan.forEach((srv) => {
        (recipes[srv.id] ?? []).forEach((item) => {
          needed[item.id_bahan] = (needed[item.id_bahan] || 0) + item.jumlah;
        });
      });

      const insufficient = Object.entries(needed).find(([idBahan, qty]) => {
        const mat = materials.find((m) => m.id === idBahan);
        return mat && mat.stok - qty < 0;
      });

      if (insufficient) {
        const mat = materials.find((m) => m.id === insufficient[0]);
        setToast(`Stok ${mat?.nama ?? insufficient[0]} tidak mencukupi (tidak boleh minus).`);
        return;
      }

      const newMovements = [];
      setMaterials((prev) =>
        prev.map((mat) => {
          const qty = needed[mat.id];
          if (!qty) return mat;
          newMovements.push({
            id: `STK-${Date.now()}-${mat.id}`,
            waktu: logWaktu,
            id_bahan: mat.id,
            nama_bahan: mat.nama,
            satuan: mat.satuan,
            jenis: 'keluar',
            jumlah: qty,
            id_pesanan: orderId,
          });
          return { ...mat, stok: Math.max(0, mat.stok - qty) };
        })
      );
      if (newMovements.length > 0) {
        setStockMovements((prev) => [...newMovements, ...prev]);
      }
    }

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id_pesanan !== orderId) return order;
        return {
          ...order,
          status: targetStage,
          riwayat_status: [
            ...order.riwayat_status,
            {
              id: `RS-${Date.now()}`,
              status_lama: order.status,
              status_baru: targetStage,
              waktu,
              pengguna: teknisiName,
              peran: 'Teknisi',
              kendala_material: kendalaMaterial,
            },
          ],
        };
      })
    );

    appendLog({
      pengguna: teknisiName,
      peran: 'Teknisi',
      aksi: 'ubah_data',
      tabel_terkait: 'riwayat_status',
      id_data: orderId,
    });
    setToast(`Pesanan ${orderId} dipindahkan ke tahap ${targetStage}.`);
  }

  function handleUploadOrderMedia(orderId, { jenis, tahap, sudut, url }) {
    const waktu = getCurrentTimestampLabel();
    const teknisiName = loggedInUser?.role === 'Teknisi' ? loggedInUser.name : 'Rizky Ramadhan';

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id_pesanan !== orderId) return order;
        return {
          ...order,
          media: [
            ...order.media,
            {
              id: `MED-${Date.now()}`,
              jenis,
              tahap,
              sudut,
              waktu,
              pengunggah: `${teknisiName} (Teknisi)`,
              url,
            },
          ],
        };
      })
    );

    appendLog({
      pengguna: teknisiName,
      peran: 'Teknisi',
      aksi: 'tambah_data',
      tabel_terkait: 'media',
      id_data: orderId,
    });
    setToast(`Media ${tahap} (${sudut}) berhasil diunggah ke ${orderId}.`);
  }

  function handleApproveQc(orderId) {
    const waktu = getCurrentTimestampLabel();
    const qcName = loggedInUser?.role === 'QC' ? loggedInUser.name : 'Aulia Putri';

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id_pesanan !== orderId) return order;
        return {
          ...order,
          status: 'selesai',
          qc: {
            hasil: 'disetujui',
            pemeriksa: qcName,
            waktu,
            catatan: 'Hasil pengerjaan disetujui QC.',
          },
          riwayat_status: [
            ...order.riwayat_status,
            {
              id: `RS-${Date.now()}`,
              status_lama: order.status,
              status_baru: 'selesai',
              waktu,
              pengguna: qcName,
              peran: 'QC',
              kendala_material: '',
            },
          ],
        };
      })
    );

    appendLog({
      pengguna: qcName,
      peran: 'QC',
      aksi: 'ubah_data',
      tabel_terkait: 'pemeriksaan_qc',
      id_data: orderId,
    });
    setActivePage('qc-queue');
    setToast(`Pesanan ${orderId} disetujui QC dan berstatus selesai.`);
  }

  function handleRequestQcRevision(orderId, targetStage, catatan) {
    const waktu = getCurrentTimestampLabel();
    const qcName = loggedInUser?.role === 'QC' ? loggedInUser.name : 'Aulia Putri';

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id_pesanan !== orderId) return order;
        return {
          ...order,
          status: targetStage,
          qc: {
            hasil: 'revisi',
            pemeriksa: qcName,
            waktu,
            catatan,
          },
          riwayat_status: [
            ...order.riwayat_status,
            {
              id: `RS-${Date.now()}`,
              status_lama: order.status,
              status_baru: targetStage,
              waktu,
              pengguna: qcName,
              peran: 'QC',
              kendala_material: `Revisi QC: ${catatan}`,
            },
          ],
        };
      })
    );

    appendLog({
      pengguna: qcName,
      peran: 'QC',
      aksi: 'ubah_data',
      tabel_terkait: 'pemeriksaan_qc',
      id_data: orderId,
    });
    setActivePage('qc-queue');
    setToast(`Pesanan ${orderId} dikembalikan untuk revisi ke ${targetStage}.`);
  }

  function handleRecordPayment(orderId, amount) {
    const waktu = getCurrentTimestampLabel();
    const kasirName = loggedInUser?.role === 'Kasir' ? loggedInUser.name : 'Sinta Maharani';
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
              kasir: kasirName,
            },
          ],
        };
      })
    );
    setSessionExtraRevenue((prev) => prev + amount);
    appendLog({
      pengguna: kasirName,
      peran: 'Kasir',
      aksi: 'tambah_data',
      tabel_terkait: 'pembayaran',
      id_data: orderId,
    });
    setToast(`Pelunasan ${formatRupiah(amount)} untuk ${orderId} berhasil dicatat.`);
  }

  function handleConfirmHandover(orderId) {
    const waktu = getCurrentTimestampLabel();
    const kasirName = loggedInUser?.role === 'Kasir' ? loggedInUser.name : 'Sinta Maharani';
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
              pengguna: kasirName,
              peran: 'Kasir',
              kendala_material: '',
            },
          ],
        };
      })
    );
    appendLog({
      pengguna: kasirName,
      peran: 'Kasir',
      aksi: 'ubah_data',
      tabel_terkait: 'pesanan',
      id_data: orderId,
    });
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

    appendLog({
      pengguna: loggedInUser?.name ?? 'Bagas Saputra',
      peran: loggedInUser?.role ?? 'Manajer',
      aksi: 'tambah_data',
      tabel_terkait: 'pergerakan_stok',
      id_data: targetMaterial.id,
    });

    setToast(
      `Stok masuk +${jumlah} ${targetMaterial.satuan} untuk ${targetMaterial.nama} berhasil disimpan.`
    );
  }

  function handleAddMaterial(data) {
    const maxNum = materials.reduce((acc, m) => {
      const n = parseInt(m.id.replace('BHN-', ''), 10);
      return Number.isNaN(n) ? acc : Math.max(acc, n);
    }, 0);
    const nextId = `BHN-${String(maxNum + 1).padStart(2, '0')}`;
    setMaterials((prev) => [...prev, { id: nextId, ...data }]);
    appendLog({
      pengguna: loggedInUser?.name ?? 'Hendra Wijaya',
      peran: loggedInUser?.role ?? 'Admin',
      aksi: 'tambah_data',
      tabel_terkait: 'bahan_baku',
      id_data: nextId,
    });
  }

  function handleUpdateMaterial(id, data) {
    setMaterials((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...data } : m))
    );
    appendLog({
      pengguna: loggedInUser?.name ?? 'Hendra Wijaya',
      peran: loggedInUser?.role ?? 'Admin',
      aksi: 'ubah_data',
      tabel_terkait: 'bahan_baku',
      id_data: id,
    });
  }

  function handleUpdateRecipe(serviceId, items) {
    setRecipes((prev) => ({ ...prev, [serviceId]: items }));
    appendLog({
      pengguna: loggedInUser?.name ?? 'Hendra Wijaya',
      peran: loggedInUser?.role ?? 'Admin',
      aksi: 'ubah_data',
      tabel_terkait: 'layanan_bahan',
      id_data: serviceId,
    });
  }

  function handleAddService(data) {
    const nextNum = String(services.length + 1).padStart(2, '0');
    const nextId = `SRV-${nextNum}`;
    setServices((prev) => [...prev, { id: nextId, ...data }]);
    appendLog({
      pengguna: loggedInUser?.name ?? 'Hendra Wijaya',
      peran: loggedInUser?.role ?? 'Admin',
      aksi: 'tambah_data',
      tabel_terkait: 'layanan',
      id_data: nextId,
    });
  }

  function handleUpdateService(id, data) {
    setServices((prev) =>
      prev.map((srv) => (srv.id === id ? { ...srv, ...data } : srv))
    );
    appendLog({
      pengguna: loggedInUser?.name ?? 'Hendra Wijaya',
      peran: loggedInUser?.role ?? 'Admin',
      aksi: 'ubah_data',
      tabel_terkait: 'layanan',
      id_data: id,
    });
  }

  function handleAddUser(data) {
    const nextNum = String(users.length + 1).padStart(2, '0');
    const nextId = `USR-${nextNum}`;
    setUsers((prev) => [...prev, { id: nextId, ...data }]);
    appendLog({
      pengguna: loggedInUser?.name ?? 'Hendra Wijaya',
      peran: loggedInUser?.role ?? 'Admin',
      aksi: 'tambah_data',
      tabel_terkait: 'pengguna',
      id_data: nextId,
    });
  }

  function handleUpdateUser(id, data) {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...data } : u))
    );
    appendLog({
      pengguna: loggedInUser?.name ?? 'Hendra Wijaya',
      peran: loggedInUser?.role ?? 'Admin',
      aksi: 'ubah_data',
      tabel_terkait: 'pengguna',
      id_data: id,
    });
  }

  function handleToggleUserStatus(id, nextAktif) {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, aktif: nextAktif } : u))
    );
    appendLog({
      pengguna: loggedInUser?.name ?? 'Hendra Wijaya',
      peran: loggedInUser?.role ?? 'Admin',
      aksi: 'ubah_data',
      tabel_terkait: 'pengguna',
      id_data: id,
    });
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

  function openQcComparison(orderId) {
    setQcOrderId(orderId);
    setActivePage('qc-comparison');
  }

  if (!loggedInUser) {
    return (
      <>
        <LoginPage
          users={users}
          onLoginSuccess={handleLoginSuccess}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
        {toast && (
          <div className="toast" role="status">
            <span>{toast}</span>
          </div>
        )}
      </>
    );
  }

  const currentMeta = PAGE_META[activePage] ?? PAGE_META['dashboard-manager'];
  const headerUser = loggedInUser ?? currentMeta.user;
  const successOrder =
    orders.find((o) => o.id_pesanan === lastCreatedOrderId) ??
    orders.find((o) => o.id_pesanan === SAMPLE_ORDER_SUCCESS.id_pesanan) ??
    SAMPLE_ORDER_SUCCESS;

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onSelectPage={setActivePage} />

      <div className="main-area">
        <header className="topbar">
          <h1 className="topbar-title">{currentMeta.title}</h1>

          <div className="topbar-actions">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <ProfileMenu
              user={headerUser}
              onConfirmLogout={() => handleLogout(headerUser)}
            />
          </div>
        </header>

        <main className="page-content">
          {activePage === 'dashboard-manager' && (
            <ManagerDashboardPage
              orders={orders}
              materials={materials}
              sessionExtraRevenue={sessionExtraRevenue}
              theme={theme}
              onGoToRestock={openRestockForMaterial}
            />
          )}
          {activePage === 'orders-list' && (
            <OrdersListPage
              orders={orders}
              onNewOrder={() => setActivePage('new-order')}
              onOpenOrderDetail={openOrderDetail}
            />
          )}
          {activePage === 'new-order' && (
            <NewOrderStepperPage
              customers={customers}
              services={services}
              orders={orders}
              techniciansCount={users.filter((u) => u.peran === 'teknisi' && u.aktif !== false).length}
              onAddCustomer={handleAddCustomer}
              onCreateOrder={handleCreateOrder}
              onNotify={setToast}
              onCancel={() => setActivePage('orders-list')}
            />
          )}
          {activePage === 'order-success' && (
            <OrderSuccessPage
              order={successOrder}
              onNewOrder={() => setActivePage('new-order')}
              onGoToOrders={() => setActivePage('orders-list')}
              onNotify={setToast}
            />
          )}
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
          {activePage === 'daily-cash-recap' && (
            <DailyCashRecapPage
              orders={orders}
              onOpenOrderDetail={openOrderDetail}
            />
          )}
          {activePage === 'kanban-workshop' && (
            <KanbanWorkshopPage
              orders={orders}
              materials={materials}
              recipes={recipes}
              onMoveStage={handleMoveOrderStage}
              onUploadMedia={handleUploadOrderMedia}
            />
          )}
          {activePage === 'qc-queue' && (
            <QcQueuePage
              orders={orders}
              onInspectOrder={openQcComparison}
              onNotify={setToast}
            />
          )}
          {activePage === 'qc-comparison' && (
            <QcComparisonPage
              orders={orders}
              selectedOrderId={qcOrderId}
              onSelectOrder={setQcOrderId}
              onApproveQc={handleApproveQc}
              onRequestRevision={handleRequestQcRevision}
            />
          )}
          {activePage === 'inventory' && (
            <InventoryPage
              materials={materials}
              onGoToStockIn={openRestockForMaterial}
            />
          )}
          {activePage === 'stock-in-history' && (
            <StockInHistoryPage
              materials={materials}
              movements={stockMovements}
              preselectedMaterialId={preselectedMaterialId}
              onAddStockIn={handleAddStockIn}
              onOpenOrderDetail={openOrderDetail}
            />
          )}
          {activePage === 'manage-ingredients' && (
            <ManageIngredientsPage
              materials={materials}
              services={services}
              recipes={recipes}
              onAddMaterial={handleAddMaterial}
              onUpdateMaterial={handleUpdateMaterial}
              onUpdateRecipe={handleUpdateRecipe}
              onNotify={setToast}
            />
          )}
          {activePage === 'manage-services' && (
            <ManageServicesPage
              services={services}
              onAddService={handleAddService}
              onUpdateService={handleUpdateService}
              onNotify={setToast}
            />
          )}
          {activePage === 'manage-users' && (
            <ManageUsersPage
              users={users}
              onAddUser={handleAddUser}
              onUpdateUser={handleUpdateUser}
              onToggleUserStatus={handleToggleUserStatus}
              onNotify={setToast}
            />
          )}
          {activePage === 'activity-log' && <ActivityLogPage logs={activityLogs} />}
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
