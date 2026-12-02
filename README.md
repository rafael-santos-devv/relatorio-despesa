# 💰 Painel de Despesas

Aplicação web para controle financeiro pessoal, desenvolvida com Vite, TypeScript, HTML, CSS, Node.js, Express e MySQL.

O sistema permite gerenciar despesas e receitas, realizar autenticação de usuários, acompanhar resumos financeiros e gerar relatórios por categoria e período.

Além das funcionalidades principais, o projeto recebeu melhorias autorais voltadas à acessibilidade e à personalização da interface.

---

## 🚀 Funcionalidades principais

### 🔐 Autenticação e usuários
- Cadastro de usuários.
- Login com e-mail e senha.
- Validação de e-mail, telefone, CPF e senha.
- Proteção de senhas por hash.
- Autenticação utilizando tokens JWT.
- Armazenamento do token no navegador.
- Proteção das rotas para usuários não autenticados.
- Encerramento de sessão.

### 💳 Gerenciamento financeiro
- Cadastro de lançamentos financeiros.
- Registro de receitas e despesas.
- Descrição, valor, categoria e data dos lançamentos.
- Listagem dos lançamentos.
- Edição de registros.
- Exclusão de registros.
- Organização por categorias.

### 📊 Resumo e relatórios
- Cálculo do total de receitas.
- Cálculo do total de despesas.
- Exibição do saldo financeiro.
- Total agrupado por categoria.
- Filtro por categoria.
- Filtro por período.
- Quantidade de lançamentos encontrados.
- Exibição dos resultados em tabelas.
- Formatação de valores em reais (R$).

### 📂 Categorias financeiras

**Receitas:**
- Salário.
- Freelance.
- Investimentos.

**Despesas:**
- Alimentação.
- Transporte.
- Moradia.
- Lazer.
- Saúde.
- Educação.

---

## ✨ Funcionalidades adicionadas por mim

Além das funcionalidades previstas no projeto original, desenvolvi melhorias autorais com foco em acessibilidade, inclusão e experiência do usuário.

### ♿ Painel de acessibilidade

Implementei um painel de acessibilidade disponível tanto na tela de login quanto no painel de despesas.

O painel oferece os seguintes recursos:

- **Ampliação:** permite aumentar o conteúdo da interface para facilitar a visualização.
- **Alto contraste:** melhora a distinção entre textos e elementos visuais.
- **Destaque de foco:** facilita a identificação do elemento selecionado durante a navegação.
- **Teclado virtual:** disponibiliza um teclado na tela para auxiliar na digitação.

### 🎨 Modo claro e modo escuro

Também desenvolvi a funcionalidade de alternância entre dois temas visuais:

- **Modo claro (Light Mode):** interface com cores claras.
- **Modo escuro (Dark Mode):** interface com cores escuras.

Essas funcionalidades foram desenvolvidas por mim para oferecer mais opções de personalização, melhorar a experiência de utilização e tornar o sistema mais acessível a diferentes usuários.

---

## 🗄️ Banco de dados — MySQL

O projeto utiliza MySQL para o gerenciamento dos dados financeiros e das informações dos usuários.

O banco de dados utilizado é chamado `controle_financeiro`.

### Estrutura das tabelas

| Tabela | Descrição |
|---|---|
| `usuarios` | Armazena os dados dos usuários e suas informações de autenticação. |
| `categorias` | Armazena as categorias de receitas e despesas. |
| `lancamentos` | Armazena os lançamentos financeiros realizados pelos usuários. |

### Relacionamentos

- A tabela `lancamentos` possui uma chave estrangeira relacionada à tabela `categorias`.
- A tabela `lancamentos` também possui um relacionamento com `usuarios`.
- São utilizadas chaves primárias e estrangeiras para organizar os registros.

O projeto acompanha o arquivo `database.sql`, que contém os comandos SQL utilizados para criação, configuração e manipulação do banco de dados.

---

## 🛠️ Tecnologias utilizadas

| Tecnologia | Utilização |
|---|---|
| HTML5 | Estrutura das páginas |
| CSS3 | Estilização, temas e responsividade |
| TypeScript | Lógica da aplicação e tipagem |
| Vite | Ambiente de desenvolvimento e build |
| Node.js | Ambiente de execução |
| Express | Desenvolvimento da API REST |
| MySQL | Gerenciamento do banco de dados |
| JWT | Autenticação de usuários |
| SQL | Criação e manipulação dos dados |

---

## 📁 Estrutura do projeto

