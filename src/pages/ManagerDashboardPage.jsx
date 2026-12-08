import { useMemo, useState } from 'react';
import {
  AlertTriangleIcon,
  ClockIcon,
  InboxIcon,
  PackagePlusIcon,
  TrendingUpIcon,
  WalletIcon,
} from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';
import {
  DASHBOARD_REVENUE_SERIES,
  TECHNICIAN_PERFORMANCE,
  formatRupiah,
} from '../data/mockData';

const ALL_STATUSES = [
  'antrean_masuk',
  'proses_cuci',
  'repaint_reglue',
  'inspeksi_qc',
  'selesai',
  'diserahkan',
];

function formatCompactRupiah(amount) {
  if (amount >= 1000000) {
    return `Rp ${(amount / 1000000).toFixed(2).replace('.', ',')} jt`;
  }
  if (amount >= 1000) {
    return `Rp ${Math.round(amount / 1000)} rb`;
  }
  return formatRupiah(amount);
}

export function ManagerDashboardPage({
  orders,
  materials,
  sessionExtraRevenue = 0,
  onGoToRestock,
}) {
  const [revenuePeriod, setRevenuePeriod] = useState('harian'); // 'harian' | 'mingguan'
  const [simulateEmpty, setSimulateEmpty] = useState(false);

  const revenueSeries = useMemo(() => {
    if (simulateEmpty) return [];
    const base = DASHBOARD_REVENUE_SERIES[revenuePeriod] ?? [];
    return base.map((item, idx) => {
      const isLast = idx === base.length - 1;
      if (!isLast || sessionExtraRevenue <= 0) return item;
      return {
        ...item,
        omzet: item.omzet + sessionExtraRevenue,
        transaksi: item.transaksi + 1,
      };
    });
  }, [revenuePeriod, sessionExtraRevenue, simulateEmpty]);

  const todayRevenue = useMemo(() => {
    if (simulateEmpty) return 0;
    const lastDay = DASHBOARD_REVENUE_SERIES.harian[DASHBOARD_REVENUE_SERIES.harian.length - 1];
    return (lastDay?.omzet ?? 0) + sessionExtraRevenue;
  }, [sessionExtraRevenue, simulateEmpty]);

  const weeklyRevenue = useMemo(() => {
    if (simulateEmpty) return 0;
    const sum = DASHBOARD_REVENUE_SERIES.harian.reduce((acc, item) => acc + item.omzet, 0);
    return sum + sessionExtraRevenue;
  }, [sessionExtraRevenue, simulateEmpty]);

  const activeOrdersCount = useMemo(() => {
    if (simulateEmpty) return 0;
    return orders.filter((order) => order.status !== 'diserahkan').length;
  }, [orders, simulateEmpty]);

  const lowStockMaterials = useMemo(() => {
    if (simulateEmpty) return [];
    return materials.filter((mat) => mat.stok <= mat.batas_minimum);
  }, [materials, simulateEmpty]);

  const statusCounts = useMemo(() => {
    const counts = Object.fromEntries(ALL_STATUSES.map((st) => [st, 0]));
    if (simulateEmpty) return counts;
    for (const order of orders) {
      if (counts[order.status] !== undefined) {
        counts[order.status] += 1;
      }
    }
    return counts;
  }, [orders, simulateEmpty]);

  const topServices = useMemo(() => {
    if (simulateEmpty) return [];
    const map = new Map();
    for (const order of orders) {
      for (const srv of order.layanan) {
        const prev = map.get(srv.nama) ?? { nama: srv.nama, jumlah: 0, total: 0 };
        map.set(srv.nama, {
          nama: srv.nama,
          jumlah: prev.jumlah + 1,
          total: prev.total + srv.harga,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.jumlah - a.jumlah || b.total - a.total);
  }, [orders, simulateEmpty]);

  const maxChartOmzet = useMemo(
    () => Math.max(1, ...revenueSeries.map((item) => item.omzet)),
    [revenueSeries]
  );

  const maxServiceCount = useMemo(
    () => Math.max(1, ...topServices.map((item) => item.jumlah)),
    [topServices]
  );

  const totalOrdersCount = simulateEmpty ? 0 : orders.length;

  return (
    <>
      {/* Header + 4 Kartu KPI */}
      <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div className="page-header-block">
          <div>
            <h2 className="page-heading">Dashboard Manajer</h2>
            <p className="page-subheading">
              Ringkasan omzet harian &amp; mingguan, pesanan aktif, layanan terlaris, performa teknisi, dan stok menipis
            </p>
          </div>

          <button
            type="button"
            className={`btn btn-sm ${simulateEmpty ? 'btn-secondary' : 'btn-outline'}`}
            onClick={() => setSimulateEmpty((prev) => !prev)}
          >
            {simulateEmpty ? 'Tampilkan Data' : 'Simulasikan Kosong'}
          </button>
        </div>

        <div className="kpi-grid-4">
          <div className="kpi-card is-powder">
            <div className="kpi-icon-circle">
              <WalletIcon size={22} />
            </div>
            <div>
              <div className="kpi-label">Omzet Hari Ini</div>
              <div className="kpi-value-md">{formatRupiah(todayRevenue)}</div>
              <div className="kpi-subtext">
                {simulateEmpty ? 'Belum ada transaksi' : '08 Des 2026'}
              </div>
            </div>
          </div>

          <div className="kpi-card is-success">
            <div className="kpi-icon-circle" style={{ color: 'var(--color-success-text)' }}>
              <TrendingUpIcon size={22} />
            </div>
            <div>
              <div className="kpi-label">Omzet Minggu Ini</div>
              <div className="kpi-value-md">{formatRupiah(weeklyRevenue)}</div>
              <div className="kpi-subtext">
                {simulateEmpty ? 'Belum ada transaksi' : '7 hari terakhir'}
              </div>
            </div>
          </div>

          <div className="kpi-card is-bone">
            <div className="kpi-icon-circle">
              <ClockIcon size={22} />
            </div>
            <div>
              <div className="kpi-label">Pesanan Aktif</div>
              <div className="kpi-value-md">{activeOrdersCount}</div>
              <div className="kpi-subtext">
                {simulateEmpty ? '0 pesanan diproses' : `Dari total ${totalOrdersCount} pesanan`}
              </div>
            </div>
          </div>

          <div className={`kpi-card ${lowStockMaterials.length > 0 ? 'is-danger' : 'is-success'}`}>
            <div
              className="kpi-icon-circle"
              style={{
                color:
                  lowStockMaterials.length > 0
                    ? 'var(--color-danger-text)'
                    : 'var(--color-success-text)',
              }}
            >
              <AlertTriangleIcon size={22} />
            </div>
            <div>
              <div className="kpi-label">Bahan Menipis</div>
              <div className="kpi-value-md">{lowStockMaterials.length}</div>
              <div className="kpi-subtext">
                {simulateEmpty
                  ? 'Belum ada data stok'
                  : lowStockMaterials.length > 0
                    ? 'Perlu segera restok'
                    : 'Semua stok aman'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {simulateEmpty ? (
        <section className="card">
          <div className="empty-state">
            <div className="empty-icon">
              <InboxIcon />
            </div>
            <h3>Belum ada data operasional</h3>
            <p className="page-subheading" style={{ maxWidth: '440px' }}>
              Grafik omzet, layanan terlaris, rata-rata durasi teknisi, status pesanan, dan peringatan stok akan muncul secara otomatis setelah transaksi tercatat.
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSimulateEmpty(false)}
            >
              Tampilkan Data Dashboard
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Baris 2: Grafik Omzet + Jumlah Pesanan per Status */}
          <div className="two-col-weighted">
            {/* Grafik Omzet (Toggle Harian / Mingguan) */}
            <section className="card bar-chart-wrap">
              <div className="section-card-header" style={{ marginBottom: 0 }}>
                <div>
                  <h3 className="section-card-title">Grafik Omzet</h3>
                  <p style={{ fontSize: '12.5px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                    {revenuePeriod === 'harian'
                      ? 'Total pembayaran DP & pelunasan per hari (7 hari terakhir)'
                      : 'Total pembayaran DP & pelunasan per minggu (4 minggu terakhir)'}
                  </p>
                </div>

                <div className="tab-group" role="tablist" aria-label="Periode Grafik Omzet">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={revenuePeriod === 'harian'}
                    className={`tab-btn ${revenuePeriod === 'harian' ? 'is-active' : ''}`}
                    onClick={() => setRevenuePeriod('harian')}
                  >
                    Harian
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={revenuePeriod === 'mingguan'}
                    className={`tab-btn ${revenuePeriod === 'mingguan' ? 'is-active' : ''}`}
                    onClick={() => setRevenuePeriod('mingguan')}
                  >
                    Mingguan
                  </button>
                </div>
              </div>

              <div className="bar-chart-grid" role="img" aria-label="Grafik batang omzet">
                {revenueSeries.map((item, idx) => {
                  const heightPct = Math.max(8, Math.round((item.omzet / maxChartOmzet) * 100));
                  const isLatest = idx === revenueSeries.length - 1;
                  return (
                    <div key={item.label} className="bar-col" title={`${item.label}: ${formatRupiah(item.omzet)} (${item.transaksi} transaksi)`}>
                      <span className="bar-value-top">{formatCompactRupiah(item.omzet)}</span>
                      <div className="bar-track-vertical">
                        <div
                          className={`bar-rect ${isLatest ? 'is-highlight' : ''}`}
                          style={{ height: `${heightPct}%` }}
                        />
                      </div>
                      <span className="bar-label">{item.label}</span>
                      <span className="bar-sub">{item.transaksi} trx</span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Jumlah Pesanan per Status */}
            <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="section-card-header" style={{ marginBottom: 0 }}>
                <h3 className="section-card-title">Jumlah Pesanan per Status</h3>
                <span className="badge badge-bone">{totalOrdersCount} total</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {ALL_STATUSES.map((status) => {
                  const count = statusCounts[status] ?? 0;
                  const pct = totalOrdersCount > 0 ? Math.round((count / totalOrdersCount) * 100) : 0;
                  return (
                    <div key={status} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <StatusBadge status={status} />
                        <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--color-royal-blue)' }}>
                          {count} pesanan{' '}
                          <span style={{ fontWeight: 500, color: 'var(--color-text-muted)' }}>
                            ({pct}%)
                          </span>
                        </span>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Baris 3: Layanan Terlaris + Rata-rata Durasi per Teknisi */}
          <div className="two-col-grid">
            {/* Layanan Terlaris */}
            <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="section-card-header" style={{ marginBottom: 0 }}>
                <h3 className="section-card-title">Layanan Terlaris</h3>
                <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  Berdasarkan jumlah pemesanan
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {topServices.map((srv, index) => {
                  const pct = Math.round((srv.jumlah / maxServiceCount) * 100);
                  return (
                    <div key={srv.nama} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span
                            className="badge badge-antrean"
                            style={{ padding: '2px 8px', fontSize: '11px' }}
                          >
                            #{index + 1}
                          </span>
                          <strong style={{ fontSize: '13.5px' }}>{srv.nama}</strong>
                        </div>
                        <span style={{ fontSize: '12.5px', color: 'var(--color-text-muted)' }}>
                          <strong style={{ color: 'var(--color-royal-blue)' }}>{srv.jumlah}x</strong> ·{' '}
                          {formatRupiah(srv.total)}
                        </span>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Rata-rata Durasi per Teknisi */}
            <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="section-card-header" style={{ marginBottom: 0 }}>
                <h3 className="section-card-title">Rata-rata Durasi per Teknisi</h3>
                <span style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                  Dari riwayat perpindahan status
                </span>
              </div>

              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Teknisi</th>
                      <th>Pesanan Selesai</th>
                      <th style={{ textAlign: 'right' }}>Rata-rata Durasi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TECHNICIAN_PERFORMANCE.map((tech) => (
                      <tr key={tech.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{tech.nama}</div>
                          <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                            {tech.spesialisasi}
                          </div>
                        </td>
                        <td>
                          <span className="badge badge-bone">{tech.pesanan_selesai} sepatu</span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <strong style={{ color: 'var(--color-royal-blue)' }}>
                            {tech.rata_durasi_jam} jam
                          </strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Baris 4: Panel Stok Menipis */}
          <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="section-card-header" style={{ marginBottom: 0 }}>
              <div>
                <h3 className="section-card-title">Panel Stok Menipis</h3>
                <p style={{ fontSize: '12.5px', color: 'var(--color-text-muted)', marginTop: '2px' }}>
                  Bahan baku dengan stok saat ini kurang dari atau sama dengan batas minimum
                </p>
              </div>
              <span className={`badge ${lowStockMaterials.length > 0 ? 'badge-danger' : 'badge-selesai'}`}>
                {lowStockMaterials.length} bahan menipis
              </span>
            </div>

            {lowStockMaterials.length === 0 ? (
              <div
                style={{
                  backgroundColor: 'var(--color-success-bg)',
                  color: 'var(--color-success-text)',
                  borderRadius: 'var(--radius-md)',
                  padding: '16px 18px',
                  fontSize: '13.5px',
                  fontWeight: 600,
                }}
              >
                Semua stok bahan baku saat ini berada di atas batas minimum.
              </div>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Bahan Baku</th>
                      <th>Stok Saat Ini</th>
                      <th>Batas Minimum</th>
                      <th>Indikator</th>
                      <th>Status</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockMaterials.map((mat) => {
                      const pct = Math.min(100, Math.round((mat.stok / Math.max(1, mat.batas_minimum)) * 100));
                      return (
                        <tr key={mat.id}>
                          <td style={{ fontWeight: 600 }}>{mat.nama}</td>
                          <td>
                            <strong style={{ color: 'var(--color-danger-text)' }}>
                              {mat.stok} {mat.satuan}
                            </strong>
                          </td>
                          <td>
                            {mat.batas_minimum} {mat.satuan}
                          </td>
                          <td style={{ minWidth: '140px' }}>
                            <div className="progress-track">
                              <div className="progress-fill is-danger" style={{ width: `${pct}%` }} />
                            </div>
                          </td>
                          <td>
                            <span className="badge badge-danger">Menipis</span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => onGoToRestock(mat.id)}
                            >
                              <PackagePlusIcon size={14} />
                              Tambah Stok
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
