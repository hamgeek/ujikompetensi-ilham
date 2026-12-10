# Sistem Pengelolaan Permintaan Pengembangan Aplikasi Perangkat Daerah

Aplikasi terpusat berbasis **Web**, **REST API**, dan **Mobile (Android)** untuk mencatat, memverifikasi, menugaskan, dan memantau permintaan pengembangan aplikasi baru, penambahan fitur, serta perbaikan bug dari perangkat daerah (Dinas, Badan, Kecamatan) kepada Diskominfo.

---

## 1. Identitas & Teknologi Utama

- **Nama Peserta:** Muhammad Ilham
- **Backend & REST API:** Laravel `13.17` (PHP `^8.3`) + Laravel Sanctum + Laravel Fortify `^1.37`
- **Frontend Web:** Inertia.js `^3.0` + React `19.2` + TypeScript `^5.7` + Tailwind CSS `^4.0` (adaptasi template **TailAdmin Free React Tailwind Admin Dashboard**)
- **Aplikasi Mobile:** React Native `0.88.2` + Expo SDK `58` (`~58.1.2`) + Expo Router `~58.0.35` + NativeWind `^4.2.7` (Tailwind CSS `^3.4.19`)
- **Database:** MySQL / SQLite (UUID primary key, SoftDeletes, audit trail `riwayat_status` permanen)
- **Pernyataan Penggunaan AI:** [docs/pernyataan-ai.md](./docs/pernyataan-ai.md)

---

## 2. Gambaran Arsitektur Singkat

```text
+-------------------------------+          +----------------------------------+
|     Aplikasi Web (Browser)    |          |    Aplikasi Mobile (Android)     |
|  Inertia.js + React + TailAdmin|         |  React Native + Expo + NativeWind|
|  Axios + TanStack Query +     |          |  Axios + TanStack Query +        |
|  Zustand (Sesi Cookie + CSRF) |          |  Zustand (Sanctum Bearer Token)  |
+---------------+---------------+          +----------------+-----------------+
                |  HTTP/JSON (/api/*) &                     |  HTTP/JSON (/api/*)
                |  Web Routes (/login, PDF, lampiran)       |  Authorization: Bearer
                v                                           v
+-----------------------------------------------------------------------------+
|                        Backend Laravel 13 (/backend)                        |
|  - Fortify (Web Auth) & Sanctum (Stateful SPA CSRF + API Bearer Token)      |
|  - Middleware Role & Active + Policies Anti-IDOR                            |
|  - Services (PermintaanService, LampiranService, NotificationService)       |
|  - Spatie Query Builder (filter/sort) & DomPDF (Tanda Terima/Berita Acara)  |
+--------------------------------------+--------------------------------------+
                                       |
               +-----------------------+-----------------------+
               v                                               v
+-------------------------------+             +-------------------------------+
|     Database (MySQL/SQLite)   |             |     Private Local Storage     |
|  perangkat_daerah, users,     |             |  storage/app/private/lampiran |
|  permintaan, riwayat_status,  |             |  (PDF/JPG/PNG maks 2 MB)      |
|  lampiran, komentar_permintaan|             +-------------------------------+
|  notifications, sessions      |
+-------------------------------+
```

- **Web (`backend/resources/js/`)** dirender melalui Inertia.js (navigasi & autentikasi sesi Fortify), sementara pengambilan data list/detail/aksi memanggil endpoint REST API `/api/*` dengan Axios + Sanctum stateful cookie/CSRF serta TanStack Query.
- **Mobile (`mobile/`)** berkomunikasi langsung dengan REST API `/api/*` menggunakan Sanctum Bearer Token yang disimpan aman di `expo-secure-store`, dengan alamat server backend yang bisa dikonfigurasi langsung di halaman Login.
- **Database & ERD:** Skema tabel lengkap dapat dilihat pada [docs/erd.dbml](./docs/erd.dbml) dan [docs/erd.png](./docs/erd.png).

---

