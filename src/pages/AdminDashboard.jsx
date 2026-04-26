import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import AdminSidebar from "../components/AdminSidebar";

export default function AdminDashboard() {
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkSession();
    getOrders();

    const channel = supabase
      .channel("orders-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
        },
        () => {
          getOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function checkSession() {
    const { data } = await supabase.auth.getSession();

    if (!data.session) {
      window.location.href = "/admin/login";
    }
  }

  async function getOrders() {
    setLoading(true);

    const { data, error } = await supabase
      .from("orders")
      .select(`
        *,
        order_items (*)
      `)
      .order("created_at", { ascending: false });

    if (!error) {
      setOrders(data || []);
    }

    setLoading(false);
  }

  async function updateOrder(id, field, value) {
    const { error } = await supabase
      .from("orders")
      .update({ [field]: value })
      .eq("id", id);

    if (error) {
      alert("Gagal update status: " + error.message);
    } else {
      getOrders();
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    window.location.href = "/admin/login";
  }

  const filteredOrders = useMemo(() => {
    if (filterStatus === "all") return orders;
    if (filterStatus === "unpaid") {
      return orders.filter((order) => order.payment_status === "unpaid");
    }
    if (filterStatus === "paid") {
      return orders.filter((order) => order.payment_status === "paid");
    }
    return orders.filter((order) => order.order_status === filterStatus);
  }, [orders, filterStatus]);

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const paidOrders = orders.filter(
      (order) => order.payment_status === "paid"
    ).length;
    const pendingOrders = orders.filter(
      (order) => order.order_status === "pending"
    ).length;
    const income = orders
      .filter((order) => order.payment_status === "paid")
      .reduce((sum, order) => sum + order.total_price, 0);

    return {
      totalOrders,
      paidOrders,
      pendingOrders,
      income,
    };
  }, [orders]);

  function getOrderStatusLabel(status) {
    if (status === "pending") return "Menunggu";
    if (status === "processing") return "Diproses";
    if (status === "done") return "Selesai";
    return status;
  }

  return (
    <div className="admin-page">
      <AdminSidebar className="admin-sidebar">
        <div>
          <div className="admin-logo">🍽️</div>
          <h2>QRIS Meja</h2>
          <p>Admin Dashboard</p>
        </div>

        <nav className="admin-nav">
          <button className="active">📦 Pesanan</button>
          <button>🍛 Menu</button>
          <button>🪑 Meja</button>
          <button>⚙️ Setting</button>
        </nav>

        <button className="logout-btn" onClick={logout}>
          Keluar
        </button>
      </AdminSidebar>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <p className="mini-label">Dashboard</p>
            <h1>Monitoring Pesanan</h1>
            <p className="subtitle">
              Pantau pesanan masuk, pembayaran, dan status dapur.
            </p>
          </div>

          <button onClick={getOrders} className="refresh-btn">
            Refresh
          </button>
        </header>

        <section className="stats-grid">
          <div className="stat-card">
            <span>📦</span>
            <div>
              <p>Total Pesanan</p>
              <h2>{stats.totalOrders}</h2>
            </div>
          </div>

          <div className="stat-card">
            <span>💳</span>
            <div>
              <p>Sudah Dibayar</p>
              <h2>{stats.paidOrders}</h2>
            </div>
          </div>

          <div className="stat-card">
            <span>⏳</span>
            <div>
              <p>Menunggu</p>
              <h2>{stats.pendingOrders}</h2>
            </div>
          </div>

          <div className="stat-card">
            <span>💰</span>
            <div>
              <p>Pendapatan Dibayar</p>
              <h2>Rp {stats.income.toLocaleString("id-ID")}</h2>
            </div>
          </div>
        </section>

        <section className="filter-bar">
          <button
            className={filterStatus === "all" ? "active" : ""}
            onClick={() => setFilterStatus("all")}
          >
            Semua
          </button>

          <button
            className={filterStatus === "unpaid" ? "active" : ""}
            onClick={() => setFilterStatus("unpaid")}
          >
            Belum Bayar
          </button>

          <button
            className={filterStatus === "paid" ? "active" : ""}
            onClick={() => setFilterStatus("paid")}
          >
            Dibayar
          </button>

          <button
            className={filterStatus === "pending" ? "active" : ""}
            onClick={() => setFilterStatus("pending")}
          >
            Menunggu
          </button>

          <button
            className={filterStatus === "processing" ? "active" : ""}
            onClick={() => setFilterStatus("processing")}
          >
            Diproses
          </button>

          <button
            className={filterStatus === "done" ? "active" : ""}
            onClick={() => setFilterStatus("done")}
          >
            Selesai
          </button>
        </section>

        <section className="orders-section">
          {loading ? (
            <div className="admin-empty">Mengambil data pesanan...</div>
          ) : filteredOrders.length === 0 ? (
            <div className="admin-empty">Belum ada pesanan pada filter ini.</div>
          ) : (
            filteredOrders.map((order) => (
              <div className="admin-order-card" key={order.id}>
                <div className="order-card-top">
                  <div>
                    <h2>{order.order_code}</h2>
                    <p>
                      Meja <b>{order.table_code}</b> · {order.customer_name}
                    </p>
                  </div>

                  <div className="order-badges">
                    <span
                      className={
                        order.payment_status === "paid"
                          ? "status-badge paid"
                          : "status-badge unpaid"
                      }
                    >
                      {order.payment_status === "paid"
                        ? "Dibayar"
                        : "Belum Bayar"}
                    </span>

                    <span className={`status-badge ${order.order_status}`}>
                      {getOrderStatusLabel(order.order_status)}
                    </span>
                  </div>
                </div>

                <div className="admin-order-items">
                  {order.order_items?.map((item) => (
                    <div key={item.id}>
                      <span>
                        {item.menu_name} x {item.quantity}
                      </span>
                      <strong>
                        Rp {item.subtotal.toLocaleString("id-ID")}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="admin-order-bottom">
                  <div>
                    <p>Total</p>
                    <h3>Rp {order.total_price.toLocaleString("id-ID")}</h3>
                  </div>

                  <div className="admin-actions">
                    <button
                      onClick={() =>
                        updateOrder(order.id, "payment_status", "paid")
                      }
                    >
                      Tandai Dibayar
                    </button>

                    <button
                      onClick={() =>
                        updateOrder(order.id, "order_status", "processing")
                      }
                    >
                      Proses
                    </button>

                    <button
                      onClick={() =>
                        updateOrder(order.id, "order_status", "done")
                      }
                    >
                      Selesai
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </section>
      </main>
    </div>
  );
}