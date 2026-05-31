import { Controller, Post, Body } from '@nestjs/common';
import { MockMeterProvider } from './mock-meter.service';

@Controller('mock-meter')
export class MockMeterController {
  constructor(private readonly mockMeterProvider: MockMeterProvider) {}

  @Post('submit')
  async submitReading(
    @Body()
    data: {
      serialNumber: string;
      value: number;
      timestamp?: string;
    },
  ) {
    const timestamp = data.timestamp ? new Date(data.timestamp) : undefined;
    return this.mockMeterProvider.submitReading(
      data.serialNumber,
      data.value,
      timestamp,
    );
  }

  @Post('batch-submit')
  async submitBatchReadings(
    @Body()
    readings: Array<{
      serialNumber: string;
      value: number;
      timestamp?: string;
    }>,
  ) {
    const processedReadings = readings.map((r) => ({
      ...r,
      timestamp: r.timestamp ? new Date(r.timestamp) : undefined,
    }));
    return this.mockMeterProvider.submitBatchReadings(processedReadings);
  }
}
