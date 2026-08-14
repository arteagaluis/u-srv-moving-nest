# Moving App — Backend

API NestJS del MVP: mudanzas, cajas, fotos y QR.

## Requisitos

- Node.js 20+
- Docker (PostgreSQL del proyecto)
- npm

## Arranque rápido

### 1. PostgreSQL

Desde esta carpeta:

```bash
docker compose up -d
```

Postgres queda en `localhost:5433` (usuario/password/db: `moving` / `moving` / `moving_app`).

> El puerto host es **5433** para no chocar con un Postgres local en 5432.

### 2. Variables de entorno

```bash
cp .env.example .env
```

Variables principales:

| Variable | Descripción |
|----------|-------------|
| `DATABASE_URL` | Conexión Prisma/PostgreSQL |
| `PORT` | Puerto HTTP (default `3000`) |
| `PUBLIC_APP_URL` | Base URL que se codifica dentro del QR (frontend) |
| `UPLOAD_DIR` | Carpeta local de fotos (default `uploads`) |
| `CORS_ORIGINS` | Orígenes permitidos, separados por coma |

### 3. Prisma

```bash
npm install
npx prisma generate
npx prisma migrate deploy
```

En desarrollo:

```bash
npx prisma migrate dev
```

### 4. API

```bash
npm run start:dev
```

Health: `GET http://localhost:3000/health`

## Endpoints principales

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/health` | Health check |
| POST/GET | `/movings` | Crear / listar mudanzas |
| GET/PATCH/DELETE | `/movings/:id` | Detalle / editar / borrar |
| POST/GET | `/movings/:movingId/boxes` | Crear caja (multipart) / listar |
| GET/PATCH/DELETE | `/boxes/:id` | Detalle / editar / borrar |
| GET | `/boxes/qr/:qrIdentifier` | Consulta por identificador QR |
| GET | `/boxes/:id/qr.png` | Imagen PNG del QR |
| GET | `/uploads/:file` | Servir foto local |

Crear caja (multipart):

- campo `description` (texto)
- campo `photo` (archivo imagen)

## Flujo de prueba rápido

```bash
# Crear mudanza
curl -X POST http://localhost:3000/movings \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Bogotá → Caracas\",\"origin\":\"Bogotá\",\"destination\":\"Caracas\"}"

# Crear caja (reemplaza MOVING_ID)
curl -X POST http://localhost:3000/movings/MOVING_ID/boxes \
  -F "description=Platos y vasos" \
  -F "photo=@./foto.png"

# Consultar por QR (reemplaza QR_ID)
curl http://localhost:3000/boxes/qr/QR_ID

# Descargar QR PNG
curl -o box-qr.png http://localhost:3000/boxes/BOX_ID/qr.png
```

## Tests

```bash
npm run test:e2e
```

Requiere Postgres corriendo con la migración aplicada.

## Notas de diseño

- `qrIdentifier` es un UUID estable; no cambia al editar la caja.
- El PNG del QR codifica `{PUBLIC_APP_URL}/boxes/qr/{qrIdentifier}` (no embebe descripción ni foto).
- Fotos en disco local vía `StorageService` (sustituible por object storage después).
- Sin autenticación en el MVP.
