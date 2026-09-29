# Controle de Chaves

Sistema web para controle de chaves de ambientes. Permite cadastrar chaves, pessoas, registrar retiradas e devoluções, e acompanhar o histórico de movimentações.

## Funcionalidades

- **Autenticação** — Login com email/senha via Firebase Authentication
- **Dashboard** — Painel com estatísticas (total, disponíveis, emprestadas, atrasadas)
- **Cadastro de chaves** — CRUD completo (nome, local, descrição, status)
- **Cadastro de pessoas** — CRUD completo (nome, telefone, email, setor)
- **Retirada de chave** — Registra quem retirou, quando e previsão de devolução
- **Devolução de chave** — Registra a devolução e libera a chave automaticamente
- **Histórico** — Lista todas as movimentações realizadas
- **Controle de atrasos** — Identifica chaves com devolução atrasada
- **Validação de formulários** — Validação em tempo real nos cadastros de chaves e pessoas com mensagens de erro por campo
- **Máscara de telefone** — Formatação automática do telefone no padrão brasileiro (XX) XXXXX-XXXX
- **Navegação no header** — Links de navegação Persistentes entre todas as páginas
- **Interface refinada** — Design profissional com spinner de loading, badges de status e responsividade
- **Segurança** — Regras Firestore protegem os dados contra acessos não autorizados

## Tecnologias

- **Frontend:** React 19, Vite, JavaScript, CSS
- **Backend/BaaS:** Firebase (Firestore + Authentication)
- **Roteamento:** React Router DOM

## Pré-requisitos

- [Node.js](https://nodejs.org/) (v18 ou superior)
- Conta no [Firebase Console](https://console.firebase.google.com/)

## Configuração

1. Clone o repositório:

```bash
git clone <url-do-repositorio>
cd controle-de-chaves/frontend
```

2. Instale as dependências:

```bash
npm install
```

3. No [Firebase Console](https://console.firebase.google.com/):
   - Crie um novo projeto
   - Registre um app Web
   - Copie as credenciais
   - Habilite **Authentication** > método **Email/Password**
   - Crie um **Firestore Database** (modo teste)

4. Configure as variáveis de ambiente:

```bash
cd frontend
```

Copie o bloco de desenvolvimento de `.env.example` para `.env.development` e o
bloco de produção para `.env.production`, preenchendo com as credenciais dos
respectivos projetos Firebase. O `.env` genérico deve ficar sem variáveis do
Firebase. Detalhes em [Ambientes (DEV × PROD)](#ambientes-dev--prod).

5. Configure as **Firestore Security Rules**:
   - No Firebase Console, vá em **Firestore Database** > aba **Rules**
   - Substitua o conteúdo pelo arquivo `firestore.rules` da raiz do projeto
   - Clique em **Publish**

## Ambientes (DEV × PROD)

O Vite seleciona o arquivo de ambiente automaticamente conforme o comando:

| Comando         | Modo          | Arquivo           | Firebase esperado           |
| --------------- | ------------- | ----------------- | --------------------------- |
| `npm run dev`   | `development` | `.env.development`| `controle-chaves-teste`     |
| `npm run build` | `production`  | `.env.production` | projeto oficial de produção |

- `.env.development` guarda as credenciais do projeto de teste.
- `.env.production` guarda as credenciais de produção. Na Vercel, as variáveis
  do painel têm precedência sobre o arquivo.
- `.env` existe apenas para segredos pessoais; ele fica **sem** variáveis do
  Firebase, para que o build de produção não herde valores de teste.
- `.env.example` é o modelo sem credenciais reais e é o único arquivo de
  ambiente versionado no Git.
- Precedência do Vite (a última vence): `.env` → `.env.local` → `.env.<modo>` →
  `.env.<modo>.local`.

Proteções ativas (implementadas em `frontend/config/firebaseEnv.js`):

1. Variáveis obrigatórias ausentes ou vazias interrompem o dev server e o build.
2. `VITE_FIREBASE_PROJECT_ID` precisa bater com `VITE_FIREBASE_EXPECTED_PROJECT_ID`
   (em desenvolvimento o valor padrão esperado é `controle-chaves-teste`).
3. O build de produção falha se `VITE_FIREBASE_PROJECT_ID` for
   `controle-chaves-teste` ou se `VITE_FIREBASE_EXPECTED_PROJECT_ID` faltar.
4. O build de produção falha se `VITE_FIREBASE_AUTH_DOMAIN` não pertencer ao
   projeto informado.
5. Detecção de vazamento: se uma variável do Firebase estiver definida fora do
   escopo do modo (ex.: `.env` ou `.env.local` fornecendo valor no build de
   produção), o build falha listando exatamente quais chaves são o problema.

Variáveis para configurar na Vercel (Production):

```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
VITE_FIREBASE_EXPECTED_PROJECT_ID
```

### Seed de dados de teste

`npm run seed` e `npm run seed:clean` só executam em projetos Firebase
autorizados. Por padrão apenas `controle-chaves-teste` é permitido. Para outro
ambiente de teste, use `--allow-project=<project-id>`. O script nunca escreve em
um projeto não autorizado e nunca lê `.env.production`. Nenhuma chave é criada
ou modificada pela seed.

## Executando

```bash
npm run dev
```

Acesse http://localhost:5173/

## Estrutura do Projeto

```
├── firestore.rules            # Regras de segurança do Firestore
└── frontend/
    ├── config/
    │   └── firebaseEnv.js     # Validação de ambiente (usada no build e no runtime)
    └── src/
        ├── config/
        │   └── firebase.js        # Configuração do Firebase
        ├── contexts/
        │   └── AuthContext.jsx    # Contexto de autenticação
        ├── pages/
        │   ├── Login.jsx          # Tela de login
        │   ├── Dashboard.jsx      # Painel principal
        │   ├── Keys.jsx           # Gerenciamento de chaves
        │   ├── People.jsx         # Gerenciamento de pessoas
        │   └── History.jsx        # Histórico de movimentações
        ├── components/
        │   ├── PrivateRoute.jsx   # Proteção de rotas
        │   ├── Modal.jsx          # Modal reutilizável
        │   └── WithdrawalForm.jsx # Formulário de retirada
        ├── services/
        │   └── firestore.js       # Operações com o Firestore
        ├── App.jsx                # Rotas da aplicação
        ├── App.css                # Estilos
        └── main.jsx               # Ponto de entrada
```

## Modelo de Dados (Firestore)

```
keys/
└── {id}
    ├── name: string
    ├── location: string
    ├── description: string
    ├── status: "available" | "borrowed"
    └── createdAt: timestamp

people/
└── {id}
    ├── name: string
    ├── phone: string
    ├── email: string
    ├── sector: string
    └── createdAt: timestamp

movements/
└── {id}
    ├── keyId: string
    ├── keyName: string
    ├── personId: string
    ├── personName: string
    ├── borrowedAt: timestamp
    ├── expectedReturnAt: timestamp
    ├── returnedAt: timestamp | null
    └── status: "active" | "returned"
```
