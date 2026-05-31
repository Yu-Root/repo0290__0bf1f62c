import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BuildingsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.building.findMany({
      include: {
        meters: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.building.findUnique({
      where: { id },
      include: {
        meters: true,
      },
    });
  }

  async create(data: { name: string; description?: string }) {
    return this.prisma.building.create({
      data,
    });
  }

  async update(id: string, data: { name?: string; description?: string }) {
    return this.prisma.building.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.building.delete({
      where: { id },
    });
  }
}
