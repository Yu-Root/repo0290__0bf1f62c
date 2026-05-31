import { Module } from '@nestjs/common';
import { EnergyAlarmsService } from './energy-alarms.service';
import { EnergyAlarmsController } from './energy-alarms.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [EnergyAlarmsController],
  providers: [EnergyAlarmsService],
  exports: [EnergyAlarmsService],
})
export class EnergyAlarmsModule {}
