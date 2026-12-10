# SI-Permintaan Mobile (React Native + Expo + NativeWind)

Aplikasi seluler untuk memantau ringkasan dashboard, daftar permintaan, detail beserta riwayat status, pratinjau lampiran, unduh PDF resmi (Tanda Terima & Berita Acara), diskusi komentar, serta notifikasi in-app.

## Tech Stack

- Expo (SDK 58) & Expo Router
- React Native + TypeScript
- NativeWind v4 (Tailwind CSS)
- Axios + TanStack Query + Zustand
- `expo-secure-store`, `@react-native-async-storage/async-storage`, `expo-file-system`, `expo-sharing`

## Fitur Utama

- **Pengaturan URL Backend di Halaman Login**: Alamat server Laravel dapat diubah langsung di halaman login (tersedia preset Android Emulator `10.0.2.2:8000`, Localhost `127.0.0.1:8000`, atau IP LAN custom) lengkap dengan tombol **Tes Koneksi** dan tersimpan permanen.
- **Autentikasi Sanctum Bearer Token**: Login pakai `username` & `password`, simpan token aman di `SecureStore`, auto-logout saat sesi 401.
- **Beranda (Dashboard Ringkasan)**: Total permintaan, kartu per status, rekap prioritas & OPD (khusus Admin), dan 5 permintaan terbaru dengan pull-to-refresh.
- **Daftar Permintaan**: Pencarian nomor/judul, filter status, label warna status, pagination, pull-to-refresh, loading/empty/error state.
- **Detail Permintaan**: Rincian lengkap, unduh/pratinjau PDF Tanda Terima & Berita Acara (aktif saat `selesai`), pratinjau langsung lampiran gambar/PDF, lini masa riwayat status (audit trail), dan kolom komentar.
- **Notifikasi In-App**: Badge jumlah belum dibaca di tab bar, filter Semua / Belum Dibaca, tandai dibaca otomatis saat diketuk & langsung buka detail permintaan.

## Menjalankan Lokal

```bash
npm install --legacy-peer-deps
npx expo start
```

Pastikan backend Laravel berjalan dan bisa diakses dari emulator/HP (contoh untuk HP fisik di Wi-Fi yang sama):

```bash
cd ../../backend
php artisan serve --host=0.0.0.0 --port=8000
```

Lalu atur URL Backend di halaman Login aplikasi mobile ke `http://<IP-LAPTOP-ANDA>:8000`.
