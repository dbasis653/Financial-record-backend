# Project Setup Instructions

Always follow these instructions when setting up or modifying a Node.js/Express backend project.

---

## 1. package.json — Required Fields

```json
{
  "type": "module",
  "main": "src/index.js",
  "scripts": {
    "start": "node src/index.js",
    "dev": "nodemon src/index.js"
  }
}
```

## 2. devDependencies — Minimum Required

```json
"devDependencies": {
  "@types/node": "^25.5.0",
  "nodemon": "^3.1.14",
  "prisma": "^7.5.0"
}
```

## 3. dependencies — Minimum Required

```json
"dependencies": {
  "cors": "^2.8.6",
  "dotenv": "^17.3.1",
  "express": "^5.2.1",
  "@prisma/adapter-pg": "^7.5.0",
  "@prisma/client": "^7.5.0",
  "pg": "^8.20.0",
  "express-validator": "^7.3.1",
}
```

---

## 4. Folder Structure

```
src/
  routes/
  controllers/
  services/
  repositories/        ← optional when data access becomes non-trivial
  middlewares/
  validators/
  lib/
  utils/
  constants/
  types/               ← TypeScript projects
  app.(js|ts)
  index.(js|ts)
```

## 5. app.js Format

```js
import express from "express";
import cors from "cors";

const app = express();

// BASIC EXPRESS CONFIGURATION
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));

// CORS CONFIGURATION
// origin: where your frontend lives. Supports multiple URLs via comma-separated env var.
app.use(
  cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "http://localhost:5173",
    credentials: true, // allow cookies, sessions, JWT in cookies, authorization headers
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Authorization", "Content-Type"],
  }),
);

app.get("/", (req, res) => {
  res.send("Welcome to the App ...");
});

// Mount routers below this line
// app.use("/tasks", taskRouter);

export default app;
```

## 6. index.js Format

Located at `src/index.js`.

```js
import "dotenv/config";
import app from "./app.js";

const port = process.env.PORT;

app.listen(port, () => {
  console.log(`Welcome to express ...\n Port: ${port}`);
});
```

---

## 7. Prisma + PostgreSQL Setup

Use these instructions **only when the user explicitly asks to setup Prisma and PostgreSQL**.

### 7.1 Install Prisma

Use version `"prisma": "^7.5.0"`.

### 7.2 schema.prisma

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
}
```

### 7.3 Prisma Client File

Create file at: `src/db/prisma.js`

```js
import pkg from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const { PrismaClient } = pkg;

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

export default prisma;
```

---

## 8. Constants

- Never define reusable constants inline in a controller, service, or route file.
- All constants go in `src/constants/<topic>.js`.
- If a constant has any chance of being used in more than one file, extract it immediately.
- Examples: pagination limits, allowed MIME types, status values, token expiry durations, role names.
- Use `UPPER_SNAKE_CASE` for all constant names.

---

## 9. Shared Utilities / Singletons

- Third-party SDK configs used in more than one file go in `src/lib/<service>.js`.
- `src/lib/prisma.js` — Prisma client singleton (matches section 7.3 path `src/db/prisma.js` — pick one and stay consistent per project).
- Never instantiate `PrismaClient` anywhere outside the singleton file.
- Other examples: `src/lib/cloudinary.js`, `src/lib/mailer.js`, `src/lib/redis.js`.

---

## 10. API Design Rules

- Keep route handlers thin — they only read request data, call a service, and return a response.
- Never put database logic or third-party SDK calls directly in route files.
- Validate all input before calling a service.
- Use consistent response shapes for success and error cases.
- Use correct HTTP status codes:
  - `200` success
  - `201` created resource
  - `400` validation / bad request error
  - `401` unauthenticated
  - `403` forbidden
  - `404` not found
  - `409` conflict (e.g. duplicate resource)
  - `500` unexpected server error
- Long-running jobs must follow the async job pattern: create a job record, return the job ID immediately, process in the background, let the client poll for status.

---

## 11. Service Layer Rules

- All business logic lives in `src/services/` — never directly in route handlers or controllers.
- Database queries go in service files (or repository files for complex data access), not in route/controller files.
- Each service file owns one responsibility (e.g. `auth.service.js`, `user.service.js`, `payment.service.js`).
- Controllers call services; services call repositories or Prisma directly.

---

## 12. Validation and Error Handling

- Validate every request body, query param, and route param before processing.
- Use `express-validator` for input validation; put validation chains in `src/validators/<resource>.validator.js`.
- Never trust frontend input — always validate on the server.
- Return user-friendly error messages for validation failures — never raw stack traces or Prisma error objects.
- Mount a global error-handling middleware as the last `app.use()` in `app.js`.
- Never leak secret values, stack traces, or internal paths in API responses sent to clients.

### Error class — `src/utils/api-error.js`

Use `ApiError` for all thrown errors across the app. Never throw plain `Error` objects from controllers or services.

```js
class ApiError extends Error {
  constructor(statusCode, message = "Something went wrong", errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.message = message;
    this.errors = errors;
    this.data = null;
    this.success = false;
  }
}

