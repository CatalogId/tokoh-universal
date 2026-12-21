Tokoh Universal (tokoh.md)

Template halaman web interaktif satu berkas (HTML/CSS/JS mandiri) bergaya editorial hft.md untuk mendokumentasikan gagasan, perjalanan hidup, Master Prompt, SKILL.md, agent AI, dan arsip terverifikasi dari tokoh-tokoh lintas bidang dan era—tidak terpaku pada tokoh lawas maupun bidang keuangan.

Fitur Utama

Dual-Mode Narasi (FIGURE_CONFIG.narrativeMode)

"living" (Tokoh Hidup): Alur scroll film 8 babak mengikuti pola wawancara siniar Endgame — "Jelaskan masa kecil Anda sampai ke posisi terbaru."

"memorial" (Tokoh Wafat): Alur In memoriam 8 babak mengikuti model halaman contoh hft.md.

Scroll Film Interaktif (8 Babak / 12 Shot)

Dilengkapi ilustrasi latar transisi cross-fade dan efek zoom halus, progress bar, kotak metrik utama, dan menu lompat babak.

Mesin Audio Tematik (Web Audio API)

Tombol audio (#om-sound) menghasilkan efek suara tematik dan ambient drone lembut langsung di peramban tanpa memerlukan berkas .mp3/.wav eksternal.

Toolkit AI Siap Pakai

Blok Master Prompt (salin cepat), unduhan SKILL.md, pencarian real-time, filter kategori (Prompt, Skill, Agent, Video & Buku, Arsip & Liputan), dan modal detail untuk setiap kartu.

Tanpa Build Step: Cukup satu berkas .html per tokoh; langsung jalan di peramban dan mudah di-hosting di GitHub Pages.

Struktur Repositori yang Direkomendasikan

tokoh-universal/
├── README.md
├── index.html                        # Halaman utama / katalog edisi tokoh
├── gita_wirjawan_universal.html      # Edisi Gita Wirjawan (Endgame, Pendidikan & Geopolitik)
└── ferry_irwandi_universal.html      # Edisi Ferry Irwandi (Stoikisme, Madilog & Malaka Project)


Catatan: Jika Anda mengunduh berkas .html dari pratinjau, seluruh ilustrasi sudah tertanam (embedded sebagai base64), sehingga tidak perlu mengunggah folder gambar terpisah agar tampil utuh.

Cara Menjalankan Secara Lokal

Unduh atau clone repositori:

git clone https://github.com/CatalogId/tokoh-universal.git
cd tokoh-universal


Buka langsung berkas gita_wirjawan_universal.html atau ferry_irwandi_universal.html di peramban (Chrome, Edge, Safari, Firefox).

Klik tombol Audio di pojok kanan bawah jika ingin mengaktifkan suara efek dan ambient pad, lalu gulir perlahan melewati ke-8 babak film.

Cara Mengunggah Proyek ke GitHub (CatalogId/tokoh-universal)

Jika repositori di GitHub masih kosong:

# 1. Masuk ke folder tempat Anda menyimpan berkas HTML & README.md
cd path/ke/folder-tokoh-universal

# 2. Inisialisasi Git
git init
git branch -M main

# 3. Tambahkan semua berkas dan buat commit pertama
git add .
git commit -m "feat: inisialisasi template tokoh universal dan edisi perdana"

# 4. Hubungkan ke repositori GitHub Anda dan unggah
git remote add origin https://github.com/CatalogId/tokoh-universal.git
git push -u origin main


Jika repositori sudah memiliki isi (misalnya commit awal di GitHub):

git clone https://github.com/CatalogId/tokoh-universal.git
cd tokoh-universal
# Salin berkas HTML dan README.md ke dalam folder ini, lalu jalankan:
git add .
git commit -m "docs: tambah README.md dan berkas halaman tokoh universal"
git push origin main


Cara Mengaktifkan GitHub Pages (Opsional)

Buka repositori CatalogId/tokoh-universal di GitHub.

Masuk ke Settings → Pages.

Pada bagian Build and deployment, pilih Source: Deploy from a branch.

Pilih branch main dan folder / (root), lalu klik Save.

Tunggu beberapa saat hingga tautan https://catalogid.github.io/tokoh-universal/ aktif (tambahkan nama file, misalnya gita_wirjawan_universal.html, atau salin salah satu file sebagai index.html agar langsung terbuka di alamat utama).

Cara Membuat Edisi Tokoh Baru

Duplikasi salah satu berkas HTML (misalnya gita_wirjawan_universal.html) menjadi nama_tokoh_universal.html.

Ubah objek konfigurasi FIGURE_CONFIG di dalam tag <script>:

name, slug, domain, dan statusBadge.

narrativeMode: pilih "living" (masa kecil → posisi terbaru) atau "memorial" (In memoriam).

scenes: URL gambar atau data URI ilustrasi per babak.

acts & shots: judul 8 babak, takarir 12 shot, dan nama efek suara (sfx).

Perbarui variabel MASTER_PROMPT, SKILL_MD, serta daftar ITEMS dengan tautan sumber yang sudah terverifikasi.

Uji di peramban (tema terang/gelap, filter kategori, tombol salin, tombol unduh SKILL.md, dan tombol audio).

Catatan Etika & Atribusi

Seluruh prompt, skill, dan agent disusun sebagai alat bantu berpikir berdasarkan karya dan pernyataan publik masing-masing tokoh—bukan pernyataan resmi atau suara pribadi tokoh yang bersangkutan.

Pastikan setiap fakta biografis, angka, dan tautan arsip selalu merujuk pada sumber primer yang dapat diverifikasi.