## 3. Kebutuhan Sistem & Langkah Instalasi

### Kebutuhan Sistem
- **PHP** >= 8.3 (ekstensi `pdo_mysql`/`pdo_sqlite`, `mbstring`, `xml`, `fileinfo`, `gd`)
- **Composer** >= 2.x
- **Node.js** >= 20.x & **npm** >= 10.x
- **Database:** MySQL 8.4 (disediakan via [backend/compose.yaml](./backend/compose.yaml) untuk Docker/Podman) atau MySQL/SQLite lokal
- **Mobile (opsional jika menjalankan dari source):** Expo Go atau Android Emulator / HP Android minimal **Android 7.0 (API 24)**

### Instalasi Backend & Web (`/backend`)

1. Masuk ke folder backend dan instal dependensi PHP serta JavaScript:
   ```bash
   cd backend
   composer install
   npm install
   ```

2. Salin konfigurasi environment dan buat application key:
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

3. Jalankan database **MySQL 8.4** menggunakan [backend/compose.yaml](./backend/compose.yaml) (Docker / Podman):
   ```bash
   # Jalankan container MySQL di background (membaca variabel DB_* dari backend/.env)
   docker compose up -d

   # Pastikan status container sudah healthy sebelum migrate
   docker compose ps
   ```
   Konfigurasi default di `backend/.env.example` sudah selaras dengan `backend/compose.yaml`:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=ukom_ilham
   DB_USERNAME=ukom_ilham
   DB_PASSWORD=secret
   DB_ROOT_PASSWORD=root_secret
   ```
   *(Alternatif tanpa Docker: gunakan MySQL lokal atau ubah `DB_CONNECTION=sqlite` dan buat file `database/database.sqlite`. Untuk menghentikan container MySQL jalankan `docker compose down`, atau `docker compose down -v` untuk menghapus volume datanya.)*

4. Jalankan **migration dan seeder** (membuat seluruh tabel, data OPD, 7 akun uji, serta contoh permintaan, riwayat, komentar, dan notifikasi):
   ```bash
   php artisan migrate:fresh --seed
   ```

5. Build aset frontend web (atau jalankan mode dev):
   ```bash
   npm run build
   ```

6. Jalankan server Laravel:
   ```bash
   # Untuk akses web lokal saja
   php artisan serve

   # Untuk akses web sekaligus HP Android fisik di Wi-Fi yang sama
   php artisan serve --host=0.0.0.0 --port=8000
   ```
   Aplikasi web dapat dibuka di `http://127.0.0.1:8000`.

7. *(Opsional)* Menjalankan automated test & pengecekan kode:
   ```bash
   php artisan test
   npm run lint
   npm run types:check
   ```

### Menjalankan Mobile dari Source (`/mobile`)

```bash
cd mobile
npm install --legacy-peer-deps
npx expo start
```

---

## 4. Cara Mengatur Alamat API di Aplikasi Mobile & Memasang APK

### Mengatur Alamat Server Backend (Langsung di Halaman Login)
1. Buka aplikasi **SI-Permintaan** di HP/emulator.
2. Pada halaman **Masuk (Login)**, ketuk panel **Alamat Server Backend** -> **Atur**.
3. Masukkan URL backend Laravel (tanpa akhiran `/api`), atau pilih preset cepat:
   - **HP Android fisik (Wi-Fi yang sama dengan laptop):** `http://<IP-LAPTOP-ANDA>:8000` (contoh: `http://192.168.1.15:8000`) — pastikan Laravel dijalankan dengan `php artisan serve --host=0.0.0.0 --port=8000` dan firewall mengizinkan port `8000`.
   - **Android Emulator:** `http://10.0.2.2:8000`
   - **Localhost / Web:** `http://127.0.0.1:8000`
4. Ketuk **Tes Koneksi** untuk memastikan server backend terjangkau, lalu ketuk **Simpan URL**.
5. Alamat server tersimpan permanen di perangkat (`AsyncStorage`) dan otomatis dipakai saat login maupun pemanggilan API berikutnya.

