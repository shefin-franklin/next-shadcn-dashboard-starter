# Dashboard API on Render

The server directory is a standalone Node.js service. The browser uses the Next.js site for all requests, including /api. Next.js forwards those requests to Express over HTTPS. This keeps session cookies on the frontend domain.

## Deploy

1. Create a MongoDB Atlas database user with readWrite access to the dashboard database. Get the driver connection string and include the database name before the query string. URL-encode special characters in credentials.
2. In Render select **New → Blueprint**, connect the GitHub repository on main and use the root render.yaml. It selects a free web service that can sleep when idle. Choose a unique service name if required.
3. Enter the values below in Render. Keep secrets out of Git and the frontend.
4. In the Render service's **Connect → Outbound** panel, copy the outbound IP ranges into Atlas Network Access. Redeploy if the first connection timed out.
5. Open the service URL followed by /health. Expect HTTP 200 and `{"status":"ok"}` after the database indexes are ready. The root path is not a UI.
6. In the Vercel frontend's production environment set **API_ORIGIN** to the actual Render URL, for example `https://shadcn-dashboard-api.onrender.com`. Omit the trailing slash and /api. Redeploy the frontend so the build and server runtime both use this value. Keep NEXT_PUBLIC_APP_URL set to the frontend origin.
7. From the frontend, sign up with a test account, reload the dashboard, sign out and sign back in. Test recovery with a Mailtrap sandbox before enabling live delivery.

| Render variable | Value |
| --- | --- |
| APP_ORIGIN | Exact frontend HTTPS origin, e.g. https://next-shadcn-dashboard-starter-tan.vercel.app with no trailing slash. Use the canonical domain visitors open. |
| MONGODB_URI | Atlas URI ending in /dashboard followed by any connection options |
| MAILTRAP_API_TOKEN | Mailtrap Email Sending API token |
| MAIL_FROM | Bare sender address on a verified domain |
| MAILTRAP_INBOX_ID | Optional numeric inbox ID for sandbox delivery with a compatible token |

For a manual Render Web Service use Node 24, root directory `server`, build `npm ci --omit=dev`, start `npm start`, health path `/health` and NODE_ENV=production. Render assigns PORT automatically. With a standalone copy of this directory use the repository root instead.

## Local checks

Use Node 24 and a local MongoDB on port 27017. Run `npm ci` and `npm test` here. Tests use a disposable database and mock Mailtrap. For a standalone server copy .env.example to .env, set local values and use `npm start`. Use NODE_ENV=development and APP_ORIGIN=http://localhost:3000 for local HTTP. The standalone listener binds all interfaces. For loopback-only development use the parent project's dev script.

If writes return 403, check APP_ORIGIN against the browser origin. If recovery returns 503, check Mailtrap configuration. Rate limits are per process. Configure per-client throttling on the frontend proxy before scaling. The free instance has limited memory and concurrent password operations are memory intensive.
