import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { MetersService } from './meters.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role, MeterType, MeterStatus } from '@prisma/client';

@Controller('meters')
@UseGuards(AuthGuard('jwt'))
export class MetersController {
  constructor(private readonly metersService: MetersService) {}

  @Get()
  findAll(
    @Query('buildingId') buildingId?: string,
    @Query('type') type?: MeterType,
    @Query('status') status?: MeterStatus,
  ) {
    return this.metersService.findAll({ buildingId, type, status });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.metersService.findOne(id);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.admin)
  create(
    @Body()
    data: {
      name: string;
      type: MeterType;
      serialNumber: string;
      buildingId: string;
      status?: MeterStatus;
      description?: string;
    },
  ) {
    return this.metersService.create(data);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.admin)
  update(
    @Param('id') id: string,
    @Body()
    data: {
      name?: string;
      type?: MeterType;
      serialNumber?: string;
      buildingId?: string;
      status?: MeterStatus;
      description?: string;
    },
  ) {
    return this.metersService.update(id, data);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.admin)
  remove(@Param('id') id: string) {
    return this.metersService.remove(id);
  }
}
