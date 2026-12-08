import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Data awal katalog (sama seperti penyimpanan array Pekan 9).
const bukuAwal = [
  { id: 'bk-001', judul: 'Laskar Pelangi', penulis: 'Andrea Hirata', penerbit: 'Bentang Pustaka', tahun: 2005, kategori: 'Fiksi', stok: 4 },
  { id: 'bk-002', judul: 'Bumi Manusia', penulis: 'Pramoedya Ananta Toer', penerbit: 'Hasta Mitra', tahun: 1980, kategori: 'Fiksi', stok: 2 },
  { id: 'bk-003', judul: 'Clean Code', penulis: 'Robert C. Martin', penerbit: 'Prentice Hall', tahun: 2008, kategori: 'Teknologi', stok: 3 },
  { id: 'bk-004', judul: 'Deep Learning', penulis: 'Ian Goodfellow, Yoshua Bengio, Aaron Courville', penerbit: 'MIT Press', tahun: 2016, kategori: 'Teknologi', stok: 0 },
  { id: 'bk-005', judul: 'A Brief History of Time', penulis: 'Stephen Hawking', penerbit: 'Bantam Books', tahun: 1988, kategori: 'Sains', stok: 2 },
];

async function main() {
  for (const buku of bukuAwal) {
    // upsert: idempoten — aman dijalankan berulang tanpa menduplikasi data.
    await prisma.buku.upsert({
      where: { id: buku.id },
      update: {},
      create: buku,
    });
  }
  console.log(`Seed selesai: ${bukuAwal.length} buku.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
