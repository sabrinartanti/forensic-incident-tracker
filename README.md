Forensic Incident Tracker (FIT) adalah Command Center berbasis web yang dirancang khusus untuk tim Blue Team dan analis forensik siber. Aplikasi ini berfungsi sebagai pusat kendali untuk mencatat, memantau, dan menganalisis insiden keamanan secara real-time. FIT mengubah alur kerja forensik yang tadinya manual dan berantakan menjadi sistem yang terpusat, terstruktur, dan didukung oleh kecerdasan buatan (AI) untuk mempercepat pengambilan keputusan.

**Fitur Utama & Fungsinya**
Berikut adalah penjelasan fungsi fitur-fitur yang menjadi inti dari aplikasi ini:

1. Incident Workspace (Pusat Kendali Laporan)

Fungsi: Sebagai hub utama tempat semua laporan insiden dikelola.

Mengapa Krusial: Analis dapat melihat daftar insiden, status penanganan (Investigating, Resolved), dan tingkat keparahan (Severity) dalam satu tampilan. Fitur ini mempermudah kolaborasi tim agar tidak ada insiden yang terlewatkan dan memastikan setiap laporan memiliki jejak audit yang jelas.

2. Smart OCR & AI Investigation Playbook (Fitur Unggulan)

Fungsi: Mengubah bukti gambar (screenshot log) menjadi data teks terstruktur dan memberikan panduan langkah penanganan.

Mengapa Krusial: Seringkali bukti forensik berupa gambar log sistem yang panjang. Dengan fitur ini, AI mengekstrak data otomatis, mengidentifikasi Indicator of Compromise (IoC), dan langsung menyarankan playbook (langkah-langkah standar) untuk menangani serangan tersebut, sehingga waktu respons insiden terpangkas secara signifikan.

3. Executive Situation Report (SitRep) Generator

Fungsi: Meringkas data insiden teknis menjadi laporan naratif untuk level eksekutif.

Mengapa Krusial: Bahasa teknis sering sulit dipahami oleh direksi. Fitur ini menerjemahkan data mentah menjadi narasi strategis yang profesional, objektif, dan berfokus pada dampak bisnis, sehingga komunikasi antara tim teknis dan manajemen menjadi lebih efektif.

4. Network Traffic Monitor (Radar Keamanan)

Fungsi: Memantau lalu lintas data jaringan secara real-time.

Mengapa Krusial: Ini adalah "CCTV Digital" jaringan. Aplikasi ini mendeteksi anomali paket data yang keluar-masuk, seperti lonjakan bandwidth yang tidak wajar atau koneksi ke IP yang mencurigakan. Ini memungkinkan tim keamanan melakukan pencegahan dini sebelum serangan berhasil membobol data sensitif perusahaan.

**Teknologi yang Digunakan**
Arsitektur aplikasi ini dibangun menggunakan teknologi modern yang difokuskan pada kecepatan, keamanan, dan pemrosesan data waktu nyata (real-time).

Frontend:

React.js (ES6+): Pustaka utama untuk membangun antarmuka pengguna yang interaktif dan modular.

Vite: Sebagai bundler dan build tool yang memberikan performa pengembangan yang sangat cepat.

TailwindCSS: Framework CSS utility-first untuk menyusun desain antarmuka bergaya komando keamanan (Blue Team dashboard) secara konsisten dan responsif.

Recharts & D3.js: Digunakan untuk merender visualisasi data metrik keamanan dan memonitor lalu lintas jaringan (Network Traffic) secara dinamis.

Motion: Digunakan untuk memberikan transisi dan animasi antarmuka yang halus.

Backend & Database:

Supabase: Berperan sebagai platform Backend-as-a-Service (BaaS) utama yang mengelola logika database dan aturan keamanan (Row Level Security).

PostgreSQL: Sistem manajemen basis data relasional bawaan dari Supabase yang digunakan untuk menyimpan data entri Laporan Forensik (Forensic Reports) dan Catatan Audit (Audit Logs) secara terstruktur.

Otentikasi:

Supabase Auth (Google OAuth): Menangani proses otentikasi identitas operator keamanan melalui Single Sign-On (SSO) Google secara aman.

Integrasi AI:

Google Generative AI (Gemini API): Sebagai inti dari kecerdasan buatan aplikasi, secara spesifik menggunakan model gemini-1.5-flash untuk tugas-tugas analisis teks, Optical Character Recognition (OCR), dan generasi laporan.

**Penjelasan Dukungan AI**
Dukungan AI pada Forensic Incident Tracker (FIT) secara spesifik memanfaatkan model gemini-1.5-flash dari Google. Model ini dipilih karena kemampuannya yang sangat cepat dalam memproses instruksi kompleks yang melibatkan kombinasi analisis teks dan visi komputer (multimodal), sehingga sangat ideal untuk kebutuhan respons insiden siber yang berpacu dengan waktu.

Berikut adalah implementasinya pada setiap fitur utama:

1. Smart OCR & Tagging (Analisis Bukti Log Visual)

Cara Kerja: Sistem menerima unggahan file gambar berupa tangkapan layar (screenshot) log sistem atau jaringan. Gambar tersebut dikonversi menjadi format Base64 dan dikirimkan ke model Gemini beserta prompt khusus. Model diinstruksikan untuk bertindak sebagai Analis Forensik, mengekstrak teks (OCR), dan mencari Indicator of Compromise (IoC) seperti IP mencurigakan atau hash file.

Dampak: Mempercepat proses triase insiden secara drastis. Operator keamanan tidak perlu menyalin log secara manual. Mereka langsung mendapatkan ekstraksi data, penentuan kategori serangan, tingkat keparahan (severity), serta rekomendasi mitigasi taktis dalam hitungan detik.

2. Executive Situation Report (SitRep) Generator

Cara Kerja: Sistem mengumpulkan sekumpulan data laporan insiden mentah dari database (mencakup Case ID, tingkat keparahan, alat yang digunakan, dan deskripsi) lalu merangkainya menjadi satu blok teks. Data ini dikirim ke Gemini dengan instruksi untuk bertindak sebagai Chief Information Security Officer (CISO) dan menulis laporan eksekutif dua paragraf.

Dampak: Menjembatani kesenjangan komunikasi teknis. Fitur ini secara otomatis menerjemahkan puluhan metrik forensik mentah menjadi narasi objektif, profesional, dan mendesak yang berfokus pada dampak stabilitas bisnis, sehingga siap dibaca oleh jajaran direksi (Board of Directors) tanpa membebani analis dengan tugas administratif.

3. AI Investigation Playbook

Cara Kerja: AI mengamati konteks ancaman dari suatu insiden yang sedang aktif di ruang kerja (workspace) dan secara terpadu mensimulasikan langkah-langkah investigasi standar (playbook) yang harus diambil oleh tim Blue Team.

Dampak: Memberikan standarisasi dan panduan langkah demi langkah dalam merespons ancaman, serta mencatat secara otomatis tindakan penyelesaian (resolution) ke dalam Audit Logs, memastikan bahwa setiap penanganan kasus memenuhi standar kepatuhan (compliance).

5. Audit Ledger & Compliance

Fungsi: Mencatat setiap tindakan yang dilakukan oleh operator ke dalam log permanen.

Mengapa Krusial: Dalam dunia forensik, chain of custody (rantai bukti) sangat penting. Setiap perubahan status laporan, penghapusan, atau penambahan data tercatat secara otomatis siapa pelakunya dan kapan dilakukan. Ini memastikan bahwa aplikasi memenuhi standar kepatuhan keamanan (security compliance).
