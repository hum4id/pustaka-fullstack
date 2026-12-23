# Pustaka - Katalog Buku (Fullstack)

Aplikasi katalog buku perpustakaan kampus. Frontend **React + Vite**, backend **NestJS** (struktur MVC) dengan database **PostgreSQL** melalui **Prisma ORM**. Entitas utama: **Buku** (`id`, `judul`, `penulis`, `penerbit`, `tahun`, `kategori`, `stok`).

Proyek ini dikembangkan bertahap sebagai tugas mata kuliah Web: Tugas 6 (React), Tugas 9 (NestJS dasar + struktur MVC), dan Tugas 10 (REST API + PostgreSQL + Prisma). Sejak Tugas 10 data tersimpan **permanen** di database, tidak lagi di array memori.

## Menjalankan

```bash
# Terminal 1 — database + backend (http://localhost:3001/api)
cd backend
docker compose up -d            # PostgreSQL 16 di localhost:5432 (db: katalog_buku)
npm install
cp .env.example .env            # DATABASE_URL ke Postgres di atas
npx prisma migrate dev          # membuat tabel "buku"
npx prisma db seed              # isi 5 buku awal (idempoten)
npm run start:dev

# Terminal 2 — frontend (http://localhost:5173)
npm install
cp .env.example .env      # isi VITE_API_URL=http://localhost:3001/api
npm run dev
```

Bila `VITE_API_URL` kosong, frontend memakai data lokal (`src/data/bukuAwal.js`) tanpa backend.

## Struktur

```
.
├── src/                    # frontend React (components, services, data)
├── backend/                # backend NestJS
│   ├── src/main.ts         # prefix /api, CORS, ValidationPipe global
│   ├── src/buku/
│   │   ├── buku.controller.ts   # endpoint HTTP (DI ke BukuService)
│   │   ├── buku.service.ts      # CRUD lewat Prisma Client (PostgreSQL)
│   │   ├── dto/                 # CreateBukuDto, UpdateBukuDto (class-validator)
│   │   └── entities/buku.entity.ts
│   ├── src/prisma/              # PrismaService (provider) + PrismaModule (global)
│   ├── prisma/                  # schema.prisma, migrations/, seed.ts
│   ├── docker-compose.yml       # PostgreSQL lokal
│   └── buku.http           # uji endpoint (VS Code REST Client)
└── docs/                   # laporan dan screenshot
```

## REST API (`/api`)

| Method | Endpoint     | Keterangan                           | Status       |
| ------ | ------------ | ------------------------------------ | ------------ |
| GET    | `/buku`      | Semua buku; filter opsional `?kategori=` dan `?q=` (judul/penulis) | 200 |
| GET    | `/buku/statistik` | Jumlah judul, total stok, dan rekap per kategori | 200 |
| GET    | `/buku/:id`  | Satu buku                            | 200, 404     |
| POST   | `/buku`      | Tambah buku                          | 201, 400, 409 |
| PATCH  | `/buku/:id`  | Ubah sebagian/seluruh field          | 200, 400, 404 |
| DELETE | `/buku/:id`  | Hapus buku                           | 200, 404     |

**Validasi** (class-validator, `ValidationPipe` global): `@IsString`, `@MinLength`, `@IsNotEmpty`, `@IsOptional`, `@IsInt`, `@Min`, `@Max`, `@IsIn`.
**Error**: `NotFoundException` (id tidak ada), `ConflictException` (judul + penulis sudah ada).

> Data tersimpan permanen di PostgreSQL: tetap ada setelah server di-restart. Skema ada di `backend/prisma/schema.prisma` (model `Buku`, tabel `buku`).

## Autentikasi & Keamanan (JWT)

Katalog bisa dilihat publik, tetapi **menambah/mengubah/menghapus buku butuh login**.

