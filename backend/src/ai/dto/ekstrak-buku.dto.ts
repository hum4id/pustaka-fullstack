import { IsString, MaxLength, MinLength } from 'class-validator';

// Validasi input SEBELUM teks dikirim ke model.
// Batas panjang mencegah konsumsi token berlebih (OWASP LLM — Unbounded Consumption).
export class EkstrakBukuDto {
  @IsString({ message: 'Teks harus berupa string.' })
  @MinLength(3, { message: 'Teks terlalu pendek (minimal 3 karakter).' })
  @MaxLength(2000, { message: 'Teks terlalu panjang (maksimal 2000 karakter).' })
  teks: string;
}
