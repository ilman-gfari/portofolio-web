/* ==========================================================
   PORTFOLIO BUILDER — editor kanvas bebas (seperti Canva) → export situs statis.
   Model data:  doc = { title, theme, sections:[ { id,name,h,bg, els:[ {id,type,x,y,w,h,...} ] } ] }
   Kanvas selebar 1200 satuan; di situs hasil export semua ukuran diskalakan otomatis,
   dan di layar HP elemen disusun satu kolom (urut dari atas ke bawah).
   ========================================================== */
(function () {
"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Math.random().toString(36).slice(2, 9);
const clone = (o) => JSON.parse(JSON.stringify(o));
const W = 1200;

/* ---------- Tema & warna ---------- */
const gf = (f) => `https://fonts.googleapis.com/css2?family=${f}&display=swap`;
const FONTS = {
  sans:  { n: "Sans (sistem)", css: "system-ui,-apple-system,'Segoe UI',Roboto,sans-serif", link: "" },
  inter: { n: "Inter", css: "'Inter',system-ui,sans-serif", link: gf("Inter:wght@400;500;600;700;800") },
  jakarta: { n: "Plus Jakarta Sans", css: "'Plus Jakarta Sans',system-ui,sans-serif", link: gf("Plus+Jakarta+Sans:wght@400;500;600;700;800") },
  manrope: { n: "Manrope", css: "'Manrope',system-ui,sans-serif", link: gf("Manrope:wght@400;500;600;700;800") },
  grotesk: { n: "Space Grotesk", css: "'Space Grotesk',system-ui,sans-serif", link: gf("Space+Grotesk:wght@400;500;600;700") },
  sora: { n: "Sora", css: "'Sora',system-ui,sans-serif", link: gf("Sora:wght@400;600;700;800") },
  dmserif: { n: "DM Serif Display", css: "'DM Serif Display',Georgia,serif", link: gf("DM+Serif+Display") },
  fraunces: { n: "Fraunces", css: "'Fraunces',Georgia,serif", link: gf("Fraunces:wght@400;600;700;800") },
  serif: { n: "Serif (sistem)", css: "Georgia,'Times New Roman',serif", link: "" },
  mono:  { n: "Mono", css: 'ui-monospace,Menlo,Consolas,monospace', link: "" }
};
const THEMES = {
  "Midnight Lime": { bg: "#0b0c10", text: "#f3f4f8", muted: "#9a9fb2", surface: "#15171f", border: "#262a38", accent: "#c6f432", onaccent: "#0b0c10", font: "jakarta", hfont: "grotesk" },
  "Violet Night": { bg: "#0f0a1f", text: "#f4f0ff", muted: "#a79fc9", surface: "#1a1333", border: "#2e2556", accent: "#9d7bff", onaccent: "#12082e", font: "inter", hfont: "sora" },
  "Cream Editorial": { bg: "#f7f2ea", text: "#1d1a16", muted: "#6f655a", surface: "#efe7da", border: "#ddd2bf", accent: "#c2410c", onaccent: "#ffffff", font: "inter", hfont: "dmserif" },
  "Putih Bersih": { bg: "#ffffff", text: "#111114", muted: "#6b6b76", surface: "#f5f5f7", border: "#e8e8ec", accent: "#111114", onaccent: "#ffffff", font: "jakarta", hfont: "jakarta" },
  "Sunrise": { bg: "#fff8f1", text: "#2a1708", muted: "#86593a", surface: "#ffeadb", border: "#ffd7bd", accent: "#ff5a1f", onaccent: "#ffffff", font: "manrope", hfont: "sora" },
  "Laut": { bg: "#f3f9fc", text: "#0b2533", muted: "#4f7385", surface: "#e1f0f7", border: "#c9e2ee", accent: "#0a7ea4", onaccent: "#ffffff", font: "inter", hfont: "grotesk" },
  "Hutan": { bg: "#0c1511", text: "#eaf5ee", muted: "#8fb09d", surface: "#14221b", border: "#234031", accent: "#4ade80", onaccent: "#062b14", font: "inter", hfont: "fraunces" },
  "Biru Terang":  { bg: "#ffffff", text: "#172033", muted: "#5d6881", surface: "#f1f4fb", border: "#e3e7ef", accent: "#2f6bff", onaccent: "#ffffff", font: "inter", hfont: "inter" },
  "Gelap":        { bg: "#0d111a", text: "#e8edf7", muted: "#98a3ba", surface: "#171e2c", border: "#2a3550", accent: "#6ea0ff", onaccent: "#0d111a", font: "inter", hfont: "inter" },
  "Hangat":       { bg: "#fffaf3", text: "#2b2118", muted: "#7a6a5a", surface: "#fdeed9", border: "#efdcc3", accent: "#e8590c", onaccent: "#ffffff", font: "serif", hfont: "serif" },
  "Mint":         { bg: "#f6fffb", text: "#10261f", muted: "#52746a", surface: "#e2f7ee", border: "#cfeade", accent: "#0f9d73", onaccent: "#ffffff", font: "inter", hfont: "inter" }
};
const TOKENS = ["accent", "onaccent", "text", "muted", "surface", "bg", "border", "white", "black", "transparent"];
const col = (v) => ({ accent: "var(--c-accent)", onaccent: "var(--c-onaccent)", text: "var(--c-text)", muted: "var(--c-muted)", surface: "var(--c-surface)", bg: "var(--c-bg)", border: "var(--c-border)", white: "#fff", black: "#000", transparent: "transparent" }[v] || v || "transparent");
const themeCSS = (t) => `--c-bg:${t.bg};--c-text:${t.text};--c-muted:${t.muted};--c-surface:${t.surface};--c-border:${t.border};--c-accent:${t.accent};--c-onaccent:${t.onaccent || "#fff"};--font:${(FONTS[t.font] || FONTS.sans).css};--hfont:${(FONTS[t.hfont || t.font] || FONTS.sans).css}`;
const ffCSS = (ff) => (ff === "head" ? "var(--hfont)" : (FONTS[ff] || FONTS.sans).css);
function fontLinks() { const set = new Set(), t = doc.theme; [t.font, t.hfont].forEach((k) => FONTS[k] && FONTS[k].link && set.add(FONTS[k].link)); doc.sections.forEach((sc) => sc.els.forEach((e) => e.ff && FONTS[e.ff] && FONTS[e.ff].link && set.add(FONTS[e.ff].link))); return [...set]; }
const TOOLS = { looker: ["Looker Studio", "📊"], powerbi: ["Power BI", "⚡"], tableau: ["Tableau", "🔷"], other: ["Embed", "🧩"] };

/* ---------- Elemen ---------- */
const D = {
  text:   { w: 360, h: 60,  t: "Teks baru", fs: 20, fw: 400, color: "text", align: "left", lh: 1.5, ls: 0, it: false, ff: "" },
  shape:  { w: 240, h: 160, fill: "surface", radius: 16, bc: "border", bw: 0, op: 1, card: false, mob: false, fill2: "", ang: 135, blur: 0, glass: false, shadow: false },
  button: { w: 180, h: 52,  t: "Tombol", href: "#", fill: "accent", color: "onaccent", radius: 999, fs: 16, fw: 700, bc: "border", bw: 0, ff: "" },
  image:  { w: 320, h: 220, src: "", fit: "cover", radius: 12, alt: "" },
  pdf:    { w: 760, h: 720, src: "files/laporan.pdf", t: "Whitepaper", radius: 12 },
  embed:  { w: 1120, h: 560, src: "", tool: "looker", t: "Dashboard", radius: 12 }
};
const mk = (type, o = {}) => ({ id: uid(), type, x: 0, y: 0, hm: false, anim: "", ad: 0, ...D[type], ...o });
/* Pengaturan animasi & transisi seluruh situs (tab Tema). anim per elemen bisa menimpa. */
const FX0 = { intro: "curtain", introMs: 1100, reveal: "up", stagger: true, dur: 800, hover: true, progress: true, totop: true };
const ANIMS = [["up", "Naik pelan"], ["down", "Turun"], ["left", "Dari kiri"], ["right", "Dari kanan"], ["zoom", "Zoom"], ["fade", "Fade"], ["blur", "Blur → jelas"], ["none", "Tanpa animasi"]];

/* ---------- Template section (plug & play) ---------- */
const estH = (t, fs, w, lh) => Math.ceil(Math.max(1, t.split("\n").reduce((a, l) => a + Math.max(1, Math.ceil(l.length * fs * .52 / w)), 0)) * fs * lh);
const T = (x, y, w, t, fs, o = {}) => mk("text", { x, y, w, t, fs, lh: o.lh || 1.4, h: estH(t, fs, w, o.lh || 1.4), ...o });
const BTN = (x, y, w, t, href, o = {}) => mk("button", { x, y, w, h: 52, t, href, ...o });
const SH = (x, y, w, h, o = {}) => mk("shape", { x, y, w, h, ...o });
const sec = (name, h, els, bg = "transparent") => ({ id: uid(), name, h, bg, els });
const withG = (g, arr) => arr.map((e) => ({ ...e, g }));
const heading = (t, sub) => [T(60, 70, 1080, t, 40, { fw: 800, lh: 1.15, ff: "head", ls: -.02 }), ...(sub ? [T(60, 128, 800, sub, 18, { color: "muted" })] : [])];

const CATS = { navbar: "Pembuka", navpill: "Pembuka", hero: "Pembuka", hero2: "Pembuka", hero3: "Pembuka", isi: "Profil", bento: "Profil", stat4: "Profil", tentang: "Profil", skills2: "Profil", pengalaman: "Profil", whitepaper: "Karya", dash3: "Karya", "dash-looker": "Karya", "dash-powerbi": "Karya", "dash-tableau": "Karya", proses: "Karya", cleaning: "Karya", insight: "Karya", proyek: "Karya", proyek2: "Karya", proyek3: "Karya", wip: "Karya", testi: "Penutup", cta: "Penutup", kontak: "Penutup", footer: "Penutup", kosong: "Lainnya" };
const TEMPLATES = [
  { key: "navbar", name: "Navbar", make: () => sec("Navbar", 84, [
      T(60, 24, 300, "Nama Anda", 22, { fw: 800 }),
      BTN(640, 24, 130, "Proyek", "#proyek", { fill: "transparent", color: "text", fw: 600, h: 40, hm: true }),
      BTN(780, 24, 130, "Proses", "#proses", { fill: "transparent", color: "text", fw: 600, h: 40, hm: true }),
      BTN(920, 24, 130, "Tentang", "#tentang", { fill: "transparent", color: "text", fw: 600, h: 40, hm: true }),
      BTN(1050, 24, 110, "Kontak", "#kontak", { h: 40, fs: 15 })]) },
  { key: "hero", name: "Hero", make: () => sec("Hero", 600, [
      ...withG("h", [T(60, 150, 640, "DATA ANALYST", 14, { fw: 700, ls: .18, color: "accent" }),
        T(60, 185, 700, "Nama Anda", 76, { fw: 800, lh: 1.05, ff: "head", ls: -.03 }),
        T(60, 285, 700, "Mengubah data mentah menjadi keputusan bisnis — dari cleaning sampai insight.", 30, { fw: 700, color: "accent", lh: 1.25 }),
        T(60, 400, 600, "Tulis 2–3 kalimat tentang Anda: latar belakang, industri yang dikuasai, dan masalah yang suka Anda selesaikan.", 18, { color: "muted" }),
        BTN(60, 490, 170, "Lihat Proyek", "#proyek"), BTN(246, 490, 170, "Hubungi Saya", "#kontak", { fill: "transparent", color: "text", bw: 1.5 })]),
      mk("image", { x: 820, y: 150, w: 300, h: 300, radius: 999 })]) },
  { key: "isi", name: "Isi Portofolio (3 kartu)", make: () => sec("Isi Portofolio", 440, [
      ...heading("Isi Portofolio", "Tiga hal yang bisa Anda lihat di sini."),
      ...[["📄", "Whitepaper", "Laporan PDF lengkap: konteks, metodologi, temuan, dan rekomendasi."], ["📊", "Dashboard", "Visualisasi interaktif dengan Looker Studio, Power BI, dan Tableau."], ["🧪", "Proses End-to-End", "Dari cleaning dan validasi sampai insight dan rekomendasi."]]
        .flatMap(([ic, t, d], i) => withG("c" + i, [SH(60 + i * 370, 200, 340, 190, { card: true, bw: 1 }), T(84 + i * 370, 224, 60, ic, 34, { lh: 1.1 }), T(84 + i * 370, 280, 292, t, 22, { fw: 700 }), T(84 + i * 370, 318, 292, d, 15, { color: "muted" })]))]) },
  { key: "whitepaper", name: "Whitepaper (PDF)", make: () => sec("Whitepaper", 900, [
      ...heading("Whitepaper"),
      ...withG("w", [T(60, 160, 320, "Judul Laporan Anda", 24, { fw: 700 }), T(60, 230, 320, "Ringkas isi laporan: masalah bisnis, pendekatan analisis, dan hasil utama.", 16, { color: "muted" }),
        T(60, 330, 320, "00 halaman · diperbarui Nov 2026", 13, { color: "muted" }), BTN(60, 370, 220, "⬇ Unduh PDF", "files/laporan.pdf")]),
      mk("pdf", { x: 420, y: 160, w: 720, h: 680 })]) },
  ...["looker", "powerbi", "tableau"].map((tool) => ({ key: "dash-" + tool, name: "Dashboard " + TOOLS[tool][0], make: () => sec("Dashboard", 760, [
      ...heading("Dashboard " + TOOLS[tool][0], "Eksplorasi langsung — filter dan klik untuk melihat detail."),
      mk("embed", { x: 60, y: 190, w: 1080, h: 500, tool, t: "Dashboard " + TOOLS[tool][0] }),
      BTN(950, 706, 190, "Buka fullscreen ↗", "#", { fill: "transparent", color: "text", bw: 1.5, h: 40, fs: 14 })]) })),
  { key: "dash3", name: "Dashboard 3 Tools", make: () => sec("Dashboard", 600, [
      ...heading("Dashboard", "Satu analisis, tiga tools."),
      ...["looker", "powerbi", "tableau"].flatMap((tool, i) => withG("d" + i, [T(60 + i * 370, 190, 340, TOOLS[tool][1] + " " + TOOLS[tool][0], 18, { fw: 700 }),
        mk("embed", { x: 60 + i * 370, y: 232, w: 340, h: 250, tool, t: TOOLS[tool][0] }), BTN(60 + i * 370, 500, 160, "Buka ↗", "#", { fill: "transparent", color: "text", bw: 1.5, h: 40, fs: 14 })]))]) },
  { key: "proses", name: "Proses End-to-End (8 langkah)", make: () => sec("Proses", 800, [
      ...heading("Proses End-to-End", "Dari pertanyaan bisnis sampai rekomendasi."),
      ...[["Business Question", "Merumuskan pertanyaan yang ingin dijawab stakeholder."], ["Data Collection", "Menarik data dari database / file sumber."], ["Data Cleaning", "Duplikat, nilai kosong, format, dan outlier."], ["Validation & QA", "Rekonsiliasi angka dan cek konsistensi."],
        ["Metric Definition", "Mendefinisikan metrik: retention, CAC, revenue."], ["Analysis", "Cohort, segmentasi, dan perbandingan."], ["Visualization", "Dashboard interaktif untuk eksplorasi."], ["Insight & Rekomendasi", "Temuan jadi aksi dengan estimasi dampak."]]
        .flatMap(([t, d], i) => { const x = 40 + (i % 4) * 286, y = 190 + Math.floor(i / 4) * 280;
          return withG("p" + i, [SH(x, y, 262, 250, { card: true, bw: 1 }), SH(x + 20, y + 20, 40, 40, { fill: "accent", radius: 999 }), T(x + 20, y + 28, 40, String(i + 1), 18, { fw: 800, color: "onaccent", align: "center", lh: 1.2 }),
            T(x + 20, y + 80, 222, t, 19, { fw: 700, lh: 1.25 }), T(x + 20, y + 140, 222, d, 14, { color: "muted" })]); })]) },
  { key: "cleaning", name: "Log Data Cleaning", make: () => sec("Log Cleaning", 560, [
      ...heading("Log Data Cleaning", "Bukti kerja yang teliti: apa yang ditemukan dan bagaimana ditangani."),
      T(60, 190, 340, "MASALAH", 12, { fw: 700, ls: .12, color: "muted" }), T(430, 190, 200, "JUMLAH", 12, { fw: 700, ls: .12, color: "muted" }), T(660, 190, 480, "TINDAKAN", 12, { fw: 700, ls: .12, color: "muted" }),
      ...[["Transaksi duplikat", "1.240 baris", "Dihapus berdasarkan order_id + timestamp"], ["customer_id kosong", "3.115 baris", "Dikeluarkan dari analisis cohort"], ["Format tanggal campuran", "8.902 baris", "Distandarkan ke ISO 8601, zona WIB"], ["Outlier nilai order", "212 baris", "Divalidasi manual; 37 dikoreksi"]]
        .flatMap(([a, b, c], i) => withG("r" + i, [SH(60, 220 + i * 70, 1080, 1, { fill: "border" }), T(60, 240 + i * 70, 340, a, 17, { fw: 600 }), T(430, 240 + i * 70, 200, b, 17), T(660, 240 + i * 70, 480, c, 16, { color: "muted" })]))]) },
  { key: "insight", name: "Insight & Rekomendasi", make: () => sec("Insight", 620, [
      ...heading("Insight & Rekomendasi"),
      ...[["Retensi turun tajam setelah bulan pertama", "Hanya 22% pelanggan baru kembali di bulan ke-3.", "→ Peluang terbesar ada di 30 hari pertama."], ["Satu channel: 41% biaya, 18% revenue", "CAC channel tersebut 2,3× rata-rata.", "→ Realokasi anggaran menurunkan CAC."]]
        .flatMap(([a, b, c], i) => withG("i" + i, [SH(60, 170 + i * 200, 560, 180, { card: true, bw: 1 }), SH(60, 170 + i * 200, 6, 180, { fill: "accent", radius: 0, mob: false }), T(90, 192 + i * 200, 506, a, 20, { fw: 700, lh: 1.25 }), T(90, 262 + i * 200, 506, b, 16, { color: "muted" }), T(90, 304 + i * 200, 506, c, 16, { fw: 600, color: "accent" })])),
      ...withG("rec", [SH(660, 170, 480, 380, { fill: "accent", card: true }), T(690, 196, 420, "Rekomendasi", 22, { fw: 800, color: "onaccent" }),
        T(690, 250, 420, "1. Program onboarding 30 hari untuk pelanggan baru.\n\n2. Alihkan 20% anggaran ke channel dengan retensi terbaik.\n\n3. Pantau CAC & retensi M3 mingguan lewat dashboard.", 17, { color: "onaccent", lh: 1.4 })])]) },
  { key: "proyek", name: "Daftar Proyek (2 kartu)", make: () => sec("Proyek", 660, [
      ...heading("Proyek", "Pilih satu untuk melihat detail."),
      ...[["Analisis Retensi & CAC E-Commerce", "Cohort retention, CAC, dan revenue per segmen untuk 240 ribu transaksi.", "SQL · Python · Looker Studio · Power BI"], ["Forecasting Penjualan Retail", "[In Progress] Prediksi penjualan mingguan per toko.", "Python · Looker Studio"]]
        .flatMap(([a, b, c], i) => withG("j" + i, [SH(60 + i * 570, 180, 540, 430, { card: true, bw: 1 }), mk("image", { x: 80 + i * 570, y: 200, w: 500, h: 200, radius: 12 }), T(84 + i * 570, 424, 492, a, 22, { fw: 700, lh: 1.25 }),
          T(84 + i * 570, 500, 492, b, 15, { color: "muted" }), T(84 + i * 570, 548, 492, c, 13, { fw: 600, color: "accent" }), BTN(84 + i * 570, 560, 160, "Lihat detail →", "#", { h: 40, fs: 14, y: 556 })]))]) },
  { key: "wip", name: "Banner Work In Progress", make: () => sec("Status Proyek", 280, [
      ...withG("wip", [SH(60, 40, 1080, 200, { card: true, bw: 1.5, bc: "accent" }), T(90, 62, 1000, "🚧 [In Progress] — proyek ini masih dikerjakan", 20, { fw: 700 }),
        T(90, 112, 480, "✅ Selesai\n• Data Cleaning\n• Validation QA\n• Business Metric Definition", 16, { lh: 1.5 }), T(620, 112, 480, "⏳ Tahap Selanjutnya\n• Interactive Looker Studio Dashboard\n• Executive Recommendations", 16, { lh: 1.5, color: "muted" })])]) },
  { key: "tentang", name: "Tentang & Skill", make: () => sec("Tentang", 460, [
      ...heading("Tentang Saya"),
      ...withG("a", [T(60, 160, 520, "Nama Anda", 26, { fw: 700 }), T(60, 208, 520, "Ceritakan latar belakang, industri yang dikuasai, dan cara Anda bekerja dengan data. Dua sampai tiga kalimat cukup.", 17, { color: "muted", lh: 1.55 })]),
      ...["SQL", "Python", "Excel", "Looker Studio", "Power BI", "Tableau"].map((s, i) => BTN(660 + (i % 3) * 160, 170 + Math.floor(i / 3) * 64, 148, s, "", { h: 44, fill: "surface", color: "text", fs: 15, fw: 600, g: "sk" }))]) },
  { key: "kontak", name: "Kontak & Footer", make: () => sec("Kontak", 380, [
      ...withG("k", [T(60, 80, 1080, "Mari berdiskusi", 44, { fw: 800, align: "center", lh: 1.15 }), T(260, 150, 680, "Terbuka untuk peluang kerja, proyek freelance, dan kolaborasi.", 18, { color: "muted", align: "center" })]),
      BTN(330, 210, 170, "✉ Email", "mailto:nama@email.com"), BTN(515, 210, 170, "LinkedIn", "https://linkedin.com/in/username", { fill: "transparent", color: "text", bw: 1.5 }), BTN(700, 210, 170, "GitHub", "https://github.com/username", { fill: "transparent", color: "text", bw: 1.5 }),
      T(60, 320, 1080, "© 2026 Nama Anda", 13, { color: "muted", align: "center" })]) },
  /* ===== Template modern ===== */
  { key: "navpill", name: "Navbar Modern (pil)", make: () => sec("Navbar", 88, [
      T(60, 26, 300, "nama.", 26, { fw: 800, ff: "head", ls: -.02, lh: 1.7 }),
      SH(470, 20, 490, 50, { fill: "surface", radius: 999, bw: 1, hm: true }),
      ...[["Proyek", "#proyek"], ["Profil", "#profil"], ["Kontak", "#kontak"]].map(([t, h], i) => BTN(480 + i * 160, 25, 150, t, h, { fill: "transparent", color: "text", fw: 600, h: 40, fs: 15, hm: true })),
      BTN(1000, 26, 140, "Hubungi saya", "#kontak", { h: 44, fs: 15 })]) },
  { key: "hero2", name: "Hero Modern (glow + statistik)", make: () => sec("Hero", 720, [
      SH(660, 110, 380, 380, { fill: "accent", radius: 999, op: .42, blur: 70 }),
      ...withG("hp", [SH(60, 140, 292, 42, { fill: "surface", radius: 999, bw: 1 }), SH(78, 156, 10, 10, { fill: "accent", radius: 999 }), T(98, 149, 250, "Terbuka untuk proyek baru", 14, { fw: 600, lh: 1.4 })]),
      T(60, 206, 760, "Saya mengubah data\nmenjadi keputusan.", 64, { fw: 800, lh: 1.06, ff: "head", ls: -.03 }),
      T(60, 372, 560, "Data analyst yang fokus pada retensi, pertumbuhan, dan dashboard yang benar-benar dipakai tim.", 20, { color: "muted", lh: 1.55 }),
      BTN(60, 478, 190, "Lihat proyek ↓", "#proyek", { h: 56 }), BTN(266, 478, 170, "Unduh CV", "#", { fill: "transparent", color: "text", bw: 1.5, h: 56 }),
      ...[["5+", "tahun pengalaman"], ["40+", "dashboard rilis"], ["Rp12M", "dampak tahunan"]].flatMap(([n, l], i) => withG("st" + i, [T(60 + i * 200, 600, 190, n, 38, { fw: 800, ff: "head", lh: 1.1, ls: -.02 }), T(60 + i * 200, 648, 190, l, 14, { color: "muted" })])),
      SH(740, 120, 400, 400, { fill: "accent", fill2: "surface", ang: 140, radius: 999 }), mk("image", { x: 762, y: 142, w: 356, h: 356, radius: 999, mo: 520 }),
      ...withG("f1", [SH(650, 440, 240, 84, { fill: "surface", radius: 20, bw: 1, shadow: true, glass: true, op: .92 }), T(674, 452, 200, "↑ 38%", 28, { fw: 800, ff: "head", lh: 1.1, hm: true }), T(674, 490, 200, "retensi bulan ke-3", 13, { color: "muted", hm: true })]),
      ...withG("f2", [SH(980, 150, 190, 84, { fill: "surface", radius: 20, bw: 1, shadow: true, glass: true, op: .92 }), T(1002, 162, 150, "2,3×", 28, { fw: 800, ff: "head", lh: 1.1, hm: true }), T(1002, 200, 150, "CAC lebih hemat", 13, { color: "muted", hm: true })])]) },
  { key: "hero3", name: "Hero Editorial (nama besar)", make: () => sec("Hero", 720, [
      T(60, 120, 700, "PORTOFOLIO · 2026", 13, { fw: 700, ls: .2, color: "accent" }),
      T(60, 150, 760, "Nama\nAnda.", 150, { fw: 400, ff: "head", lh: .96, ls: -.035 }),
      mk("image", { x: 850, y: 130, w: 290, h: 380, radius: 6, mo: 535 }),
      SH(60, 520, 1080, 1, { fill: "text", op: .85 }),
      ...[["PERAN", "Data Analyst"], ["LOKASI", "Jakarta, Indonesia"], ["STATUS", "Terbuka untuk kerja"]].flatMap(([a, b], i) => withG("hh" + i, [T(60 + i * 366, 548, 330, a, 12, { fw: 700, ls: .16, color: "muted" }), T(60 + i * 366, 574, 330, b, 24, { ff: "head", lh: 1.2 })])),
      T(60, 636, 760, "Saya membantu tim memahami apa yang terjadi di balik angka, dan apa yang sebaiknya dilakukan berikutnya.", 18, { color: "muted", lh: 1.55 })]) },
  { key: "stat4", name: "4 Angka Besar", make: () => sec("Statistik", 300, [
      ...[["5+", "Tahun pengalaman"], ["40+", "Dashboard dirilis"], ["12", "Industri dipelajari"], ["Rp12M", "Dampak tahunan"]].flatMap(([n, l], i) => withG("n" + i, [SH(60 + i * 270, 70, 1, 150, { fill: "border", hm: true }), T(84 + i * 270, 86, 230, n, 62, { fw: 800, ff: "head", lh: 1.05, ls: -.03, color: "accent" }), T(84 + i * 270, 170, 220, l, 16, { color: "muted" })]))]) },
  { key: "bento", name: "Bento Grid (profil)", make: () => sec("Profil", 760, [
      ...heading("Sekilas tentang saya", "Ringkas, visual, dan mudah dipindai."),
      ...withG("b1", [SH(60, 200, 520, 290, { card: true, bw: 1, radius: 28 }), T(92, 232, 456, "Halo, saya [Nama Anda]", 30, { fw: 800, ff: "head", lh: 1.15, ls: -.02 }), T(92, 286, 456, "Ceritakan latar belakang dan cara Anda bekerja dengan data, dua sampai tiga kalimat saja. Fokus pada dampak, bukan daftar tools.", 16, { color: "muted", lh: 1.6 })]),
      ...withG("b2", [SH(600, 200, 250, 290, { fill: "accent", fill2: "accent", radius: 28 }), T(626, 222, 200, "5+", 104, { fw: 800, ff: "head", color: "onaccent", lh: 1, ls: -.04 }), T(626, 420, 200, "tahun mengolah data dari hulu ke hilir", 16, { color: "onaccent", fw: 600, lh: 1.4 })]),
      ...withG("b3", [SH(870, 200, 270, 135, { card: true, bw: 1, radius: 28 }), T(896, 220, 220, "STACK", 12, { fw: 700, ls: .16, color: "muted" }), T(896, 246, 220, "SQL · Python · dbt\nLooker · Power BI", 17, { fw: 600, lh: 1.5 })]),
      ...withG("b4", [SH(870, 355, 270, 135, { card: true, bw: 1, radius: 28 }), T(896, 372, 220, "40+", 52, { fw: 800, ff: "head", lh: 1.05, ls: -.03 }), T(896, 440, 220, "dashboard dirilis ke tim", 14, { color: "muted" })]),
      ...withG("b5", [SH(60, 510, 330, 190, { card: true, bw: 1, radius: 28 }), T(88, 534, 270, "LOKASI", 12, { fw: 700, ls: .16, color: "muted" }), T(88, 562, 270, "Jakarta, Indonesia", 24, { fw: 800, ff: "head", lh: 1.2 }), T(88, 640, 270, "Remote-friendly · WIB", 14, { color: "muted" })]),
      ...withG("b6", [SH(410, 510, 410, 190, { card: true, bw: 1, radius: 28 }), T(438, 534, 350, "PROYEK TERBARU", 12, { fw: 700, ls: .16, color: "muted" }), T(438, 562, 350, "Analisis retensi & CAC e-commerce", 22, { fw: 800, ff: "head", lh: 1.25 }), BTN(438, 640, 150, "Lihat detail →", "#proyek", { h: 40, fs: 14, fill: "transparent", color: "accent", fw: 700 })]),
      ...withG("b7", [SH(840, 510, 300, 190, { fill: "accent", radius: 28 }), T(868, 534, 244, "Punya proyek data?", 24, { fw: 800, ff: "head", color: "onaccent", lh: 1.2 }), BTN(868, 628, 170, "Ngobrol yuk", "#kontak", { fill: "onaccent", color: "accent", h: 46, fs: 15 })])]) },
  { key: "proyek2", name: "Proyek Terpilih (baris editorial)", make: () => sec("Proyek", 720, [
      ...heading("Proyek terpilih", "Empat studi kasus yang paling saya banggakan."),
      ...[["01", "Analisis Retensi & CAC E-Commerce", "SQL · Python · Looker Studio", "Cohort retention untuk 240 ribu transaksi.", "2026"], ["02", "Forecasting Penjualan Retail", "Python · Prophet", "Prediksi mingguan per toko.", "2026"], ["03", "Dashboard Eksekutif Operasional", "Power BI · DAX", "Satu layar untuk 12 KPI utama.", "2025"], ["04", "Segmentasi Pelanggan RFM", "SQL · Tableau", "Lima segmen dengan aksi berbeda.", "2025"]]
        .flatMap(([n, a, b, c, y], i) => withG("pr" + i, [SH(60, 200 + i * 120, 1080, 1, { fill: "border" }), T(60, 236 + i * 120, 70, n, 16, { color: "muted", fw: 600 }), T(140, 224 + i * 120, 560, a, 26, { fw: 700, ff: "head", lh: 1.2, ls: -.01 }), T(140, 268 + i * 120, 520, b, 14, { color: "accent", fw: 600 }), T(700, 232 + i * 120, 300, c, 15, { color: "muted", lh: 1.5 }), T(1010, 236 + i * 120, 70, y, 15, { color: "muted", align: "right" }), BTN(1092, 222 + i * 120, 48, "↗", "#", { h: 48, fill: "surface", color: "text", fs: 18, bw: 1, hm: true })])),
      SH(60, 680, 1080, 1, { fill: "border" })]) },
  { key: "proyek3", name: "Proyek Kartu Bergambar (3)", make: () => sec("Proyek", 740, [
      ...heading("Proyek unggulan", "Klik kartu untuk membaca studi kasus lengkap."),
      ...[["ANALISIS", "Retensi & CAC e-commerce", "Cohort, CAC, dan revenue per segmen untuk 240 ribu transaksi.", "SQL · Python · Looker"], ["FORECAST", "Prediksi penjualan retail", "Model mingguan per toko dengan akurasi 91%.", "Python · Prophet"], ["DASHBOARD", "KPI eksekutif operasional", "Satu layar untuk keputusan harian manajemen.", "Power BI · DAX"]]
        .flatMap(([tag, a, b, c], i) => withG("k" + i, [SH(60 + i * 370, 200, 340, 480, { card: true, bw: 1, radius: 26 }), mk("image", { x: 74 + i * 370, y: 214, w: 312, h: 190, radius: 18 }), T(90 + i * 370, 428, 260, tag, 12, { fw: 700, ls: .16, color: "accent" }), T(90 + i * 370, 454, 262, a, 22, { fw: 800, ff: "head", lh: 1.2, ls: -.01 }), T(90 + i * 370, 524, 262, b, 15, { color: "muted", lh: 1.5 }), T(90 + i * 370, 602, 262, c, 13, { fw: 600 }), BTN(90 + i * 370, 630, 160, "Lihat detail →", "#", { h: 36, fs: 14, fill: "transparent", color: "accent", fw: 700 })]))]) },
  { key: "pengalaman", name: "Pengalaman (garis waktu)", make: () => sec("Pengalaman", 700, [
      ...heading("Perjalanan karier", "Tempat saya belajar dan memberi dampak."),
      SH(290, 210, 2, 400, { fill: "border", radius: 0, hm: true }),
      ...[["2024 – Kini", "Senior Data Analyst", "Perusahaan A · Jakarta", "Memimpin analisis pertumbuhan dan membangun dashboard yang dipakai 60+ orang."], ["2022 – 2024", "Data Analyst", "Perusahaan B · Remote", "Menyederhanakan pelaporan mingguan dari 2 hari menjadi 20 menit lewat otomasi."], ["2020 – 2022", "Business Analyst", "Perusahaan C · Bandung", "Menjembatani kebutuhan bisnis dan data, serta merancang metrik produk."]]
        .flatMap(([y, r, c, d], i) => withG("x" + i, [SH(283, 216 + i * 150, 16, 16, { fill: "accent", radius: 999, hm: true }), T(60, 212 + i * 150, 200, y, 16, { fw: 700, color: "accent" }), T(330, 206 + i * 150, 700, r, 26, { fw: 800, ff: "head", lh: 1.2, ls: -.01 }), T(330, 244 + i * 150, 700, c, 15, { color: "muted", fw: 600 }), T(330, 276 + i * 150, 760, d, 16, { color: "muted", lh: 1.55 })]))]) },
  { key: "skills2", name: "Skill & Tools (chip)", make: () => sec("Skill", 460, [
      ...heading("Skill & tools", "Yang saya pakai setiap hari."),
      ...[["ANALISIS", ["SQL", "Python", "R", "Excel"]], ["VISUALISASI", ["Looker Studio", "Power BI", "Tableau", "Metabase"]], ["DATA STACK", ["BigQuery", "dbt", "Airflow", "Git"]]]
        .flatMap(([l, arr], i) => withG("sk" + i, [T(60, 216 + i * 76, 200, l, 12, { fw: 700, ls: .16, color: "muted" }), ...arr.map((t, j) => BTN(240 + j * 200, 198 + i * 76, 184, t, "", { h: 50, fill: "surface", color: "text", fs: 16, fw: 600, bw: 1, bc: "border" }))]))]) },
  { key: "testi", name: "Testimoni (2 kutipan)", make: () => sec("Testimoni", 520, [
      ...heading("Kata mereka"),
      ...[["“Dashboard-nya mengubah cara kami rapat. Angka tidak lagi diperdebatkan, langsung ke keputusan.”", "Nama Klien", "Head of Growth, Perusahaan A"], ["“Rapi, cepat, dan komunikatif. Insight-nya langsung bisa kami jalankan minggu itu juga.”", "Nama Rekan", "COO, Perusahaan B"]]
        .flatMap(([q, n, r], i) => withG("t" + i, [SH(60 + i * 550, 170, 530, 290, { card: true, bw: 1, radius: 28 }), T(92 + i * 550, 190, 100, "“", 90, { fw: 800, ff: "head", color: "accent", lh: 1 }), T(92 + i * 550, 280, 466, q, 20, { lh: 1.5, fw: 600 }), T(92 + i * 550, 390, 466, n, 16, { fw: 800 }), T(92 + i * 550, 416, 466, r, 14, { color: "muted" })]))]) },
  { key: "cta", name: "Ajakan (banner besar)", make: () => sec("Kontak", 480, [
      SH(780, -60, 440, 440, { fill: "onaccent", radius: 999, op: .1 }), SH(-80, 260, 360, 360, { fill: "onaccent", radius: 999, op: .08 }),
      ...withG("cta", [SH(60, 50, 1080, 380, { fill: "accent", radius: 36, card: true }),
        T(140, 120, 920, "Punya data yang perlu dibaca?\nMari ngobrol.", 52, { fw: 800, ff: "head", color: "onaccent", align: "center", lh: 1.1, ls: -.025 }), T(260, 250, 680, "Terbuka untuk kerja penuh waktu, proyek freelance, dan kolaborasi.", 18, { color: "onaccent", align: "center", lh: 1.5 }),
        BTN(360, 316, 230, "✉ Kirim email", "mailto:nama@email.com", { fill: "onaccent", color: "accent", h: 58, fs: 17 }), BTN(610, 316, 230, "LinkedIn ↗", "https://linkedin.com/in/username", { fill: "transparent", color: "onaccent", bw: 1.5, bc: "onaccent", h: 58, fs: 17 })])]) },
  { key: "footer", name: "Footer ringkas", make: () => sec("Footer", 110, [
      SH(60, 20, 1080, 1, { fill: "border" }), T(60, 48, 500, "© 2026 Nama Anda · Dibuat dengan Portfolio Builder", 14, { color: "muted" }),
      ...["LinkedIn", "GitHub", "Email"].map((t, i) => BTN(850 + i * 100, 40, 92, t, "#", { fill: "transparent", color: "text", fw: 600, h: 36, fs: 14, hm: true }))]) },
  { key: "kosong", name: "Section Kosong", make: () => sec("Section Baru", 420, []) }
];
TEMPLATES.forEach((t) => (t.cat = CATS[t.key] || "Lainnya"));

/* ---------- Render: HTML satu elemen (dipakai editor, thumbnail, dan export) ---------- */
function typo(e, mode) {
  const f = e.ff ? "font-family:" + ffCSS(e.ff) + ";" : "";
  const base = `color:${col(e.color)};text-align:${e.align || "left"};font-weight:${e.fw || 400};line-height:${e.lh || 1.5};letter-spacing:${e.ls || 0}em;font-style:${e.it ? "italic" : "normal"};${f}`;
  return base;
}
function boxStyle(e, mode, z) {
  if (mode === "edit") return `left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;font-size:${e.fs || 16}px;${e.type === "text" ? typo(e) : ""}`;
  return `--x:${e.x};--y:${e.y};--w:${e.w};--h:${e.h};--fs:${e.fs || 16};--r:${e.radius || 0};z-index:${z + 1};${e.type === "text" ? typo(e) : ""}${e.ar ? "" : ""}`;
}
const radiusCSS = (e, mode) => mode === "edit" ? `border-radius:${e.radius || 0}px;` : "";
function borderCSS(e, mode) {
  if (!e.bw) return "";
  return mode === "edit" ? `border:${e.bw}px solid ${col(e.bc)};` : `border:max(1px,calc(${e.bw}/12*1cqw)) solid ${col(e.bc)};`;
}
function inner(e, mode) {
  const rc = radiusCSS(e, mode), vp = mode === "out" ? " v-pre" : "";
  switch (e.type) {
    case "text": return `<span class="in"${vp}>${esc(e.t)}</span>`;
    case "button": {
      const st = `background:${col(e.fill)};color:${col(e.color)};font-size:inherit;font-weight:${e.fw};${rc}${borderCSS(e, mode)}${e.ff ? "font-family:" + ffCSS(e.ff) + ";" : ""}`;
      if (mode === "edit" || !e.href || e.href === "#") return `<span class="in"${vp} style="${st}">${esc(e.t)}</span>`;
      const ext = /^https?:/.test(e.href);
      return `<a class="in"${vp} href="${esc(e.href)}"${ext ? ' target="_blank" rel="noopener"' : ""} style="${st}">${esc(e.t)}</a>`;
    }
    case "shape": return `<span class="in" style="background:${e.fill2 && e.fill2 !== "transparent" ? `linear-gradient(${e.ang ?? 135}deg,${col(e.fill)},${col(e.fill2)})` : col(e.fill)};opacity:${e.op ?? 1};${e.blur ? `filter:blur(${e.blur}px);` : ""}${e.glass ? "backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);" : ""}${e.shadow ? "box-shadow:0 18px 50px rgba(0,0,0,.18);" : ""}${rc}${borderCSS(e, mode)}"></span>`;
    case "image":
      return e.src ? `<img class="in" src="${esc(e.src)}" alt="${esc(e.alt)}" loading="lazy" style="object-fit:${e.fit};${rc}">`
        : `<span class="in ph" style="${rc}"><span class="big">🖼</span>Gambar${mode === "edit" ? "<small>pilih di panel kanan</small>" : ""}</span>`;
    case "pdf":
      if (mode === "edit") return `<span class="in ph" style="${rc}"><span class="big">📄</span>${esc(e.t)}<small>${esc(e.src)}</small></span>`;
      return `<iframe class="in" src="${esc(e.src)}#view=FitH" title="${esc(e.t)}" loading="lazy" style="border:1px solid var(--c-border);${rc}"></iframe>`;
    case "embed": {
      const tl = TOOLS[e.tool] || TOOLS.other;
      if (mode === "edit") return `<span class="in ph" style="${rc}"><span class="big">${tl[1]}</span>${esc(e.t)} · ${tl[0]}<small>${e.src ? esc(e.src) : "tempel URL embed di panel kanan"}</small></span>`;
      if (!e.src) return `<span class="in ph" style="${rc}"><span class="big">${tl[1]}</span>${esc(e.t)}<small>Segera hadir</small></span>`;
      return `<iframe class="in" src="${esc(e.src)}" title="${esc(e.t)}" loading="lazy" allowfullscreen style="border:1px solid var(--c-border);${rc}"></iframe>`;
    }
  }
  return "";
}
const arStyle = (e) => ["image", "embed", "pdf"].includes(e.type) ? `aspect-ratio:${e.w}/${e.h};` : "";

/* ---------- State ---------- */
let tplCat = "Semua", doc, sel = [], curSec = null, zoom = 1, fitMode = true, hist = [], redoS = [], lastPush = 0, clip = null, leftTab = "sec";
const KEY = "pfbuilder-doc";
const mkDoc = (title, theme, keys, fx) => ({ title, theme: clone(THEMES[theme]), fx: Object.assign(clone(FX0), fx || {}), sections: keys.map((k) => TEMPLATES.find((x) => x.key === k).make()) });
const STARTERS = [
  { key: "bento", name: "Midnight Bento", desc: "Gelap, modern, kartu bento. Pas untuk analis dan developer.", mk: () => mkDoc("Nama Anda · Portfolio", "Midnight Lime", ["navpill", "hero2", "bento", "proyek3", "skills2", "testi", "cta", "footer"]) },
  { key: "editorial", name: "Cream Editorial", desc: "Terang hangat dengan huruf serif besar. Elegan dan tenang.", mk: () => mkDoc("Nama Anda · Portfolio", "Cream Editorial", ["navpill", "hero3", "proyek2", "pengalaman", "testi", "cta", "footer"]) },
  { key: "studio", name: "Sunrise Studio", desc: "Cerah, hangat, penuh energi. Ramah dan percaya diri.", mk: () => mkDoc("Nama Anda · Portfolio", "Sunrise", ["navpill", "hero2", "proyek3", "skills2", "proses", "cta", "footer"]) },
  { key: "analyst", name: "Analyst Klasik", desc: "Whitepaper, dashboard Looker/Power BI/Tableau, proses end-to-end.", mk: () => mkDoc("Portfolio Saya", "Biru Terang", ["navbar", "hero", "isi", "whitepaper", "dash3", "proses", "kontak"]) }
];
const initialDoc = () => STARTERS[0].mk();
try { const s = localStorage.getItem(KEY); if (s) doc = JSON.parse(s); } catch (e) {}
const firstRun = !doc || !doc.sections;
if (firstRun) doc = initialDoc();
doc.theme.onaccent = doc.theme.onaccent || "#ffffff"; doc.theme.hfont = doc.theme.hfont || doc.theme.font;
doc.fx = Object.assign(clone(FX0), doc.fx || {});
curSec = doc.sections[0] && doc.sections[0].id;
const findEl = (id) => { for (const s of doc.sections) { const e = s.els.find((x) => x.id === id); if (e) return { s, e }; } return null; };
const curSecObj = () => doc.sections.find((s) => s.id === curSec) || doc.sections[0];
const selEls = () => sel.map((id) => (findEl(id) || {}).e).filter(Boolean);

function toast(m) { const t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => (t.hidden = true), 2600); }
function push(force) { const now = Date.now(); if (!force && now - lastPush < 700) { lastPush = now; return; } lastPush = now; hist.push(JSON.stringify(doc)); if (hist.length > 100) hist.shift(); redoS = []; syncUndo(); }
function syncUndo() { $("#undo").disabled = !hist.length; $("#redo").disabled = !redoS.length; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(doc)); } catch (e) { toast("Tidak bisa simpan otomatis (penyimpanan penuh) — pakai 💾 Simpan."); } }
function undo() { if (!hist.length) return; redoS.push(JSON.stringify(doc)); doc = JSON.parse(hist.pop()); fixSel(); renderAll(); }
function redo() { if (!redoS.length) return; hist.push(JSON.stringify(doc)); doc = JSON.parse(redoS.pop()); fixSel(); renderAll(); }
function fixSel() { sel = sel.filter((id) => findEl(id)); if (!doc.sections.find((s) => s.id === curSec)) curSec = doc.sections[0] && doc.sections[0].id; }

