import { NestExpressApplication } from '@nestjs/platform-express';
import { UsuarioTeste, comoUsuario, criarApp, registrar } from './utils';

describe('Tarefas', () => {
  let app: NestExpressApplication;
  let ana: UsuarioTeste;
  let bruno: UsuarioTeste;

  beforeAll(async () => {
    app = await criarApp();
    ana = await registrar(app, 'Ana');
    bruno = await registrar(app, 'Bruno');
  });

  afterAll(async () => {
    await app.close();
  });

  async function criarTarefa(usuario: UsuarioTeste, dados: Record<string, unknown> = {}) {
    const res = await comoUsuario(app, usuario)
      .post('/api/tarefas')
      .send({ titulo: 'Tarefa de teste', descricao: 'Detalhes', dataVencimento: '2026-12-31', ...dados })
      .expect(201);
    return res.body;
  }

  it('cria tarefa com status e prioridade padrão', async () => {
    const tarefa = await criarTarefa(ana, { titulo: '  Comprar café  ' });
    expect(tarefa).toMatchObject({
      titulo: 'Comprar café',
      descricao: 'Detalhes',
      status: 'Pendente',
      prioridade: 'Média',
      dataVencimento: '2026-12-31',
    });
  });

  describe('cada usuário só acessa as próprias tarefas', () => {
    let daAna: { id: string; titulo: string };

    beforeAll(async () => {
      daAna = await criarTarefa(ana, { titulo: 'Tarefa secreta da Ana' });
    });

    it('a listagem só traz as tarefas do próprio usuário', async () => {
      const deBruno = await criarTarefa(bruno, { titulo: 'Tarefa do Bruno' });

      const listaAna = (await comoUsuario(app, ana).get('/api/tarefas').expect(200)).body.map((t: { id: string }) => t.id);
      const listaBruno = (await comoUsuario(app, bruno).get('/api/tarefas').expect(200)).body.map((t: { id: string }) => t.id);

      expect(listaAna).toContain(daAna.id);
      expect(listaAna).not.toContain(deBruno.id);
      expect(listaBruno).toContain(deBruno.id);
      expect(listaBruno).not.toContain(daAna.id);
    });

    it('não consegue ver a tarefa de outro usuário', async () => {
      await comoUsuario(app, bruno).get(`/api/tarefas/${daAna.id}`).expect(404);
    });

    it('não consegue editar a tarefa de outro usuário', async () => {
      await comoUsuario(app, bruno).patch(`/api/tarefas/${daAna.id}`).send({ titulo: 'Hackeada' }).expect(404);
      const res = await comoUsuario(app, ana).get(`/api/tarefas/${daAna.id}`).expect(200);
      expect(res.body.titulo).toBe('Tarefa secreta da Ana');
    });

    it('não consegue excluir a tarefa de outro usuário', async () => {
      await comoUsuario(app, bruno).delete(`/api/tarefas/${daAna.id}`).expect(404);
      await comoUsuario(app, ana).get(`/api/tarefas/${daAna.id}`).expect(200);
    });

    it('não consegue "transferir" a tarefa enviando usuarioId no corpo', async () => {
      const tarefa = await criarTarefa(ana);
      await comoUsuario(app, ana).patch(`/api/tarefas/${tarefa.id}`).send({ usuarioId: bruno.id, titulo: 'Ainda da Ana' }).expect(200);
      await comoUsuario(app, bruno).get(`/api/tarefas/${tarefa.id}`).expect(404);

      const criada = await criarTarefa(ana, { usuarioId: bruno.id });
      await comoUsuario(app, bruno).get(`/api/tarefas/${criada.id}`).expect(404);
      await comoUsuario(app, ana).get(`/api/tarefas/${criada.id}`).expect(200);
    });

    it('o painel conta só as tarefas do próprio usuário', async () => {
      const novo = await registrar(app, 'Carla');
      await criarTarefa(novo, { prioridade: 'Alta' });
      const res = await comoUsuario(app, novo).get('/api/tarefas/dashboard').expect(200);
      expect(res.body.total).toBe(1);
      expect(res.body.porPrioridade).toEqual({ Baixa: 0, Média: 0, Alta: 1 });
    });

    it('id inexistente devolve 404', async () => {
      await comoUsuario(app, ana).get('/api/tarefas/nao-existe').expect(404);
    });
  });

  describe('PATCH /api/tarefas/:id', () => {
    let tarefa: { id: string };

    beforeEach(async () => {
      tarefa = await criarTarefa(ana, { titulo: 'Original', status: 'Em andamento', prioridade: 'Alta' });
    });

    async function tarefaAtual() {
      return (await comoUsuario(app, ana).get(`/api/tarefas/${tarefa.id}`).expect(200)).body;
    }

    it('altera só os campos enviados', async () => {
      const res = await comoUsuario(app, ana).patch(`/api/tarefas/${tarefa.id}`).send({ status: 'Concluída' }).expect(200);
      expect(res.body).toMatchObject({ titulo: 'Original', status: 'Concluída', prioridade: 'Alta', descricao: 'Detalhes' });
    });

    it.each([null, ''])('descricao = %j limpa a descrição', async (valor) => {
      const res = await comoUsuario(app, ana).patch(`/api/tarefas/${tarefa.id}`).send({ descricao: valor }).expect(200);
      expect(res.body.descricao).toBeNull();
    });

    it('dataVencimento = null remove a data', async () => {
      const res = await comoUsuario(app, ana).patch(`/api/tarefas/${tarefa.id}`).send({ dataVencimento: null }).expect(200);
      expect(res.body.dataVencimento).toBeNull();
    });

    // Antes da correção, estes casos derrubavam a API com erro 500.
    it.each([
      ['titulo nulo', { titulo: null }, 'Informe o título da tarefa'],
      ['titulo em branco', { titulo: '   ' }, 'Informe o título da tarefa'],
      ['status nulo', { status: null }, 'Status inválido'],
      ['status desconhecido', { status: 'Feito' }, 'Status inválido'],
      ['prioridade nula', { prioridade: null }, 'Prioridade inválida'],
      ['data inexistente', { dataVencimento: '2026-02-30' }, ''],
    ])('recusa %s com 400 sem alterar a tarefa', async (_, corpo, mensagem) => {
      const res = await comoUsuario(app, ana).patch(`/api/tarefas/${tarefa.id}`).send(corpo).expect(400);
      if (mensagem) expect(JSON.stringify(res.body.message)).toContain(mensagem);
      expect(await tarefaAtual()).toMatchObject({
        titulo: 'Original',
        status: 'Em andamento',
        prioridade: 'Alta',
        descricao: 'Detalhes',
        dataVencimento: '2026-12-31',
      });
    });
  });

  it('o dono consegue excluir a própria tarefa', async () => {
    const tarefa = await criarTarefa(ana);
    await comoUsuario(app, ana).delete(`/api/tarefas/${tarefa.id}`).expect(200);
    await comoUsuario(app, ana).get(`/api/tarefas/${tarefa.id}`).expect(404);
  });
});
