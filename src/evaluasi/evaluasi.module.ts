import { Module } from '@nestjs/common';
import { EvaluasiService } from './evaluasi.service';
import { EvaluasiController } from './evaluasi.controller';
import { PrismaModule } from '../prisma/prisma.module'; // Wajib di-import agar bisa pakai database

@Module({
  imports: [PrismaModule], // Tambahkan ini
  controllers: [EvaluasiController],
  providers: [EvaluasiService],
})
export class EvaluasiModule {}