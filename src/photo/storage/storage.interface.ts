export const STORAGE_SERVICE = Symbol('STORAGE_SERVICE');

export interface StoredFile {
  storageKey: string;
  mimeType: string;
}

export abstract class StorageService {
  abstract save(file: Express.Multer.File): Promise<StoredFile>;
  abstract delete(storageKey: string): Promise<void>;
  abstract getPublicUrl(storageKey: string): string;
}
