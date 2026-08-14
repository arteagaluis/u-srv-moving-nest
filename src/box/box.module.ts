import { Module } from '@nestjs/common';
import { BoxController } from './box.controller';
import { BoxService } from './box.service';
import { PhotoModule } from '../photo/photo.module';
import { QrModule } from '../qr/qr.module';

@Module({
  imports: [PhotoModule, QrModule],
  controllers: [BoxController],
  providers: [BoxService],
  exports: [BoxService],
})
export class BoxModule {}
