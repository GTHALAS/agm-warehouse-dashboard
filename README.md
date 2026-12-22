# AGM Forwarding — Warehouse Orders Dashboard

Executive warehouse orders dashboard for **Giannis Thalassinos — Anthony Giavridis Maritime Inc.**

Live site: [https://gthalas.github.io/agm-warehouse-dashboard/](https://gthalas.github.io/agm-warehouse-dashboard/)

## Data

All orders load from a single JSON file:

```text
public/data/warehouse-orders.json
```

The app fetches it at runtime with:

```ts
`${import.meta.env.BASE_URL}data/warehouse-orders.json`
```

Daily automated updates only need to replace that JSON file. Do not hard-code order rows in the UI.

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

Vite is configured with `base: '/agm-warehouse-dashboard/'` so assets and `data/warehouse-orders.json` resolve on GitHub Pages.

## GitHub Pages

Pushes to `main` (and manual `workflow_dispatch`) run `.github/workflows/deploy.yml`:

1. `npm ci && npm run build`
2. Upload `./dist` with `actions/upload-pages-artifact@v3`
3. Deploy with `actions/deploy-pages@v4`

Repository Pages settings should use **GitHub Actions** as the source.
