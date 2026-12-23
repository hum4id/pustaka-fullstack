import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import type { JwtPayload } from './jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  // REGISTER — password di-hash dengan bcrypt sebelum disimpan (tidak pernah plaintext).
  async register(dto: RegisterDto) {
    const sudahAda = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (sudahAda) {
      throw new ConflictException('Email sudah terdaftar.');
    }

    const hash = await bcrypt.hash(dto.password, 10); // 10 salt rounds
    const user = await this.prisma.user.create({
      data: { email: dto.email, nama: dto.nama, password: hash },
      select: { id: true, email: true, nama: true },
    });
    // Langsung terbitkan token agar bisa auto-login setelah daftar.
    return this.terbitkanToken(user);
  }

  // LOGIN — verifikasi email + bandingkan password dengan hash (bcrypt.compare).
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    // Pesan sengaja disamakan agar tidak membocorkan email mana yang terdaftar.
    const cocok = user && (await bcrypt.compare(dto.password, user.password));
    if (!cocok) {
      throw new UnauthorizedException('Email atau password salah.');
    }
    return this.terbitkanToken({
      id: user.id,
      email: user.email,
      nama: user.nama,
    });
  }

  // Membuat JWT berisi klaim sub (id) & email, berlaku 1 hari.
  private terbitkanToken(user: { id: string; email: string; nama: string }) {
    const payload: JwtPayload = { sub: user.id, email: user.email };
    const access_token = this.jwt.sign(payload);
    return { access_token, user };
  }
}
