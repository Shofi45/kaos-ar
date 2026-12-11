import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

export default function FabricCard({ fabric }) {
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    if (!previewOpen) return;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setPreviewOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [previewOpen]);

  return (
    <>
      <article className="fabric-card">
        <button
          className="fabric-preview-trigger"
          type="button"
          onClick={() => setPreviewOpen(true)}
          aria-label={`Lihat pratinjau kain ${fabric.name}`}
        >
          {fabric.image_url ? (
            <img src={fabric.image_url} alt={fabric.name} loading="lazy" />
          ) : (
            <div className="fabric-image-placeholder">
              <span>Foto belum ditambahkan</span>
            </div>
          )}
          <span>Lihat pratinjau</span>
        </button>
        <div>
          <h3>{fabric.name}</h3>
          {Number(fabric.extra_cost) > 0 && (
            <span className="fabric-extra-cost">
              Biaya tambahan +Rp{" "}
              {Number(fabric.extra_cost).toLocaleString("id-ID")}
            </span>
          )}
        </div>
      </article>

      {previewOpen &&
        createPortal(
          <div
            className="fabric-preview-modal"
            onClick={() => setPreviewOpen(false)}
            role="presentation"
          >
            <div
              className="fabric-preview-content"
              role="dialog"
              aria-modal="true"
              aria-label={`Pratinjau kain ${fabric.name}`}
              onClick={(event) => event.stopPropagation()}
            >
              <button
                className="fabric-preview-close"
                type="button"
                onClick={() => setPreviewOpen(false)}
                aria-label="Tutup pratinjau"
              >
                ×
              </button>
              {fabric.image_url ? (
                <img src={fabric.image_url} alt={fabric.name} />
              ) : (
                <div className="fabric-image-placeholder fabric-preview-empty">
                  <span>Foto belum ditambahkan</span>
                </div>
              )}
              <h2>{fabric.name}</h2>
              {fabric.description && <p>{fabric.description}</p>}
              {Number(fabric.extra_cost) > 0 && (
                <span className="fabric-extra-cost">
                  Biaya tambahan +Rp{" "}
                  {Number(fabric.extra_cost).toLocaleString("id-ID")}
                </span>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
