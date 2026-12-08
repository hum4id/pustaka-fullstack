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
