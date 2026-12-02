import { JwtService } from '@nestjs/jwt';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as request from 'supertest';
import { SENHA, comoUsuario, cookieRefresh, criarAdmin, criarApp, emailAleatorio, novoIp, registrar } from './utils';

describe('Autenticação (JWT)', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await criarApp();
  });

  afterAll(async () => {
    await app.close();
  });

  const api = () => request(app.getHttpServer());

  describe('POST /api/auth/register', () => {
    it('cria a conta como CLIENTE, devolve accessToken + usuario e nunca devolve a senha', async () => {
      const email = emailAleatorio();
      const res = await api()
        .post('/api/auth/register')
        .set('X-Forwarded-For', novoIp())
        .send({ nome: '  Ana  ', email: `  ${email.toUpperCase()}  `, senha: SENHA })
        .expect(201);

      expect(res.body.accessToken).toEqual(expect.any(String));
      expect(res.body.usuario).toEqual({ id: expect.any(String), nome: 'Ana', email, perfil: 'CLIENTE' });
      expect(JSON.stringify(res.body)).not.toContain(SENHA);
      expect(res.body.usuario).not.toHaveProperty('senhaHash');
      expect(res.body).not.toHaveProperty('refreshToken'); // o refresh token vai só no cookie
    });

    it('não deixa ninguém se cadastrar como ADMIN enviando "perfil" no corpo', async () => {
      const res = await api()
        .post('/api/auth/register')
        .set('X-Forwarded-For', novoIp())
        .send({ nome: 'Espertinho', email: emailAleatorio(), senha: SENHA, perfil: 'ADMIN' })
        .expect(201);
      expect(res.body.usuario.perfil).toBe('CLIENTE');
    });

    it('recusa e-mail já cadastrado, mesmo com letras maiúsculas', async () => {
      const { email } = await registrar(app);
      const res = await api()
        .post('/api/auth/register')
        .set('X-Forwarded-For', novoIp())
        .send({ nome: 'Outra pessoa', email: email.toUpperCase(), senha: SENHA })
        .expect(409);
      expect(res.body.message).toBe('E-mail já cadastrado');
    });

    it.each([
      [{ nome: 'Ana', email: 'nao-e-email', senha: SENHA }, 'E-mail inválido'],
      [{ nome: 'Ana', email: emailAleatorio(), senha: '123' }, 'A senha deve ter pelo menos 6 caracteres'],
      [{ nome: '   ', email: emailAleatorio(), senha: SENHA }, 'Informe o nome'],
    ])('valida os dados enviados (%j)', async (corpo, mensagem) => {
      const res = await api().post('/api/auth/register').set('X-Forwarded-For', novoIp()).send(corpo).expect(400);
      expect(res.body.message).toContain(mensagem);
    });
  });

  describe('POST /api/auth/login', () => {
    it('entra com e-mail e senha corretos (o e-mail não diferencia maiúsculas)', async () => {
      const usuario = await registrar(app);
      const res = await api()
        .post('/api/auth/login')
        .set('X-Forwarded-For', novoIp())
        .send({ email: usuario.email.toUpperCase(), senha: SENHA })
        .expect(200);
      expect(res.body.usuario.id).toBe(usuario.id);
      expect(res.body.accessToken).toEqual(expect.any(String));
    });

    it('o JWT carrega só sub, perfil e expiração (nada de senha)', async () => {
      const usuario = await registrar(app);
      const payload = new JwtService().decode(usuario.token);
      expect(Object.keys(payload).sort()).toEqual(['exp', 'iat', 'perfil', 'sub']);
      expect(payload).toMatchObject({ sub: usuario.id, perfil: 'CLIENTE' });
    });

    it('dá a mesma resposta (401) para senha errada e para e-mail inexistente', async () => {
      const { email } = await registrar(app);
      const senhaErrada = await api()
        .post('/api/auth/login')
        .set('X-Forwarded-For', novoIp())
        .send({ email, senha: 'senha-errada' })
        .expect(401);
      const emailInexistente = await api()
        .post('/api/auth/login')
        .set('X-Forwarded-For', novoIp())
        .send({ email: emailAleatorio(), senha: SENHA })
        .expect(401);
      expect(senhaErrada.body.message).toBe('Credenciais inválidas');
      expect(emailInexistente.body.message).toBe('Credenciais inválidas');
    });

    it('recusa senha vazia com 400 (validação no backend)', async () => {
      await api().post('/api/auth/login').set('X-Forwarded-For', novoIp()).send({ email: emailAleatorio(), senha: '' }).expect(400);
    });

    it('o cookie do refresh token é HttpOnly, SameSite=Strict e restrito a /api/auth', async () => {
      const usuario = await registrar(app);
      const res = await api().post('/api/auth/login').set('X-Forwarded-For', novoIp()).send({ email: usuario.email, senha: SENHA });
      const cookie = ([] as string[]).concat(res.headers['set-cookie']).find((c) => c.startsWith('refresh_token='))!;
      expect(cookie).toContain('HttpOnly');
      expect(cookie).toContain('SameSite=Strict');
      expect(cookie).toContain('Path=/api/auth');
    });
  });

  // Laboratório da aula: GET /auth/me sem token → 401; com token → 200; token alterado → 401.
  describe('GET /api/auth/me (rota protegida pelo AuthGuard)', () => {
    it('sem token: 401', async () => {
      await api().get('/api/auth/me').expect(401);
    });

    it('com token válido: 200 com os dados do usuário', async () => {
      const usuario = await registrar(app, 'Bia');
      const res = await comoUsuario(app, usuario).get('/api/auth/me').expect(200);
      expect(res.body).toEqual({ id: usuario.id, nome: 'Bia', email: usuario.email, perfil: 'CLIENTE' });
    });

    it('token com 1 caractere alterado: 401', async () => {
      const usuario = await registrar(app);
      const meio = Math.floor(usuario.token.length / 2);
      const trocado = usuario.token[meio] === 'a' ? 'b' : 'a';
      const alterado = usuario.token.slice(0, meio) + trocado + usuario.token.slice(meio + 1);
      await api().get('/api/auth/me').set('Authorization', `Bearer ${alterado}`).expect(401);
    });

    it('token que não é JWT: 401', async () => {
      await api().get('/api/auth/me').set('Authorization', 'Bearer isto-nao-e-um-jwt').expect(401);
    });

    it('token assinado com outro segredo (ex.: alguém tentando virar ADMIN): 401', async () => {
      const usuario = await registrar(app);
      const falsificado = new JwtService({ secret: 'outro-segredo' }).sign({ sub: usuario.id, perfil: 'ADMIN' });
      await api().get('/api/usuarios').set('Authorization', `Bearer ${falsificado}`).expect(401);
    });

    it('token expirado: 401', async () => {
      const usuario = await registrar(app);
      const expirado = new JwtService({ secret: process.env.JWT_SECRET }).sign({
        sub: usuario.id,
        perfil: 'CLIENTE',
        exp: Math.floor(Date.now() / 1000) - 60,
      });
      await api().get('/api/auth/me').set('Authorization', `Bearer ${expirado}`).expect(401);
    });
  });

  describe('autorização por perfil (GET /api/usuarios, só ADMIN)', () => {
    it('sem token: 401', async () => {
      await api().get('/api/usuarios').expect(401);
    });

    it('CLIENTE com token válido: 403', async () => {
      const cliente = await registrar(app);
      const res = await comoUsuario(app, cliente).get('/api/usuarios').expect(403);
      expect(res.body.message).toBe('Seu perfil não tem permissão para esta operação');
    });

    it('ADMIN: 200, sem expor senha', async () => {
      const admin = await criarAdmin(app);
      const res = await comoUsuario(app, admin).get('/api/usuarios').expect(200);
      const eu = res.body.find((u: { id: string }) => u.id === admin.id);
      expect(eu).toMatchObject({ email: admin.email, perfil: 'ADMIN', totalTarefas: 0 });
      expect(JSON.stringify(res.body)).not.toMatch(/senha/i);
    });
  });

  describe('refresh token (cookie HttpOnly)', () => {
    it('troca o refresh token por um novo access token e faz rotação', async () => {
      const usuario = await registrar(app);
      const res = await api().post('/api/auth/refresh').set('Cookie', usuario.cookie).expect(200);
      expect(res.body.accessToken).toEqual(expect.any(String));
      expect(res.body.usuario.id).toBe(usuario.id);

      const novoCookie = cookieRefresh(res);
      expect(novoCookie).not.toBe(usuario.cookie);
      // O novo access token funciona.
      await api().get('/api/auth/me').set('Authorization', `Bearer ${res.body.accessToken}`).expect(200);
      // O refresh token antigo já foi usado: não vale mais.
      await api().post('/api/auth/refresh').set('Cookie', usuario.cookie).expect(401);
      // O novo vale.
      await api().post('/api/auth/refresh').set('Cookie', novoCookie).expect(200);
    });

    it('sem cookie ou com cookie inventado: 401', async () => {
      await api().post('/api/auth/refresh').expect(401);
      await api().post('/api/auth/refresh').set('Cookie', 'refresh_token=inventado').expect(401);
    });

    it('depois do logout o refresh token é revogado', async () => {
      const usuario = await registrar(app);
      await api().post('/api/auth/logout').set('Cookie', usuario.cookie).expect(204);
      await api().post('/api/auth/refresh').set('Cookie', usuario.cookie).expect(401);
    });
  });

  // A API fica atrás do NGINX, que acrescenta o IP real do cliente no X-Forwarded-For.
  describe('limite de tentativas de login (atrás do proxy)', () => {
    const LIMITE = 20; // ver LIMITE_LOGIN no AuthController

    async function tentarLogin(xForwardedFor: string) {
      return api().post('/api/auth/login').set('X-Forwarded-For', xForwardedFor).send({ email: emailAleatorio(), senha: 'x' });
    }

    it('bloqueia o cliente que passou do limite, mas não os outros', async () => {
      const atacante = novoIp();
      for (let i = 0; i < LIMITE; i++) {
        expect((await tentarLogin(atacante)).status).toBe(401);
      }
      expect((await tentarLogin(atacante)).status).toBe(429);

      // Outro cliente, passando pelo mesmo NGINX, continua conseguindo tentar.
      expect((await tentarLogin(novoIp())).status).toBe(401);
    });

    it('não deixa o cliente escapar do limite forjando o X-Forwarded-For', async () => {
      const atacante = novoIp();
      for (let i = 0; i < LIMITE; i++) {
        // O cliente manda um IP inventado; o NGINX acrescenta o IP real no fim da lista.
        expect((await tentarLogin(`${novoIp()}, ${atacante}`)).status).toBe(401);
      }
      expect((await tentarLogin(`${novoIp()}, ${atacante}`)).status).toBe(429);
    });
  });
});
