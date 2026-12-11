## Node service

For a long-running Node process, such as an HTTP API or a worker, on either Node profile.

### Layout

- `contract/v<n>/`: the API's routes, inputs and outputs as oRPC procedures with Zod schemas. It routes, validates and generates the OpenAPI document at `/v<n>/openapi.json`. Within a version, changes are additive only. A breaking change ships as the next version, served beside the old one.
- `http/v<n>/`: implements the contract. Handlers stay thin: parse nothing by hand, call a module, return the output.
- `modules/<domain>/`: the domain logic, with no Express or oRPC import. Other code imports a module only through its `index.ts`.
- `lib/`: shared infrastructure, such as the logger. `config/`: the parsed environment.
- Express is only the shell: security headers, the request logger, health, 404 and the error handler. A route goes in Express only when oRPC can't serve it, such as a webhook that needs the raw body.

### Async

- Await every promise, or hand it to something that handles its rejection. Lint enforces it with type information (`no-floating-promises`, `no-misused-promises`), so every TypeScript file must belong to a `tsconfig.json`.
- Never pass an async function where a callback's result is ignored, such as `forEach` or an event emitter's listener. Loop with `for...of`, or collect with `Promise.all`.

### Config

- Read `process.env` in one module, which parses it with a schema once at startup and exits when a variable is missing or wrong. Everything else imports the parsed values.

  ```ts
  // src/env/index.ts
  const envSchema = z.object({
    PORT: z.coerce.number().int().positive(),
    DATABASE_URL: z.url(),
  });

  export const env = envSchema.parse(process.env);
  ```

### Errors

- Throw `Error` subclasses with a stable `code`, and map them to responses in one central error handler. A response never carries a stack trace or internal details; the log does, with the request ID.

  ```ts
  export class NotFoundError extends Error {
    readonly code = 'NOT_FOUND';
  }
  ```

- Let a programmer error crash the process. Never listen for `uncaughtException` or `unhandledRejection` to keep running: log, then exit with a non-zero code.

### Input and output

- Validate every input at the boundary with a schema: body, query, params, headers, webhook and queue payloads. Handlers receive parsed types only, so unknown fields never reach the database.
- Check that the caller may touch each record an id names, on every route that takes one.
- Cap request bodies, page sizes and server timeouts (`headersTimeout`, `requestTimeout`). Give every outbound call a timeout: `fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })`.
- Run child processes with `execFile` or `spawn` and an array of arguments, never `exec` or `shell: true` with interpolated input.

### Logs

- Log structured JSON to stdout through one logger, never `console`. Each line carries the request ID. Redact secrets and personal data.

### Lifecycle

- On `SIGTERM` and `SIGINT`, stop accepting connections, finish in-flight requests and jobs, close the database, then exit. A hard timeout exits anyway.

  ```ts
  const SHUTDOWN_TIMEOUT_MS = 10_000;

  process.once('SIGTERM', () => {
    setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();
    server.close(() => {
      void db.end().then(() => process.exit(0));
    });
  });
  ```

- Answer liveness and readiness apart: readiness fails while the process drains, so the platform stops sending traffic first.

### HTTP

- Send security headers (helmet), allow CORS only for known origins, rate-limit sign-in and other costly routes, and set `trust proxy` to the proxies the platform runs.
