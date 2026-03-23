Deploy this project to Vercel and report the deployment URL.

This is a full-stack app: React/Vite frontend + Express/SQLite backend. Follow these steps carefully:

## Step 1: Check prerequisites

Run `vercel --version` to check if Vercel CLI is installed.
- If NOT installed, run: `npm install -g vercel`

Run `vercel whoami` to check if logged in.
- If NOT logged in, tell the user: "請在終端機執行 `vercel login` 登入後再重新執行此指令"，然後停止。

## Step 2: Ensure vercel.json exists

Check if `vercel.json` exists in the project root. If it does NOT exist, create it with this content:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "build"
      }
    }
  ],
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

Also check if `package.json` has a `"build"` script that outputs to `build/`. The current build script uses `vite build` — confirm `vite.config.ts` or `vite.config.js` sets `build.outDir` to `"build"` (Vercel default is `build`). If the outDir is something else (like `dist`), update vercel.json's `distDir` accordingly.

**Important note about the backend:** The Express/SQLite backend (`server/`) cannot run on Vercel's serverless platform as-is because:
1. SQLite requires a persistent filesystem (not available on Vercel)
2. The Express server needs to be refactored into Vercel serverless functions

For this deployment, we are deploying the **frontend only** as a static site. API calls to `/api/*` will fail in production. Inform the user of this limitation after deployment.

## Step 3: Build the project

Run: `npm run build`

If build fails, show the error and stop.

## Step 4: Deploy to Vercel

Run: `vercel --prod --yes`

Wait for the deployment to complete. Capture the output.

## Step 5: Get the deployment URL

Extract the production URL from the vercel command output (it usually looks like `https://your-project-name.vercel.app`).

You can also run `vercel ls` or `vercel inspect` to confirm the latest production URL.

## Step 6: Report results

Tell the user:
- The production URL
- That the frontend is deployed and accessible
- That the backend (API) is NOT deployed — game features requiring login/score saving won't work
- Suggest next steps if they want full-stack deployment (e.g., migrate backend to Vercel serverless functions with a hosted database like PlanetScale or Supabase)
