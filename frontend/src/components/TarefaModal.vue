<script setup>
import { storeToRefs } from 'pinia';
import Button from 'primevue/button';
import DatePicker from 'primevue/datepicker';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';
import Textarea from 'primevue/textarea';
import { useConfirm } from 'primevue/useconfirm';
import { Trash2 } from '@lucide/vue';
import { computed, onMounted, ref, watch } from 'vue';
import { useTarefasStore } from '../stores/tarefas';
import { PRIORIDADES, STATUS } from '../utils/constantes';
import { formatarData, paraData, paraISO } from '../utils/datas';
import { chaveTarefa } from '../utils/tarefas';
import PrioridadeIcone from './PrioridadeIcone.vue';
import StatusBadge from './StatusBadge.vue';

// Janela (Dialog do PrimeVue) para criar uma tarefa nova ou ver/editar uma existente.
const props = defineProps({
  estado: { type: Object, required: true }, // { modo: 'criar', inicial } | { modo: 'editar', id }
});
const emit = defineEmits(['fechar']);

const tarefasStore = useTarefasStore();
const { tarefas, carregando } = storeToRefs(tarefasStore); // storeToRefs mantém a reatividade ao desestruturar
const { atualizar, criar, excluir } = tarefasStore;
const confirm = useConfirm();

const editando = props.estado.modo === 'editar';
const tarefa = computed(() => (editando ? tarefas.value.find((t) => t.id === props.estado.id) : undefined));
const inicial = props.estado.modo === 'criar' ? props.estado.inicial : undefined;

// v-model mantém cada campo sincronizado com estas variáveis reativas.
const visivel = ref(true);
const titulo = ref(tarefa.value?.titulo ?? '');
const descricao = ref(tarefa.value?.descricao ?? '');
const status = ref(tarefa.value?.status ?? inicial?.status ?? null);
const prioridade = ref(tarefa.value?.prioridade ?? null);
// O DatePicker trabalha com Date; a API usa 'AAAA-MM-DD'.
const data = ref(paraData(tarefa.value?.dataVencimento ?? inicial?.dataVencimento));
const salvando = ref(false);
const campoTitulo = ref(null);

const dataISO = computed(() => (data.value ? paraISO(data.value) : ''));

const alterado = computed(() => {
  const t = tarefa.value;
  if (!t) return true;
  return (
    titulo.value.trim() !== t.titulo ||
    descricao.value.trim() !== (t.descricao ?? '') ||
    status.value !== t.status ||
    prioridade.value !== t.prioridade ||
    dataISO.value !== (t.dataVencimento?.slice(0, 10) ?? '')
  );
});

const podeSalvar = computed(() => Boolean(titulo.value.trim() && status.value && prioridade.value && alterado.value && !salvando.value));

const fechar = () => emit('fechar');

onMounted(() => {
  if (!tarefa.value) setTimeout(() => campoTitulo.value?.$el?.focus(), 50); // nova tarefa: já começa digitando o título
});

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
        { titulo: titulo.value.trim(), descricao: descricao.value.trim(), status: status.value, prioridade: prioridade.value, dataVencimento: dataISO.value || null },
        'Alterações salvas',
      )
    : await criar({
        titulo: titulo.value.trim(),
        descricao: descricao.value.trim() || undefined,
        status: status.value,
        prioridade: prioridade.value,
        dataVencimento: dataISO.value || undefined,
      });
  salvando.value = false;
  if (ok) visivel.value = false;
}

function confirmarExclusao() {
  const id = tarefa.value?.id;
  if (!id) return;
  confirm.require({
    header: 'Excluir tarefa',
    message: `Excluir "${tarefa.value.titulo}"? Esta ação não pode ser desfeita.`,
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Manter', severity: 'secondary', outlined: true },
    accept: async () => {
      visivel.value = false;
      await excluir(id);
    },
  });
}
</script>

<template>
  <Dialog
    v-model:visible="visivel"
    modal
    dismissable-mask
    :draggable="false"
    class="modal-tarefa"
    :header="tarefa ? chaveTarefa(tarefa) : 'Nova tarefa'"
    :aria-label="tarefa ? 'Detalhes da tarefa' : 'Nova tarefa'"
    @after-hide="fechar"
  >
    <form id="form-tarefa" class="modal-corpo" @submit.prevent="salvar">
      <div class="modal-principal">
        <InputText
          ref="campoTitulo"
          v-model="titulo"
          class="campo-titulo"
          placeholder="O que precisa ser feito?"
          aria-label="Título"
          maxlength="200"
          fluid
        />
        <div class="field">
          <label for="modal-descricao">Descrição</label>
          <Textarea
            id="modal-descricao"
            v-model="descricao"
            rows="7"
            maxlength="5000"
            auto-resize
            fluid
            placeholder="Adicione detalhes, links ou critérios de pronto"
          />
        </div>
      </div>

      <aside class="modal-lateral">
        <h2 class="modal-lateral-titulo">Detalhes</h2>
        <div class="field">
          <label for="modal-status">Status</label>
          <Select v-model="status" input-id="modal-status" :options="STATUS" placeholder="Selecione..." fluid>
            <template #value="{ value, placeholder }">
              <StatusBadge v-if="value" :status="value" />
              <span v-else>{{ placeholder }}</span>
            </template>
            <template #option="{ option }"><StatusBadge :status="option" /></template>
          </Select>
        </div>
        <div class="field">
          <label for="modal-prioridade">Prioridade</label>
          <Select v-model="prioridade" input-id="modal-prioridade" :options="PRIORIDADES" placeholder="Selecione..." fluid>
            <template #value="{ value, placeholder }">
              <PrioridadeIcone v-if="value" :prioridade="value" com-rotulo />
              <span v-else>{{ placeholder }}</span>
            </template>
            <template #option="{ option }"><PrioridadeIcone :prioridade="option" com-rotulo /></template>
          </Select>
        </div>
        <div class="field">
          <label for="modal-vencimento">
            <span>Vencimento</span>
            <span class="vencimento-opcional">Opcional</span>
          </label>
          <DatePicker
            v-model="data"
            input-id="modal-vencimento"
            date-format="dd/mm/yy"
            placeholder="dd/mm/aaaa"
            show-icon
            icon-display="input"
            show-button-bar
            fluid
          />
          <p class="vencimento-ajuda">Defina até quando esta tarefa deve ser concluída.</p>
        </div>
        <p v-if="tarefa?.criadoEm" class="modal-meta">Criada em {{ formatarData(tarefa.criadoEm.slice(0, 10)) }}</p>
      </aside>
    </form>

    <template #footer>
      <Button v-if="tarefa" label="Excluir" severity="danger" text @click="confirmarExclusao">
        <template #icon><Trash2 :size="14" aria-hidden="true" /></template>
      </Button>
      <span class="espaco" />
      <Button label="Cancelar" severity="secondary" text @click="visivel = false" />
      <Button type="submit" form="form-tarefa" :label="tarefa ? 'Salvar alterações' : 'Criar tarefa'" :disabled="!podeSalvar" :loading="salvando" />
    </template>
  </Dialog>
</template>
