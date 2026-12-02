<script setup>
import { ref } from 'vue';
import { LogOut, Settings } from '@lucide/vue';
import Avatar from '../components/Avatar.vue';
import { useForaClick } from '../composables/useForaClick';
import { link } from '../navegacao';
import { sair, usuario } from '../stores/auth';

const aberto = ref(false);
const raiz = ref(null);
useForaClick(raiz, aberto, () => (aberto.value = false));
</script>

<template>
  <div ref="raiz" class="pop-ancora">
    <button type="button" class="btn-avatar" aria-label="Menu da conta" :aria-expanded="aberto" @click="aberto = !aberto">
      <Avatar :nome="usuario?.nome" :tamanho="28" />
    </button>
    <div v-if="aberto" class="pop pop-direita pop-conta">
      <div class="conta-cabecalho">
        <Avatar :nome="usuario?.nome" :tamanho="36" />
        <div>
          <p class="conta-nome">{{ usuario?.nome }}</p>
          <p class="conta-email">{{ usuario?.email }}</p>
          <span :class="['badge', 'badge-perfil', `badge-perfil-${usuario?.perfil?.toLowerCase()}`]">{{ usuario?.perfil }}</span>
        </div>
      </div>
      <a :href="link('/configuracoes')" class="pop-item" @click="aberto = false">
        <span class="pop-item-linha"><Settings :size="16" aria-hidden="true" /> Configurações</span>
      </a>
      <button type="button" class="pop-item" @click="sair">
        <span class="pop-item-linha"><LogOut :size="16" aria-hidden="true" /> Sair</span>
      </button>
    </div>
  </div>
</template>
