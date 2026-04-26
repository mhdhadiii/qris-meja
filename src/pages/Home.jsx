import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="app-bg">
      <div className="hero-container">
        <div className="hero-card">
          <div className="brand-badge">QRIS MEJA</div>

          <h1>Sistem Pemesanan Makanan per Meja</h1>

          <p className="hero-text">
            Customer cukup scan QR di meja, pilih menu, checkout, lalu admin
            bisa memantau pesanan secara langsung dari dashboard.
          </p>

          <div className="quick-links">
            <Link to="/table/M01" className="quick-card">
              <span className="quick-icon">🍽️</span>
              <div>
                <h3>Meja 1</h3>
                <p>Simulasi pemesanan customer</p>
              </div>
            </Link>

            <Link to="/table/M02" className="quick-card">
              <span className="quick-icon">☕</span>
              <div>
                <h3>Meja 2</h3>
                <p>Scan QR meja kedua</p>
              </div>
            </Link>

            <Link to="/table/M03" className="quick-card">
              <span className="quick-icon">🍜</span>
              <div>
                <h3>Meja 3</h3>
                <p>Pesan makanan dan minuman</p>
              </div>
            </Link>

            <Link to="/admin/login" className="quick-card admin-card">
              <span className="quick-icon">📊</span>
              <div>
                <h3>Login Admin</h3>
                <p>Monitoring pesanan masuk</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}