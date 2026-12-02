import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as cookieParser from 'cookie-parser';

/**
 * Configuração comum da aplicação, usada pelo main.ts e pelos testes e2e
 * (assim os testes rodam exatamente com as mesmas regras de produção).
 */
export function configurarApp(app: NestExpressApplication) {
  // Todas as rotas ficam em /api (ex.: /api/health, /api/auth/login), como no projeto da aula.
  // Assim o NGINX (produção) e o Vite (desenvolvimento) só precisam encaminhar /api para o backend.
  app.setGlobalPrefix('api');

  // Lê o cookie HttpOnly do refresh token.
  app.use(cookieParser());

  // Frontend e API ficam na mesma origem (o NGINX/Vite encaminha /api), então CORS normalmente não é necessário.
  // Defina CORS_ORIGIN só se o frontend for servido de outro endereço.
  const origens = process.env.CORS_ORIGIN?.split(',').map((o) => o.trim()).filter(Boolean);
  if (origens?.length) app.enableCors({ origin: origens, credentials: true });

  // Atrás do NGINX, todas as requisições chegam com o IP do NGINX. Sem isto, o limite de tentativas
  // de login seria um só para todos os usuários. TRUST_PROXY = quantos proxies há na frente da API
  // (1 no Docker Compose e no Kubernetes). Não ative se a API estiver exposta direto à internet:
  // o cliente poderia forjar o cabeçalho X-Forwarded-For e escapar do limite.
  const proxies = Number(process.env.TRUST_PROXY ?? 0);
  if (proxies > 0) app.set('trust proxy', proxies);

  // whitelist: descarta campos que não estão no DTO (ex.: alguém tentando enviar "perfil": "ADMIN").
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableShutdownHooks();
}
