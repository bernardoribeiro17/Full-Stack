import { SetMetadata } from '@nestjs/common';

export type Perfil = 'CLIENTE' | 'ADMIN';

/** Conteúdo do JWT de acesso: só o necessário para identificar a sessão (nada de senha ou dados sensíveis). */
export interface PayloadJwt {
  sub: string; // id do usuário
  perfil: Perfil;
  iat?: number;
  exp?: number;
}

export const CHAVE_PERFIS = 'perfis';

/**
 * Restringe a rota a alguns perfis. Ex.: @Perfis('ADMIN').
 * Quem verifica é o AuthGuard: token válido mas perfil sem permissão = 403 Forbidden.
 */
export const Perfis = (...perfis: Perfil[]) => SetMetadata(CHAVE_PERFIS, perfis);
