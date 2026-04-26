import { NavLink } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function AdminSidebar() {
  async function logout() {
    await supabase.auth.signOut();
    window.location.href = "/admin/login";
  }

  return (
    <aside className="admin-sidebar">
      <div>
        <div className="admin-logo">🍽️</div>
        <h2>QRIS Meja</h2>
        <p>Admin Dashboard</p>

        <nav className="admin-nav">
          <NavLink to="/admin/dashboard">
            📦 Pesanan
          </NavLink>

          <NavLink to="/admin/menu">
            🍛 Kelola Menu
          </NavLink>

          <NavLink to="/admin/qr-meja">
            🪑 QR Meja
          </NavLink>
        </nav>
      </div>

      <button className="logout-btn" onClick={logout}>
        Keluar
      </button>
    </aside>
  );
}