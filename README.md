# Library Management System API

A REST API for running a small library. Staff can manage the book catalogue, lend books to members, and record returns. Every lend and return is saved as a transaction, so the library keeps a full borrowing history.

Built with **Node.js**, **Express 5**, **Sequelize** (MySQL), and **Passport** (session login). The API is documented with **Swagger** at `/api/docs`.

---

## Features

- **Books.** Create, list, search, update, and delete books.
- **Lending.** Lend a book to a member or mark it returned. The book's availability and the transaction record are saved together, so they always match.
- **Transaction history.** Every lend and return is stored with the book, the borrower, the staff member who handled it, and an optional note.
- **Users and login.** Members sign up and log in with email and password. Passwords are salted and hashed with bcrypt and are never sent back in responses.
- **Roles and permissions.** Staff accounts get a role with individual permissions (`canLendBooks`, `canManageBooks`, `canManageUsers`, `canManageStaff`).
- **Input checking.** Every request body, query string, and id is checked. Unknown fields are rejected, and text is cleaned before it is saved.
- **Clear errors.** Failures return a real HTTP status and a JSON body like `{ "error": { "code": 404, "message": "..." } }`.

---

## How it works

### Request flow

Each request passes through the same layers:

```
Request
  → router       (routers/)     picks the route
  → middleware   (middleware/)  checks login, permissions, and input
  → controller   (controllers/) reads the request, sends the response
  → service      (services/)    does the database work
  → model        (models/)      Sequelize table definitions
  → error handler                turns any thrown error into a JSON response
```

### Who can do what

There are three kinds of account. Every route checks the caller in this order: logged in? staff? has the right permission?

| Account | How it is identified | What it can do |
| --- | --- | --- |
| **Member** | Any signed-up user | Sign up, log in and out, view and edit their own account |
| **Librarian** | `isStaff: true` and a role with `canLendBooks`, `canManageBooks`, or `canManageUsers` | Books (with `canManageBooks`), lending and transactions (with `canLendBooks`), member accounts (with `canManageUsers`) |
| **Admin** | `isStaff: true` and a role with both `canManageStaff` and `canManageUsers` | Everything a librarian can do, plus roles and staff accounts |

A guest gets **401** on a protected route. A logged-in user without the right permission gets **403**.

### Lending a book

1. A librarian sends `PATCH /api/books/{id}/lend` with `{ "action": "lend", "userId": "<member id>" }`.
2. The server checks that the book exists and is available, and that the member exists.
3. In one database transaction, it marks the book as unavailable, stores the borrower, and creates a `lend` transaction row.
4. To return it, send the same request with `"action": "return"` and the same `userId`. Returning a book that isn't lent, or to the wrong user, gives **409 Conflict**.

### Data model

| Table | Main fields |
| --- | --- |
| `Users` | `id`, `username`, `email`, `password` (hashed), `isStaff`, `roleId` |
| `Roles` | `id`, `name`, `canLendBooks`, `canManageBooks`, `canManageStaff`, `canManageUsers` |
| `Books` | `id`, `title`, `author`, `isAvailable`, `borrowerId` |
| `Transactions` | `id`, `action` (`lend` / `return`), `bookId`, `borrowerId`, `processedById`, `note` |

All ids are UUIDs. A user belongs to one role. A book has at most one current borrower. A transaction links a book, its borrower, and the staff member who processed it.

---

## Getting started

### Requirements

- Node.js 18 or newer
- MySQL 8 (for example through MySQL Workbench)

### 1. Install

```bash
npm install
```

### 2. Create the database

In MySQL, run:

```sql
CREATE DATABASE libraryApi;
```

### 3. Configure the environment

Copy the example file and fill in your own values:

```bash
cp .env.example .env
```

| Variable | Meaning |
| --- | --- |
| `PORT` | Port the API listens on (default `3000`) |
| `SESSION_SECRET` | Long random string used to sign the login cookie |
| `DB_HOST`, `DB_PORT` | MySQL host and port |
| `DB_USER`, `DB_PASS` | MySQL username and password |
| `DB_NAME` | Database name, e.g. `libraryApi` |

`.env` is gitignored. The server refuses to start if a required value is missing.

### 4. Run

```bash
npm run dev
```

On startup the server creates any missing tables. Then open:

- API: `http://localhost:3000/api`
- Docs: [http://localhost:3000/api/docs](http://localhost:3000/api/docs)

### 5. Create the first admin

There is no admin until you make one.

1. Sign up a normal user with `POST /api/users`, and copy the `id` from the response.
2. Put that id into `scripts/set-admin.js`, in the `findUserById(...)` call.
3. Run:

   ```bash
   node ./scripts/set-admin.js
   ```

This creates an `admin` role with every permission and gives it to that user. The admin can then create roles and librarian accounts through the API.

---

## API overview

All routes start with `/api`. Logging in sets a session cookie, which the browser, Swagger, or Insomnia/Postman then sends with every request.

| Area | Routes | Who |
| --- | --- | --- |
| **Users** | `POST /users` sign up · `POST /users/login` · `POST /users/logout` · `GET /users` current user · `PATCH /users` update self | Anyone / logged in |
| **Books** | `GET /books` (filter by `title`, `author`, `isAvailable`) · `POST /books` · `GET`, `PATCH`, `DELETE /books/{id}` | Librarian |
| **Lending** | `PATCH /books/{id}/lend` | Librarian with `canLendBooks` |
| **Transactions** | `GET /transactions` (filter by `bookId`, `borrowerId`, `action`) · `POST /transactions` · `GET`, `PATCH` (note), `DELETE /transactions/{id}` | Librarian with `canLendBooks` |
| **Roles** | `GET`, `POST /roles` · `PATCH`, `DELETE /roles/{id}` | Admin |
| **Staff** | `GET`, `POST /admin/staff` · `PATCH`, `DELETE /admin/staff/{id}` | Admin |
| **Members** | `GET /admin/users` · `PATCH`, `DELETE /admin/users/{id}` | Librarian with `canManageUsers` |

Request and response shapes for every route are in the Swagger page.

### Status codes

| Code | Meaning |
| --- | --- |
| 200 | Success |
| 201 | Created |
| 204 | Deleted (no body) |
| 400 | Bad or unexpected input |
| 401 | Not logged in, or wrong email/password |
| 403 | Logged in, but not allowed |
| 404 | Record not found |
| 409 | Book is already lent, or not lent |
| 500 | Unexpected server error |

### Quick example

```bash
# Sign up
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"username":"janedoe","email":"jane@example.com","password":"password"}'

# Log in and keep the session cookie
curl -c cookies.txt -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","password":"password"}'

# Call a protected route with the cookie
curl -b cookies.txt http://localhost:3000/api/users
```

---

## Project structure

```
config/        env.config.js (reads .env), swagger.config.js
controllers/   request handlers, one file per area
middleware/    access control, input validation, error handler
models/        Sequelize models + OpenAPI schemas, index.js wires up relations
routers/       Express routes + OpenAPI route docs, index.js mounts them and /docs
services/      database logic for books, users, roles, transactions
scripts/       set-admin.js (first admin), fix-db.js (one-off index cleanup)
utils/         Passport setup, HTTP error helper, field allow-lists
server.js      app setup: sessions, Passport, routes, startup
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the server with nodemon (restarts on file changes) |
| `node ./scripts/set-admin.js` | Make an existing user the first admin |
| `node ./scripts/fix-db.js` | Repair an older database: drops duplicate indexes, applies model changes with `sync({ alter: true })`, then drops any duplicates that added |
