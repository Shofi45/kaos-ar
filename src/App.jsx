import { useEffect, useState } from "react";
import ARShirt from "./ARShirt";
import CameraTest from "./CameraTest";
import Admin from "./Admin";
import CatalogHome from "./CatalogHome";
import Katalog from "./Katalog";
import Home from "./pages/Home";
import Tentang from "./pages/Tentang";
import Dokumentasi from "./pages/Dokumentasi";
import Kontak from "./pages/Kontak";
import Galeri from "./pages/Galeri";
import FabricCatalog from "./pages/FabricCatalog";
import JerseySpecification from "./pages/JerseySpecification";
import VideoPage from "./pages/VideoPage";
import ProdukDetail from "./pages/ProdukDetail";
import GaleriDetail from "./pages/GaleriDetail";
import { KATALOG_URL, SITE_URL } from "./config";
import { supabase } from "./supabase";

const params = new URLSearchParams(window.location.search);
const DEBUG = params.has("debug");
const ADMIN = params.has("admin");
const SHOP = params.has("produk");
const SLUG = params.get("d");
const PATH = window.location.pathname.replace(/\/+$/, "") || "/";
const KATALOG_MATCH = PATH.match(/^\/katalog(?:\/([^/]+))?$/);
const AR_HOST =
  window.location.hostname.startsWith("ar.") ||
  params.has("ar") ||
  DEBUG ||
  Boolean(SLUG);
const PAGES = {
  "/": Home,
  "/tentang": Tentang,
  "/dokumentasi": Dokumentasi,
  "/galeri": Galeri,
  "/kontak": Kontak,
  "/jenis-kain-jersey": FabricCatalog,
  "/spesifikasi-jersey": JerseySpecification,
};

async function loadDesign(slug) {
  if (supabase && !slug) {
    const { data, error } = await supabase
      .from("designs")
      .select(
        "slug, title, game, target_url, video_url, video_source, youtube_id, youtube_portrait",
      )
      .not("pos", "is", null)
      .order("pos", { ascending: true });
    if (error) console.error(error);
    if (data && data.length) {
      return {
        target: data[0].target_url,
        videos: data.map((d) => d.video_url),
        yt: data.map((d) => (d.video_source === "youtube" ? d.youtube_id : "")),
        ytp: data.map((d) => Boolean(d.youtube_portrait)),
        slugs: data.map((d) => d.slug),
        titles: data.map((d) => d.title),
        games: data.map((d) => d.game),
      };
    }
  }
  slug = slug || "contoh";
  if (supabase) {
    const { data, error } = await supabase
      .from("designs")
      .select(
        "slug, title, game, target_url, video_url, video_source, youtube_id, youtube_portrait",
      )
      .eq("slug", slug)
      .eq("active", true)
      .maybeSingle();
    if (error) console.error(error);
    if (data) {
      return {
        slug: data.slug,
        title: data.title,
        game: data.game,
        target: data.target_url,
        video: data.video_url,
        yt: [data.video_source === "youtube" ? data.youtube_id : ""],
        ytp: [Boolean(data.youtube_portrait)],
      };
    }
  }
  const r = await fetch(import.meta.env.BASE_URL + "designs.json", {
    cache: "no-cache",
  });
  if (!r.ok) throw new Error("Daftar desain tidak bisa dimuat.");
  const list = await r.json();
  if (!list[slug]) throw new Error(`Desain "${slug}" tidak ditemukan.`);
  return { ...list[slug], slug };
}

function Viewer() {
  const [mode, setMode] = useState("menu");
  const [design, setDesign] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDesign(SLUG)
      .then(setDesign)
      .catch((e) => setError(e.message));
  }, []);

  if (mode === "ar" && design) {
    return <ARShirt design={design} onBack={() => setMode("menu")} />;
  }
  if (mode === "test") return <CameraTest onBack={() => setMode("menu")} />;

  return (
    <div className="ar-overlay">
      <h1>AR Kaos &amp; Jersey</h1>
      <p>Arahkan kamera ke desain di kaos atau jersey.</p>
      {error && <p className="ar-error">{error}</p>}
      <button disabled={!design} onClick={() => setMode("ar")}>
        {design || error ? "Mulai AR" : "Memuat..."}
      </button>
      <a className="ar-link" href={SITE_URL} target="_blank" rel="noreferrer">
        Lihat produk kami
      </a>
      {DEBUG && (
        <button className="ghost" onClick={() => setMode("test")}>
          Tes kamera dasar
        </button>
      )}
    </div>
  );
}

function Redirect({ to }) {
  useEffect(() => {
    window.location.replace(to);
  }, [to]);
  return null;
}

export default function App() {
  if (ADMIN) return <Admin />;
  if (KATALOG_MATCH) {
    return KATALOG_MATCH[1] ? (
      <Katalog catalogSlug={decodeURIComponent(KATALOG_MATCH[1])} />
    ) : (
      <CatalogHome />
    );
  }
  if (SHOP) return <Redirect to={KATALOG_URL} />;
  const produk = PATH.match(/^\/produk\/([^/]+)$/);
  if (produk) return <ProdukDetail id={decodeURIComponent(produk[1])} />;
  const galeri = PATH.match(/^\/galeri\/([^/]+)$/);
  if (galeri) return <GaleriDetail id={decodeURIComponent(galeri[1])} />;
  const video = PATH.match(/^\/video\/([^/]+)$/);
  if (video) return <VideoPage slug={decodeURIComponent(video[1])} />;
  const Page = PAGES[PATH];
  if (Page && !(PATH === "/" && AR_HOST)) return <Page />;
  return <Viewer />;
}
