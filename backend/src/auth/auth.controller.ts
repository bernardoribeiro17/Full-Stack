import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import { CookieOptions, Request, Response } from 'express';
import { AuthGuard, RequisicaoAutenticada } from './auth.guard';
import { AuthService, Sessao } from './auth.service';
import { LoginDto, RegisterDto } from './dto';

const COOKIE_REFRESH = 'refresh_token';
// Limite mais rígido no login e no cadastro, para dificultar tentativas de adivinhar senhas.
const LIMITE_LOGIN = { default: { ttl: 60_000, limit: 20 } };

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private config: ConfigService,
  ) {}

  @Throttle(LIMITE_LOGIN)
  @Post('register')
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    return this.responderSessao(await this.authService.register(dto), res);
  }

  @Throttle(LIMITE_LOGIN)
  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    return this.responderSessao(await this.authService.login(dto), res);
  }

  /** Rota protegida: sem token = 401; com token válido = 200 com os dados do usuário. */
  @Get('me')
  @UseGuards(AuthGuard)
  me(@Req() req: RequisicaoAutenticada) {
    return this.authService.me(req.user.sub);
  }

  /** Usa o refresh token (cookie HttpOnly) para obter um novo access token. */
  @Post('refresh')
  @HttpCode(200)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    try {
      return this.responderSessao(await this.authService.renovar(req.cookies?.[COOKIE_REFRESH]), res);
    } catch (e) {
      res.clearCookie(COOKIE_REFRESH, this.opcoesCookie());
      throw e;
    }
  }

  @Post('logout')
  @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.authService.logout(req.cookies?.[COOKIE_REFRESH]);
    res.clearCookie(COOKIE_REFRESH, this.opcoesCookie());
  }

  /** Corpo: { accessToken, usuario }. O refresh token vai só no cookie, que o JavaScript não consegue ler. */
  private responderSessao(sessao: Sessao, res: Response) {
    res.cookie(COOKIE_REFRESH, sessao.refreshToken, { ...this.opcoesCookie(), expires: sessao.refreshExpiraEm });
    return { accessToken: sessao.accessToken, usuario: sessao.usuario };
  }

  private opcoesCookie(): CookieOptions {
    return {
      httpOnly: true, // JavaScript da página não lê o cookie (protege contra roubo por XSS)
      sameSite: 'strict', // o navegador não envia o cookie em requisições vindas de outros sites (CSRF)
      secure: this.config.get('COOKIE_SECURE') === 'true', // em produção com HTTPS: true
      path: '/api/auth', // o cookie só é enviado para as rotas de autenticação
    };
  }
}
