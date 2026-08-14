import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { HealthModule } from './health/health.module';
import { MovingModule } from './moving/moving.module';
import { BoxModule } from './box/box.module';
import { PhotoModule } from './photo/photo.module';
import { QrModule } from './qr/qr.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    HealthModule,
    MovingModule,
    BoxModule,
    PhotoModule,
    QrModule,
  ],
})
export class AppModule {}
