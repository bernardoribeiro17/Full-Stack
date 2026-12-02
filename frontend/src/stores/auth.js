import { ref } from 'vue';
import { erroDaResposta } from '../api/erros';

/*
 * Estado da autenticação, compartilhado por todas as telas.
 *
 * Onde fica cada token:
 *  - access token (JWT, curta duração): em MEMÓRIA, nesta variável. Não vai para o localStorage,
 *    então um script injetado não o encontra lá. Recarregar a página apaga a memória...
 *  - refresh token (longa duração): num cookie HttpOnly que o servidor cria. O JavaScript da página
 *    não consegue ler esse cookie; o navegador só o envia para /api/auth/*.
 *    Ao abrir/recarregar a página, chamamos POST /api/auth/refresh para recuperar a sessão.
 *
 * Nunca coloque o token em console.log, na URL ou no Git.
 */
export const token = ref('');
export const usuario = ref(null); // { id, nome, email, perfil }
export const avisoSessao = ref(''); // mensagem mostrada na tela de login (ex.: sessão expirada)

function postarAuth(caminho, corpo) {
  return fetch(`/api/auth/${caminho}`, {
    method: 'POST',
    headers: corpo ? { 'Content-Type': 'application/json' } : {},
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
}

function guardarSessao(dados) {
  token.value = dados.accessToken;
  usuario.value = dados.usuario;
  avisoSessao.value = '';
}

export function limparSessao() {
  token.value = '';
  usuario.value = null;
}

/** POST /api/auth/login. Lança ErroApi (401 = credenciais inválidas, 429 = muitas tentativas...). */
export async function entrar(email, senha) {
  const resposta = await postarAuth('login', { email, senha });
  if (!resposta.ok) throw await erroDaResposta(resposta);
  guardarSessao(await resposta.json());
}

/** POST /api/auth/register: cria a conta (sempre como CLIENTE) e já entra. */
export async function cadastrar(nome, email, senha) {
  const resposta = await postarAuth('register', { nome, email, senha });
  if (!resposta.ok) throw await erroDaResposta(resposta);
  guardarSessao(await resposta.json());
}

let renovacaoEmAndamento = null;

/**
 * POST /api/auth/refresh: usa o cookie HttpOnly para obter um novo access token.
 * Devolve true se conseguiu. Se várias requisições pedirem ao mesmo tempo, só uma renovação acontece.
 */
export function renovarSessao() {
  if (!renovacaoEmAndamento) {
    renovacaoEmAndamento = (async () => {
      try {
        const resposta = await postarAuth('refresh');
        if (!resposta.ok) return false;
        guardarSessao(await resposta.json());
        return true;
      } catch {
        return false;
      } finally {
        renovacaoEmAndamento = null;
      }
    })();
  }
  return renovacaoEmAndamento;
}

/** Sessão expirou de vez (nem o refresh token vale mais): volta para o login com um aviso. */
export function encerrarPorExpiracao() {
  limparSessao();
  avisoSessao.value = 'Sua sessão expirou. Entre novamente.';
}

/**
 * Logout: o servidor revoga o refresh token e apaga o cookie.
 * O access token já emitido continua válido até expirar (JWT não é "desligado" no servidor),
 * por isso ele tem vida curta e é apagado da memória aqui.
 */
export async function sair() {
  try {
    await postarAuth('logout');
  } catch {
    // mesmo sem conexão, a sessão local é encerrada
  }
  limparSessao();
}