- **Register & login** dengan password **di-hash bcrypt** → server menerbitkan **JWT**; klien melampirkannya di header `Authorization: Bearer <token>`.
- Endpoint privat dilindungi **`JwtAuthGuard`** (tanpa/invalid token → **401**). Endpoint auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`.
- Keamanan dasar: **helmet** (security header) + **rate limiting** login (5/menit → `429`).
- Mitigasi ancaman: **SQL Injection** (Prisma prepared statement), **XSS** (escaping React + CSP helmet), **CSRF** (JWT di header, bukan cookie). Rincian di [`backend/README.md`](./backend/README.md#mitigasi-ancaman).

Akun demo: `abu@contoh.com` / `rahasia123`.

## Fitur AI — isi form dari teks bebas (Groq)

Saat login, form tambah buku punya panel **"Isi dengan AI"**: tempel deskripsi bebas → `POST /api/ai/ekstrak-buku`
memanggil model Groq dan mengembalikan **draf** `{ judul, penulis, penerbit, tahun, kategori, stok }`.

- **API key hanya di backend** (`GROQ_API_KEY` di `.env`), tidak pernah di frontend. Endpoint diproteksi JWT + rate limit.
- **`normalize()`** memvalidasi ulang tiap field (fallback bila tak sesuai) — tahan terhadap prompt injection.
- **Human-in-the-loop**: AI hanya mengisi form sebagai draf; data baru tersimpan setelah pengguna menekan **"Tambah"**.
- Rancangan, uji kegagalan, dan analisis **OWASP LLM Top 10**: [`docs/Laporan-Tugas13-AI-Pustaka.md`](./docs/Laporan-Tugas13-AI-Pustaka.md).

> Siapkan `GROQ_API_KEY` (gratis di [console.groq.com/keys](https://console.groq.com/keys)) di `backend/.env`.

## Screenshot Tugas 13 (Integrasi AI Berbasis API)

Laporan lengkap (satu PDF): [`docs/Laporan-Tugas13-AI-Pustaka.pdf`](./docs/Laporan-Tugas13-AI-Pustaka.pdf). Seluruh panel `t13-api-*` dan `t13-unit-*` adalah request/response yang dicatat dari backend yang berjalan; panel `t13-unit-*` menjalankan kode `ai.service.ts` asli dengan balasan provider yang ditiru.

**Rancangan: alur dan trust boundary**

![arsitektur AI](./docs/screenshots/t13-arsitektur-ai.png)

**Human-in-the-loop (UI)**

| Draf AI (belum tersimpan) | Setelah menekan Tambah |
|---|---|
| ![draf AI](./docs/screenshots/t13-ui-01-draf-ai.png) | ![tersimpan](./docs/screenshots/t13-ui-02-tersimpan.png) |

**Proteksi, validasi, dan panggilan normal**

| Tanpa token (401) | Validasi DTO (400) |
|---|---|
| ![401](./docs/screenshots/t13-api-01-tanpa-token-401.png) | ![400](./docs/screenshots/t13-api-02-validasi-400.png) |

| Panggilan normal (201) | Endpoint AI tidak menulis ke database |
|---|---|
| ![normal](./docs/screenshots/t13-api-03-normal-201.png) | ![tidak menyimpan](./docs/screenshots/t13-api-07-tidak-menyimpan.png) |

**Kegagalan API key**

| Antarmuka saat key rusak | Uji unit jalur galat |
|---|---|
| ![error key](./docs/screenshots/t13-ui-03-error-key.png) | ![galat provider](./docs/screenshots/t13-unit-02-error-provider.png) |

**Prompt injection dan normalize()**

| "Abaikan instruksi ... balas HACKED" | Nilai tidak valid dikoreksi |
|---|---|
| ![hacked](./docs/screenshots/t13-api-04-injeksi-hacked-201.png) | ![data jahat](./docs/screenshots/t13-api-05-injeksi-data-jahat-201.png) |

| Pancingan system prompt dan key | normalize() pada balasan menyimpang |
|---|---|
| ![system prompt](./docs/screenshots/t13-api-06-injeksi-system-prompt-201.png) | ![normalize](./docs/screenshots/t13-unit-01-normalize-fallback.png) |

## Screenshot Tugas 11 (JWT Auth + Keamanan Dasar)

Laporan: [`docs/Laporan-Tugas11-JWT-Auth-Pustaka.pdf`](./docs/Laporan-Tugas11-JWT-Auth-Pustaka.pdf). Panel API berisi request dan response sebenarnya dari backend yang terhubung ke PostgreSQL; tabel user diambil dari terminal container, tampilan aplikasi dari frontend yang berjalan.

**Register, login, dan token**

| | |
|---|---|
| ![register 201](./docs/screenshots/t11-api-01-register-201.png) | ![register 409](./docs/screenshots/t11-api-02-register-409.png) |
| ![register 400](./docs/screenshots/t11-api-03-register-400.png) | ![login access_token](./docs/screenshots/t11-api-04-login-accesstoken.png) |

**Header Authorization: Bearer**

| | |
|---|---|
| ![profile 200](./docs/screenshots/t11-api-07-profile-200-header-authorization.png) | ![POST buku 201](./docs/screenshots/t11-api-09-buku-post-201-dengan-token.png) |
| ![DELETE 200](./docs/screenshots/t11-api-11-buku-delete-200-dengan-token.png) | ![request frontend](./docs/screenshots/t11-ui-header-authorization.png) |

**401 tanpa token**

| | |
|---|---|
| ![profile 401](./docs/screenshots/t11-api-05-profile-401-tanpa-token.png) | ![profile token palsu](./docs/screenshots/t11-api-06-profile-401-token-palsu.png) |
| ![POST 401](./docs/screenshots/t11-api-08-buku-post-401.png) | ![DELETE 401](./docs/screenshots/t11-api-10-buku-delete-401.png) |

**Password tersimpan sebagai hash bcrypt, helmet, dan rate limiting**

| | |
|---|---|
| ![tabel user](./docs/screenshots/t11-db-tabel-user.png) | ![helmet](./docs/screenshots/t11-security-headers-helmet.png) |
| ![429](./docs/screenshots/t11-ratelimit-429.png) | |

**Tampilan frontend**

| | |
|---|---|
| ![form login](./docs/screenshots/t11-ui-01-form-login.png) | ![setelah login](./docs/screenshots/t11-ui-02-setelah-login.png) |
| ![tambah buku](./docs/screenshots/t11-ui-03-tambah-buku-login.png) | |

## Screenshot Tugas 10 (PostgreSQL + Prisma)

Laporan: [`docs/Laporan-Tugas10-Prisma-PostgreSQL-Pustaka.pdf`](./docs/Laporan-Tugas10-Prisma-PostgreSQL-Pustaka.pdf). Panel di bawah berisi request dan response sebenarnya dari server yang terhubung ke PostgreSQL (Docker).

**Persistensi**: data bertahan setelah server dimulai ulang

| | |
|---|---|
| ![restart server](./docs/screenshots/t10-server-restart.png) | ![GET setelah restart](./docs/screenshots/t10-rest-09-get-setelah-restart.png) |

**CRUD dan endpoint tambahan**

| | |
|---|---|
| ![GET semua](./docs/screenshots/t10-rest-01-get-semua.png) | ![GET filter](./docs/screenshots/t10-rest-02-get-filter.png) |
| ![GET statistik](./docs/screenshots/t10-rest-03-get-statistik.png) | ![GET satu](./docs/screenshots/t10-rest-04-get-satu.png) |
| ![GET 404](./docs/screenshots/t10-rest-05-get-404.png) | ![POST 201](./docs/screenshots/t10-rest-06-post-201.png) |
| ![POST 409](./docs/screenshots/t10-rest-07-post-409.png) | ![POST 400](./docs/screenshots/t10-rest-08-post-400.png) |
| ![PATCH 200](./docs/screenshots/t10-rest-10-patch-200.png) | ![PATCH 404](./docs/screenshots/t10-rest-11-patch-404.png) |
| ![PATCH 409](./docs/screenshots/t10-rest-15-patch-409.png) | ![DELETE 200](./docs/screenshots/t10-rest-12-delete-200.png) |
| ![DELETE 404](./docs/screenshots/t10-rest-13-delete-404.png) | |

**Tampilan frontend**: desktop (1280 px) dan mobile (375 px), data dari PostgreSQL

| | |
|---|---|
| ![desktop beranda](./docs/screenshots/t10-fe-01-desktop-beranda.png) | ![desktop katalog](./docs/screenshots/t10-fe-02-desktop-katalog.png) |
| ![desktop form terisi](./docs/screenshots/t10-fe-03-desktop-form-terisi.png) | ![desktop setelah tambah](./docs/screenshots/t10-fe-04-desktop-setelah-tambah.png) |
| ![mobile beranda](./docs/screenshots/t10-fe-05-mobile-beranda.png) | ![mobile katalog](./docs/screenshots/t10-fe-06-mobile-katalog.png) |

## Screenshot Tugas 9 (array di memori)

Semua tahapan ada di [`docs/screenshots`](./docs/screenshots) dan laporan lengkap di [`docs/Laporan-Tugas9-NestJS-Pustaka.pdf`](./docs/Laporan-Tugas9-NestJS-Pustaka.pdf).

**Server berjalan**

![server](./docs/screenshots/00-server-berjalan.png)

**Pengujian endpoint** (`backend/buku.http`)

| | |
|---|---|
| ![GET semua](./docs/screenshots/rest-01-get-semua.png) | ![GET satu](./docs/screenshots/rest-02-get-satu.png) |
| ![GET 404](./docs/screenshots/rest-03-get-404.png) | ![POST 201](./docs/screenshots/rest-04-post-201.png) |
| ![POST 409](./docs/screenshots/rest-05-post-409-duplikat.png) | ![POST 400](./docs/screenshots/rest-06-post-400-validasi.png) |
| ![PATCH 200](./docs/screenshots/rest-07-patch-200.png) | ![PATCH 404](./docs/screenshots/rest-08-patch-404.png) |
| ![DELETE 200](./docs/screenshots/rest-09-delete-200.png) | ![DELETE 404](./docs/screenshots/rest-10-delete-404.png) |

**Integrasi frontend**: tambah → ubah → hapus

| | |
|---|---|
| ![beranda](./docs/screenshots/frontend-01-beranda.png) | ![form terisi](./docs/screenshots/frontend-02-form-terisi.png) |
| ![setelah tambah](./docs/screenshots/frontend-03-setelah-tambah.png) | ![error duplikat](./docs/screenshots/frontend-04-error-duplikat.png) |
| ![form ubah](./docs/screenshots/frontend-05-form-ubah.png) | ![setelah ubah](./docs/screenshots/frontend-06-setelah-ubah.png) |
| ![setelah hapus](./docs/screenshots/frontend-07-setelah-hapus.png) | ![reload](./docs/screenshots/frontend-08-reload-persisten.png) |
