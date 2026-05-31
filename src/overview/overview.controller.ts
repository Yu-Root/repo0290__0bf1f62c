import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { OverviewService } from './overview.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('overview')
@UseGuards(AuthGuard('jwt'))
export class OverviewController {
  constructor(private readonly overviewService: OverviewService) {}

  @Get('stats')
  getOverviewStats() {
    return this.overviewService.getOverviewStats();
  }

  @Get('meter-status')
  getMeterStatusCounts() {
    return this.overviewService.getMeterStatusCounts();
  }

  @Get('recent-alarms')
  getRecentAlarms(@Query('limit') limit?: number) {
    return this.overviewService.getRecentAlarms(limit ? Number(limit) : 10);
  }
}
