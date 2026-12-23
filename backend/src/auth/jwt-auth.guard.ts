import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Guard yang memproteksi endpoint privat. Request tanpa token atau dengan
// token tidak valid/kedaluwarsa otomatis ditolak dengan 401 Unauthorized.
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
