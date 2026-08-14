import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMovingDto } from './dto/create-moving.dto';
import { UpdateMovingDto } from './dto/update-moving.dto';

@Injectable()
export class MovingService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateMovingDto) {
    return this.prisma.moving.create({
      data: {
        name: dto.name,
        origin: dto.origin,
        destination: dto.destination,
      },
    });
  }

  findAll() {
    return this.prisma.moving.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { boxes: true } } },
    });
  }

  async findOne(id: string) {
    const moving = await this.prisma.moving.findUnique({
      where: { id },
      include: {
        boxes: {
          orderBy: { boxNumber: 'asc' },
          include: { photo: true },
        },
      },
    });

    if (!moving) {
      throw new NotFoundException('Moving not found');
    }

    return moving;
  }

  async update(id: string, dto: UpdateMovingDto) {
    await this.ensureExists(id);
    return this.prisma.moving.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    await this.ensureExists(id);
    await this.prisma.moving.delete({ where: { id } });
    return { deleted: true };
  }

  private async ensureExists(id: string) {
    const exists = await this.prisma.moving.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException('Moving not found');
    }
  }
}
