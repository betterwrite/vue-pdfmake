# vue3-pdfmake demo

A small Vite playground that uses the locally built library: edit the `docDefinition` code on the left and the PDF preview on the right updates as you type.

From the repository root:

```bash
pnpm install
pnpm dev
```

`pnpm dev` builds `dist/` and starts Vite with `demo/` as the root. The demo imports `vue3-pdfmake` through an alias to `dist/index.js` (see `vite.config.ts`).