/* ---------- Render editor ---------- */
const stage = $("#stage");
function elEdit(e, handles) {
  const on = sel.includes(e.id);
  return `<div class="e ${e.type}${on ? " sel" : ""}" data-id="${e.id}" style="${boxStyle(e, "edit")}">${inner(e, "edit")}${on && handles ? ["nw", "n", "ne", "e", "se", "s", "sw", "w"].map((d) => `<i class="hd" data-d="${d}"></i>`).join("") : ""}</div>`;
}
function render() {
  const t = doc.theme;
  stage.style.cssText = themeCSS(t) + ";background:" + t.bg;
  fontLinks().forEach((u) => { const id = "fl-" + btoa(u).replace(/\W/g, "").slice(-24); if (!document.getElementById(id)) { const l = document.createElement("link"); l.id = id; l.rel = "stylesheet"; l.href = u; document.head.appendChild(l); } });
  const one = sel.length === 1;
  stage.innerHTML = doc.sections.map((s, i) => `<div class="s${s.id === curSec ? " cur" : ""}" data-sid="${s.id}" style="height:${s.h}px;background:${col(s.bg === "transparent" ? "bg" : s.bg)}">
      <div class="stag"><span style="padding:0 6px">${esc(s.name)}</span><button data-sa="up" title="Naik">↑</button><button data-sa="down" title="Turun">↓</button><button data-sa="dup" title="Duplikat">⧉</button><button data-sa="del" title="Hapus">🗑</button></div>
      <div class="clip">${s.els.map((e) => elEdit(e, one)).join("")}</div><div class="sh" data-sh></div></div>`).join("") || `<div style="padding:80px;text-align:center;color:#667089">Belum ada section — tambah dari panel kiri.</div>`;
  layoutZoom();
  syncUndo(); save();
}
function layoutZoom() {
  stage.style.transform = `scale(${zoom})`;
  const h = stage.offsetHeight, wrap = $("#zoomwrap");
  wrap.style.width = W * zoom + "px"; wrap.style.height = h * zoom + 40 + "px";
}
function fitZoom() { zoom = Math.max(.3, Math.min(1, ($("#center").clientWidth - 60) / W)); layoutZoom(); }
function renderAll() { render(); renderLeft(); renderProps(); $("#docTitle").value = doc.title || ""; }

