# Catatan Endpoint REST API

- **App URL lokal:** `http://127.0.0.1:8000`
- **Base URL API:** `http://127.0.0.1:8000/api`
- **Format:** JSON (`Accept: application/json`)
- **Timezone:** `Asia/Jakarta` (WIB)
- **Autentikasi (Laravel Sanctum):**
  - **Bearer Token (Mobile / API client):** login via `POST /api/login`, lalu kirim header `Authorization: Bearer <token>`.
  - **Sesi Cookie + CSRF (Web / SPA / Postman):** panggil `GET /sanctum/csrf-cookie` untuk mendapatkan cookie `XSRF-TOKEN`, login lewat `POST /login` (dengan header `Referer` & `X-XSRF-TOKEN`), lalu seluruh request `/api/*` dapat menggunakan sesi cookie + `X-XSRF-TOKEN`.

---

## Format Response

### Sukses (Single / Action)
```json
{
  "success": true,
  "message": "Data berhasil diambil",
  "data": {}
}
```

### Sukses (List + Paginasi)
```json
{
  "success": true,
  "message": "Data berhasil diambil",
  "data": [],
  "meta": {
    "page": 1,
    "per_page": 10,
    "total": 15,
    "last_page": 2
  }
}
```

### Error
```json
{
  "success": false,
  "message": "Pesan error",
  "errors": {
    "field": ["Detail validasi (khusus 422)"]
  }
}
```

Kode status yang dipakai: `200`, `201`, `204`, `400` (filter/sort tidak valid), `401`, `403`, `404`, `409` (konflik status/relasi), `419` (CSRF token tidak valid/kedaluwarsa), `422` (validasi/transisi status invalid), `429`, `500`.

---

## Daftar Endpoint

### 1. Auth & CSRF
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/sanctum/csrf-cookie` *(root)* | Publik | Mengambil cookie `XSRF-TOKEN` & `laravel_session` untuk request stateful/CSRF (`204`) |
| `POST` | `/login` *(root web)* | Publik + CSRF | Login sesi web Fortify pakai `username` & `password` (butuh `Referer` + `X-XSRF-TOKEN`) |
| `POST` | `/api/login` | Publik | Login API pakai `username` & `password` (opsional `device_name`), mengembalikan Bearer token |
| `POST` | `/api/logout` | Login | Cabut token Sanctum aktif |
| `GET` | `/api/me` | Login | Profil user yang sedang login beserta data perangkat daerah |

### 2. Dashboard
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/summary` | Login | Ringkasan total & jumlah per status (Admin mendapat tambahan rekap prioritas & per OPD) |

### 3. Permintaan
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/permintaan` | Login | Daftar permintaan (otomatis terfilter sesuai role) |
| `GET` | `/api/permintaan/{id}` | Login (sesuai policy) | Detail permintaan lengkap + lampiran & riwayat status |
| `POST` | `/api/permintaan` | `operator` | Ajukan permintaan baru (bisa sertakan file `lampiran` opsional via multipart) |
| `PUT` | `/api/permintaan/{id}` | `operator` | Edit permintaan milik OPD sendiri (hanya saat status `diajukan`) |
| `DELETE` | `/api/permintaan/{id}` | `operator` | Hapus permintaan milik OPD sendiri (hanya saat status `diajukan`) |
| `PATCH` | `/api/permintaan/{id}/status` | `admin`, `developer` | Ubah status sesuai matriks alur & peran |
| `POST` | `/api/permintaan/{id}/progres` | `developer` | Tambah catatan progres saat status `dikerjakan` |
| `GET` | `/api/permintaan/{id}/riwayat` | Login (sesuai policy) | Daftar riwayat status kronologis (read-only / permanen) |

**Aturan transisi status (`PATCH /api/permintaan/{id}/status`):**
- `diajukan` → `diverifikasi` (`admin`)
- `diajukan` → `ditolak` (`admin`, wajib `catatan` sebagai alasan penolakan)
- `diverifikasi` → `disetujui` (`admin`, wajib `prioritas` dan `developer_id` developer aktif)
- `disetujui` → `dikerjakan` (`developer` yang ditugaskan)
- `dikerjakan` → `selesai` (`developer` yang ditugaskan, wajib `catatan` penyelesaian)

### 4. Dokumen PDF & Lampiran
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/permintaan/{id}/tanda-terima` | Login (sesuai policy) | Unduh PDF Tanda Terima (`?inline=1` untuk preview) |
| `GET` | `/api/permintaan/{id}/berita-acara` | Login (sesuai policy) | Unduh PDF Berita Acara (hanya saat status `selesai`, dukung `?inline=1`) |
| `POST` | `/api/permintaan/{id}/lampiran` | `operator` | Upload lampiran (`file`: pdf/jpg/jpeg/png, maks 2 MB) saat status `diajukan` |
| `GET` | `/api/lampiran/{id}/download` | Login (sesuai policy) | Unduh lampiran private (`?inline=1` untuk preview langsung) |
| `DELETE` | `/api/lampiran/{id}` | `operator` | Hapus lampiran saat status permintaan masih `diajukan` |

