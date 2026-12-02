import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { UsuarioPublico, UsuariosService } from '../usuarios/usuarios.service';
import { LoginDto, RegisterDto } from './dto';
import { PayloadJwt } from './perfis';

// Código de erro do Prisma para violação de chave única (e-mail duplicado).
const PRISMA_UNIQUE = 'P2002';
const CUSTO_BCRYPT = 10;

export interface Sessao {
  accessToken: string;
  usuario: UsuarioPublico;
  /** Vai para o cookie HttpOnly (o controller tira do corpo da resposta). */
  refreshToken: string;
  refreshExpiraEm: Date;
}

/** O banco guarda só o hash do refresh token: se o banco vazar, os tokens não podem ser usados. */
function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class AuthService {
  constructor(
    private usuarios: UsuariosService,
    private jwt: JwtService,
    private prisma: PrismaService,
    private config: ConfigService,
  ) {}

  /** Cadastro público: sempre cria um CLIENTE (o ADMIN vem do seed). */
  async register(dto: RegisterDto): Promise<Sessao> {
    const existente = await this.usuarios.findByEmail(dto.email);
    if (existente) throw new ConflictException('E-mail já cadastrado');
    const senhaHash = await bcrypt.hash(dto.senha, CUSTO_BCRYPT);
    try {
      const usuario = await this.usuarios.create({ nome: dto.nome, email: dto.email, senhaHash });
      return this.criarSessao(usuario);
    } catch (e: any) {
      // Dois cadastros simultâneos com o mesmo e-mail: o banco barra o segundo.
      if (e?.code === PRISMA_UNIQUE) throw new ConflictException('E-mail já cadastrado');
      throw e;
    }
  }

  async login(dto: LoginDto): Promise<Sessao> {
    const usuario = await this.usuarios.findByEmail(dto.email);
    // Mesma resposta para e-mail inexistente e senha errada: não revela quais e-mails existem.
    const ok = usuario && (await bcrypt.compare(dto.senha, usuario.senhaHash));
    if (!usuario || !ok) throw new UnauthorizedException('Credenciais inválidas');
    return this.criarSessao(usuario);
  }

  /** Dados do usuário dono do token (GET /auth/me). */
  async me(usuarioId: string): Promise<UsuarioPublico> {
    const usuario = await this.usuarios.findById(usuarioId);
    if (!usuario) throw new UnauthorizedException('Usuário não existe mais');
    return this.usuarios.publico(usuario);
  }

  /**
   * POST /auth/refresh: troca um refresh token válido por um novo access token.
   * Rotação: o refresh token usado é revogado e um novo é emitido (cada um só serve uma vez).
   */
  async renovar(refreshToken: string | undefined): Promise<Sessao> {
    if (!refreshToken) throw new UnauthorizedException('Sessão expirada');
    const agora = new Date();
    const registro = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(refreshToken) },
      include: { usuario: true },
    });
    if (!registro || registro.revogadoEm || registro.expiraEm <= agora) {
      throw new UnauthorizedException('Sessão expirada');
    }
    // updateMany com revogadoEm: null garante que duas requisições simultâneas não usem o mesmo token.
    const { count } = await this.prisma.refreshToken.updateMany({
      where: { id: registro.id, revogadoEm: null },
      data: { revogadoEm: agora },
    });
    if (count !== 1) throw new UnauthorizedException('Sessão expirada');
    return this.criarSessao(registro.usuario);
  }

  /** POST /auth/logout: revoga o refresh token. O access token já emitido continua valendo até expirar. */
  async logout(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) return;
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: hashToken(refreshToken), revogadoEm: null },
      data: { revogadoEm: new Date() },
    });
  }

  private async criarSessao(usuario: { id: string; nome: string; email: string; perfil: PayloadJwt['perfil'] }): Promise<Sessao> {
    const payload: PayloadJwt = { sub: usuario.id, perfil: usuario.perfil };
    const accessToken = await this.jwt.signAsync(payload);

    const refreshToken = randomBytes(32).toString('base64url');
    const dias = Number(this.config.get('REFRESH_EXPIRES_DIAS') ?? 7);
    const refreshExpiraEm = new Date(Date.now() + dias * 86_400_000);
    await this.prisma.refreshToken.create({
      data: { tokenHash: hashToken(refreshToken), usuarioId: usuario.id, expiraEm: refreshExpiraEm },
    });

    return { accessToken, usuario: this.usuarios.publico(usuario), refreshToken, refreshExpiraEm };
  }
}
