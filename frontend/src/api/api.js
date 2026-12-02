import { useAuthStore } from '../stores/auth';
import { erroDaResposta } from './erros';

/**
 * Chama a API com fetch, enviando o accessToken no header Authorization: Bearer <token>.
 * Ex.: await api('/tarefas')   |   await api('/tarefas', { method: 'POST', corpo: { titulo: '...' } })
 *
 * Se a API responder 401 (token expirado), tenta renovar a sessão com o refresh token e repete uma vez.
 * Erros HTTP viram ErroApi (com .status e a mensagem do backend). Falha de rede lança TypeError.
 */
export async function api(caminho, { method = 'GET', corpo } = {}) {
  const auth = useAuthStore();
  const enviar = () =>
    fetch(`/api${caminho}`, {
      method,
      headers: {
        ...(corpo !== undefined && { 'Content-Type': 'application/json' }),
        ...(auth.accessToken && { Authorization: `Bearer ${auth.accessToken}` }),
      },
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });

  let resposta = await enviar();

  if (resposta.status === 401 && auth.accessToken) {
    resposta = (await auth.renovar()) ? await enviar() : resposta;
    if (resposta.status === 401) auth.encerrarPorExpiracao();
  }

  if (!resposta.ok) throw await erroDaResposta(resposta);
  return resposta.status === 204 ? null : resposta.json();
}