### Memasang File APK di Android
- **File APK siap pasang:** `release/si-permintaan-v1.0.0.apk` (Android 7.0 Nougat / **API Level 24** ke atas, arsitektur `arm64-v8a` & `armeabi-v7a`).
- **Cara 1 (Langsung di HP):**
  1. Salin file `release/si-permintaan-v1.0.0.apk` ke penyimpanan internal HP Android.
  2. Buka file APK lewat File Manager.
  3. Jika muncul peringatan izin, aktifkan **Izinkan pemasangan dari sumber tidak dikenal (*Install unknown apps*)**.
  4. Ketuk **Install / Pasang**, lalu buka aplikasi **SI-Permintaan**.
- **Cara 2 (Melalui kabel USB & ADB):**
  ```bash
  adb install -r release/si-permintaan-v1.0.0.apk
  ```

---

## 5. Daftar Akun Uji (Hasil Seeder)

Login di Web dan Mobile menggunakan **`username`** dan **`password`** (bukan email).

| Peran | Nama | Username | Password | Perangkat Daerah | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Admin Diskominfo** | Admin Diskominfo | `admin` | `Admin#2026` | DISKOMINFO | Aktif |
| **Developer** | Andi Pratama | `dev1` | `Dev#2026` | DISKOMINFO | Aktif |
| **Developer** | Dimas Nugroho | `dev2` | `Dev#2026` | DISKOMINFO | Aktif |
| **Operator OPD** | Budi Santoso | `operator.dinas` | `Operator#2026` | Dinas Kesehatan (`DINAS-A`) | Aktif |
| **Operator OPD** | Siti Aminah | `operator.kecamatan` | `Operator#2026` | Kecamatan Sejahtera (`KEC-B`) | Aktif |
| **Operator OPD** | Rina Wulandari | `operator.badan` | `Operator#2026` | Bappeda (`BADAN-C`) | Aktif |
| **Operator (Uji Tolak)** | Riko Saputra | `operator.nonaktif` | `Nonaktif#2026` | Dinas Kesehatan (`DINAS-A`) | **Nonaktif** |

---

## 6. Daftar Endpoint API & Contoh Pemakaian

Dokumentasi detail seluruh parameter filter, sorting, kode error, dan format payload tersedia di [docs/API.md](./docs/API.md), serta koleksi siap pakai di [docs/postman_collection.json](./docs/postman_collection.json) dan [docs/postman_environment.json](./docs/postman_environment.json).

### Ringkasan Endpoint Utama

| Kategori | Method & Endpoint | Akses |
| :--- | :--- | :--- |
| **Auth & CSRF** | `GET /sanctum/csrf-cookie` *(root)*, `POST /api/login`, `POST /api/logout`, `GET /api/me` | Publik / Login |
| **Dashboard** | `GET /api/dashboard/summary` | Login |
| **Permintaan** | `GET /api/permintaan`, `GET /api/permintaan/{id}`, `POST /api/permintaan`, `PUT /api/permintaan/{id}`, `DELETE /api/permintaan/{id}` | Login / Operator |
| **Alur Status & Riwayat** | `PATCH /api/permintaan/{id}/status`, `POST /api/permintaan/{id}/progres`, `GET /api/permintaan/{id}/riwayat` | Admin / Developer / Login |
| **PDF & Lampiran** | `GET /api/permintaan/{id}/tanda-terima`, `GET /api/permintaan/{id}/berita-acara`, `POST /api/permintaan/{id}/lampiran`, `GET /api/lampiran/{id}/download`, `DELETE /api/lampiran/{id}` | Login / Operator |
| **Komentar & Notifikasi** | `GET/POST /api/permintaan/{id}/komentar`, `GET /api/notifications`, `GET /api/notifications/unread-count`, `PATCH /api/notifications/{id}/read`, `PATCH /api/notifications/read-all` | Login |
| **Master Data** | `GET/POST /api/perangkat-daerah`, `GET/PUT/DELETE /api/perangkat-daerah/{id}`, `GET/POST /api/users`, `GET/PUT/DELETE /api/users/{id}` | Khusus Admin |

