import { Controller, Get, Post, Query, Body } from '@nestjs/common';
import { EvaluasiService } from './evaluasi.service';
import { Public } from '../auth/decorator/public.decorator';

@Controller('evaluasi')
@Public()
export class EvaluasiController {
  constructor(private readonly evaluasiService: EvaluasiService) {}

  @Get()
  async getEvaluasiBulan(@Query('bulan') bulan: string, @Query('tahun') tahun: string) {
    return this.evaluasiService.getEvaluasiBulan(bulan, tahun);
  }

  @Post()
  async saveEvaluasiBulan(@Body() body: { bulan: string; tahun: string; data: any[] }) {
    const { bulan, tahun, data } = body;
    return this.evaluasiService.saveEvaluasiBulan(bulan, tahun, data);
  }
}
