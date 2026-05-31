import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { MeterReadingsService } from './meter-readings.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('meter-readings')
@UseGuards(AuthGuard('jwt'))
export class MeterReadingsController {
  constructor(private readonly meterReadingsService: MeterReadingsService) {}

  @Get('meter/:meterId')
  findByMeterId(
    @Param('meterId') meterId: string,
    @Query('startTime') startTime?: string,
    @Query('endTime') endTime?: string,
    @Query('limit') limit?: number,
  ) {
    const options: any = {};
    
    if (startTime) {
      options.startTime = new Date(startTime);
    }
    if (endTime) {
      options.endTime = new Date(endTime);
    }
    if (limit) {
      options.limit = Number(limit);
    }

    return this.meterReadingsService.findByMeterId(meterId, options);
  }

  @Get('meter/:meterId/latest')
  findLatestByMeterId(@Param('meterId') meterId: string) {
    return this.meterReadingsService.findLatestByMeterId(meterId);
  }

  @Get('meter/:meterId/today-total')
  getTodayTotalByMeterId(@Param('meterId') meterId: string) {
    return this.meterReadingsService.getTodayTotalByMeterId(meterId);
  }
}
