<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { Search } from '@lucide/vue';
import StatusBadge from '../components/StatusBadge.vue';
import { useForaClick } from '../composables/useForaClick';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import { useTarefasStore } from '../stores/tarefas';
import { useUiStore } from '../stores/ui';
import { chaveTarefa, normalizar } from '../utils/tarefas';

const router = useRouter();
const { tarefas } = storeToRefs(useTarefasStore());
const { abrirTarefa } = useUiStore();

const q = ref('');
const aberto = ref(false);
const caixa = ref(null);
const campo = ref(null);

useForaClick(caixa, aberto, () => (aberto.value = false));

// Atalho "/" para focar na busca.
function atalho(e) {
  const alvo = e.target;
  const digitando = /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName) || alvo.isContentEditable;
  if (e.key === '/' && !digitando) {
    e.preventDefault();
    campo.value?.focus();
  }
}
onMounted(() => window.addEventListener('keydown', atalho));
onBeforeUnmount(() => window.removeEventListener('keydown', atalho));

const termo = computed(() => q.value.trim());
const resultados = computed(() => {
  const busca = normalizar(termo.value);
  if (!busca) return [];
  return tarefas.value.filter((t) => normalizar(`${t.titulo} ${t.descricao ?? ''} ${chaveTarefa(t)}`).includes(busca)).slice(0, 6);
});

function verTodos() {
  router.push({ path: '/lista', query: { q: termo.value } });
  aberto.value = false;
  campo.value?.blur();
}

function abrir(id) {
  abrirTarefa(id);
  aberto.value = false;
}
</script>

<template>
  <div ref="caixa" class="busca">
    <div class="busca-campo">
      <Search :size="16" aria-hidden="true" />
      <input
        ref="campo"
        v-model="q"
        type="search"
        placeholder="Pesquisar"
        aria-label="Pesquisar tarefas"
        @input="aberto = true"
        @focus="aberto = true"
        @keydown.enter="termo && verTodos()"
      />
      <kbd class="busca-atalho" aria-hidden="true">/</kbd>
    </div>

    <div v-if="aberto && termo" class="pop busca-pop">
      <p v-if="resultados.length === 0" class="pop-vazio">Nenhuma tarefa encontrada para "{{ termo }}".</p>
      <template v-else>
        <ul>
          <li v-for="t in resultados" :key="t.id">
            <button type="button" class="pop-item" @click="abrir(t.id)">
              <span class="pop-item-texto">
                <span class="pop-item-titulo">{{ t.titulo }}</span>
                <span class="pop-item-chave">{{ chaveTarefa(t) }}</span>
              </span>
              <StatusBadge :status="t.status" />
            </button>
          </li>
        </ul>
        <button type="button" class="pop-rodape" @click="verTodos">Ver todos os resultados na lista</button>
      </template>
    </div>
  </div>
</template>