### Contoh Pemakaian (`curl`)

**1. Login API (`POST /api/login`):**
```bash
curl -X POST http://127.0.0.1:8000/api/login \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{"username":"operator.dinas","password":"Operator#2026","device_name":"cli"}'
```

**2. Ambil Daftar Permintaan dengan Filter & Sorting (`GET /api/permintaan`):**
```bash
curl "http://127.0.0.1:8000/api/permintaan?filter[status]=diajukan&sort=-updated_at&per_page=10" \
  -H "Accept: application/json" \
  -H "Authorization: Bearer <TOKEN>"
```

**3. Ubah Status Setujui & Tugaskan Developer (`PATCH /api/permintaan/{id}/status`):**
```bash
curl -X PATCH http://127.0.0.1:8000/api/permintaan/<UUID_PERMINTAAN>/status \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN_ADMIN>" \
  -d '{"status":"disetujui","prioritas":"tinggi","developer_id":"<UUID_DEV>","catatan":"Segera diproses."}'
```

---

## 7. Status Penyelesaian Fitur

### Fitur yang Sudah Selesai
- **Autentikasi & Otorisasi (Web, API, Mobile):** Login khusus `username` + validasi akun aktif, logout dengan pencabutan token & sesi, RBAC 3 peran (`admin`, `developer`, `operator`), serta proteksi anti-IDOR lintas OPD dan lintas developer.
- **Dashboard Ringkasan:** Rekap total & status sesuai peran; khusus Admin tersedia rekap per tingkat prioritas dan per perangkat daerah (Web & Mobile).
- **Siklus Hidup Permintaan Lengkap:** Pengajuan + auto-nomor (`REQ-YYYY-XXXX`), edit/hapus selama status `diajukan`, verifikasi/tolak dengan alasan wajib, penetapan prioritas & penugasan developer, mulai pengerjaan, catatan progres berkala, hingga selesai dengan catatan penyelesaian.
- **Riwayat Status Permanen (*Audit Trail*):** Tercatat otomatis untuk setiap perubahan status/progres dengan waktu WIB dan tidak dapat diubah/dihapus.
- **Lampiran Private & Dokumen PDF Resmi:** Upload PDF/JPG/PNG maks 2 MB ke private storage, pratinjau langsung (*inline preview*) & unduh aman, serta cetak PDF **Tanda Terima Pengajuan** dan **Berita Acara Penyelesaian** (khusus status `selesai`).
- **Diskusi Komentar & Notifikasi In-App:** Kolom komentar terpisah dari audit trail serta notifikasi otomatis dengan badge jumlah belum dibaca, tandai satu dibaca, dan tandai semua dibaca.
- **Pengelolaan Data Master (Admin):** CRUD Perangkat Daerah & CRUD Users dengan proteksi konflik relasi (`409`) dan pencegahan Admin menghapus/menonaktifkan akunnya sendiri.
- **Aplikasi Mobile (Android / Expo):** Login + pengaturan & tes koneksi URL backend, Beranda ringkas, Daftar Permintaan (cari, filter status, pagination, pull-to-refresh, loading/empty/error state), Detail Permintaan (PDF, pratinjau lampiran, riwayat status, komentar), Notifikasi (badge unread & navigasi langsung), serta Profil & Logout.
- **Pengujian Otomatis:** 35 feature test Pest lulus (159 assertions) untuk backend & web, ditambah verifikasi `eslint`, `tsc --noEmit`, Vite build, dan bundling Android Expo.

