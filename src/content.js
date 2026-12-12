import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import {
  ADDRESS,
  EMAIL,
  INSTAGRAM_URL,
  MENU,
  REWARD_CODE,
  REWARD_TEXT,
  SHOPEE_URL,
  WA_NUMBER,
} from "./config";

// Halaman yang benar-benar ada di situs (dipakai pilihan menu di admin)
export const PAGE_OPTIONS = MENU.map((m) => ({
  value: m.path,
  label: m.label,
}));

export const DEFAULTS = {
  home: {
    tag: "KAOS & JERSEY DENGAN EFEK AR",
    title: "Kaos dan jersey yang bisa hidup.",
    lead: "Zayfen membuat kaos, jersey olahraga, dan merchandise dengan efek AR. Arahkan kamera HP ke desainnya, lalu lihat animasinya muncul.",
    searchPlaceholder: "Cari kaos, jersey, atau merchandise...",
    floatText: "Scan, lalu lihat hidup",
    featuredTitle: "Produk pilihan",
    featuredNote: "Pilihan terbaru dari Zayfen.",
    featuresTitle: "Kenapa Zayfen?",
    features: [
      {
        title: "Efek AR",
        text: "Desain di kaos dan jersey bergerak lewat kamera HP.",
        icon: "ar",
      },
      {
        title: "Tanpa aplikasi",
        text: "Cukup browser, tidak perlu unduh apa pun.",
        icon: "phone",
      },
      {
        title: "Koleksi dan hadiah",
        text: "Scan semua desain, dapatkan kode diskon.",
        icon: "star",
      },
      {
        title: "Beli di Shopee",
        text: "Pesanan aman lewat toko resmi kami.",
        icon: "bag",
      },
    ],
    stepsTitle: "Cara kerja",
    steps: [
      {
        title: "Pilih kaos atau jersey",
        text: "Pilih kaos, jersey, atau merchandise Zayfen yang kamu suka.",
      },
      {
        title: "Scan desainnya",
        text: "Buka kamera lewat tombol Scan AR, lalu arahkan ke gambar di kaos atau jersey.",
      },
      {
        title: "Lihat jadi hidup",
        text: "Animasi muncul di atas desain. Kumpulkan semua desain untuk dapat hadiah.",
      },
    ],
    phoneTitle: "Langsung dari kamera HP",
    phoneText:
      "Scan QR atau buka link Scan AR, izinkan kamera, lalu arahkan ke desain di kaos atau jersey. Animasinya muncul tanpa unduh aplikasi.",
    jerseyTag: "KOLEKSI JERSEY",
    jerseyTitle: "Jersey untuk tim dan komunitas",
    jerseyNote:
      "Temukan jersey olahraga untuk tim, komunitas, sekolah, dan kegiatanmu.",
    promoTag: "KOLEKSI DESAIN",
    ctaTitle: "Sudah punya kaos atau jersey Zayfen?",
    ctaText: "Scan desainnya sekarang, tanpa perlu unduh aplikasi.",
  },
  tentang: {
    title: "Tentang Zayfen",
    lead: "Brand kaos, jersey, dan merchandise yang memadukan desain dengan teknologi AR.",
    paragraphs: [
      {
        text: "Zayfen berawal dari ide sederhana: kaos dan jersey tidak harus diam. Dengan teknologi augmented reality, desainnya bisa bergerak dan bercerita lewat kamera HP.",
      },
      {
        text: "Setiap produk kami punya desain yang bisa discan. Kamu bisa mengoleksi semua desain dan mendapat hadiah khusus.",
      },
    ],
    valuesTitle: "Yang kami pegang",
    values: [
      {
        title: "Desain jadi hidup",
        text: "Setiap desain punya animasi sendiri yang muncul saat discan.",
      },
      {
        title: "Mudah dipakai",
        text: "Tanpa aplikasi tambahan. Cukup kamera HP dan browser.",
      },
      {
        title: "Dibuat dengan teliti",
        text: "Dari desain sampai cetak, kami perhatikan detailnya.",
      },
    ],
  },
  dokumentasi: {
    title: "Panduan Scan AR",
    lead: "Cara memakai Scan AR dan jawaban untuk pertanyaan yang sering muncul.",
    stepsTitle: "Langkah singkat",
    steps: [
      {
        title: "Buka Scan AR",
        text: "Buka link Scan AR atau scan QR yang ada di kaos.",
      },
      {
        title: "Izinkan kamera",
        text: "Tekan Izinkan saat browser meminta akses kamera.",
      },
      {
        title: "Arahkan ke desain",
        text: "Arahkan kamera ke gambar di kaos sampai videonya muncul.",
      },
    ],
    faqTitle: "Pertanyaan umum",
    faq: [
      {
        title: "Kamera tidak menyala",
        text: "Pastikan izin kamera diaktifkan di browser dan tidak sedang dipakai aplikasi lain seperti Zoom atau WhatsApp.",
      },
      {
        title: "Video tidak ada suaranya",
        text: "Tekan tombol Nyalakan suara yang muncul di layar.",
      },
      {
        title: "Video hilang saat kamera bergeser",
        text: "Tekan Tahan video agar video tetap tampil, lalu Tutup video kalau sudah selesai.",
      },
      {
        title: "Apakah butuh internet?",
        text: "Ya, video dimuat lewat internet, jadi gunakan WiFi atau kuota yang cukup.",
      },
    ],
  },
  kontak: {
    title: "Kontak",
    lead: "Ada pertanyaan soal produk atau pesanan? Hubungi kami.",
    wa: WA_NUMBER,
    instagram: INSTAGRAM_URL,
    tiktok: "",
    threads: "",
    shopee: SHOPEE_URL,
    tiktokShop: "",
    email: EMAIL,
    address: ADDRESS,
  },
  galeri: {
    title: "Galeri",
    lead: "Cuplikan desain dan momen bersama Zayfen.",
    emptyText: "Belum ada gambar.",
  },
  kategori: {
    list: [],
  },
  catalogs: {
    list: [
      {
        slug: "jersey",
        name: "Jersey",
        description: "Jersey olahraga, game, dan komunitas.",
        categories: [
          "Mancing",
          "TNI / Militer",
          "Racing",
          "Kicau Mania",
          "Lebaran / Seragam",
          "Futsal / Sepak Bola",
          "Basket",
          "Esport / Gaming",
          "Taekwondo / Silat",
          "Akuatik",
          "MTB",
          "Senam",
          "Badminton",
          "Voli",
          "Komunitas",
          "Lainnya",
        ],
      },
      {
        slug: "kaos-sablon",
        name: "Kaos Sablon",
        description: "Kaos sablon untuk kebutuhan harian dan komunitas.",
        categories: ["Lainnya"],
      },
    ],
  },
  kain: {
    list: [
      "Cotton Combed 30s",
      "Cotton Combed 24s",
      "Cotton Combed 20s",
      "Cotton Carded",
      "Polyester (Dri-Fit)",
      "Cotton Bamboo",
    ],
  },
  kain_showcase: {
    title: "Jenis-jenis Kain Jersey",
    list: [
      {
        id: "milano",
        name: "Milano 160 GSM",
        description:
          "Kain Milano dengan berat 160 GSM. Karakter bahan dapat berbeda sesuai spesifikasi produksi.",
        extra_cost: 0,
        image_url: "",
        image_path: "",
      },
      {
        id: "milano-190gsm",
        name: "Milano 190 GSM",
        description:
          "Varian kain Milano dengan berat 190 GSM. Karakter bahan dapat berbeda sesuai spesifikasi produksi.",
        extra_cost: 0,
        image_url: "",
        image_path: "",
      },
      {
        id: "waffle",
        name: "Waffle",
        description:
          "Kain dengan tekstur permukaan menyerupai pola waffle. Karakter bahan dapat berbeda sesuai spesifikasi produksi.",
        extra_cost: 0,
        image_url: "",
        image_path: "",
      },
      {
        id: "embos-topo",
        name: "Embos Topo",
        description:
          "Kain dengan motif timbul menyerupai garis kontur, memberi detail tekstur pada permukaannya.",
        extra_cost: 0,
        image_url: "",
        image_path: "",
      },
      {
        id: "bintik",
        name: "Bintik",
        description:
          "Kain dengan tekstur atau motif titik-titik kecil yang tampak pada permukaan bahan.",
        extra_cost: 0,
        image_url: "",
        image_path: "",
      },
      {
        id: "air-walk",
        name: "Air Walk",
        description:
          "Kain bertekstur ringan dengan tampilan sporty. Komposisi dan ketebalan mengikuti bahan yang digunakan.",
        extra_cost: 0,
        image_url: "",
        image_path: "",
      },
    ],
  },
  collar_options: {
    title: "Pilihan Model Kerah",
    list: [
      {
        id: "o-neck",
        name: "O-Neck",
        description: "Model kerah bulat yang simpel dan nyaman.",
        extra_cost: 0,
        image_url: "",
        image_path: "",
      },
      {
        id: "v-neck",
        name: "V-Neck",
        description: "Model kerah bentuk V yang terlihat rapi.",
        extra_cost: 10000,
        image_url: "",
        image_path: "",
      },
      {
        id: "polo",
        name: "Polo",
        description: "Kerah berkancing dengan tampilan sporty.",
        extra_cost: 20000,
        image_url: "",
        image_path: "",
      },
    ],
  },
  pattern_options: {
    title: "Pilihan Jenis Pola",
    list: [
      {
        id: "lurus",
        name: "Pola Lurus",
        description: "Potongan lurus yang cocok untuk tampilan simpel.",
        extra_cost: 0,
        image_url: "",
        image_path: "",
      },
      {
        id: "melengkung",
        name: "Pola Melengkung",
        description: "Potongan melengkung untuk kenyamanan lebih.",
        extra_cost: 15000,
        image_url: "",
        image_path: "",
      },
      {
        id: "raglan",
        name: "Pola Raglan",
        description: "Lengan menyatu dengan badan untuk gaya sporty.",
        extra_cost: 25000,
        image_url: "",
        image_path: "",
      },
    ],
  },
  size_options: {
    title: "Daftar Ukuran",
    list: [
      { id: "s", name: "S", description: "Ukuran kecil", extra_cost: 0, image_url: "", image_path: "" },
      { id: "m", name: "M", description: "Ukuran sedang", extra_cost: 0, image_url: "", image_path: "" },
      { id: "l", name: "L", description: "Ukuran besar", extra_cost: 0, image_url: "", image_path: "" },
      { id: "xl", name: "XL", description: "Ukuran ekstra besar", extra_cost: 15000, image_url: "", image_path: "" },
      { id: "xxl", name: "XXL", description: "Ukuran jumbo", extra_cost: 25000, image_url: "", image_path: "" },
    ],
  },
  pricing: {
    title: "Harga Jersey Zayfen",
    subtitle:
      "Harga eceran dan harga khusus untuk pemesanan 6 pcs atau lebih.",
    list: [
      {
        id: "jersey-atasan",
        name: "Jersey Atasan Saja",
        description: "Harga untuk jersey atasan tanpa celana.",
        unit: "pcs",
        retail_price: 75000,
        bulk_price: 65000,
        bulk_min_qty: 6,
        features: [
          "Jersey atasan full printing",
          "Full custom desain bebas",
          "Nama & nomor punggung",
          "Bisa order satuan",
          "Proses cepat & tepat waktu",
        ],
      },
      {
        id: "jersey-setelan",
        name: "Jersey Setelan",
        description: "Termasuk atasan dan celana.",
        unit: "stel",
        retail_price: 110000,
        bulk_price: 100000,
        bulk_min_qty: 6,
        features: [
          "Jersey atasan + celana",
          "Full custom desain bebas",
          "Nama, nomor & logo klub",
          "Bisa order satuan",
          "Proses cepat & tepat waktu",
        ],
      },
    ],
  },
  print: {
    list: ["DTF", "DTG", "Full Print (Sublimasi)", "Sablon Manual", "Bordir"],
  },
  pengaturan: {
    brand: "Zayfen",
    footerText:
      "Kaos, jersey, dan merchandise dengan efek AR. Arahkan kamera, lihat desainnya hidup.",
    copyright: "Zayfen. Semua hak dilindungi.",
    navButton: "Scan AR",
    menu: MENU.map((m) => ({ label: m.label, path: m.path })),
    rewardCode: REWARD_CODE,
    rewardText: REWARD_TEXT,
  },
};

const cache = new Map();

export const fetchContent = (key, fresh = false) => {
  if (!fresh && cache.has(key)) return cache.get(key);
  const p = (async () => {
    if (!supabase) return DEFAULTS[key];
    const { data, error } = await supabase
      .from("site_content")
      .select("data")
      .eq("key", key)
      .maybeSingle();
    if (error) cache.delete(key);
    return { ...DEFAULTS[key], ...(data?.data || {}) };
  })();
  cache.set(key, p);
  return p;
};

export const saveContent = async (key, data) => {
  const { error } = await supabase
    .from("site_content")
    .upsert({ key, data, updated_at: new Date().toISOString() });
  if (error) throw error;
  cache.delete(key);
};

export function useContent(key) {
  const [content, setContent] = useState(DEFAULTS[key]);
  useEffect(() => {
    let alive = true;
    fetchContent(key).then((c) => alive && setContent(c));
    return () => {
      alive = false;
    };
  }, [key]);
  return content;
}
