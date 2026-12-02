<script setup>
import { computed } from 'vue';
import { CircleCheck, CirclePlus, CircleSlash, Clock, TriangleAlert } from '@lucide/vue';
import CabecalhoPagina from '../components/CabecalhoPagina.vue';
import ListaCompacta from '../components/ListaCompacta.vue';
import PrioridadeIcone from '../components/PrioridadeIcone.vue';
import Rosca from '../components/Rosca.vue';
import { storeToRefs } from 'pinia';
import { useTarefasStore } from '../stores/tarefas';
import { PRIORIDADES, STATUS } from '../utils/constantes';
import { dataDeCriacao, hoje, somarDias } from '../utils/datas';
import { compararVencimento, diasParaVencer, estaAberta, estaAtrasada, maisRecentes } from '../utils/tarefas';

const CORES = {
  Pendente: 'var(--color-pendente)',
  'Em andamento': 'var(--color-andamento)',
  Concluída: 'var(--color-concluida)',
  Cancelada: 'var(--color-cancelada)',
};

const { tarefas } = storeToRefs(useTarefasStore());

const total = computed(() => tarefas.value.length);
const abertas = computed(() => tarefas.value.filter(estaAberta));
const pct = computed(() => (total.value ? Math.round((tarefas.value.filter((t) => t.status === 'Concluída').length / total.value) * 100) : 0));

const cartoes = computed(() => {
  const todas = tarefas.value;
  const concluidas = todas.filter((t) => t.status === 'Concluída').length;
  const canceladas = todas.filter((t) => t.status === 'Cancelada').length;
  const limite7 = somarDias(hoje(), -6);
  const criadas7 = todas.filter((t) => dataDeCriacao(t.criadoEm) >= limite7).length;
  const vencendo7 = abertas.value.filter((t) => {
    const d = diasParaVencer(t);
    return d !== null && d >= 0 && d <= 7;
  }).length;
  const atrasadas = todas.filter(estaAtrasada).length;
  return [
    { icone: CircleCheck, valor: concluidas, rotulo: 'concluídas', detalhe: `${pct.value}% do total`, to: '/lista?status=Concluída' },
    { icone: CirclePlus, valor: criadas7, rotulo: 'criadas', detalhe: 'nos últimos 7 dias', to: '/lista' },
    { icone: Clock, valor: vencendo7, rotulo: 'vencendo', detalhe: 'nos próximos 7 dias', to: '/lista?venc=semana' },
    { icone: TriangleAlert, valor: atrasadas, rotulo: 'atrasadas', detalhe: 'precisam de atenção', to: '/lista?venc=atrasadas', alerta: atrasadas > 0 },
    {
      icone: CircleSlash,
      valor: canceladas,
      rotulo: 'canceladas',
      detalhe: `${total.value ? Math.round((canceladas / total.value) * 100) : 0}% do total`,
      to: '/lista?status=Cancelada',
      neutro: true,
    },
  ];
});

const fatias = computed(() => STATUS.map((s) => ({ rotulo: s, valor: tarefas.value.filter((t) => t.status === s).length, cor: CORES[s] })));
const legendaRosca = computed(() => `Tarefas por status: ${fatias.value.map((f) => `${f.valor} ${f.rotulo}`).join(', ')}`);

const prioridades = computed(() => {
  const contagens = [...PRIORIDADES].reverse().map((p) => ({ p, n: abertas.value.filter((t) => t.prioridade === p).length }));
  const maximo = Math.max(1, ...contagens.map((c) => c.n));
  return contagens.map((c) => ({ ...c, largura: `${(c.n / maximo) * 100}%`, classe: c.p === 'Alta' ? 'alta' : c.p === 'Média' ? 'media' : 'baixa' }));
});

const vencendoBreve = computed(() =>
  abertas.value.filter((t) => diasParaVencer(t) !== null && diasParaVencer(t) <= 7).sort(compararVencimento),
);
const recentes = computed(() => maisRecentes(tarefas.value));
</script>

<template>
  <div class="pagina">
    <CabecalhoPagina titulo="Resumo" :migalhas="['Espaços', 'Gerenciador de Tarefas']" />

    <div class="cartoes-resumo">
      <RouterLink
        v-for="c in cartoes"
        :key="c.rotulo"
        :to="c.to"
        :class="['cartao-resumo', { 'cartao-resumo-alerta': c.alerta, 'cartao-resumo-neutro': c.neutro }]"
      >
        <span class="cartao-resumo-icone"><component :is="c.icone" :size="20" aria-hidden="true" /></span>
        <span>
          <span class="cartao-resumo-linha"><strong>{{ c.valor }}</strong> {{ c.rotulo }}</span>
          <span class="cartao-resumo-detalhe">{{ c.detalhe }}</span>
        </span>
      </RouterLink>
    </div>

    <div class="grade-paineis">
      <section class="painel">
        <h2 class="painel-titulo">Visão geral do status</h2>
        <p class="painel-texto">Veja como suas tarefas estão distribuídas. {{ pct }}% já foram concluídas.</p>
        <div class="rosca-bloco">
          <Rosca :fatias="fatias" :total="total" :legenda="legendaRosca" />
          <ul class="rosca-legenda-lista">
            <li v-for="f in fatias" :key="f.rotulo">
              <RouterLink :to="{ path: '/lista', query: { status: f.rotulo } }" class="legenda-item">
                <span class="legenda-cor" :style="{ background: f.cor }" />
                <span class="legenda-rotulo">{{ f.rotulo }}</span>
                <strong>{{ f.valor }}</strong>
              </RouterLink>
            </li>
          </ul>
        </div>
      </section>

      <section class="painel">
        <h2 class="painel-titulo">Prioridade das tarefas em aberto</h2>
        <p class="painel-texto">Onde está o esforço que ainda falta.</p>
        <ul class="hbarras">
          <li v-for="item in prioridades" :key="item.p" class="hbarra">
            <span class="hbarra-rotulo"><PrioridadeIcone :prioridade="item.p" com-rotulo /></span>
            <span class="hbarra-trilho">
              <span :class="['hbarra-barra', `hbarra-${item.classe}`]" :style="{ width: item.largura }" />
            </span>
            <strong class="hbarra-valor">{{ item.n }}</strong>
          </li>
        </ul>
      </section>

      <section class="painel">
        <h2 class="painel-titulo">Vencendo em breve</h2>
        <p class="painel-texto">Atrasadas e as que vencem nos próximos 7 dias.</p>
        <ListaCompacta :tarefas="vencendoBreve" vazio="Nada atrasado nem vencendo nesta semana." />
      </section>

      <section class="painel">
        <h2 class="painel-titulo">Adicionadas recentemente</h2>
        <p class="painel-texto">As últimas tarefas criadas.</p>
        <ListaCompacta :tarefas="recentes" vazio="Nenhuma tarefa criada ainda." />
      </section>
    </div>
  </div>
</template>
