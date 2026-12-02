import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard, RequisicaoAutenticada } from '../auth/auth.guard';
import { AtualizarTarefaDto } from './dto/atualizar-tarefa.dto';
import { CriarTarefaDto } from './dto/criar-tarefa.dto';
import { FiltrarTarefasDto } from './dto/filtrar-tarefas.dto';
import { TarefasService } from './tarefas.service';

// Todas as rotas exigem um JWT válido. O id do usuário vem do token (req.user.sub), nunca do corpo:
// assim cada usuário só enxerga e altera as próprias tarefas.
@UseGuards(AuthGuard)
@Controller('tarefas')
export class TarefasController {
  constructor(private tarefas: TarefasService) {}

  @Post()
  criar(@Req() req: RequisicaoAutenticada, @Body() dto: CriarTarefaDto) {
    return this.tarefas.criar(req.user.sub, dto);
  }

  @Get()
  listar(@Req() req: RequisicaoAutenticada, @Query() filtro: FiltrarTarefasDto) {
    return this.tarefas.listar(req.user.sub, filtro.status, filtro.prioridade);
  }

  @Get('dashboard')
  dashboard(@Req() req: RequisicaoAutenticada) {
    return this.tarefas.dashboard(req.user.sub);
  }

  @Get(':id')
  buscar(@Req() req: RequisicaoAutenticada, @Param('id') id: string) {
    return this.tarefas.buscar(req.user.sub, id);
  }

  @Patch(':id')
  atualizar(@Req() req: RequisicaoAutenticada, @Param('id') id: string, @Body() dto: AtualizarTarefaDto) {
    return this.tarefas.atualizar(req.user.sub, id, dto);
  }

  @Delete(':id')
  excluir(@Req() req: RequisicaoAutenticada, @Param('id') id: string) {
    return this.tarefas.excluir(req.user.sub, id);
  }
}
