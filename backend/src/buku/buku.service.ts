import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBukuDto } from './dto/create-buku.dto';
import { UpdateBukuDto } from './dto/update-buku.dto';

@Injectable()
export class BukuService {
  // Data kini permanen di PostgreSQL melalui Prisma (menggantikan array Pekan 9).
  constructor(private readonly prisma: PrismaService) {}

  // Membuat id "bk-xxx" berikutnya berdasarkan id terbesar yang sudah ada.
  private async idBerikutnya(): Promise<string> {
    const semua = await this.prisma.buku.findMany({ select: { id: true } });
    const maks = semua.reduce((m, b) => {
      const n = Number.parseInt(b.id.replace(/^bk-/, ''), 10);
      return Number.isFinite(n) && n > m ? n : m;
    }, 0);
    return `bk-${String(maks + 1).padStart(3, '0')}`;
  }

  // CREATE — menolak jika judul + penulis sudah ada (ConflictException).
  async create(createBukuDto: CreateBukuDto) {
    const duplikat = await this.prisma.buku.findFirst({
      where: {
        judul: { equals: createBukuDto.judul, mode: 'insensitive' },
        penulis: { equals: createBukuDto.penulis, mode: 'insensitive' },
      },
    });
    if (duplikat) {
      throw new ConflictException(
        `Buku "${createBukuDto.judul}" oleh ${createBukuDto.penulis} sudah ada di katalog.`,
      );
    }

    return this.prisma.buku.create({
      data: {
        id: await this.idBerikutnya(),
        judul: createBukuDto.judul,
        penulis: createBukuDto.penulis,
        penerbit: createBukuDto.penerbit ?? '',
        tahun: createBukuDto.tahun,
        kategori: createBukuDto.kategori,
        stok: createBukuDto.stok,
      },
    });
  }

  // READ (semua) — dengan filter opsional kategori & kata kunci (where).
  findAll(kategori?: string, q?: string) {
    return this.prisma.buku.findMany({
      where: {
        ...(kategori ? { kategori } : {}),
        ...(q
          ? {
              OR: [
                { judul: { contains: q, mode: 'insensitive' } },
                { penulis: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      orderBy: { dibuatPada: 'desc' },
    });
  }

  // Statistik sederhana (nilai tambah): jumlah judul, total stok, dan per kategori.
  async statistik() {
    const totalJudul = await this.prisma.buku.count();
    const agregatStok = await this.prisma.buku.aggregate({ _sum: { stok: true } });
    const perKategori = await this.prisma.buku.groupBy({
      by: ['kategori'],
      _count: { _all: true },
      _sum: { stok: true },
      orderBy: { kategori: 'asc' },
    });
    return {
      totalJudul,
      totalStok: agregatStok._sum.stok ?? 0,
      perKategori: perKategori.map((k) => ({
        kategori: k.kategori,
        jumlahJudul: k._count._all,
        totalStok: k._sum.stok ?? 0,
      })),
    };
  }

  // READ (satu) — 404 jika id tidak ada.
  async findOne(id: string) {
    const buku = await this.prisma.buku.findUnique({ where: { id } });
    if (!buku) {
      throw new NotFoundException(`Buku dengan id "${id}" tidak ditemukan.`);
    }
    return buku;
  }

  // UPDATE — 404 jika id tidak ada, 409 jika judul + penulis bentrok dengan buku lain.
  async update(id: string, updateBukuDto: UpdateBukuDto) {
    const lama = await this.findOne(id); // melempar NotFoundException bila tidak ada

    if (updateBukuDto.judul !== undefined || updateBukuDto.penulis !== undefined) {
      const judul = updateBukuDto.judul ?? lama.judul;
      const penulis = updateBukuDto.penulis ?? lama.penulis;
      const duplikat = await this.prisma.buku.findFirst({
        where: {
          id: { not: id },
          judul: { equals: judul, mode: 'insensitive' },
          penulis: { equals: penulis, mode: 'insensitive' },
        },
      });
      if (duplikat) {
        throw new ConflictException(
          `Buku "${judul}" oleh ${penulis} sudah ada di katalog.`,
        );
      }
    }

    try {
      return await this.prisma.buku.update({ where: { id }, data: updateBukuDto });
    } catch (e) {
      // Pengaman terakhir: constraint unik database (P2002), mis. balapan dua request.
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
        throw new ConflictException('Judul dan penulis sudah dipakai buku lain.');
      }
      throw e;
    }
  }

  // DELETE — 404 jika id tidak ada.
  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.buku.delete({ where: { id } });
    return { pesan: `Buku dengan id "${id}" berhasil dihapus.` };
  }
}
