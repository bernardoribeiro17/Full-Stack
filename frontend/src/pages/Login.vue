<script setup>
import { ref } from 'vue';
import { mensagemErro } from '../api/erros';
import { link } from '../navegacao';
import { avisoSessao, entrar } from '../stores/auth';
import { EMAIL_MAX, SENHA_MAX, validarEmail, validarSenhaLogin } from '../utils/validacao';

// Estado do formulário: ref() cria valores reativos; v-model liga cada campo à sua variável.
const email = ref('');
const senha = ref('');
const erros = ref({ email: '', senha: '' });
// Só mostra o erro de um campo depois que o usuário saiu dele ou tentou enviar.
const tocados = ref({ email: false, senha: false });
const erro = ref('');
const carregando = ref(false);
const capsLock = ref(false);
const campoEmail = ref(null);
const campoSenha = ref(null);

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
  if (erros.value.email) return campoEmail.value?.focus();
  if (erros.value.senha) return campoSenha.value?.focus();

  carregando.value = true;
  try {
    await entrar(email.value.toLowerCase(), senha.value);
    // Deu certo: o App.vue troca o login pela aplicação (usuario deixou de ser null).
  } catch (e) {
    if (e instanceof TypeError) {
      erro.value = 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.';
    } else if (e.status === 401) {
      // Não revela se o e-mail existe: a mesma mensagem para e-mail ou senha errados.
      erro.value = 'E-mail ou senha inválidos.';
      campoSenha.value?.focus();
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

      <div v-if="erro" class="error-message" role="alert">{{ erro }}</div>
      <div v-else-if="avisoSessao" class="error-message" role="status">{{ avisoSessao }}</div>

      <!-- @submit.prevent: envia pelo JavaScript sem recarregar a página.
           novalidate: usamos nossas próprias mensagens em vez dos balões do navegador. -->
      <form novalidate @submit.prevent="enviar">
        <div :class="['field', { 'field-invalido': tocados.email && erros.email }]">
          <label for="email">E-mail</label>
          <input
            id="email"
            ref="campoEmail"
            v-model="email"
            type="email"
            autocomplete="username"
            inputmode="email"
            autocapitalize="none"
            spellcheck="false"
            placeholder="voce@exemplo.com"
            :maxlength="EMAIL_MAX"
            :aria-invalid="!!(tocados.email && erros.email)"
            :aria-describedby="tocados.email && erros.email ? 'email-erro' : undefined"
            :disabled="carregando"
            required
            @input="aoDigitar('email')"
            @blur="aoSair('email')"
          />
          <span v-if="tocados.email && erros.email" id="email-erro" class="field-erro">{{ erros.email }}</span>
        </div>

        <div :class="['field', { 'field-invalido': tocados.senha && erros.senha }]">
          <label for="senha">Senha</label>
          <!-- type="password" esconde os caracteres na tela, mas não criptografa nada (para isso existe HTTPS). -->
          <input
            id="senha"
            ref="campoSenha"
            v-model="senha"
            type="password"
            autocomplete="current-password"
            placeholder="••••••••"
            :maxlength="SENHA_MAX"
            :aria-invalid="!!(tocados.senha && erros.senha)"
            :aria-describedby="tocados.senha && erros.senha ? 'senha-erro' : undefined"
            :disabled="carregando"
            required
            @input="aoDigitar('senha')"
            @blur="aoSair('senha')"
            @keyup="capsLock = $event.getModifierState('CapsLock')"
          />
          <span v-if="tocados.senha && erros.senha" id="senha-erro" class="field-erro">{{ erros.senha }}</span>
          <span v-if="capsLock" class="field-aviso">Caps Lock está ativado</span>
        </div>

        <button class="btn btn-primary" type="submit" :disabled="carregando">
          {{ carregando ? 'Entrando...' : 'Entrar' }}
        </button>
      </form>

      <div class="auth-footer">Não tem conta? <a :href="link('/registro')">Cadastre-se</a></div>
    </div>
  </div>
</template>
