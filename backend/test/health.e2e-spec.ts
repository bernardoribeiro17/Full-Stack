import { NestExpressApplication } from '@nestjs/platform-express';
import * as request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { criarApp } from './utils';

describe('Health checks', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await criarApp();
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('com o banco no ar, as duas rotas respondem ok', async () => {
    await request(app.getHttpServer()).get('/api/health').expect(200, { status: 'ok', banco: 'ok' });
    await request(app.getHttpServer()).get('/api/health/live').expect(200, { status: 'ok' });
  });

  it('com o banco fora do ar, só a prontidão falha (a liveness continua ok)', async () => {
    jest.spyOn(app.get(PrismaService), '$queryRaw').mockRejectedValue(new Error('banco caiu'));

    await request(app.getHttpServer()).get('/api/health').expect(503);
    await request(app.getHttpServer()).get('/api/health/live').expect(200, { status: 'ok' });
  });
});
