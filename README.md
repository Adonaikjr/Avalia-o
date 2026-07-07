# brev.ly — Encurtador de Links

Aplicação FullStack de encurtamento de links: crie, gerencie e compartilhe URLs encurtadas, com contagem de acessos e exportação de relatório em CSV via CDN.

O projeto é dividido em dois pacotes:

```
links/
├── server/   # API REST — Fastify + Drizzle + PostgreSQL
└── web/      # SPA — React + Vite + Tailwind
```

## Stack

**Back-end (`server/`)**

- [TypeScript](https://www.typescriptlang.org/)
- [Fastify](https://fastify.dev/) — servidor HTTP
- [Drizzle ORM](https://orm.drizzle.team/) — ORM + migrations
- [PostgreSQL](https://www.postgresql.org/) — banco de dados (via Docker)
- [Zod](https://zod.dev/) — validação de entrada e das variáveis de ambiente
- [Cloudflare R2](https://developers.cloudflare.com/r2/) (SDK S3) — armazenamento do CSV na CDN

**Front-end (`web/`)**

- [React 19](https://react.dev/) + [Vite](https://vite.dev/) (SPA)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [TanStack Query (react-query)](https://tanstack.com/query) — cache e sincronização com a API
- [React Router](https://reactrouter.com/) — rotas da SPA
- [React Hook Form](https://react-hook-form.com/) + Zod — formulário e validação
- [Sonner](https://sonner.emilkowal.ski/) — toasts de feedback

## Pré-requisitos

- [Node.js](https://nodejs.org/) 20+
- [pnpm](https://pnpm.io/)
- [Docker](https://www.docker.com/) (para o PostgreSQL)

## Como instalar e executar

### 1. Back-end

```bash
cd server

# instala as dependências
pnpm install

# cria o arquivo de variáveis de ambiente
cp .env.example .env

# sobe o PostgreSQL (porta 5433)
docker-compose up -d

# aplica as migrations
pnpm db:migrate

# inicia a API em http://localhost:3333
pnpm dev
```

### 2. Front-end

Em outro terminal:

```bash
cd web

# instala as dependências
pnpm install

# inicia a SPA em http://localhost:5173
pnpm dev
```

### Variáveis de ambiente (`server/.env`)

| Variável | Descrição |
|---|---|
| `PORT` | Porta da API (padrão `3333`) |
| `DATABASE_URL` | Conexão do PostgreSQL (`postgresql://postgres:postgres@localhost:5433/brevly`) |
| `CLOUDFLARE_ACCOUNT_ID` | ID da conta Cloudflare (painel R2) |
| `CLOUDFLARE_ACCESS_KEY_ID` | Access Key do token S3 do R2 |
| `CLOUDFLARE_SECRET_ACCESS_KEY` | Secret Key do token S3 do R2 |
| `CLOUDFLARE_BUCKET` | Nome do bucket R2 |
| `CLOUDFLARE_PUBLIC_URL` | URL pública do bucket (subdomínio `r2.dev` ou domínio próprio) |

> As variáveis `CLOUDFLARE_*` são necessárias apenas para a exportação do CSV.
> O token precisa da permissão **Object Read & Write** e o bucket precisa de
> acesso público habilitado para o link do relatório funcionar.

O front-end usa `web/.env` com `VITE_API_URL=http://localhost:3333`.

### Scripts úteis (`server/`)

| Script | Descrição |
|---|---|
| `pnpm dev` | API em modo watch |
| `pnpm build` / `pnpm start` | Build e execução em produção |
| `pnpm db:generate` | Gera migration a partir do schema |
| `pnpm db:migrate` | Aplica as migrations |
| `pnpm db:studio` | Abre o Drizzle Studio (interface visual do banco) |

## Funcionalidades

### API

- [x] Criar um link encurtado
- [x] Bloquear criação com URL encurtada mal formatada (validação Zod)
- [x] Bloquear criação com URL encurtada já existente (`409` + constraint `unique`)
- [x] Listar todas as URLs cadastradas
- [x] Buscar um link por id
- [x] Atualizar um link
- [x] Deletar um link
- [x] Obter a URL original por meio da URL encurtada
- [x] Incrementar a contagem de acessos (atômico, em SQL)
- [x] Redirecionamento direto pelo servidor (`302` + `cache-control: no-store`)
- [x] Exportar os links em CSV com upload para CDN (Cloudflare R2)
  - Nome de arquivo aleatório e único (`links-<uuid>.csv`)
  - Listagem performática: cursor do PostgreSQL + streaming direto para a CDN
  - Campos: URL original, URL encurtada, contagem de acessos e data de criação

### Front-end (SPA)

- [x] Formulário de criação com validação em tempo real e botão bloqueado por estado
- [x] Erros da API (ex: alias duplicado) exibidos no próprio campo
- [x] Listagem dos links com contagem de acessos
- [x] Copiar a URL encurtada (com toast de confirmação)
- [x] Deletar link (com toast de sucesso/erro)
- [x] Página de redirecionamento (`/:alias`): incrementa o acesso e redireciona para a URL original
- [x] Página 404 para rotas e links inexistentes
- [x] Baixar o relatório CSV direto da CDN
- [x] Empty state, indicadores de carregamento e responsividade (desktop e mobile)

## Endpoints da API

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/health` | Healthcheck |
| `GET` | `/:shortUrl` | Redireciona (`302`) para a URL original e incrementa o acesso |
| `GET` | `/links` | Lista todos os links |
| `GET` | `/links/:id` | Busca um link por id |
| `POST` | `/links` | Cria um link — body: `{ originUrl, shortUrl }` |
| `PUT` | `/links/:id` | Atualiza `originUrl` e/ou `shortUrl` |
| `DELETE` | `/links/:id` | Deleta um link |
| `PATCH` | `/links/:id/access` | Incrementa o acesso por id e retorna o link |
| `PATCH` | `/links/short/:shortUrl/access` | Incrementa o acesso pelo alias e retorna o link |
| `POST` | `/links/exports` | Gera o CSV, envia para a CDN e retorna `{ reportUrl }` |
