import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function login(e) {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert("Login gagal: " + error.message);
      setLoading(false);
      return;
    }

    navigate("/admin/dashboard");
  }

  return (
    <div className="admin-login-page">
      <div className="login-left">
        <div className="login-brand">
          <div className="brand-badge">ADMIN PANEL</div>
          <h1>Monitoring Pesanan QRIS Meja</h1>
          <p>
            Pantau pesanan masuk, status pembayaran, dan progres pesanan
            pelanggan secara real-time.
          </p>
        </div>
      </div>

      <div className="login-right">
        <form onSubmit={login} className="login-card">
          <h2>Login Admin</h2>
          <p>Masukkan akun admin untuk membuka dashboard.</p>

          <label>Email</label>
          <input
            type="email"
            placeholder="admin@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Masukkan password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Memproses..." : "Masuk Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}