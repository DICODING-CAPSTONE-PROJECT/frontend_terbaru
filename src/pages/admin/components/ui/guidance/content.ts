export const pageGuides = {
  overview: ["Ringkasan Bisnis", "Mulai dari gambaran usaha Kalerose.", "Indikator utama, tren bulanan, dan ringkasan produk serta kelompok pesanan.", "Lihat kartu utama, lalu pilih tugas cepat untuk membuka rincian.", "Angka berasal dari catatan historis. Pembayaran belum diverifikasi.", "Buka Analisis Penjualan untuk membandingkan bulan."],
  sales: ["Analisis Penjualan", "Bandingkan penjualan yang tercatat dari bulan ke bulan.", "Tren nilai pesanan, jumlah transaksi, rata-rata, dan rincian bulanan.", "Baca grafik dari kiri ke kanan dan cek angka tepatnya pada tabel.", "Mencakup tanggal asli dan perkiraan. Transaksi tanpa tanggal tidak masuk grafik bulanan.", "Periksa kelengkapan bulan sebelum membandingkan kinerja."],
  products: ["Analisis Produk", "Lihat produk dan kategori yang menonjol dalam catatan.", "Kontribusi nilai produk, jumlah kemunculan, dan peringkat.", "Pilih ukuran pada grafik atau saring daftar produk di bawahnya. Tiap kontrol hanya mengubah bagian tempatnya berada.", "Kemunculan dalam transaksi bisa berbeda dari jumlah unit terjual. Nama yang belum tercatat membatasi peringkat.", "Bandingkan nilai dan kemunculan sebelum menentukan produk yang perlu ditinjau."],
  segments: ["Kelompok Nilai Pesanan", "Bandingkan pesanan menurut rentang nilainya.", "Jumlah transaksi dan kontribusi tiap kelompok nilai.", "Baca batas rentang, lalu bandingkan jumlah transaksi dengan nilai produk.", "Kelompok menjelaskan transaksi. Identitas dan perilaku pelanggan tidak disimpulkan dari kelompok ini.", "Pertimbangkan penawaran untuk rentang pesanan yang sering muncul."],
  shipping: ["Analisis Ongkir", "Pahami biaya pengiriman yang tercatat.", "Sebaran, tren, dan catatan ongkir yang perlu diperiksa.", "Bandingkan biaya antarbulan atau kelompok pesanan dan cek rincian.", "Ongkir nol berarti nol pada catatan. Alasan biaya nol memerlukan konfirmasi.", "Periksa catatan biaya yang menonjol sebelum meninjau kebijakan pengiriman."],
  insights: ["Evaluasi & Saran Bisnis", "Tinjau temuan dan pilih tindakan yang relevan.", "Saran usaha, prioritas usulan, dan risiko dari analisis historis.", "Saring prioritas untuk daftar saran saja. Pilih Semua prioritas untuk melihat daftar lengkap.", "Tindakan dan penanggung jawab masih usulan. Perbandingan historis belum membuktikan sebab-akibat.", "Periksa halaman pendukung sebelum mengambil keputusan."],
  pos: ["Kasir", "Siapkan dan periksa pesanan sebelum menyimpan.", "Keranjang, varian, biaya kirim, diskon dan pembayaran.", "Isi rincian pesanan, pilih produk, periksa harga dan pembayaran, lalu konfirmasi. Buka faktur atau struk dari pesanan yang sudah disimpan.", "Pembayaran dan metode adalah dua pilihan berbeda. Alur simpan tersedia pada simulasi lokal yang diaktifkan.", "Periksa Riwayat Transaksi untuk mencetak ulang."],
  transactions: ["Riwayat Transaksi", "Cari pesanan toko yang telah disimpan.", "Nomor, tanggal, kanal, rincian produk, status dan struk.", "Cari nomor atau pilih rentang tanggal, kanal dan status. Gunakan Atur ulang filter jika hasil kosong.", "Konfirmasi pembayaran dan pembatalan pada simulasi tidak memindahkan uang. Pembatalan menahan riwayat.", "Buka struk untuk meninjau atau mencetak ulang."],
  catalog: ["Manajemen Produk", "Temukan informasi produk dan layanan Kalerose.", "Foto, ID, harga, Buket Uang, dan layanan tambahan dari katalog tervalidasi.", "Cari nama atau ID, pilih kategori atau status harga, lalu buka Lihat Detail. Gunakan Atur ulang filter untuk kembali ke semua hasil.", "Harga tetap mengikuti katalog. Harga menyesuaikan perlu konfirmasi. By Request memerlukan permintaan penawaran. Harga belum tersedia masih perlu diperiksa. Ketersediaan manual berbeda dari jumlah stok.", "Periksa detail harga dan ketentuan layanan sebelum memberi penawaran."],
  events: ["Kelola Acara", "Buat, jadwalkan, dan kelola workshop atau acara Kalerose.", "Ringkasan jumlah acara, jadwal, kuota terisi, harga, dan banner acara.", "Klik Create Event untuk menambah acara baru, gunakan pencarian atau filter kategori, atau klik ikon mata untuk melihat peserta.", "Menghapus acara juga akan menghapus data pendaftaran peserta yang terkait pada acara tersebut.", "Pastikan judul, jadwal, harga, dan foto banner sudah sesuai sebelum menyimpan."],
  participants: ["Peserta Acara", "Pantau pendaftaran, jumlah tiket, dan konfirmasi pembayaran peserta.", "Acara terkait, kontak WhatsApp, tanggal pendaftaran, jumlah tiket, dan status pembayaran.", "Pilih acara atau cari nama/kontak peserta, ubah status pembayaran bila sudah lunas, atau ekspor CSV.", "Status Paid, Pending, dan Failed tersinkronisasi langsung dengan database acara.", "Periksa status pembayaran dan konfirmasi peserta melalui WhatsApp sebelum acara dimulai."],
  reports: ["Laporan Penjualan", "Unduh laporan historis atau untuk periode tertentu.", "Ringkasan jumlah transaksi, nilai pesanan, dan rincian bulanan.", "Pilih bulan atau tahun, periksa ringkasan, lalu pilih Excel untuk olah data atau PDF untuk baca dan cetak.", "Laporan periode mencakup tanggal asli dan perkiraan. Hanya laporan historis yang menyertakan transaksi tanpa tanggal.", "Periksa periode, hasil unduhan, dan cakupan sebelum membagikan laporan internal."],
  quality: ["Kualitas Data", "Periksa kelengkapan catatan sebelum memakai angka.", "Tanggal asli, perkiraan, belum tercatat, dan data produk yang belum lengkap.", "Bandingkan jumlah di setiap kelompok tanggal dan baca batasan indikator.", "Tanggal perkiraan ditentukan dari petunjuk catatan. Tanggal yang belum tercatat tidak masuk analisis bulanan.", "Prioritaskan pelengkapan catatan yang memengaruhi keputusan Anda."],
} as const;
export type GuidePage = keyof typeof pageGuides;

