# Cloudflare Pages Deployment Guide — Background Remover Pro

## 1. Prerequisites
- A Cloudflare account
- Your Git repository (GitHub or GitLab) connected to Cloudflare Pages
- Optional: A [Remove.bg API key](https://www.remove.bg/api) for **Cloud AI** mode (Browser AI works with zero API keys!)

## 2. Create the Cloudflare Pages Project
1. Sign in to the Cloudflare Dashboard → **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**.
2. Select your repository and configure build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
3. Click **Save and Deploy**.

Cloudflare Pages automatically detects and deploys the serverless backend functions inside `/functions/api/`:
- `POST /api/remove-bg` — Secure proxy forwarding uploads to Remove.bg without exposing secrets to the browser.
- `GET /api/config/status` — Safe capability check returning `{ cloudAiConfigured }`.

## 3. Configure Environment Variables
Open **Pages Project → Settings → Environment variables** and add:

| Variable | Type | Purpose |
| :--- | :--- | :--- |
| `REMOVE_BG_API_KEY` | **Encrypted Secret** | Required only for Cloud AI (Remove.bg API). Never prefix with `VITE_`. |
| `VITE_ADSENSE_ENABLED` | Plain text | Keep `false` until Google AdSense approves your site. |
| `VITE_ADSENSE_CLIENT_ID` | Plain text | Your `ca-pub-...` publisher ID after approval. |
| `VITE_ADSENSE_HEADER_SLOT` | Plain text | Responsive header ad unit slot ID. |
| `VITE_ADSENSE_FOOTER_SLOT` | Plain text | Responsive footer ad unit slot ID. |

Redeploy after updating environment variables so Vite embeds public `VITE_*` values and Pages Functions pick up secrets.

## 4. Update SEO Domain
Replace `https://your-domain.com/` in `public/sitemap.xml` with your live custom domain.
