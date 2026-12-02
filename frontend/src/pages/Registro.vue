<script setup>
import { ref } from 'vue';
import { mensagemErro } from '../api/erros';
import { link } from '../navegacao';
import { cadastrar } from '../stores/auth';
import { EMAIL_MAX, SENHA_MAX, validarEmail, validarNome, validarSenhaCadastro } from '../utils/validacao';

const nome = ref('');
const email = ref('');
const senha = ref('');
const erros = ref({ nome: '', email: '', senha: '' });
const erro = ref('');
const carregando = ref(false);

async function enviar() {
  if (carregando.value) return;
  erro.value = '';
  erros.value = { nome: validarNome(nome.value), email: validarEmail(email.value), senha: validarSenhaCadastro(senha.value) };
  if (erros.value.nome || erros.value.email || erros.value.senha) return;

  carregando.value = true;
  try {
    await cadastrar(nome.value.trim(), email.value.trim().toLowerCase(), senha.value);
  } catch (e) {
    erro.value =
      e instanceof TypeError
        ? 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.'
        : mensagemErro(e, 'Não foi possível criar a conta. Verifique os dados e tente novamente.');
  } finally {
    senha.value = '';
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
      <h2>Criar conta</h2>
      <p class="auth-subtitle">Leva menos de um minuto.</p>

      <div v-if="erro" class="error-message" role="alert">{{ erro }}</div>

      <form novalidate @submit.prevent="enviar">
        <div :class="['field', { 'field-invalido': erros.nome }]">
          <label for="nome">Nome</label>
          <input id="nome" v-model="nome" placeholder="Seu nome" maxlength="100" autocomplete="name" :disabled="carregando" required />
          <span v-if="erros.nome" class="field-erro">{{ erros.nome }}</span>
        </div>
        <div :class="['field', { 'field-invalido': erros.email }]">
          <label for="email">E-mail</label>
          <input
            id="email"
            v-model="email"
            type="email"
            placeholder="voce@exemplo.com"
            autocomplete="username"
            :maxlength="EMAIL_MAX"
            :disabled="carregando"
            required
          />
          <span v-if="erros.email" class="field-erro">{{ erros.email }}</span>
        </div>
        <div :class="['field', { 'field-invalido': erros.senha }]">
          <label for="senha">Senha</label>
          <input
            id="senha"
            v-model="senha"
            type="password"
            placeholder="Mínimo 6 caracteres"
            autocomplete="new-password"
            :maxlength="SENHA_MAX"
            :disabled="carregando"
            required
          />
          <span v-if="erros.senha" class="field-erro">{{ erros.senha }}</span>
        </div>
        <button class="btn btn-primary" type="submit" :disabled="carregando">
          {{ carregando ? 'Criando...' : 'Cadastrar' }}
        </button>
      </form>

      <div class="auth-footer">Já tem conta? <a :href="link('/login')">Entrar</a></div>
    </div>
  </div>
</template>
