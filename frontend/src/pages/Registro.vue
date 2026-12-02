<script setup>
import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import Message from 'primevue/message';
import Password from 'primevue/password';
import { ref } from 'vue';
import { mensagemErro } from '../api/erros';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { EMAIL_MAX, SENHA_MAX, validarEmail, validarNome, validarSenhaCadastro } from '../utils/validacao';

const auth = useAuthStore();
const router = useRouter();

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
    await auth.cadastrar(nome.value.trim(), email.value.trim().toLowerCase(), senha.value);
    await router.replace('/para-voce');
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

      <Message v-if="erro" severity="error" class="auth-mensagem" role="alert">{{ erro }}</Message>

      <form novalidate @submit.prevent="enviar">
        <div class="field">
          <label for="nome">Nome</label>
          <InputText id="nome" v-model="nome" placeholder="Seu nome" maxlength="100" autocomplete="name" :invalid="!!erros.nome" :disabled="carregando" fluid />
          <Message v-if="erros.nome" severity="error" size="small" variant="simple">{{ erros.nome }}</Message>
        </div>
        <div class="field">
          <label for="email">E-mail</label>
          <InputText
            id="email"
            v-model="email"
            type="email"
            placeholder="voce@exemplo.com"
            autocomplete="username"
            :maxlength="EMAIL_MAX"
            :invalid="!!erros.email"
            :disabled="carregando"
            fluid
          />
          <Message v-if="erros.email" severity="error" size="small" variant="simple">{{ erros.email }}</Message>
        </div>
        <div class="field">
          <label for="senha">Senha</label>
          <!-- feedback=false: o painel de força da senha ficaria por cima do botão Cadastrar.
               A regra (mínimo 6 caracteres) é validada aqui e de novo na API. -->
          <Password
            v-model="senha"
            input-id="senha"
            placeholder="Mínimo 6 caracteres"
            autocomplete="new-password"
            :maxlength="SENHA_MAX"
            :feedback="false"
            toggle-mask
            :invalid="!!erros.senha"
            :disabled="carregando"
            fluid
          />
          <Message v-if="erros.senha" severity="error" size="small" variant="simple">{{ erros.senha }}</Message>
        </div>
        <Button type="submit" :label="carregando ? 'Criando...' : 'Cadastrar'" :loading="carregando" fluid />
      </form>

      <div class="auth-footer">Já tem conta? <RouterLink to="/login">Entrar</RouterLink></div>
    </div>
  </div>
</template>
