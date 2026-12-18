# vue3-pdfmake demo

A small Vite app that uses the locally built library.

From the repository root:

```bash
pnpm install
pnpm dev
```

`pnpm dev` builds `dist/` and starts Vite with `demo/` as the root. The demo imports `vue3-pdfmake` through an alias to `dist/index.js` (see `vite.config.ts`).
