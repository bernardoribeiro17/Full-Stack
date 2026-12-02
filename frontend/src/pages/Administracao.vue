<script setup>
import { onMounted, ref } from 'vue';
import { ShieldAlert } from '@lucide/vue';
import { api } from '../api/api';
import { ErroApi, mensagemErro } from '../api/erros';
import CabecalhoPagina from '../components/CabecalhoPagina.vue';
import EstadoVazio from '../components/EstadoVazio.vue';
import { usuario } from '../stores/auth';
import { formatarData } from '../utils/datas';

/*
 * Área administrativa: GET /api/usuarios (só ADMIN).
 * O menu só mostra este item para ADMIN, mas isso é apenas experiência: um CLIENTE que digitar
 * #/administracao na barra de endereço chega aqui, e quem nega o acesso é a API, com 403 Forbidden.
 */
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

    <p v-if="carregando" class="carregando">Carregando usuários...</p>

    <EstadoVazio
      v-else-if="proibido"
      titulo="Acesso negado (403)"
      :texto="`Você está autenticado, mas o seu perfil (${usuario?.perfil}) não tem permissão para esta área. Quem decidiu foi a API, não a tela.`"
    >
      <template #icone><ShieldAlert :size="32" aria-hidden="true" /></template>
    </EstadoVazio>

    <div v-else-if="erro" class="bloco-erro"><p>{{ erro }}</p></div>

    <template v-else>
      <div class="tabela-rolagem">
        <table class="tabela tabela-estatica">
          <thead>
            <tr>
              <th scope="col">Nome</th>
              <th scope="col">E-mail</th>
              <th scope="col">Perfil</th>
              <th scope="col">Tarefas</th>
              <th scope="col">Cadastro</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in usuarios" :key="u.id">
              <td>{{ u.nome }}</td>
              <td class="texto-suave">{{ u.email }}</td>
              <td><span :class="['badge', 'badge-perfil', `badge-perfil-${u.perfil.toLowerCase()}`]">{{ u.perfil }}</span></td>
              <td>{{ u.totalTarefas }}</td>
              <td class="texto-suave">{{ formatarData(u.criadoEm.slice(0, 10)) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="tabela-rodape">{{ usuarios.length }} {{ usuarios.length === 1 ? 'usuário' : 'usuários' }}</p>
    </template>
  </div>
</template>
