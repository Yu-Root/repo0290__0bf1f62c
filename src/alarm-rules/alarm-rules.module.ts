import { Module } from '@nestjs/common';
import { AlarmRulesService } from './alarm-rules.service';
import { AlarmRulesController } from './alarm-rules.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [AlarmRulesController],
  providers: [AlarmRulesService],
  exports: [AlarmRulesService],
})
export class AlarmRulesModule {}
