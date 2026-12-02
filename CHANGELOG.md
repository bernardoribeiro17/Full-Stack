# Changelog

Todas as mudanças relevantes do projeto. O formato segue o [versionamento semântico](https://semver.org/lang/pt-BR/)
(`MAJOR.MINOR.PATCH`): MAJOR para mudanças incompatíveis, MINOR para funcionalidades novas compatíveis e
PATCH para correções.

## [2.2.0] - 2026-12-02

Versão MINOR: nova biblioteca de interface no frontend, sem mudança na API.

### Adicionado
- **PrimeVue 4** (MIT) com o tema Aura nas cores do projeto, modo escuro sincronizado com o tema do app e textos em português.
- `DataTable` na Lista (ordenação, paginação e troca de status na linha) e na área administrativa.
- `Dialog`, `Select`, `DatePicker` e `Textarea` na janela de tarefa.
- `ConfirmDialog` antes de excluir, `Toast` para os avisos e `Menu` nos cartões do quadro.
- `InputText`, `Password` (mostrar/esconder senha), `Button` e `Message` no login e no cadastro.
- `Tag` para status e perfil; `IconField` e `Select` na barra de filtros.

### Alterado
- Bibliotecas do frontend separadas em arquivos próprios no build (melhor cache no navegador).

### Removido
- Seletor de data e avisos feitos à mão (substituídos por `DatePicker` e `Toast`).

## [2.1.0] - 2026-12-02

Versão MINOR: funcionalidades novas no frontend, sem mudança na API.

### Adicionado
- **Vue Router 4** (`frontend/src/router.js`): rotas com `createWebHistory`, `RouterLink`/`RouterView`, rotas
  privadas (`meta.privada`), rota de administrador (`meta.admin`) e guarda de navegação `beforeEach`, que confere o
  token no servidor (`GET /api/auth/me`) ao entrar em uma página privada.
- **Pinia 3**: store `auth` com `state`, `getters` (`autenticado`, `administrador`) e `actions` (`entrar`, `sair`,
  `conferir`), além das stores `tarefas`, `ui`, `tema` e `toast`.
- Botão **Testar acesso de ADMIN** em Configurações, para demonstrar o 403 da API.
- Depois do login, volta para a página que a pessoa tentou abrir (`/login?redirect=...`).

### Alterado
- Endereços sem `#`: `/para-voce`, `/quadro`, `/lista`... A área administrativa passou para `/admin`.

### Removido
- Navegação própria por hash (`navegacao.js`), substituída pelo Vue Router.

## [2.0.0] - 2026-12-01

Versão MAJOR: o frontend foi reescrito e as rotas e campos da API mudaram (incompatível com a 1.0.0).

### Adicionado
- Frontend em **Vue 3 + Vite** (JavaScript), com componentes `.vue`, `<script setup>`, `ref()`, `v-model` e `fetch`.
- Telas: Para você, Resumo, Quadro (Kanban), Lista, Calendário, Linha do tempo, Relatórios, Configurações e Usuários (ADMIN).
- Perfis **CLIENTE** e **ADMIN**, com rota administrativa `GET /api/usuarios` (403 para CLIENTE).
- `GET /api/auth/me` (rota protegida para conferir a sessão).
- Refresh token em cookie HttpOnly (`POST /api/auth/refresh` e `POST /api/auth/logout`), com rotação e revogação.
- Seed do usuário ADMIN (`npm run prisma:seed`).
- Testes automatizados de ponta a ponta (Jest + Supertest + PostgreSQL).
- Kubernetes: 3 réplicas da API, requests e limits de CPU e memória, HPA (1 a 4 Pods, CPU 50%) e Ingress.
- GitHub Actions: CI (README, testes, builds e imagens Docker), mensagem no push e mensagem ao criar tag.
- Documentação: planejamento (requisitos, MVP, histórias, backlog MoSCoW), guia do laboratório de NGINX,
  fluxo de contribuição e modelo de Pull Request.

### Alterado
- Banco acessado com **Prisma 7** (antes TypeORM), com migrations versionadas.
- Guard de autenticação próprio (`CanActivate`) no lugar do Passport.
- Todas as rotas da API passaram a usar o prefixo `/api`; `/tasks` virou `/api/tarefas`.
- Campos da autenticação em português: `{ email, senha }` no login e `{ accessToken, usuario }` na resposta.
- Access token com validade curta (padrão 15 minutos, configurável em `JWT_EXPIRES_IN`), guardado só em memória no navegador.
- Infraestrutura organizada em `devops/` (Docker Compose em `devops/compose.yaml` e manifests em `devops/k8s/`).

### Removido
- Frontend em React.
- Namespace próprio no Kubernetes (os recursos ficam no namespace padrão, como nos laboratórios).

## [1.0.0] - 2026-09-15

### Adicionado
- Publicação inicial: NestJS + TypeORM, React, cadastro/login com JWT, CRUD de tarefas, Docker Compose e Kubernetes.
