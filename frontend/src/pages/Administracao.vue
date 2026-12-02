<script setup>
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Message from 'primevue/message';
import { ShieldAlert } from '@lucide/vue';
import { onMounted, ref } from 'vue';
import { api } from '../api/api';
import { ErroApi, mensagemErro } from '../api/erros';
import CabecalhoPagina from '../components/CabecalhoPagina.vue';
import EstadoVazio from '../components/EstadoVazio.vue';
import PerfilTag from '../components/PerfilTag.vue';
import { useAuthStore } from '../stores/auth';
import { formatarData } from '../utils/datas';

/*
 * Área administrativa (/admin): GET /api/usuarios (só ADMIN).
 * O menu esconde o item e o Router (meta.admin) desvia o CLIENTE para o painel, mas isso é só conveniência:
 * quem realmente nega o acesso é a API, com 403 Forbidden (teste em Configurações → "Testar acesso de ADMIN").
 */
const auth = useAuthStore();
const usuarios = ref([]);
const carregando = ref(true);
const proibido = ref(false);
const erro = ref('');

onMounted(async () => {
  try {
    usuarios.value = await api('/usuarios');
  } catch (e) {
    if (e instanceof ErroApi && e.status === 403) proibido.value = true;
    else erro.value = mensagemErro(e, 'Não foi possível carregar os usuários.');
  } finally {
    carregando.value = false;
  }
});
</script>

<template>
  <div class="pagina">
    <CabecalhoPagina titulo="Usuários" subtitulo="Área administrativa: todos os usuários cadastrados." :migalhas="['Administração']" />

    <EstadoVazio
      v-if="proibido"
      titulo="Acesso negado (403)"
      :texto="`Você está autenticado, mas o seu perfil (${auth.usuario?.perfil}) não tem permissão para esta área. Quem decidiu foi a API, não a tela.`"
    >
      <template #icone><ShieldAlert :size="32" aria-hidden="true" /></template>
    </EstadoVazio>

    <Message v-else-if="erro" severity="error">{{ erro }}</Message>

    <DataTable
      v-else
      :value="usuarios"
      :loading="carregando"
      data-key="id"
      sort-field="criadoEm"
      :sort-order="1"
      paginator
      :rows="10"
      class="tabela-usuarios"
    >
      <Column field="nome" header="Nome" sortable />
      <Column field="email" header="E-mail" sortable>
        <template #body="{ data: u }"><span class="texto-suave">{{ u.email }}</span></template>
      </Column>
      <Column field="perfil" header="Perfil" sortable>
        <template #body="{ data: u }"><PerfilTag :perfil="u.perfil" /></template>
      </Column>
      <Column field="totalTarefas" header="Tarefas" sortable />
      <Column field="criadoEm" header="Cadastro" sortable>
        <template #body="{ data: u }"><span class="texto-suave">{{ formatarData(u.criadoEm.slice(0, 10)) }}</span></template>
      </Column>
      <template #footer>{{ usuarios.length }} {{ usuarios.length === 1 ? 'usuário' : 'usuários' }}</template>
    </DataTable>
  </div>
</template>
