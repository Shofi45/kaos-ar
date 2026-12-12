import { useEffect } from "react";
import Page from "./Page";
import { useContent } from "../content";

const formatRupiah = (amount) =>
  `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;

const OptionGrid = ({ id, title, content, imageOnly = false }) => (
  <section className="spec-section" id={id}>
    <div className="spec-section-head">
      <div>
        <h2>{title}</h2>
      </div>
      <span className="spec-count">{content.list?.length || 0} pilihan</span>
    </div>
    <div className={imageOnly ? "spec-grid spec-grid-image" : "spec-grid"}>
      {(content.list || []).map((option) => (
        <article className="spec-card" key={option.id}>
          {option.image_url ? (
            <img
              className="spec-card-image"
              src={option.image_url}
              alt={option.name}
              loading="lazy"
            />
          ) : (
            <div className="spec-card-placeholder" aria-hidden="true">
              {option.name}
            </div>
          )}
          <div className="spec-card-copy">
            <h3>{option.name}</h3>
            <strong>
              {Number(option.extra_cost) > 0
                ? `Biaya tambahan ${formatRupiah(option.extra_cost)}`
                : "Tanpa biaya tambahan"}
            </strong>
          </div>
        </article>
      ))}
    </div>
  </section>
);

export default function JerseySpecification() {
  const collars = useContent("collar_options");
  const patterns = useContent("pattern_options");
  const sizes = useContent("size_options");
  const orderPreview = [collars, patterns, sizes]
    .flatMap((content) => content.list || [])
    .find((option) => option.image_url);

  useEffect(() => {
    const id = ["kerah", "pola", "ukuran"].find((name) =>
      window.location.hash.includes(name),
    );
    if (!id) return;
    const frame = window.requestAnimationFrame(() => {
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <Page title="Spesifikasi Jersey">
      <nav className="spec-jump" aria-label="Navigasi spesifikasi jersey">
        <a href="#kerah">Model kerah</a>
        <a href="#pola">Macam-macam pola</a>
        <a href="#ukuran">Price list ukuran</a>
      </nav>

      <OptionGrid
        id="kerah"
        title="Model Kerah"
        content={collars}
      />
      <OptionGrid
        id="pola"
        title="Macam-macam Pola"
        content={patterns}
      />
      <OptionGrid
        id="ukuran"
        title="Price List Ukuran"
        content={sizes}
        imageOnly
      />

      <section className="spec-order-cta">
        <div className="spec-order-copy">
          <span className="hx-tag">SIAP PESAN?</span>
          <h2>Sesuaikan jersey bersama Zayfen</h2>
        </div>
        <div className="spec-order-actions">
          <div className="spec-order-preview">
            {orderPreview ? (
              <img
                src={orderPreview.image_url}
                alt={`Preview ${orderPreview.name}`}
                loading="lazy"
              />
            ) : (
              <span aria-hidden="true">Jersey</span>
            )}
          </div>
          <a className="pbtn" href="/kontak#form-pemesanan">
            Buka Form Pemesanan
          </a>
        </div>
      </section>
    </Page>
  );
}
