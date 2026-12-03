# GraphQL Handbook — Learn With This Project

This guide explains GraphQL **using your repo** (`Express + Sequelize + Postgres`). Read it once, then run each example in Apollo Sandbox at:

**http://localhost:3005/api/v1/graphql**

(Start the app with `npm run dev` and seed data with `POST /api/v1/books/seed` if the table is empty.)

---

## Part 1 — What is GraphQL?

**GraphQL is a language for asking for data** and a **runtime** that answers those requests using your backend code.

- The client sends **one HTTP POST** with a **query** (text) describing *exactly* which fields it wants.
- The server returns **JSON** in the same shape as the query.

Example query (what you type):

```graphql
query {
  books {
    title
    author
  }
}
```

Example response (what you get):

```json
{
  "data": {
    "books": [
      { "title": "On Computable Numbers", "author": "Alan Turing" },
      { "title": "Notes on the Analytical Engine", "author": "Ada Lovelace" }
    ]
  }
}
```

Notice: you did **not** get `id`, `publishedYear`, or timestamps — because you did not ask for them. That is the main idea.

---

## Part 2 — Why use GraphQL? (vs REST you already know)

### REST mental model (your project today)

| Action | Your REST route |
|--------|------------------|
| List all books | `GET /api/v1/books` |
| Create / seed | `POST /api/v1/books`, `POST /api/v1/books/seed` |

Each route returns a **fixed JSON shape** decided by the server. If the mobile app only needs `title`, it still receives the full object (and extra DB work).

### GraphQL mental model

| Action | GraphQL |
|--------|---------|
| Read data | `Query` (e.g. `books`, `book(id)`) |
| Write data | `Mutation` (not added yet in your project) |

One endpoint: **`POST /api/v1/graphql`**. Different operations = different query text, not different URLs.

### When GraphQL helps

1. **Many clients** (web, mobile, admin) need **different fields** from the same data.
2. **Related data** in one round-trip (e.g. book + author + reviews) without chaining many REST calls.
3. **Strong contract**: the **schema** documents what exists; invalid queries fail before hitting your DB.

### When REST is still fine

- Simple CRUD, one client, stable response shape.
- File upload, caching at CDN by URL, or public GET links.

**In your project:** REST seeds/writes books; GraphQL **reads** them. That split is common while learning.

---

## Part 3 — Five words you must know

| Term | Meaning in one line |
|------|---------------------|
| **Schema** | Allowed types and operations (`Book`, `Query`, …). |
| **Type** | Object shape: fields and their types (`String!`, `Int`, …). |
| **`!` (non-null)** | This field *must* have a value (not `null`). |
| **Query** | Read operation (like GET, but flexible). |
| **Resolver** | Function that returns the value for **one field**. |

GraphQL is a **graph**: types can link to other types (e.g. `Book` → `Author`). You only have `Book` for now; relations come later.

---

## Part 4 — Your project flow (start to response)

```mermaid
sequenceDiagram
  participant Browser as Apollo Sandbox
  participant Express as Express /api/v1/graphql
  participant Apollo as Apollo Server
  participant Resolver as resolvers.js
  participant Service as book.service.js
  participant DB as PostgreSQL

  Browser->>Express: POST { query: "..." }
  Express->>Apollo: validate + execute
  Apollo->>Resolver: Query.books()
  Resolver->>Service: getAllBooks()
  Service->>DB: SELECT * FROM books
  DB-->>Service: rows
  Service-->>Resolver: Book instances
  Resolver-->>Apollo: only requested fields
  Apollo-->>Browser: JSON { data: { books: [...] } }
```

### Startup order (`src/index.js`)

1. Connect to Postgres (`connectDb`) → sync `books` table if `DB_SYNC=true`.
2. `setupRoutes()` → mount REST + attach Apollo at `/api/v1/graphql`.
3. Listen on port `3005`.

### File map (where to look when confused)

| File | Role |
|------|------|
| `src/graphql/typeDefs.js` | **Contract** — what clients may ask for |
| `src/graphql/resolvers.js` | **Implementation** — how each field gets data |
| `src/services/book.service.js` | **Business/DB** — shared by REST and GraphQL |
| `src/routes/graphql.routes.js` | Wires Apollo into Express |
| `src/routes/book.routes.js` | REST only (seed, create, list) |

**Rule:** resolvers should stay thin and call **services** (same as controllers). You do not duplicate SQL in GraphQL.

---

## Part 5 — Read your schema line by line

Open `src/graphql/typeDefs.js`.

```graphql
type Book {
  id: ID!
  title: String!
  author: String!
  publishedYear: Int
  createdAt: String
  updatedAt: String
}

type Query {
  books: [Book!]!
  book(id: ID!): Book
}
```

**`type Book`** — each book object can have these fields.

- `String!` — required string.
- `Int` without `!` — optional number (may be `null`).
- `ID!` — identifier (your DB integer exposed as string in resolvers).

**`type Query`** — entry points for **reading** data:

- `books: [Book!]!` — returns a **list** of books; list and items are non-null (empty list `[]` is OK).
- `book(id: ID!): Book` — one book by id; may be `null` if not found (no `!` on return type).

---

## Part 6 — Read your resolvers line by line

Open `src/graphql/resolvers.js`.

```javascript
Query: {
  books: () => bookService.getAllBooks(),
  book: (_parent, { id }) => bookService.getBookById(id),
},
```

Every resolver receives up to four arguments (you use two here):

