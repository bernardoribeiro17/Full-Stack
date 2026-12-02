<script setup>
import { computed } from 'vue';
import { Inbox } from '@lucide/vue';
import Button from 'primevue/button';
import CabecalhoPagina from '../components/CabecalhoPagina.vue';
import EstadoVazio from '../components/EstadoVazio.vue';
import ListaCompacta from '../components/ListaCompacta.vue';
import { storeToRefs } from 'pinia';
import { useTarefasStore } from '../stores/tarefas';
import { useAuthStore } from '../stores/auth';
import { useUiStore } from '../stores/ui';
import { compararVencimento, diasParaVencer, estaAberta, maisRecentes } from '../utils/tarefas';

const auth = useAuthStore();
const { tarefas } = storeToRefs(useTarefasStore());
const { abrirCriar } = useUiStore();

const abertas = computed(() => tarefas.value.filter(estaAberta));
const atencao = computed(() => abertas.value.filter((t) => (diasParaVencer(t) ?? 1) <= 0).sort(compararVencimento));
const emAndamento = computed(() => abertas.value.filter((t) => t.status === 'Em andamento'));
const proximas = computed(() => {
  const idsAtencao = new Set(atencao.value.map((t) => t.id));
  return abertas.value
    .filter((t) => {
      const d = diasParaVencer(t);
      return d !== null && d > 0 && d <= 7 && !idsAtencao.has(t.id);
    })
    .sort(compararVencimento);
});
const recentes = computed(() => maisRecentes(tarefas.value));

const subtitulo = computed(() => {
  const primeiroNome = auth.usuario?.nome?.split(' ')[0];
  const n = atencao.value.length;
  if (n > 0) return `${primeiroNome}, ${n === 1 ? '1 tarefa está atrasada ou vence hoje' : `${n} tarefas estão atrasadas ou vencem hoje`}.`;
  const a = abertas.value.length;
  return `${primeiroNome}, você tem ${a} ${a === 1 ? 'tarefa em aberto' : 'tarefas em aberto'} e nada atrasado.`;
});
</script>

<template>
  <div class="pagina">
    <template v-if="tarefas.length === 0">
      <CabecalhoPagina titulo="Para você" />
      <EstadoVazio
        titulo="Você ainda não tem tarefas"
        texto="Crie a primeira tarefa para ela aparecer aqui, junto com o que vence e o que está em andamento."
      >
        <template #icone><Inbox :size="32" aria-hidden="true" /></template>
        <template #acao>
          <Button label="Criar tarefa" @click="abrirCriar()" />
        </template>
      </EstadoVazio>
    </template>

    <template v-else>
      <CabecalhoPagina titulo="Para você" :subtitulo="subtitulo" />
      <div class="grade-paineis">
        <section class="painel">
          <h2 class="painel-titulo">Atrasadas e vencendo hoje</h2>
          <ListaCompacta :tarefas="atencao" vazio="Nenhuma tarefa atrasada ou vencendo hoje." />
        </section>
        <section class="painel">
          <h2 class="painel-titulo">Em andamento</h2>
          <ListaCompacta :tarefas="emAndamento" vazio="Nenhuma tarefa em andamento. Arraste uma no quadro para começar." />
        </section>
        <section class="painel">
          <h2 class="painel-titulo">Vencem nos próximos 7 dias</h2>
          <ListaCompacta :tarefas="proximas" vazio="Nada vence nos próximos 7 dias." />
        </section>
        <section class="painel">
          <h2 class="painel-titulo">Adicionadas recentemente</h2>
          <ListaCompacta :tarefas="recentes" vazio="Nenhuma tarefa criada ainda." />
        </section>
      </div>
    </template>
  </div>
</template>
