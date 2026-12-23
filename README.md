# Himnario Rayos de Esperanza

Digital hymnbook for Iglesia de Dios en México. A Progressive Web App (PWA) to search, read, and save hymns from **Himnario Rayos de Esperanza** on the web or on your phone, with offline support during worship.

A community project to support local churches with a modern tool: fast search, comfortable reading, favorites, and reading preferences stored on the device.

## Features

- **406 hymns** across two collections: Himnos Normales and Himnos Especiales
- **Open by number** with a keypad, as you would turn to a page in the printed book
- **Index** by number and by title (A–Z), and **instant search** by title, number or lyrics
- **Reader** with previous/next, swipe, jump to number, text size, night theme, chorus "as sung" and screen kept awake
- **Mi culto:** an ordered service list, plus favorites
- **Projection export:** OpenSong, OpenLyrics or plain text, for one hymn, a service list or the whole hymnal (`/exportar`)
- **Offline** after the first visit, installable as a PWA

## Stack

- [Next.js](https://nextjs.org/) 16 (App Router, Turbopack)
- [React](https://react.dev/) 19
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/) 4
- [Jest](https://jestjs.io/) + [Playwright](https://playwright.dev/) for testing

## Prerequisites

- Node.js 22.13+
- [pnpm](https://pnpm.io/) 11+

## Quick start

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server (Turbopack) |
| `pnpm build` | Generate hymn JSON and build for production |
| `pnpm start` | Serve production build |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run TypeScript (`tsc --noEmit`) |
| `pnpm test` | Run unit tests (Jest) |
| `pnpm test:e2e` | Run end-to-end tests (Playwright) |
| `pnpm generate:hymns` | Regenerate hymn JSON from XML source |

## Hymn content

Hymns are generated from XML files in `docs/himnario/` (local only, not in git). The repository ships with committed JSON for CI and deployment.

To update hymns after editing the XML:

```bash
pnpm generate:hymns
```

This updates `src/lib/hymns/generated-hymns.json` and `public/hymns.json`. Commit both files before deploying.

## PWA and offline use

On the first visit the service worker stores every page, the hymn data and the build files. The home screen shows
"Listo para usar sin internet" once it is done.

The worker lives in `src/service-worker/sw.js` and is served at `/sw.js` with a version set per deploy, so there is
nothing to bump by hand. A new version waits until the reader taps "Actualizar". It is disabled under `pnpm dev`;
test it with `pnpm build && pnpm start`.

## Project structure

```
src/
  app/              Routes (library, search, favorites, hymns, settings, about, legal)
  features/         Domain UI (home, reader, search, index, service list, export, settings)
  components/       Layout, PWA, navigation
  lib/              Hymns, metadata, app-info
  services/         localStorage, hymn data, downloads, offline status
  hooks/            Shared React hooks
  service-worker/   Offline worker
public/
  icons/            App icons
  hymns.json        Hymn data for offline precache
scripts/
  generate-hymns.mjs
```

## Quality and CI

Every push or pull request to `main` runs on GitHub Actions:

1. `pnpm lint`
2. `pnpm typecheck`
3. `pnpm test`
4. `pnpm test:e2e`
5. `pnpm build`

To run everything locally before pushing:

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e && pnpm build
```

## Deployment

Deployed on [Vercel](https://vercel.com). Pushes to `main` trigger CI and automatic deployment.

| Setting | Value |
|---------|-------|
| Build command | `pnpm build` |
| Install command | `pnpm install` |
| Node.js | 22.x |

### Environment variables

Optional (see `.env.example`):

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SITE_URL` | Canonical production URL (Open Graph, sitemap). Vercel sets `VERCEL_URL` automatically. |

### Health check

After deploy:

```http
GET /api/health
```

Response: `{ "ok": true, "version": "0.1.0" }`

## Credits

Built by [Daniel Campos (giusniyyel)](https://www.giusniyyel.dev/) for the church community.

Hymn lyrics belong to Himnario Rayos de Esperanza and their respective rights holders. This tool is a digital aid for personal and congregational worship; it is not presented as an official product of Iglesia de Dios en México unless formally endorsed by its leadership.

## License

Private project.
