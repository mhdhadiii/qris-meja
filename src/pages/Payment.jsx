import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function Payment() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);

  useEffect(() => {
    getOrder();

    const channel = supabase
      .channel("payment-order")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "orders",
          filter: `id=eq.${orderId}`,
        },
        () => {
          getOrder();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [orderId]);

  async function getOrder() {
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("id", orderId)
      .single();

    if (!error) {
      setOrder(data);
      setItems(data.order_items || []);
    }
  }

  if (!order) {
    return (
      <div className="payment-page">
        <div className="payment-card">
          <p>Loading pembayaran...</p>
        </div>
      </div>
    );
  }

  const isPaid = order.payment_status === "paid";

  return (
    <div className="payment-page">
      <div className="payment-card">
        <div className="payment-top">
          <div>
            <p className="mini-label">Pembayaran</p>
            <h1>QRIS Payment</h1>
            <p className="subtitle">
              Pesanan <b>{order.order_code}</b>
            </p>
          </div>

          <div className={isPaid ? "status-badge paid" : "status-badge unpaid"}>
            {isPaid ? "Sudah Dibayar" : "Belum Dibayar"}
          </div>
        </div>

        <div className="payment-summary">
          <div>
            <span>Meja</span>
            <strong>{order.table_code}</strong>
          </div>

          <div>
            <span>Customer</span>
            <strong>{order.customer_name}</strong>
          </div>

          <div>
            <span>Total</span>
            <strong>Rp {order.total_price.toLocaleString("id-ID")}</strong>
          </div>
        </div>

        <div className="qris-area">
          <div className="fake-qris">
            <div className="qr-pattern"></div>
            <div className="qr-center">QRIS</div>
          </div>

          <div className="qris-info">
            <h2>Scan untuk Membayar</h2>
            <p>
              Gunakan aplikasi e-wallet atau mobile banking yang mendukung
              QRIS. Untuk sementara ini masih QRIS simulasi.
            </p>

            <div className="payment-total-box">
              <span>Total Pembayaran</span>
              <strong>Rp {order.total_price.toLocaleString("id-ID")}</strong>
            </div>
          </div>
        </div>

        <div className="order-detail-box">
          <h3>Detail Pesanan</h3>

          {items.map((item) => (
            <div className="payment-item" key={item.id}>
              <span>
                {item.menu_name} x {item.quantity}
              </span>
              <strong>Rp {item.subtotal.toLocaleString("id-ID")}</strong>
            </div>
          ))}
        </div>

        <div className="payment-note">
          <p>
            Status pembayaran akan berubah setelah admin menandai pesanan
            sebagai dibayar.
          </p>
        </div>

        <Link to="/" className="back-home-btn">
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}