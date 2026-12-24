# Harbor Market API

Typed Express API for the Harbor Market storefront. See the root README for setup, demo accounts, and the endpoint table. Interactive docs are served at `/api/docs` when the server is running.

## Local commands

```bash
npm run dev -w backend
npm run db:migrate -w backend
npm run db:seed -w backend
npm test -w backend
```

The process listens on port `8887` by default and stores data in `backend/data/store.sqlite`.