1. **`parent`** — result of the parent field (`undefined` for root `Query`).
2. **`args`** — arguments from the query (`{ id: "2" }`).
3. **`context`** — shared per request (auth user, DB connection) — you pass `req` in `graphql.routes.js`.
4. **`info`** — advanced (field AST, etc.).

**`Book` field resolvers** format Sequelize values for GraphQL:

- `id` → string (GraphQL `ID` type).
- `createdAt` / `updatedAt` → ISO strings (GraphQL has no built-in `Date` in your schema).

If the client asks only for `title`, Apollo still runs `Query.books`, but **field resolvers for `createdAt` are not called** unless requested (efficient for expensive fields; for cheap fields it is less important).

---

## Part 7 — Step-by-step exercises (do in order)

### Step 0 — Open Sandbox

Go to **http://localhost:3005/api/v1/graphql**. You should see the query editor.

---

### Step 1 — Ask for everything

```graphql
query AllBooks {
  books {
    id
    title
    author
    publishedYear
    createdAt
    updatedAt
  }
}
```

**Learn:** Operation name `AllBooks` is optional but helps debugging. `query { ... }` is the operation type.

---

### Step 2 — Ask for less (over-fetching vs REST)

```graphql
query TitlesOnly {
  books {
    title
  }
}
```

**Learn:** Same `getAllBooks()` runs, but response is smaller. Compare with `GET /api/v1/books`, which always returns all columns.

---

### Step 3 — One book by id

```graphql
query OneBook {
  book(id: "2") {
    title
    author
    publishedYear
  }
}
```

**Learn:** `id` is a GraphQL argument → `args.id` in the resolver → `Book.findByPk(id)`.

Try `id: "999"` — you should get `"data": { "book": null }` (no error, because return type is nullable `Book`).

---

### Step 4 — Variables (production style)

In Sandbox, open **Variables** panel and paste:

```json
{ "bookId": "1" }
```

Query:

```graphql
query BookById($bookId: ID!) {
  book(id: $bookId) {
    title
    author
  }
}
```

**Learn:** `$bookId: ID!` declares a variable; `($bookId: ID!)` wires it to `book(id: $bookId)`. Clients use this instead of hard-coding ids in the string.

---

### Step 5 — See validation fail (schema protects you)

```graphql
query Broken {
  books {
    isbn
  }
}
```

**Learn:** `isbn` is not on `Book` → GraphQL returns **errors** and does not hit your database. REST would often return `undefined` or 500 later.

---

### Step 6 — Compare REST and GraphQL side by side

| | REST | GraphQL |
|---|------|---------|
| URL | `GET /api/v1/books` | `POST /api/v1/graphql` |
| Body | (none) | `{ "query": "query { books { title } }" }` |
| Shape | Fixed in controller | Chosen in query |

Both use **`book.service.js`** → same Postgres rows.

---

## Part 8 — How a HTTP request looks (under the hood)

```http
POST /api/v1/graphql HTTP/1.1
Host: localhost:3005
Content-Type: application/json

{
  "query": "query { books { id title } }"
}
```

Apollo parses the string, checks it against `typeDefs`, runs resolvers, returns:

```json
{
  "data": {
    "books": [
      { "id": "1", "title": "Notes on the Analytical Engine" }
    ]
  }
}
```

### CSRF error from Postman or REST Client?

Apollo Server 4 blocks some POSTs unless you send **`Content-Type: application/json`** (not `text/plain` or form data).

Body (raw JSON):

```json
{
  "query": "query { books { title } }"
}
```

Optional headers for production (when CSRF protection is on): `x-apollo-operation-name: MyQuery` or `apollo-require-preflight: true`.

In **development**, this project turns CSRF protection off so learning tools work easily.

---

## Part 9 — Mutations (next step in learning)

You seed with REST:

```http
POST /api/v1/books/seed
```

In GraphQL, **writes** use **Mutation**:

```graphql
type Mutation {
  addBook(title: String!, author: String!, publishedYear: Int): Book!
}
```

Same pattern: schema + resolver → `bookService.createBook(...)`. When you add this, you will see **reads = Query**, **writes = Mutation**.

---

## Part 10 — Cheat sheet

```
Client                    Server
──────                    ──────
query { ... }      →      typeDefs (allowed?)
                   →      resolvers (fetch data)
                   →      services / DB
                   ←      { data, errors? }
```

| Symbol in schema | Meaning |
|------------------|---------|
| `!` | Cannot be null |
| `[Book!]!` | Non-null list of non-null `Book` |
| `ID` | Identifier (string in JSON) |
| `Query` | Read root |
| `Mutation` | Write root |

---

## Part 11 — Study path after this handbook

1. Add **`addBook` mutation** and call it from Sandbox.
2. Add **`Author` model** and `Book.author` field — practice **nested resolvers** and N+1 (`DataLoader`).
3. Add **auth in `context`** — same JWT as REST, use in resolvers.
4. Frontend: **Apollo Client** or **urql** with the queries from Step 4.

---

## Quick reference — your URLs

| Purpose | URL |
|---------|-----|
| GraphQL Sandbox | http://localhost:3005/api/v1/graphql |
| Seed data (REST) | POST http://localhost:3005/api/v1/books/seed |
| List books (REST) | GET http://localhost:3005/api/v1/books |

When stuck, ask: **“Which field’s resolver runs for this line in my query?”** — then open `typeDefs.js` for the contract and `resolvers.js` for the code.