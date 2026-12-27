# Controle de Chaves

Sistema web para **controle de chaves de ambientes** e **agendamento de salas de aula**. Um único
aplicativo React com dois módulos, separados apenas pela rota:

| Módulo | Rotas | Acesso |
|---|---|---|
| **Controle de Chaves** | `/dashboard`, `/chaves`, `/pessoas`, `/historico` | Autenticado |
| **Controle de Salas** | `/salas` (público), `/salas/admin`, `/salas/agendamento` | Misto |
| **Guia de uso** | `/ajuda` | Autenticado |

Os dois módulos compartilham o mesmo código, o mesmo projeto Firebase e o mesmo banco Firestore.

---

## 1. Objetivo e funcionalidades

O sistema existe para responder, em tempo real: **quem está com cada chave, desde quando, e quando
deve devolvê-la** — além de **quem está usando cada sala de aula** e em qual turno.

### Funcionalidades implementadas

- **Autenticação** por e-mail e senha (Firebase Authentication). Não há cadastro aberto no app.
- **Painel** (`/dashboard`) com indicadores de total, disponíveis, emprestadas e atrasadas; um
  *claviculário* visual por status; e a lista de chaves emprestadas com botão de devolução.
- **Retirada de chave** (`/dashboard` → *Retirar Chave*) informando a chave, o responsável e a
  previsão de devolução. O responsável é uma **pessoa cadastrada** ou um **aluno não cadastrado**
  (os dados do aluno ficam salvos apenas no registro da movimentação).
- **Devolução de chave**, que encerra a movimentação e libera a chave.
- **Controle de atrasos**: marcação automática de chaves cuja previsão de devolução já passou.
- **Cadastro de chaves** (`/chaves`): criar, editar, excluir e **reordenar por arrastar e soltar**.
  A exclusão é bloqueada enquanto a chave estiver emprestada.
- **Cadastro de pessoas** (`/pessoas`): criar, editar e excluir (nome, telefone, e-mail, setor).
  A exclusão é bloqueada enquanto a pessoa estiver com uma chave emprestada.
- **Histórico** (`/historico`): paginação no servidor, filtro por período e busca por nome de chave
  ou de pessoa.
- **Consulta pública de salas** (`/salas`): grade semanal, com situação e observações de cada sala,
  **sem exigir login**.
- **Cadastro de salas** (`/salas/admin`): criar, editar, excluir e reordenar. A exclusão é bloqueada
  enquanto houver agendamentos.
- **Agendamento de salas** (`/salas/agendamento`): por **datas específicas** (calendário) ou por
  **período**; escolhe turno (Manhã, Tarde ou ambos), situação (Livre, Ocupado, Manutenção) e
  "Responsável/Motivo"; aplica apenas em dias úteis, com agendamento limitado a **3 meses à frente**;
  permite **resetar** os agendamentos de uma sala e mostra a visão da semana.
- **Limpeza automática de agendamentos expirados** ao abrir a listagem de salas.
- **Máscara de telefone** brasileira e validação de formulário por campo.
- **Novidades** (botão no cabeçalho): janela com as mudanças da versão, que abre sozinha uma vez
  por computador após cada atualização. O conteúdo fica em `src/data/novidades.js`, e o "já vi" fica
  no `localStorage` do navegador, não na conta.
- **Guia de uso** (`/ajuda`): passo a passo das tarefas para quem opera o sistema, com opção de
  imprimir.

### O que **não** existe (limitação conhecida, ver seção 13)

Perfis de usuário, controle de permissões por pessoa, aplicação mobile, testes automatizados e
integração com fechadura eletrônica.

---

## 2. Tecnologias

| Camada | Tecnologia |
|---|---|
| Interface | React 19.2, React DOM 19.2 |
| Roteamento | React Router DOM 7.18 |
| Backend/BaaS | Firebase 12.17 — Firestore + Authentication |
| Build | Vite 8.2 + `@vitejs/plugin-react` 6.0 |
| Arrastar e soltar | `@dnd-kit/core` 6.3 + `@dnd-kit/sortable` 10.0 |
| Estilos | CSS puro (`App.css` + `index.css`) — sem framework de CSS |
| Lint | Oxlint 1.75 |
| Script de dados de teste | `firebase-admin` 14.4 (apenas `npm run seed`) |

---

## 3. Arquitetura

Aplicação **100% client-side**: não existe servidor próprio nem backend próprio. Toda a regra de
negócio roda no navegador, usando o SDK do Firebase diretamente.

