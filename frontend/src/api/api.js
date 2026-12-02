import { encerrarPorExpiracao, renovarSessao, token } from '../stores/auth';
import { erroDaResposta } from './erros';

/**
 * Chama a API com fetch, enviando o access token no header Authorization: Bearer <token>.
 * Ex.: await api('/tarefas')   |   await api('/tarefas', { method: 'POST', corpo: { titulo: '...' } })
 *
 * Se a API responder 401 (token expirado), tenta renovar a sessão com o refresh token e repete uma vez.
 * Erros HTTP viram ErroApi (com .status e a mensagem do backend). Falha de rede lança TypeError.
 */
export async function api(caminho, { method = 'GET', corpo } = {}) {
  const enviar = () =>
    fetch(`/api${caminho}`, {
      method,
      headers: {
        ...(corpo !== undefined && { 'Content-Type': 'application/json' }),
        ...(token.value && { Authorization: `Bearer ${token.value}` }),
      },
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });

  let resposta = await enviar();

  if (resposta.status === 401 && token.value) {
    resposta = (await renovarSessao()) ? await enviar() : resposta;
    if (resposta.status === 401) encerrarPorExpiracao();
  }

  if (!resposta.ok) throw await erroDaResposta(resposta);
  return resposta.status === 204 ? null : resposta.json();
}
