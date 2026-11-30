# Kvitt MCP server

A local TypeScript MCP server for reading a signed-in user's Kvitt receipts and saved reminders. It uses the official MCP SDK over **stdio** and shares the app's `Receipt` and `Reminder` types from `src/types/index.ts`. It runs separately from the Vite website and is not a public HTTP service.

## Quick demo (no account or secrets required)

Use Node.js 22.9+ and run these commands from the repository root:

```bash
npm ci
npm run mcp:build
npm run mcp:demo
```

The last command waits silently for MCP protocol messages; it is not an interactive command prompt. Use an MCP client or Inspector to call tools:

```bash
npx @modelcontextprotocol/inspector node mcp-server/dist/mcp-server/src/index.js --demo
```

In Inspector, connect with stdio, list tools and call `list_receipts` with `{}`. Demo data is fixed synthetic data and every successful response includes `"mode":"demo"`. Demo reminders use November 2026 dates.

## Tools

| Tool             | Inputs                                                                | Result                                           |
| ---------------- | --------------------------------------------------------------------- | ------------------------------------------------ |
| `list_receipts`  | `limit` (1–100, default 20), `offset` (default 0)                     | A page of receipts, newest purchases first       |
| `get_receipt`    | `id`                                                                  | One receipt, or `null` when missing/inaccessible |
| `list_reminders` | `from`, `until` (inclusive YYYY-MM-DD), optional `limit` and `offset` | Saved return/warranty reminders in that range    |

Results are JSON inside MCP text content, with `mode` and `data` fields. Receipt amounts are in ISK. Empty lists are successful results. Invalid inputs are rejected; upstream failures produce an MCP tool error without exposing upstream error messages. Increase `offset` by `limit` to fetch another page. The server does not create reminders, scan receipts or fetch receipt images.

## Connect live Supabase data

1. Copy `mcp-server/.env.example` to `mcp-server/.env`.
2. Set the project's HTTPS URL and **publishable or legacy anon key**.
3. Sign in to Kvitt and obtain that user's current Supabase session `access_token` (the `data.session.access_token` returned by `supabase.auth.getSession()` in the app). For local development it can also be read from the app's Supabase auth session in browser storage. Treat it as a password; do not paste it into chat, screenshots, source code or commits.
4. Put it in `KVITT_USER_ACCESS_TOKEN`. Do not use the refresh token or a service-role key.
5. Run `npm run mcp:start`, or configure a client as shown below.

The access token expires. Replace it and restart the MCP process when necessary. The server deliberately does not store a password or refresh tokens, and does not refresh sessions. Missing/invalid configuration never silently falls back to demo data.

### Required database permissions

The existing database must have `user_id` on both `receipts` and `reminders`, with Row Level Security enabled and SELECT policies that restrict rows to `auth.uid() = user_id`. The selected field names match `src/types/index.ts` and `src/api.ts` (including camelCase fields). No database migration or policy is applied automatically by this change; verify the deployed schema and policies before using live data. Table definitions are not included in this repository.

The MCP surface contains only three read operations: no SQL, shell, file access, storage administration or write tools. Every read verifies the user token with Supabase Auth and adds an explicit `user_id` filter. Results use explicit column lists and bounded pagination. Requests time out after 15 seconds. Read-only annotations describe behavior; the actual restrictions are enforced by the implementation and Supabase RLS.

A user access token may have other privileges under the app's existing RLS policies. This server exposes no write path, but its token is not a separate database-enforced read-only credential. Do not use a service-role/secret key; the server rejects those project keys. Only run this local server on a trusted machine.

## Claude Desktop / other stdio clients

Build first. Add this entry to your client's `mcpServers` configuration, replacing `/ABSOLUTE/PATH/TO/PROJECT` with your checkout path:

```json
{
  "mcpServers": {
    "kvitt": {
      "command": "node",
      "args": [
        "--env-file=/ABSOLUTE/PATH/TO/PROJECT/mcp-server/.env",
        "/ABSOLUTE/PATH/TO/PROJECT/mcp-server/dist/mcp-server/src/index.js"
      ]
    }
  }
}
```

Use an absolute path to the Node executable if the desktop client cannot find `node`. Restart the client after changing its configuration. For a demo, remove the `--env-file=...` argument and append `--demo` instead. The existing root `.mcp.json` Figma configuration is preserved; merge the `kvitt` entry alongside it if your client uses that file. No secrets belong in `.mcp.json`.

Example prompts:

- “Sýndu mér síðustu kvittanirnar mínar.”
- “Sæktu kvittunina með auðkenninu demo-receipt.” (demo)
- “Hvaða áminningar eru vistaðar frá 2026-11-01 til 2026-12-01?”

## Verification

```bash
npm run mcp:test
npx eslint mcp-server/src
```

Tests cover tool discovery, input validation, empty/missing results, date boundaries, safe errors, authenticated user filtering, expired tokens, rejecting privileged keys, and a real stdio client/server round trip. Supabase HTTP responses are mocked in tests: passing tests do not establish that a deployed database's schema or RLS policies are correct. The GitHub Actions MCP workflow runs tests and MCP lint on pull requests and pushes to main, without secrets.

Official reference: https://modelcontextprotocol.io/docs/develop/build-server
