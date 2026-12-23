# Pustaka — Backend (NestJS + Prisma + PostgreSQL)

Backend REST API untuk katalog buku Pustaka. Struktur MVC: Entity/DTO, Controller (endpoint HTTP), Service (logika CRUD). Sejak tugas database, data **tersimpan permanen di PostgreSQL** melalui **Prisma ORM** (menggantikan penyimpanan array di memori pada versi sebelumnya).

## Menjalankan

```bash
# 1. Nyalakan database PostgreSQL (butuh Docker)
docker compose up -d

# 2. Siapkan environment & dependensi
npm install
cp .env.example .env            # DATABASE_URL + JWT_SECRET

# 3. Buat tabel + isi data awal
npx prisma migrate dev          # jalankan migrasi (membuat tabel "buku")
npx prisma db seed              # isi 5 buku awal (idempoten)

# 4. Jalankan server
npm run start:dev               # http://localhost:3001/api
```

> Tanpa Docker: cukup sediakan server PostgreSQL lokal dan sesuaikan `DATABASE_URL` di `.env`.

## Database (Prisma)

- Model tunggal **Buku** di [`prisma/schema.prisma`](./prisma/schema.prisma): `id`, `judul`, `penulis`, `penerbit`, `tahun`, `kategori`, `stok`, `dibuatPada`, `diubahPada`. Kombinasi `judul + penulis` unik.
- [`PrismaService`](./src/prisma/prisma.service.ts) membungkus `PrismaClient` sebagai provider (modul global), lalu di-inject ke `BukuService` via DI — kode controller inti tidak berubah.
- Migrasi tersimpan di `prisma/migrations/`. Seed di [`prisma/seed.ts`](./prisma/seed.ts).

## Autentikasi & Keamanan (JWT)

Aplikasi mengimplementasikan autentikasi berbasis **JWT** dan beberapa lapis keamanan dasar.

- **Registrasi & login** ([`auth.service.ts`](./src/auth/auth.service.ts)): password **di-hash dengan bcrypt** (10 salt rounds) sebelum disimpan — tidak pernah plaintext. Login memverifikasi dengan `bcrypt.compare`.
- **Penerbitan JWT**: login/registrasi mengembalikan `access_token` (berlaku 1 hari). Klien melampirkannya di header `Authorization: Bearer <token>`.
- **Proteksi endpoint privat**: [`JwtAuthGuard`](./src/auth/jwt-auth.guard.ts) + [`JwtStrategy`](./src/auth/jwt.strategy.ts) menolak request tanpa token / token tidak valid dengan **401**. Mutasi buku (POST/PATCH/DELETE) diproteksi; GET tetap publik.
- **Keamanan dasar tambahan**:
  - **helmet** ([`main.ts`](./src/main.ts)) memasang security header (CSP, HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options`).
  - **Rate limiting** (`@nestjs/throttler`): global 100 req/menit, dan **login dibatasi 5 percobaan/menit per IP** (mitigasi brute-force) → `429 Too Many Requests`.

### Mitigasi ancaman

- **SQL Injection** — dimitigasi penuh oleh **Prisma ORM**: semua query memakai *prepared statement* dengan parameter terpisah, sehingga input pengguna tidak pernah dirangkai langsung ke string SQL. `ValidationPipe` (whitelist) juga menolak field tak dikenal dan memvalidasi tipe.
- **XSS** — **React** meng-escape semua nilai dinamis secara default (tidak ada `dangerouslySetInnerHTML`); di sisi server, **helmet** memasang `Content-Security-Policy` & `X-Content-Type-Options: nosniff` untuk membatasi eksekusi skrip.
- **CSRF** — autentikasi memakai **JWT di header `Authorization`**, bukan cookie sesi. Karena token tidak dikirim otomatis oleh browser lintas situs (harus disisipkan JavaScript aplikasi), vektor CSRF klasik tidak berlaku; ditambah CORS yang hanya mengizinkan origin frontend tepercaya.

## REST API (`/api`)

| Method | Endpoint             | Akses  | Keterangan                                    | Status            |
| ------ | -------------------- | ------ | --------------------------------------------- | ----------------- |
| POST   | `/auth/register`     | publik | Daftar user (hash bcrypt) → token             | 201, 409          |
| POST   | `/auth/login`        | publik | Login → token (rate limit 5/menit)            | 200/201, 401, 429 |
| GET    | `/auth/profile`      | privat | Profil user dari token                        | 200, 401          |
| GET    | `/buku`              | publik | Semua buku; filter `?kategori=` & `?q=`       | 200               |
| GET    | `/buku/statistik`    | publik | Statistik: jumlah judul, total & per kategori | 200               |
| GET    | `/buku/:id`          | publik | Satu buku                                     | 200, 404          |
| POST   | `/buku`              | privat | Tambah buku                                   | 201, 400, 401, 409 |
| PATCH  | `/buku/:id`          | privat | Ubah sebagian/seluruh field                   | 200, 400, 401, 404 |
| DELETE | `/buku/:id`          | privat | Hapus buku                                    | 200, 401, 404     |
| POST   | `/ai/ekstrak-buku`   | privat | Teks bebas → draf buku terstruktur (AI)       | 201, 400, 401, 503 |

> **privat** = wajib `Authorization: Bearer <token>`, selain itu **401**.

## Fitur AI (Groq)

`POST /api/ai/ekstrak-buku` mengubah **teks bebas** menjadi **draf** `{ judul, penulis, penerbit, tahun, kategori, stok }`.

- **API key** di `GROQ_API_KEY` (`.env` backend) — tidak pernah di frontend. Model di `GROQ_MODEL`.
- **Proteksi**: `JwtAuthGuard` + rate limit 10/menit. **Validasi** input `teks` 3–2000 char.
- **`normalize()`** ([ai.service.ts](./src/ai/ai.service.ts)) memvalidasi ulang tiap field + fallback
  (kategori di luar daftar → `""`, tahun/stok tak valid → `null`/`0`, balasan non-JSON → draf kosong).
- **Human-in-the-loop**: hasil hanya mengisi form sebagai draf; penyimpanan tetap lewat `POST /buku`
  setelah pengguna menekan "Tambah". Rancangan & analisis OWASP LLM: [`docs/Laporan-Tugas13-AI-Pustaka.md`](../docs/Laporan-Tugas13-AI-Pustaka.md).

Uji endpoint dengan ekstensi VS Code **REST Client** memakai berkas [`buku.http`](./buku.http) (blok `A1`–`A5` untuk auth).
