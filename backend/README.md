# Pustaka — Backend (NestJS + Prisma + PostgreSQL)

Backend REST API untuk katalog buku Pustaka. Struktur MVC: Entity/DTO, Controller (endpoint HTTP), Service (logika CRUD). Sejak tugas database, data **tersimpan permanen di PostgreSQL** melalui **Prisma ORM** (menggantikan penyimpanan array di memori pada versi sebelumnya).

## Menjalankan

```bash
# 1. Nyalakan database PostgreSQL (butuh Docker)
docker compose up -d

# 2. Siapkan environment & dependensi
npm install
cp .env.example .env            # DATABASE_URL menunjuk ke Postgres di atas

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

## REST API (`/api`)

| Method | Endpoint             | Keterangan                                   | Status        |
| ------ | -------------------- | -------------------------------------------- | ------------- |
| GET    | `/buku`              | Semua buku; filter `?kategori=` & `?q=`      | 200           |
| GET    | `/buku/statistik`    | Statistik: jumlah judul, total & per kategori | 200          |
| GET    | `/buku/:id`          | Satu buku                                    | 200, 404      |
| POST   | `/buku`              | Tambah buku                                  | 201, 400, 409 |
| PATCH  | `/buku/:id`          | Ubah sebagian/seluruh field                  | 200, 400, 404 |
| DELETE | `/buku/:id`          | Hapus buku                                   | 200, 404      |

Uji endpoint dengan ekstensi VS Code **REST Client** memakai berkas [`buku.http`](./buku.http).
