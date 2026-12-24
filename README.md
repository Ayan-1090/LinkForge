# LinkForge

LinkForge turns long HTTP and HTTPS URLs into short links. Paste a destination into the React app, create a link, then copy it and open it in another tab. Express records each redirect.

**Links and click counts live in memory.** Restarting the API clears them. Localhost links only work on the computer running the server.

## Local development

Use Node.js 22.12+ and npm. Run these commands from the repository root.

~~~sh
npm install
npm run dev
~~~

Open the URL Vite prints (usually http://localhost:5173). Vite forwards requests under `/api` and `/s` to Express on port 3000. The frontend lives in `web/src/` and the API in `server/src/`.

To serve both from Express, stop the development servers and run the following.

~~~sh
npm run build
npm start
~~~

Open http://localhost:3000. Rebuild after editing the frontend to refresh `web/dist/`. Set `PORT` to change the Express port and `BASE_URL` to set the origin for generated links, such as `https://go.example.org`. That origin must route `/s/` requests to this server.

## API

| Request | Result |
| --- | --- |
| `POST /api/links` | Send JSON `{"url":"https://example.org/article"}` with Content-Type `application/json`. Returns 201. |
| `GET /api/links/:code` | Returns the link and current click count without recording a visit. |
| `GET /s/:code` | Increments the count and redirects with HTTP 302. |

Successful JSON responses wrap `code`, `url`, `shortUrl`, `createdAt` and `clicks` in `data`. Invalid URLs and embedded credentials return 400. Unknown codes return 404. Errors use `{"error":"message"}`.

## Tests

Run `npm test` for isolated Node.js route tests in `server/test/`. The live test in `tests/integration/` is skipped by default. To include it, start the app and run these commands in a second PowerShell terminal.

~~~powershell
$env:RUN_INTEGRATION = '1'
npm test
Remove-Item Env:RUN_INTEGRATION
~~~

The live test creates one link on http://localhost:3000 and checks the redirect without visiting the destination. Set `TEST_ORIGIN` to test a different local origin.