```
Páginas / Componentes  →  src/services/firestore.js  →  Firebase SDK  →  Firestore
        (UI + validações)     (ÚNICO acesso a dados)     (src/config/firebase.js)
```

- Toda chamada ao Firestore passa obrigatoriamente por **`src/services/firestore.js`**. Nenhuma
  página ou componente importa o SDK do Firestore diretamente.
- **Autenticação** em `src/contexts/AuthContext.jsx`, exposta pelo hook `useAuth()`.
- **Proteção de rota** em `src/components/PrivateRoute.jsx`: se não há usuário autenticado, redireciona
  para `/login`. Essa proteção é apenas de interface.
- **Autorização real** é feita pelas *Firestore Security Rules* (seção 11), não pelo app.

### Estrutura de pastas

```
controle-de-chaves/
├── README.md                    # este arquivo
├── AGENTS.md                    # referência para agentes (não versionado pelo Git)
└── frontend/                    # todo o código da aplicação
    ├── firestore.rules          # cópia local de referência das regras
    ├── config/firebaseEnv.js    # contrato das variáveis de ambiente e guardas DEV/PROD
    ├── scripts/seed.js          # seed de dados de teste (firebase-admin)
    ├── vite.config.js           # executa a validação de ambiente no dev/build
    ├── vercel.json              # somente o rewrite de SPA
    ├── index.html               # lang="pt-BR"
    ├── .env.example             # ÚNICO arquivo de ambiente versionado
    ├── public/                  # favicon.svg
    └── src/
        ├── main.jsx             # raiz React
        ├── App.jsx              # todas as rotas
        ├── App.css / index.css  # todo o CSS
        ├── config/firebase.js   # inicializa o Firebase; exporta `auth` e `db`
        ├── contexts/AuthContext.jsx
        ├── services/firestore.js     # única camada de acesso ao Firestore
        ├── utils/format.js           # máscara de telefone
        ├── utils/schedule.js         # modelo de agendamento e helpers de data
        ├── pages/
        │   ├── Login.jsx
        │   ├── Dashboard.jsx     # painel, retiradas e devoluções
        │   ├── Keys.jsx          # cadastro de chaves
        │   ├── People.jsx        # cadastro de pessoas
        │   ├── History.jsx       # histórico paginado
        │   ├── Rooms.jsx         # grade pública de salas
        │   ├── RoomsAdmin.jsx    # cadastro de salas
        │   └── RoomSchedule.jsx  # agendamento de salas
        ├── components/
        │   ├── Header.jsx            # navegação e troca entre os dois módulos
        │   ├── PrivateRoute.jsx      # guarda de rota
        │   ├── Modal.jsx             # modal genérico
        │   ├── KeyCabinet.jsx        # claviculário visual
        │   ├── KeyIcon.jsx
        │   ├── WithdrawalForm.jsx    # formulário de retirada
        │   ├── SearchableSelect.jsx  # select com busca
        │   ├── ScheduleEditor.jsx    # edição de agendamento
        │   ├── ScheduleCalendar.jsx  # calendário de datas
        │   └── RoomScheduleOverview.jsx
        └── assets/               # imagens (*.xlsx é ignorado pelo Git)
```

---

## 4. Pré-requisitos

- **Node.js `^20.19.0` ou `>=22.12.0`** — exigência do Vite 8 (`frontend/node_modules/vite/package.json`).
  O script de seed (`firebase-admin`) exige **Node `>=22`**.
