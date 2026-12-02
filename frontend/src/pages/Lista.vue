<script setup>
import { computed, ref } from 'vue';
import { ArrowDown, ArrowUp, ArrowUpDown, SearchX, Trash2 } from '@lucide/vue';
import { ABAS_TRABALHO } from '../components/abas';
import BarraFiltros from '../components/BarraFiltros.vue';
import CabecalhoPagina from '../components/CabecalhoPagina.vue';
import EstadoVazio from '../components/EstadoVazio.vue';
import PrioridadeIcone from '../components/PrioridadeIcone.vue';
import { useFiltros } from '../composables/useFiltros';
import { atualizar, excluir, tarefas } from '../stores/tarefas';
import { abrirCriar, abrirTarefa } from '../stores/ui';
import { slug } from '../utils/badge';
import { STATUS } from '../utils/constantes';
import { formatarData, textoVencimento } from '../utils/datas';
import { PESO_PRIORIDADE, aplicarFiltros, chaveTarefa } from '../utils/tarefas';

const COLUNAS = [
  { campo: 'titulo', rotulo: 'Título' },
  { campo: 'status', rotulo: 'Status' },
  { campo: 'prioridade', rotulo: 'Prioridade' },
  { campo: 'vencimento', rotulo: 'Vencimento' },
  { campo: 'criadoEm', rotulo: 'Criada em' },
];

const { filtros, limpar, ativos } = useFiltros();
const ordem = ref({ campo: 'criadoEm', direcao: 'desc' });
const confirmando = ref(null);

function comparar(a, b, campo) {
  switch (campo) {
    case 'titulo':
      return a.titulo.localeCompare(b.titulo, 'pt-BR');
    case 'status':
      return STATUS.indexOf(a.status) - STATUS.indexOf(b.status);
    case 'prioridade':
      return PESO_PRIORIDADE[a.prioridade] - PESO_PRIORIDADE[b.prioridade];
    case 'criadoEm':
      return (a.criadoEm ?? '').localeCompare(b.criadoEm ?? '');
    default:
      return 0;
  }
}

const linhas = computed(() => {
  const { campo, direcao } = ordem.value;
  const sinal = direcao === 'asc' ? 1 : -1;
  return [...aplicarFiltros(tarefas.value, filtros.value)]
    .sort((a, b) => {
      if (campo === 'vencimento') {
        const va = a.dataVencimento?.slice(0, 10) ?? '';
        const vb = b.dataVencimento?.slice(0, 10) ?? '';
        if (!va && !vb) return 0;
        if (!va) return 1; // sem data sempre no fim
        if (!vb) return -1;
        return sinal * va.localeCompare(vb);
      }
      return sinal * comparar(a, b, campo);
    })
    .map((t) => ({ ...t, venc: textoVencimento(t.dataVencimento, t.status === 'Concluída') }));
});

function alternarOrdem(campo) {
  const atual = ordem.value;
  ordem.value = atual.campo === campo ? { campo, direcao: atual.direcao === 'asc' ? 'desc' : 'asc' } : { campo, direcao: 'asc' };
}

function seta(campo) {
  if (ordem.value.campo !== campo) return ArrowUpDown;
  return ordem.value.direcao === 'asc' ? ArrowUp : ArrowDown;
}

function ariaSort(campo) {
  if (ordem.value.campo !== campo) return 'none';
  return ordem.value.direcao === 'asc' ? 'ascending' : 'descending';
}

function confirmarExclusao(id) {
  excluir(id);
  confirmando.value = null;
}
</script>

<template>
  <div class="pagina">
    <CabecalhoPagina titulo="Lista" :migalhas="['Espaços', 'Gerenciador de Tarefas']" :abas="ABAS_TRABALHO" />
    <BarraFiltros />

    <EstadoVazio
      v-if="linhas.length === 0"
      :titulo="tarefas.length === 0 ? 'Nenhuma tarefa por aqui' : 'Nenhuma tarefa com esses filtros'"
      :texto="tarefas.length === 0 ? 'Crie a primeira tarefa para começar.' : 'Tente remover algum filtro para ver mais resultados.'"
    >
      <template #icone><SearchX :size="32" aria-hidden="true" /></template>
      <template #acao>
        <button v-if="tarefas.length === 0" type="button" class="btn btn-primary" @click="abrirCriar()">Criar tarefa</button>
        <button v-else-if="ativos > 0" type="button" class="btn btn-secondary" @click="limpar">Limpar filtros</button>
      </template>
    </EstadoVazio>

    <template v-else>
      <div class="tabela-rolagem">
        <table class="tabela">
          <thead>
            <tr>
              <th scope="col">Chave</th>
              <th v-for="c in COLUNAS" :key="c.campo" scope="col" :aria-sort="ariaSort(c.campo)">
                <button type="button" :class="['th-botao', { 'th-botao-ativo': ordem.campo === c.campo }]" @click="alternarOrdem(c.campo)">
                  {{ c.rotulo }} <component :is="seta(c.campo)" :size="12" aria-hidden="true" />
                </button>
              </th>
              <th scope="col"><span class="sr-only">Ações</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="t in linhas" :key="t.id" @click="abrirTarefa(t.id)">
              <td class="td-chave">{{ chaveTarefa(t) }}</td>
              <td class="td-titulo">
                <button type="button" class="link-titulo" @click.stop="abrirTarefa(t.id)">
                  <span :class="{ riscado: t.status === 'Concluída' }">{{ t.titulo }}</span>
                </button>
                <span v-if="t.descricao" class="td-descricao">{{ t.descricao }}</span>
              </td>
              <td @click.stop>
                <select
                  :class="['select-status', `select-status-${slug(t.status)}`]"
                  :aria-label="`Status de ${t.titulo}`"
                  :value="t.status"
                  @change="atualizar(t.id, { status: $event.target.value })"
                >
                  <option v-for="s in STATUS" :key="s" :value="s">{{ s }}</option>
                </select>
              </td>
              <td><PrioridadeIcone :prioridade="t.prioridade" com-rotulo /></td>
              <td>
                <span v-if="t.dataVencimento" :class="{ 'texto-perigo': t.venc?.atrasada }" :title="t.venc?.texto">
                  {{ formatarData(t.dataVencimento) }}
                </span>
                <span v-else class="texto-suave">Sem data</span>
              </td>
              <td class="texto-suave">{{ t.criadoEm ? formatarData(t.criadoEm.slice(0, 10)) : '' }}</td>
              <td class="td-acoes" @click.stop>
                <span v-if="confirmando === t.id" class="td-confirmar">
                  <button type="button" class="btn btn-danger" @click="confirmarExclusao(t.id)">Excluir</button>
                  <button type="button" class="btn btn-subtle" @click="confirmando = null">Manter</button>
                </span>
                <button v-else type="button" class="btn btn-subtle btn-icone" :aria-label="`Excluir “${t.titulo}”`" @click="confirmando = t.id">
                  <Trash2 :size="15" aria-hidden="true" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="tabela-rodape">{{ linhas.length }} de {{ tarefas.length }} {{ tarefas.length === 1 ? 'tarefa' : 'tarefas' }}</p>
    </template>
  </div>
</template>
