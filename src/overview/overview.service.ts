import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EnergyAlarmsService } from '../energy-alarms/energy-alarms.service';
import { MeterReadingsService } from '../meter-readings/meter-readings.service';
import { MeterStatus, AlarmStatus } from '@prisma/client';

@Injectable()
export class OverviewService {
  constructor(
    private prisma: PrismaService,
    private energyAlarmsService: EnergyAlarmsService,
    private meterReadingsService: MeterReadingsService,
  ) {}

  async getOverviewStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      totalMeters,
      activeMeters,
      inactiveMeters,
      offlineMeters,
      openAlarms,
      todayReadings,
    ] = await Promise.all([
      this.prisma.meter.count(),
      this.prisma.meter.count({ where: { status: MeterStatus.active } }),
      this.prisma.meter.count({ where: { status: MeterStatus.inactive } }),
      this.prisma.meter.count({ where: { status: MeterStatus.offline } }),
      this.energyAlarmsService.countOpenAlarms(),
      this.prisma.meterReading.count({
        where: {
          timestamp: {
            gte: today,
            lt: tomorrow,
          },
        },
      }),
    ]);

    const electricityMeters = await this.prisma.meter.findMany({
      where: { type: 'electricity' },
    });

    let todayElectricity = 0;
    for (const meter of electricityMeters) {
      const total = await this.meterReadingsService.getTodayTotalByMeterId(meter.id);
      todayElectricity += total;
    }

    return {
      meters: {
        total: totalMeters,
        active: activeMeters,
        inactive: inactiveMeters,
        offline: offlineMeters,
      },
      alarms: {
        open: openAlarms,
      },
      todayElectricity: Math.round(todayElectricity * 100) / 100,
      todayReadings,
      timestamp: new Date(),
    };
  }

  async getMeterStatusCounts() {
    const active = await this.prisma.meter.count({ where: { status: MeterStatus.active } });
    const inactive = await this.prisma.meter.count({ where: { status: MeterStatus.inactive } });
    const offline = await this.prisma.meter.count({ where: { status: MeterStatus.offline } });

    return {
      active,
      inactive,
      offline,
    };
  }

  async getRecentAlarms(limit: number = 10) {
    return this.prisma.energyAlarm.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        meter: true,
        rule: true,
      },
    });
  }
}
