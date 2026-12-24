# Hevy gateway

Run from the repository root with Node 24. Build one or more apps, then serve them locally.

```sh
npm run build -- gym-court
npm run api
```

Open `http://127.0.0.1:4100/gym-court/`. Without credentials, the server only serves local sample applications. The UI displays fictional data and never simulates a successful connection. In development, start the API and set `USE_GATEWAY=1` before running Vite to forward API requests.

## Connected operation

Each configured hostname serves exactly one app. Supply the following through the deployment secret manager. Keep values out of the frontend environment, Git, logs, traces and screenshots.

| Variable | Value |
|---|---|
| `HEVY_APPS` | JSON object keyed by approved slugs from `packages/core/catalog.ts`. Each value has `origin` (exact HTTPS origin without trailing slash), `clientId` and `clientSecret`. Use unique clients and hosts. |
| `DATABASE_URL` | Private PostgreSQL DSN. Use verified TLS to an external database and a dedicated role with a private schema. Test against PostgreSQL 17. |
| `HEVY_TOKEN_KEY` | Base64 of 32 independently generated random bytes. Provide the same key to all replicas. Changing it invalidates current connections. Purge invalidated records through the approved deletion procedure. |
| `RED_PEN_WRITES` | Defaults off. Only the exact value `true` enables Red Pen routine creation after authorization. All other apps remain read-only. |
| `PORT`, `HOST` | Defaults to 4100 and loopback. Use an internal network interface only behind an approved TLS proxy. |

Configure privacy information in the release build before enabling OAuth. Register the callback URI `<origin>/api/<slug>/callback` exactly and select only the scopes for that slug. Use the [Hevy OAuth documentation](https://developers.hevy.com/authentication) to verify the current contract. Never register experimental clients. Each deployment revision needs its own tested bundle under `dist/<slug>/` and its own versioned rollback target.

Terminate TLS before Fastify. The proxy must enforce HTTPS, preserve the validated Host header, reject unknown hosts and bypass caching for API calls. Do not log query strings, request bodies, headers, cookies, authorization codes or responses. Set upstream timeouts above the 30-second paging budget plus one in-flight request. Configure edge connection limits, origin-level throttling and appropriate traffic alerts. Probe `GET /health` for liveness. Check the database separately before promotion.

The service creates an indexed `hevy_records` table if absent. Use direct or session-pooled PostgreSQL connections. Transaction pooling cannot preserve the advisory locks used for grant rotation and durable write reconciliation. All replicas sharing an egress address should use the same database and schema. The gateway enforces 800 calls per five-minute window across apps, a 180-call allowance per app account and a 35-create allowance for Red Pen. Other API clients may exhaust Hevy’s limits sooner. A throttle response stops the request. Wait up to five minutes before a new read.

## Privacy and failure behavior

- Sign-in binds a random state to one client, origin and host-only browser cookie for ten minutes. The callback atomically consumes it. Requests for data use a 24-hour, host-only, Secure, HttpOnly, SameSite=Lax cookie. One active browser session per app and account is supported. A new grant replaces that app’s previous session.
- Only the encrypted grant, pseudonymous app/account reference, time limits, counters and opaque Red Pen receipt digests are stored. Tokens use AES-256-GCM with app/account binding. Refresh occurs inside a database lock. An interrupted refresh requires a new login. Grants are never returned to the browser.
- Reads stay in memory. A fresh request loads up to three pages for Gym Court, forty for other workout readers and twenty for routine readers, at ten records per page. Incomplete or malformed records are excluded with a partial-history indicator. Red Pen refuses creation if its preflight cannot check every routine.
- Disconnect removes the current grant, app-specific receipts and account counters. Upstream revocation is available in Hevy’s Apps and AI plugins settings. A rejected access token clears the local grant. Expiry checks apply on access, with a cleanup sweep on startup and every minute. Records become inaccessible at expiry. Schedule equivalent cleanup if the service is suspended. Establish provider deletion, bounded isolated backups and incident reporting before release. On restoring a backup, clear restored grants, OAuth states and receipts before serving traffic. Reconcile any in-flight copies manually.
- Only approved Red Pen requests can create a copy. The server validates the edit plan and source fields, checks the current original, checks for an existing title, recomputes the payload and persists a pending receipt before creation. It verifies the returned ID and contents with a fresh read. Uncertain outcomes require reconciliation. A caller can send the previously approved plan to `POST /api/red-pen/check-copy` to check the account-bound receipt and current routines without creating anything. A missing or mismatched receipt returns 409. A partial list, missing result, changed fields, ambiguous title or mismatched candidate ID keeps the result unresolved with 202. Inspect Hevy before renaming or removing a potential duplicate, reconnecting or resubmitting. Hevy’s create endpoint offers no atomic conditional write against the source, so concurrent external edits after the last read cannot be excluded. Originals are never overwritten.

## Verification

```sh
npm test -- services/gateway
npx tsx services/gateway/verify.ts gym-court
```

For the database integration case, set `TEST_DATABASE_URL` to a disposable PostgreSQL test instance with schema creation rights. The test creates and removes an isolated, randomly named schema. Without this variable the PostgreSQL case is explicitly skipped. The in-process simulator uses an injected transport and has no HTTP endpoint in the production server.

The browser command checks the built application with local sample data, security headers, external-request blocking, and the privacy, terms and support routes. Omit the slug arguments after building all ten to check every bundle. These tests provide local evidence only. Real OAuth approval, revocation, judge access, the hosted TLS path and authorized copies still require separate verification.
