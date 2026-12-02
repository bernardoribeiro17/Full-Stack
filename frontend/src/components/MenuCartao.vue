<script setup>
import Button from 'primevue/button';
import Menu from 'primevue/menu';
import { useConfirm } from 'primevue/useconfirm';
import { MoreVertical } from '@lucide/vue';
import { computed, ref } from 'vue';
import { useTarefasStore } from '../stores/tarefas';
import { STATUS } from '../utils/constantes';

// Botão "..." do cartão no quadro: mover para outra coluna ou excluir, sem precisar arrastar (Menu do PrimeVue).
const props = defineProps({ tarefa: { type: Object, required: true } });
const { atualizar, excluir } = useTarefasStore();
const confirm = useConfirm();
const menu = ref(null);

const itens = computed(() => [
  {
    label: 'Mover para',
    items: STATUS.filter((s) => s !== props.tarefa.status).map((s) => ({ label: s, command: () => atualizar(props.tarefa.id, { status: s }) })),
  },
  { separator: true },
  {
    label: 'Excluir',
    class: 'menu-item-perigo',
    command: () =>
      confirm.require({
        header: 'Excluir tarefa',
        message: `Excluir "${props.tarefa.titulo}"? Esta ação não pode ser desfeita.`,
        acceptProps: { label: 'Excluir', severity: 'danger' },
        rejectProps: { label: 'Manter', severity: 'secondary', outlined: true },
        accept: () => excluir(props.tarefa.id),
      }),
  },
]);
</script>

<template>
  <div class="cartao-menu-ancora" @click.stop @keydown.stop>
    <Button
      severity="secondary"
      text
      rounded
      size="small"
      class="cartao-menu-btn"
      :aria-label="`Mais ações para “${tarefa.titulo}”`"
      aria-haspopup="true"
      @click="menu.toggle($event)"
    >
      <template #icon><MoreVertical :size="15" aria-hidden="true" /></template>
    </Button>
    <Menu ref="menu" :model="itens" popup />
  </div>
</template>