export const glossary = {
  "Total Nilai Pesanan": ["Nilai produk ditambah ongkir dari transaksi dalam cakupan yang ditampilkan.", "Pakai untuk menilai besarnya pesanan yang tercatat. Pembayaran belum diverifikasi."],
  "Rata-rata Nilai Pesanan": ["Total nilai pesanan tercatat dibagi jumlah transaksi dalam cakupan yang sama.", "Membantu membandingkan ukuran pesanan. Pesanan sangat besar dapat menaikkan rata-rata dan pembayaran belum diverifikasi."],
  "Jumlah Transaksi": ["Jumlah baris transaksi yang memenuhi cakupan laporan.", "Pakai untuk memahami volume pesanan. Angka ini tidak menghitung pelanggan unik."],
  "Total Nilai Produk": ["Jumlah nilai produk tercatat, sebelum ongkir.", "Pakai untuk membandingkan kontribusi produk. Status pembayaran belum diverifikasi."],
  "Total Ongkir": ["Biaya pengiriman yang tertulis di catatan pesanan.", "Angka nol memerlukan konfirmasi sebelum disimpulkan sebagai gratis ongkir."],
  "Nilai Tengah Pesanan": ["Nilai di tengah setelah pesanan diurutkan menurut nilai. Untuk jumlah genap, gunakan rata-rata dua nilai tengah.", "Membantu melihat ukuran pesanan yang lazim dengan pengaruh lebih kecil dari pesanan ekstrem."],
  "Tanggal Berdasarkan Perkiraan": ["Tanggal ditentukan dari petunjuk dalam catatan sumber.", "Dapat masuk perbandingan bulanan dengan keterbatasan ketepatan tanggal."],
  "Data yang Belum Tercatat": ["Informasi seperti tanggal atau nama produk yang kosong di sumber.", "Periksa dampaknya pada cakupan. Tanggal kosong dikeluarkan dari perbandingan periode."],
} as const;

