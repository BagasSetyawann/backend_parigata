import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EvaluasiService {
  constructor(private prisma: PrismaService) {}

  async getEvaluasiBulan(bulan: string, tahun: string | number) {
    const tahunString = String(tahun);

    const semuaMitra = await this.prisma.mitra.findMany({
      orderBy: { namaLengkap: 'asc' },
    });

    const nilaiEvaluasi = await this.prisma.evaluasiMitra.findMany({
      where: { bulan, tahun: tahunString },
    });

    return semuaMitra.map((mitra) => {
      // Cari semua nilai milik mitra ini (dari berbagai tim)
      const nilaiMitraIni = nilaiEvaluasi.filter((e) => e.mitraId === mitra.id);

      const nilaiPerTim: Record<string, number> = {};
      let total = 0;
      let count = 0;

      // Kelompokkan nilainya berdasarkan tim
      nilaiMitraIni.forEach((e) => {
        if (e.nilai !== null) {
          nilaiPerTim[e.tim] = e.nilai;
          total += e.nilai;
          count++;
        }
      });

      return {
        mitraId: mitra.id,
        namaLengkap: mitra.namaLengkap,
        posisi: mitra.posisi,
        nilaiPerTim: nilaiPerTim, // <- Kirim dengan format yang diminta Frontend
        rataRata: count > 0 ? Math.round(total / count) : 0,
      };
    });
  }

  async saveEvaluasiBulan(bulan: string, tahun: string | number, dataNilai: any[]) {
    const tahunString = String(tahun);
    const upsertPromises: any[] = [];

    for (const item of dataNilai) {
      // Pastikan nilai valid sebelum disimpan
      if (item.nilai !== null && item.nilai !== undefined && item.nilai !== '') {
        upsertPromises.push(
          this.prisma.evaluasiMitra.upsert({
            where: {
              // 👇 UBAH BARIS INI SESUAI SARAN PRISMA 👇
              mitraId_bulan_tahun_tim: {
                mitraId: Number(item.mitraId),
                tim: item.tim,
                bulan: bulan,
                tahun: tahunString,
              },
            },
            update: { nilai: Number(item.nilai) },
            create: {
              mitraId: Number(item.mitraId),
              tim: item.tim,
              bulan: bulan,
              tahun: tahunString,
              nilai: Number(item.nilai),
            },
          }),
        );
      }
    }

    await Promise.all(upsertPromises);
    return { message: 'Evaluasi berhasil disimpan!' };
  }
}
