import { useEffect, useRef, useState } from "react";
import Page from "./Page";
import ProductCard from "../site/ProductCard";
import FabricCard from "../site/FabricCard";
import StoreSocialLinks from "../site/StoreSocialLinks";
import { AR_URL, WA_NUMBER } from "../config";
import { ICON_PATHS } from "../site/icons";
import { useProducts } from "../api";
import { DEFAULTS, useContent } from "../content";
import { supabase } from "../supabase";

const Icon = ({ d }) => (
  <svg
    viewBox="0 0 24 24"
    width="26"
    height="26"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
);

const getDecemberPromoEnd = () => {
  const now = new Date();
  return new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999).getTime();
};

const formatRupiah = (amount) => `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;

function OptionSummaryCard({ number, title, description, href, options }) {
  const preview = options?.find((option) => option.image_url);
  const count = options?.length || 0;

  return (
    <a className="order-options-summary-card" href={href}>
      <div className="order-options-summary-media">
        {preview ? (
          <img
            src={preview.image_url}
            alt={`Preview ${title}: ${preview.name}`}
            loading="lazy"
          />
        ) : (
          <div className="order-options-summary-placeholder" aria-hidden="true">
            <span>{title}</span>
          </div>
        )}
        <span className="order-options-summary-number">{number}</span>
        <span className="order-options-summary-count">{count} pilihan</span>
      </div>
      <div className="order-options-summary-copy">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
        <span className="order-options-summary-arrow" aria-hidden="true">
          →
        </span>
      </div>
    </a>
  );
}

export default function Home() {
  const c = useContent("home");
  const fabrics = useContent("kain_showcase");
  const collars = useContent("collar_options");
  const patterns = useContent("pattern_options");
  const sizes = useContent("size_options");
  const pricing = useContent("pricing");
  const catalogContent = useContent("catalogs");
  const { items, loading } = useProducts();
  const [gallery, setGallery] = useState([]);
  const [heroIndex, setHeroIndex] = useState(0);
  const [fabricScrollState, setFabricScrollState] = useState({
    canScroll: false,
    atStart: true,
    atEnd: true,
  });
  const [promoTimeLeft, setPromoTimeLeft] = useState(() =>
    Math.max(0, getDecemberPromoEnd() - Date.now()),
  );
  const rail = useRef(null);
  const fabricRail = useRef(null);
  const showDecemberPromo = new Date().getMonth() === 11;

  useEffect(() => {
    if (!showDecemberPromo) return;
    const updateTimeLeft = () =>
      setPromoTimeLeft(Math.max(0, getDecemberPromoEnd() - Date.now()));
    updateTimeLeft();
    const timer = window.setInterval(updateTimeLeft, 1000);
    return () => window.clearInterval(timer);
  }, [showDecemberPromo]);

  useEffect(() => {
    const element = fabricRail.current;
    if (!element) return;
    const updateScrollState = () => {
      const maxScroll = element.scrollWidth - element.clientWidth;
      setFabricScrollState({
        canScroll: maxScroll > 1,
        atStart: element.scrollLeft <= 1,
        atEnd: element.scrollLeft >= maxScroll - 1,
      });
    };
    updateScrollState();
    element.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      element.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [fabrics.list?.length]);

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from("gallery")
      .select("id, title, image_url")
      .eq("active", true)
      .order("created_at", { ascending: false })
      .then(({ data }) => setGallery(data || []));
  }, []);

  const screenprintProducts = items.filter(
    (product) =>
      product.catalog_slug === "kaos-sablon" ||
      /apparel|sablon|kaos/i.test(product.category || ""),
  );
  const slidesFor = (products) =>
    products.flatMap((product) => {
      const images =
        Array.isArray(product.images) && product.images.length
          ? product.images
          : [product.image_url];
      return images.filter(Boolean).map((src, index) => ({
        src,
        alt: `${product.name}${images.length > 1 ? ` - Foto ${index + 1}` : ""}`,
      }));
    });
  const screenprintSlides = slidesFor(screenprintProducts);
  const heroSlides =
    screenprintSlides.length > 1 ? screenprintSlides : slidesFor(items);

  useEffect(() => {
    setHeroIndex(0);
    if (
      heroSlides.length < 2 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const interval = window.setInterval(() => {
      setHeroIndex((index) => (index + 1) % heroSlides.length);
    }, 4000);
    return () => window.clearInterval(interval);
  }, [heroSlides.length]);

  const categoryItems = [
    ...new Map(
      items
        .filter(
          (product) =>
            product.category && product.category.toLowerCase() !== "lainnya",
        )
        .map((product) => [
          `${product.catalog_slug || ""}:${product.category}`,
          {
            name: product.category,
            catalogSlug: product.catalog_slug || "",
          },
        ]),
    ).values(),
  ];
  const jerseyCatalog = (catalogContent.list || []).find(
    (catalog) => catalog.slug === "jersey" || /jersey/i.test(catalog.name),
  );
  const defaultJerseyCategories =
    DEFAULTS.catalogs.list.find((catalog) => catalog.slug === "jersey")
      ?.categories || [];
  const jerseyCategories = [
    ...new Set([
      ...defaultJerseyCategories,
      ...(jerseyCatalog?.categories || []),
      ...(jerseyCatalog
        ? items
            .filter((product) => product.catalog_slug === jerseyCatalog.slug)
            .map((product) => product.category)
        : []),
    ]),
  ].filter((category) => category && category.toLowerCase() !== "lainnya");
  const categoryIcon = (category) => {
    const name = category.toLowerCase();
    if (/basket/.test(name)) return "🏀";
    if (/game|esport|e-sport/.test(name)) return "🎮";
    if (/taekwondo|silat|bela diri/.test(name)) return "🥋";
    if (/akuatik|renang/.test(name)) return "🏊";
    if (/mtb|sepeda/.test(name)) return "🚵";
    if (/senam/.test(name)) return "🤸";
    if (/futsal|sepak bola|football/.test(name)) return "⚽";
    if (/badminton|bulu tangkis/.test(name)) return "🏸";
    if (/voli|volleyball/.test(name)) return "🏐";
    if (/mancing/.test(name)) return "🎣";
    return "🏅";
  };
  const scroll = (dir) =>
    rail.current?.scrollBy({ left: dir * 260, behavior: "smooth" });
  const scrollFabrics = (dir) => {
    const element = fabricRail.current;
    if (!element) return;
    const card = element.querySelector(".fabric-card");
    const gap = Number.parseFloat(getComputedStyle(element).columnGap) || 14;
    const distance = (card?.getBoundingClientRect().width || 220) + gap;
    const maxScroll = element.scrollWidth - element.clientWidth;
    const left = Math.max(
      0,
      Math.min(maxScroll, element.scrollLeft + dir * distance),
    );
    element.scrollTo({
      left,
      behavior: "smooth",
    });
  };

  return (
    <Page>
      <section className="hx hx-stadium">
        <div className="hx-text">
          {c.tag && <span className="hx-tag">{c.tag}</span>}
          <h1>{c.title}</h1>
          <p>{c.lead}</p>
          <form className="hx-search" action="/katalog" method="get">
            <input name="q" placeholder={c.searchPlaceholder} />
            <button type="submit">Cari</button>
          </form>
          {categoryItems.length > 0 && (
            <div className="hx-pop">
              <span>Populer:</span>
              {categoryItems.slice(0, 4).map((category) => (
                <a
                  key={`${category.catalogSlug}:${category.name}`}
                  href={
                    category.catalogSlug
                      ? `/katalog/${category.catalogSlug}?cat=${encodeURIComponent(category.name)}`
                      : "/katalog"
                  }
                >
                  {category.name}
                </a>
              ))}
            </div>
          )}
          <div className="hero-cta hx-cta">
            <a className="pbtn" href={AR_URL}>
              Coba Scan AR
            </a>
            <a className="pbtn alt" href="/katalog">
              Lihat Katalog
            </a>
          </div>
        </div>
        <div className="hx-vis">
          {heroSlides.length ? (
            <div className="hx-slider">
              <div
                className="hx-slides"
                style={{ transform: `translateX(-${heroIndex * 100}%)` }}
              >
                {heroSlides.map((slide, index) => (
                  <div className="hx-slide" key={`${slide.src}-${index}`}>
                    <img src={slide.src} alt={slide.alt} />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="hx-ph">Kaos Sablon</div>
          )}
          {c.floatText && <span className="hx-float">{c.floatText}</span>}
        </div>
      </section>

      {categoryItems.length > 0 && (
        <section className="cats">
          <a className="cat" href="/katalog">
            <span className="cat-dot on">Semua</span>
          </a>
          {categoryItems.slice(0, 8).map((category) => (
            <a
              className="cat"
              key={`${category.catalogSlug}:${category.name}`}
              href={
                category.catalogSlug
                  ? `/katalog/${category.catalogSlug}?cat=${encodeURIComponent(category.name)}`
                  : "/katalog"
              }
            >
              <span className="cat-dot">
                {category.name.charAt(0).toUpperCase()}
              </span>
              <em>{category.name}</em>
            </a>
          ))}
        </section>
      )}

      <section className="sec">
        <div className="sec-head">
          <div>
            <h2>{c.featuredTitle}</h2>
            <p className="pg-note">{c.featuredNote}</p>
          </div>
          <div className="hs-nav">
            <a href="/katalog">Lihat semua</a>
            <button onClick={() => scroll(-1)} aria-label="Geser kiri">
              ‹
            </button>
            <button onClick={() => scroll(1)} aria-label="Geser kanan">
              ›
            </button>
          </div>
        </div>
        {loading && <p className="pg-note">Memuat...</p>}
        {!loading && !items.length && (
          <p className="pg-note">Produk segera hadir.</p>
        )}
        <div className="hscroll" ref={rail}>
          {items.slice(0, 8).map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      </section>

      {jerseyCategories.length > 0 && (
        <section className="dec-categories" aria-label="Kategori jersey">
          <div className="dec-categories-window">
            <strong className="dec-categories-label">
              <span aria-hidden="true">✦</span> Kategori Jersey
            </strong>
            <div className="dec-categories-marquee">
              <div className="dec-categories-track">
                {[false, true].map((duplicate) => (
                  <div
                    className="dec-categories-group"
                    key={duplicate ? "duplicate" : "original"}
                    aria-hidden={duplicate || undefined}
                  >
                    {jerseyCategories.map((category) => (
                      <a
                        className="dec-category-chip"
                        href={`/katalog/${jerseyCatalog.slug}?cat=${encodeURIComponent(category)}`}
                        key={`${duplicate ? "duplicate-" : ""}${category}`}
                        tabIndex={duplicate ? -1 : undefined}
                      >
                        <span aria-hidden="true">{categoryIcon(category)}</span>
                        {category}
                      </a>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {showDecemberPromo && (
        <section className="dec-promo">
          <div className="dec-promo-content">
            <span className="dec-promo-label">
              <span aria-hidden="true">🔥</span> PROMO SPESIAL BULAN DESEMBER
            </span>
            {promoTimeLeft > 0 ? (
              <>
                <p className="dec-promo-countdown-label">
                  Promo berakhir dalam:
                </p>
                <div className="dec-promo-timer" aria-label="Hitung mundur promo">
                  {[
                    ["Hari", Math.floor(promoTimeLeft / 86400000)],
                    ["Jam", Math.floor((promoTimeLeft / 3600000) % 24)],
                    ["Menit", Math.floor((promoTimeLeft / 60000) % 60)],
                    ["Detik", Math.floor((promoTimeLeft / 1000) % 60)],
                  ].map(([label, value]) => (
                    <div className="dec-promo-time" key={label}>
                      <strong>{String(value).padStart(2, "0")}</strong>
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="dec-promo-ended">Promo Desember telah berakhir.</p>
            )}
            <a
              className="dec-promo-cta"
              href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
                "Halo, saya ingin konsultasi dan order promo bulan Desember.",
              )}`}
              target="_blank"
              rel="noreferrer"
            >
              <svg
                className="dec-promo-wa"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.1-4.2A8.5 8.5 0 1 1 20 11.5Z" />
                <path d="M8.4 7.6c.4-.4.8-.5 1.1-.1l1 1.8c.2.3.1.6-.1.8l-.6.6c-.2.2-.1.4 0 .6.4.7 1 1.3 1.7 1.7.2.1.4.1.6 0l.6-.6c.2-.2.5-.3.8-.1l1.8 1c.4.2.3.7.1 1.1-.3.6-.8 1-1.4 1.1-1.1.1-2.8-.7-4.2-2.1-1.4-1.4-2.2-3.1-2.1-4.2.1-.6.5-1.1 1.1-1.4Z" />
              </svg>
              Konsultasi &amp; Order Sekarang
            </a>
          </div>
        </section>
      )}

      {fabrics.list?.length > 0 && (
        <section className="sec">
          <div className="sec-head">
            <h2>Jenis-jenis Kain Jersey</h2>
            <div className="hs-nav">
              <a href="/jenis-kain-jersey">Lihat semua</a>
              {fabricScrollState.canScroll && (
                <>
                  <button
                    type="button"
                    onClick={() => scrollFabrics(-1)}
                    aria-label="Geser kain ke kiri"
                    disabled={fabricScrollState.atStart}
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollFabrics(1)}
                    aria-label="Geser kain ke kanan"
                    disabled={fabricScrollState.atEnd}
                  >
                    ›
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="fabric-grid" ref={fabricRail}>
            {fabrics.list.map((fabric) => (
              <FabricCard key={fabric.id} fabric={fabric} />
            ))}
          </div>
        </section>
      )}

      <section className="sec order-options-section">
        <div className="order-options-heading">
          <h2>Pilih Detail Sesukamu</h2>
        </div>

        <div className="order-options-summary">
          <OptionSummaryCard
            number="01"
            title="Model Kerah"
            description="Temukan model kerah yang paling pas untuk tampilan tim."
            href="/spesifikasi-jersey#kerah"
            options={collars.list}
          />
          <OptionSummaryCard
            number="02"
            title="Macam-macam Pola"
            description="Pilih potongan jersey yang nyaman untuk aktivitasmu."
            href="/spesifikasi-jersey#pola"
            options={patterns.list}
          />
          <OptionSummaryCard
            number="03"
            title="Price List Ukuran"
            description="Cek ukuran dan biaya tambahan untuk setiap pilihan."
            href="/spesifikasi-jersey#ukuran"
            options={sizes.list}
          />
        </div>
      </section>

      {pricing.list?.length > 0 && (
        <section className="sec price-section">
          <div className="price-head">
            <h2>{pricing.title}</h2>
            <p>{pricing.subtitle}</p>
          </div>
          <div className="price-grid">
            {pricing.list.map((offer) => (
              <article className="price-card" key={offer.id}>
                <div className="price-card-heading">
                  <h3>{offer.name}</h3>
                  {offer.description && <p>{offer.description}</p>}
                </div>
                <div className="price-options">
                  <div className="price-option">
                    <span>Eceran</span>
                    <strong>{formatRupiah(offer.retail_price)}</strong>
                    <small>/ {offer.unit}</small>
                  </div>
                  <div className="price-option">
                    <span>{offer.bulk_min_qty}+ {offer.unit}</span>
                    <strong>{formatRupiah(offer.bulk_price)}</strong>
                    <small>/ {offer.unit}</small>
                  </div>
                </div>
                {!!offer.features?.length && (
                  <ul className="price-features">
                    {offer.features.map((feature, index) => (
                      <li key={`${offer.id}-${index}`}>{feature}</li>
                    ))}
                  </ul>
                )}
                <a
                  className="price-order"
                  href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
                    `Halo, saya ingin pesan ${offer.name}. Mohon info lebih lanjut.`,
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Pesan Sekarang <span aria-hidden="true">→</span>
                </a>
              </article>
            ))}
          </div>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="sec">
          <div className="sec-head">
            <div>
              <h2>Galeri</h2>
            </div>
            <a href="/galeri">Lihat semua</a>
          </div>
          <div className="gstrip">
            <div className="gstrip-track">
              {[false, true].map((duplicate) => (
                <div
                  className={`gstrip-group${duplicate ? " duplicate" : ""}`}
                  key={duplicate ? "duplicate" : "original"}
                  aria-hidden={duplicate || undefined}
                >
                  {gallery.map((g) => (
                    <a
                      key={g.id}
                      href={`/galeri/${g.id}`}
                      tabIndex={duplicate ? -1 : undefined}
                    >
                      <img
                        src={g.image_url}
                        alt={duplicate ? "" : g.title}
                        loading="lazy"
                      />
                      {g.title && <span>{g.title}</span>}
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="promo">
        <div>
          {c.promoTag && <span className="hx-tag">{c.promoTag}</span>}
          <h2>{c.ctaTitle}</h2>
          <p>{c.ctaText}</p>
          <a className="pbtn" href={AR_URL}>
            Buka Scan AR
          </a>
        </div>
      </section>

      <section className="sec">
        <h2>{c.featuresTitle}</h2>
        <div className="why">
          {(c.features || []).map((f, i) => (
            <div className="why-item" key={i}>
              <span className="why-ic">
                <Icon d={ICON_PATHS[f.icon] || ICON_PATHS.star} />
              </span>
              <strong>{f.title}</strong>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="sec">
        <h2>{c.stepsTitle}</h2>
        <div className="steps">
          {(c.steps || []).map((s, i) => (
            <div className="step" key={i}>
              <b>{i + 1}</b>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="phone-sec">
        <div className="phone">
          <div className="phone-screen">
            <span>Arahkan ke gambar di kaos</span>
          </div>
        </div>
        <div className="phone-text">
          <h2>{c.phoneTitle}</h2>
          <p>{c.phoneText}</p>
          <div className="hero-cta hx-cta">
            <a className="pbtn" href={AR_URL}>
              Scan AR Sekarang
            </a>
            <a className="pbtn alt" href="/dokumentasi">
              Panduan
            </a>
          </div>
        </div>
      </section>

      <StoreSocialLinks />
    </Page>
  );
}
