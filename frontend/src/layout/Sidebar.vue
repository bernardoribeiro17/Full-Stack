<script setup>
import { computed, ref } from 'vue';
import {
  AlarmClock,
  CalendarDays,
  ChartColumn,
  ChartGantt,
  ChevronDown,
  ChevronRight,
  ChevronsUp,
  CircleCheck,
  CircleDot,
  CircleSlash,
  Kanban,
  Layers,
  LayoutDashboard,
  List,
  Shield,
  User,
} from '@lucide/vue';
import { estaEm, link, rota } from '../navegacao';
import { usuario } from '../stores/auth';
import { tarefas } from '../stores/tarefas';
import { estaAberta, estaAtrasada } from '../utils/tarefas';

defineProps({ aberto: { type: Boolean, required: true } });

const espacoAberto = ref(true);

const filtros = computed(() => {
  const todas = tarefas.value;
  const abertas = todas.filter(estaAberta);
  return [
    { rotulo: 'Em aberto', to: '/lista?status=abertas', icone: CircleDot, contador: abertas.length },
    { rotulo: 'Vencidas', to: '/lista?venc=atrasadas', icone: AlarmClock, contador: todas.filter(estaAtrasada).length, alerta: true },
    { rotulo: 'Alta prioridade', to: '/lista?prioridade=Alta&status=abertas', icone: ChevronsUp, contador: abertas.filter((t) => t.prioridade === 'Alta').length },
    { rotulo: 'Concluídas', to: '/lista?status=Concluída', icone: CircleCheck, contador: todas.filter((t) => t.status === 'Concluída').length },
    { rotulo: 'Canceladas', to: '/lista?status=Cancelada', icone: CircleSlash, contador: todas.filter((t) => t.status === 'Cancelada').length },
  ];
});

const espaco = [
  { rotulo: 'Resumo', to: '/resumo', icone: LayoutDashboard },
  { rotulo: 'Quadro', to: '/quadro', icone: Kanban },
  { rotulo: 'Lista', to: '/lista', icone: List },
  { rotulo: 'Calendário', to: '/calendario', icone: CalendarDays },
  { rotulo: 'Linha do tempo', to: '/linha-do-tempo', icone: ChartGantt },
  { rotulo: 'Relatórios', to: '/relatorios', icone: ChartColumn },
];

const paraVoce = { rotulo: 'Para você', to: '/para-voce', icone: User };
const administracao = { rotulo: 'Usuários', to: '/administracao', icone: Shield };

// Esconder o menu de quem não é ADMIN é só experiência: quem bloqueia de verdade é a API (403).
const ehAdmin = computed(() => usuario.value?.perfil === 'ADMIN');

function estaAtivo(item) {
  if (item.to.includes('?')) return estaEm(item.to);
  // "Lista" só fica ativa quando nenhum filtro salvo está selecionado.
  if (item.to === '/lista') return rota.pagina === 'lista' && !filtros.value.some((f) => estaEm(f.to));
  return rota.pagina === item.to.slice(1);
}
</script>

<template>
  <nav :class="['sidebar', { 'sidebar-fechada': !aberto }]" aria-label="Navegação principal" :aria-hidden="!aberto">
    <a
      :href="link(paraVoce.to)"
      :class="['nav-item', { 'nav-item-ativo': estaAtivo(paraVoce) }]"
      :aria-current="estaAtivo(paraVoce) ? 'page' : undefined"
    >
      <component :is="paraVoce.icone" :size="16" aria-hidden="true" />
      <span class="nav-rotulo">{{ paraVoce.rotulo }}</span>
    </a>

    <p class="nav-secao">Espaços</p>
    <button type="button" class="nav-item nav-espaco" :aria-expanded="espacoAberto" @click="espacoAberto = !espacoAberto">
      <span class="espaco-icone" aria-hidden="true"><Layers :size="14" /></span>
      <span class="nav-rotulo">Gerenciador de Tarefas</span>
      <ChevronDown v-if="espacoAberto" :size="14" aria-hidden="true" />
      <ChevronRight v-else :size="14" aria-hidden="true" />
    </button>
    <div v-if="espacoAberto" class="nav-filhos">
      <a
        v-for="item in espaco"
        :key="item.to"
        :href="link(item.to)"
        :class="['nav-item', { 'nav-item-ativo': estaAtivo(item) }]"
        :aria-current="estaAtivo(item) ? 'page' : undefined"
      >
        <component :is="item.icone" :size="16" aria-hidden="true" />
        <span class="nav-rotulo">{{ item.rotulo }}</span>
      </a>
    </div>

    <p class="nav-secao">Filtros</p>
    <a
      v-for="item in filtros"
      :key="item.to"
      :href="link(item.to)"
      :class="['nav-item', { 'nav-item-ativo': estaAtivo(item) }]"
      :aria-current="estaAtivo(item) ? 'page' : undefined"
    >
      <component :is="item.icone" :size="16" aria-hidden="true" />
      <span class="nav-rotulo">{{ item.rotulo }}</span>
      <span :class="['nav-contador', { 'nav-contador-alerta': item.alerta && item.contador > 0 }]">{{ item.contador }}</span>
    </a>

    <template v-if="ehAdmin">
      <p class="nav-secao">Administração</p>
      <a
        :href="link(administracao.to)"
        :class="['nav-item', { 'nav-item-ativo': estaAtivo(administracao) }]"
        :aria-current="estaAtivo(administracao) ? 'page' : undefined"
      >
        <component :is="administracao.icone" :size="16" aria-hidden="true" />
        <span class="nav-rotulo">{{ administracao.rotulo }}</span>
      </a>
    </template>
  </nav>
</template>
