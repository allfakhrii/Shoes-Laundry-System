import { useMemo, useState } from 'react';
import {
  CheckCircleIcon,
  InboxIcon,
  ReceiptIcon,
  TrendingUpIcon,
  WalletIcon,
} from '../components/Icons';
import { INITIAL_ORDERS, formatRupiah } from '../data/mockData';

const MONTH_MAP = {
  jan: '01',
  feb: '02',
  mar: '03',
  apr: '04',
  mei: '05',
  jun: '06',
  jul: '07',
  agu: '08',
  ags: '08',
  sep: '09',
  okt: '10',
  nov: '11',
  des: '12',
};

function parseDisplayDateToISO(waktuStr) {
  const match = String(waktuStr || '').match(/^(\d{2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (!match) return '2026-12-08';
  const day = match[1];
  const month = MONTH_MAP[match[2].toLowerCase().slice(0, 3)] ?? '12';
  const year = match[3];
  return `${year}-${month}-${day}`;
}

export function DailyCashRecapPage({
  orders = INITIAL_ORDERS,
  onOpenOrderDetail,
}) {
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2026-12-08');
  const [simulateEmpty, setSimulateEmpty] = useState(false);

  const allTransactions = useMemo(() => {
    const list = [];
    orders.forEach((order) => {
      (order.pembayaran ?? []).forEach((pay) => {
        list.push({
          id: pay.id,
          waktu: pay.waktu,
          tanggalISO: parseDisplayDateToISO(pay.waktu),
          id_pesanan: order.id_pesanan,
          jenis: pay.jenis,
          jumlah: pay.jumlah,
          kasir: pay.kasir,
        });
      });
    });

    return list.sort((a, b) => {
      if (a.tanggalISO !== b.tanggalISO) return b.tanggalISO.localeCompare(a.tanggalISO);
      return b.waktu.localeCompare(a.waktu);
    });
  }, [orders]);

  const filteredTransactions = useMemo(() => {
    if (simulateEmpty) return [];
    return allTransactions.filter((trx) => {
      if (startDate && trx.tanggalISO < startDate) return false;
      if (endDate && trx.tanggalISO > endDate) return false;
      return true;
    });
  }, [allTransactions, startDate, endDate, simulateEmpty]);

  const summary = useMemo(() => {
    let totalDp = 0;
    let totalPelunasan = 0;

    filteredTransactions.forEach((trx) => {
      if (trx.jenis === 'dp') {
        totalDp += trx.jumlah;
      } else {
        totalPelunasan += trx.jumlah;
      }
    });

    return {
      totalDp,
      totalPelunasan,
      kasMasuk: totalDp + totalPelunasan,
      jumlahTransaksi: filteredTransactions.length,
    };
  }, [filteredTransactions]);

  function setTodayFilter() {
    setStartDate('2026-12-08');
    setEndDate('2026-12-08');
    setSimulateEmpty(false);
  }

  function resetFilter() {
    setStartDate('2026-12-01');
    setEndDate('2026-12-08');
    setSimulateEmpty(false);
  }

  return (
    <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="page-header-block">
        <div>
          <h2 className="page-heading">Rekap Kas Harian</h2>
          <p className="page-subheading">
            Ringkasan penerimaan DP, pelunasan, dan rincian transaksi kasir
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={setTodayFilter}>
            Hari Ini (08 Des)
          </button>
          <button
            type="button"
            className={`btn btn-sm ${simulateEmpty ? 'btn-secondary' : 'btn-outline'}`}
            onClick={() => setSimulateEmpty((prev) => !prev)}
          >
            {simulateEmpty ? 'Tampilkan Transaksi' : 'Simulasikan Kosong'}
          </button>
        </div>
      </div>

      <div className="kpi-grid-4">
        <div className="kpi-stat-card is-powder">
          <div className="kpi-stat-top">
            <span className="kpi-stat-label">Total DP</span>
            <span className="kpi-stat-icon">
              <WalletIcon size={18} />
            </span>
          </div>
          <div className="kpi-stat-value">{formatRupiah(summary.totalDp)}</div>
          <div className="kpi-stat-sub">Pembayaran uang muka</div>
        </div>

        <div className="kpi-stat-card is-bone">
          <div className="kpi-stat-top">
            <span className="kpi-stat-label">Pelunasan</span>
            <span className="kpi-stat-icon">
              <CheckCircleIcon size={18} />
            </span>
          </div>
          <div className="kpi-stat-value">{formatRupiah(summary.totalPelunasan)}</div>
          <div className="kpi-stat-sub">Pembayaran sisa tagihan</div>
        </div>

        <div className="kpi-stat-card is-success">
          <div className="kpi-stat-top">
            <span className="kpi-stat-label">Kas Masuk</span>
            <span className="kpi-stat-icon">
              <TrendingUpIcon size={18} />
            </span>
          </div>
          <div className="kpi-stat-value">{formatRupiah(summary.kasMasuk)}</div>
          <div className="kpi-stat-sub">Total DP + Pelunasan</div>
        </div>

        <div className="kpi-stat-card">
          <div className="kpi-stat-top">
            <span className="kpi-stat-label">Jumlah Transaksi</span>
            <span className="kpi-stat-icon">
              <ReceiptIcon size={18} />
            </span>
          </div>
          <div className="kpi-stat-value">{summary.jumlahTransaksi}</div>
          <div className="kpi-stat-sub">Transaksi tercatat</div>
        </div>
      </div>

      <div
        style={{
          backgroundColor: 'var(--color-bone-soft)',
          borderRadius: 'var(--radius-md)',
          padding: '14px 16px',
          border: '1px solid rgba(22, 38, 96, 0.06)',
        }}
      >
        <div className="filter-bar">
          <div className="form-group">
            <label className="form-label" htmlFor="cash-start">Dari Tanggal</label>
            <input
              id="cash-start"
              type="date"
              className="input"
              value={startDate}
              onChange={(e) => {
                setSimulateEmpty(false);
                setStartDate(e.target.value);
              }}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="cash-end">Sampai Tanggal</label>
            <input
              id="cash-end"
              type="date"
              className="input"
              value={endDate}
              onChange={(e) => {
                setSimulateEmpty(false);
                setEndDate(e.target.value);
              }}
            />
          </div>

          <button type="button" className="btn btn-outline" onClick={resetFilter}>
            Reset Rentang
          </button>
        </div>
      </div>

      {filteredTransactions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <InboxIcon />
          </div>
          <h3>Tidak ada transaksi</h3>
          <p className="page-subheading">
            Belum ada pembayaran DP maupun pelunasan pada rentang tanggal yang dipilih.
          </p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilter}>
            Tampilkan Semua Transaksi
          </button>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>ID Pesanan</th>
                <th>Jenis</th>
                <th>Jumlah</th>
                <th>Kasir</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((trx) => (
                <tr key={trx.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{trx.waktu}</td>
                  <td>
                    {onOpenOrderDetail ? (
                      <button
                        type="button"
                        onClick={() => onOpenOrderDetail(trx.id_pesanan)}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          padding: 0,
                          color: 'var(--color-royal-blue)',
                          fontWeight: 700,
                          cursor: 'pointer',
                          textDecoration: 'underline',
                        }}
                      >
                        {trx.id_pesanan}
                      </button>
                    ) : (
                      <strong style={{ color: 'var(--color-royal-blue)' }}>{trx.id_pesanan}</strong>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${trx.jenis === 'dp' ? 'badge-antrean' : 'badge-selesai'}`}>
                      {trx.jenis === 'dp' ? 'DP' : 'Pelunasan'}
                    </span>
                  </td>
                  <td style={{ fontWeight: 700 }}>{formatRupiah(trx.jumlah)}</td>
                  <td>{trx.kasir}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