```text
primeiro-projeto-vite/
│
├── index.html
├── login.html
├── database.sql
│
├── src/
│   ├── api.ts
│   ├── main.ts
│   ├── login.ts
│   ├── types.ts
│   ├── categorias.ts
│   ├── validacoes.ts
│   └── style.css
│
├── server/
│   ├── index.ts
│   ├── autenticacao.ts
│   ├── rotasAutenticacao.ts
│   └── rotasDespesas.ts
│
├── public/
│
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

*Observação: a estrutura acima representa a organização principal do projeto. Outros arquivos e pastas podem existir na implementação.*

---

## ⚙️ Como executar o projeto

### Pré-requisitos

- Node.js 22 ou versão LTS recente.
- npm.
- MySQL instalado e configurado.
- Editor de código, como Visual Studio Code.
- Navegador atualizado.
- Git (opcional).

### 1. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
```

### 2. Entrar na pasta do projeto

```bash
cd primeiro-projeto-vite
```

### 3. Instalar as dependências

```bash
npm install
```

### 4. Configurar o banco de dados

Abra o MySQL ou uma ferramenta de gerenciamento, como MySQL Workbench ou phpMyAdmin.

Execute os comandos presentes no arquivo:

```text
database.sql
```

Esse arquivo contém a estrutura e os comandos SQL utilizados no banco `controle_financeiro`.

### 5. Configurar as variáveis de ambiente

Crie o arquivo `.env` na raiz do projeto, utilizando o `.env.example` como referência, quando disponível.

Exemplo das variáveis de autenticação e porta:

```env
JWT_SEGREDO=seu-segredo-aqui
PORTA_API=3333
```

As configurações de conexão com o MySQL devem corresponder às utilizadas na implementação do servidor.

### 6. Iniciar o projeto

```bash
npm run dev
```

A interface estará disponível em:

- Front-end: http://localhost:5173
- API: http://localhost:3333

---

## 📌 Comandos disponíveis

| Comando | Descrição |
|---|---|
| `npm install` | Instala as dependências |
| `npm run dev` | Inicia o Vite e a API em desenvolvimento |
| `npm run dev:api` | Inicia somente a API |
| `npm run build` | Verifica o TypeScript e gera a versão de produção |
| `npm run preview` | Executa uma prévia da versão de produção |

---

## 🔌 API REST

A aplicação utiliza uma API REST desenvolvida com Express para realizar as operações do sistema.

### Autenticação

| Método | Rota | Descrição |
|---|---|---|
| POST | `/api/auth/cadastro` | Cadastra um usuário |
| POST | `/api/auth/login` | Realiza o login |
| GET | `/api/auth/eu` | Retorna os dados do usuário autenticado |

### Despesas

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/despesas` | Lista os lançamentos |
| POST | `/api/despesas` | Cadastra um lançamento |
| PUT | `/api/despesas/:id` | Atualiza um lançamento |
| DELETE | `/api/despesas/:id` | Exclui um lançamento |
| GET | `/api/despesas/relatorio` | Gera relatórios financeiros |

As rotas protegidas utilizam autenticação por token Bearer.

---

## 📱 Responsividade e acessibilidade

A interface foi desenvolvida considerando diferentes tamanhos de tela, incluindo computadores e dispositivos móveis.

Além da responsividade, foram adicionados recursos de acessibilidade que permitem personalizar a visualização e facilitam a navegação e utilização do sistema.

---

## 🎯 Objetivo do projeto

Desenvolver uma aplicação web de controle financeiro pessoal, aplicando conhecimentos de desenvolvimento front-end e back-end, integração com banco de dados, autenticação, manipulação de informações e organização de código.

O projeto também busca proporcionar uma experiência de utilização mais acessível, por meio de melhorias autorais que ampliam as possibilidades de interação e personalização da interface.

---

## 👨‍💻 Desenvolvimento

Projeto acadêmico desenvolvido a partir de uma proposta de construção e evolução de um sistema de controle financeiro.

Foram implementadas funcionalidades adicionais de autoria própria, com destaque para o painel de acessibilidade, o teclado virtual, os recursos de ampliação e contraste, o destaque de foco e a alternância entre modo claro e escuro.

**Tecnologias principais:** Vite, TypeScript, HTML, CSS, Node.js, Express e MySQL.

link do drive com os videos

https://drive.google.com/drive/folders/1qtk1uGWMF9oJXFNfhFBElotWq6tqy1uo?usp=drive_link