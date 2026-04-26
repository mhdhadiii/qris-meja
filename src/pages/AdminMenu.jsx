import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import AdminSidebar from "../components/AdminSidebar";

const initialForm = {
  name: "",
  description: "",
  price: "",
  category: "",
  image_url: "",
  is_available: true,
};

export default function AdminMenu() {
  const [menus, setMenus] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    checkSession();
    getMenus();
  }, []);

  async function checkSession() {
    const { data } = await supabase.auth.getSession();

    if (!data.session) {
      window.location.href = "/admin/login";
    }
  }

  async function getMenus() {
    setLoading(true);

    const { data, error } = await supabase
      .from("menus")
      .select("*")
      .order("id", { ascending: false });

    if (error) {
      alert("Gagal mengambil menu: " + error.message);
    } else {
      setMenus(data || []);
    }

    setLoading(false);
  }

  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.name || !form.price || !form.category) {
      alert("Nama menu, harga, dan kategori wajib diisi.");
      return;
    }

    setSaving(true);

    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      category: form.category,
      image_url: form.image_url,
      is_available: form.is_available,
    };

    let error;

    if (editingId) {
      const result = await supabase
        .from("menus")
        .update(payload)
        .eq("id", editingId);

      error = result.error;
    } else {
      const result = await supabase
        .from("menus")
        .insert(payload);

      error = result.error;
    }

    if (error) {
      alert("Gagal menyimpan menu: " + error.message);
    } else {
      alert(editingId ? "Menu berhasil diperbarui." : "Menu berhasil ditambahkan.");
      setForm(initialForm);
      setEditingId(null);
      getMenus();
    }

    setSaving(false);
  }

  function editMenu(menu) {
    setEditingId(menu.id);
    setForm({
      name: menu.name || "",
      description: menu.description || "",
      price: menu.price || "",
      category: menu.category || "",
      image_url: menu.image_url || "",
      is_available: menu.is_available,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(initialForm);
  }

  async function toggleAvailability(menu) {
    const { error } = await supabase
      .from("menus")
      .update({
        is_available: !menu.is_available,
      })
      .eq("id", menu.id);

    if (error) {
      alert("Gagal mengubah status menu: " + error.message);
    } else {
      getMenus();
    }
  }

  return (
    <div className="admin-page">
      <AdminSidebar />

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <p className="mini-label">Menu</p>
            <h1>Kelola Menu</h1>
            <p className="subtitle">
              Tambah, edit, dan sembunyikan menu dari halaman customer.
            </p>
          </div>

          <button onClick={getMenus} className="refresh-btn">
            Refresh
          </button>
        </header>

        <section className="admin-content-card">
          <h2>{editingId ? "Edit Menu" : "Tambah Menu Baru"}</h2>

          <form onSubmit={handleSubmit} className="menu-form">
            <div className="form-grid">
              <div>
                <label>Nama Menu</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Contoh: Nasi Goreng"
                  value={form.name}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>Kategori</label>
                <input
                  type="text"
                  name="category"
                  placeholder="Contoh: Makanan / Minuman"
                  value={form.category}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>Harga</label>
                <input
                  type="number"
                  name="price"
                  placeholder="Contoh: 18000"
                  value={form.price}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label>URL Gambar</label>
                <input
                  type="text"
                  name="image_url"
                  placeholder="Opsional: https://..."
                  value={form.image_url}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div>
              <label>Deskripsi</label>
              <textarea
                name="description"
                placeholder="Contoh: Nasi goreng spesial dengan telur"
                value={form.description}
                onChange={handleChange}
              />
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                name="is_available"
                checked={form.is_available}
                onChange={handleChange}
              />
              Tampilkan menu ke customer
            </label>

            {form.image_url && (
              <div className="image-preview">
                <img src={form.image_url} alt="Preview menu" />
              </div>
            )}

            <div className="form-actions">
              <button type="submit" disabled={saving}>
                {saving
                  ? "Menyimpan..."
                  : editingId
                    ? "Simpan Perubahan"
                    : "Tambah Menu"}
              </button>

              {editingId && (
                <button type="button" className="secondary-btn" onClick={cancelEdit}>
                  Batal Edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="menu-admin-grid">
          {loading ? (
            <div className="admin-empty">Mengambil data menu...</div>
          ) : menus.length === 0 ? (
            <div className="admin-empty">Belum ada menu.</div>
          ) : (
            menus.map((menu) => (
              <div className="admin-menu-card" key={menu.id}>
                <div className="admin-menu-image">
                  {menu.image_url ? (
                    <img src={menu.image_url} alt={menu.name} />
                  ) : (
                    <span>🍛</span>
                  )}
                </div>

                <div className="admin-menu-body">
                  <div className="admin-menu-top">
                    <span>{menu.category}</span>
                    <b className={menu.is_available ? "menu-active" : "menu-off"}>
                      {menu.is_available ? "Aktif" : "Disembunyikan"}
                    </b>
                  </div>

                  <h3>{menu.name}</h3>
                  <p>{menu.description || "Tidak ada deskripsi."}</p>

                  <strong>Rp {menu.price.toLocaleString("id-ID")}</strong>

                  <div className="admin-menu-actions">
                    <button onClick={() => editMenu(menu)}>
                      Edit
                    </button>

                    <button
                      className={menu.is_available ? "danger-btn" : "success-btn"}
                      onClick={() => toggleAvailability(menu)}
                    >
                      {menu.is_available ? "Sembunyikan" : "Aktifkan"}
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