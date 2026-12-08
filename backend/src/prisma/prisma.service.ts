import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

// PrismaService: provider yang membungkus PrismaClient agar bisa di-inject (DI)
// ke service lain. Membuka koneksi ke database saat modul Nest siap.
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
  }
}
