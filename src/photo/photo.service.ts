import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  STORAGE_SERVICE,
  StorageService,
} from './storage/storage.interface';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

@Injectable()
export class PhotoService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(STORAGE_SERVICE) private readonly storage: StorageService,
  ) {}

  async attachToBox(boxId: string, file: Express.Multer.File) {
    this.assertValidImage(file);

    const existing = await this.prisma.photo.findUnique({ where: { boxId } });
    const stored = await this.storage.save(file);

    if (existing) {
      await this.storage.delete(existing.storageKey);
      return this.prisma.photo.update({
        where: { boxId },
        data: {
          storageKey: stored.storageKey,
          mimeType: stored.mimeType,
        },
      });
    }

    return this.prisma.photo.create({
      data: {
        boxId,
        storageKey: stored.storageKey,
        mimeType: stored.mimeType,
      },
    });
  }

  async removeForBox(boxId: string) {
    const photo = await this.prisma.photo.findUnique({ where: { boxId } });
    if (!photo) {
      return;
    }

    await this.storage.delete(photo.storageKey);
    await this.prisma.photo.delete({ where: { boxId } });
  }

  toPublic(photo: { storageKey: string; mimeType: string } | null) {
    if (!photo) {
      return null;
    }

    return {
      url: this.storage.getPublicUrl(photo.storageKey),
      mimeType: photo.mimeType,
    };
  }

  private assertValidImage(file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Photo is required');
    }
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      throw new BadRequestException(
        'Invalid input: photo must be jpeg, png, webp, or gif',
      );
    }
  }

  async ensurePhotoExists(boxId: string) {
    const photo = await this.prisma.photo.findUnique({ where: { boxId } });
    if (!photo) {
      throw new NotFoundException('Photo not found');
    }
    return photo;
  }
}
