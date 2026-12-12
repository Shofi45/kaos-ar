import { useEffect, useState } from "react";
import { fetchContent, saveContent } from "../content";
import {
  removeOrderOptionImage,
  uploadOrderOptionImage,
} from "./api";

const TYPES = [
  { key: "collar_options", label: "Model kerah" },
  { key: "pattern_options", label: "Jenis pola" },
  { key: "size_options", label: "Daftar ukuran" },
];

const blank = {
  name: "",
  description: "",
  extra_cost: "0",
  image_url: "",
  image_path: "",
};

export default function OrderOptionsTab({ onError }) {
  const [activeKey, setActiveKey] = useState(TYPES[0].key);
  const [contents, setContents] = useState({});
  const [draft, setDraft] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ ok: true, text: "" });

  useEffect(() => {
    let active = true;
    Promise.all(
      TYPES.map(async ({ key }) => [key, await fetchContent(key, true)]),
    )
      .then((entries) => {
        if (active) setContents(Object.fromEntries(entries));
      })
      .catch((error) => {
        if (active) setMsg({ ok: false, text: error.message || String(error) });
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const activeType = TYPES.find(({ key }) => key === activeKey);
  const content = contents[activeKey] || { title: "", list: [] };
  const items = content.list || [];

  const reset = () => {
    setDraft(blank);
    setEditing(null);
    setFile(null);
    setFileKey((key) => key + 1);
  };

  const changeType = (key) => {
    setActiveKey(key);
    reset();
    setMsg({ ok: true, text: "" });
  };

  const submit = async () => {
    const name = draft.name.trim();
    const description = draft.description.trim();
    if (!name) return setMsg({ ok: false, text: "Nama opsi wajib diisi." });
    if (!description)
      return setMsg({ ok: false, text: "Keterangan opsi wajib diisi." });
    const costText = String(draft.extra_cost ?? "0").trim();
    if (costText && !/^\d+$/.test(costText))
      return setMsg({ ok: false, text: "Biaya tambahan harus angka rupiah bulat." });
    if (file && !/\.(png|jpe?g|webp)$/i.test(file.name))
      return setMsg({ ok: false, text: "Gambar harus PNG, JPG, atau WEBP." });

    setBusy(true);
    setMsg({ ok: true, text: "" });
    let uploaded = null;
    try {
      const id =
        editing?.id ||
        `${activeKey}-${crypto.randomUUID()}`;
      if (file) uploaded = await uploadOrderOptionImage(file, id);
      const item = {
        id,
        name,
        description,
        extra_cost: Number(costText || 0),
        image_url: uploaded?.image_url || editing?.image_url || "",
        image_path: uploaded?.image_path || editing?.image_path || "",
      };
      const next = editing
        ? items.map((current) => (current.id === editing.id ? item : current))
        : [...items, item];
      await saveContent(activeKey, { ...content, list: next });
      setContents((current) => ({
        ...current,
        [activeKey]: { ...content, list: next },
      }));
      const oldPath = editing?.image_path;
      reset();
      if (uploaded && oldPath) await removeOrderOptionImage(oldPath);
      setMsg({ ok: true, text: "Opsi pesanan berhasil disimpan." });
    } catch (error) {
      if (uploaded) {
        try {
          await removeOrderOptionImage(uploaded.image_path);
        } catch {}
      }
      const text = error.message || String(error);
      setMsg({ ok: false, text });
      onError?.(text);
    } finally {
      setBusy(false);
    }
  };

  const edit = (item) => {
    setEditing(item);
    setDraft({
      name: item.name || "",
      description: item.description || "",
      extra_cost: String(item.extra_cost || 0),
      image_url: item.image_url || "",
      image_path: item.image_path || "",
    });
    setFile(null);
    setFileKey((key) => key + 1);
  };

  const remove = async (item) => {
    if (!window.confirm(`Hapus opsi "${item.name}"?`)) return;
    setBusy(true);
    try {
      const next = items.filter((current) => current.id !== item.id);
      await saveContent(activeKey, { ...content, list: next });
      setContents((current) => ({
        ...current,
        [activeKey]: { ...content, list: next },
      }));
      if (editing?.id === item.id) reset();
      await removeOrderOptionImage(item.image_path);
      setMsg({ ok: true, text: "Opsi pesanan berhasil dihapus." });
    } catch (error) {
      const text = error.message || String(error);
      setMsg({ ok: false, text });
      onError?.(text);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="ct">
      <h2>Opsi Pesanan</h2>
      <p className="hint">
        Kelola model kerah, jenis pola, ukuran, gambar, keterangan, dan biaya tambahan.
      </p>
      <div className="row" style={{ marginBottom: 12 }}>
        {TYPES.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            className={key === activeKey ? "small act" : "small"}
            onClick={() => changeType(key)}
          >
            {label}
          </button>
        ))}
      </div>
      {loading ? (
        <p className="hint">Memuat opsi pesanan...</p>
      ) : (
        <div className="adm-split">
          <div className="card">
            <h3>{editing ? `Ubah ${activeType.label}` : `Tambah ${activeType.label}`}</h3>
            <label>
              Nama
              <input
                type="text"
                maxLength={80}
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              />
            </label>
            <label>
              Keterangan
              <textarea
                rows={4}
                maxLength={500}
                value={draft.description}
                onChange={(event) =>
                  setDraft({ ...draft, description: event.target.value })
                }
              />
            </label>
            <label>
              Biaya tambahan (Rp)
              <input
                type="number"
                min="0"
                step="1000"
                value={draft.extra_cost}
                onChange={(event) =>
                  setDraft({ ...draft, extra_cost: event.target.value })
                }
              />
              <small className="hint">Isi 0 jika tidak ada biaya tambahan.</small>
            </label>
            <label>
              Gambar {editing ? "(kosongkan jika tidak diganti)" : ""}
              <input
                key={fileKey}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={busy}
                onChange={(event) => setFile(event.target.files[0] || null)}
              />
            </label>
            {file && <p className="hint">{file.name} akan dikompres otomatis.</p>}
            {!file && editing?.image_url && (
              <img className="adm-thumb" src={editing.image_url} alt="" />
            )}
            <button type="button" onClick={submit} disabled={busy}>
              {busy ? "Menyimpan..." : editing ? "Simpan perubahan" : "Tambah opsi"}
            </button>
            {editing && (
              <button type="button" className="small ghost" onClick={reset} disabled={busy}>
                Batal ubah
              </button>
            )}
            {msg.text && (
              <p className={msg.ok ? "hint" : "err"} role="status">
                {msg.text}
              </p>
            )}
          </div>
          <div className="adm-list">
            {!items.length && (
              <p className="hint">Belum ada {activeType.label.toLowerCase()}.</p>
            )}
            {items.map((item) => (
              <article className="card" key={item.id}>
                {item.image_url && (
                  <img className="adm-thumb" src={item.image_url} alt={item.name} />
                )}
                <strong>{item.name}</strong>
                <p>{item.description}</p>
                <p className="hint">
                  Tambahan:{" "}
                  {Number(item.extra_cost) > 0
                    ? `Rp ${Number(item.extra_cost).toLocaleString("id-ID")}`
                    : "Tidak ada"}
                </p>
                <div className="row">
                  <button type="button" className="small" onClick={() => edit(item)} disabled={busy}>
                    Ubah
                  </button>
                  <button type="button" className="small danger" onClick={() => remove(item)} disabled={busy}>
                    Hapus
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
