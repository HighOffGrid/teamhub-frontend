# TeamHub Frontend

Interface web do TeamHub, uma plataforma multi-tenant para gestão colaborativa de equipes, organizações, projetos e tarefas.

O frontend consome a [API do TeamHub SaaS](https://github.com/HighOffGrid/TeamHub-Saas), construída em FastAPI, e oferece autenticação, gestão de organizações, projetos, tarefas e membros em uma interface responsiva, toda em português.

## Demonstração online

- **Frontend:** https://teamhub-frontend-pi.vercel.app
- **API:** https://teamhub-saas.onrender.com
- **Documentação da API:** https://teamhub-saas.onrender.com/docs

> A aplicação está hospedada em serviços gratuitos. A primeira requisição após um período de inatividade pode levar alguns segundos, pois a instância do Render precisa ser iniciada.

## Stack

| Categoria | Tecnologias |
|---|---|
| Linguagem | TypeScript |
| Framework | React 19 |
| Build tool | Vite |
| Roteamento | React Router |
| Estilização | Tailwind CSS 4 |
| Componentes | Shadcn UI, Lucide (ícones) |
| HTTP | Axios, com interceptors de autenticação |
| Validação | Zod |
| Testes | Vitest, React Testing Library |
| Qualidade | ESLint, TypeScript em modo estrito de build (`tsc -b`) |
| Hospedagem | Vercel |
| CI/CD | GitHub Actions |

## Funcionalidades

- Cadastro com validação de senha no cliente, espelhando as regras da API.
- Login com autenticação JWT.
- Proteção de rotas autenticadas.
- Renovação automática de sessão via refresh token, sem interromper o usuário.
- Organizações: criação e listagem.
- Projetos: criação e listagem por organização.
- Tarefas: criação, edição (título, descrição e status) e exclusão com confirmação.
- Membros: listagem, convite por e-mail e alteração de papel.
- Mensagens de erro da API exibidas em português, inclusive as de validação.
- Estados de carregamento, vazio e erro nas telas de listagem.

## Rotas

| Rota | Acesso | Descrição |
|---|---|---|
| `/login` | Pública | Login |
| `/register` | Pública | Cadastro |
| `/dashboard` | Autenticada | Visão geral |
| `/organizations` | Autenticada | Organizações |
| `/projects?organization_id=` | Autenticada | Projetos da organização |
| `/tasks?project_id=&organization_id=` | Autenticada | Tarefas do projeto |
| `/members?organization_id=` | Autenticada | Membros da organização |

Qualquer rota desconhecida redireciona para `/dashboard`.

## Estrutura do projeto

```text
src/
├── api/          # Cliente Axios e serviços por recurso
│   ├── client.ts
│   ├── auth.ts
│   ├── organizations.ts
│   ├── projects.ts
│   ├── tasks.ts
│   └── memberships.ts
├── components/   # Componentes de interface e layout
├── context/      # AuthContext
├── hooks/        # Hooks compartilhados (ex.: useApiData)
├── lib/          # errors.ts, validation.ts, utils.ts
├── pages/        # Telas e seus testes
├── test/         # Configuração dos testes
├── App.tsx       # Definição das rotas
└── main.tsx
```

## Decisões de projeto

### Sessão e refresh token

O interceptor de resposta em `src/api/client.ts` trata respostas `401` da seguinte forma:

- Tenta renovar a sessão com o refresh token e repete a requisição original.
- Se várias requisições falham ao mesmo tempo, apenas uma renovação é feita. As demais ficam em fila e são repetidas quando o novo token chega. Isso é necessário porque a API rotaciona o refresh token: cada um só vale uma vez, e renovações concorrentes invalidariam umas às outras.
- Se a renovação falha, os tokens são removidos e o usuário é redirecionado para `/login`.
- As rotas `/auth/login` e `/auth/refresh` ficam fora do ciclo de renovação, para evitar laços.

### Validação em duas camadas

Os formulários validam no cliente com Zod (`src/lib/validation.ts`) antes de chamar a API. As regras de senha espelham as do backend (mínimo de 8 caracteres, sem caractere repetido, sem senhas comuns, sem conter o nome do e-mail). A validação no cliente melhora a resposta ao usuário. A segurança continua no backend, que valida tudo de novo.

### Tratamento de erros

`getErrorMessage` (`src/lib/errors.ts`) converte erros do Axios em texto para a interface:

- `detail` em texto: exibido como está.
- `detail` em lista (erros 422): as mensagens dos campos são unidas por vírgula.
- `detail` em objeto com `message` (formato antigo dos erros 429): exibe o texto de `message`, mantido por compatibilidade. Hoje o backend envia o 429 em texto.
- Qualquer outro formato: usa a mensagem padrão da tela.

Como a API já devolve as mensagens em português, o frontend não mantém tabelas de tradução.

## Como executar localmente

### Pré-requisitos

- Node.js 20 ou superior.
- npm.
- Backend do TeamHub em execução localmente ou acessível pela internet.

### 1. Clonar o repositório

```bash
git clone https://github.com/HighOffGrid/teamhub-frontend.git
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
VITE_API_URL=https://teamhub-saas.onrender.com
```

O arquivo `.env` deve permanecer apenas na sua máquina e não deve ser enviado para o GitHub.

Para rodar contra o backend local, a origem do frontend (`http://localhost:5173`) precisa estar em `ALLOWED_ORIGINS` no backend. Ela já faz parte do padrão.

### 4. Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`.

### 5. Build de produção

```bash
npm run build
npm run preview
```

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com hot reload |
| `npm run build` | Checagem de tipos (`tsc -b`) e build de produção |
| `npm run preview` | Serve o build localmente |
| `npm run lint` | ESLint |
| `npm test` | Executa a suíte do Vitest uma vez |
| `npm run test:watch` | Vitest em modo interativo |

## Testes

```bash
npm test
```

25 testes em 7 arquivos:

| Arquivo | Testes | O que cobre |
|---|---|---|
| `src/lib/validation.test.ts` | 9 | Schemas de validação (Zod) |
| `src/pages/Login.test.tsx` | 5 | Login válido, e-mail inválido, senha vazia e senha sem exigência de símbolo |
| `src/lib/errors.test.ts` | 5 | `getErrorMessage`: erros em texto, lista (422), objeto (429) e formatos desconhecidos |
| `src/App.test.tsx` | 3 | Smoke tests de roteamento |
| `src/pages/Tasks.test.tsx` | 1 | Página de tarefas |
| `src/pages/Projects.test.tsx` | 1 | Página de projetos |
| `src/pages/Organization.test.tsx` | 1 | Página de organizações |

Cobertura atual da suíte:

- `Login.test.tsx`: envio válido, e-mail inválido e senha fraca.
- `validation.test.ts`: regras dos schemas Zod de cadastro, login e formulários.
- `Organization.test.tsx`, `Projects.test.tsx` e `Tasks.test.tsx`: renderização das telas.
- `App.test.tsx`: roteamento.

## Integração com a API

O frontend se comunica com o backend por HTTP. O token JWT é enviado em rotas protegidas:

```http
Authorization: Bearer <jwt>
```

Rotas utilizadas:

```http
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh
GET    /api/v1/organizations
POST   /api/v1/organizations
GET    /api/v1/projects?organization_id=
POST   /api/v1/projects
GET    /api/v1/tasks?project_id=
POST   /api/v1/tasks
PATCH  /api/v1/tasks/{id}
DELETE /api/v1/tasks/{id}
GET    /api/v1/organizations/{id}/memberships
POST   /api/v1/organizations/{id}/memberships
PATCH  /api/v1/memberships/{id}
```

## Deploy

O frontend é publicado automaticamente na Vercel a partir da branch `main`. Cada push para `main` dispara o build e publica a nova versão.

Na Vercel, defina `VITE_API_URL` com a URL da API.

### Solução de problemas

- **Cadastro ou login não funciona em produção:** a causa mais comum é CORS. No Render, `ALLOWED_ORIGINS` precisa conter a origem exata do frontend, sem barra final.
- **Primeira requisição lenta:** é o cold start do Render e do Neon, nos planos gratuitos.

## Segurança

- Senhas e tokens não são armazenados em repositório.
- Configuração sensível por variáveis de ambiente.
- O backend valida e protege todos os endpoints usados pelo frontend, e as regras de acesso por papel são aplicadas lá, nunca apenas na interface.
- O CORS do backend aceita apenas origens autorizadas.

## Limitações conhecidas

- Os tokens ficam em `localStorage`, o que os expõe a um eventual XSS. Mover o refresh token para um cookie `HttpOnly` exigiria mudanças no backend.
- As telas não escondem ações que o papel do usuário não permite. O backend bloqueia, e o erro aparece na tela.
- A tela de membros lista, convida e altera papéis, mas ainda não remove membros.
- Não há paginação nas listagens da interface.

## Próximos passos

- Remover membros na tela de membros, com confirmação.
- Esconder ou desabilitar ações conforme o papel do usuário.
- Filtros por status, prioridade e data de entrega nas tarefas.
- Paginação nas listagens.
- Testes das telas de membros e do fluxo de edição e exclusão de tarefas.

## Mudanças recentes

- Edição de status e exclusão de tarefas, com confirmação.
- Tela de membros, com listagem e convite por e-mail.
- Validação local com Zod nos formulários de cadastro, login, organizações, projetos e tarefas.
- Tratamento centralizado de erros da API (`getErrorMessage`), com suporte aos erros 422 em lista.
- Renovação de sessão com fila de requisições concorrentes.
- Mensagens da API traduzidas no backend, sem tradução duplicada no cliente.
- Exibição da mensagem dos erros 429 (limite de requisições), cujo `detail` chega como objeto.
- Alteração de papel de membros na tela de membros.
- O backend passou a enviar o `detail` dos erros 429 em texto, com o cabeçalho `Retry-After`. O tratamento do formato em objeto continua por compatibilidade.