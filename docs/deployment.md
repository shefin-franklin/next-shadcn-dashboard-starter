# Hosting this dashboard

For separate hosting, follow the [Render API and Vercel frontend guide](../server/README.md).

## Single host

Run the web app and API together on a Node 22 host behind an HTTPS reverse proxy. Only expose the Next.js port. The Express service binds to loopback and Next.js rewrites same-origin requests under `/api`. A static or frontend-only deployment cannot run the API.

1. Provision a private MongoDB database with authentication, encryption in transit and backups. Set `MONGODB_URI` including the database name. The local Compose service has no credentials and is for development only.
2. Set `APP_ORIGIN` to the exact public HTTPS origin without a trailing slash. Set `NEXT_PUBLIC_APP_URL` to the same origin before building. Keep the default API port 4000 or supply the same `API_PORT` at build time and runtime.
3. Configure password recovery through the Mailtrap HTTP API. Set `MAILTRAP_API_TOKEN` in your server secret manager and set `MAIL_FROM` to a bare email address on your verified sending domain. Set `APP_ORIGIN` to the browser origin, including the port for local development. Missing configuration returns 503. Restart Express after changes.
4. Run `bun install --frozen-lockfile`, `bun run build` and `bun run start`. Leave `BUILD_STANDALONE` unset for this workflow. For container builds the supplied Dockerfiles use standalone mode and start both processes.
5. Test sign-up, login, password reset delivery and logout on the HTTPS origin. Configure upstream per-client rate limiting, especially if running multiple replicas. The API's built-in limits are process-local and the loopback proxy shares its global request budget.

Passwords use salted scrypt. Session cookies last seven days, are HTTP-only, use SameSite Lax and require HTTPS in production. MongoDB stores session token digests. A password change or single-use reset invalidates existing sessions. Reset links expire after 15 minutes. The service does not verify email ownership at signup or implement MFA. Use an email verification flow before granting any privileges based on email ownership.

In development, use `docker compose up -d --wait` and `bun run dev`. Stop MongoDB with `docker compose stop` to retain the named data volume.

## Mailtrap

For sandbox testing set `MAILTRAP_INBOX_ID` to your numeric inbox ID and use a token with access to that inbox. Messages go to the Mailtrap sandbox instead of real recipients. For live delivery omit that variable and use an Email Sending token authorized for the verified domain. Keep click tracking disabled for recovery links to avoid exposing reset tokens to tracking services.

Request a link at `/auth/forgot` with a registered email address. The API gives the same public response whether or not the account exists. Check Mailtrap logs for delivery status. The [HTML preview](password-reset-preview.png) uses a nonfunctional sample link. Edit `server/mailtrap.mjs` to customize the HTML and plain-text content.
