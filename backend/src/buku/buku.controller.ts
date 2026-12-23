import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { BukuService } from './buku.service';
import { CreateBukuDto } from './dto/create-buku.dto';
import { UpdateBukuDto } from './dto/update-buku.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('buku')
export class BukuController {
  // Dependency Injection: BukuService disuntikkan oleh Nest, bukan di-`new` sendiri.
  constructor(private readonly bukuService: BukuService) {}

  // POST /api/buku — menambah buku baru (PRIVAT: butuh token)
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() createBukuDto: CreateBukuDto) {
    return this.bukuService.create(createBukuDto);
  }

  // GET /api/buku?kategori=&q= — semua buku (dengan filter opsional)
  @Get()
  findAll(@Query('kategori') kategori?: string, @Query('q') q?: string) {
    return this.bukuService.findAll(kategori, q);
  }

  // GET /api/buku/statistik — statistik ringkas (count & agregasi)
  // Harus dideklarasikan SEBELUM ':id' agar tidak tertangkap sebagai id.
  @Get('statistik')
  statistik() {
    return this.bukuService.statistik();
  }

  // GET /api/buku/:id — mengambil satu buku
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.bukuService.findOne(id);
  }

  // PATCH /api/buku/:id — mengubah buku (PRIVAT: butuh token)
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateBukuDto: UpdateBukuDto) {
    return this.bukuService.update(id, updateBukuDto);
  }

  // DELETE /api/buku/:id — menghapus buku (PRIVAT: butuh token)
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  remove(@Param('id') id: string) {
    return this.bukuService.remove(id);
  }
}