// Keys from the validated BI dictionary. The text above is its plain-language companion.
export const metricByKpiId: Record<string, keyof typeof glossary> = {
  recorded_order_amount: "Total Nilai Pesanan",
  recorded_product_amount: "Total Nilai Produk",
  recorded_shipping_amount: "Total Ongkir",
  total_transactions: "Jumlah Transaksi",
  average_order_value: "Rata-rata Nilai Pesanan",
  median_order_value: "Nilai Tengah Pesanan",
};

export const quickActions: [string, GuidePage][] = [
  ["Buat pesanan baru", "pos"], ["Lihat transaksi", "transactions"],
  ["Lihat perkembangan penjualan", "sales"], ["Lihat produk yang paling diminati", "products"],
  ["Periksa rata-rata nilai pesanan", "sales"], ["Cari informasi produk", "catalog"],
  ["Lihat pengelolaan acara", "events"], ["Periksa peserta acara", "participants"],
  ["Unduh laporan penjualan", "reports"],
];

export const faq = [
  ["Mengapa nilai penjualan tidak berubah?", "Analisis membaca catatan historis yang sudah disiapkan. Perbarui Data memuat ulang sumber yang sama sampai catatan baru diterbitkan."],
  ["Mengapa beberapa transaksi tidak memiliki tanggal?", "Tanggal belum tercatat atau tidak bisa ditentukan dari sumber. Transaksi tersebut tetap masuk laporan historis."],
  ["Apakah nilai pesanan sama dengan pendapatan yang sudah dibayar?", "Status pembayaran historis belum diverifikasi. Nilai pesanan adalah nilai produk ditambah ongkir yang tercatat."],
  ["Mengapa harga beberapa produk belum tersedia?", "Harga belum tercatat atau perlu konfirmasi. Buka detail produk untuk melihat statusnya."],
  ["Bagaimana cara mengunduh laporan bulanan?", "Buka Laporan Penjualan, pilih Bulanan, tahun dan bulan, lalu pilih Unduh PDF atau Unduh Excel."],
  ["Bagaimana cara melihat produk yang paling diminati?", "Buka Analisis Produk dan bandingkan kemunculan dan nilai produk. Kemunculan dapat berbeda dari jumlah unit terjual."],
  ["Bagaimana cara mengulang panduan awal?", "Buka Bantuan & Panduan, lalu pilih Ulangi panduan awal."],
  ["Apa yang harus dilakukan jika data gagal dimuat?", "Pilih Coba lagi atau Perbarui Data. Jika diminta masuk kembali, gunakan akun admin. Hubungi pengelola sistem jika masalah berlanjut."],
] as const;

