
import { Module } from '@nestjs/common';
import { FaultLabController } from './fault-lab.controller';
import { FaultLabService } from './fault-lab.service';

@Module({
  controllers: [FaultLabController],
  providers: [FaultLabService],
})
export class FaultLabModule {}
