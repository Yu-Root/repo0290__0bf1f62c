import { Controller, Get, Post, Body, Patch, Param, Query, UseGuards, Request } from '@nestjs/common';
import { EnergyAlarmsService } from './energy-alarms.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role, AlarmStatus } from '@prisma/client';

@Controller('energy-alarms')
@UseGuards(AuthGuard('jwt'))
export class EnergyAlarmsController {
  constructor(private readonly energyAlarmsService: EnergyAlarmsService) {}

  @Get()
  findAll(
    @Query('meterId') meterId?: string,
    @Query('status') status?: AlarmStatus,
    @Query('ruleId') ruleId?: string,
  ) {
    return this.energyAlarmsService.findAll({ meterId, status, ruleId });
  }

  @Get('count/open')
  countOpenAlarms() {
    return this.energyAlarmsService.countOpenAlarms();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.energyAlarmsService.findOne(id);
  }

  @Patch(':id/close')
  @UseGuards(RolesGuard)
  @Roles(Role.admin, Role.energy_manager)
  closeAlarm(@Param('id') id: string, @Request() req) {
    return this.energyAlarmsService.closeAlarm(id, req.user.userId);
  }
}
