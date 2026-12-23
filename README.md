# AGM Forwarding — Warehouse Orders Dashboard

Executive warehouse orders dashboard for **Giannis Thalassinos — Anthony Giavridis Maritime Inc.**

Live site: [https://gthalas.github.io/agm-warehouse-dashboard/](https://gthalas.github.io/agm-warehouse-dashboard/)

## Data

Orders load from:

```text
public/data/warehouse-orders.json
```

Verified fleet positions load from:

```text
public/data/vessels.json
```

The app fetches both at runtime with:

```ts
`${import.meta.env.BASE_URL}data/warehouse-orders.json`
`${import.meta.env.BASE_URL}data/vessels.json`
```

Daily automated updates only need to replace those JSON files. Do not hard-code order rows or vessel coordinates in the UI. If `vessels.json` is missing or invalid, the globe uses the bundled verified fallback positions.

## Local development

```bash
npm ci
npm run dev
```

## Production build

```bash
npm ci
npm run build
npm run preview
```

Vite is configured with `base: '/agm-warehouse-dashboard/'` so assets, `data/warehouse-orders.json`, and `data/vessels.json` resolve on GitHub Pages. The fleet globe uses bundled `world-atlas` country geometry and needs no map API keys.

## GitHub Pages

Pushes to `main` (and manual `workflow_dispatch`) run `.github/workflows/deploy.yml`:

1. `npm ci && npm run build`
2. Upload `./dist` with `actions/upload-pages-artifact@v3`
3. Deploy with `actions/deploy-pages@v4`

Repository Pages settings should use **GitHub Actions** as the source.
