import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { PhotoService } from '../photo/photo.service';
import { CreateBoxDto, UpdateBoxDto } from './dto/box.dto';
import { mapBoxResponse } from './box.mapper';

@Injectable()
export class BoxService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly photoService: PhotoService,
  ) {}

  async create(
    movingId: string,
    dto: CreateBoxDto,
    file: Express.Multer.File,
  ) {
    await this.ensureMovingExists(movingId);

    if (!file) {
      throw new BadRequestException('Photo is required');
    }

    const aggregate = await this.prisma.box.aggregate({
      where: { movingId },
      _max: { boxNumber: true },
    });
    const boxNumber = (aggregate._max.boxNumber ?? 0) + 1;
    const qrIdentifier = randomUUID();

    const box = await this.prisma.box.create({
      data: {
        movingId,
        description: dto.description,
        boxNumber,
        qrIdentifier,
      },
    });

    await this.photoService.attachToBox(box.id, file);

    return this.findOne(box.id);
  }

  async findAllByMoving(movingId: string) {
    await this.ensureMovingExists(movingId);

    const boxes = await this.prisma.box.findMany({
      where: { movingId },
      orderBy: { boxNumber: 'asc' },
      include: {
        photo: true,
        moving: true,
      },
    });

    return boxes.map((box) => mapBoxResponse(box, this.photoService));
  }

  async findOne(id: string) {
    const box = await this.prisma.box.findUnique({
      where: { id },
      include: {
        photo: true,
        moving: true,
      },
    });

    if (!box) {
      throw new NotFoundException('Box not found');
    }

    return mapBoxResponse(box, this.photoService);
  }

  async findByQrIdentifier(qrIdentifier: string) {
    const box = await this.prisma.box.findUnique({
      where: { qrIdentifier },
      include: {
        photo: true,
        moving: true,
      },
    });

    if (!box) {
      throw new NotFoundException('QR identifier not found');
    }

    return mapBoxResponse(box, this.photoService);
  }

  async update(
    id: string,
    dto: UpdateBoxDto,
    file?: Express.Multer.File,
  ) {
    const existing = await this.prisma.box.findUnique({
      where: { id },
      select: { id: true, qrIdentifier: true },
    });

    if (!existing) {
      throw new NotFoundException('Box not found');
    }

    if (dto.description !== undefined) {
      await this.prisma.box.update({
        where: { id },
        data: { description: dto.description },
      });
    }

    if (file) {
      await this.photoService.attachToBox(id, file);
    }

    const updated = await this.findOne(id);
    if (updated.qrIdentifier !== existing.qrIdentifier) {
      // Defensive: qrIdentifier must never change on update
      throw new BadRequestException('QR identifier integrity error');
    }

    return updated;
  }

  async remove(id: string) {
    const box = await this.prisma.box.findUnique({
      where: { id },
      include: { photo: true },
    });

    if (!box) {
      throw new NotFoundException('Box not found');
    }

    if (box.photo) {
      await this.photoService.removeForBox(id);
    }

    await this.prisma.box.delete({ where: { id } });
    return { deleted: true };
  }

  private async ensureMovingExists(movingId: string) {
    const moving = await this.prisma.moving.findUnique({
      where: { id: movingId },
      select: { id: true },
    });
    if (!moving) {
      throw new NotFoundException('Moving not found');
    }
  }
}
