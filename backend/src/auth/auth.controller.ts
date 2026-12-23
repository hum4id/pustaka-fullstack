import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { User } from './user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // POST /api/auth/register — daftar user baru (password di-hash bcrypt)
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  // POST /api/auth/login — login, kembalikan JWT.
  // Rate limit ketat: maksimum 5 percobaan / menit per IP (mitigasi brute-force).
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  // GET /api/auth/profile — ENDPOINT PRIVAT. Butuh "Authorization: Bearer <token>".
  // Tanpa token / token tidak valid → 401 (via JwtAuthGuard).
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  profile(@User() user: { id: string; email: string; nama: string }) {
    return user;
  }
}
