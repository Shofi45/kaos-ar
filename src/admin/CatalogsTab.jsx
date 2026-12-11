import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../supabase";
import { fetchContent, saveContent } from "../content";

const slugify = (value) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function CatalogsTab({ onError }) {
  const [list, setList] = useState([]);
  const [counts, setCounts] = useState({});
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [categoriesText, setCategoriesText] = useState("");
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const formRef = useRef(null);

  const load = useCallback(async () => {
    const content = await fetchContent("catalogs", true);
    setList(content.list || []);
    const { data, error } = await supabase
      .from("products")
      .select("catalog_slug")
      .not("catalog_slug", "is", null);
    if (error) {
      onError(error.message);
    } else {
      const nextCounts = {};
      (data || []).forEach(({ catalog_slug }) => {
        nextCounts[catalog_slug] = (nextCounts[catalog_slug] || 0) + 1;
      });
      setCounts(nextCounts);
    }
    setLoading(false);
  }, [onError]);

  useEffect(() => {
    load();
  }, [load]);

  const reset = () => {
    setName("");
    setSlug("");
    setDescription("");
    setCategoriesText("");
    setEditing(null);
    setMsg("");
  };

  const submit = async () => {
    const cleanName = name.trim();
    const cleanSlug = editing?.slug || slugify(slug || cleanName);
    const categories = [
      ...new Set(
        categoriesText
          .split(",")
          .map((category) => category.trim())
          .filter(Boolean),
      ),
    ];
    if (!cleanName) return setMsg("Nama katalog wajib diisi.");
    if (!cleanSlug) return setMsg("Slug katalog tidak valid.");
    if (
      list.some(
        (catalog) =>
          catalog.slug.toLowerCase() === cleanSlug.toLowerCase() &&
          catalog.slug !== editing?.slug,
      )
    ) {
      return setMsg("Slug katalog sudah dipakai.");
    }

    setBusy(true);
    setMsg("");
    try {
      if (editing) {
        const removedCategories = (editing.categories || []).filter(
          (category) => !categories.includes(category),
        );
        if (removedCategories.length) {
          const { data, error } = await supabase
            .from("products")
            .select("id, category")
            .eq("catalog_slug", editing.slug)
            .in("category", removedCategories);
          if (error) throw error;
          if (data?.length) {
            const used = [...new Set(data.map((product) => product.category))];
            setMsg(
              `Subkategori ${used.join(", ")} masih digunakan produk. Pindahkan produk dulu.`,
            );
            return;
          }
        }
      }

      const catalog = {
        slug: cleanSlug,
        name: cleanName,
        description: description.trim(),
        categories,
      };
      const next = editing
        ? list.map((item) => (item.slug === editing.slug ? catalog : item))
        : [...list, catalog];
      await saveContent("catalogs", { list: next });
      setList(next);
      reset();
      await load();
    } catch (error) {
      setMsg(error.message || "Gagal menyimpan katalog.");
    } finally {
      setBusy(false);
    }
  };

  const edit = (catalog) => {
    setEditing(catalog);
    setName(catalog.name);
    setSlug(catalog.slug);
    setDescription(catalog.description || "");
    setCategoriesText((catalog.categories || []).join(", "));
    setMsg("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const remove = async (catalog) => {
    const used = counts[catalog.slug] || 0;
    if (used) {
      setMsg(`Katalog ini masih dipakai ${used} produk. Pindahkan produknya dulu.`);
      return;
    }
    if (!window.confirm(`Hapus katalog "${catalog.name}"?`)) return;
    setBusy(true);
    try {
      const next = list.filter((item) => item.slug !== catalog.slug);
      await saveContent("catalogs", { list: next });
      setList(next);
      if (editing?.slug === catalog.slug) reset();
      setMsg("Katalog berhasil dihapus.");
    } catch (error) {
      setMsg(error.message || "Gagal menghapus katalog.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ct">
      <div className="adm-split">
        <div className="ct-left" ref={formRef}>
          <div className="card">
            <h3>{editing ? "Ubah katalog" : "Tambah katalog"}</h3>
            <label>
              Nama katalog
              <input
                type="text"
                maxLength={60}
                placeholder="Contoh: Tas Serut"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (!editing) setSlug(slugify(event.target.value));
                }}
              />
            </label>
            {editing ? (
              <p className="hint">URL katalog: /katalog/{editing.slug}</p>
            ) : (
              <p className="hint">URL katalog: /katalog/{slug || "nama-katalog"}</p>
            )}
            <label>
              Keterangan (opsional)
              <textarea
                rows={3}
                maxLength={500}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
            <label>
              Subkategori
              <textarea
                rows={4}
                placeholder="Contoh: Futsal, Badminton, Voli"
                value={categoriesText}
                onChange={(event) => setCategoriesText(event.target.value)}
              />
              <small className="hint">
                Pisahkan setiap subkategori dengan koma.
              </small>
            </label>
            <button onClick={submit} disabled={busy}>
              {busy
                ? "Menyimpan..."
                : editing
                  ? "Simpan perubahan"
                  : "Tambah katalog"}
            </button>
            {editing && (
              <button className="small ghost" onClick={reset} disabled={busy}>
                Batal ubah
              </button>
            )}
            {msg && <p className="err">{msg}</p>}
          </div>
        </div>

        <div className="ct-stack">
          {loading && <p className="hint">Memuat...</p>}
          {!loading && !list.length && (
            <p className="hint">Belum ada katalog.</p>
          )}
          {list.map((catalog, index) => (
            <article className="card ct-item" key={catalog.slug}>
              <div className="ct-item-main">
                <span className="ct-num">{index + 1}</span>
                <div>
                  <strong>{catalog.name}</strong>
                  <p className="hint">/katalog/{catalog.slug}</p>
                  <span className="ct-chip">
                    {counts[catalog.slug] || 0} produk
                  </span>
                  <p className="hint">
                    {(catalog.categories || []).join(", ") ||
                      "Belum ada subkategori"}
                  </p>
                </div>
              </div>
              <div className="ct-actions">
                <button className="small" onClick={() => edit(catalog)}>
                  Ubah
                </button>
                <button
                  className="small danger"
                  onClick={() => remove(catalog)}
                  disabled={busy}
                >
                  Hapus
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
