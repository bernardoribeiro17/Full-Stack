<script setup>
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import Message from 'primevue/message';
import Password from 'primevue/password';
import { ref } from 'vue';
import { mensagemErro } from '../api/erros';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { EMAIL_MAX, SENHA_MAX, validarEmail, validarSenhaLogin } from '../utils/validacao';

// A página não conhece os detalhes da API: chama a action entrar() da store.
const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

// Estado do formulário: ref() cria valores reativos; v-model liga cada campo à sua variável.
const email = ref('');
const senha = ref('');
const erros = ref({ email: '', senha: '' });
// Só mostra o erro de um campo depois que o usuário saiu dele ou tentou enviar.
const tocados = ref({ email: false, senha: false });
const erro = ref('');
const carregando = ref(false);
const capsLock = ref(false);

// Leva o foco a um campo pelo id (os campos do PrimeVue recebem o id no <input> por dentro).
function focar(id) {
  document.getElementById(id)?.focus();
}

const validadores = { email: validarEmail, senha: validarSenhaLogin };

function aoDigitar(campo) {
  erro.value = '';
  // Depois de tocado, revalida enquanto digita para o erro sumir assim que for corrigido.
  if (tocados.value[campo]) erros.value[campo] = validadores[campo](campo === 'email' ? email.value : senha.value);
}

function aoSair(campo) {
  if (campo === 'email') email.value = email.value.trim();
  if (campo === 'senha') capsLock.value = false;
  tocados.value[campo] = true;
  erros.value[campo] = validadores[campo](campo === 'email' ? email.value : senha.value);
}

async function enviar() {
  if (carregando.value) return; // evita enviar duas vezes
  erro.value = '';
  email.value = email.value.trim();
  erros.value = { email: validarEmail(email.value), senha: validarSenhaLogin(senha.value) };
  tocados.value = { email: true, senha: true };
  // Leva o foco ao primeiro campo com problema.
  if (erros.value.email) return focar('email');
  if (erros.value.senha) return focar('senha');

  carregando.value = true;
  try {
    await auth.entrar(email.value.toLowerCase(), senha.value);
    // Volta para a página que a pessoa tentou abrir antes do login (?redirect=...), ou vai para o painel.
    const destino = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/') ? route.query.redirect : '/para-voce';
    // replace: o login não fica no histórico (o botão Voltar não retorna para ele).
    await router.replace(destino);
  } catch (e) {
    if (e instanceof TypeError) {
      erro.value = 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.';
    } else if (e.status === 401) {
      // Não revela se o e-mail existe: a mesma mensagem para e-mail ou senha errados.
      erro.value = 'E-mail ou senha inválidos.';
      focar('senha');
    } else if (e.status === 429) {
      erro.value = 'Muitas tentativas de login. Aguarde um minuto e tente novamente.';
    } else {
      erro.value = mensagemErro(e, 'Não foi possível entrar. Tente novamente.');
    }
  } finally {
    senha.value = ''; // a senha não fica guardada na memória da tela
    carregando.value = false;
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-brand">
        <div class="auth-brand-icon">T</div>
        <span class="auth-brand-title">Tarefas</span>
      </div>
      <h2>Entrar</h2>
      <p class="auth-subtitle">Acesse sua conta para ver suas tarefas.</p>

      <Message v-if="erro" severity="error" class="auth-mensagem" role="alert">{{ erro }}</Message>
      <Message v-else-if="auth.avisoSessao" severity="warn" class="auth-mensagem">{{ auth.avisoSessao }}</Message>

      <!-- @submit.prevent: envia pelo JavaScript sem recarregar a página.
           novalidate: usamos nossas próprias mensagens em vez dos balões do navegador. -->
      <form novalidate @submit.prevent="enviar">
        <div class="field">
          <label for="email">E-mail</label>
          <InputText
            id="email"
            v-model="email"
            type="email"
            autocomplete="username"
            inputmode="email"
            autocapitalize="none"
            spellcheck="false"
            placeholder="voce@exemplo.com"
            :maxlength="EMAIL_MAX"
            :invalid="!!(tocados.email && erros.email)"
            :aria-describedby="tocados.email && erros.email ? 'email-erro' : undefined"
            :disabled="carregando"
            fluid
            @input="aoDigitar('email')"
            @blur="aoSair('email')"
          />
          <Message v-if="tocados.email && erros.email" id="email-erro" severity="error" size="small" variant="simple">{{ erros.email }}</Message>
        </div>

        <div class="field">
          <label for="senha">Senha</label>
          <!-- type="password" esconde os caracteres na tela, mas não criptografa nada (para isso existe HTTPS). -->
          <Password
            v-model="senha"
            input-id="senha"
            autocomplete="current-password"
            placeholder="••••••••"
            :maxlength="SENHA_MAX"
            :feedback="false"
            toggle-mask
            :invalid="!!(tocados.senha && erros.senha)"
            :aria-describedby="tocados.senha && erros.senha ? 'senha-erro' : undefined"
            :disabled="carregando"
            fluid
            @input="aoDigitar('senha')"
            @blur="aoSair('senha')"
            @keyup="capsLock = $event.getModifierState?.('CapsLock') ?? false"
          />
          <Message v-if="tocados.senha && erros.senha" id="senha-erro" severity="error" size="small" variant="simple">{{ erros.senha }}</Message>
          <Message v-if="capsLock" severity="warn" size="small" variant="simple">Caps Lock está ativado</Message>
        </div>

        <Button type="submit" :label="carregando ? 'Entrando...' : 'Entrar'" :loading="carregando" fluid />
      </form>

      <div class="auth-footer">Não tem conta? <RouterLink to="/registro">Cadastre-se</RouterLink></div>
    </div>
  </div>
</template>
