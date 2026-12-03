# GraphQL + Express + Sequelize

## Flow

1. **PostgreSQL** — set credentials in `.env` (copy from `.env.example`).
2. **Sync tables** — `DB_SYNC=true` creates the `books` table on start.
3. **Feed data (REST)** — seed or create books via HTTP.
4. **Read data (GraphQL)** — query the same rows through `/api/v1/graphql`.

## Quick start

```bash
cp .env.example .env
# Edit DB_* values for your Postgres

npm start
```

### 1) Seed sample books

```http
POST http://localhost:3005/api/v1/books/seed
```

Or add one book:

```http
POST http://localhost:3005/api/v1/books
Content-Type: application/json

{
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "publishedYear": 2008
}
```

Verify with REST: `GET http://localhost:3005/api/v1/books`

### 2) Fetch with GraphQL

Open `http://localhost:3005/api/v1/graphql` in the browser (Apollo Sandbox), or POST:

```graphql
query {
  books {
    id
    title
    author
    publishedYear
  }
}
```

```graphql
query {
  book(id: "1") {
    title
    author
  }
}
```

## Project map

| Layer | File |
|-------|------|
| DB model | `src/model/schema/book.schema.js` |
| Business logic | `src/services/book.service.js` (used by REST **and** GraphQL) |
| REST feed | `src/routes/book.routes.js` |
| GraphQL schema | `src/graphql/typeDefs.js` |
| GraphQL resolvers | `src/graphql/resolvers.js` → call `book.service` |

Same service for REST writes and GraphQL reads is the pattern you'll use in real apps.