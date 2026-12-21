# tokoh.md — Kerangka Kode Tokoh Universal

Kerangka web statis (HTML + CSS + JS murni, tanpa *build step* atau dependensi npm) untuk mendokumentasikan **tokoh hidup maupun tokoh yang sudah wafat** lintas bidang (pendidikan, filsafat, seni, sains, teknologi, maupun kebijakan publik), terinspirasi dari struktur visual `hft.md`.

Cocok disimpan langsung ke repository baru Anda di `https://github.com/CatalogId` dan dipublikasikan gratis menggunakan **GitHub Pages**.

## Fitur Utama

- **Dual-Mode Narasi (`narrativeMode`)**:
  - `"living"` — untuk **Tokoh Hidup**, mengikuti alur wawancara khas siniar *Endgame*: *"Jelaskan masa kecil Anda sampai ke posisi terbaru."*
  - `"memorial"` — untuk **Tokoh yang Sudah Wafat**, mengikuti model *In memoriam* seperti halaman contoh `hft.md`.
- **Scroll Film 8 Babak**: Transisi *cross-fade*, *zoom* halus, *progress bar*, penghitung metrik utama, dan modal lompat babak.
- **Mesin Audio Web (`assets/js/audio-engine.js`)**: Sintesis audio langsung dengan Web Audio API (tanpa file `.mp3` eksternal) dengan 3 preset: `piano`, `stoic`, dan `calm`.
- **Toolkit AI Siap Pakai**: Blok Master Prompt (*Copy*), tombol unduh `SKILL.md`, bilah pencarian *real-time*, filter kategori (*chips*), dan modal detail kartu.
- **100% Berbasis JSON**: Untuk menambah tokoh baru, cukup duplikasi satu file JSON di `data/examples/` tanpa menyentuh kode HTML/CSS/JS.

## Struktur Folder

```text
tokoh-universal/
├── index.html                        # Engine utama (dukung ?tokoh=<path-json>)
├── assets/
│   ├── css/theme.css                 # Sistem desain terang/gelap & scroll film
│   ├── js/audio-engine.js            # Synthesizer Web Audio API (piano/stoic/calm)
│   ├── js/app.js                     # Renderer dinamis JSON -> UI
│   └── images/                       # Ilustrasi editorial (Gita & Ferry siap pakai)
├── data/
│   ├── schema.json                   # Skema validasi konfigurasi tokoh
│   ├── template-tokoh.json           # Template kosong untuk tokoh baru
│   └── examples/
│       ├── gita-wirjawan.json        # Contoh lengkap: Gita Wirjawan
│       └── ferry-irwandi.json        # Contoh lengkap: Ferry Irwandi
├── .github/workflows/deploy-pages.yml
├── .gitignore
├── LICENSE
└── README.md
```

## Cara Mengunggah ke GitHub (`CatalogId`)

1. Ekstrak arsip `tokoh-universal-github.zip`.
2. Buat repository baru (misalnya `tokoh-universal`) di `https://github.com/CatalogId`.
3. Jalankan perintah berikut dari dalam folder hasil ekstrak:

```bash
git init
git add .
git commit -m "Initial commit: kerangka tokoh.md universal"
git branch -M main
git remote add origin https://github.com/CatalogId/tokoh-universal.git
git push -u origin main
```

4. Aktifkan GitHub Pages di **Settings → Pages → Source: GitHub Actions**. Situs akan aktif otomatis di:
   `https://catalogid.github.io/tokoh-universal/`

## Cara Menjalankan di Lokal

Karena `fetch()` memuat file `.json`, jalankan lewat server lokal sederhana:

```bash
python3 -m http.server 8000
# Buka http://localhost:8000
# Atau buka langsung contoh tertentu:
# http://localhost:8000/?tokoh=data/examples/ferry-irwandi.json
```

## Menambah Tokoh Baru

1. Salin `data/template-tokoh.json` menjadi `data/examples/nama-tokoh.json`.
2. Isi `name`, `slug`, `narrativeMode` (`"living"` atau `"memorial"`), `audioPreset`, `scenes` (path gambar di `assets/images/`), `acts`, `shots`, `masterPrompt`, `skillMd`, `items`, dan `sources`.
3. Tambahkan `<option>` baru di `<select id="figure-switcher">` pada `index.html`.
