import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AlarmStatus } from '@prisma/client';

@Injectable()
export class EnergyAlarmsService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters?: {
    meterId?: string;
    status?: AlarmStatus;
    ruleId?: string;
  }) {
    const where: any = {};
    
    if (filters?.meterId) {
      where.meterId = filters.meterId;
    }
    if (filters?.status) {
      where.status = filters.status;
    }
    if (filters?.ruleId) {
      where.ruleId = filters.ruleId;
    }

    return this.prisma.energyAlarm.findMany({
      where,
      include: {
        meter: true,
        rule: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const alarm = await this.prisma.energyAlarm.findUnique({
      where: { id },
      include: {
        meter: true,
        rule: true,
      },
    });

    if (!alarm) {
      throw new NotFoundException(`告警 ${id} 不存在`);
    }

    return alarm;
  }

  async create(data: {
    meterId: string;
    ruleId: string;
    readingValue: number;
    threshold: number;
    message?: string;
  }) {
    const existingOpenAlarm = await this.prisma.energyAlarm.findFirst({
      where: {
        meterId: data.meterId,
        ruleId: data.ruleId,
        status: AlarmStatus.open,
      },
    });

    if (existingOpenAlarm) {
      return existingOpenAlarm;
    }

    return this.prisma.energyAlarm.create({
      data: {
        meterId: data.meterId,
        ruleId: data.ruleId,
        readingValue: data.readingValue,
        threshold: data.threshold,
        message: data.message,
        status: AlarmStatus.open,
      },
      include: {
        meter: true,
        rule: true,
      },
    });
  }

  async closeAlarm(id: string, closedBy?: string) {
    return this.prisma.energyAlarm.update({
      where: { id },
      data: {
        status: AlarmStatus.closed,
        closedAt: new Date(),
        closedBy,
      },
      include: {
        meter: true,
        rule: true,
      },
    });
  }

  async countOpenAlarms() {
    return this.prisma.energyAlarm.count({
      where: {
        status: AlarmStatus.open,
      },
    });
  }

  async countByMeterId(meterId: string, status?: AlarmStatus) {
    const where: any = { meterId };
    if (status) {
      where.status = status;
    }
    return this.prisma.energyAlarm.count({ where });
  }

  async hasOpenAlarm(meterId: string, ruleId: string): Promise<boolean> {
    const existing = await this.prisma.energyAlarm.findFirst({
      where: {
        meterId,
        ruleId,
        status: AlarmStatus.open,
      },
    });
    return !!existing;
  }
}
