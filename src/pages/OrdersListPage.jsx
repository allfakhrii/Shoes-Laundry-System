import { useMemo, useState } from 'react';
import { InboxIcon, PlusCircleIcon, SearchIcon } from '../components/Icons';
import { ORDER_STATUS_MAP, StatusBadge } from '../components/StatusBadge';
import { INITIAL_ORDERS, createShoePhotoDataUrl, formatRupiah } from '../data/mockData';

const STATUS_KEYS = Object.keys(ORDER_STATUS_MAP);

export function OrdersListPage({
  orders = INITIAL_ORDERS,
  onNewOrder,
  onOpenOrderDetail,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('semua');

  const statusCounts = useMemo(() => {
    const counts = { semua: orders.length };
    STATUS_KEYS.forEach((k) => {
      counts[k] = 0;
    });
    orders.forEach((o) => {
      if (counts[o.status] !== undefined) counts[o.status] += 1;
    });
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'semua' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.id_pesanan.toLowerCase().includes(q) ||
        order.pelanggan.nama.toLowerCase().includes(q) ||
        order.sepatu.merek.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  return (
    <section className="card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <div className="page-header-block">
        <div>
          <h2 className="page-heading">Daftar Pesanan</h2>
          <p className="page-subheading">
            Pantau seluruh pesanan sepatu berdasarkan pencarian dan 6 tahap status
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={onNewOrder}>
          <PlusCircleIcon size={16} />
          + Pesanan Baru
        </button>
      </div>

      <div className="input-with-icon" style={{ maxWidth: '420px' }}>
        <span className="input-icon-left">
          <SearchIcon />
        </span>
        <input
          type="search"
          className="input has-left-icon"
          placeholder="Cari ID pesanan, nama pelanggan, atau merek..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="chip-list">
        <button
          type="button"
          className={`chip-btn ${statusFilter === 'semua' ? 'is-active' : ''}`}
          onClick={() => setStatusFilter('semua')}
        >
          Semua ({statusCounts.semua})
        </button>
        {STATUS_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            className={`chip-btn ${statusFilter === key ? 'is-active' : ''}`}
            onClick={() => setStatusFilter(key)}
          >
            {ORDER_STATUS_MAP[key].label} ({statusCounts[key]})
          </button>
        ))}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <InboxIcon />
          </div>
          <h3>Hasil pencarian kosong</h3>
          <p className="page-subheading">
            Tidak ada pesanan yang cocok dengan pencarian atau filter status yang dipilih.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearch('');
              setStatusFilter('semua');
            }}
          >
            Reset Pencarian
          </button>
        </div>
      ) : (
        <div className="orders-card-grid">
          {filteredOrders.map((order) => {
            const paid = (order.pembayaran ?? []).reduce((sum, p) => sum + p.jumlah, 0);
            const remaining = Math.max(0, order.total_tagihan - paid);
            const thumb =
              order.media?.find((m) => m.tahap === 'intake')?.url ??
              createShoePhotoDataUrl({ merek: order.sepatu.merek, tahap: 'intake', sudut: 'Depan' });

            return (
              <article
                key={order.id_pesanan}
                className="order-card"
                onClick={() => onOpenOrderDetail(order.id_pesanan)}
                style={{ cursor: 'pointer' }}
              >
                <div className="order-card-thumb">
                  <img src={thumb} alt={order.sepatu.merek} />
                </div>

                <div className="order-card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                    <strong style={{ fontSize: '12.5px', color: 'var(--color-text-brand)' }}>
                      {order.id_pesanan}
                    </strong>
                    <StatusBadge status={order.status} />
                  </div>

                  <h3 style={{ fontSize: '15.5px' }}>{order.sepatu.merek}</h3>
                  <div style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                    {order.pelanggan.nama} · {order.pelanggan.whatsapp}
                  </div>
                </div>

                <div className="order-card-footer">
                  <span style={{ color: 'var(--color-text-muted)' }}>
                    Est: <strong>{order.estimasi_selesai}</strong>
                  </span>
                  {remaining === 0 ? (
                    <span className="badge badge-selesai">Lunas</span>
                  ) : (
                    <strong style={{ color: 'var(--color-text-brand)' }}>
                      Sisa: {formatRupiah(remaining)}
                    </strong>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
