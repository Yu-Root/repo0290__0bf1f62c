import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { BuildingsModule } from './buildings/buildings.module';
import { MetersModule } from './meters/meters.module';
import { MeterReadingsModule } from './meter-readings/meter-readings.module';
import { AlarmRulesModule } from './alarm-rules/alarm-rules.module';
import { EnergyAlarmsModule } from './energy-alarms/energy-alarms.module';
import { MockMeterModule } from './mock-meter/mock-meter.module';
import { OverviewModule } from './overview/overview.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AuthModule,
    BuildingsModule,
    MetersModule,
    MeterReadingsModule,
    AlarmRulesModule,
    EnergyAlarmsModule,
    MockMeterModule,
    OverviewModule,
    HealthModule,
  ],
})
export class AppModule {}
