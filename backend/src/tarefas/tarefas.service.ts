import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AtualizarTarefaDto } from './dto/atualizar-tarefa.dto';
import { CriarTarefaDto } from './dto/criar-tarefa.dto';
import { Tarefa, TaskPriority, TaskStatus } from './tarefa.entity';

// Converte 'AAAA-MM-DD' (ou ISO completo) em Date à meia-noite UTC, que é o que a coluna DATE guarda.
// Usa só os 10 primeiros caracteres para o fuso do cliente nunca "empurrar" a data para o dia anterior/seguinte.
function paraDataBanco(valor: string): Date {
  const dia = valor.slice(0, 10);
  const d = new Date(`${dia}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia) || Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== dia) {
    throw new BadRequestException('Data de vencimento inválida');
  }
  return d;
}

function dataVencimentoParaBanco(valor: string | null | undefined): Date | null | undefined {
  if (valor === undefined) return undefined; // não mexe no campo
  if (valor === null || valor === '') return null; // remove a data
  return paraDataBanco(valor);
}

function paraResposta(t: {
  id: string;
  titulo: string;
  descricao: string | null;
  status: string;
  prioridade: string;
  dataVencimento: Date | null;
  criadoEm: Date;
}): Tarefa {
  return {
    id: t.id,
    titulo: t.titulo,
    descricao: t.descricao,
    status: t.status as TaskStatus,
    prioridade: t.prioridade as TaskPriority,
    dataVencimento: t.dataVencimento ? t.dataVencimento.toISOString().slice(0, 10) : null,
    criadoEm: t.criadoEm.toISOString(),
  };
}

@Injectable()
export class TarefasService {
  constructor(private prisma: PrismaService) {}

  async criar(usuarioId: string, dto: CriarTarefaDto): Promise<Tarefa> {
    const tarefa = await this.prisma.tarefa.create({
      data: {
        usuarioId,
        titulo: dto.titulo,
        descricao: dto.descricao?.trim() || null,
        status: dto.status ?? TaskStatus.PENDENTE,
        prioridade: dto.prioridade ?? TaskPriority.MEDIA,
        dataVencimento: dataVencimentoParaBanco(dto.dataVencimento) ?? null,
      },
    });
    return paraResposta(tarefa);
  }

  async listar(usuarioId: string, status?: TaskStatus, prioridade?: TaskPriority): Promise<Tarefa[]> {
    const tarefas = await this.prisma.tarefa.findMany({
      where: { usuarioId, ...(status && { status }), ...(prioridade && { prioridade }) },
      orderBy: [{ criadoEm: 'desc' }, { id: 'asc' }],
    });
    return tarefas.map(paraResposta);
  }

  async buscar(usuarioId: string, id: string): Promise<Tarefa> {
    // Sempre filtra pelo dono: um usuário nunca enxerga a tarefa de outro.
    const tarefa = await this.prisma.tarefa.findFirst({ where: { id, usuarioId } });
    if (!tarefa) throw new NotFoundException('Tarefa não encontrada');
    return paraResposta(tarefa);
  }

  async atualizar(usuarioId: string, id: string, dto: AtualizarTarefaDto): Promise<Tarefa> {
    await this.buscar(usuarioId, id);
    const tarefa = await this.prisma.tarefa.update({
      where: { id },
      data: {
        titulo: dto.titulo,
        descricao: dto.descricao === undefined ? undefined : dto.descricao?.trim() || null, // null ou '' limpa
        status: dto.status,
        prioridade: dto.prioridade,
        dataVencimento: dataVencimentoParaBanco(dto.dataVencimento),
      },
    });
    return paraResposta(tarefa);
  }

  async excluir(usuarioId: string, id: string) {
    await this.buscar(usuarioId, id);
    await this.prisma.tarefa.delete({ where: { id } });
    return { removido: true };
  }

  async dashboard(usuarioId: string) {
    const [porStatusBruto, porPrioridadeBruto] = await Promise.all([
      this.prisma.tarefa.groupBy({ by: ['status'], where: { usuarioId }, _count: { _all: true } }),
      this.prisma.tarefa.groupBy({ by: ['prioridade'], where: { usuarioId }, _count: { _all: true } }),
    ]);

    // Garante todas as chaves (mesmo com zero), como o frontend espera.
    const porStatus = Object.values(TaskStatus).reduce((acc, s) => {
      acc[s] = porStatusBruto.find((r) => r.status === s)?._count._all ?? 0;
      return acc;
    }, {} as Record<string, number>);
    const porPrioridade = Object.values(TaskPriority).reduce((acc, p) => {
      acc[p] = porPrioridadeBruto.find((r) => r.prioridade === p)?._count._all ?? 0;
      return acc;
    }, {} as Record<string, number>);

    const total = Object.values(porStatus).reduce((a, b) => a + b, 0);
    return { total, porStatus, porPrioridade };
  }
}
