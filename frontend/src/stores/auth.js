import { defineStore } from 'pinia';
import { api } from '../api/api';
import { ErroApi, erroDaResposta } from '../api/erros';

/*
 * Store de autenticação (Pinia): o mesmo estado para o login, o menu, as páginas e o Router.
 *
 * Onde fica cada token:
 *  - accessToken (JWT, curta duração): em MEMÓRIA, aqui na store. Não vai para o localStorage.
 *    Ao recarregar a página (F5) a memória é apagada...
 *  - refresh token (longa duração): num cookie HttpOnly criado pelo servidor. O JavaScript não consegue
 *    ler esse cookie; o navegador só o envia para /api/auth/*. Depois do F5, o Router chama
 *    restaurarSessao(), que usa esse cookie para pedir um novo accessToken (bônus da aula de JWT).
 *
 * Nunca coloque o token em console.log, na URL ou no Git.
 */

function postarAuth(caminho, corpo) {
  return fetch(`/api/auth/${caminho}`, {
    method: 'POST',
    headers: corpo ? { 'Content-Type': 'application/json' } : {},
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
}

// Várias requisições podem receber 401 ao mesmo tempo: só uma renovação acontece.
let renovacaoEmAndamento = null;

export const useAuthStore = defineStore('auth', {
  state: () => ({
    usuario: null, // { id, nome, email, perfil }
    accessToken: '',
    avisoSessao: '', // mensagem mostrada na tela de login (ex.: sessão expirada)
    sessaoRestaurada: false, // já tentamos recuperar a sessão pelo cookie depois de abrir a página?
  }),

  getters: {
    autenticado: (s) => Boolean(s.accessToken && s.usuario),
    administrador: (s) => s.usuario?.perfil === 'ADMIN',
  },

  actions: {
    guardarSessao(dados) {
      this.usuario = dados.usuario;
      this.accessToken = dados.accessToken;
      this.avisoSessao = '';
    },

    /** POST /api/auth/login. Lança ErroApi (401 = credenciais inválidas, 429 = muitas tentativas...). */
    async entrar(email, senha) {
      const r = await postarAuth('login', { email, senha });
      if (!r.ok) throw await erroDaResposta(r);
      this.guardarSessao(await r.json());
    },

    /** POST /api/auth/register: cria a conta (sempre como CLIENTE) e já entra. */
    async cadastrar(nome, email, senha) {
      const r = await postarAuth('register', { nome, email, senha });
      if (!r.ok) throw await erroDaResposta(r);
      this.guardarSessao(await r.json());
    },

    /** POST /api/auth/refresh: usa o cookie HttpOnly para obter um novo accessToken. Devolve true se conseguiu. */
    renovar() {
      if (!renovacaoEmAndamento) {
        renovacaoEmAndamento = (async () => {
          try {
            const r = await postarAuth('refresh');
            if (!r.ok) return false;
            this.guardarSessao(await r.json());
            return true;
          } catch {
            return false;
          } finally {
            renovacaoEmAndamento = null;
          }
        })();
      }
      return renovacaoEmAndamento;
    },

    /** Chamado pelo Router na primeira navegação depois de abrir/recarregar a página. */
    async restaurarSessao() {
      if (this.sessaoRestaurada) return;
      await this.renovar();
      this.sessaoRestaurada = true;
    },

    /**
     * GET /api/auth/me: pergunta ao servidor se o token ainda vale.
     * Quem verifica assinatura e validade é o AuthGuard do backend; o getter `autenticado` não faz isso.
     * Devolve false para 401 (sessão inválida). Falha de rede lança erro (não confundir com 401).
     */
    async conferir() {
      try {
        this.usuario = await api('/auth/me');
        return true;
      } catch (e) {
        if (e instanceof ErroApi && e.status === 401) return false;
        throw e;
      }
    },

    /** Sessão expirada de vez (nem o refresh token vale mais): limpa a store e avisa no login. */
    encerrarPorExpiracao(mensagem = 'Sua sessão expirou. Entre novamente.') {
      this.usuario = null;
      this.accessToken = '';
      this.avisoSessao = mensagem;
    },

    /**
     * Logout: o servidor revoga o refresh token e apaga o cookie; aqui a store volta ao estado inicial.
     * O accessToken já emitido continua válido até expirar (JWT não é "desligado" no servidor),
     * por isso ele tem vida curta.
     */
    async sair() {
      try {
        await postarAuth('logout');
      } catch {
        // mesmo sem conexão, a sessão local é encerrada
      }
      this.$reset();
      this.sessaoRestaurada = true; // não tenta recuperar a sessão que acabou de ser encerrada
    },
  },
});