- **npm** (incluído com o Node).
- Conta no [Firebase Console](https://console.firebase.google.com/) com um projeto criado e
  **Authentication (E-mail/Senha)** e **Firestore Database** habilitados.
- Acesso à internet, para instalar dependências e acessar o Firebase.

> Observação: versões antigas deste README pediam Node 18; o requisito atual vem do Vite 8 e é
> incompatível com o Node 18.

---

## 5. Instalação e configuração local

```bash
git clone <url-do-repositorio>
cd controle-de-chaves/frontend
npm install
```

Configure o projeto no [Firebase Console](https://console.firebase.google.com/):

1. Crie (ou use) um projeto Firebase.
2. Registre um **app Web** e copie as configurações.
3. Em **Authentication → Sign-in method**, habilite **E-mail/Senha**.
4. Em **Firestore Database**, crie o banco.
5. Crie pelo menos um usuário em **Authentication → Users** — o app **não possui cadastro**; o
   primeiro acesso precisa ser feito por um usuário criado no Console.
6. Publique as regras de segurança (ver seção 11).

Depois, preencha as variáveis de ambiente (seção 6) e suba o servidor:

```bash
npm run dev      # http://localhost:5173/
```

---

## 6. Configuração das variáveis de ambiente

O contrato está centralizado em **`frontend/config/firebaseEnv.js`** e é validado em **dois
momentos**: no `vite.config.js` (ao rodar `dev`/`build`) e novamente em `src/config/firebase.js`
(tempo de execução, onde lança erro se algo estiver errado).

### Variáveis obrigatórias

| Variável | Descrição |
|---|---|
| `VITE_FIREBASE_API_KEY` | API key do app Web |
| `VITE_FIREBASE_AUTH_DOMAIN` | Domínio de autenticação |
| `VITE_FIREBASE_PROJECT_ID` | ID do projeto |
| `VITE_FIREBASE_STORAGE_BUCKET` | Bucket de Storage |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Sender ID de mensagens |
| `VITE_FIREBASE_APP_ID` | ID do app Web |
| `VITE_FIREBASE_EXPECTED_PROJECT_ID` | ID do projeto que **deve** ser usado (trava anti-troca de ambiente) |

### Arquivos e precedência

O Vite escolhe o arquivo conforme o comando executado:

| Comando | Modo | Arquivos lidos (em ordem crescente de prioridade) |
|---|---|---|
| `npm run dev` | `development` | `.env` → `.env.local` → `.env.development` → `.env.development.local` |
| `npm run build` | `production` | `.env.production` → `.env.production.local` |

`.env.example` traz dois blocos comentados — um para **desenvolvimento** e outro para **produção** —
para você copiar para `.env.development` e `.env.production`.

**Somente `frontend/.env.example` é versionado.** Todos os outros `.env*` estão no `.gitignore`
e não devem ser commitados. O `.env` genérico existe apenas para segredos pessoais e deve ficar
**sem** variáveis do Firebase, para que o build de produção nunca herde valores de teste.

### Validações que quebram o build de propósito

- variável obrigatória ausente ou vazia;
- `VITE_FIREBASE_PROJECT_ID` diferente de `VITE_FIREBASE_EXPECTED_PROJECT_ID`;
- em produção: `VITE_FIREBASE_EXPECTED_PROJECT_ID` ausente;
- em produção: projeto igual a `controle-chaves-teste` (projeto de teste) — bloqueio explícito;
- em produção: `VITE_FIREBASE_AUTH_DOMAIN` que não pertença ao `VITE_FIREBASE_PROJECT_ID`;
- **detecção de vazamento**: se uma variável do Firebase vier de um arquivo fora do escopo do modo
  atual (por exemplo, `.env` fornecendo valor durante o build de produção), o build falha
  listando exatamente quais chaves são o problema.

Essas guardas existem para impedir que o projeto de teste seja usado em produção. **Não as
desabilite** — corrija os arquivos de ambiente.

---

## 7. Executar em desenvolvimento

```bash
cd frontend
npm run dev
```

Acesso em **http://localhost:5173/**. Em desenvolvimento, o projeto Firebase esperado é
`controle-chaves-teste` (valor padrão quando `VITE_FIREBASE_EXPECTED_PROJECT_ID` não está definido).
Se o `.env.development` apontar para outro projeto, informe o ID em
`VITE_FIREBASE_EXPECTED_PROJECT_ID` para que a checagem faça sentido.

---

## 8. Validar, compilar e gerar build

| Comando | O que faz |
|---|---|
| `npm run lint` | Roda o **Oxlint**. Estado atual: **0 erros, 2 avisos** pré-existentes (`AuthContext.jsx:11` e `Login.jsx:24`). |
| `npm run build` | Gera o build de produção em `frontend/dist/`. **Exige um `.env.production` real e preenchido.** |
| `npm run preview` | Serve localmente o conteúdo já compilado em `dist/`. |

Não há framework de testes: não existe comando de teste. A validação é manual, percorrendo as
rotas: `/login`, `/dashboard`, `/chaves`, `/pessoas`, `/historico`, `/ajuda`, `/salas`, `/salas/admin` e
`/salas/agendamento` — sempre contra o **projeto de teste**.

`npm run build` falha de propósito se o `.env.production` apontar para o projeto de teste ou se
faltarem variáveis. Isso é esperado; não é um defeito.

---

## 9. Autenticação e autorização

### Autenticação

- Firebase Authentication, método **E-mail/Senha** (`signInWithEmailAndPassword`).
- `src/contexts/AuthContext.jsx` observa `onAuthStateChanged` e expõe `{ user, loading, login, logout }`.
- O app **não tem tela de cadastro**; contas são criadas no Firebase Console.
- `PrivateRoute.jsx` redireciona para `/login` quando não há usuário — proteção **apenas de interface**.

### Autorização

**Não existe modelo de autorização.** Os fatos atuais, verificados no código:

- Não há papéis (roles), nem *custom claims*, nem cadastro de usuários autorizados.
- Nenhuma tela ou serviço consulta a coleção `users` — a regra existe em `firestore.rules`, mas o app
  não a utiliza e **não é fonte de permissão**.
- Quem tem uma conta válida no projeto Firebase do app tem acesso de leitura e escrita em todas as
  coleções, conforme as regras da seção 11.
- Os módulos *Chaves* e *Salas* **não** são separados por permissão: a distinção é apenas de rota.

Por isso, a segurança do sistema depende das *Firestore Security Rules* — nunca da interface.

---

## 10. Organização dos dados

Quatro coleções, todas acessadas por `src/services/firestore.js`:

```
keys/{id}
    name: string
    location: string
    description: string
    status: "available" | "borrowed"
    ordem: int                      # ordem manual exibida na tela
    createdAt: timestamp

people/{id}
    name: string
    phone: string                   # apenas dígitos
    email: string                   # opcional
    sector: string
    createdAt: timestamp

movements/{id}
    keyId: string                   # → keys/{id}
    keyName: string                 # cópia do nome no momento da retirada
    personId: string                # → people/{id} ou "aluno-nao-cadastrado"
    personName: string              # cópia do nome no momento da retirada
    personPhone: string | null
    personType: "registered" | "student"
    borrowedAt: timestamp
    expectedReturnAt: timestamp
    returnedAt: timestamp | null
    status: "active" | "returned"

rooms/{id}
    name: string
    location: string
    description: string
    ordem: int
    createdAt: timestamp
    schedule: { "AAAA-MM-DD": { "Manhã" | "Tarde": { situation, notes } } }
```

Pontos que costumam gerar erro:

- Não existe vínculo entre `keys` e a movimentação ativa, nem contador de chaves emprestadas em
  `people`. A regra "chave emprestada uma vez só" e "pessoa com chave não pode ser excluída" é
  verificada **apenas no código do cliente**.
- `movements` guarda uma **cópia** do nome e do telefone do responsável. Renomear uma pessoa não
  corrige o histórico já registrado.
- `"aluno-nao-cadastrado"` é um valor especial de `personId`, sem documento correspondente em
  `people`, sempre usado com `personType: "student"`.
- Documentos criados por `npm run seed` **não possuem `createdAt`** e foram gravados com o Admin SDK,
  ignorando as regras de segurança.

### Operações que usam transação

Quatro operações são feitas em `runTransaction`, e não devem ser separadas em escritas avulsas:

| Operação | Garantia |
|---|---|
| `deleteKey` | Recusa excluir chave com `status: "borrowed"` |
| `withdrawKey` | Exige chave `available`; cria a movimentação e muda o status da chave juntas |
| `returnKey` | Exige movimentação `active` e chave ainda existente |
| `deleteRoom` | Exige que a sala exista |

A coleção `movements` também é limitada automaticamente: a cada retirada, o app apaga até 200
movimentações antigas **já devolvidas**, mantendo o total em torno de 5000 documentos.

---

## 11. Regras de segurança do Firestore

O arquivo **`frontend/firestore.rules`** (dentro de `frontend/`, não na raiz do repositório)
guarda uma **cópia de referência** das regras. O conteúdo atual, resumido:

| Coleção | Regra atual |
|---|---|
| `users/{userId}` | O próprio usuário lê e escreve o próprio documento (a coleção não é usada pelo app) |
| `keys/{keyId}` | Qualquer usuário autenticado lê, cria, altera e exclui |
| `people/{personId}` | Qualquer usuário autenticado lê, cria, altera e exclui |
| `movements/{movementId}` | Qualquer usuário autenticado lê, cria, altera e exclui |
| `rooms/{roomId}` | Leitura pública (`allow read: if true`); escrita por usuário autenticado |

Ou seja: hoje **o único critério é estar autenticado** (`request.auth != null`). Coleções não
listadas são negadas implicitamente.

> ⚠️ **As regras deste arquivo podem estar desatualizadas em relação ao Firebase Console.**
> Elas são publicadas manualmente, não há `firebase.json`, `.firebaserc` nem `firebase-tools` no
> projeto, e não existe pipeline de deploy das regras. **Antes de afirmar qualquer comportamento
> em produção, confira a versão publicada no Console** (Firestore Database → Rules).

Como publicar: Firebase Console → Firestore Database → aba **Rules** → substitua o conteúdo por
`frontend/firestore.rules` → **Publish**.

O mesmo alerta vale para as regras de negócio: "não excluir chave emprestada", "não excluir pessoa
com chave emprestada" e "não excluir sala com agendamento" **só existem no navegador**.

---

## 12. Deploy e configuração de produção

O deploy é feito na **Vercel** e é manual.

- `frontend/vercel.json` contém apenas o rewrite de SPA (`/(.*)` → `/index.html`), necessário para o
  React Router funcionar em rotas profundas como `/historico`.
- **Variáveis de ambiente:** cadastre no painel da Vercel as 7 variáveis `VITE_FIREBASE_*`. As
  variáveis do painel têm precedência sobre o `.env.production`. No build da Vercel, a
  `VITE_FIREBASE_EXPECTED_PROJECT_ID` deve ser o **ID do projeto real de produção** — nunca
  `controle-chaves-teste`.
- **Regras do Firestore:** publicação manual pelo Console, conforme a seção 11.
- **Usuários:** criados manualmente no Firebase Console. O app não tem cadastro.

### O que **não** está confirmado por este repositório

Este README descreve o que o código **impõe**. Os itens abaixo não puderam ser verificados a
partir do repositório e devem ser conferidos diretamente:

- se o deploy na Vercel está ativo, para qual conta/projeto e com qual framework configurado;
- o ID real do projeto Firebase de produção e se o `.env.production` local está preenchido;
- se as regras publicadas no Console são idênticas a `frontend/firestore.rules`;
- quais provedores de login estão habilitados em Authentication (em especial, se há cadastro
  público por e-mail/senha ou link mágico — isso muda totalmente o nível de acesso);
- se existe back up ou política de retenção do Firestore.

---

## 13. Cuidados de segurança e manutenção

### Ao desenvolver

- **Nunca** rode `npm run seed` ou `npm run seed:clean` sem autorização explícita. O seed usa o Admin
  SDK, **ignora as regras de segurança** e só aceita o projeto `controle-chaves-teste` por padrão
  (`scripts/seed.js`). Ele apaga somente os documentos que ele mesmo criou (IDs com prefixo `seed_`).
- **Nunca** commite `.env`, `.env.*` (exceto `.env.example`), chave de service account, `*.pem` ou
  `*.p12`. Todos já estão no `.gitignore` — mantenha assim.
- As chaves de configuração do Firebase Web (`apiKey`, `projectId`, `appId` etc.) **não são
  segredos**: vão dentro do bundle do navegador por definição. A segurança real vem das *Firestore
  Security Rules*. Não as trate como credencial nem as rotacione por engano.
- **Nunca** valide contra o projeto de produção. Use `controle-chaves-teste`.
- O `AGENTS.md` é uma referência de trabalho para agentes e está **fora do Git** (listado no
  `.gitignore`); o `README.md` é o documento versionado.

### Limitações conhecidas

- **Não há controle de permissões.** Qualquer conta autenticada no projeto pode ler e alterar
  chaves, pessoas, movimentações e salas. Não existe papel de administrador nem de usuário comum.
- **As validações de regra de negócio são só do cliente.** Um usuário autenticado que ignore a
  interface pode chamar a API do Firestore diretamente e, por exemplo, excluir uma chave emprestada.
  Endurecer isso exige Security Rules que hoje não existem.
- **`rooms` é lida publicamente**, incluindo as observações do campo "Responsável/Motivo", que
  normalmente traz o nome de uma pessoa. Não guarde dado sensível nessa coleção.
- **A coleção `users` aceita escrita do próprio usuário**, mas não é usada pelo app. Se algum dia
  virar fonte de permissão, isso passa a ser uma escalada trivial de privilégio.
- **`/salas` faz escrita durante a leitura** (a limpeza de agendamentos expirados). Se as permissões
  de escrita mudarem, essa limpeza falha em silêncio, sem aviso ao usuário.
- **Não há testes automatizados** — nem de aplicação, nem das regras de segurança.
- **As regras de segurança não são versionadas nem implantadas automaticamente.**
- `@dnd-kit/utilities` é importado diretamente pelo código, mas não está declarado em
  `package.json`; resolve apenas como dependência transitiva de `@dnd-kit/core` / `@dnd-kit/sortable`.
