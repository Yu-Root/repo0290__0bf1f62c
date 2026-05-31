import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MeterReadingsService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    meterId: string;
    value: number;
    timestamp?: Date;
  }) {
    const reading = await this.prisma.meterReading.create({
      data: {
        meterId: data.meterId,
        value: data.value,
        timestamp: data.timestamp || new Date(),
      },
      include: {
        meter: {
          include: {
            alarmRules: true,
          },
        },
      },
    });

    return reading;
  }

  async findByMeterId(
    meterId: string,
    options?: {
      startTime?: Date;
      endTime?: Date;
      limit?: number;
    },
  ) {
    const where: any = { meterId };

    if (options?.startTime) {
      where.timestamp = { ...where.timestamp, gte: options.startTime };
    }
    if (options?.endTime) {
      where.timestamp = { ...where.timestamp, lte: options.endTime };
    }

    return this.prisma.meterReading.findMany({
      where,
      orderBy: { timestamp: 'desc' },
      take: options?.limit || 100,
    });
  }

  async findLatestByMeterId(meterId: string) {
    return this.prisma.meterReading.findFirst({
      where: { meterId },
      orderBy: { timestamp: 'desc' },
    });
  }

  async getTodayTotalByMeterId(meterId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const readings = await this.prisma.meterReading.findMany({
      where: {
        meterId,
        timestamp: {
          gte: today,
          lt: tomorrow,
        },
      },
      orderBy: { timestamp: 'asc' },
    });

    if (readings.length < 2) {
      return 0;
    }

    const firstReading = readings[0];
    const lastReading = readings[readings.length - 1];
    
    return lastReading.value - firstReading.value;
  }
}
