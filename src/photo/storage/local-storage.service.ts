import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import { extname, join } from 'path';
import { promises as fs } from 'fs';
import { StorageService, StoredFile } from './storage.interface';

@Injectable()
export class LocalStorageService extends StorageService {
  private readonly uploadDir: string;

  constructor(private readonly config: ConfigService) {
    super();
    this.uploadDir = this.config.get<string>('UPLOAD_DIR', 'uploads');
  }

  async save(file: Express.Multer.File): Promise<StoredFile> {
    const dir = join(process.cwd(), this.uploadDir);
    await fs.mkdir(dir, { recursive: true });

    const ext = extname(file.originalname) || this.extensionFromMime(file.mimetype);
    const storageKey = `${randomUUID()}${ext}`;
    await fs.writeFile(join(dir, storageKey), file.buffer);

    return {
      storageKey,
      mimeType: file.mimetype,
    };
  }

  async delete(storageKey: string): Promise<void> {
    const filePath = join(process.cwd(), this.uploadDir, storageKey);
    try {
      await fs.unlink(filePath);
    } catch (error: unknown) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        (error as { code: string }).code === 'ENOENT'
      ) {
        return;
      }
      throw error;
    }
  }

  getPublicUrl(storageKey: string): string {
    return `/uploads/${storageKey}`;
  }

  private extensionFromMime(mimeType: string): string {
    switch (mimeType) {
      case 'image/jpeg':
        return '.jpg';
      case 'image/png':
        return '.png';
      case 'image/webp':
        return '.webp';
      case 'image/gif':
        return '.gif';
      default:
        return '';
    }
  }
}
