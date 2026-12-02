<script setup>
import { Moon, PanelLeft, Plus, Settings, Sun } from '@lucide/vue';
import { storeToRefs } from 'pinia';
import Button from 'primevue/button';
import { useTemaStore } from '../stores/tema';
import { useUiStore } from '../stores/ui';
import BuscaGlobal from './BuscaGlobal.vue';
import MenuUsuario from './MenuUsuario.vue';
import Notificacoes from './Notificacoes.vue';

defineProps({ menuAberto: { type: Boolean, required: true } });
defineEmits(['alternar-menu']);

const temaStore = useTemaStore();
const { resolvido } = storeToRefs(temaStore);
const { definirTema } = temaStore;
const { abrirCriar } = useUiStore();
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
      <RouterLink to="/para-voce" class="marca">
        <span class="auth-brand-icon">T</span>
        <span class="marca-nome">Tarefas</span>
      </RouterLink>
    </div>

    <div class="topbar-centro">
      <BuscaGlobal />
      <Button class="btn-criar" aria-label="Criar" @click="abrirCriar()">
        <Plus :size="16" aria-hidden="true" /> <span class="btn-texto">Criar</span>
      </Button>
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
      <RouterLink to="/configuracoes" class="btn btn-subtle btn-icone" aria-label="Configurações">
        <Settings :size="18" aria-hidden="true" />
      </RouterLink>
      <MenuUsuario />
    </div>
  </div>
</template>
