import { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { supabase } from "../lib/supabase";
import AdminSidebar from "../components/AdminSidebar";

const appUrl = (
  import.meta.env.VITE_APP_URL || window.location.origin
).replace(/\/$/, "");

export default function TableQRCode() {
  const [tables, setTables] = useState([]);
  const [form, setForm] = useState({
    table_code: "",
    table_name: "",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkSession();
    getTables();
  }, []);

  async function checkSession() {
    const { data } = await supabase.auth.getSession();

    if (!data.session) {
      window.location.href = "/admin/login";
    }
  }

  async function getTables() {
    setLoading(true);

    const { data, error } = await supabase
      .from("tables")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      alert("Gagal mengambil data meja: " + error.message);
    } else {
      setTables(data || []);
    }

    setLoading(false);
  }

  function getTableUrl(tableCode) {
    return `${appUrl}/table/${tableCode}`;
  }

  async function addTable(e) {
    e.preventDefault();

    if (!form.table_code || !form.table_name) {
      alert("Kode meja dan nama meja wajib diisi.");
      return;
    }

    const { error } = await supabase.from("tables").insert({
      table_code: form.table_code.toUpperCase(),
      table_name: form.table_name,
    });

    if (error) {
      alert("Gagal menambah meja: " + error.message);
    } else {
      setForm({
        table_code: "",
        table_name: "",
      });
      getTables();
    }
  }

  async function deleteTable(tableId) {
    const yakin = window.confirm("Yakin ingin menghapus meja ini?");

    if (!yakin) return;

    const { error } = await supabase
      .from("tables")
      .delete()
      .eq("id", tableId);

    if (error) {
      alert("Gagal menghapus meja: " + error.message);
    } else {
      getTables();
    }
  }

  function downloadQR(table) {
    const canvas = document.querySelector(`#qr-${table.id} canvas`);

    if (!canvas) {
      alert("QR Code tidak ditemukan.");
      return;
    }

    const pngUrl = canvas
      .toDataURL("image/png")
      .replace("image/png", "image/octet-stream");

    const downloadLink = document.createElement("a");
    downloadLink.href = pngUrl;
    downloadLink.download = `QR-${table.table_code}.png`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  }

  function printQR() {
    window.print();
  }

  return (
    <div className="admin-page">
      <AdminSidebar />

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <p className="mini-label">QR Meja</p>
            <h1>Generate QR Code Meja</h1>
            <p className="subtitle">
              QR ini berisi link pemesanan berdasarkan kode meja.
            </p>
          </div>

          <button onClick={printQR} className="refresh-btn">
            Print Semua QR
          </button>
        </header>

        <section className="admin-content-card no-print">
          <h2>Tambah Meja Baru</h2>

          <form onSubmit={addTable} className="table-form">
            <div>
              <label>Kode Meja</label>
              <input
                type="text"
                placeholder="Contoh: M05"
                value={form.table_code}
                onChange={(e) =>
                  setForm({
                    ...form,
                    table_code: e.target.value,
                  })
                }
              />
            </div>

            <div>
              <label>Nama Meja</label>
              <input
                type="text"
                placeholder="Contoh: Meja 5"
                value={form.table_name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    table_name: e.target.value,
                  })
                }
              />
            </div>

            <button type="submit">Tambah Meja</button>
          </form>
        </section>

        <section className="qr-print-area">
          {loading ? (
            <div className="admin-empty">Mengambil data meja...</div>
          ) : tables.length === 0 ? (
            <div className="admin-empty">Belum ada meja.</div>
          ) : (
            <div className="qr-grid">
              {tables.map((table) => (
                <div className="qr-card" key={table.id}>
                  <div className="qr-heading">
                    <h2>{table.table_name}</h2>
                    <p>{table.table_code}</p>
                  </div>

                  <div id={`qr-${table.id}`} className="qr-box">
                    <QRCodeCanvas
                      value={getTableUrl(table.table_code)}
                      size={190}
                      includeMargin={true}
                    />
                  </div>

                  <p className="qr-url">
                    {getTableUrl(table.table_code)}
                  </p>

                  <div className="qr-actions no-print">
                    <button onClick={() => downloadQR(table)}>
                      Download QR
                    </button>

                    <button
                      className="danger-btn"
                      onClick={() => deleteTable(table.id)}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}