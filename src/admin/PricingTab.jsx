import { useEffect, useState } from "react";
import { DEFAULTS, fetchContent, saveContent } from "../content";

const blank = {
  name: "",
  description: "",
  features: "",
  unit: "pcs",
  retail_price: "",
  bulk_price: "",
  bulk_min_qty: "6",
};

const formatRupiah = (amount) =>
  `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;

const readPositiveInteger = (value, label) => {
  const text = String(value).trim();
  if (!/^\d+$/.test(text)) {
    throw new Error(`${label} harus berupa angka bulat.`);
  }
  const number = Number(text);
  if (!Number.isSafeInteger(number) || number < 1) {
    throw new Error(`${label} harus lebih besar dari 0.`);
  }
  return number;
};

export default function PricingTab() {
  const [content, setContent] = useState(DEFAULTS.pricing);
  const [draft, setDraft] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ ok: true, text: "" });
  const items = content.list || [];

  useEffect(() => {
    let active = true;
    fetchContent("pricing", true)
      .then((result) => {
        if (active) setContent(result);
      })
      .catch((error) => {
        if (active)
          setMessage({ ok: false, text: error.message || String(error) });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const reset = () => {
    setDraft(blank);
    setEditing(null);
    setMessage({ ok: true, text: "" });
  };

  const submit = async () => {
    const name = draft.name.trim();
    const unit = draft.unit.trim();
    if (!name) return setMessage({ ok: false, text: "Nama paket wajib diisi." });
    if (!unit) return setMessage({ ok: false, text: "Satuan wajib diisi." });

    let retailPrice;
    let bulkPrice;
    let bulkMinQty;
    try {
      retailPrice = readPositiveInteger(draft.retail_price, "Harga eceran");
      bulkPrice = readPositiveInteger(draft.bulk_price, "Harga grosir");
      bulkMinQty = readPositiveInteger(
        draft.bulk_min_qty,
        "Jumlah minimal harga grosir",
      );
    } catch (error) {
      return setMessage({ ok: false, text: error.message || String(error) });
    }

    const item = {
      id: editing?.id || crypto.randomUUID(),
      name,
      description: draft.description.trim(),
      features: draft.features
        .split(/\r?\n/)
        .map((feature) => feature.trim())
        .filter(Boolean),
      unit,
      retail_price: retailPrice,
      bulk_price: bulkPrice,
      bulk_min_qty: bulkMinQty,
    };
    const next = editing
      ? items.map((current) => (current.id === editing.id ? item : current))
      : [...items, item];

    setBusy(true);
    setMessage({ ok: true, text: "" });
    try {
      await saveContent("pricing", { ...content, list: next });
      setContent((current) => ({ ...current, list: next }));
      reset();
      setMessage({ ok: true, text: "Paket harga berhasil disimpan." });
    } catch (error) {
      setMessage({ ok: false, text: error.message || String(error) });
    } finally {
      setBusy(false);
    }
  };

  const edit = (item) => {
    setEditing(item);
    setDraft({
      name: item.name || "",
      description: item.description || "",
      features: Array.isArray(item.features) ? item.features.join("\n") : "",
      unit: item.unit || "pcs",
      retail_price: String(item.retail_price ?? ""),
      bulk_price: String(item.bulk_price ?? ""),
      bulk_min_qty: String(item.bulk_min_qty ?? 6),
    });
    setMessage({ ok: true, text: "" });
  };

  const remove = async (item) => {
    if (!window.confirm(`Hapus paket harga "${item.name}"?`)) return;
    const next = items.filter((current) => current.id !== item.id);
    setBusy(true);
    setMessage({ ok: true, text: "" });
    try {
      await saveContent("pricing", { ...content, list: next });
      setContent((current) => ({ ...current, list: next }));
      if (editing?.id === item.id) reset();
      setMessage({ ok: true, text: "Paket harga berhasil dihapus." });
    } catch (error) {
      setMessage({ ok: false, text: error.message || String(error) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="ct">
      <h2>Kelola harga jersey</h2>
      <p className="hint">
        Tambah, ubah, atau hapus paket harga yang tampil di halaman beranda.
      </p>
      <div className="adm-split">
        <div className="card">
          <h3>{editing ? "Ubah paket harga" : "Tambah paket harga"}</h3>
          <label>
            Nama paket
            <input
              type="text"
              maxLength={80}
              value={draft.name}
              onChange={(event) =>
                setDraft({ ...draft, name: event.target.value })
              }
            />
          </label>
          <label>
            Keterangan
            <input
              type="text"
              maxLength={160}
              value={draft.description}
              onChange={(event) =>
                setDraft({ ...draft, description: event.target.value })
              }
            />
          </label>
          <label>
            Checklist keunggulan (satu baris per item)
            <textarea
              rows={5}
              maxLength={1000}
              value={draft.features}
              onChange={(event) =>
                setDraft({ ...draft, features: event.target.value })
              }
            />
          </label>
          <label>
            Satuan harga
            <input
              type="text"
              maxLength={20}
              placeholder="pcs atau stel"
              value={draft.unit}
              onChange={(event) =>
                setDraft({ ...draft, unit: event.target.value })
              }
            />
          </label>
          <label>
            Harga eceran (Rp)
            <input
              type="number"
              min="1"
              step="1000"
              value={draft.retail_price}
              onChange={(event) =>
                setDraft({ ...draft, retail_price: event.target.value })
              }
            />
          </label>
          <label>
            Harga grosir (Rp)
            <input
              type="number"
              min="1"
              step="1000"
              value={draft.bulk_price}
              onChange={(event) =>
                setDraft({ ...draft, bulk_price: event.target.value })
              }
            />
          </label>
          <label>
            Minimal jumlah untuk harga grosir
            <input
              type="number"
              min="1"
              step="1"
              value={draft.bulk_min_qty}
              onChange={(event) =>
                setDraft({ ...draft, bulk_min_qty: event.target.value })
              }
            />
          </label>
          <button onClick={submit} disabled={busy}>
            {busy
              ? "Menyimpan..."
              : editing
                ? "Simpan perubahan"
                : "Tambah paket harga"}
          </button>
          {editing && (
            <button className="small ghost" onClick={reset} disabled={busy}>
              Batal ubah
            </button>
          )}
          {message.text && (
            <p className={message.ok ? "hint" : "err"} role="status">
              {message.text}
            </p>
          )}
        </div>

        <div className="adm-list">
          {loading && <p className="hint">Memuat paket harga...</p>}
          {!loading && !items.length && (
            <p className="hint">Belum ada paket harga.</p>
          )}
          {items.map((item) => (
            <article className="card" key={item.id}>
              <strong>{item.name}</strong>
              {item.description && <p>{item.description}</p>}
              {!!item.features?.length && (
                <ul className="price-admin-features">
                  {item.features.map((feature, index) => (
                    <li key={`${item.id}-${index}`}>{feature}</li>
                  ))}
                </ul>
              )}
              <p className="hint">
                Eceran: {formatRupiah(item.retail_price)} / {item.unit}
              </p>
              <p className="hint">
                {item.bulk_min_qty}+ {item.unit}:{" "}
                {formatRupiah(item.bulk_price)} / {item.unit}
              </p>
              <div className="row">
                <button
                  className="small"
                  onClick={() => edit(item)}
                  disabled={busy}
                >
                  Ubah
                </button>
                <button
                  className="small danger"
                  onClick={() => remove(item)}
                  disabled={busy}
                >
                  Hapus
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
