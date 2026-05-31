import { Module } from '@nestjs/common';
import { MockMeterProvider } from './mock-meter.service';
import { MockMeterController } from './mock-meter.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { MeterReadingsModule } from '../meter-readings/meter-readings.module';
import { AlarmRulesModule } from '../alarm-rules/alarm-rules.module';
import { EnergyAlarmsModule } from '../energy-alarms/energy-alarms.module';

@Module({
  imports: [
    PrismaModule,
    MeterReadingsModule,
    AlarmRulesModule,
    EnergyAlarmsModule,
  ],
  controllers: [MockMeterController],
  providers: [MockMeterProvider],
  exports: [MockMeterProvider],
})
export class MockMeterModule {}