### Fitur yang Belum Selesai / Di Luar Cakupan & Alasannya
- **Form pengajuan & perubahan status langsung di aplikasi Mobile:** Tidak dibuat karena sesuai batasan PRD, fokus utama aplikasi mobile adalah pemantauan (daftar, detail, riwayat, dokumen PDF, pratinjau lampiran, diskusi, dan notifikasi), sementara alur input/master data penuh dilakukan melalui aplikasi web.
- **Push Notification OS (Firebase/FCM):** Belum diimplementasikan karena kebutuhan sistem saat ini adalah *in-app notification* dengan badge belum dibaca yang bekerja mandiri tanpa ketergantungan kredensial layanan push pihak ketiga.
- **Akses Kamera & Pelacakan Lokasi (GPS):** Tidak diimplementasikan karena secara eksplisit ditetapkan di luar cakupan (*out of scope*) pada PRD.

---

## 8. Daftar Library & Template Pihak Ketiga

### Backend (`/backend/composer.json`)
| Paket | Versi | Kegunaan |
| :--- | :--- | :--- |
| `laravel/framework` | `^13.17` | Framework backend & REST API utama |
| `laravel/sanctum` | `4.x` | Autentikasi API Bearer token & stateful SPA CSRF |
| `laravel/fortify` | `^1.37.2` | Autentikasi sesi web login/logout pakai `username` |
| `inertiajs/inertia-laravel` | `^3.0` | Penghubung backend Laravel dengan frontend React |
| `spatie/laravel-query-builder` | `^7.3` | Filter, pencarian, dan sorting query parameter API |
| `barryvdh/laravel-dompdf` | `^3.1` | Generate PDF Tanda Terima & Berita Acara |
| `laravel/wayfinder` | `^0.1.14` | Generator tipe route/action untuk frontend |
| `pestphp/pest` & `larastan/larastan` | `^5.4` / `^3.9` | Automated testing & analisis statis (dev) |

### Frontend Web (`/backend/package.json`)
| Paket / Template | Versi | Kegunaan |
| :--- | :--- | :--- |
| **TailAdmin** *(Free React Tailwind Admin Dashboard)* | Adaptasi Tailwind v4 | Referensi layout sidebar, header, kartu, tabel, dan dark mode |
| `react` & `react-dom` | `^19.2.0` | Library UI web |
| `@inertiajs/react` | `^3.0.0` | Navigasi SPA & manual visits |
| `tailwindcss` & `@tailwindcss/vite` | `^4.0.0` | Utility-first styling & dark mode |
| `@tanstack/react-query` | `^5.90.0` | Data fetching, caching, dan invalidasi state API |
| `axios` | `^1.13.0` | HTTP client dengan interceptor error & XSRF |
| `zustand` | `^5.0.0` | State UI global (tema light/dark & sidebar) |
| `lucide-react` | `^0.475.0` | Set ikon antarmuka web |
| `sonner` | `^2.0.0` | Notifikasi toast di web |

### Aplikasi Mobile (`/mobile/package.json`)
| Paket | Versi | Kegunaan |
| :--- | :--- | :--- |
| `expo` & `react-native` | `~58.1.2` / `0.88.2` | Runtime & framework aplikasi mobile Android |
| `expo-router` | `~58.0.35` | File-based routing (stack & bottom tabs) |
| `nativewind` & `tailwindcss` | `^4.2.7` / `^3.4.19` | Styling Tailwind CSS untuk React Native |
| `@tanstack/react-query` | `^5.108.7` | Caching & sinkronisasi data REST API |
| `axios` | `^1.22.0` | HTTP client dengan baseURL dinamis & Bearer token |
| `zustand` | `^5.1.0` | Manajemen state autentikasi & URL backend |
| `expo-secure-store` | `~58.0.4` | Penyimpanan token autentikasi terenkripsi |
| `@react-native-async-storage/async-storage` | `2.2.0` | Penyimpanan permanen alamat URL backend |
| `expo-file-system` & `expo-sharing` | `~58.0.17` / `~58.0.24` | Unduh, pratinjau, dan bagikan PDF & lampiran berotorisasi |
| `@expo/vector-icons` | `^15.0.2` | Ikon Ionicons untuk navigasi & UI mobile |
