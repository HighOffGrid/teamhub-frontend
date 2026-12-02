# TeamHub Frontend

Interface web do TeamHub, uma plataforma para gestão colaborativa de equipes, organizações, projetos e tarefas.

O frontend consome a API do TeamHub SaaS, construída em FastAPI, e oferece autenticação de usuários e gestão de organizações, projetos e tarefas em uma interface moderna e responsiva.

## Demonstração online

- **Frontend:** https://teamhub-frontend-pi.vercel.app
- **API:** https://teamhub-saas.onrender.com
- **Documentação da API:** https://teamhub-saas.onrender.com/docs

> A aplicação está hospedada em serviços gratuitos. A primeira requisição após um período de inatividade pode levar alguns segundos, pois a instância do Render precisa ser iniciada.

## Stack

| Categoria | Tecnologias |
|---|---|
| Linguagem | TypeScript |
| Framework | React |
| Build tool | Vite |
| Estilização | Tailwind CSS |
| Componentes | Shadcn UI |
| Testes | Vitest, React Testing Library |
| Hospedagem | Vercel |
| CI/CD | GitHub Actions |

## Funcionalidades

- Cadastro de usuários.
- Login com autenticação JWT.
- Proteção de rotas autenticadas.
- Renovação automática de sessão via refresh token.
- Criação e visualização de organizações.
- Criação e visualização de projetos.
- Criação e visualização de tarefas.
- Integração com a API do TeamHub SaaS.
- Interface responsiva construída com React, Tailwind CSS e Shadcn UI.

## Testes

7 testes em 4 arquivos:

- `Login.test.tsx` — 4 testes (submit válido, e-mail inválido, senha fraca)
- `Tasks.test.tsx` — 1 teste
- `Projects.test.tsx` — 1 teste
- `Organization.test.tsx` — 1 teste

## Estrutura do projeto

```text
src/
├── components/
├── lib/
├── pages/
├── routes/
└── main.tsx
```

A estrutura pode variar conforme a organização atual do repositório. O objetivo é separar componentes de interface, páginas, configuração de rotas e integração com a API.

## Como executar localmente

### Pré-requisitos

- Node.js 18 ou superior.
- npm, pnpm ou yarn.
- Backend do TeamHub em execução localmente ou acessível pela internet.

### 1. Clonar o repositório

```bash
git clone [https://github.com/HighOffGrid/teamhub-frontend.git](https://github.com/HighOffGrid/teamhub-frontend.git)
cd teamhub-frontend
```

### 2. Instalar dependências

```bash
npm install
```

### 3. Configurar variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Para usar a API em produção:

```env
VITE_API_URL=[https://teamhub-saas.onrender.com](https://teamhub-saas.onrender.com)
```

O arquivo `.env` deve permanecer apenas na sua máquina e não deve ser enviado para o GitHub.

### 4. Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

A aplicação estará disponível em:

```text
http://localhost:5173
```

### 5. Build de produção

```bash
npm run build
```

Para visualizar o build localmente:

```bash
npm run preview
```

## Integração com a API

O frontend se comunica com o backend do TeamHub por requisições HTTP.

As rotas utilizadas incluem:

```http
POST /api/v1/auth/register
POST /api/v1/auth/login
GET /api/v1/organizations
POST /api/v1/organizations
GET /api/v1/projects
POST /api/v1/projects
GET /api/v1/tasks
POST /api/v1/tasks
```

Para rotas protegidas, o token JWT é enviado no cabeçalho:

```http
Authorization: Bearer <jwt>
```

## Deploy

O frontend é publicado automaticamente na Vercel a partir da branch `main`.

Ao realizar um push para `main`, a Vercel executa o processo de build e publica a nova versão da aplicação.

## Segurança

- Senhas e tokens não são armazenados em repositório.
- Variáveis sensíveis são configuradas por variáveis de ambiente.
- O backend valida e protege os endpoints utilizados pelo frontend.
- O CORS do backend é configurado para aceitar apenas origens autorizadas.

## Próximos passos

- Adicionar edição e exclusão de tarefas.
- Implementar filtros por status, projeto e data de entrega.
- Criar telas de memberships.
- Melhorar tratamento global de erros e estados de carregamento.