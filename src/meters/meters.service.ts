import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MeterType, MeterStatus } from '@prisma/client';

@Injectable()
export class MetersService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters?: {
    buildingId?: string;
    type?: MeterType;
    status?: MeterStatus;
  }) {
    const where = {};
    
    if (filters?.buildingId) {
      where['buildingId'] = filters.buildingId;
    }
    if (filters?.type) {
      where['type'] = filters.type;
    }
    if (filters?.status) {
      where['status'] = filters.status;
    }

    return this.prisma.meter.findMany({
      where,
      include: {
        building: true,
        alarmRules: true,
        readings: {
          take: 1,
          orderBy: { timestamp: 'desc' },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const meter = await this.prisma.meter.findUnique({
      where: { id },
      include: {
        building: true,
        alarmRules: true,
        readings: {
          take: 10,
          orderBy: { timestamp: 'desc' },
        },
      },
    });

    if (!meter) {
      throw new NotFoundException(`仪表 ${id} 不存在`);
    }

    return meter;
  }

  async create(data: {
    name: string;
    type: MeterType;
    serialNumber: string;
    buildingId: string;
    status?: MeterStatus;
    description?: string;
  }) {
    return this.prisma.meter.create({
      data: {
        ...data,
        status: data.status || MeterStatus.active,
      },
      include: {
        building: true,
      },
    });
  }

  async update(
    id: string,
    data: {
      name?: string;
      type?: MeterType;
      serialNumber?: string;
      buildingId?: string;
      status?: MeterStatus;
      description?: string;
    },
  ) {
    return this.prisma.meter.update({
      where: { id },
      data,
      include: {
        building: true,
      },
    });
  }

  async remove(id: string) {
    return this.prisma.meter.delete({
      where: { id },
    });
  }

  async findBySerialNumber(serialNumber: string) {
    return this.prisma.meter.findUnique({
      where: { serialNumber },
    });
  }
}
