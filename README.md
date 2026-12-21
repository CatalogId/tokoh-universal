# Tokoh Universal (`tokoh.md`)

Template halaman web interaktif bergaya editorial `hft.md` untuk mendokumentasikan gagasan, perjalanan hidup, Master Prompt, `SKILL.md`, agen AI, dan arsip terverifikasi dari tokoh-tokoh lintas bidang dan era—tidak terpaku pada tokoh lawas maupun bidang keuangan.

## Fitur Utama
- **Dual-Mode Narasi (`FIGURE_CONFIG.narrativeMode`)**:
  - `"living"` (**Tokoh Hidup**): alur *scroll film* 8 babak mengikuti pola wawancara *"Jelaskan masa kecil Anda sampai ke posisi terbaru."* (Contoh: **Gita Wirjawan**, **Ferry Irwandi**).
  - `"memorial"` (**Tokoh yang Sudah Wafat**): alur *In memoriam* 8 babak mengikuti model contoh halaman `hft.md` (*Pembuka, Masa Muda, Karya Puncak, Titik Balik, Jejak Angka, Prinsip Utama, Kepergian, Warisan Gratis*). (Contoh: **B.J. Habibie**).
- **Scroll Film Interaktif (8 Babak / 12 Shot)**: dilengkapi ilustrasi editorial bernuansa zamrud-hangat, transisi *cross-fade*, efek *zoom* halus, *progress bar*, kotak metrik utama, dan menu lompat babak.
- **Mesin Audio Tematik (Web Audio API)**: tombol `#om-sound` menyintesis efek suara dan *ambient drone* langsung di peramban tanpa berkas `.mp3`/`.wav` eksternal.
- **Toolkit AI Siap Pakai**: blok Master Prompt (salin cepat), unduhan `SKILL.md`, pencarian *real-time*, filter kategori (`Prompt`, `Skill`, `Agent`, `Video & Buku/Pidato`, `Arsip & Liputan`), dan modal detail.
- **Tanpa Build Step**: setiap edisi tokoh berupa satu berkas `.html` mandiri yang langsung siap dijalankan di peramban maupun GitHub Pages.

## Struktur Repositori

```text
tokoh-universal/
├── README.md
├── LICENSE
├── .gitignore
├── index.html                        # Portal utama katalog Tokoh Universal (3 edisi)
├── gita_wirjawan_universal.html      # Mode Tokoh Hidup: Gita Wirjawan (audio piano & 6 ilustrasi)
├── ferry_irwandi_universal.html      # Mode Tokoh Hidup: Ferry Irwandi (audio Stoik/Madilog & 6 ilustrasi)
├── bj_habibie_memorial.html          # Mode In Memoriam: B.J. Habibie 1936–2019 (audio tribut & 4 ilustrasi)
├── assets/
│   ├── css/theme.css                 # Gaya dasar terpadu untuk kustomisasi
│   └── images/                       # Aset ilustrasi terorganisasi per tokoh
│       ├── gita-01-studio.jpg ... gita-06-mic-piano.jpg
│       ├── ferry-01-studio.jpg ... ferry-06-editorial-portrait.jpg
│       └── habibie-01-portrait.jpg ... habibie-04-memorial-desk.jpg
└── data/
    ├── schema.json                   # Skema JSON standar untuk objek FIGURE_CONFIG
    └── template-tokoh.json           # Template kosong untuk membuat edisi tokoh baru
```

## Cara Menjalankan Secara Lokal
```bash
git clone https://github.com/CatalogId/tokoh-universal.git
cd tokoh-universal
```
Buka `index.html`, `gita_wirjawan_universal.html`, `ferry_irwandi_universal.html`, atau `bj_habibie_memorial.html` langsung di peramban Anda. Klik ikon **Audio** di pojok kanan bawah film untuk mengaktifkan efek suara tematik.

## Cara Menambahkan Edisi Tokoh Baru
1. Duplikasi `gita_wirjawan_universal.html` (untuk mode **Tokoh Hidup**) atau `bj_habibie_memorial.html` (untuk mode **In Memoriam**).
2. Ubah objek `FIGURE_CONFIG` (`name`, `slug`, `narrativeMode`, `statusBadge`, `domain`, `metric`, `scenes`, `acts`, `shots`).
3. Perbarui `MASTER_PROMPT`, `SKILL_MD`, serta daftar kartu `ITEMS` dengan tautan sumber primer yang terverifikasi.
4. Tambahkan kartu tautan baru di `index.html`.

## Catatan Etika & Atribusi
Seluruh *prompt*, *skill*, dan *agent* di repositori ini disusun sebagai alat bantu berpikir berdasarkan karya dan pernyataan publik—bukan suara resmi tokoh secara pribadi. Setiap fakta biografi dan tautan arsip merujuk pada sumber publik yang dapat diverifikasi.
