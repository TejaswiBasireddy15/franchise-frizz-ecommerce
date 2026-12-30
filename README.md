# Franchise Frizz — E-Commerce (Portfolio Project)

A personal portfolio project: a compact full-stack e-commerce app for movie-themed merchandise, with a product catalog, search/filter, cart, and checkout flow.

> **About this repo:** This is a fresh, compact portfolio implementation of the Franchise Frizz concept from my resume (full-stack e-commerce for movie-themed merchandise). It is written to run anywhere with zero external services, so the backend here uses TypeScript/Node.js with an in-memory store instead of a database. It is not production code and does not process real payments.

## Features actually implemented

- Product catalog with seed data (name, franchise, category, price, stock)
- Search by product/franchise and filter by category
- Cart with stock validation (cannot add more than available stock)
- Cart totals: subtotal, shipping (free at $75+, otherwise $5.99), 8.25% demo tax
- Checkout that validates stock, decrements inventory, confirms an order ID, and clears the cart
- REST API + a small web UI served by the same process

## Tech stack

- TypeScript on Node.js 22+ (built-in type stripping — no build step, no dependencies)
- Node `http` server, REST/JSON API
- Vanilla HTML/CSS/JavaScript frontend
- Tests with the built-in Node test runner

## Run it

```bash
npm start        # http://localhost:3001
npm test         # run the test suite
```

No `npm install` is needed — there are no dependencies.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/products?q=&category=` | List/search/filter products |
| GET | `/api/cart` | Cart items and totals |
| POST | `/api/cart` | Add item: `{ "productId": "ff-001", "quantity": 1 }` |
| POST | `/api/cart/remove` | Remove item: `{ "productId": "ff-001" }` |
| POST | `/api/checkout` | Confirm order from the current cart |

## Project structure

```
src/store.ts    Catalog, cart, totals, and checkout logic
src/server.ts   HTTP server (API + static frontend)
public/         Web UI
test/           Node test-runner tests for the store logic
```

## Possible extensions

- Persist products/orders in PostgreSQL and add authentication
- Re-implement the API with Java/Spring Boot + Hibernate/JPA (the stack used in the original resume project)
- Deploy the API and frontend to AWS (e.g. EC2/Lambda + S3)
