import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';
import PrimeVue from 'primevue/config';
import ConfirmationService from 'primevue/confirmationservice';
import ToastService from 'primevue/toastservice';

/*
 * PrimeVue: biblioteca de componentes prontos (botões, campos, tabelas, janelas, avisos...).
 * Usamos o tema Aura com as cores do projeto (azul) e os mesmos tons de fundo do modo claro e escuro.
 * Os componentes são importados em cada arquivo .vue que os usa (ex.: import Button from 'primevue/button').
 */
const TemaTarefas = definePreset(Aura, {
  semantic: {
    primary: {
      50: '{blue.50}',
      100: '{blue.100}',
      200: '{blue.200}',
      300: '{blue.300}',
      400: '{blue.400}',
      500: '{blue.500}',
      600: '{blue.600}',
      700: '{blue.700}',
      800: '{blue.800}',
      900: '{blue.900}',
      950: '{blue.950}',
    },
    colorScheme: {
      light: {
        primary: { color: '#0c66e4', contrastColor: '#ffffff', hoverColor: '#0055cc', activeColor: '#09326c' },
        surface: {
          0: '#ffffff', 50: '#f7f8f9', 100: '#f1f2f4', 200: '#dcdfe4', 300: '#b3b9c4', 400: '#8590a2',
          500: '#626f86', 600: '#44546f', 700: '#2c3e5d', 800: '#172b4d', 900: '#091e42', 950: '#050f21',
        },
      },
      dark: {
        primary: { color: '#579dff', contrastColor: '#1d2125', hoverColor: '#85b8ff', activeColor: '#cce0ff' },
        surface: {
          0: '#ffffff', 50: '#dee4ea', 100: '#b6c2cf', 200: '#9fadbc', 300: '#8c9bab', 400: '#738496',
          500: '#596773', 600: '#4a5560', 700: '#38414a', 800: '#2c333a', 900: '#22272b', 950: '#1d2125',
        },
      },
    },
  },
});

// Textos dos componentes em português (calendário, senha, confirmação, tabela...).
const ptBR = {
  accept: 'Sim',
  reject: 'Não',
  choose: 'Escolher',
  cancel: 'Cancelar',
  clear: 'Limpar',
  today: 'Hoje',
  weekHeader: 'Sem',
  firstDayOfWeek: 0,
  dateFormat: 'dd/mm/yy',
  dayNames: ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'],
  dayNamesShort: ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'],
  dayNamesMin: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'],
  monthNames: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
  monthNamesShort: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
  passwordPrompt: 'Digite uma senha',
  weak: 'Fraca',
  medium: 'Média',
  strong: 'Forte',
  emptyMessage: 'Nenhum resultado',
  emptyFilterMessage: 'Nenhum resultado encontrado',
  emptySelectionMessage: 'Nada selecionado',
  aria: {
    close: 'Fechar',
    previousPageLabel: 'Página anterior',
    nextPageLabel: 'Próxima página',
    firstPageLabel: 'Primeira página',
    lastPageLabel: 'Última página',
    rowsPerPageLabel: 'Linhas por página',
    prevMonth: 'Mês anterior',
    nextMonth: 'Próximo mês',
    showPassword: 'Mostrar senha',
    hidePassword: 'Esconder senha',
  },
};

export function instalarPrimeVue(app) {
  app.use(PrimeVue, {
    theme: {
      preset: TemaTarefas,
      // O app troca o tema com data-theme="dark|light" no <html>; o PrimeVue acompanha o mesmo seletor.
      options: { darkModeSelector: '[data-theme="dark"]' },
    },
    locale: ptBR,
  });
  app.use(ToastService); // avisos (useToast)
  app.use(ConfirmationService); // janelas de confirmação (useConfirm)
}
