import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { AlarmRulesService } from './alarm-rules.service';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@Controller('alarm-rules')
@UseGuards(AuthGuard('jwt'))
export class AlarmRulesController {
  constructor(private readonly alarmRulesService: AlarmRulesService) {}

  @Get()
  findAll(
    @Query('meterId') meterId?: string,
    @Query('enabled') enabled?: boolean,
  ) {
    return this.alarmRulesService.findAll({ meterId, enabled });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.alarmRulesService.findOne(id);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.admin, Role.energy_manager)
  create(
    @Body()
    data: {
      meterId: string;
      name: string;
      threshold: number;
      operator: string;
      enabled?: boolean;
    },
  ) {
    return this.alarmRulesService.create(data);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.admin, Role.energy_manager)
  update(
    @Param('id') id: string,
    @Body()
    data: {
      name?: string;
      threshold?: number;
      operator?: string;
      enabled?: boolean;
    },
  ) {
    return this.alarmRulesService.update(id, data);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(Role.admin)
  remove(@Param('id') id: string) {
    return this.alarmRulesService.remove(id);
  }
}
