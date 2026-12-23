import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/index.ts', 'src/standard-fonts/*.ts'],
  format: ['esm', 'cjs'],
  platform: 'neutral',
  target: 'es2020',
  clean: true,
  dts: true,
  deps: {
    // Ship pdfmake inside the bundle.
    alwaysBundle: [/^pdfmake\//],
    // Off: the check also runs on the types-only pass, where pdfmake is external,
    // and reports it as unused.
    onlyBundle: false,
    // Types stay external: they come from the @types/pdfmake dependency.
    dts: { neverBundle: [/^pdfmake\//] },
  },
})