export const charts = {
  monthlyValue: ["Nilai pesanan yang tercatat setiap bulan.", "Baca bulan di bawah dan nilai rupiah di sisi kiri.", "Bandingkan naik turun lalu periksa jumlah transaksi.", "Tanggal perkiraan ikut dihitung. Bulan tertinggi pada catatan belum tentu bulan terbaik dalam usaha."],
  monthlyOrders: ["Jumlah transaksi yang memiliki tanggal pada tiap bulan.", "Batang lebih tinggi berarti lebih banyak transaksi pada bulan tersebut.", "Bandingkan dengan grafik nilai pesanan untuk melihat apakah perubahan terjadi pada volume pesanan.", "Tanggal dapat berasal dari perkiraan. Transaksi tanpa tanggal tidak ditampilkan."],
  average: ["Perubahan rata-rata nilai pesanan per bulan.", "Baca bulan pada sumbu bawah dan ribuan rupiah pada sumbu kiri.", "Bandingkan besar pesanan dengan jumlah transaksinya.", "Rata-rata bisa dipengaruhi pesanan besar dan bulan dengan sedikit catatan."],
  productShipping: ["Total pesanan diuraikan menjadi nilai produk dan ongkir.", "Gunakan legenda untuk membedakan dua bagian tiap batang bulanan. Sumbu kiri memakai jutaan rupiah.", "Periksa bulan dengan porsi ongkir menonjol.", "Data bulanan hanya mencakup transaksi yang memiliki tanggal asli atau perkiraan."],
  monthlyChange: ["Persentase perubahan nilai pesanan antarbulan.", "Nilai di atas nol menunjukkan kenaikan tercatat. Nilai di bawah nol menunjukkan penurunan.", "Periksa angka awal dan akhir pada rincian bulanan.", "Perubahan tidak menjelaskan penyebabnya dan bergantung pada kelengkapan catatan."],
  productShare: ["Bagian nilai produk historis menurut jenis yang tercatat.", "Bandingkan ukuran dan persentase setiap jenis menurut legenda.", "Tinjau jenis dengan kontribusi terbesar sambil memeriksa jumlah transaksi.", "Label transaksi belum tentu sama dengan ID produk di katalog."],
  productRank: ["Peringkat jenis produk mengikuti ukuran yang dipilih.", "Baca nama produk di sisi kiri dan nilai atau jumlah transaksi di sumbu bawah.", "Pilih Nilai Produk untuk melihat kontribusi rupiah atau Jumlah Transaksi untuk melihat kemunculan. Pilih Nilai Produk untuk kembali ke tampilan awal.", "Kemunculan pada catatan tidak mengukur jumlah unit terjual."],
  segmentVolume: ["Porsi transaksi untuk setiap rentang nilai produk.", "Bandingkan persentase atau ukuran bagian yang ditandai menurut kelompok.", "Perhatikan rentang pesanan yang sering tercatat.", "Kelompok dibentuk berdasarkan nilai produk sebelum ongkir."],
  segmentShare: ["Porsi nilai produk untuk setiap kelompok pesanan.", "Bandingkan bagian dan persentase dengan legenda kelompok.", "Bandingkan kontribusi nilai dengan jumlah transaksi pada tiap rentang.", "Kelompok menggambarkan transaksi historis."],
  segmentComparison: ["Perbandingan porsi transaksi dengan porsi nilai produk menurut kelompok.", "Baca kelompok pada sumbu bawah, persen pada sumbu kiri, dan seri pada legenda.", "Cari kelompok yang menyumbang nilai lebih besar daripada porsinya dalam jumlah pesanan.", "Rentang ini tidak mengukur karakteristik pelanggan."],
  segmentTypical: ["Perbandingan rata-rata dan nilai tengah pesanan tiap kelompok.", "Baca ribuan rupiah di sumbu kiri dan bandingkan kedua seri pada setiap kelompok.", "Selisih besar bisa menjadi alasan untuk memeriksa pesanan bernilai ekstrem.", "Rata-rata dan nilai tengah adalah ringkasan historis."],
  shippingDistribution: ["Porsi transaksi dengan ongkir nol dan di atas nol.", "Cocokkan setiap bagian lingkaran dengan kategori dan angka di bawah grafik.", "Tinjau seberapa banyak transaksi yang mencatat ongkir nol.", "Angka nol pada catatan memerlukan konfirmasi sebelum dianggap gratis."],
  shippingTotal: ["Total ongkir tercatat untuk tiap kelompok pesanan.", "Cari kelompok di sumbu bawah dan bandingkan total dalam jutaan rupiah di sumbu kiri.", "Bandingkan total dengan jumlah transaksi agar interpretasinya tepat.", "Total yang besar dapat berasal dari lebih banyak transaksi."],
  shippingTypical: ["Perbandingan rata-rata, nilai tengah, dan nilai tengah ongkir berbayar pada setiap kelompok.", "Ikuti legenda dan bandingkan ketiga ukuran dalam ribuan rupiah per kelompok.", "Periksa apakah hasil berubah ketika hanya melihat ongkir positif.", "Nilai ongkir nol pada catatan tidak menjelaskan alasan biaya nol."],
} as const;

export const insightContext: Record<string, { page: GuidePage; meaning: string }> = {
  Financial: { page: "overview", meaning: "Membantu membedakan uang dari penjualan bunga, ongkir, dan yang sudah benar-benar lunas." },
  Temporal: { page: "sales", meaning: "Membantu melihat bulan yang ramai dan sepi supaya persiapan stok dan tenaga lebih pas." },
  Product: { page: "products", meaning: "Membantu mengetahui rangkaian bunga mana yang paling disukai dan sering dipesan." },
  "Order segmentation": { page: "segments", meaning: "Membantu menentukan kisaran harga dan paket bundling yang paling pas untuk pelanggan." },
  "Value concentration": { page: "segments", meaning: "Membantu menjaga kualitas layanan terutama pada pesanan berukuran besar." },
  Shipping: { page: "shipping", meaning: "Membantu mengevaluasi ongkir yang biasa dibayar pelanggan dibandingkan biaya kurir." },
  "Shipping quality": { page: "shipping", meaning: "Membantu merapikan alasan ongkir Rp0 (ambil di toko atau promo) agar laporan tetap jelas." },
  "Data quality": { page: "quality", meaning: "Membantu menjaga kerapian catatan pesanan supaya rekap bulanan lebih akurat." },
  "Future analytics": { page: "quality", meaning: "Membantu menyiapkan pencatatan lebih lengkap agar ke depan toko mudah menghitung untung." },
};
