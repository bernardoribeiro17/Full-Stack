<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { CalendarDays, ChevronLeft, ChevronRight, X } from '@lucide/vue';
import { formatarData, paraData, paraISO } from '../utils/datas';

// Uso: <SeletorData v-model="data" />  (data no formato 'AAAA-MM-DD' ou '')
const modelo = defineModel({ type: String, default: '' });

const aberto = ref(false);
const mesVisivel = ref(paraData(modelo.value) ?? new Date());
const posicao = ref({ top: '8px', left: '8px' });
const raiz = ref(null);
const botao = ref(null);
const calendario = ref(null);

const selecionada = computed(() => paraData(modelo.value));
const hojeISO = paraISO(new Date());

const formatoMes = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const formatoDia = new Intl.DateTimeFormat('pt-BR');
const tituloMes = computed(() => formatoMes.format(mesVisivel.value));

// Cabeçalho seg, ter, qua... (semana começando na segunda-feira).
const diasDaSemana = Array.from({ length: 7 }, (_, i) =>
  new Intl.DateTimeFormat('pt-BR', { weekday: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(2024, 0, 1 + i))).replace(/\.$/, ''),
);

const dias = computed(() => {
  const ano = mesVisivel.value.getFullYear();
  const mes = mesVisivel.value.getMonth();
  const deslocamento = (new Date(ano, mes, 1).getDay() + 6) % 7;
  const diasNoMes = new Date(ano, mes + 1, 0).getDate();
  const total = Math.ceil((deslocamento + diasNoMes) / 7) * 7;
  return Array.from({ length: total }, (_, i) => {
    const dia = i - deslocamento + 1;
    return dia > 0 && dia <= diasNoMes ? new Date(ano, mes, dia) : null;
  });
});

function mudarMes(delta) {
  mesVisivel.value = new Date(mesVisivel.value.getFullYear(), mesVisivel.value.getMonth() + delta, 1);
}

function alternar() {
  if (!aberto.value && selecionada.value) mesVisivel.value = selecionada.value;
  aberto.value = !aberto.value;
}

function escolher(valor) {
  modelo.value = valor;
  aberto.value = false;
}

function escolherHoje() {
  mesVisivel.value = new Date();
  escolher(hojeISO);
}

// Posiciona o calendário (position: fixed) abaixo do botão, ou acima se não couber na tela.
async function posicionar() {
  await nextTick();
  if (!aberto.value || !botao.value || !calendario.value) return;
  const ancora = botao.value.getBoundingClientRect();
  const cal = calendario.value.getBoundingClientRect();
  const margem = 8;
  const esquerda = Math.min(Math.max(margem, ancora.left), window.innerWidth - cal.width - margem);
  const abaixo = ancora.bottom + margem;
  const topo =
    abaixo + cal.height <= window.innerHeight - margem
      ? abaixo
      : Math.max(margem, Math.min(ancora.top - cal.height - margem, window.innerHeight - cal.height - margem));
  posicao.value = { top: `${topo}px`, left: `${esquerda}px` };
}

watch([aberto, mesVisivel, modelo], posicionar);

// Fecha ao clicar fora ou com Esc (sem fechar a janela da tarefa junto).
function cliqueFora(e) {
  if (raiz.value && !raiz.value.contains(e.target)) aberto.value = false;
}
function tecla(e) {
  if (e.key === 'Escape') {
    e.stopPropagation();
    aberto.value = false;
  }
}
watch(aberto, (estaAberto) => {
  if (estaAberto) {
    document.addEventListener('mousedown', cliqueFora);
    document.addEventListener('keydown', tecla, true);
  } else {
    document.removeEventListener('mousedown', cliqueFora);
    document.removeEventListener('keydown', tecla, true);
  }
});
onBeforeUnmount(() => {
  document.removeEventListener('mousedown', cliqueFora);
  document.removeEventListener('keydown', tecla, true);
});
</script>

<template>
  <div ref="raiz" class="seletor-data">
    <button
      id="modal-vencimento"
      ref="botao"
      type="button"
      :class="['seletor-data-botao', { 'seletor-data-botao-com-data': selecionada }]"
      :aria-label="selecionada ? `Vencimento: ${formatarData(modelo)}` : 'Escolher data de vencimento'"
      aria-haspopup="dialog"
      :aria-expanded="aberto"
      @click="alternar"
    >
      <span>{{ selecionada ? formatarData(modelo) : 'dd/mm/aaaa' }}</span>
      <X v-if="selecionada" :size="16" aria-hidden="true" @click.stop="modelo = ''" />
      <CalendarDays v-else :size="16" aria-hidden="true" />
    </button>

    <div v-if="aberto" ref="calendario" class="calendario-seletor" :style="posicao" role="dialog" aria-label="Calendário de vencimento">
      <div class="calendario-seletor-grade-container">
        <div class="calendario-seletor-cabecalho">
          <button type="button" class="calendario-navegacao" aria-label="Mês anterior" @click="mudarMes(-1)">
            <ChevronLeft :size="18" aria-hidden="true" />
          </button>
          <strong>{{ tituloMes }}</strong>
          <button type="button" class="calendario-navegacao" aria-label="Próximo mês" @click="mudarMes(1)">
            <ChevronRight :size="18" aria-hidden="true" />
          </button>
        </div>
        <div class="calendario-seletor-grade" role="grid" :aria-label="tituloMes">
          <span v-for="(dia, i) in diasDaSemana" :key="`${dia}-${i}`" class="calendario-dia-semana" role="columnheader">{{ dia }}</span>
          <template v-for="(dia, i) in dias" :key="dia ? paraISO(dia) : `vazio-${i}`">
            <button
              v-if="dia"
              type="button"
              :class="[
                'calendario-dia',
                { 'calendario-dia-hoje': paraISO(dia) === hojeISO, 'calendario-dia-selecionado': paraISO(dia) === modelo },
              ]"
              :aria-label="formatoDia.format(dia)"
              :aria-pressed="paraISO(dia) === modelo"
              @click="escolher(paraISO(dia))"
            >
              {{ dia.getDate() }}
            </button>
            <span v-else aria-hidden="true" />
          </template>
        </div>
        <div class="calendario-seletor-rodape">
          <button type="button" class="calendario-acao" @click="escolherHoje">Hoje</button>
          <button v-if="modelo" type="button" class="calendario-acao" @click="escolher('')">Limpar data</button>
        </div>
      </div>
    </div>
  </div>
</template>
