import { Module } from '@nestjs/common';
import { LocalStorageService } from './storage/local-storage.service';
import { STORAGE_SERVICE } from './storage/storage.interface';
import { PhotoService } from './photo.service';

@Module({
  providers: [
    PhotoService,
    LocalStorageService,
    {
      provide: STORAGE_SERVICE,
      useExisting: LocalStorageService,
    },
  ],
  exports: [PhotoService, STORAGE_SERVICE],
})
export class PhotoModule {}
