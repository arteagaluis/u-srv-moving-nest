import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import request from 'supertest';
import { App } from 'supertest/types';
import { join } from 'path';
import { existsSync, mkdirSync, rmSync } from 'fs';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';

describe('Moving App API (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const uploadDir = join(process.cwd(), 'test-uploads');

  const tinyPng = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64',
  );

  beforeAll(async () => {
    process.env.UPLOAD_DIR = 'test-uploads';
    process.env.PUBLIC_APP_URL = 'http://localhost:3001';
    process.env.CORS_ORIGINS = 'http://localhost:3001';

    if (!existsSync(uploadDir)) {
      mkdirSync(uploadDir, { recursive: true });
    }

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        AppModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalFilters(new AllExceptionsFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    prisma = app.get(PrismaService);
    await prisma.photo.deleteMany();
    await prisma.box.deleteMany();
    await prisma.moving.deleteMany();
  });

  afterAll(async () => {
    await prisma.photo.deleteMany();
    await prisma.box.deleteMany();
    await prisma.moving.deleteMany();
    await app.close();
    if (existsSync(uploadDir)) {
      rmSync(uploadDir, { recursive: true, force: true });
    }
  });

  it('GET /health', async () => {
    await request(app.getHttpServer()).get('/health').expect(200).expect({
      status: 'ok',
    });
  });

  it('creates and gets a moving', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/movings')
      .send({
        name: 'Bogotá → Caracas',
        origin: 'Bogotá',
        destination: 'Caracas',
      })
      .expect(201);

    expect(createRes.body.id).toBeDefined();
    expect(createRes.body.name).toBe('Bogotá → Caracas');

    const getRes = await request(app.getHttpServer())
      .get(`/movings/${createRes.body.id}`)
      .expect(200);

    expect(getRes.body.origin).toBe('Bogotá');
    expect(getRes.body.destination).toBe('Caracas');
  });

  it('box CRUD + stable QR + lookup', async () => {
    const moving = await request(app.getHttpServer())
      .post('/movings')
      .send({
        name: 'Test Moving',
        origin: 'Bogotá',
        destination: 'Caracas',
      })
      .expect(201);

    const createBox = await request(app.getHttpServer())
      .post(`/movings/${moving.body.id}/boxes`)
      .field('description', 'Platos y vasos')
      .attach('photo', tinyPng, {
        filename: 'box.png',
        contentType: 'image/png',
      })
      .expect(201);

    expect(createBox.body.boxNumber).toBe(1);
    expect(createBox.body.qrIdentifier).toBeDefined();
    expect(createBox.body.photo.url).toMatch(/^\/uploads\//);
    expect(createBox.body.moving.origin).toBe('Bogotá');

    const qrIdentifier = createBox.body.qrIdentifier as string;
    const boxId = createBox.body.id as string;

    const getBox = await request(app.getHttpServer())
      .get(`/boxes/${boxId}`)
      .expect(200);
    expect(getBox.body.qrIdentifier).toBe(qrIdentifier);

    const byQr = await request(app.getHttpServer())
      .get(`/boxes/qr/${qrIdentifier}`)
      .expect(200);
    expect(byQr.body.id).toBe(boxId);
    expect(byQr.body.description).toBe('Platos y vasos');

    const qrPng = await request(app.getHttpServer())
      .get(`/boxes/${boxId}/qr.png`)
      .expect(200);
    expect(qrPng.headers['content-type']).toMatch(/image\/png/);

    const updated = await request(app.getHttpServer())
      .patch(`/boxes/${boxId}`)
      .field('description', 'Platos, vasos y sartén')
      .expect(200);

    expect(updated.body.description).toBe('Platos, vasos y sartén');
    expect(updated.body.qrIdentifier).toBe(qrIdentifier);

    await request(app.getHttpServer()).delete(`/boxes/${boxId}`).expect(200);

    await request(app.getHttpServer())
      .get(`/boxes/qr/${qrIdentifier}`)
      .expect(404);

    await request(app.getHttpServer())
      .get(`/boxes/qr/non-existent-qr`)
      .expect(404);
  });
});
