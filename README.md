# Kvitt

An app for keeping track of receipts, return deadlines and warranties. Module 4 group project.

The app UI is in Icelandic. Code, comments, commits and docs are in English.

**Tech:** React + TypeScript (Vite), React Router, Supabase, Cloudinary and our own MCP server (`/mcp-server`).

## AI report

**[Read the AI report → module-4-group-project.vercel.app/report/](https://module-4-group-project.vercel.app/report/)**

How we built Kvitt and how we used AI: try it, the problem, our decision log, what the AI got wrong, interactive code explanations and how we used AI. The source is [`report/index.html`](report/index.html); the Vite build copies it into the deployed site (see `copyAiReport` in `vite.config.ts`).

## Getting started

```bash
npm install
cp .env.example .env   # fill in the values later (phase 4)
npm run dev
```

Open the URL that appears (usually http://localhost:5173).

The app is responsive:

- **Mobile** (< 640px): single column with a bottom navigation bar, matching the Figma design
- **Tablet** (≥ 640px): wider grids, buttons side by side
- **Desktop** (≥ 900px): sidebar navigation and multi-column layouts

Use DevTools → Toggle device toolbar to test the different sizes.

## Cloudinary setup (receipt images)

Receipt images are stored in Cloudinary (free plan, no credit card). Each team member can use the shared values in `.env`; only one person needs to create the account.

1. Sign up at [cloudinary.com](https://cloudinary.com) and copy the **Cloud name** from the Dashboard.
2. Go to **Settings → Upload → Upload presets → Add upload preset**:
   - Signing mode: **Unsigned**
   - Folder: `kvitt`
   - Allowed formats: `jpg, png, webp, heic, pdf`
   - Max file size: `10000000` (10 MB)
   - Use filename / unique filename: off / on
3. Save and copy the preset name.
4. Put both values in `.env`:
   ```
   VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
   VITE_CLOUDINARY_UPLOAD_PRESET=your-preset-name
   ```
5. For PDF thumbnails: **Settings → Security → Allow delivery of PDF and ZIP files**.

Neither value is a secret (the API secret is never used in the app). Images are public to anyone who has the URL, so use test receipts.

## Deployment (Vercel)

The app is hosted on Vercel and deploys automatically on every push to `main`.

- Framework preset: **Vite**, build command `npm run build`, output directory `dist`
- Environment variables (Project Settings → Environment Variables): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`
- `vercel.json` sends every route to `index.html`, so React Router routes like `/receipts` work on refresh
- In Supabase (Authentication → URL Configuration), the **Site URL** is the Vercel URL, so email confirmation links open the hosted app

## Scripts

| Command          | What it does                        |
| ---------------- | ----------------------------------- |
| `npm run dev`    | Start the dev server                |
| `npm run build`  | Type-check and build for production |
| `npm run lint`   | Run ESLint                          |
| `npm run format` | Format code with Prettier           |

## Project structure

```
src/
  components/   Reusable components (from "Kvitt · Viðmótseiningar" in Figma)
  pages/        One file per screen (from the "Hi fi" page in Figma)
  data/         Mock data until Supabase is connected
  lib/          Helpers (e.g. formatting ISK amounts and dates)
  styles/       Design tokens and global CSS
  types/        Data model (shared with the MCP server)
mcp-server/     Read-only kvitt-mcp server, tests and setup instructions
```

## Screens and routes

| Screen (Figma name)          | Component          | Route                 |
| ---------------------------- | ------------------ | --------------------- |
| Heim                         | `Home`             | `/`                   |
| Skanna kvittun               | `ScanReceipt`      | `/scan`               |
| Yfirfara og vista            | `ReviewReceipt`    | `/scan/review`        |
| Skoða safn / Mínar kvittanir | `Receipts`         | `/receipts`           |
| Skoða kvittun                | `ReceiptDetail`    | `/receipts/:id`       |
| Kvittun · Pappírsforskoðun   | `ReceiptPaperView` | `/receipts/:id/paper` |
| Skoða flokk                  | `CategoryDetail`   | `/categories/:id`     |
| Áminningar                   | `Reminders`        | `/reminders`          |
| Mínar upplýsingar            | `Profile`          | `/profile`            |

## Team workflow

- Everyone works on their own branch: `git checkout -b feature/name`
- Merge into `main` through pull requests
- Commit messages in English
- `.env` is **never** committed

## MCP server

Our local `kvitt-mcp` server exposes three read-only tools for receipts and saved reminders. Run `npm run mcp:build` and `npm run mcp:demo` to start with synthetic data, or follow [the MCP setup guide](mcp-server/README.md) to connect your Supabase session and an MCP client. Run `npm run mcp:test` to verify it. Requires Node.js 22.9+.
