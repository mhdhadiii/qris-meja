import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function CustomerOrder() {
  const { tableCode } = useParams();
  const navigate = useNavigate();

  const [menus, setMenus] = useState([]);
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);

  useEffect(() => {
    getMenus();
  }, []);

  async function getMenus() {
    setLoading(true);

    const { data, error } = await supabase
      .from("menus")
      .select("*")
      .eq("is_available", true)
      .order("id", { ascending: true });

    if (error) {
      alert("Gagal mengambil menu: " + error.message);
    } else {
      setMenus(data || []);
    }

    setLoading(false);
  }

  const categories = useMemo(() => {
    const unique = [...new Set(menus.map((menu) => menu.category))];
    return ["Semua", ...unique];
  }, [menus]);

  const filteredMenus = useMemo(() => {
    return menus.filter((menu) => {
      const matchCategory =
        selectedCategory === "Semua" || menu.category === selectedCategory;

      const matchSearch =
        menu.name.toLowerCase().includes(search.toLowerCase()) ||
        menu.description?.toLowerCase().includes(search.toLowerCase());

      return matchCategory && matchSearch;
    });
  }, [menus, selectedCategory, search]);

  function addToCart(menu) {
    const existing = cart.find((item) => item.id === menu.id);

    if (existing) {
      setCart(
        cart.map((item) =>
          item.id === menu.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([...cart, { ...menu, quantity: 1 }]);
    }
  }

  function decreaseQty(menuId) {
    const existing = cart.find((item) => item.id === menuId);

    if (!existing) return;

    if (existing.quantity === 1) {
      setCart(cart.filter((item) => item.id !== menuId));
    } else {
      setCart(
        cart.map((item) =>
          item.id === menuId
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
      );
    }
  }

  function removeFromCart(menuId) {
    setCart(cart.filter((item) => item.id !== menuId));
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  async function checkout() {
    if (cart.length === 0) {
      alert("Keranjang masih kosong");
      return;
    }

    setCheckingOut(true);

    const orderCode = "ORD-" + Date.now();

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        order_code: orderCode,
        table_code: tableCode,
        customer_name: customerName || "Customer",
        total_price: total,
        payment_status: "unpaid",
        order_status: "pending",
      })
      .select()
      .single();

    if (orderError) {
      alert("Gagal membuat pesanan: " + orderError.message);
      setCheckingOut(false);
      return;
    }

    const items = cart.map((item) => ({
      order_id: order.id,
      menu_id: item.id,
      menu_name: item.name,
      price: item.price,
      quantity: item.quantity,
      subtotal: item.price * item.quantity,
    }));

    const { error: itemError } = await supabase
      .from("order_items")
      .insert(items);

    if (itemError) {
      alert("Gagal menyimpan item pesanan: " + itemError.message);
      setCheckingOut(false);
      return;
    }

    navigate(`/payment/${order.id}`);
  }

  return (
    <div className="customer-page">
      <header className="customer-header">
        <div>
          <p className="mini-label">Scan QR Meja</p>
          <h1>Pesan Menu</h1>
          <p className="subtitle">
            Meja <b>{tableCode}</b> · pilih menu favoritmu
          </p>
        </div>

        <div className="table-pill">
          <span>🪑</span>
          <b>{tableCode}</b>
        </div>
      </header>

      <main className="customer-layout">
        <section className="menu-section">
          <div className="customer-input-card">
            <label>Nama Customer</label>
            <input
              type="text"
              placeholder="Contoh: Andi"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
          </div>

          <div className="menu-toolbar">
            <div className="search-box">
              <span>🔎</span>
              <input
                type="text"
                placeholder="Cari menu..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="category-scroll">
              {categories.map((category) => (
                <button
                  key={category}
                  className={
                    selectedCategory === category
                      ? "category-btn active"
                      : "category-btn"
                  }
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="empty-state">Mengambil menu...</div>
          ) : filteredMenus.length === 0 ? (
            <div className="empty-state">
              Menu tidak ditemukan. Coba kata kunci lain.
            </div>
          ) : (
            <div className="menu-grid">
              {filteredMenus.map((menu) => (
                <div className="menu-card" key={menu.id}>
                  <div className="menu-image">
                    {menu.image_url ? (
                      <img src={menu.image_url} alt={menu.name} />
                    ) : (
                      <span>🍛</span>
                    )}
                  </div>

                  <div className="menu-content">
                    <div className="menu-category">{menu.category}</div>
                    <h3>{menu.name}</h3>
                    <p>{menu.description || "Menu favorit pelanggan."}</p>

                    <div className="menu-footer">
                      <strong>
                        Rp {menu.price.toLocaleString("id-ID")}
                      </strong>

                      <button onClick={() => addToCart(menu)}>
                        Tambah
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <aside className="cart-panel">
          <div className="cart-header">
            <div>
              <h2>Keranjang</h2>
              <p>{totalItems} item dipilih</p>
            </div>
            <span className="cart-icon">🛒</span>
          </div>

          {cart.length === 0 ? (
            <div className="cart-empty">
              <span>🧺</span>
              <p>Keranjang masih kosong.</p>
            </div>
          ) : (
            <div className="cart-list">
              {cart.map((item) => (
                <div className="cart-item" key={item.id}>
                  <div>
                    <h4>{item.name}</h4>
                    <p>
                      Rp {item.price.toLocaleString("id-ID")} x{" "}
                      {item.quantity}
                    </p>
                  </div>

                  <div className="qty-control">
                    <button onClick={() => decreaseQty(item.id)}>-</button>
                    <span>{item.quantity}</span>
                    <button onClick={() => addToCart(item)}>+</button>
                  </div>

                  <button
                    className="remove-btn"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="cart-total">
            <span>Total</span>
            <strong>Rp {total.toLocaleString("id-ID")}</strong>
          </div>

          <button
            className="checkout-btn"
            onClick={checkout}
            disabled={checkingOut}
          >
            {checkingOut ? "Memproses..." : "Checkout & Bayar QRIS"}
          </button>
        </aside>
      </main>
    </div>
  );
}