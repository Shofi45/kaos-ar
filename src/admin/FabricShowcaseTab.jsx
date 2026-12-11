import { useEffect, useState } from "react";
import { fetchContent, saveContent } from "../content";
import { removeFabricImage, uploadFabricImage } from "./api";

const blank = {
  name: "",
  description: "",
  extra_cost: "0",
  image_url: "",
  image_path: "",
};

export default function FabricShowcaseTab() {
  const [items, setItems] = useState([]);
  const [draft, setDraft] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ ok: true, text: "" });

  useEffect(() => {
    let active = true;
    fetchContent("kain_showcase", true)
      .then((content) => {
        if (active) setItems(content.list || []);
      })
      .catch((error) => {
        if (active) setMsg({ ok: false, text: error.message || String(error) });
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
    setFile(null);
    setFileKey((key) => key + 1);
    setMsg({ ok: true, text: "" });
  };

  const submit = async () => {
    const name = draft.name.trim();
    const description = draft.description.trim();
    if (!name) return setMsg({ ok: false, text: "Nama jenis kain wajib diisi." });
    if (!description)
      return setMsg({ ok: false, text: "Keterangan jenis kain wajib diisi." });
    const extraCostValue = String(draft.extra_cost ?? "0").trim();
    if (extraCostValue && !/^\d+$/.test(extraCostValue))
      return setMsg({
        ok: false,
        text: "Biaya tambahan harus berupa angka rupiah bulat.",
      });
    if (!editing && !file)
      return setMsg({ ok: false, text: "Pilih gambar jenis kain." });
    if (file && !/\.(png|jpe?g|webp)$/i.test(file.name))
      return setMsg({ ok: false, text: "Gambar harus PNG, JPG, atau WEBP." });

    setBusy(true);
    setMsg({ ok: true, text: "" });
    let uploaded;
    let cleanupWarning = "";
    try {
      const id = editing?.id || crypto.randomUUID();
      uploaded = file ? await uploadFabricImage(file, id) : null;
      const item = {
        id,
        name,
        description,
        extra_cost: Number(extraCostValue || 0),
        image_url: uploaded?.image_url || editing?.image_url,
        image_path: uploaded?.image_path || editing?.image_path || "",
      };
      const next = editing
        ? items.map((current) => (current.id === editing.id ? item : current))
        : [...items, item];

      try {
        await saveContent("kain_showcase", {
          title: "Jenis-jenis Kain Jersey",
          list: next,
        });
      } catch (error) {
        if (uploaded) {
          try {
            await removeFabricImage(uploaded.image_path);
          } catch (cleanupError) {
            throw new Error(
              `${error.message || error} Gambar baru juga gagal dibersihkan: ${cleanupError.message || cleanupError}`,
            );
          }
        }
        throw error;
      }

      setItems(next);
      const previousImagePath = editing?.image_path;
      reset();
      if (uploaded && previousImagePath) {
        try {
          await removeFabricImage(previousImagePath);
        } catch (error) {
          cleanupWarning = `Data tersimpan, tetapi gambar lama gagal dihapus: ${error.message || error}`;
        }
      }
      setMsg(
        cleanupWarning
          ? { ok: false, text: cleanupWarning }
          : { ok: true, text: "Jenis kain berhasil disimpan." },
      );
    } catch (error) {
      setMsg({ ok: false, text: error.message || String(error) });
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
    setMsg({ ok: true, text: "" });
  };

  const remove = async (item) => {
    if (!window.confirm(`Hapus jenis kain "${item.name}"?`)) return;
    const next = items.filter((current) => current.id !== item.id);
    setBusy(true);
    setMsg({ ok: true, text: "" });
    try {
      await saveContent("kain_showcase", {
        title: "Jenis-jenis Kain Jersey",
        list: next,
      });
      setItems(next);
      if (editing?.id === item.id) reset();
      try {
        await removeFabricImage(item.image_path);
        setMsg({ ok: true, text: "Jenis kain berhasil dihapus." });
      } catch (error) {
        setMsg({
          ok: false,
          text: `Jenis kain dihapus, tetapi gambarnya gagal dihapus: ${error.message || error}`,
        });
      }
    } catch (error) {
      setMsg({ ok: false, text: error.message || String(error) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="ct">
      <h2>Etalase jenis kain jersey di beranda</h2>
      <p className="hint">
        Kelola nama, gambar, dan keterangan bahan yang tampil di bawah Galeri.
      </p>
      <div className="adm-split">
        <div className="card">
          <h3>{editing ? "Ubah jenis kain" : "Tambah jenis kain"}</h3>
          <label>
            Nama jenis kain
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
            <textarea
              rows={4}
              maxLength={1200}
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
            Gambar {editing && "(kosongkan jika tidak diganti)"}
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
          <button onClick={submit} disabled={busy}>
            {busy
              ? "Menyimpan..."
              : editing
                ? "Simpan perubahan"
                : "Tambah jenis kain"}
          </button>
          {editing && (
            <button className="small ghost" onClick={reset} disabled={busy}>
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
          {loading && <p className="hint">Memuat...</p>}
          {!loading && !items.length && (
            <p className="hint">Belum ada jenis kain untuk ditampilkan.</p>
          )}
          {items.map((item) => (
            <article className="card" key={item.id}>
              {item.image_url && (
                <img
                  className="adm-thumb"
                  src={item.image_url}
                  alt={item.name}
                  loading="lazy"
                />
              )}
              <strong>{item.name}</strong>
              <p>{item.description}</p>
              <p className="hint">
                Biaya tambahan:{" "}
                {Number(item.extra_cost) > 0
                  ? `Rp ${Number(item.extra_cost).toLocaleString("id-ID")}`
                  : "Tidak ada"}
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
