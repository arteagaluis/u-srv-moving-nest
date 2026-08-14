import { Module } from '@nestjs/common';
import { MovingController } from './moving.controller';
import { MovingService } from './moving.service';

@Module({
  controllers: [MovingController],
  providers: [MovingService],
  exports: [MovingService],
})
export class MovingModule {}
