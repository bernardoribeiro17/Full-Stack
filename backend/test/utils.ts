import { INestApplication } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { configurarApp } from '../src/app.setup';
import { PrismaService } from '../src/prisma/prisma.service';

export const SENHA = 'senha-de-teste-123';

/** Sobe a aplicação inteira (com banco de verdade), com a mesma configuração do main.ts. */
export async function criarApp(): Promise<NestExpressApplication> {
  const modulo = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = modulo.createNestApplication<NestExpressApplication>();
  configurarApp(app);
  await app.init();
  return app;
}

let ultimoIp = 0;
/** Um IP diferente a cada chamada, para simular clientes diferentes atrás do NGINX. */
export function novoIp(): string {
  ultimoIp++;
  return `10.${(ultimoIp >> 16) & 255}.${(ultimoIp >> 8) & 255}.${ultimoIp & 255}`;
}

export function emailAleatorio(): string {
  return `teste-${randomUUID()}@exemplo.com`;
}

export interface UsuarioTeste {
  id: string;
  email: string;
  token: string;
  /** Valor do header Set-Cookie com o refresh token. */
  cookie: string;
}

/** Pega o cookie do refresh token devolvido pela API (formato "refresh_token=valor"). */
export function cookieRefresh(res: request.Response): string {
  const cookies = ([] as string[]).concat(res.headers['set-cookie'] ?? []);
  const cookie = cookies.find((c) => c.startsWith('refresh_token='));
  if (!cookie) throw new Error('A resposta não trouxe o cookie refresh_token');
  return cookie.split(';')[0];
}

export async function registrar(app: INestApplication, nome = 'Pessoa de Teste'): Promise<UsuarioTeste> {
  const email = emailAleatorio();
  const res = await request(app.getHttpServer())
    .post('/api/auth/register')
    .set('X-Forwarded-For', novoIp())
    .send({ nome, email, senha: SENHA })
    .expect(201);
  return { id: res.body.usuario.id, email, token: res.body.accessToken, cookie: cookieRefresh(res) };
}

/** Cria um ADMIN direto no banco (como o seed faz) e faz login com ele. */
export async function criarAdmin(app: INestApplication): Promise<UsuarioTeste> {
  const email = emailAleatorio();
  await app.get(PrismaService).usuario.create({
    data: { nome: 'Admin de Teste', email, senhaHash: await bcrypt.hash(SENHA, 10), perfil: 'ADMIN' },
  });
  const res = await request(app.getHttpServer())
    .post('/api/auth/login')
    .set('X-Forwarded-For', novoIp())
    .send({ email, senha: SENHA })
    .expect(200);
  return { id: res.body.usuario.id, email, token: res.body.accessToken, cookie: cookieRefresh(res) };
}

/** Atalho para requisições autenticadas: `comoUsuario(app, ana).get('/api/tarefas')`. */
export function comoUsuario(app: INestApplication, usuario: UsuarioTeste) {
  const servidor = request(app.getHttpServer());
  const auth = `Bearer ${usuario.token}`;
  return {
    get: (url: string) => servidor.get(url).set('Authorization', auth),
    post: (url: string) => servidor.post(url).set('Authorization', auth),
    patch: (url: string) => servidor.patch(url).set('Authorization', auth),
    delete: (url: string) => servidor.delete(url).set('Authorization', auth),
  };
}
