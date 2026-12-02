import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { CHAVE_PERFIS, PayloadJwt, Perfil } from './perfis';

/** Requisição depois de passar pelo AuthGuard: o payload do JWT fica em req.user. */
export interface RequisicaoAutenticada extends Request {
  user: PayloadJwt;
}

/**
 * Roda ANTES do controller (autenticação + autorização):
 *  1. Lê o Bearer token do header Authorization.
 *  2. Verifica assinatura e expiração. Falhou: 401 Unauthorized.
 *  3. Anexa o usuário (payload) à requisição.
 *  4. Se a rota usa @Perfis(...), confere o perfil. Sem permissão: 403 Forbidden.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private jwt: JwtService,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<RequisicaoAutenticada>();
    const [tipo, token] = req.headers.authorization?.split(' ') ?? [];
    if (tipo !== 'Bearer' || !token) throw new UnauthorizedException('Token ausente');

    try {
      req.user = await this.jwt.verifyAsync<PayloadJwt>(token);
    } catch {
      throw new UnauthorizedException('Token inválido ou expirado');
    }

    const perfis = this.reflector.getAllAndOverride<Perfil[] | undefined>(CHAVE_PERFIS, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (perfis?.length && !perfis.includes(req.user.perfil)) {
      throw new ForbiddenException('Seu perfil não tem permissão para esta operação');
    }
    return true;
  }
}
