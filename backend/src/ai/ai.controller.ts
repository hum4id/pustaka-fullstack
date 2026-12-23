import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';
import { EkstrakBukuDto } from './dto/ekstrak-buku.dto';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  // POST /api/ai/ekstrak-buku — teks bebas → draf data buku terstruktur.
  // PRIVAT: butuh JWT. Rate limit lebih ketat (10/menit) untuk membatasi biaya model.
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('ekstrak-buku')
  ekstrakBuku(@Body() dto: EkstrakBukuDto) {
    return this.aiService.ekstrakBuku(dto.teks);
  }
}
