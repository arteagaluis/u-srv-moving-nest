import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { MovingService } from './moving.service';
import { CreateMovingDto } from './dto/create-moving.dto';
import { UpdateMovingDto } from './dto/update-moving.dto';

@Controller('movings')
export class MovingController {
  constructor(private readonly movingService: MovingService) {}

  @Post()
  create(@Body() dto: CreateMovingDto) {
    return this.movingService.create(dto);
  }

  @Get()
  findAll() {
    return this.movingService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.movingService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMovingDto,
  ) {
    return this.movingService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.movingService.remove(id);
  }
}
