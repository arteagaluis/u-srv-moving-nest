import { PhotoService } from '../photo/photo.service';

type PhotoEntity = {
  storageKey: string;
  mimeType: string;
} | null;

type MovingEntity = {
  id: string;
  name: string;
  origin: string;
  destination: string;
};

type BoxEntity = {
  id: string;
  boxNumber: number;
  description: string;
  qrIdentifier: string;
  createdAt: Date;
  updatedAt: Date;
  photo?: PhotoEntity;
  moving?: MovingEntity;
};

export function mapBoxResponse(
  box: BoxEntity,
  photoService: PhotoService,
) {
  return {
    id: box.id,
    boxNumber: box.boxNumber,
    description: box.description,
    qrIdentifier: box.qrIdentifier,
    createdAt: box.createdAt,
    updatedAt: box.updatedAt,
    photo: photoService.toPublic(box.photo ?? null),
    moving: box.moving
      ? {
          id: box.moving.id,
          name: box.moving.name,
          origin: box.moving.origin,
          destination: box.moving.destination,
        }
      : undefined,
  };
}
