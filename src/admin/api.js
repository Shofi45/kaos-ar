import { supabase } from "../supabase";
import { compileMind } from "./compileMind";
import { AR_URL } from "../config";
import { compressImage } from "./image";

const BUCKET = "designs";
const COMBINED = "all/targets.mind";

export const slugOk = (s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s);

// Ambil ID video (11 karakter) dari berbagai bentuk link YouTube
export const parseYouTube = (input) => {
  const v = (input || "").trim();
  if (/^[\w-]{11}$/.test(v)) return v;
  try {
    const u = new URL(v);
    const host = u.hostname.replace(/^(www|m)\./, "");
    let id = "";
    if (host === "youtu.be") {
      id = u.pathname.slice(1).split("/")[0];
    } else if (
      host === "youtube.com" ||
      host === "music.youtube.com" ||
      host === "youtube-nocookie.com"
    ) {
      if (u.pathname === "/watch") {
        id = u.searchParams.get("v") || "";
      } else {
        const m = u.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{11})/);
        if (m) id = m[1];
      }
    }
    return /^[\w-]{11}$/.test(id) ? id : "";
  } catch {
    return "";
  }
};

// Link yang dicetak di QR: halaman video milik desain itu
export const designLink = (slug) => `${AR_URL}/video/${slug}`;

// Untuk mengetes dari komputer sendiri
export const localLink = (slug) => `${window.location.origin}/video/${slug}`;

export const rupiah = (n) => "Rp " + Number(n).toLocaleString("id-ID");

export const visible = (list, q, filter, textOf) =>
  list.filter((x) => {
    const okStatus = filter === "all" || (filter === "aktif") === x.active;
    return okStatus && textOf(x).toLowerCase().includes(q.trim().toLowerCase());
  });

const withV = (u) => `${u}?v=${Date.now()}`;

const uploadFile = async (path, file, type) => {
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    upsert: true,
    contentType: type,
    cacheControl: "3600",
  });
  if (error) throw error;
  return withV(supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
};

export const fetchDesigns = () =>
  supabase
    .from("designs")
    .select("*")
    .order("created_at", { ascending: false });

const rebuild = async (onProgress) => {
  const { data: rows, error } = await supabase
    .from("designs")
    .select("slug, image_url")
    .eq("active", true)
    .not("image_url", "is", null)
    .order("created_at", { ascending: true });
  if (error) throw error;
  if (!rows.length) return;

  const blobs = await Promise.all(
    rows.map(async (r) => {
      const res = await fetch(r.image_url);
      if (!res.ok) throw new Error(`Gambar ${r.slug} tidak bisa diambil`);
      return res.blob();
    }),
  );

  const mind = await compileMind(blobs, onProgress);
  const target_url = await uploadFile(
    COMBINED,
    mind,
    "application/octet-stream",
  );

  const results = await Promise.all(
    rows.map((r, i) =>
      supabase
        .from("designs")
        .update({ pos: i, target_url })
        .eq("slug", r.slug),
    ),
  );
  const failed = results.find((x) => x.error);
  if (failed) throw failed.error;
};

export const saveDesign = async ({
  slug,
  title,
  imageFile,
  videoFile,
  videoSource = "upload",
  youtubeUrl = "",
  youtubePortrait = false,
  game = {},
  old,
  onProgress,
}) => {
  const image_url = imageFile
    ? await uploadFile(`${slug}/image`, imageFile, imageFile.type)
    : old.image_url;
  const video_url = videoFile
    ? await uploadFile(`${slug}/video.mp4`, videoFile, "video/mp4")
    : old?.video_url || "";
  const youtube_id = videoSource === "youtube" ? parseYouTube(youtubeUrl) : "";
  if (videoSource === "youtube" && !youtube_id) {
    throw new Error("Link YouTube tidak valid.");
  }

  const { error } = await supabase.from("designs").upsert({
    slug,
    title: title.trim() || old?.title || slug,
    image_url,
    video_url,
    video_source: videoSource,
    youtube_id,
    youtube_portrait: videoSource === "youtube" && youtubePortrait,
    game,
    target_url: old?.target_url || "",
    active: old ? old.active : true,
  });
  if (error) throw error;

  if (imageFile || !old) await rebuild(onProgress);
};

