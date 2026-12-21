# API de Tarefas (Node.js Puro)

API RESTful para gerenciamento de tarefas (CRUD) construída com **Node.js puro**, sem uso de frameworks web como Express ou Fastify, com o objetivo de explorar na prática o que acontece por debaixo dos panos no ecossistema Node.

## Conceitos aplicados

- **Servidor HTTP nativo (`node:http`):** manipulação direta de `IncomingMessage` (`req`) e `ServerResponse` (`res`) como *Streams*.
- **Middleware de JSON manual:** leitura assíncrona de *chunks* da stream de entrada com `for await...of`, reconstrução de `Buffer` com `Buffer.concat` e configuração do cabeçalho `Content-Type: application/json`.
- **Roteamento dinâmico com Regex:** compilação de parâmetros de rota (`:id`) usando *Named Capture Groups* e separação da *query string*.
- **Extração de Query Params:** parsing e decodificação de parâmetros de busca (`decodeURIComponent`).
- **Persistência em arquivo JSON:** classe `Database` com estado privado (`#database`), persistência assíncrona via `node:fs/promises` e resolução de caminho em ES Modules com `import.meta.url`.
- **Importação em massa via Streams:** leitura de arquivo CSV em streaming (`node:fs` + `csv-parse`) consumida linha a linha com `for await...of` e `fetch` nativo.

## Tecnologias

- [Node.js](https://nodejs.org/) (ES Modules)
- Módulos nativos: `node:http`, `node:crypto`, `node:fs`, `node:fs/promises`
- [csv-parse](https://csv.js.org/parse/) *(única dependência externa, usada no script de importação CSV)*

## Estrutura do projeto

```text
src/
├── middlewares/
│   └── json.js              # Parsing do body em JSON e header de resposta
├── streams/
│   ├── import-csv.js        # Script de importação em massa via CSV
│   └── tasks.csv            # Arquivo CSV de exemplo
├── utils/
│   ├── build-route-path.js  # Gera Regex para rotas dinâmicas e query string
│   └── extract-query-params.js # Extrai e decodifica query params
├── database.js              # Camada de persistência em arquivo JSON
├── routes.js                # Definição e validação das rotas da API
└── server.js                # Servidor HTTP e match de rotas
```

## Como executar

1. **Instale as dependências:**
   ```bash
   npm install
   ```

2. **Inicie o servidor em modo de desenvolvimento:**
   ```bash
   npm run dev
   ```
   O servidor estará disponível em `http://localhost:3333`.

3. **(Opcional) Importe tarefas via CSV:**
   Com o servidor rodando em outro terminal, execute:
   ```bash
   node src/streams/import-csv.js
   ```

## Rotas da API

### `POST /tasks`
Cria uma nova tarefa.
- **Body (JSON):**
  ```json
  {
    "title": "Estudar Streams no Node",
    "description": "Entender Readable e Writable Streams na prática"
  }
  ```
- **Respostas:**
  - `201 Created`: retorna a tarefa criada (`id`, `title`, `description`, `completed_at`, `created_at`, `updated_at`).
  - `400 Bad Request`: quando `title` ou `description` não são informados.

### `GET /tasks`
Lista todas as tarefas cadastradas, com suporte a filtro parcial (*case-insensitive*) via *query params*.
- **Query params opcionais:** `title`, `description` (ex.: `/tasks?title=Node`).
- **Resposta:** `200 OK` com um array JSON de tarefas.

### `PUT /tasks/:id`
Atualiza `title` e/ou `description` de uma tarefa existente e renova `updated_at`.
- **Body (JSON):**
  ```json
  {
    "title": "Novo título"
  }
  ```
- **Respostas:**
  - `204 No Content`: tarefa atualizada com sucesso.
  - `400 Bad Request`: quando nem `title` nem `description` são enviados.
  - `404 Not Found`: quando o `id` não existe.

### `PATCH /tasks/:id/complete`
Alterna o estado de conclusão da tarefa (`completed_at` entre a data atual e `null`) e atualiza `updated_at`.
- **Respostas:**
  - `204 No Content`: status alternado com sucesso.
  - `404 Not Found`: quando o `id` não existe.

### `DELETE /tasks/:id`
Remove uma tarefa pelo `id`.
- **Respostas:**
  - `204 No Content`: tarefa removida com sucesso.
  - `404 Not Found`: quando o `id` não existe.
