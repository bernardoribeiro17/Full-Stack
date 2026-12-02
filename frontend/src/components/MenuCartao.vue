<script setup>
import { computed, ref } from 'vue';
import { MoreVertical, Trash2 } from '@lucide/vue';
import { useForaClick } from '../composables/useForaClick';
import { atualizar, excluir } from '../stores/tarefas';
import { STATUS } from '../utils/constantes';

// Botão "..." do cartão no quadro: mover para outra coluna ou excluir, sem precisar arrastar.
const props = defineProps({ tarefa: { type: Object, required: true } });

const aberto = ref(false);
const confirmando = ref(false);
const raiz = ref(null);
const outros = computed(() => STATUS.filter((s) => s !== props.tarefa.status));

function fechar() {
  aberto.value = false;
  confirmando.value = false;
}
useForaClick(raiz, aberto, fechar);

function mover(status) {
  atualizar(props.tarefa.id, { status });
  fechar();
}
</script>

<template>
  <div ref="raiz" class="pop-ancora cartao-menu-ancora" @click.stop>
    <button
      type="button"
      class="btn btn-subtle btn-icone cartao-menu-btn"
      :aria-label="`Mais ações para “${tarefa.titulo}”`"
      :aria-expanded="aberto"
      @click="aberto = !aberto"
    >
      <MoreVertical :size="15" aria-hidden="true" />
    </button>
    <div v-if="aberto" class="pop pop-direita cartao-menu">
      <div v-if="confirmando" class="cartao-confirmar">
        <span>Excluir esta tarefa?</span>
        <div class="cartao-confirmar-botoes">
          <button type="button" class="btn btn-danger" @click="excluir(tarefa.id)">Excluir</button>
          <button type="button" class="btn btn-subtle" @click="fechar">Manter</button>
        </div>
      </div>
      <template v-else>
        <p class="pop-grupo-titulo">Mover para</p>
        <button v-for="s in outros" :key="s" type="button" class="pop-item" @click="mover(s)">{{ s }}</button>
        <button type="button" class="pop-item pop-item-perigo" @click="confirmando = true">
          <span class="pop-item-linha"><Trash2 :size="14" aria-hidden="true" /> Excluir</span>
        </button>
      </template>
    </div>
  </div>
</template>
