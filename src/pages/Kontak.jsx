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
  const collars = useContent("collar_options");
  const patterns = useContent("pattern_options");
  const sizes = useContent("size_options");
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
    pattern: "",
    ageGroup: "",
    size: "",
    designSource: "own",
    selectedDesignId: "",
    details: "",
  });
  const [designSearch, setDesignSearch] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const targetId =
      window.location.hash === "#pilihan-kerah"
        ? "pilihan-kerah"
        : window.location.hash === "#pilihan-pola"
          ? "pilihan-pola"
          : window.location.hash === "#pilihan-ukuran"
            ? "pilihan-ukuran"
            : window.location.hash === "#form-pemesanan"
              ? "form-pemesanan"
              : "";
    if (!targetId) return;
    const frame = window.requestAnimationFrame(() => {
      document
        .getElementById(targetId)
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
  const selectedCollar = collars.list?.find((option) => option.id === form.collar);
  const selectedPattern = patterns.list?.find((option) => option.id === form.pattern);
  const selectedSize = sizes.list?.find((option) => option.id === form.size);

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
      `Kerah: ${selectedCollar?.name || "-"}`,
      `Jenis pola: ${selectedPattern?.name || "-"}`,
      `Kategori: ${form.ageGroup}`,
      `Ukuran: ${selectedSize?.name || "-"}`,
      `Biaya opsi: ${formatRupiah(
        Number(selectedCollar?.extra_cost || 0) +
          Number(selectedPattern?.extra_cost || 0) +
          Number(selectedSize?.extra_cost || 0),
      )}`,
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
              <label id="pilihan-kerah">
                Model kerah
                <div className="order-option-picker">
                  {(collars.list || []).map((option) => (
                    <label
                      className={`order-option-choice${form.collar === option.id ? " selected" : ""}`}
                      key={option.id}
                    >
                      <input
                        type="radio"
                        name="order-collar"
                        value={option.id}
                        checked={form.collar === option.id}
                        onChange={() =>
                          setForm({ ...form, collar: option.id })
                        }
                        required
                      />
                      {option.image_url ? (
                        <img src={option.image_url} alt="" />
                      ) : (
                        <span className="order-option-mini-placeholder">
                          {option.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      <span className="order-option-choice-copy">
                        <strong>{option.name}</strong>
                        <small>{option.description}</small>
                        <em>
                          {Number(option.extra_cost) > 0
                            ? `Tambahan ${formatRupiah(option.extra_cost)}`
                            : "Tanpa biaya tambahan"}
                        </em>
                      </span>
                    </label>
                  ))}
                </div>
              </label>
              <fieldset className="contact-order-choice" id="pilihan-pola">
                <legend>Jenis pola</legend>
                <div className="order-pattern-picker">
                  {(patterns.list || []).map((option) => (
                    <label
                      className={`order-pattern-choice${form.pattern === option.id ? " selected" : ""}`}
                      key={option.id}
                    >
                      <input
                        type="radio"
                        name="order-pattern"
                        value={option.id}
                        checked={form.pattern === option.id}
                        onChange={() => setForm({ ...form, pattern: option.id })}
                        required
                      />
                      {option.image_url ? (
                        <img src={option.image_url} alt={option.name} />
                      ) : (
                        <span className="order-option-mini-placeholder">
                          {option.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      <span>
                        <strong>{option.name}</strong>
                        <small>{option.description}</small>
                        <em>
                          {Number(option.extra_cost) > 0
                            ? `Tambahan ${formatRupiah(option.extra_cost)}`
                            : "Tanpa biaya tambahan"}
                        </em>
                      </span>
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
              <fieldset className="contact-order-choice" id="pilihan-ukuran">
                <legend>Ukuran</legend>
                <div className="order-size-picker">
                  {(sizes.list || []).map((option) => (
                    <label
                      className={`order-size-choice${form.size === option.id ? " selected" : ""}`}
                      key={option.id}
                    >
                      <input
                        type="radio"
                        name="order-size"
                        value={option.id}
                        checked={form.size === option.id}
                        onChange={() => setForm({ ...form, size: option.id })}
                        required
                      />
                      <strong>{option.name}</strong>
                      {option.description && <small>{option.description}</small>}
                      <em>
                        {Number(option.extra_cost) > 0
                          ? `+${formatRupiah(option.extra_cost)}`
                          : "Standar"}
                      </em>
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

            <div className="order-extra-summary" aria-live="polite">
              <span>Estimasi biaya tambahan opsi</span>
              <strong>
                {formatRupiah(
                  Number(selectedCollar?.extra_cost || 0) +
                    Number(selectedPattern?.extra_cost || 0) +
                    Number(selectedSize?.extra_cost || 0),
                )}
              </strong>
            </div>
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