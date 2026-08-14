import { Injectable, NotFoundException, StreamableFile } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as QRCode from 'qrcode';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class QrService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  buildPayload(qrIdentifier: string): string {
    const baseUrl = this.config
      .get<string>('PUBLIC_APP_URL', 'http://localhost:3001')
      .replace(/\/$/, '');
    return `${baseUrl}/boxes/qr/${qrIdentifier}`;
  }

  async getPngStreamForBox(boxId: string): Promise<StreamableFile> {
    const box = await this.prisma.box.findUnique({
      where: { id: boxId },
      select: { qrIdentifier: true },
    });

    if (!box) {
      throw new NotFoundException('Box not found');
    }

    const payload = this.buildPayload(box.qrIdentifier);
    const buffer = await QRCode.toBuffer(payload, {
      type: 'png',
      width: 512,
      margin: 2,
    });

    return new StreamableFile(buffer, {
      type: 'image/png',
      disposition: `inline; filename="box-${box.qrIdentifier}.png"`,
    });
  }
}
