import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MeterReadingsService } from '../meter-readings/meter-readings.service';
import { AlarmRulesService } from '../alarm-rules/alarm-rules.service';
import { EnergyAlarmsService } from '../energy-alarms/energy-alarms.service';
import { MeterStatus } from '@prisma/client';

@Injectable()
export class MockMeterProvider {
  constructor(
    private prisma: PrismaService,
    private meterReadingsService: MeterReadingsService,
    private alarmRulesService: AlarmRulesService,
    private energyAlarmsService: EnergyAlarmsService,
  ) {}

  async submitReading(serialNumber: string, value: number, timestamp?: Date) {
    const meter = await this.prisma.meter.findUnique({
      where: { serialNumber },
      include: {
        alarmRules: {
          where: { enabled: true },
        },
      },
    });

    if (!meter) {
      throw new NotFoundException(`仪表 ${serialNumber} 不存在`);
    }

    if (meter.status !== MeterStatus.active) {
      throw new BadRequestException(`仪表 ${serialNumber} 状态为 ${meter.status}，无法上报读数`);
    }

    const reading = await this.meterReadingsService.create({
      meterId: meter.id,
      value,
      timestamp,
    });

    const createdAlarms = [];
    for (const rule of meter.alarmRules) {
      const isOverThreshold = await this.alarmRulesService.checkThreshold(rule, value);
      
      if (isOverThreshold) {
        const hasOpenAlarm = await this.energyAlarmsService.hasOpenAlarm(meter.id, rule.id);
        
        if (!hasOpenAlarm) {
          const alarm = await this.energyAlarmsService.create({
            meterId: meter.id,
            ruleId: rule.id,
            readingValue: value,
            threshold: rule.threshold,
            message: `仪表 ${meter.name} 读数 ${value} ${rule.operator} 阈值 ${rule.threshold}`,
          });
          createdAlarms.push(alarm);
        }
      }
    }

    return {
      reading,
      createdAlarms,
    };
  }

  async submitBatchReadings(readings: Array<{
    serialNumber: string;
    value: number;
    timestamp?: Date;
  }>) {
    const results = [];
    
    for (const reading of readings) {
      try {
        const result = await this.submitReading(
          reading.serialNumber,
          reading.value,
          reading.timestamp,
        );
        results.push({
          success: true,
          serialNumber: reading.serialNumber,
          ...result,
        });
      } catch (error) {
        results.push({
          success: false,
          serialNumber: reading.serialNumber,
          error: error.message,
        });
      }
    }
    
    return results;
  }
}