export { ApiError };
```

### Response class — `src/utils/api-response.js`

Use `ApiResponse` for all successful responses. Never call `res.json()` with a raw object — always wrap in `ApiResponse`.

```js
class ApiResponse {
  constructor(statusCode, data, message = "Success") {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.success = statusCode < 400;
  }
}

export { ApiResponse };
```

### Async wrapper — `src/utils/async-handler.js`

Wrap every async route handler with `asyncHandler` instead of repeating try/catch in every route.

```js
const asyncHandler = (requestHandler) => {
  return (req, res, next) => {
    Promise.resolve(requestHandler(req, res, next)).catch((err) => next(err));
  };
};

export { asyncHandler };
```

### Usage pattern

```js
import { asyncHandler } from "../utils/async-handler.js";
import { ApiError } from "../utils/api-error.js";
import { ApiResponse } from "../utils/api-response.js";

const getUser = asyncHandler(async (req, res) => {
  const user = await userService.findById(req.params.id);
  if (!user) throw new ApiError(404, "User not found");
  res.status(200).json(new ApiResponse(200, user, "User fetched successfully"));
});
```

---

## 13. Data Modeling Rules

- Prisma models must be normalized — no duplicated data unless intentionally cached/denormalized.
- Add indexes on fields used in frequent lookups (e.g. `userId`, `projectId + position`).
- Use enums for restricted values (e.g. `Role`, `Status`, `PaymentMethod`).
- Include `createdAt` and `updatedAt` on all core models.
- Prefer explicit Prisma relations over storing raw foreign key IDs with no relation block.
- Name fields consistently across DB schema, service return values, and API responses.
- Never store derived data unless it is intentionally cached for performance.

---

## 14. Code Comments

### Imports

- Do not add comments above import statements. Leave all imports clean.

### Functions

- Every non-trivial function (more than 2–3 lines or non-obvious logic) must have a comment above it explaining what it does and what it returns:

```js
// Verifies the JWT from the Authorization header and attaches the decoded user to req.user.
// Calls next() on success, returns 401 if the token is missing or invalid.
async function authenticate(req, res, next) { ... }
```

### Logic Blocks inside Functions

- Non-obvious steps inside a function must be prefixed with a numbered comment:

```js
// 1. Validate request body
// 2. Check if user already exists
// 3. Hash the password
// 4. Create user record in DB
// 5. Generate and return JWT
```

### What NOT to comment

- Self-evident one-liners (simple assignments, `res.json(data)`).
- Never restate the code in plain English — explain the _why_, not the _what_.
- No comments above import statements.

---

## 15. Naming Conventions

- Files: `camelCase.js` for routes, controllers, services, middlewares, validators, utils, lib.
- Folders: `camelCase` (matches the folder structure in section 4).
- Constants: `UPPER_SNAKE_CASE`.
- Classes / Error types: `PascalCase`.
- Functions and variables: `camelCase`.
- Route files named after the resource they serve: `user.routes.js`, `auth.routes.js`.
- Service files: `user.service.js`, `auth.service.js`.
- Controller files: `user.controller.js`, `auth.controller.js`.

---

## 16. Security Rules

- Never hardcode secrets, API keys, database URLs, or credentials anywhere in the codebase.
- All secrets come from environment variables via `.env` (loaded with `dotenv`).
- Do not log sensitive data (passwords, tokens, full request bodies with credentials) to the console.
- Sanitize and validate all input before use — never pass raw user input to Prisma queries as dynamic field names.
- Return generic error messages for sensitive failures (e.g. "Invalid credentials" not "User not found" / "Wrong password").
- Hash passwords with `bcrypt` before storing — never store plaintext passwords.
- Set secure HTTP headers (use `helmet` middleware when security is a concern).

---

## 17. Testing Rules

- Keep pure calculation and business logic separate from Express `req`/`res` objects so they can be unit tested in isolation.
- Prefer unit-testable service functions over large controller functions.
- Avoid coupling services to Express internals — services should accept plain arguments, not `req`.
