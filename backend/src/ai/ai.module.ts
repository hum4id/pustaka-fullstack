import { Module } from '@nestjs/common';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';

// AuthModule tidak perlu diimpor: JwtAuthGuard memakai strategy 'jwt' yang sudah
// terdaftar global lewat PassportModule di AuthModule.
@Module({
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}