export const toggleDesign = async (d) => {
  const res = await supabase
    .from("designs")
    .update({ active: !d.active })
    .eq("slug", d.slug);
  if (res.error) return res;
  try {
    await rebuild();
  } catch (error) {
    return { error };
  }
  return res;
};

export const removeDesign = async (d) => {
  await supabase.storage
    .from(BUCKET)
    .remove([
      `${d.slug}/image`,
      `${d.slug}/video.mp4`,
      `${d.slug}/target.mind`,
    ]);
  const res = await supabase.from("designs").delete().eq("slug", d.slug);
  if (res.error) return res;
  try {
    await rebuild();
  } catch (error) {
    return { error };
  }
  return res;
};

export const fetchProducts = () =>
  supabase
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });

export const saveProduct = async (p) => {
  const id = p.old?.id || crypto.randomUUID();
  const keep = p.keep || [];
  const uploaded = [];
  for (const [i, f] of (p.newFiles || []).entries()) {
    uploaded.push(
      await uploadFile(`products/${id}/${Date.now()}-${i}`, f, f.type),
    );
  }
  const images = [...keep, ...uploaded];
  const image_url = images[0] || "";
  const pathOf = (u) => (u.split("/designs/")[1] || "").split("?")[0];
  const before = p.old?.images?.length
    ? p.old.images
    : p.old?.image_url
      ? [p.old.image_url]
      : [];
  const gone = before
    .filter((u) => !keep.includes(u))
    .map(pathOf)
    .filter(Boolean);

  const { error } = await supabase.from("products").upsert({
    id,
    name: p.name,
    price: p.price,
    description: p.description,
    old_price: p.old_price,
    catalog_slug: p.catalog_slug,
    category: p.category,
    images,
    fabric: p.fabric || "",
    print_type: p.print_type || "",
    description: p.description || "",
    image_url,
    shopee_url: p.shopee_url,
    design_slug: p.design_slug || null,
    active: p.old ? p.old.active : true,
  });
  if (error) throw error;
  if (gone.length) await supabase.storage.from(BUCKET).remove(gone);
};

export const toggleProduct = (p) =>
  supabase.from("products").update({ active: !p.active }).eq("id", p.id);

export const removeProduct = async (p) => {
  const urls = p.images?.length ? p.images : p.image_url ? [p.image_url] : [];
  const paths = urls
    .map((u) => (u.split("/designs/")[1] || "").split("?")[0])
    .filter(Boolean);
  await supabase.storage.from(BUCKET).remove(paths);
  return supabase.from("products").delete().eq("id", p.id);
};
export const fetchGallery = () =>
  supabase
    .from("gallery")
    .select("*")
    .order("created_at", { ascending: false });

export const saveGalleryItem = async (g) => {
  const id = g.old?.id || crypto.randomUUID();
  const image_url = g.imageFile
    ? await uploadFile(`gallery/${id}/image`, g.imageFile, g.imageFile.type)
    : g.old.image_url;

  const { error } = await supabase.from("gallery").upsert({
    id,
    title: g.title,
    image_url,
    active: g.old ? g.old.active : true,
  });
  if (error) throw error;
};

export const toggleGallery = (g) =>
  supabase.from("gallery").update({ active: !g.active }).eq("id", g.id);

export const removeGallery = async (g) => {
  await supabase.storage.from(BUCKET).remove([`gallery/${g.id}/image`]);
  return supabase.from("gallery").delete().eq("id", g.id);
};

export const uploadFabricImage = async (file, id) => {
  const compressed = await compressImage(file);
  const path = `fabrics/${id}/${crypto.randomUUID()}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, compressed, {
    upsert: false,
    contentType: compressed.type,
    cacheControl: "3600",
  });
  if (error) throw error;
  const image_url = withV(
    supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl,
  );
  return { image_url, image_path: path };
};

export const removeFabricImage = async (path) => {
  if (!path) return;
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) throw error;
};

export const uploadOrderOptionImage = async (file, id) => {
  const compressed = await compressImage(file);
  const path = `order-options/${id}/${crypto.randomUUID()}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, compressed, {
    upsert: false,
    contentType: compressed.type,
    cacheControl: "3600",
  });
  if (error) throw error;
  const image_url = withV(
    supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl,
  );
  return { image_url, image_path: path };
};

export const removeOrderOptionImage = async (path) => {
  if (!path) return;
  const { error } = await supabase.storage.from(BUCKET).remove([path]);
  if (error) throw error;
};
