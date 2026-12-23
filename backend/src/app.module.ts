import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { BukuModule } from './buku/buku.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { AiModule } from './ai/ai.module';

@Module({
  imports: [
    PrismaModule,
    // Rate limiting global: default 100 request / menit per IP.
    // Endpoint login punya batas lebih ketat (lihat @Throttle di AuthController).
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 100 }]),
    AuthModule,
    BukuModule,
    AiModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // Pasang ThrottlerGuard sebagai guard global.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
