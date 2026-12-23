import { IsEmail, IsString, MinLength } from 'class-validator';

// DTO registrasi. Validasi via class-validator (ValidationPipe global).
export class RegisterDto {
  @IsEmail({}, { message: 'Email tidak valid.' })
  email: string;

  @IsString()
  @MinLength(2, { message: 'Nama minimal 2 karakter.' })
  nama: string;

  @IsString()
  @MinLength(6, { message: 'Password minimal 6 karakter.' })
  password: string;
}
