<script setup>
import { ref } from 'vue';
import { Download, LogOut, Monitor, Moon, Shield, ShieldCheck, Sun } from '@lucide/vue';
import { storeToRefs } from 'pinia';
import Button from 'primevue/button';
import Message from 'primevue/message';
import { useRouter } from 'vue-router';
import { api } from '../api/api';
import { ErroApi, mensagemErro } from '../api/erros';
import Avatar from '../components/Avatar.vue';
import CabecalhoPagina from '../components/CabecalhoPagina.vue';
import PerfilTag from '../components/PerfilTag.vue';
import { useAuthStore } from '../stores/auth';
import { useTarefasStore } from '../stores/tarefas';
import { useTemaStore } from '../stores/tema';
import { exportarCSV } from '../utils/exportar';

const auth = useAuthStore();
const { usuario } = storeToRefs(auth);
const { tarefas } = storeToRefs(useTarefasStore());
const temaStore = useTemaStore();
const { tema } = storeToRefs(temaStore);
const { definirTema } = temaStore;
const router = useRouter();

async function sair() {
  await auth.sair();
  router.replace('/login');
}

const TEMAS = [
  { valor: 'escuro', rotulo: 'Escuro', icone: Moon, descricao: 'Fundo escuro.' },
  { valor: 'claro', rotulo: 'Claro', icone: Sun, descricao: 'Fundo branco.' },
  { valor: 'sistema', rotulo: 'Sistema', icone: Monitor, descricao: 'Segue o tema do seu dispositivo.' },
];

// "Conferir sessão": chama a rota protegida GET /api/auth/me com o header Authorization: Bearer <token>.
// O AuthGuard do backend verifica a assinatura e a expiração do JWT antes de responder.
const conferindo = ref(false);
const resultadoSessao = ref(null); // { ok: boolean, texto: string }

async function conferirSessao() {
  conferindo.value = true;
  resultadoSessao.value = null;
  try {
    const dados = await api('/auth/me');
    resultadoSessao.value = { ok: true, texto: `Sessão válida. A API confirmou: ${dados.nome} (${dados.email}), perfil ${dados.perfil}.` };
  } catch (e) {
    resultadoSessao.value = { ok: false, texto: mensagemErro(e, 'Não foi possível consultar a sessão.') };
  } finally {
    conferindo.value = false;
  }
}

// "Testar acesso de ADMIN": chama GET /api/usuarios mesmo sem ser ADMIN.
// O menu e o Router escondem a área administrativa, mas quem decide é a API: CLIENTE recebe 403.
const testandoAdmin = ref(false);
const resultadoAdmin = ref(null);

async function testarAcessoAdmin() {
  testandoAdmin.value = true;
  resultadoAdmin.value = null;
  try {
    const usuarios = await api('/usuarios');
    resultadoAdmin.value = { ok: true, texto: `200 OK: a API liberou o acesso (${usuarios.length} usuários).` };
  } catch (e) {
    const texto =
      e instanceof ErroApi && e.status === 403
        ? `403 Forbidden: você está autenticado, mas a API negou porque o seu perfil é ${usuario.value?.perfil}.`
        : mensagemErro(e, 'Não foi possível consultar a API.');
    resultadoAdmin.value = { ok: false, texto };
  } finally {
    testandoAdmin.value = false;
  }
}
</script>

<template>
  <div class="pagina pagina-estreita">
    <CabecalhoPagina titulo="Configurações" />

    <section class="painel">
      <h2 class="painel-titulo">Conta</h2>
      <div class="config-conta">
        <Avatar :nome="usuario?.nome" :tamanho="48" />
        <div>
          <p class="conta-nome">{{ usuario?.nome }}</p>
          <p class="conta-email">{{ usuario?.email }}</p>
          <PerfilTag :perfil="usuario?.perfil" />
        </div>
      </div>
    </section>

    <section class="painel">
      <h2 class="painel-titulo">Aparência</h2>
      <div class="temas" role="radiogroup" aria-label="Tema">
        <button
          v-for="t in TEMAS"
          :key="t.valor"
          type="button"
          role="radio"
          :aria-checked="tema === t.valor"
          :class="['tema-opcao', { 'tema-opcao-ativa': tema === t.valor }]"
          @click="definirTema(t.valor)"
        >
          <component :is="t.icone" :size="20" aria-hidden="true" />
          <span class="tema-rotulo">{{ t.rotulo }}</span>
          <span class="tema-descricao">{{ t.descricao }}</span>
        </button>
      </div>
    </section>

    <section class="painel">
      <h2 class="painel-titulo">Dados</h2>
      <p class="painel-texto">Baixe todas as suas tarefas em uma planilha (CSV, abre no Excel).</p>
      <Button label="Exportar tarefas" severity="secondary" :disabled="tarefas.length === 0" @click="exportarCSV(tarefas)">
        <template #icon><Download :size="14" aria-hidden="true" /></template>
      </Button>
    </section>

    <section class="painel">
      <h2 class="painel-titulo">Sessão</h2>
      <p class="painel-texto">
        Confira na API se o seu token de acesso (JWT) é válido. Ele fica só na memória desta aba e expira em poucos minutos;
        quando expira, a sessão é renovada automaticamente com o refresh token (cookie HttpOnly).
      </p>
      <div class="config-sessao-botoes">
        <Button label="Conferir sessão" severity="secondary" :loading="conferindo" @click="conferirSessao">
          <template #icon><ShieldCheck :size="14" aria-hidden="true" /></template>
        </Button>
        <Button label="Sair da conta" severity="secondary" outlined @click="sair">
          <template #icon><LogOut :size="14" aria-hidden="true" /></template>
        </Button>
      </div>
      <Message v-if="resultadoSessao" :severity="resultadoSessao.ok ? 'success' : 'error'" class="config-sessao-resultado" role="status">
        {{ resultadoSessao.texto }}
      </Message>
    </section>

    <section class="painel">
      <h2 class="painel-titulo">Autorização</h2>
      <p class="painel-texto">
        Chama a rota administrativa <code>GET /api/usuarios</code> com o seu token. Com perfil CLIENTE a API responde
        403, mesmo que alguém force o acesso pela tela: a API, não o menu, é a autoridade.
      </p>
      <Button label="Testar acesso de ADMIN" severity="secondary" :loading="testandoAdmin" @click="testarAcessoAdmin">
        <template #icon><Shield :size="14" aria-hidden="true" /></template>
      </Button>
      <Message v-if="resultadoAdmin" :severity="resultadoAdmin.ok ? 'success' : 'error'" class="config-sessao-resultado" role="status">
        {{ resultadoAdmin.texto }}
      </Message>
    </section>
  </div>
</template>
