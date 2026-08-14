import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { BoxService } from './box.service';
import { CreateBoxDto, UpdateBoxDto } from './dto/box.dto';
import { QrService } from '../qr/qr.service';

@Controller()
export class BoxController {
  constructor(
    private readonly boxService: BoxService,
    private readonly qrService: QrService,
  ) {}

  @Post('movings/:movingId/boxes')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  create(
    @Param('movingId', ParseUUIDPipe) movingId: string,
    @Body() dto: CreateBoxDto,
    @UploadedFile() photo: Express.Multer.File,
  ) {
    return this.boxService.create(movingId, dto, photo);
  }

  @Get('movings/:movingId/boxes')
  findAllByMoving(@Param('movingId', ParseUUIDPipe) movingId: string) {
    return this.boxService.findAllByMoving(movingId);
  }

  @Get('boxes/qr/:qrIdentifier')
  findByQr(@Param('qrIdentifier') qrIdentifier: string) {
    return this.boxService.findByQrIdentifier(qrIdentifier);
  }

  @Get('boxes/:id/qr.png')
  async getQrPng(@Param('id', ParseUUIDPipe) id: string) {
    return this.qrService.getPngStreamForBox(id);
  }

  @Get('boxes/:id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.boxService.findOne(id);
  }

  @Patch('boxes/:id')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateBoxDto,
    @UploadedFile() photo?: Express.Multer.File,
  ) {
    return this.boxService.update(id, dto, photo);
  }

  @Delete('boxes/:id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.boxService.remove(id);
  }
}
