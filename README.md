# Vunai Extension

Vunai adalah ekstensi browser cerdas yang memungkinkan Anda melakukan percakapan interaktif dengan AI langsung dari popup browser Anda. Didesain dengan antarmuka premium dan fitur pemahaman konteks halaman web yang canggih.

Ekstensi ini dibangun menggunakan **Puter.ai** sebagai backend AI.

## 🚀 Fitur Utama

- **AI Chat dengan Memori**: AI mengingat seluruh riwayat percakapan Anda dalam satu sesi, memungkinkan diskusi yang mengalir dan nyambung (follow-up questions).
- **Persistent Chat History**: Riwayat chat tersimpan secara otomatis di browser. Anda bisa menutup dan membuka kembali ekstensi tanpa kehilangan percakapan sebelumnya.
- **Toggle Context (Copy Page)**:
  - **Aktifkan**: Klik untuk memberikan AI teks dari halaman web yang sedang Anda buka.
  - **Batalkan**: Klik ulang saat aktif untuk menghapus konteks halaman dari memori AI.
  - Berguna untuk merangkum artikel, menganalisis video YouTube, atau bertanya tentang isi halaman web.
- **Clear History**: Tombol tempat sampah untuk menghapus seluruh riwayat percakapan dan mereset konteks.
- **Desain Premium**: Antarmuka modern dengan dukungan Dark Mode otomatis, logo SVG yang tajam, dan elemen visual yang responsif.
- **Tanpa API Key**: Integrasi langsung dengan Puter.ai tanpa perlu konfigurasi teknis yang rumit.

## 📁 Struktur File

- `manifest.json`: Konfigurasi Manifest V3 dan ikon ekstensi.
- `popup.html`: Struktur antarmuka pengguna chat.
- `logo.svg`: Logo vektor Vunai yang modern dan scalable.
- `js/popup.js`: Logika utama (History, Chat Context, Toggle logic).
- `js/puter.js`: Library Client Puter.ai.
- `css/styles.css`: Desain sistem dan styling UI.

## 🛠️ Cara Instalasi (Load Unpacked)

1. **Unduh** repositori ini ke komputer Anda.
2. Buka browser Chromium (Chrome, Edge, Brave, dll).
3. Masuk ke `chrome://extensions`.
4. Aktifkan **Developer mode** di pojok kanan atas.
5. Klik **Load unpacked** dan pilih folder `vunai-extension`.

## 💡 Cara Penggunaan

1. Buka halaman web yang ingin Anda bahas.
2. Klik ikon **Vunai** di toolbar browser.
3. (Opsional) Klik **Copy Page** jika ingin AI memahami isi halaman tersebut. Tombol akan berubah menjadi **Context Active**.
4. Ketik pertanyaan Anda (misal: "Apa poin utama artikel ini?").
5. AI akan menjawab berdasarkan riwayat chat dan konteks halaman yang diberikan.
6. Klik ulang **Context Active** kapan saja jika ingin AI berhenti menggunakan data halaman tersebut.

## 💻 Teknologi

- **Core**: HTML5, CSS3, Vanilla JavaScript.
- **Manifest**: Extension Manifest V3.
- **AI Backend**: [Puter.ai](https://puter.com).

## 👥 Kredit

Dibuat dengan ❤️ oleh **Devin** ([@VinzxyO](https://github.com/VinzxyO/)).

## 📄 Lisensi
Proyek eksperimental untuk tujuan pembelajaran.