/* ---------- Panel kiri ---------- */
function thumb(s, t = doc.theme, w = 250) {
  const h = s.h, sc = w / W;
  return `<div class="th" style="height:${h * sc}px;background:${t.bg}"><div style="${themeCSS(t)};transform:scale(${sc});height:${h}px;background:${col(s.bg === "transparent" ? "bg" : s.bg)};font-family:var(--font);color:var(--c-text)">${s.els.map((e) => elEdit(e, false)).join("")}</div></div>`;
}
function renderLeft() {
  $$(".tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === leftTab));
  const b = $("#leftBody");
  if (leftTab === "sec") {
    b.innerHTML = `<h4>Section di halaman (${doc.sections.length})</h4><div class="slist">${doc.sections.map((s) => `<div class="srow${s.id === curSec ? " cur" : ""}" data-pick="${s.id}"><span>${esc(s.name)}</span><button data-mv="up" title="Naik">↑</button><button data-mv="down" title="Turun">↓</button></div>`).join("") || '<div class="note">Kosong.</div>'}</div>
      <h4>Tambah section</h4><div class="note">Klik untuk menambah di bawah section yang aktif. Semua isinya bisa digeser dan diubah.</div>
      <div class="chips">${["Semua", "Pembuka", "Profil", "Karya", "Penutup"].map((c) => `<button data-cat="${c}" class="${c === tplCat ? "on" : ""}">${c === "Karya" ? "Karya & data" : c}</button>`).join("")}</div>
      <div class="gal">${TEMPLATES.filter((t) => tplCat === "Semua" || t.cat === tplCat).map((t) => { const s = t.make(); return `<button class="tcard" data-tpl="${t.key}">${thumb(s)}<b>${esc(t.name)}</b></button>`; }).join("")}</div>`;
  } else if (leftTab === "el") {
    b.innerHTML = `<h4>Tambah elemen</h4><div class="note">Masuk ke section yang aktif. Klik dua kali teks/tombol untuk mengetik langsung.</div><div class="palette">
      ${[["text", "T", "Teks"], ["button", "▭", "Tombol"], ["image", "🖼", "Gambar"], ["shape", "◼", "Bentuk / kartu"], ["pdf", "📄", "PDF whitepaper"], ["embed", "📊", "Dashboard embed"]].map(([k, ic, n]) => `<button data-add="${k}"><span class="ic">${ic}</span>${n}</button>`).join("")}</div>
      <h4>Pintasan</h4><div class="note">Drag = geser · tarik titik = ubah ukuran · Shift+klik = pilih banyak · Panah = geser halus (Shift = 10) · Ctrl+D duplikat · Ctrl+C/V salin · Delete hapus · Ctrl+Z undo</div>`;
  } else {
    b.innerHTML = `<h4>Gaya warna siap pakai</h4><div class="themes">${Object.entries(THEMES).map(([n, t]) => `<button data-theme="${esc(n)}" title="${esc(n)}"><span class="tp" style="background:${t.bg};border-color:${t.border}"><i style="background:${t.accent}"></i><i style="background:${t.text}"></i><i style="background:${t.surface}"></i></span><b>${esc(n)}</b></button>`).join("")}</div>
      <h4>Kustom</h4>${[["accent", "Warna utama"], ["onaccent", "Teks di atas warna utama"], ["bg", "Latar halaman"], ["text", "Teks"], ["muted", "Teks pudar"], ["surface", "Kartu / permukaan"], ["border", "Garis"]].map(([k, n]) => `<div class="f"><label>${n}</label><input type="color" data-th="${k}" value="${doc.theme[k]}" style="width:100%;height:30px;padding:2px"></div>`).join("")}
      <div class="f"><label>Font isi</label><select data-th="font">${Object.entries(FONTS).map(([k, f]) => `<option value="${k}"${doc.theme.font === k ? " selected" : ""}>${f.n}</option>`).join("")}</select></div><div class="f"><label>Font judul</label><select data-th="hfont">${Object.entries(FONTS).map(([k, f]) => `<option value="${k}"${(doc.theme.hfont || doc.theme.font) === k ? " selected" : ""}>${f.n}</option>`).join("")}</select></div>
      <h4>Animasi & transisi</h4>
      <div class="f"><label>Intro saat situs dibuka</label><select data-fx="intro">${[["curtain", "Tirai membuka"], ["fade", "Memudar"], ["none", "Tanpa intro"]].map(([k, n]) => `<option value="${k}"${doc.fx.intro === k ? " selected" : ""}>${n}</option>`).join("")}</select></div>
      <div class="f"><label>Animasi elemen saat di-scroll (default)</label><select data-fx="reveal">${ANIMS.map(([k, n]) => `<option value="${k}"${doc.fx.reveal === k ? " selected" : ""}>${n}</option>`).join("")}</select></div>
      <div class="f"><label>Kecepatan (ms, makin kecil makin cepat)</label><input type="number" min="200" max="2000" step="100" data-fx="dur" value="${doc.fx.dur}"></div>
      ${[["stagger", "Muncul berurutan (stagger)"], ["hover", "Efek hover tombol & gambar"], ["progress", "Progress bar scroll"], ["totop", "Tombol kembali ke atas"]].map(([k, n]) => `<div class="f chk"><label><input type="checkbox" data-fx="${k}"${doc.fx[k] ? " checked" : ""}>${n}</label></div>`).join("")}
      <div class="btnrow"><button id="playFx">▶ Lihat animasinya</button></div>
      <div class="note">Animasi tiap elemen bisa diganti di panel kanan. Navbar otomatis menempel di atas dan menyorot section yang sedang dibaca.</div>
      <h4>Judul & ekspor</h4><div class="note">Judul tab browser diatur di kolom judul di atas. Elemen memakai warna tema, jadi mengganti tema mengubah seluruh situs sekaligus.</div>`;
  }
}

/* ---------- Panel kanan (properti) ---------- */
function field(k, label, v, o = {}) {
  const t = o.type || "text";
  if (t === "area") return `<div class="f"><label>${label}</label><textarea data-k="${k}" rows="${o.rows || 3}">${esc(v)}</textarea></div>`;
  if (t === "check") return `<div class="f chk"><label><input type="checkbox" data-k="${k}"${v ? " checked" : ""}>${label}</label></div>`;
  if (t === "select") return `<div class="f"><label>${label}</label><select data-k="${k}">${o.opts.map(([a, b]) => `<option value="${esc(a)}"${String(v) === String(a) ? " selected" : ""}>${esc(b)}</option>`).join("")}</select></div>`;
  if (t === "color") return `<div class="f"><label>${label}</label><div class="cp" data-cp="${k}">${TOKENS.map((c) => `<button data-v="${c}" class="${v === c ? "on" : ""}" title="${c}" style="background:${c === "transparent" ? "repeating-conic-gradient(#ccc 0 25%,#fff 0 50%) 0 0/8px 8px" : col(c).replace(/var\(--c-(\w+)\)/, (m, n) => doc.theme[n])}"></button>`).join("")}<input type="color" data-kc="${k}" value="${/^#[0-9a-f]{6}$/i.test(v) ? v : "#888888"}"></div></div>`;
  return `<div class="f"><label>${label}</label><input ${t === "number" ? `type="number" step="${o.step || 1}"` : ""} data-k="${k}" value="${esc(v)}"></div>`;
}
const FW = [[400, "Normal"], [600, "Semibold"], [700, "Bold"], [800, "Extra bold"]];
const FF = [["", "Ikut tema"], ["head", "Font judul tema"], ...Object.entries(FONTS).map(([k, f]) => [k, f.n])];
function renderProps() {
  const p = $("#props"), els = selEls();
  if (!els.length) {
    const s = curSecObj();
    if (!s) { p.innerHTML = '<div class="note">Tambah section dulu dari panel kiri.</div>'; return; }
    p.innerHTML = `<h4>Section: ${esc(s.name)}</h4><div class="f"><label>Nama (juga jadi anchor link #${slug(s)})</label><input data-sk="name" value="${esc(s.name)}"></div>
      <div class="f"><label>Tinggi</label><input type="number" data-sk="h" value="${s.h}" min="60"></div>
      <div class="f"><label>Latar section</label><div class="cp" data-cps="bg">${TOKENS.map((c) => `<button data-v="${c}" class="${(s.bg === c) ? "on" : ""}" title="${c}" style="background:${c === "transparent" ? "repeating-conic-gradient(#ccc 0 25%,#fff 0 50%) 0 0/8px 8px" : col(c).replace(/var\(--c-(\w+)\)/, (m, n) => doc.theme[n])}"></button>`).join("")}<input type="color" data-kcs="bg" value="${/^#[0-9a-f]{6}$/i.test(s.bg) ? s.bg : "#888888"}"></div></div>
      <div class="btnrow"><button data-sa="up">↑ Naik</button><button data-sa="down">↓ Turun</button></div><div class="btnrow"><button data-sa="dup">⧉ Duplikat</button><button data-sa="del">🗑 Hapus</button></div>
      <div class="note">Klik elemen di kanvas untuk mengeditnya. Tarik garis ungu di bawah section untuk mengubah tinggi.</div>`;
    return;
  }
  const e = els[0], multi = els.length > 1;
  let h = `<h4>${multi ? els.length + " elemen dipilih" : { text: "Teks", shape: "Bentuk", button: "Tombol", image: "Gambar", pdf: "PDF", embed: "Dashboard embed" }[e.type]}</h4>`;
  h += `<div class="btnrow"><button data-al="l" title="Rata kiri">⇤</button><button data-al="c" title="Tengah (horizontal)">↔</button><button data-al="r" title="Rata kanan">⇥</button><button data-al="t" title="Atas">⤒</button><button data-al="m" title="Tengah (vertikal)">↕</button><button data-al="b" title="Bawah">⤓</button></div>`;
  h += `<div class="row">${field("x", "X", Math.round(e.x), { type: "number" })}${field("y", "Y", Math.round(e.y), { type: "number" })}${field("w", "Lebar", Math.round(e.w), { type: "number" })}${field("h", "Tinggi", Math.round(e.h), { type: "number" })}</div>`;
  if (!multi) {
    if (e.type === "text") h += field("t", "Teks", e.t, { type: "area", rows: 4 }) + `<div class="row">${field("fs", "Ukuran", e.fs, { type: "number" })}${field("fw", "Tebal", e.fw, { type: "select", opts: FW })}</div>` +
      field("align", "Rata", e.align, { type: "select", opts: [["left", "Kiri"], ["center", "Tengah"], ["right", "Kanan"]] }) + `<div class="row">${field("lh", "Jarak baris", e.lh, { type: "number", step: .05 })}${field("ls", "Jarak huruf (em)", e.ls, { type: "number", step: .02 })}</div>` + field("color", "Warna teks", e.color, { type: "color" }) + field("ff", "Font", e.ff, { type: "select", opts: FF }) + field("it", "Miring", e.it, { type: "check" });
    if (e.type === "button") h += field("t", "Label", e.t) + field("href", "Link (#proyek, https://…, mailto:…)", e.href) + `<div class="row">${field("fs", "Ukuran", e.fs, { type: "number" })}${field("fw", "Tebal", e.fw, { type: "select", opts: FW })}</div>` + field("fill", "Warna tombol", e.fill, { type: "color" }) + field("color", "Warna teks", e.color, { type: "color" }) + `<div class="row">${field("radius", "Radius", e.radius, { type: "number" })}${field("bw", "Garis", e.bw, { type: "number", step: .5 })}</div>` + field("bc", "Warna garis", e.bc, { type: "color" });
    if (e.type === "shape") h += field("fill", "Warna isi", e.fill, { type: "color" }) + field("fill2", "Warna kedua (gradasi, kosong = polos)", e.fill2 || "", { type: "color" }) + `<div class="row">${field("ang", "Sudut gradasi", e.ang ?? 135, { type: "number" })}${field("blur", "Blur / glow (px)", e.blur || 0, { type: "number" })}</div>` + field("glass", "Efek kaca (blur latar)", e.glass, { type: "check" }) + field("shadow", "Bayangan lembut", e.shadow, { type: "check" }) + `<div class="row">${field("radius", "Radius", e.radius, { type: "number" })}${field("op", "Opasitas", e.op, { type: "number", step: .05 })}${field("bw", "Garis", e.bw, { type: "number", step: .5 })}</div>` + field("bc", "Warna garis", e.bc, { type: "color" }) + field("card", "Jadi latar kartu di HP (dipakai bersama grup)", e.card, { type: "check" });
    if (e.type === "image") h += `<div class="btnrow"><button data-act="upload">⬆ Unggah gambar</button></div>` + field("src", "URL gambar", e.src.startsWith("data:") ? "(gambar tertanam)" : e.src) + field("fit", "Pas", e.fit, { type: "select", opts: [["cover", "Isi (crop)"], ["contain", "Utuh"]] }) + field("radius", "Radius (999 = bulat)", e.radius, { type: "number" }) + field("alt", "Teks alternatif", e.alt);
    if (e.type === "pdf") h += field("src", "Lokasi PDF (mis. files/laporan.pdf)", e.src) + field("t", "Judul", e.t) + field("radius", "Radius", e.radius, { type: "number" }) + `<div class="note">Taruh file PDF di folder <b>files/</b> di samping index.html hasil export.</div>`;
    if (e.type === "embed") h += field("tool", "Tool", e.tool, { type: "select", opts: Object.entries(TOOLS).map(([k, v]) => [k, v[0]]) }) + field("src", "URL embed", e.src) + field("t", "Judul", e.t) + field("radius", "Radius", e.radius, { type: "number" }) +
      `<div class="note"><b>Looker Studio:</b> Share → Embed report → salin URL. <b>Power BI:</b> File → Embed → Publish to web. <b>Tableau Public:</b> Share → URL embed. Preview menampilkan hasil asli.</div>`;
  }
  h += `<div class="row">${field("anim", "Animasi", multi ? "" : e.anim, { type: "select", opts: [["", "Ikuti tema"], ...ANIMS] })}${field("ad", "Tunda (ms)", multi ? 0 : e.ad, { type: "number", step: 100 })}</div>`;
  h += field("hm", "Sembunyikan di layar HP", els.every((x) => x.hm), { type: "check" }) + (multi ? "" : field("mo", "Urutan di HP (angka kecil = lebih atas; kosong = otomatis)", e.mo ?? "", { type: "number" }));
  h += `<div class="btnrow"><button data-z="front">⬆ Depan</button><button data-z="back">⬇ Belakang</button></div><div class="btnrow"><button data-act="dup">⧉ Duplikat</button><button data-act="group" title="Kelompokkan agar urutannya benar di HP">Grup</button><button data-act="del">🗑 Hapus</button></div>`;
  if (e.g) h += `<div class="btnrow"><button data-act="selgroup">Pilih seluruh grup</button><button data-act="ungroup">Lepas grup</button></div>`;
  p.innerHTML = h;
}
const slug = (s) => (s.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || s.id;

/* ---------- Aksi dasar ---------- */
function addSection(tpl, after) {
  push(true);
  const s = tpl.make(), i = doc.sections.findIndex((x) => x.id === (after || curSec));
  doc.sections.splice(i < 0 ? doc.sections.length : i + 1, 0, s);
  curSec = s.id; sel = []; renderAll();
  setTimeout(() => { const n = $(`[data-sid="${s.id}"]`); if (n) n.scrollIntoView({ behavior: "smooth", block: "center" }); }, 30);
}
function moveSection(id, dir) {
  const i = doc.sections.findIndex((s) => s.id === id), j = i + (dir === "up" ? -1 : 1);
  if (i < 0 || j < 0 || j >= doc.sections.length) return;
  push(true); [doc.sections[i], doc.sections[j]] = [doc.sections[j], doc.sections[i]]; renderAll();
}
function dupSection(id) { const s = doc.sections.find((x) => x.id === id); if (!s) return; push(true); const c = clone(s); c.id = uid(); c.name += " (salinan)"; c.els.forEach((e) => (e.id = uid())); doc.sections.splice(doc.sections.indexOf(s) + 1, 0, c); curSec = c.id; renderAll(); }
function delSection(id) { const s = doc.sections.find((x) => x.id === id); if (!s || (s.els.length && !confirm(`Hapus section "${s.name}" beserta ${s.els.length} elemennya?`))) return; push(true); doc.sections.splice(doc.sections.indexOf(s), 1); sel = sel.filter((i) => findEl(i)); fixSel(); renderAll(); }
function addEl(type) {
  const s = curSecObj(); if (!s) return toast("Tambah section dulu.");
  push(true);
  const e = mk(type), n = type === "text" ? { t: "Klik dua kali untuk mengedit" } : {};
  Object.assign(e, n, { x: Math.round((W - e.w) / 2), y: Math.min(60, Math.max(0, s.h - e.h)) });
  s.els.push(e); sel = [e.id]; renderAll();
}
function delSel() { if (!sel.length) return; push(true); doc.sections.forEach((s) => (s.els = s.els.filter((e) => !sel.includes(e.id)))); sel = []; renderAll(); }
function dupSel() { const els = selEls(); if (!els.length) return; push(true); const ids = []; els.forEach((e) => { const s = findEl(e.id).s, c = clone(e); c.id = uid(); c.x += 20; c.y += 20; delete c.g; s.els.push(c); ids.push(c.id); }); sel = ids; renderAll(); }
function zOrder(dir) { push(true); selEls().forEach((e) => { const s = findEl(e.id).s, i = s.els.indexOf(e); s.els.splice(i, 1); dir === "front" ? s.els.push(e) : s.els.unshift(e); }); renderAll(); }
function align(a) {
  const els = selEls(); if (!els.length) return; push(true);
  const s = findEl(els[0].id).s;
  const b = els.length > 1 ? { x: Math.min(...els.map((e) => e.x)), y: Math.min(...els.map((e) => e.y)), r: Math.max(...els.map((e) => e.x + e.w)), b: Math.max(...els.map((e) => e.y + e.h)) } : { x: 0, y: 0, r: W, b: s.h };
  els.forEach((e) => { if (a === "l") e.x = b.x; if (a === "r") e.x = b.r - e.w; if (a === "c") e.x = Math.round((b.x + b.r - e.w) / 2); if (a === "t") e.y = b.y; if (a === "b") e.y = b.b - e.h; if (a === "m") e.y = Math.round((b.y + b.b - e.h) / 2); });
  renderAll();
}

/* ---------- Interaksi kanvas: pilih, geser, resize, snap ---------- */
let drag = null;
const pt = (ev) => ({ x: ev.clientX, y: ev.clientY });
function snapMove(s, ids, bb) {
  const xs = [0, W / 2, W], ys = [0, s.h / 2, s.h];
  s.els.forEach((o) => { if (ids.includes(o.id)) return; xs.push(o.x, o.x + o.w / 2, o.x + o.w); ys.push(o.y, o.y + o.h / 2, o.y + o.h); });
  const th = 6 / zoom; let bx = null, by = null;
  for (const c of [bb.x, bb.x + bb.w / 2, bb.x + bb.w]) for (const g of xs) { const d = g - c; if (Math.abs(d) <= th && (!bx || Math.abs(d) < Math.abs(bx.d))) bx = { d, g }; }
  for (const c of [bb.y, bb.y + bb.h / 2, bb.y + bb.h]) for (const g of ys) { const d = g - c; if (Math.abs(d) <= th && (!by || Math.abs(d) < Math.abs(by.d))) by = { d, g }; }
  return { dx: bx ? bx.d : 0, dy: by ? by.d : 0, gx: bx && bx.g, gy: by && by.g };
}
function showGuides(secNode, gx, gy) {
  $$(".gd").forEach((n) => n.remove());
  if (gx != null && gx !== false) secNode.insertAdjacentHTML("beforeend", `<i class="gd v" style="left:${gx}px"></i>`);
  if (gy != null && gy !== false) secNode.insertAdjacentHTML("beforeend", `<i class="gd h" style="top:${gy}px"></i>`);
}
stage.addEventListener("pointerdown", (ev) => {
  if (ev.button !== 0) return;
  if (ev.target.closest(".editing")) return;
  const sa = ev.target.closest("[data-sa]");
  if (sa) { const sid = sa.closest(".s").dataset.sid; const a = sa.dataset.sa; a === "del" ? delSection(sid) : a === "dup" ? dupSection(sid) : moveSection(sid, a); return; }
  const secNode = ev.target.closest(".s"); if (!secNode) return;
  const s = doc.sections.find((x) => x.id === secNode.dataset.sid);
  const wasCur = curSec;
  curSec = s.id;
  if (ev.target.closest("[data-sh]")) { drag = { mode: "sech", s, y0: ev.clientY, h0: s.h, moved: false }; ev.preventDefault(); return; }
  const hd = ev.target.closest(".hd");
  const en = ev.target.closest(".e");
  if (hd && en) { const e = findEl(en.dataset.id).e; drag = { mode: "resize", d: hd.dataset.d, s, e, p0: pt(ev), o: { x: e.x, y: e.y, w: e.w, h: e.h }, node: en, moved: false, secNode }; ev.preventDefault(); return; }
  if (en) {
    const id = en.dataset.id;
    if (ev.shiftKey) sel = sel.includes(id) ? sel.filter((i) => i !== id) : [...sel, id]; else if (!sel.includes(id)) sel = [id];
    const els = selEls();
    drag = { mode: "move", s, p0: pt(ev), orig: els.map((e) => ({ e, x: e.x, y: e.y })), moved: false, secNode, ids: els.map((e) => e.id) };
    $$(".e").forEach((n) => n.classList.toggle("sel", sel.includes(n.dataset.id)));
    if (sel.length === 1 && !en.querySelector(".hd")) { renderProps(); }
    ev.preventDefault(); renderProps(); return;
  }
  // klik area kosong
  sel = []; if (wasCur !== curSec) { renderAll(); } else { $$(".e").forEach((n) => n.classList.remove("sel", "x")); $$(".hd").forEach((n) => n.remove()); $$(".s").forEach((n) => n.classList.toggle("cur", n.dataset.sid === curSec)); renderProps(); renderLeft(); }
});
window.addEventListener("pointermove", (ev) => {
  if (!drag) return;
  const dx = (ev.clientX - (drag.p0 ? drag.p0.x : 0)) / zoom, dy = (ev.clientY - (drag.p0 ? drag.p0.y : 0)) / zoom;
  if (drag.mode === "sech") { const nh = Math.max(60, Math.round(drag.h0 + (ev.clientY - drag.y0) / zoom)); if (nh !== drag.s.h) { if (!drag.moved) { push(true); drag.moved = true; } drag.s.h = nh; const n = $(`[data-sid="${drag.s.id}"]`); n.style.height = nh + "px"; layoutZoom(); } return; }
  if (!drag.moved && Math.hypot(dx, dy) * zoom < 3) return;
  if (!drag.moved) { push(true); drag.moved = true; }
  if (drag.mode === "move") {
    const bb = { x: Math.min(...drag.orig.map((o) => o.x)) + dx, y: Math.min(...drag.orig.map((o) => o.y)) + dy };
    bb.w = Math.max(...drag.orig.map((o) => o.x + o.e.w)) - Math.min(...drag.orig.map((o) => o.x)); bb.h = Math.max(...drag.orig.map((o) => o.y + o.e.h)) - Math.min(...drag.orig.map((o) => o.y));
    let sn = ev.altKey ? { dx: 0, dy: 0 } : snapMove(drag.s, drag.ids, bb);
    drag.orig.forEach((o) => { o.e.x = Math.round(o.x + dx + sn.dx); o.e.y = Math.round(o.y + dy + sn.dy); const n = $(`[data-id="${o.e.id}"]`); if (n) { n.style.left = o.e.x + "px"; n.style.top = o.e.y + "px"; } });
    showGuides(drag.secNode, sn.gx, sn.gy);
  } else if (drag.mode === "resize") {
    let { x, y, w, h } = drag.o; const d = drag.d, min = 16;
    if (d.includes("e")) w = Math.max(min, drag.o.w + dx); if (d.includes("s")) h = Math.max(min, drag.o.h + dy);
    if (d.includes("w")) { w = Math.max(min, drag.o.w - dx); x = drag.o.x + drag.o.w - w; } if (d.includes("n")) { h = Math.max(min, drag.o.h - dy); y = drag.o.y + drag.o.h - h; }
    if (ev.shiftKey && d.length === 2) { const r = drag.o.w / drag.o.h; h = w / r; if (d.includes("n")) y = drag.o.y + drag.o.h - h; }
    Object.assign(drag.e, { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) });
    const n = drag.node; n.style.left = drag.e.x + "px"; n.style.top = drag.e.y + "px"; n.style.width = drag.e.w + "px"; n.style.height = drag.e.h + "px";
  }
});
window.addEventListener("pointerup", () => {
  if (!drag) return; const d = drag; drag = null; $$(".gd").forEach((n) => n.remove());
  if (d.moved) { renderAll(); } else if (d.mode === "move") { renderAll(); } else if (d.mode === "sech") { renderAll(); }
});
// edit teks langsung (klik dua kali)
stage.addEventListener("dblclick", (ev) => {
  const en = ev.target.closest(".e.text, .e.button"); if (!en) return;
  const { e } = findEl(en.dataset.id), span = en.querySelector(".in");
  span.contentEditable = "true"; span.classList.add("editing"); span.style.minHeight = "1em";
  const r = document.createRange(); r.selectNodeContents(span); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); span.focus();
  const done = () => { span.removeEventListener("blur", done); const v = span.innerText.replace(/\n$/, ""); if (v !== e.t) { push(true); e.t = v; } renderAll(); };
  span.addEventListener("blur", done);
  span.addEventListener("keydown", (k) => { if (k.key === "Escape") { span.blur(); } k.stopPropagation(); });
});

/* ---------- Panel: event delegasi ---------- */
$("#leftBody").addEventListener("click", (ev) => {
  const t = ev.target;
  const ct = t.closest("[data-cat]"); if (ct) { tplCat = ct.dataset.cat; renderLeft(); return; }
  const tp = t.closest("[data-tpl]"); if (tp) return addSection(TEMPLATES.find((x) => x.key === tp.dataset.tpl));
  const ad = t.closest("[data-add]"); if (ad) return addEl(ad.dataset.add);
  const mv = t.closest("[data-mv]"); if (mv) return moveSection(mv.closest("[data-pick]").dataset.pick, mv.dataset.mv);
  const pk = t.closest("[data-pick]"); if (pk) { curSec = pk.dataset.pick; sel = []; renderAll(); const n = $(`[data-sid="${curSec}"]`); if (n) n.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  const th = t.closest("[data-theme]"); if (th) { push(true); doc.theme = clone(THEMES[th.dataset.theme]); renderAll(); }
});
$("#leftBody").addEventListener("change", (ev) => { const f = ev.target.dataset.fx; if (!f) return; push(true); const t = ev.target; doc.fx[f] = t.type === "checkbox" ? t.checked : t.type === "number" ? Math.max(200, Math.min(2000, +t.value || 800)) : t.value; save(); });
$("#leftBody").addEventListener("click", (ev) => { if (ev.target.id === "playFx") $("#preview").click(); });
$("#leftBody").addEventListener("input", (ev) => { const k = ev.target.dataset.th; if (!k) return; push(); doc.theme[k] = ev.target.value; render(); });
$("#leftBody").addEventListener("change", (ev) => { const k = ev.target.dataset.th; if (!k) return; push(); doc.theme[k] = ev.target.value; renderAll(); });
$$(".tabs button").forEach((b) => b.addEventListener("click", () => { leftTab = b.dataset.tab; renderLeft(); }));

function setProp(k, v) {
  const els = selEls(); if (!els.length) return;
  push();
  const num = ["x", "y", "w", "h", "fs", "fw", "lh", "ls", "radius", "op", "bw", "ad", "ang", "blur"].includes(k);
  els.forEach((e) => { e[k] = num ? (v === "" || isNaN(+v) ? e[k] : +v) : v; });
  render();
}
$("#props").addEventListener("input", (ev) => {
  const t = ev.target;
  if (t.dataset.sk) { const s = curSecObj(); push(); s[t.dataset.sk] = t.dataset.sk === "h" ? Math.max(60, +t.value || 60) : t.value; render(); renderLeft(); return; }
  if (t.dataset.kcs) { const s = curSecObj(); push(); s.bg = t.value; render(); return; }
  if (t.dataset.kc) { setProp(t.dataset.kc, t.value); return; }
  if (t.dataset.k) { if (t.type === "checkbox") return; let v = t.value; if (t.dataset.k === "src" && v === "(gambar tertanam)") return; setProp(t.dataset.k, v); }
});
$("#props").addEventListener("change", (ev) => {
  const t = ev.target;
  if (t.dataset.k && (t.type === "checkbox")) { setProp(t.dataset.k, t.checked); renderProps(); return; }
  if (t.dataset.k && t.tagName === "SELECT") { setProp(t.dataset.k, t.value); renderProps(); }
  if (t.dataset.k && t.type === "number") renderProps();
});
$("#props").addEventListener("click", (ev) => {
  const t = ev.target;
  const cp = t.closest("[data-cp] button"); if (cp) { setProp(cp.closest("[data-cp]").dataset.cp, cp.dataset.v); renderProps(); return; }
  const cps = t.closest("[data-cps] button"); if (cps) { push(true); curSecObj().bg = cps.dataset.v; renderAll(); return; }
  const al = t.closest("[data-al]"); if (al) return align(al.dataset.al);
  const z = t.closest("[data-z]"); if (z) return zOrder(z.dataset.z);
  const sa = t.closest("[data-sa]"); if (sa) { const id = curSec; const a = sa.dataset.sa; return a === "del" ? delSection(id) : a === "dup" ? dupSection(id) : moveSection(id, a); }
  const ac = t.closest("[data-act]"); if (!ac) return;
  const a = ac.dataset.act;
  if (a === "del") delSel(); if (a === "dup") dupSel(); if (a === "upload") $("#fileImg").click();
  if (a === "group") { const g = uid(); push(true); selEls().forEach((e) => (e.g = g)); renderProps(); toast("Dikelompokkan (urutan di HP mengikuti grup)."); }
  if (a === "ungroup") { push(true); selEls().forEach((e) => delete e.g); renderProps(); }
  if (a === "selgroup") { const g = selEls()[0].g; sel = findEl(sel[0]).s.els.filter((e) => e.g === g).map((e) => e.id); renderAll(); }
});
$("#fileImg").addEventListener("change", (ev) => {
  const f = ev.target.files[0]; ev.target.value = ""; if (!f) return;
  const r = new FileReader();
  r.onload = () => { const img = new Image(); img.onload = () => {
    const sc = Math.min(1, 1600 / img.width), c = document.createElement("canvas"); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const url = /png|svg|webp/.test(f.type) && f.size < 600000 ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", .86);
    const e = selEls()[0]; if (e && e.type === "image") { push(true); e.src = url; renderAll(); }
  }; img.src = r.result; };
  r.readAsDataURL(f);
});

/* ---------- Keyboard ---------- */
addEventListener("keydown", (ev) => {
  const tg = ev.target; if (tg.closest && tg.closest("input,textarea,select,[contenteditable=true]")) return;
  const mod = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase();
  if (mod && k === "z") { ev.preventDefault(); ev.shiftKey ? redo() : undo(); return; }
  if (mod && k === "y") { ev.preventDefault(); redo(); return; }
  if (mod && k === "d") { ev.preventDefault(); dupSel(); return; }
  if (mod && k === "c") { clip = clone(selEls()); return; }
  if (mod && k === "v" && clip && clip.length) { ev.preventDefault(); const s = curSecObj(); push(true); const ids = []; clip.forEach((e) => { const c = clone(e); c.id = uid(); c.x += 20; c.y += 20; delete c.g; s.els.push(c); ids.push(c.id); }); sel = ids; renderAll(); return; }
  if (mod && k === "g") { ev.preventDefault(); const g = uid(); push(true); selEls().forEach((e) => (e.g = g)); toast("Dikelompokkan."); return; }
  if (k === "delete" || k === "backspace") { if (sel.length) { ev.preventDefault(); delSel(); } return; }
  if (k === "escape") { sel = []; renderAll(); return; }
  const st = ev.shiftKey ? 10 : 1, mv = { arrowleft: [-st, 0], arrowright: [st, 0], arrowup: [0, -st], arrowdown: [0, st] }[k];
  if (mv && sel.length) { ev.preventDefault(); push(); selEls().forEach((e) => { e.x += mv[0]; e.y += mv[1]; }); render(); renderProps(); }
});

/* ---------- Export HTML ---------- */
function outEl(e, z, di) {
  const fx = doc.fx, a = e.anim || fx.reveal, anim = a && a !== "none" ? a : "";
  const d = (e.ad || 0) + (fx.stagger ? Math.min(di * 70, 560) : 0);
  const cls = `e ${e.type}${e.hm ? " hm" : ""}${e.type === "shape" && e.mob ? " mob" : ""}${e.type === "shape" && e.card ? " cardbg" : ""}`;
  return `<div class="${cls}"${anim ? ` v-reveal data-a="${anim}"` : ""} style="${boxStyle(e, "out", z)}${arStyle(e)}--d:${d}">${inner(e, "out")}</div>`;
}
function outSection(s) {
  const idx = new Map(s.els.map((e, i) => [e.id, i])), groups = new Map();
  s.els.forEach((e) => { const k = e.g || "_" + e.id; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); });
  const oy = (e) => (e.mo != null && e.mo !== "" ? +e.mo : e.y), arr = [...groups.entries()].map(([k, els]) => ({ k, els, y: Math.min(...els.map(oy)), x: Math.min(...els.map((e) => e.x)) })).sort((a, b) => a.y - b.y || a.x - b.x);
  let n = 0;
  const body = arr.map((g) => {
    const items = g.els.slice().sort((a, b) => oy(a) - oy(b) || a.x - b.x).map((e) => outEl(e, idx.get(e.id), n++)).join("");
    if (!g.els[0].g) return items;
    const c = g.els.find((e) => e.type === "shape" && e.card);
    return `<div class="g${c ? " card" : ""}"${c ? ` style="--gbg:${col(c.fill)};--gbd:${c.bw ? col(c.bc) : "transparent"};--gr:${c.radius}px"` : ""}>${items}</div>`;
  }).join("");
  const nav = /nav/i.test(s.name), tr = s.bg === "transparent";
  return `<div class="band${nav ? " isnav" : ""}${nav && tr ? " tr" : ""}" style="background:${tr ? "transparent" : col(s.bg)}"><div class="wrap"><section class="sec" id="${slug(s)}" style="--h:${s.h}">${body}</section></div></div>`;
}
const OUT_CSS = `*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--c-bg);color:var(--c-text);font-family:var(--font);-webkit-font-smoothing:antialiased}
.wrap{max-width:1200px;margin:0 auto;container-type:inline-size}.sec{position:relative;height:calc(var(--h)/12*1cqw);overflow:hidden;scroll-margin-top:70px}.g{display:contents}
.e{position:absolute;left:calc(var(--x)/12*1cqw);top:calc(var(--y)/12*1cqw);width:calc(var(--w)/12*1cqw);height:calc(var(--h)/12*1cqw);font-size:calc(var(--fs)/12*1cqw);white-space:pre-wrap;word-break:break-word}
.e .in{display:block;width:100%;height:100%;border-radius:calc(var(--r)/12*1cqw);text-decoration:none}
.e.button .in{display:flex;align-items:center;justify-content:center;text-align:center;white-space:nowrap}.e img.in{object-fit:cover}
.e .in.ph{display:grid;place-content:center;background:var(--c-surface);color:var(--c-muted);font-size:14px;text-align:center;gap:4px}.ph .big{font-size:2em}.ph small{opacity:.7}
a.in:hover{filter:brightness(1.08)}
/* --- navbar menempel + sorot section aktif --- */
.band.isnav{position:sticky;top:0;z-index:60}.band.isnav.tr{background:color-mix(in srgb,var(--c-bg) 84%,transparent)!important;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--c-border)}
.isnav a.in{transition:box-shadow .25s,filter .2s}.isnav a.in.act{box-shadow:inset 0 -2px 0 var(--c-accent)}
/* --- animasi muncul saat scroll (hanya aktif jika Vue termuat) --- */
.e[data-a]{transition:opacity var(--dur) cubic-bezier(.2,.7,.2,1) calc(var(--d,0)*1ms),transform var(--dur) cubic-bezier(.2,.7,.2,1) calc(var(--d,0)*1ms),filter var(--dur) ease calc(var(--d,0)*1ms)}
html.js .e[data-a]:not(.in){opacity:0}
html.js .e[data-a=up]:not(.in){transform:translateY(34px)}html.js .e[data-a=down]:not(.in){transform:translateY(-34px)}
html.js .e[data-a=left]:not(.in){transform:translateX(-46px)}html.js .e[data-a=right]:not(.in){transform:translateX(46px)}
html.js .e[data-a=zoom]:not(.in){transform:scale(.9)}html.js .e[data-a=blur]:not(.in){filter:blur(12px);transform:translateY(12px)}
/* --- hover --- */
.fx-h a.in{transition:transform .25s cubic-bezier(.2,.7,.2,1),box-shadow .25s,filter .2s}
.fx-h a.in:hover{transform:translateY(-3px);box-shadow:0 10px 26px color-mix(in srgb,var(--c-accent) 32%,transparent)}
.fx-h .e.image{overflow:hidden;border-radius:calc(var(--r)/12*1cqw)}.fx-h .e.image img{transition:transform .7s cubic-bezier(.2,.7,.2,1)}.fx-h .e.image:hover img{transform:scale(1.05)}
/* --- intro / loader (Vue <Transition>) --- */
.intro{display:none;position:fixed;inset:0;z-index:2000;place-items:center;color:var(--c-text)}html.js .intro{display:grid}
.intro .cu{position:absolute;left:0;right:0;background:var(--c-bg);transition:transform .9s cubic-bezier(.77,0,.18,1)}.intro .cu.t{top:0;height:50.5%}.intro .cu.b{bottom:0;height:50.5%}
.intro.fd{background:var(--c-bg)}.intro.fd .cu{display:none}
.intro .ic{position:relative;display:grid;justify-items:center;gap:18px;animation:ipop .8s ease both}
.intro .it{font-weight:800;font-size:clamp(1.5rem,4.5vw,2.6rem);letter-spacing:-.02em;text-align:center;padding:0 20px}
.intro .ib{width:min(220px,60vw);height:3px;border-radius:3px;background:color-mix(in srgb,var(--c-text) 14%,transparent);overflow:hidden}
.intro .ib i{display:block;height:100%;width:0;background:var(--c-accent);animation:ibar 1.1s cubic-bezier(.3,.7,.2,1) forwards}
.intro.cur.intro-leave-active{transition:opacity 0s linear .95s}.intro.fd.intro-leave-active{transition:opacity .8s ease}.intro-leave-to{opacity:0}
.intro.cur.intro-leave-active .cu.t{transform:translateY(-101%)}.intro.cur.intro-leave-active .cu.b{transform:translateY(101%)}
.intro-leave-active .ic{opacity:0;transition:opacity .25s;animation:none}
@keyframes ipop{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}@keyframes ibar{from{width:0}to{width:92%}}
.pbar{position:fixed;left:0;top:0;height:3px;width:100%;background:var(--c-accent);transform-origin:0 50%;transform:scaleX(0);z-index:1500}
.totop{position:fixed;right:20px;bottom:20px;width:46px;height:46px;border-radius:50%;border:0;background:var(--c-accent);color:#fff;font-size:20px;cursor:pointer;box-shadow:0 8px 22px #0003;z-index:1400;transition:transform .2s}.totop:hover{transform:translateY(-3px)}
.fade-enter-active,.fade-leave-active{transition:opacity .3s,transform .3s}.fade-enter-from,.fade-leave-to{opacity:0;transform:translateY(10px)}
@media (prefers-reduced-motion:reduce){html.js .e[data-a]:not(.in){opacity:1;transform:none;filter:none}.intro{display:none!important}html{scroll-behavior:auto}}
@media (max-width:760px){
 .sec{height:auto;display:flex;flex-direction:column;gap:14px;padding:28px 20px;overflow:visible}
 .e{position:static;width:100%;height:auto;font-size:clamp(14px,calc(var(--fs)*.6px),44px);z-index:auto}
 .e .in{height:auto;border-radius:calc(var(--r)*1px)}
 .e.image,.e.embed{max-width:min(100%,calc(var(--w)*1px))}.e.embed{min-height:240px}.e.image .in,.e.embed .in{height:100%}
 .e.pdf{aspect-ratio:auto!important;height:70vh}.e.pdf .in{height:100%}.e.embed{height:auto}
 .e.button{width:auto;align-self:flex-start}.e.button .in{padding:13px 24px;white-space:normal}
 .e.shape,.e.hm{display:none}.e.shape.mob{display:block;height:calc(var(--h)*.5px)}
 .g{display:flex;flex-direction:column;gap:10px}.g.card{background:var(--gbg);border:1px solid var(--gbd);border-radius:var(--gr);padding:18px}
 .band.isnav .sec{flex-direction:row;align-items:center;justify-content:space-between;padding:14px 20px}
 .band.isnav .e.button .in{white-space:nowrap;padding:10px 16px}
}`;
const VUE_SRC = "https://cdn.jsdelivr.net/npm/vue@3.4.21/dist/vue.global.prod.js";
function genHTML() {
  const t = doc.theme, fx = doc.fx, fl = fontLinks().map((u) => `<link rel="stylesheet" href="${u}">`).join("\n");
  const intro = fx.intro !== "none" ? `<transition name="intro" @before-leave="start"><div class="intro ${fx.intro === "fade" ? "fd" : "cur"}" v-if="intro"><div class="cu t"></div><div class="cu b"></div><div class="ic"><div class="it" v-pre>${esc(doc.title || "Portfolio")}</div><div class="ib"><i></i></div></div></div></transition>` : "";
  const cfg = { intro: fx.intro, introMs: 1100 };
  const script = `const CFG=${JSON.stringify(cfg)};
const{createApp,ref,onMounted,onBeforeUnmount}=Vue;
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const q=new Set();let go=false;const show=(el)=>el.classList.add("in");
const io=new IntersectionObserver((es)=>es.forEach((en)=>{if(en.isIntersecting){io.unobserve(en.target);go?show(en.target):q.add(en.target)}}),{threshold:.12,rootMargin:"0px 0px -6% 0px"});
createApp({setup(){
  const intro=ref(CFG.intro!=="none"&&!reduce),progress=ref(0),y=ref(0);
  const start=()=>{go=true;q.forEach(show);q.clear()};
  const onScroll=()=>{const h=document.documentElement.scrollHeight-innerHeight;y.value=scrollY;progress.value=h>0?Math.min(1,scrollY/h):0};
  onMounted(()=>{
    window.__vueOk=true;addEventListener("scroll",onScroll,{passive:true});onScroll();
    const links=[...document.querySelectorAll('.isnav a.in[href^="#"]')];
    if(links.length){const so=new IntersectionObserver((es)=>es.forEach((en)=>{if(en.isIntersecting)links.forEach((a)=>a.classList.toggle("act",a.getAttribute("href")==="#"+en.target.id))}),{rootMargin:"-45% 0px -50% 0px"});document.querySelectorAll(".sec").forEach((s)=>so.observe(s))}
    if(!intro.value){start();return}
    let seen=false;try{seen=!!sessionStorage.getItem("pf-seen");sessionStorage.setItem("pf-seen","1")}catch(e){}
    const min=seen?350:CFG.introMs,t0=performance.now();
    new Promise((r)=>document.readyState==="complete"?r():addEventListener("load",r,{once:true})).then(()=>setTimeout(()=>{intro.value=false},Math.max(0,min-(performance.now()-t0))));
    setTimeout(()=>{intro.value=false},6000);
  });
  onBeforeUnmount(()=>removeEventListener("scroll",onScroll));
  return{intro,progress,y,start,top:()=>scrollTo({top:0,behavior:"smooth"})};
}}).directive("reveal",{mounted(el){io.observe(el)}}).mount("#site");`;
  return `<!doctype html>\n<html lang="id">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(doc.title || "Portfolio")}</title>\n${fl ? fl + "\n" : ""}<script>document.documentElement.classList.add("js");setTimeout(function(){if(!window.__vueOk)document.documentElement.classList.remove("js")},4500)</script>\n<style>:root{${themeCSS(t)};--dur:${fx.dur}ms}\n${OUT_CSS}</style>\n</head>\n<body${fx.hover ? ' class="fx-h"' : ""}>\n<div id="site">\n${intro}\n${fx.progress ? `<div class="pbar" :style="{transform:'scaleX('+progress+')'}"></div>` : ""}\n${doc.sections.map(outSection).join("\n")}\n${fx.totop ? `<transition name="fade"><button class="totop" v-show="y>500" @click="top" aria-label="Kembali ke atas">↑</button></transition>` : ""}\n</div>\n<script src="${VUE_SRC}"></script>\n<script>\n${script}\n</script>\n</body>\n</html>`;
}
function download(name, text, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }

/* ---------- Top bar ---------- */
$("#undo").onclick = undo; $("#redo").onclick = redo;
$("#zin").onclick = () => { fitMode = false; zoom = Math.min(2, zoom + .1); layoutZoom(); }; $("#zout").onclick = () => { fitMode = false; zoom = Math.max(.25, zoom - .1); layoutZoom(); }; $("#zfit").onclick = () => { fitMode = true; fitZoom(); };
addEventListener("resize", () => { if (fitMode) fitZoom(); });
$("#docTitle").addEventListener("input", (ev) => { push(); doc.title = ev.target.value; save(); });
$("#export").onclick = () => { download("index.html", genHTML(), "text/html"); toast("index.html diunduh — upload ke GitHub Pages / Netlify. PDF taruh di folder files/."); };
$("#saveJson").onclick = () => { download((doc.title || "portfolio").replace(/\W+/g, "-").toLowerCase() + ".json", JSON.stringify(doc), "application/json"); toast("Proyek disimpan sebagai JSON."); };
$("#openJson").onclick = () => $("#fileJson").click();
$("#fileJson").addEventListener("change", (ev) => { const f = ev.target.files[0]; ev.target.value = ""; if (!f) return; f.text().then((t) => { try { const d = JSON.parse(t); if (!d.sections) throw 0; push(true); doc = d; doc.fx = Object.assign(clone(FX0), doc.fx || {}); sel = []; curSec = doc.sections[0] && doc.sections[0].id; renderAll(); fitZoom(); toast("Proyek dibuka."); } catch (e) { toast("File bukan proyek Builder yang valid."); } }); });
$("#preview").onclick = () => { $("#prevFrame").srcdoc = genHTML(); $("#modal").hidden = false; };
$("#replay").onclick = () => { $("#prevFrame").srcdoc = ""; setTimeout(() => ($("#prevFrame").srcdoc = genHTML()), 60); };
$("#closePrev").onclick = () => { $("#modal").hidden = true; $("#prevFrame").srcdoc = ""; };
$$("#modal [data-w]").forEach((b) => b.addEventListener("click", () => { $$("#modal [data-w]").forEach((x) => x.classList.toggle("on", x === b)); $("#prevFrame").style.width = b.dataset.w; }));


/* ---------- Pilih template situs ---------- */
function openStart() {
  $("#startGrid").innerHTML = STARTERS.map((st) => { const d = st.mk(), t = d.theme, w = 330; return `<button class="stcard" data-start="${st.key}"><div class="stth" style="background:${t.bg}">${d.sections.slice(0, 2).map((s) => thumb(s, t, w)).join("")}</div><b>${esc(st.name)}</b><small>${esc(st.desc)}</small></button>`; }).join("");
  $("#mStart").hidden = false;
}
$("#startGrid").addEventListener("click", (ev) => { const c = ev.target.closest("[data-start]"); if (!c) return; push(true); doc = STARTERS.find((x) => x.key === c.dataset.start).mk(); sel = []; curSec = doc.sections[0].id; $("#mStart").hidden = true; renderAll(); fitZoom(); $("#center").scrollTop = 0; toast("Template dipasang. Klik teks mana saja untuk mengubahnya."); });
$("#mStart").addEventListener("click", (ev) => { if (ev.target === $("#mStart") || ev.target.closest("[data-close]")) $("#mStart").hidden = true; });
$("#btnStart").onclick = () => { if (doc.sections.some((s) => s.els.length) && !confirm("Template baru akan menggantikan isi sekarang. Bisa dibatalkan dengan Undo. Lanjut?")) return; openStart(); };
renderAll(); fitZoom(); hist = []; syncUndo();
if (firstRun) setTimeout(openStart, 350);
window.__builder = { get doc() { return doc; }, genHTML, TEMPLATES, STARTERS, openStart };
})();
