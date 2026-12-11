import { useEffect, useState } from "react";
import { FiMail, FiMapPin } from "react-icons/fi";
import {
  SiInstagram,
  SiShopee,
  SiThreads,
  SiTiktok,
  SiWhatsapp,
} from "react-icons/si";
import { FaShoppingBag } from "react-icons/fa";
import Page from "./Page";
import { useProducts } from "../api";
import { useContent } from "../content";

const CONTACT_ICONS = {
  WhatsApp: SiWhatsapp,
  Instagram: SiInstagram,
  TikTok: SiTiktok,
  Threads: SiThreads,
  Shopee: SiShopee,
  "TikTok Shop": SiTiktok,
  Email: FiMail,
};

const formatRupiah = (amount) =>
  `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;

export default function Kontak() {
  const c = useContent("kontak");
  const pricing = useContent("pricing");
  const fabrics = useContent("kain_showcase");
  const { items: products, loading: productsLoading, error: productsError } =
    useProducts();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    sponsor: "",
    product: "",
    quantity: "1",
    fabric: "",
    collar: "",
    collarOther: "",
    pattern: "",
    ageGroup: "",
    designSource: "own",
    selectedDesignId: "",
    details: "",
  });
  const [designSearch, setDesignSearch] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (window.location.hash !== "#form-pemesanan") return;
    const frame = window.requestAnimationFrame(() => {
      document
        .getElementById("form-pemesanan")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const catalogDesigns = products.filter((product) => {
    const query = designSearch.trim().toLowerCase();
    return (
      !query ||
      `${product.name || ""} ${product.category || ""}`
        .toLowerCase()
        .includes(query)
    );
  });
  const selectedDesign = products.find(
    (product) => product.id === form.selectedDesignId,
  );
  const selectedOffer =
    form.product === "jersey-atasan"
      ? pricing.list?.find((offer) => /atasan/i.test(offer.name))
      : pricing.list?.find((offer) => /setelan|full\s*set/i.test(offer.name));

  const rows = [
    c.wa && {
      label: "WhatsApp",
      description: "Chat langsung untuk tanya produk",
      href: `https://wa.me/${c.wa}`,
      external: true,
    },
    c.instagram && {
      label: "Instagram",
      description: "Ikuti update terbaru",
      href: c.instagram,
      external: true,
    },
    c.tiktok && {
      label: "TikTok",
      description: "Lihat video dan koleksi terbaru",
      href: c.tiktok,
      external: true,
    },
    c.threads && {
      label: "Threads",
      description: "Ikuti kabar terbaru dari Zayfen",
      href: c.threads,
      external: true,
    },
    c.shopee && {
      label: "Shopee",
      description: "Belanja di toko kami",
      href: c.shopee,
      external: true,
    },
    c.tiktokShop && {
      label: "TikTok Shop",
      description: "Belanja produk Zayfen di TikTok Shop",
      href: c.tiktokShop,
      external: true,
    },
    c.email && {
      label: "Email",
      description: c.email,
      href: `mailto:${c.email}`,
    },
  ].filter(Boolean);

  const submitOrder = (event) => {
    event.preventDefault();
    setFormError("");
    if (!c.wa) {
      setFormError(
        "Nomor WhatsApp belum diatur. Silakan hubungi kami melalui kontak lain.",
      );
      return;
    }

    if (!form.product) {
      setFormError("Pilih jenis produk yang ingin dipesan.");
      return;
    }
    if (form.designSource === "catalog" && !selectedDesign) {
      setFormError("Pilih salah satu desain dari katalog.");
      return;
    }

    const productName =
      form.product === "jersey-atasan" ? "Jersey Atasan Saja" : "Full Set";
    const designDescription =
      form.designSource === "catalog"
        ? `Desain katalog: ${selectedDesign.name} (${window.location.origin}/produk/${selectedDesign.id})`
        : `Desain: dari saya sendiri${form.details.trim() ? ` — ${form.details.trim()}` : ""}`;

    const message = [
      "Halo Zayfen, saya ingin melakukan pemesanan.",
      "",
      `Nama: ${form.name.trim()}`,
      `Nomor kontak: ${form.phone.trim()}`,
      `Nama sponsor: ${form.sponsor.trim() || "-"}`,
      `Produk: ${productName}`,
      `Jumlah: ${form.quantity}`,
      `Jenis kain: ${form.fabric}`,
      `Kerah: ${form.collar === "Lainnya" ? form.collarOther.trim() : form.collar}`,
      `Jenis pola: ${form.pattern}`,
      `Kategori: ${form.ageGroup}`,
      designDescription,
      selectedOffer
        ? `Harga acuan: ${formatRupiah(
            Number(form.quantity) >= Number(selectedOffer.bulk_min_qty)
              ? selectedOffer.bulk_price
              : selectedOffer.retail_price,
          )} / ${selectedOffer.unit}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    window.open(
      `https://wa.me/${c.wa}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  return (
    <Page title={c.title} lead={c.lead}>
      <section className="sec">
        <div className="contact-list-heading">
          <h2>Hubungi Kami</h2>
          <p>
            Pilih kanal yang paling nyaman untuk bertanya atau terhubung dengan
            Zayfen.
          </p>
        </div>
        <div className="contact-list">
          {rows.map(({ label, description, href, external }) => {
            const Icon = CONTACT_ICONS[label];
            const content = (
              <>
                <span
                  className={`contact-icon contact-icon-${label.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <Icon aria-hidden="true" />
                </span>
                <span className="contact-item-copy">
                  <strong>{label}</strong>
                  <span>{description}</span>
                </span>
                <span className="contact-item-arrow" aria-hidden="true">
                  ↗
                </span>
              </>
            );
            return (
              <a
                className="contact-item"
                href={href}
                key={label}
                target={external ? "_blank" : undefined}
                rel={external ? "noreferrer" : undefined}
              >
                {content}
              </a>
            );
          })}
        </div>
      </section>

      <section className="sec contact-order-section">
        {c.address && (
          <div className="contact-address-card">
            <span className="contact-address-icon">
              <FiMapPin aria-hidden="true" />
            </span>
            <div>
              <strong>Alamat Kami</strong>
              <p>{c.address}</p>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address)}`}
              target="_blank"
              rel="noreferrer"
              aria-label="Lihat alamat di Google Maps"
              title="Lihat di Google Maps"
            >
              Lihat peta ↗
            </a>
          </div>
        )}

        <div className="contact-order" id="form-pemesanan">
          <div className="contact-order-intro">
            <span className="contact-order-icon">
              <FaShoppingBag aria-hidden="true" />
            </span>
            <div>
              <h2>Form Pemesanan</h2>
              <p>
                Lengkapi spesifikasi jersey. Detail pesanan akan disiapkan
                untuk dikirim melalui WhatsApp.
              </p>
            </div>
          </div>

          <form className="contact-order-form" onSubmit={submitOrder}>
            <div className="contact-order-fields">
              <label>
                Nama
                <input
                  type="text"
                  autoComplete="name"
                  maxLength={100}
                  required
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  placeholder="Nama lengkap"
                />
              </label>
              <label>
                Nomor WhatsApp
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={30}
                  required
                  value={form.phone}
                  onChange={(event) =>
                    setForm({ ...form, phone: event.target.value })
                  }
                  placeholder="Contoh: 08xxxxxxxxxx"
                />
              </label>
              <label>
                Nama sponsor
                <input
                  type="text"
                  maxLength={100}
                  value={form.sponsor}
                  onChange={(event) =>
                    setForm({ ...form, sponsor: event.target.value })
                  }
                  placeholder="Nama sponsor di jersey"
                />
              </label>
              <label>
                Produk
                <select
                  required
                  value={form.product}
                  onChange={(event) =>
                    setForm({ ...form, product: event.target.value })
                  }
                >
                  <option value="">Pilih produk</option>
                  <option value="jersey-atasan">Jersey Atasan Saja</option>
                  <option value="full-set">Full Set</option>
                </select>
              </label>
              <label>
                Jumlah
                <input
                  type="number"
                  min="1"
                  max="10000"
                  step="1"
                  required
                  value={form.quantity}
                  onChange={(event) =>
                    setForm({ ...form, quantity: event.target.value })
                  }
                />
              </label>
              <label>
                Jenis kain
                <select
                  required
                  value={form.fabric}
                  onChange={(event) =>
                    setForm({ ...form, fabric: event.target.value })
                  }
                >
                  <option value="">Pilih jenis kain</option>
                  {(fabrics.list || []).map((fabric) => (
                    <option key={fabric.id} value={fabric.name}>
                      {fabric.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Model kerah
                <select
                  required
                  value={form.collar}
                  onChange={(event) =>
                    setForm({ ...form, collar: event.target.value })
                  }
                >
                  <option value="">Pilih model kerah</option>
                  <option value="O-Neck">O-Neck</option>
                  <option value="V-Neck">V-Neck</option>
                  <option value="Polo">Polo</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </label>
              {form.collar === "Lainnya" && (
                <label>
                  Model kerah lainnya
                  <input
                    type="text"
                    maxLength={60}
                    required
                    value={form.collarOther}
                    onChange={(event) =>
                      setForm({ ...form, collarOther: event.target.value })
                    }
                    placeholder="Tuliskan model kerah"
                  />
                </label>
              )}
              <fieldset className="contact-order-choice">
                <legend>Jenis pola</legend>
                <div>
                  {[
                    ["lurus", "Pola lurus"],
                    ["melengkung", "Melengkung"],
                    ["raglan", "Raglan"],
                  ].map(([value, label]) => (
                    <label className="contact-choice" key={value}>
                      <input
                        type="radio"
                        name="order-pattern"
                        value={value}
                        checked={form.pattern === value}
                        onChange={(event) =>
                          setForm({ ...form, pattern: event.target.value })
                        }
                        required
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className="contact-order-choice">
                <legend>Kategori ukuran</legend>
                <div>
                  {[
                    ["dewasa", "Dewasa"],
                    ["kids", "Kids"],
                    ["dewasa-kids", "Dewasa dan Kids"],
                  ].map(([value, label]) => (
                    <label className="contact-choice" key={value}>
                      <input
                        type="radio"
                        name="order-age-group"
                        value={value}
                        checked={form.ageGroup === value}
                        onChange={(event) =>
                          setForm({ ...form, ageGroup: event.target.value })
                        }
                        required
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <fieldset className="contact-design-source">
              <legend>Pilihan desain</legend>
              <div className="contact-design-tabs">
                <label className="contact-choice">
                  <input
                    type="radio"
                    name="design-source"
                    value="own"
                    checked={form.designSource === "own"}
                    onChange={() =>
                      setForm({
                        ...form,
                        designSource: "own",
                        selectedDesignId: "",
                      })
                    }
                  />
                  <span>Desain dari saya sendiri</span>
                </label>
                <label className="contact-choice">
                  <input
                    type="radio"
                    name="design-source"
                    value="catalog"
                    checked={form.designSource === "catalog"}
                    onChange={() =>
                      setForm({ ...form, designSource: "catalog" })
                    }
                  />
                  <span>Pilih desain dari katalog</span>
                </label>
              </div>

              {form.designSource === "own" ? (
                <label className="contact-design-notes">
                  Ceritakan desain atau konsep yang diinginkan
                  <textarea
                    rows={4}
                    maxLength={1000}
                    value={form.details}
                    onChange={(event) =>
                      setForm({ ...form, details: event.target.value })
                    }
                    placeholder="Warna, tema, logo, nama/nomor, atau arahan desain lainnya"
                  />
                  <small>
                    Jika memiliki file desain, kirimkan setelah chat WhatsApp
                    terbuka.
                  </small>
                </label>
              ) : (
                <div className="contact-catalog-picker">
                  <label>
                    Cari desain katalog
                    <input
                      type="search"
                      value={designSearch}
                      onChange={(event) => setDesignSearch(event.target.value)}
                      placeholder="Cari nama atau kategori desain..."
                    />
                  </label>
                  {productsLoading && (
                    <p className="pg-note">Memuat desain katalog...</p>
                  )}
                  {productsError && (
                    <p className="contact-order-error">{productsError}</p>
                  )}
                  {!productsLoading && !productsError && (
                    <>
                      {catalogDesigns.length > 6 && (
                        <p className="contact-catalog-scroll-hint">
                          Geser daftar desain untuk melihat lainnya (
                          {catalogDesigns.length} desain)
                        </p>
                      )}
                      <div
                        className={`contact-catalog-grid${catalogDesigns.length > 6 ? " has-scroll" : ""}`}
                        role="region"
                        aria-label="Daftar desain katalog"
                        tabIndex={0}
                      >
                      {catalogDesigns.map((product) => (
                        <button
                          className={`contact-catalog-card${form.selectedDesignId === product.id ? " selected" : ""}`}
                          key={product.id}
                          type="button"
                          aria-pressed={form.selectedDesignId === product.id}
                          onClick={() =>
                            setForm({
                              ...form,
                              selectedDesignId: product.id,
                            })
                          }
                        >
                          {product.image_url ? (
                            <img
                              src={product.image_url}
                              alt=""
                              loading="lazy"
                            />
                          ) : (
                            <span className="contact-catalog-placeholder">
                              Zayfen
                            </span>
                          )}
                          <span>
                            <strong>{product.name}</strong>
                            {product.category && <small>{product.category}</small>}
                          </span>
                        </button>
                      ))}
                      {!catalogDesigns.length && (
                        <p className="pg-note">
                          Tidak ada desain yang cocok dengan pencarian.
                        </p>
                      )}
                      </div>
                    </>
                  )}
                  {selectedDesign && (
                    <p className="contact-selected-design" role="status">
                      Desain dipilih: <strong>{selectedDesign.name}</strong>
                    </p>
                  )}
                </div>
              )}
            </fieldset>

            {formError && (
              <p className="contact-order-error" role="alert">
                {formError}
              </p>
            )}
            <button className="contact-order-submit" type="submit">
              <SiWhatsapp aria-hidden="true" />
              Kirim Pesanan via WhatsApp
            </button>
          </form>
        </div>
      </section>
    </Page>
  );
}