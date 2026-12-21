# majstori_rs_ba

## Development

You need Node.js (and npm).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Build

```sh
npm run build
```

## Deploy (Netlify)

1. Push this repository to GitHub/GitLab/Bitbucket.
2. In Netlify: **Add new site → Import an existing project**, pick the repo.
3. Build command and publish directory are already set in `netlify.toml`
   (`npm run build` / `dist`), so Netlify will pick them up automatically.
4. Add the required environment variables in
   **Site configuration → Environment variables** (see `.env` for the
   names this project needs — do not commit real values to the repo).
5. Deploy.

This project is a server-rendered app (TanStack Start), not a static
site — it needs Netlify to run the build (step above) so the server
functions deploy correctly. A plain drag-and-drop of a pre-built
folder will only serve static files and will not run the
server/API routes.
