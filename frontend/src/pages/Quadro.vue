<script setup>
import { computed, ref } from 'vue';
import { Circle, CircleCheck, CircleSlash, Clock, Plus } from '@lucide/vue';
import { ABAS_TRABALHO } from '../components/abas';
import Avatar from '../components/Avatar.vue';
import BarraFiltros from '../components/BarraFiltros.vue';
import CabecalhoPagina from '../components/CabecalhoPagina.vue';
import MenuCartao from '../components/MenuCartao.vue';
import PrioridadeIcone from '../components/PrioridadeIcone.vue';
import { useFiltros } from '../composables/useFiltros';
import { storeToRefs } from 'pinia';
import { useTarefasStore } from '../stores/tarefas';
import { useAuthStore } from '../stores/auth';
import { useUiStore } from '../stores/ui';
import { slug } from '../utils/badge';
import { STATUS } from '../utils/constantes';
import { textoVencimento } from '../utils/datas';
import { aplicarFiltros, chaveTarefa, compararAtencao } from '../utils/tarefas';

const auth = useAuthStore();
const tarefasStore = useTarefasStore();
const { tarefas } = storeToRefs(tarefasStore);
const { atualizar } = tarefasStore;
const { abrirCriar, abrirTarefa } = useUiStore();
const { filtros } = useFiltros();
const arrastando = ref(null);
const sobre = ref(null);

// No quadro as colunas já são os status, então o filtro de status não se aplica.
const colunas = computed(() => {
  const visiveis = aplicarFiltros(tarefas.value, { ...filtros.value, status: '' });
  return STATUS.map((status) => ({
    status,
    itens: visiveis
      .filter((t) => t.status === status)
      .sort(compararAtencao)
      .map((t) => ({ ...t, venc: textoVencimento(t.dataVencimento, t.status === 'Concluída') })),
  }));
});

function iniciarArraste(e, t) {
  e.dataTransfer.setData('text/plain', t.id);
  e.dataTransfer.effectAllowed = 'move';
  arrastando.value = t.id;
}

function terminarArraste() {
  arrastando.value = null;
  sobre.value = null;
}

function passarPor(e, status) {
  e.dataTransfer.dropEffect = 'move';
  sobre.value = status;
}

function sair(e) {
  if (!e.currentTarget.contains(e.relatedTarget)) sobre.value = null;
}

function soltar(e, status) {
  const id = e.dataTransfer.getData('text/plain');
  const t = tarefas.value.find((x) => x.id === id);
  terminarArraste();
  if (t && t.status !== status) atualizar(id, { status });
}

function teclaCartao(e, id) {
  // Ignora teclas dentro do checkbox ou do menu do cartão (já têm seu próprio comportamento).
  if (e.target !== e.currentTarget) return;
  e.preventDefault();
  abrirTarefa(id);
}

function concluir(t) {
  atualizar(t.id, { status: 'Concluída' }, 'Tarefa concluída');
}
</script>

<template>
  <div class="pagina">
    <CabecalhoPagina titulo="Quadro" :migalhas="['Espaços', 'Gerenciador de Tarefas']" :abas="ABAS_TRABALHO" />
    <BarraFiltros sem-status />

    <div class="quadro">
      <section
        v-for="col in colunas"
        :key="col.status"
        :class="['coluna', { 'coluna-alvo': sobre === col.status }]"
        :aria-label="`Coluna ${col.status}`"
        @dragover.prevent="passarPor($event, col.status)"
        @dragleave="sair"
        @drop.prevent="soltar($event, col.status)"
      >
        <header class="coluna-cabecalho">
          <h2 class="coluna-titulo">
            <span :class="['coluna-ponto', `coluna-ponto-${slug(col.status)}`]" aria-hidden="true" />
            {{ col.status }} <span class="contador">{{ col.itens.length }}</span>
          </h2>
          <button type="button" class="btn btn-subtle btn-icone" :aria-label="`Criar tarefa em ${col.status}`" @click="abrirCriar({ status: col.status })">
            <Plus :size="16" aria-hidden="true" />
          </button>
        </header>

        <div class="coluna-corpo">
          <article
            v-for="t in col.itens"
            :key="t.id"
            :class="['cartao', `cartao-${slug(t.status)}`, { 'cartao-arrastando': arrastando === t.id }]"
            draggable="true"
            tabindex="0"
            :aria-label="`${t.titulo}, ${t.status}, prioridade ${t.prioridade.toLowerCase()}`"
            @dragstart="iniciarArraste($event, t)"
            @dragend="terminarArraste"
            @click="abrirTarefa(t.id)"
            @keydown.enter="teclaCartao($event, t.id)"
            @keydown.space="teclaCartao($event, t.id)"
          >
            <div class="cartao-topo">
              <button
                type="button"
                :class="['cartao-check', { 'cartao-check-ok': t.status === 'Concluída', 'cartao-check-cancelada': t.status === 'Cancelada' }]"
                :aria-label="t.status === 'Cancelada' ? 'Tarefa cancelada' : t.status === 'Concluída' ? 'Tarefa concluída' : `Concluir “${t.titulo}”`"
                :title="t.status === 'Cancelada' ? 'Cancelada' : t.status === 'Concluída' ? 'Concluída' : 'Marcar como concluída'"
                :disabled="t.status === 'Concluída' || t.status === 'Cancelada'"
                @click.stop="concluir(t)"
              >
                <CircleSlash v-if="t.status === 'Cancelada'" :size="16" aria-hidden="true" />
                <CircleCheck v-else-if="t.status === 'Concluída'" :size="16" aria-hidden="true" />
                <Circle v-else :size="16" aria-hidden="true" />
              </button>
              <p :class="['cartao-titulo', { riscado: t.status === 'Concluída' || t.status === 'Cancelada' }]">{{ t.titulo }}</p>
              <MenuCartao :tarefa="t" />
            </div>

            <p v-if="t.descricao" class="cartao-descricao">{{ t.descricao }}</p>

            <div v-if="t.venc" class="cartao-chips">
              <span :class="['chip', { 'chip-perigo': t.venc.atrasada, 'chip-atencao': !t.venc.atrasada && t.venc.texto === 'Vence hoje' }]">
                <Clock :size="12" aria-hidden="true" /> {{ t.venc.texto }}
              </span>
            </div>

            <footer class="cartao-rodape">
              <PrioridadeIcone :prioridade="t.prioridade" />
              <span class="cartao-chave">{{ chaveTarefa(t) }}</span>
              <span class="espaco" />
              <Avatar :nome="auth.usuario?.nome" :tamanho="24" />
            </footer>
          </article>

          <p v-if="col.itens.length === 0" class="coluna-vazia">{{ arrastando ? 'Solte aqui' : 'Nenhuma tarefa nesta coluna' }}</p>
        </div>

        <button type="button" class="coluna-criar" @click="abrirCriar({ status: col.status })">
          <Plus :size="14" aria-hidden="true" /> Criar tarefa
        </button>
      </section>
    </div>
  </div>
</template>
