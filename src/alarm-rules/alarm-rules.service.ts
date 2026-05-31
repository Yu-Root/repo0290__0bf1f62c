import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AlarmRulesService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters?: { meterId?: string; enabled?: boolean }) {
    const where: any = {};
    
    if (filters?.meterId) {
      where.meterId = filters.meterId;
    }
    if (filters?.enabled !== undefined) {
      where.enabled = filters.enabled;
    }

    return this.prisma.alarmRule.findMany({
      where,
      include: {
        meter: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.alarmRule.findUnique({
      where: { id },
      include: {
        meter: true,
      },
    });
  }

  async create(data: {
    meterId: string;
    name: string;
    threshold: number;
    operator: string;
    enabled?: boolean;
  }) {
    return this.prisma.alarmRule.create({
      data: {
        ...data,
        enabled: data.enabled !== undefined ? data.enabled : true,
      },
      include: {
        meter: true,
      },
    });
  }

  async update(
    id: string,
    data: {
      name?: string;
      threshold?: number;
      operator?: string;
      enabled?: boolean;
    },
  ) {
    return this.prisma.alarmRule.update({
      where: { id },
      data,
      include: {
        meter: true,
      },
    });
  }

  async remove(id: string) {
    return this.prisma.alarmRule.delete({
      where: { id },
    });
  }

  async checkThreshold(rule: { threshold: number; operator: string }, value: number): Promise<boolean> {
    switch (rule.operator) {
      case '>':
        return value > rule.threshold;
      case '<':
        return value < rule.threshold;
      case '>=':
        return value >= rule.threshold;
      case '<=':
        return value <= rule.threshold;
      case '==':
        return value === rule.threshold;
      case '!=':
        return value !== rule.threshold;
      default:
        return value > rule.threshold;
    }
  }
}
