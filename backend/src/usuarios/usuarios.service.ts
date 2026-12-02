import { Injectable } from '@nestjs/common';
import { Perfil } from '../auth/perfis';
import { PrismaService } from '../prisma/prisma.service';

/** Dados do usuário que podem sair na API. Nunca inclui a senha nem o hash dela. */
export interface UsuarioPublico {
  id: string;
  nome: string;
  email: string;
  perfil: Perfil;
}

@Injectable()
export class UsuariosService {
  constructor(private prisma: PrismaService) {}

  findByEmail(email: string) {
    return this.prisma.usuario.findUnique({ where: { email: email.trim().toLowerCase() } });
  }

  findById(id: string) {
    return this.prisma.usuario.findUnique({ where: { id } });
  }

  create(dados: { nome: string; email: string; senhaHash: string }) {
    return this.prisma.usuario.create({
      data: { nome: dados.nome.trim(), email: dados.email.trim().toLowerCase(), senhaHash: dados.senhaHash },
    });
  }

  publico(u: { id: string; nome: string; email: string; perfil: Perfil }): UsuarioPublico {
    return { id: u.id, nome: u.nome, email: u.email, perfil: u.perfil };
  }

  /** Lista de usuários para a área administrativa (somente ADMIN). */
  async listarTodos() {
    const usuarios = await this.prisma.usuario.findMany({
      orderBy: { criadoEm: 'asc' },
      select: { id: true, nome: true, email: true, perfil: true, criadoEm: true, _count: { select: { tarefas: true } } },
    });
    return usuarios.map(({ _count, criadoEm, ...u }) => ({
      ...u,
      criadoEm: criadoEm.toISOString(),
      totalTarefas: _count.tarefas,
    }));
  }
}
