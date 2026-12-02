# Gerenciador de Tarefas

[![CI](https://github.com/bernardoribeiro17/ProjetoFinal/actions/workflows/ci.yml/badge.svg)](https://github.com/bernardoribeiro17/ProjetoFinal/actions/workflows/ci.yml)

Sistema de tarefas com login, quadro Kanban, lista, calendário, linha do tempo, relatórios e área administrativa.

- **Frontend:** Vue 3 + Vite (JavaScript), componentes `.vue` com `<script setup>`, `ref()`, `v-model` e `fetch`, **Vue Router** (rotas e guarda de navegação), **Pinia** (estado compartilhado) e **PrimeVue** (componentes de interface)
- **Backend:** NestJS + TypeScript, autenticação com JWT (`@nestjs/jwt` + `bcrypt`), guard próprio e perfis `CLIENTE`/`ADMIN`
- **Banco de dados:** PostgreSQL com Prisma 7
- **DevOps:** Docker, NGINX, Docker Compose, Kubernetes (Deployments, Services, Secret, HPA e Ingress) e GitHub Actions

Planejamento do produto (problema, personas, requisitos, MVP, histórias e backlog): [docs/PLANEJAMENTO.md](docs/PLANEJAMENTO.md).

```
.
├── frontend/          Vue 3 + Vite: telas, componentes e estilos (build estático servido pelo NGINX)
├── backend/           API NestJS: regras, autenticação e banco via Prisma (prisma/ tem schema e migrations)
├── devops/            Infraestrutura
│   ├── compose.yaml   Sobe banco + backend + frontend com Docker Compose
│   └── k8s/           Manifests do Kubernetes (Secret, Postgres, backend, frontend, HPA e Ingress)
├── docs/              Planejamento (Aula 2) e guia do laboratório de NGINX (Aula 5)
├── .github/           GitHub Actions (CI, mensagem no push e na tag) e modelo de Pull Request
├── CHANGELOG.md       Histórico de versões (versionamento semântico)
└── CONTRIBUTING.md    Fluxo de branches, commits, Pull Request e versões
```

Como nas aulas: o navegador nunca fala com o banco. O Vue chama `/api/...`. Em desenvolvimento o Vite encaminha
`/api` para o NestJS; em produção quem encaminha é o NGINX. O NestJS consulta o PostgreSQL e devolve JSON.

```
Navegador (Vue) ──/api──▶ NGINX (Service frontend) ──▶ Service backend ──▶ Pods NestJS ──▶ PostgreSQL
```

---

## O que cada aula pede e onde está no projeto

| Aula | O que foi pedido | Onde está |
| --- | --- | --- |
| 1 | Aplicação completa: frontend, backend, banco, infraestrutura, testes e DevOps; perfis de usuário | Todo o repositório |
| 2 | Problema, personas, requisitos funcionais e não funcionais, MVP, histórias, critérios de aceite, backlog MoSCoW | [docs/PLANEJAMENTO.md](docs/PLANEJAMENTO.md) |
| 3 | Estratégia de branches, README, Pull Request, revisão e conflito | [CONTRIBUTING.md](CONTRIBUTING.md), `.github/pull_request_template.md` |
| 4 | Versionamento semântico, tags, release e GitHub Actions | [CHANGELOG.md](CHANGELOG.md), `.github/workflows/` |
| 5 | Linux, processos, sinais e NGINX | [docs/AULA5-NGINX.md](docs/AULA5-NGINX.md), `frontend/nginx.conf` |
| Frontend 1 | Vue 3 + Vite, `createApp().mount('#app')`, `ref()`, `onMounted`, `fetch` com `try/catch/finally`, build em `dist/` servido pelo NGINX | `frontend/src/main.js`, `App.vue`, `api/api.js`, `Dockerfile`, `nginx.conf` |
| Frontend 1 | Pastas separadas `frontend/`, `backend/` e `devops/` | Raiz do projeto |
| Frontend 3 | Login em componente `.vue` com `v-model`, `@submit.prevent`, loading, erro, 401 sem revelar se o e-mail existe | `frontend/src/pages/Login.vue` |
| Frontend 3 | Proxy do Vite `/api → http://localhost:3000` | `frontend/vite.config.js` |
| Frontend 3 | Token em memória, nome e perfil do usuário, botão Sair | `frontend/src/stores/auth.js`, `layout/MenuUsuario.vue` |
| Frontend 4 | Vue Router: `createRouter` + `createWebHistory`, `RouterLink`, `RouterView`, rotas com `meta: { privada, admin }` e `beforeEach` | `frontend/src/router.js`, `App.vue`, `layout/AppLayout.vue` |
| Frontend 4 | Pinia: store `auth` com `state`, `getters` (`autenticado`, `administrador`) e `actions` (`entrar`, `sair`, `conferir`) | `frontend/src/stores/auth.js` (e as stores `tarefas`, `ui`, `tema`, `toast`) |
| Frontend 4 | Rota privada confere o token no servidor (`GET /api/auth/me`) antes de abrir | `router.beforeEach` em `frontend/src/router.js` |
| PrimeVue | Biblioteca de componentes: tema Aura com as cores do projeto, modo escuro, textos em português | `frontend/src/primevue.js`, `primevue.css` e os componentes `.vue` (ver seção PrimeVue) |
| Frontend 3 | Endpoint protegido para comprovar a autenticação (`GET /api/auth/me`) | Botão **Conferir sessão** em Configurações |
| Frontend 3 | Cenários de **sucesso, 401 e 403** | Tela de login (401) e Configurações → **Testar acesso de ADMIN** (403 para CLIENTE) |
| JWT NestJS | Senha com hash bcrypt, `POST /auth/login` devolvendo `accessToken` | `backend/src/auth/auth.service.ts` |
| JWT NestJS | Guard (`CanActivate`) que lê o Bearer token, verifica assinatura e expiração e anexa `req.user` | `backend/src/auth/auth.guard.ts` |
| JWT NestJS | `GET /auth/me` protegido e pelo menos 2 endpoints protegidos | `auth.controller.ts`, `tarefas.controller.ts` (6 rotas), `usuarios.controller.ts` |
| JWT NestJS | **Bônus:** refresh token em cookie HttpOnly + Secure + SameSite, com rotação e revogação | `POST /api/auth/refresh` e `POST /api/auth/logout` |
| Aula 7 | Deployment com 3 réplicas da API, Service, `kubectl` | `devops/k8s/03-backend.yaml` |
| Aula 8 | `requests` e `limits` de CPU e memória | Todos os Deployments em `devops/k8s/` |
| Aula 8 | HPA com mínimo 1, máximo 4 e CPU alvo de 50% | `devops/k8s/05-hpa.yaml` |

Autenticação x autorização, como na aula:
- **401 Unauthorized:** token ausente, inválido, alterado ou expirado (não sabemos quem é).
- **403 Forbidden:** token válido, mas o perfil não tem permissão (sabemos quem é, mas não pode).

O cadastro pela tela sempre cria **CLIENTE**. O **ADMIN** é criado pelo *seed* a partir de `ADMIN_EMAIL` e `ADMIN_PASSWORD`.

---

## Opção 1: Docker Compose (mais simples)

Precisa só do Docker.

```bash
cd devops
cp .env.example .env      # troque as senhas, o JWT_SECRET e o ADMIN_PASSWORD
docker compose up --build
```

- Aplicação: http://localhost:8080 (entre com o `ADMIN_EMAIL`/`ADMIN_PASSWORD` do `.env` ou crie uma conta)
- API: http://localhost:8080/api/health

Quando o backend inicia, ele aplica as migrations, cria o ADMIN (seed) e sobe a API. Os dados ficam no volume
`pgdata` (para apagar tudo: `docker compose down -v`).

## Opção 2: Rodando na sua máquina (desenvolvimento)

Precisa de Node 20.19+ (ou 22+) e de um PostgreSQL rodando (pode ser o do Kubernetes, ver Opção 3).

**Backend** (terminal 1)

```bash
cd backend
cp .env.example .env          # ajuste DATABASE_URL, JWT_SECRET e ADMIN_*
npm ci
npm run prisma:generate
npm run prisma:deploy         # cria as tabelas
npm run prisma:seed           # cria o usuário ADMIN
npm run start:dev             # http://localhost:3000/api/health
```

**Frontend** (terminal 2)

```bash
cd frontend
npm ci
npm run dev                   # http://localhost:5173
```

O Vite encaminha `/api` para `http://localhost:3000` (ver `vite.config.js`), então não é preciso configurar CORS.

## Opção 3: Kubernetes com kind (como no laboratório)

```bash
# 1. cluster (se ainda não existir) e imagens
kind create cluster --name hpa
docker build -t gerenciador-backend:latest  ./backend
docker build -t gerenciador-frontend:latest ./frontend
kind load docker-image gerenciador-backend:latest gerenciador-frontend:latest --name hpa

# 2. edite devops/k8s/01-secret.yaml (senhas, JWT_SECRET e ADMIN_*) e aplique tudo
kubectl apply -f devops/k8s/

# 3. acompanhe
kubectl get pods
kubectl get services
```

Acesso:
- Pelo NGINX: `kubectl port-forward svc/frontend 8080:80` e abra http://localhost:8080 (ou use a NodePort 30080, no minikube: `minikube service frontend`).
- Fluxo da Aula 3 (Vue local + API no cluster): `kubectl port-forward svc/backend 3000:3000` e, em outro terminal, `cd frontend && npm run dev`.
- Banco para rodar Prisma da sua máquina: `kubectl port-forward svc/postgres 5432:5432`.
- Pelo Ingress (opcional, `devops/k8s/06-ingress.yaml`): instale o ingress-nginx, aponte `tarefas.local` para `127.0.0.1` no arquivo hosts e abra http://tarefas.local.

Se mudar a senha do banco no Secret, mude também a `DATABASE_URL`. Para o HPA funcionar, instale o Metrics Server (abaixo).

---

## Roteiros de demonstração

### JWT (laboratório da aula de NestJS)

Com a API em `http://localhost:3000` (Opção 2 ou port-forward). Pelo NGINX, troque por `http://localhost:8080`.

```bash
# 1. Sem token: 401
curl -i http://localhost:3000/api/auth/me

# 2. Login: copie o accessToken da resposta
curl -i -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{"email":"admin@tarefas.com","senha":"SUA_SENHA"}'

# 3. Com token: 200
curl -i http://localhost:3000/api/auth/me -H "Authorization: Bearer COLE_O_TOKEN"

# 4. Altere 1 caractere do token e repita o passo 3: 401

# 5. Autorização: com token de um CLIENTE, GET /api/usuarios dá 403; com token do ADMIN, 200
curl -i http://localhost:3000/api/usuarios -H "Authorization: Bearer COLE_O_TOKEN"
```

Para o experimento "reduzir a expiração para 20s e esperar": defina `JWT_EXPIRES_IN=20s` no `.env` do backend
(ou no `03-backend.yaml`), reinicie, faça login e repita o passo 3 depois de 20 segundos: 401.
No navegador o usuário nem percebe, porque o frontend renova o token com o refresh token automaticamente.
Você vê isso em F12 → Network: `GET /api/auth/me → 401`, `POST /api/auth/refresh → 200`, `GET /api/auth/me → 200`.

### Login no frontend (desafio da Aula 3)

1. **401:** na tela de login, use uma senha errada: "E-mail ou senha inválidos." (F12 → Network: `POST /api/auth/login` 401).
2. **Sucesso:** entre com a senha certa. Aparecem o nome e o perfil no menu da conta (canto superior direito).
3. **Endpoint protegido:** Configurações → **Conferir sessão** chama `GET /api/auth/me` com `Authorization: Bearer ...`.
4. **403:** entre como CLIENTE e vá em Configurações → **Testar acesso de ADMIN**: o app chama `GET /api/usuarios`
   e a API responde **403 Forbidden**. Com o ADMIN, a resposta é 200 e o menu mostra **Usuários** (`/admin`).
5. **Sair:** menu da conta → Sair. O servidor revoga o refresh token; recarregar a página continua deslogado.

### Vue Router e Pinia (laboratório da Aula 4 de frontend)

1. Sem login, abra http://localhost:5173/para-voce ou `/admin`: o guarda de navegação (`router.beforeEach`)
   manda para `/login` (com `?redirect=` para voltar à página pedida depois de entrar).
2. Entre como ADMIN: o menu lateral mostra **Usuários** (getter `administrador` da store).
3. Cadastre um CLIENTE e entre com ele: digitar `/admin` na barra de endereço leva de volta ao painel (`meta.admin`).
4. F12 → Network → filtro **Doc**: clicar nos links do menu não gera nova requisição de documento (é uma SPA).
   Cada troca de página privada faz um `GET /api/auth/me` (a action `conferir()`), porque quem valida o token é o servidor.
5. A API continua sendo a autoridade: com token de CLIENTE, `GET /api/usuarios` responde 403 (item 4 acima).
6. **F5:** a store do Pinia fica em memória e é apagada ao recarregar. Na aula, a rota privada volta ao login.
   Aqui implementamos também o bônus da aula de JWT: antes da primeira navegação, o guard chama
   `auth.restaurarSessao()`, que usa o refresh token (cookie HttpOnly) para obter um novo access token, e a pessoa continua logada.
   Depois de **Sair**, o F5 volta ao login, como na aula.

Onde fica o token: o access token fica **só em memória**, na store do Pinia (não vai para o `localStorage`). O refresh token fica em
um **cookie HttpOnly** (`SameSite=Strict`, restrito a `/api/auth`), que o JavaScript não consegue ler. Por isso
recarregar a página não desloga: o app chama `POST /api/auth/refresh` ao abrir. Em produção com HTTPS, use `COOKIE_SECURE=true`.

### Kubernetes (Aula 7)

```bash
kubectl get deployments          # backend 3/3
kubectl get pods -l app=backend
kubectl delete pod NOME-DE-UM-POD-DO-BACKEND
kubectl get pods -l app=backend  # o Deployment cria outro Pod para voltar a 3
kubectl scale deployment backend --replicas=5
kubectl describe pod NOME
kubectl logs NOME
```

### HPA (Aula 8)

```bash
# 1. Metrics Server (no kind precisa do --kubelet-insecure-tls)
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
kubectl patch deployment metrics-server -n kube-system --type=json -p '[{"op":"add","path":"/spec/template/spec/containers/0/args/-","value":"--kubelet-insecure-tls"}]'
kubectl top pods                 # se isto não funciona, o HPA também não consegue decidir

# 2. HPA: mínimo 1, máximo 4, CPU alvo 50% (já aplicado pelo kubectl apply -f devops/k8s/)
kubectl get hpa                  # TARGETS = uso atual / meta

# 3. Gerar carga (outro terminal)
kubectl run load-generator --image=busybox:1.36 --restart=Never -it --rm -- sh -c "while true; do wget -q -O- http://backend:3000/api/health/live > /dev/null; done"

# 4. Observar: as réplicas sobem quando a CPU passa de 50%; pare a carga (Ctrl+C) e veja reduzirem (mais devagar)
kubectl get hpa -w
kubectl get pods -w
```

Deployment x HPA: o **Deployment** mantém os Pods vivos na quantidade definida; o **HPA** decide qual é essa
quantidade, olhando as métricas. Depois que o HPA existe, ele controla as réplicas (o `replicas: 3` do Deployment é
só o valor inicial). Para repetir o experimento da Aula 7 com 3 réplicas fixas, remova o HPA: `kubectl delete hpa backend`.

---

## PrimeVue

O frontend usa o [PrimeVue 4](https://primevue.org/) (licença MIT) com o tema **Aura**, ajustado para o azul e os
tons de fundo do projeto. O modo escuro acompanha o tema escolhido pelo usuário (`data-theme` no `<html>`) e os textos
dos componentes estão em português. A configuração fica em `frontend/src/primevue.js`.

| Componente | Onde é usado |
| --- | --- |
| `InputText`, `Password`, `Button`, `Message` | Login e cadastro (mostrar/esconder senha, erros de validação, carregando) |
| `Dialog`, `Select`, `DatePicker`, `Textarea` | Janela de criar/editar tarefa |
| `DataTable`, `Column` | Lista de tarefas (ordenação, paginação, status na linha) e lista de usuários do ADMIN |
| `ConfirmDialog` + `useConfirm()` | Confirmação antes de excluir uma tarefa |
| `Toast` + `useToast()` | Avisos "Tarefa criada", "Alterações salvas"... (store `toast`) |
| `Menu` | Menu "..." dos cartões do quadro (mover de coluna, excluir) |
| `Tag` | Status das tarefas e perfil do usuário |
| `IconField`, `InputIcon`, `Select` | Barra de filtros |

Quadro Kanban, calendário mensal, linha do tempo e gráficos continuam sendo componentes próprios (o PrimeVue não tem
equivalentes prontos). Os ícones são do Lucide (`@lucide/vue`).

> Por que a versão 4 e não a 5? A partir da versão 5, o PrimeVue deixou de ser MIT e passou a exigir uma chave de
> licença (gratuita para estudantes, mas sem ela aparece um aviso na tela). A versão 4 é MIT e não precisa de chave.

## Variáveis de ambiente do backend

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `DATABASE_URL` | sim | Conexão com o PostgreSQL |
| `JWT_SECRET` | sim | Segredo que assina os tokens (sem ele a API nem inicia) |
| `JWT_EXPIRES_IN` | não | Validade do access token (padrão `15m`; ex.: `20s`, `1h`) |
| `REFRESH_EXPIRES_DIAS` | não | Validade do refresh token em dias (padrão 7) |
| `COOKIE_SECURE` | não | `true` em produção com HTTPS (o cookie só trafega por HTTPS) |
| `ADMIN_NOME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | não | Usuário ADMIN criado pelo seed |
| `PORT` | não | Porta da API (padrão 3000) |
| `TRUST_PROXY` | não | Quantos proxies ficam na frente da API (padrão 0). Use `1` atrás do NGINX (Compose e Kubernetes). Não ative com a API exposta direto, ou o cliente poderá forjar o IP e escapar do limite de login |
| `CORS_ORIGIN` | não | Só se o frontend for servido de outro endereço (normalmente não é preciso) |

## API

Todas as rotas começam com `/api`.

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | público | Cria conta (CLIENTE) e devolve `{ accessToken, usuario }` |
| POST | `/api/auth/login` | público | Login: `{ email, senha }` → `{ accessToken, usuario }` + cookie do refresh token |
| GET | `/api/auth/me` | token | Dados do usuário dono do token |
| POST | `/api/auth/refresh` | cookie | Novo access token (o refresh token é trocado a cada uso) |
| POST | `/api/auth/logout` | cookie | Revoga o refresh token e apaga o cookie |
| GET | `/api/tarefas?status=&prioridade=` | token | Lista as tarefas do usuário |
| POST | `/api/tarefas` | token | Cria tarefa |
| GET / PATCH / DELETE | `/api/tarefas/:id` | token | Busca / edita / exclui (`dataVencimento: null` remove a data) |
| GET | `/api/tarefas/dashboard` | token | Totais por status e prioridade |
| GET | `/api/usuarios` | token **ADMIN** | Lista os usuários (CLIENTE recebe 403) |
| GET | `/api/health` | público | API + banco (readiness do Kubernetes) |
| GET | `/api/health/live` | público | Só a API (liveness do Kubernetes) |

Cada usuário só enxerga as próprias tarefas: o id vem do token (`req.user.sub`), nunca do corpo da requisição.
O login e o cadastro têm limite de 20 tentativas por minuto por IP (rate limiting).

## Testes automatizados

Os testes (pasta `backend/test/`) sobem a API inteira e fazem requisições de verdade contra um PostgreSQL.
Cobrem cadastro e login, JWT (sem token, token alterado, outro segredo, expirado), `/auth/me`, 401 x 403 por perfil,
refresh token (rotação e logout), a regra de que cada usuário só acessa as próprias tarefas, validação do PATCH,
limite de tentativas de login atrás do proxy e os health checks.

Use um banco **separado** só para os testes:

```bash
docker run -d --name pg-teste -e POSTGRES_PASSWORD=teste -e POSTGRES_DB=gerenciador_teste -p 5433:5432 postgres:16-alpine
cd backend
TEST_DATABASE_URL="postgresql://postgres:teste@localhost:5433/gerenciador_teste" npm run test:e2e
```

## Telas

| Menu lateral | O que faz |
| --- | --- |
| Para você | O que precisa de atenção: atrasadas, em andamento, próximas a vencer e recentes |
| Resumo | Números, gráfico de status, prioridades e listas de vencimento |
| Quadro | Kanban por status; arraste os cartões para mudar o status |
| Lista | Tabela ordenável com filtros e troca de status na linha |
| Calendário | Visão mensal por vencimento; arraste para reagendar |
| Linha do tempo | Barras da criação até o vencimento (8 semanas) |
| Relatórios | Criadas por dia, vencimentos por semana, status × prioridade e exportação CSV |
| Filtros | Atalhos: Em aberto, Vencidas, Alta prioridade, Concluídas, Canceladas |
| Usuários (só ADMIN) | Área administrativa com todos os usuários |

Também: busca global (atalho `/`), notificações de vencimento, tema claro/escuro e configurações.

---

## Para saber explicar (perguntas das aulas)

- **Vue x Vite x NGINX:** Vue é a biblioteca da interface (roda no navegador). Vite é a ferramenta de
  desenvolvimento e build (`npm run dev` e `npm run build` → `dist/`). NGINX é o servidor que, em produção,
  entrega o `dist/` e encaminha `/api` para o backend.
- **Por que o frontend não acessa o PostgreSQL?** Tudo que roda no navegador é visível para o usuário: a senha do
  banco ficaria exposta e qualquer um passaria por cima das regras. O backend aplica as regras e a autorização.
- **`ref()`:** cria um valor reativo; quando `.value` muda, o Vue atualiza a tela que depende dele.
- **`fetch` e `async/await`:** `fetch` envia a requisição HTTP; `await` espera a resposta sem travar a tela.
- **Autenticação x autorização x hash:** autenticação = provar quem você é (login → JWT). Autorização = o que você
  pode fazer (perfil ADMIN/CLIENTE, 403). Hash = transformação de mão única da senha (bcrypt com salt): o servidor
  confere a senha sem conseguir recuperá-la.
- **JWT:** é assinado (detecta alteração) mas **não é criptografado**: qualquer um lê o conteúdo, por isso só leva
  `sub`, `perfil` e a expiração. Logout não "desliga" um JWT já emitido; por isso ele dura pouco e existe o refresh token.
- **`v-if` não é segurança:** esconder o botão de admin é experiência; quem bloqueia é o `AuthGuard` da API.
- **Deployment, Service e HPA:** o Deployment mantém os Pods, o Service dá um endereço estável para eles e o HPA
  decide quantos Pods devem existir com base nas métricas (Metrics Server).