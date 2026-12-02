<script setup>
import { ref } from 'vue';
import { Download, LogOut, Monitor, Moon, ShieldCheck, Sun } from '@lucide/vue';
import { api } from '../api/api';
import { mensagemErro } from '../api/erros';
import Avatar from '../components/Avatar.vue';
import CabecalhoPagina from '../components/CabecalhoPagina.vue';
import { sair, usuario } from '../stores/auth';
import { tarefas } from '../stores/tarefas';
import { definirTema, tema } from '../stores/tema';
import { exportarCSV } from '../utils/exportar';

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
          <span :class="['badge', 'badge-perfil', `badge-perfil-${usuario?.perfil?.toLowerCase()}`]">{{ usuario?.perfil }}</span>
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
      <button type="button" class="btn btn-secondary" :disabled="tarefas.length === 0" @click="exportarCSV(tarefas)">
        <Download :size="14" aria-hidden="true" /> Exportar tarefas
      </button>
    </section>

    <section class="painel">
      <h2 class="painel-titulo">Sessão</h2>
      <p class="painel-texto">
        Confira na API se o seu token de acesso (JWT) é válido. Ele fica só na memória desta aba e expira em poucos minutos;
        quando expira, a sessão é renovada automaticamente com o refresh token (cookie HttpOnly).
      </p>
      <div class="config-sessao-botoes">
        <button type="button" class="btn btn-secondary" :disabled="conferindo" @click="conferirSessao">
          <ShieldCheck :size="14" aria-hidden="true" /> {{ conferindo ? 'Consultando...' : 'Conferir sessão' }}
        </button>
        <button type="button" class="btn btn-secondary" @click="sair">
          <LogOut :size="14" aria-hidden="true" /> Sair da conta
        </button>
      </div>
      <p v-if="resultadoSessao" :class="['config-sessao-resultado', resultadoSessao.ok ? 'texto-sucesso' : 'texto-perigo']" role="status">
        {{ resultadoSessao.texto }}
      </p>
    </section>
  </div>
</template>