> **Catatan akses dari browser web:** Untuk membuka PDF di tab baru atau preview lampiran di `<iframe>`/`<img>` memakai sesi login web, tersedia route sesi `GET /permintaan/{id}/tanda-terima`, `GET /permintaan/{id}/berita-acara`, dan `GET /lampiran/{id}/download` yang menggunakan controller dan policy anti-IDOR yang sama.

### 5. Komentar & Notifikasi
| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/permintaan/{id}/komentar` | Login (sesuai policy) | List komentar diskusi permintaan (terpisah dari riwayat status) |
| `POST` | `/api/permintaan/{id}/komentar` | Login (sesuai policy) | Kirim komentar baru (`pesan`) |
| `GET` | `/api/notifications` | Login | List notifikasi user (`?filter[unread_only]=1`) |
| `GET` | `/api/notifications/unread-count` | Login | Jumlah notifikasi belum dibaca |
| `PATCH` | `/api/notifications/{id}/read` | Login (milik sendiri) | Tandai satu notifikasi dibaca |
| `PATCH` | `/api/notifications/read-all` | Login | Tandai semua notifikasi dibaca |

### 6. Data Master (Khusus Admin)
| Method | Endpoint | Keterangan |
| :--- | :--- | :--- |
| `GET` / `POST` | `/api/perangkat-daerah` | List & tambah OPD (`kode`, `nama`, `jenis`, `is_active`) |
| `GET` / `PUT` / `DELETE` | `/api/perangkat-daerah/{id}` | Detail, ubah, hapus OPD (tolak `409` jika masih terhubung permintaan atau pengguna aktif) |
| `GET` / `POST` | `/api/users` | List & tambah user (`email` opsional, `perangkat_daerah_id` wajib untuk `operator`) |
| `GET` / `PUT` / `DELETE` | `/api/users/{id}` | Detail, ubah, hapus user (Admin tidak boleh menghapus, menonaktifkan, atau menurunkan peran dirinya sendiri `409`; akun nonaktif/dihapus langsung dicabut token & sesinya) |

---

## Filter & Sorting (Query Params)

Seluruh endpoint list menggunakan `spatie/laravel-query-builder` (paginasi `page`, `per_page` maks `50`):

- **GET `/api/permintaan`**
  - Filter: `filter[status]`, `filter[prioritas]`, `filter[jenis]`, `filter[perangkat_daerah_id]` (admin), `filter[search]`
  - Sort: `created_at`, `updated_at`, `target_tanggal`, `nomor`, `status`, `prioritas` (pakai prefix `-` untuk descending, default `-updated_at`)
- **GET `/api/perangkat-daerah`**
  - Filter: `filter[jenis]`, `filter[is_active]`, `filter[search]`
  - Sort: `nama`, `kode`, `jenis`, `is_active`, `created_at`
- **GET `/api/users`**
  - Filter: `filter[peran]`, `filter[perangkat_daerah_id]`, `filter[is_active]`, `filter[search]`
  - Sort: `name`, `username`, `peran`, `is_active`, `created_at`
- **GET `/api/permintaan/{id}/komentar`**
  - Filter: `filter[search]` | Sort: `created_at`
- **GET `/api/notifications`**
  - Filter: `filter[unread_only]` | Sort: `created_at`, `read_at`

---

## Contoh Request

### Login API (`POST /api/login`)
```json
{
  "username": "operator.dinas",
  "password": "Operator#2026",
  "device_name": "postman"
}
```

### Ajukan Permintaan (`POST /api/permintaan`)
```json
{
  "judul": "Sistem Antrean Layanan Dinas",
  "jenis": "aplikasi_baru",
  "deskripsi": "Aplikasi antrean loket pelayanan masyarakat berbasis web.",
  "target_tanggal": "2026-12-30"
}
```

### Tolak Permintaan (`PATCH /api/permintaan/{id}/status`)
```json
{
  "status": "ditolak",
  "catatan": "Ruang lingkup kebutuhan belum dilengkapi dokumen pendukung."
}
```

### Setujui & Tugaskan Developer (`PATCH /api/permintaan/{id}/status`)
```json
{
  "status": "disetujui",
  "prioritas": "tinggi",
  "developer_id": "<uuid-developer>",
  "catatan": "Segera dikerjakan bulan ini."
}
```

### Tambah Catatan Progres (`POST /api/permintaan/{id}/progres`)
```json
{
  "catatan": "Progres 60%, modul autentikasi dan dashboard sudah selesai."
}
```

---

## Pengujian via Postman

Import [postman_collection.json](./postman_collection.json) dan [postman_environment.json](./postman_environment.json). Koleksi sudah mendukung pengujian dengan **Bearer Token** maupun **Sanctum CSRF Cookie** (`GET {{app_url}}/sanctum/csrf-cookie` + header `Referer` & `X-XSRF-TOKEN` yang otomatis dikelola lewat Pre-request Script).
