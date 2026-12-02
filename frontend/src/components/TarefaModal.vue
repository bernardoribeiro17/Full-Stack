<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { Trash2, X } from '@lucide/vue';
import { atualizar, carregando, criar, excluir, tarefas } from '../stores/tarefas';
import { slug } from '../utils/badge';
import { PRIORIDADES, STATUS } from '../utils/constantes';
import { formatarData } from '../utils/datas';
import { chaveTarefa } from '../utils/tarefas';
import SeletorData from './SeletorData.vue';

// Janela para criar uma tarefa nova ou ver/editar uma existente.
const props = defineProps({
  estado: { type: Object, required: true }, // { modo: 'criar', inicial } | { modo: 'editar', id }
});
const emit = defineEmits(['fechar']);

const editando = props.estado.modo === 'editar';
const tarefa = computed(() => (editando ? tarefas.value.find((t) => t.id === props.estado.id) : undefined));
const inicial = props.estado.modo === 'criar' ? props.estado.inicial : undefined;

// v-model mantém cada campo sincronizado com estas variáveis reativas.
const titulo = ref(tarefa.value?.titulo ?? '');
const descricao = ref(tarefa.value?.descricao ?? '');
const status = ref(tarefa.value?.status ?? inicial?.status ?? '');
const prioridade = ref(tarefa.value?.prioridade ?? '');
const data = ref(tarefa.value?.dataVencimento?.slice(0, 10) ?? inicial?.dataVencimento ?? '');
const salvando = ref(false);
const campoTitulo = ref(null);
const confirmandoExclusao = ref(false);

const alterado = computed(() => {
  const t = tarefa.value;
  if (!t) return true;
  return (
    titulo.value.trim() !== t.titulo ||
    descricao.value.trim() !== (t.descricao ?? '') ||
    status.value !== t.status ||
    prioridade.value !== t.prioridade ||
    data.value !== (t.dataVencimento?.slice(0, 10) ?? '')
  );
});

const podeSalvar = computed(() => titulo.value.trim() && status.value && prioridade.value && alterado.value && !salvando.value);

const fechar = () => emit('fechar');
const tecla = (e) => e.key === 'Escape' && fechar();
onMounted(() => {
  window.addEventListener('keydown', tecla);
  if (!tarefa.value) campoTitulo.value?.focus(); // nova tarefa: já começa digitando o título
});
onBeforeUnmount(() => window.removeEventListener('keydown', tecla));

// A tarefa pode ter sido excluída em outro lugar enquanto a janela estava aberta.
watch(
  [tarefa, carregando],
  () => {
    if (editando && !carregando.value && !tarefa.value) fechar();
  },
  { immediate: true },
);

async function salvar() {
  if (!podeSalvar.value) return;
  salvando.value = true;
  const ok = tarefa.value
    ? await atualizar(
        tarefa.value.id,
        { titulo: titulo.value.trim(), descricao: descricao.value.trim(), status: status.value, prioridade: prioridade.value, dataVencimento: data.value || null },
        'Alterações salvas',
      )
    : await criar({
        titulo: titulo.value.trim(),
        descricao: descricao.value.trim() || undefined,
        status: status.value,
        prioridade: prioridade.value,
        dataVencimento: data.value || undefined,
      });
  salvando.value = false;
  if (ok) fechar();
}

async function confirmarExclusao() {
  const id = tarefa.value?.id;
  fechar();
  if (id) await excluir(id);
}
</script>

<template>
  <div v-if="!editando || tarefa" class="modal-fundo" @mousedown.self="fechar">
    <form class="modal" role="dialog" aria-modal="true" :aria-label="tarefa ? 'Detalhes da tarefa' : 'Nova tarefa'" @submit.prevent="salvar">
      <div class="modal-topo">
        <span class="modal-chave">{{ tarefa ? chaveTarefa(tarefa) : 'Nova tarefa' }}</span>
        <button type="button" class="btn btn-subtle btn-icone" aria-label="Fechar" @click="fechar">
          <X :size="18" aria-hidden="true" />
        </button>
      </div>

      <div class="modal-corpo">
        <div class="modal-principal">
          <input ref="campoTitulo" v-model="titulo" class="campo-titulo" placeholder="O que precisa ser feito?" aria-label="Título" maxlength="200" required />
          <div class="field">
            <label for="modal-descricao">Descrição</label>
            <textarea id="modal-descricao" v-model="descricao" rows="7" maxlength="5000" placeholder="Adicione detalhes, links ou critérios de pronto" />
          </div>
        </div>

        <aside class="modal-lateral">
          <h2 class="modal-lateral-titulo">Detalhes</h2>
          <div class="field">
            <label for="modal-status">Status</label>
            <select id="modal-status" v-model="status" :class="['select-status', status ? `select-status-${slug(status)}` : 'select-status-vazio']" required>
              <option value="" disabled>Selecione...</option>
              <option v-for="s in STATUS" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
          <div class="field">
            <label for="modal-prioridade">Prioridade</label>
            <select
              id="modal-prioridade"
              v-model="prioridade"
              :class="['select-prioridade', prioridade ? `select-prioridade-${slug(prioridade)}` : 'select-prioridade-vazia']"
              required
            >
              <option value="" disabled>Selecione...</option>
              <option v-for="p in PRIORIDADES" :key="p" :value="p">{{ p }}</option>
            </select>
          </div>
          <div class="field field-vencimento">
            <label for="modal-vencimento">
              <span>Vencimento</span>
              <span class="vencimento-opcional">Opcional</span>
            </label>
            <SeletorData v-model="data" />
            <p class="vencimento-ajuda">Defina até quando esta tarefa deve ser concluída.</p>
          </div>
          <p v-if="tarefa?.criadoEm" class="modal-meta">Criada em {{ formatarData(tarefa.criadoEm.slice(0, 10)) }}</p>
        </aside>
      </div>

      <div class="modal-rodape">
        <template v-if="tarefa">
          <div v-if="confirmandoExclusao" class="modal-exclusao">
            <span>Excluir esta tarefa?</span>
            <button type="button" class="btn btn-danger" @click="confirmarExclusao">Excluir</button>
            <button type="button" class="btn btn-subtle" @click="confirmandoExclusao = false">Manter</button>
          </div>
          <button v-else type="button" class="btn btn-danger-ghost" @click="confirmandoExclusao = true">
            <Trash2 :size="14" aria-hidden="true" /> Excluir
          </button>
        </template>
        <span class="espaco" />
        <button type="button" class="btn btn-subtle" @click="fechar">Cancelar</button>
        <button type="submit" class="btn btn-primary" :disabled="!podeSalvar">
          {{ tarefa ? 'Salvar alterações' : 'Criar tarefa' }}
        </button>
      </div>
    </form>
  </div>
</template>
