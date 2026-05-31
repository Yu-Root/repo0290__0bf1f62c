import { Module } from '@nestjs/common';
import { OverviewService } from './overview.service';
import { OverviewController } from './overview.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { EnergyAlarmsModule } from '../energy-alarms/energy-alarms.module';
import { MeterReadingsModule } from '../meter-readings/meter-readings.module';

@Module({
  imports: [PrismaModule, EnergyAlarmsModule, MeterReadingsModule],
  controllers: [OverviewController],
  providers: [OverviewService],
  exports: [OverviewService],
})
export class OverviewModule {}
