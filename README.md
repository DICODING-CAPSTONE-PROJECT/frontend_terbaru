# Kalerose Floral Boutique — Frontend

Antarmuka web (Frontend) untuk **Kalerose Floral Boutique**, mencakup halaman publik (*Storefront*) bagi pelanggan serta panel operasional bagi **Admin** untuk mengelola katalog produk, jadwal workshop/event, data peserta, dan laporan penjualan.

---

## Fitur Utama

### 1. Public Storefront (User)
* **Product Catalog:** Daftar buket dan rangkaian bunga berdasarkan kategori serta momen (*occasion*).
* **Custom Order:** Formulir pemesanan rangkaian bunga kustom.
* **Event & Workshop:** Informasi kelas merangkai bunga harian maupun bulanan beserta modal pendaftaran peserta.
* **Floral Assistant Chatbot & Welcome Quiz:** Asisten interaktif untuk membantu pelanggan menemukan rekomendasi buket yang sesuai.

### 2. Admin Panel (`/admin`)
* **Authentication (`/admin/login`, `/admin/register`):** Halaman masuk dan pendaftaran akun admin.
* **Dashboard Overview (`/admin/dashboard`):** Ringkasan metrik utama (event aktif, total pendaftar, pendapatan bulanan, stok habis) dan daftar pendaftar terbaru.
* **Event Management (`/admin/events`):** Tambah, ubah, dan hapus jadwal workshop/event lengkap dengan *date picker*, kuota peserta, dan unggah banner.
* **Event Participants (`/admin/participants`):** Filter peserta berdasarkan event, ubah status pembayaran (`Paid` / `Pending`), kontak langsung via WhatsApp, serta ekspor data ke **CSV**.
* **Product Catalog (`/admin/products`):** Kelola daftar produk, harga, dan tombol *toggle* ketersediaan stok harian (`Available` / `Sold Out Today`).
* **Sales Report (`/admin/reports`):** Rekap pendapatan, pencatatan transaksi manual (*Record Manual Sale*), serta ekspor laporan ke **PDF** dan **Excel (`.xls`)**.

---

## Struktur Folder

```text
src/
├── assets/                 # Logo dan aset visual Kalerose
├── components/
│   ├── admin/              # Komponen UI & ikon khusus panel Admin
│   └── public/             # Komponen halaman publik (Navbar, Katalog, Event, Chatbot, Quiz)
├── data/                   # Data statis / mock data sementara
├── layouts/
│   ├── AdminLayout.tsx     # Layout responsif dengan sidebar navigasi Admin
│   └── PublicLayout.tsx    # Layout halaman utama pelanggan
├── pages/
│   ├── admin/              # Halaman operasional Admin (Dashboard, Events, Participants, Products, Reports)
│   └── public/             # Halaman utama Storefront (HomePage)
├── styles/
│   └── admin.css           # Stylesheet khusus panel Admin (Desktop, Tablet, & Mobile)
└── App.tsx                 # Pengaturan routing antara Public Storefront & Admin Portal
