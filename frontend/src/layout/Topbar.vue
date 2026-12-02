<script setup>
import { Moon, PanelLeft, Plus, Settings, Sun } from '@lucide/vue';
import { link } from '../navegacao';
import { definirTema, resolvido } from '../stores/tema';
import { abrirCriar } from '../stores/ui';
import BuscaGlobal from './BuscaGlobal.vue';
import MenuUsuario from './MenuUsuario.vue';
import Notificacoes from './Notificacoes.vue';

defineProps({ menuAberto: { type: Boolean, required: true } });
defineEmits(['alternar-menu']);
</script>

<template>
  <div class="topbar">
    <div class="topbar-esq">
      <button
        type="button"
        class="btn btn-subtle btn-icone"
        :aria-label="menuAberto ? 'Recolher menu lateral' : 'Abrir menu lateral'"
        :aria-expanded="menuAberto"
        @click="$emit('alternar-menu')"
      >
        <PanelLeft :size="18" aria-hidden="true" />
      </button>
      <a :href="link('/para-voce')" class="marca">
        <span class="auth-brand-icon">T</span>
        <span class="marca-nome">Tarefas</span>
      </a>
    </div>

    <div class="topbar-centro">
      <BuscaGlobal />
      <button type="button" class="btn btn-primary" @click="abrirCriar()">
        <Plus :size="16" aria-hidden="true" /> <span class="btn-texto">Criar</span>
      </button>
    </div>

    <div class="topbar-dir">
      <button
        type="button"
        class="btn btn-subtle btn-icone"
        :aria-label="resolvido === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'"
        @click="definirTema(resolvido === 'dark' ? 'claro' : 'escuro')"
      >
        <Sun v-if="resolvido === 'dark'" :size="18" aria-hidden="true" />
        <Moon v-else :size="18" aria-hidden="true" />
      </button>
      <Notificacoes />
      <a :href="link('/configuracoes')" class="btn btn-subtle btn-icone" aria-label="Configurações">
        <Settings :size="18" aria-hidden="true" />
      </a>
      <MenuUsuario />
    </div>
  </div>
</template>
