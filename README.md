# Vue PDFMake

A small Vue 3 plugin that makes [pdfmake](https://pdfmake.github.io/docs/0.3/) available in your app, through a `usePDF()` composable or `this.$pdf`.

[![npm](https://img.shields.io/npm/v/vue3-pdfmake?label=&style=for-the-badge)](https://www.npmjs.com/package/vue3-pdfmake)

> Uses pdfmake **0.3** (bundled). Requires Vue **3.3+** and Node **20.19+** for builds. Version 3 dropped Vue 2 support; use `vue3-pdfmake@2` if you still need it.

## Install

```bash
pnpm add vue3-pdfmake
# or
npm install vue3-pdfmake
# or
yarn add vue3-pdfmake
```

## Setup

Register the plugin in `main.js` / `main.ts`. Pass `autoInstallVFS: true` to load pdfmake's default Roboto fonts, otherwise `createPdf` will fail because no font is available.

```js
import { createApp } from 'vue'
import { PDFPlugin } from 'vue3-pdfmake'
import App from './App.vue'

createApp(App)
  .use(PDFPlugin, { autoInstallVFS: true })
  .mount('#app')
```

### Plugin options

All options are optional and are applied once, on install.

| Option                   | Type                                          | Default     | Description                                                                              |
| ------------------------ | --------------------------------------------- | ----------- | ---------------------------------------------------------------------------------------- |
| `autoInstallVFS`         | `boolean`                                     | `false`     | Registers pdfmake's bundled Roboto fonts (only Roboto).                                  |
| `vfs`                    | `TVirtualFileSystem`                          | -           | Files for the virtual file system, e.g. Base64-encoded fonts.                            |
| `fontContainers`         | `FontContainer[]`                             | -           | Font containers (files + definitions).                                                   |
| `fonts`                  | `TFontDictionary`                             | -           | Font definitions, merged with the registered ones.                                       |
| `tableLayouts`           | `Record<string, CustomTableLayout>`           | -           | Custom table layouts, usable by name in a table's `layout`.                              |
| `progressCallback`       | `(progress: number) => void`                  | -           | Called with the generation progress, from 0 to 1.                                        |
| `urlAccessPolicy`        | `(url: string) => boolean`                    | allows all  | Returns whether an external URL may be downloaded.                                       |
| `urlResourceCaching`     | `boolean`                                     | `false`     | Shares downloaded URL resources across documents.                                        |
| `urlResourceConcurrency` | `number`                                      | `5`         | Maximum concurrent URL downloads per document.                                           |
| `urlProtocols`           | `Record<string, UrlProtocolHandler \| true>` | -           | Extra URL protocols by scheme. Use `true` for pdfmake's built-in fetch handler.          |

```js
app.use(PDFPlugin, {
  autoInstallVFS: true,
  tableLayouts: {
    thin: { hLineWidth: () => 0.5, vLineWidth: () => 0 },
  },
  urlAccessPolicy: (url) => url.startsWith('https://example.com/'),
})
```

pdfmake is a single shared instance, so these settings apply to every Vue app on the page.

## Usage

### Composition API

Call `usePDF()` inside `setup` (or `<script setup>`). It returns the pdfmake instance.

```vue
<script setup>
import { usePDF } from 'vue3-pdfmake'

const pdfmake = usePDF()

const download = () => {
  pdfmake.createPdf({
    content: ['Hello World from pdfmake!'],
  }).download('hello.pdf')
}
</script>

<template>
  <button @click="download">Download PDF</button>
</template>
```

### Options API

The same instance is available as `this.$pdf`.

```vue
<script>
export default {
  methods: {
    download() {
      this.$pdf.createPdf({ content: ['Hello!'] }).download()
    },
  },
}
</script>
```

### TypeScript

`usePDF()` and `this.$pdf` are fully typed through `@types/pdfmake`, which is installed with the package. The `PDFMake` type and the `PDFMakeKey` injection key are exported too:

```ts
import { inject } from 'vue'
import { PDFMakeKey, type PDFMake } from 'vue3-pdfmake'

const pdfmake: PDFMake | undefined = inject(PDFMakeKey)
```

`usePDF()` throws a clear error if it is called outside `setup` or before `app.use(PDFPlugin)`.

## Examples

### Open or print instead of downloading

```js
const doc = pdfmake.createPdf(docDefinition)

doc.open()      // open in a new tab
doc.print()     // open the print dialog
doc.download('report.pdf')
```

### Styles, tables and lists

```js
pdfmake.createPdf({
  content: [
    { text: 'Monthly report', style: 'header' },
    'Generated with vue3-pdfmake.',
    {
      table: {
        headerRows: 1,
        widths: ['*', 'auto'],
        body: [
          [{ text: 'Item', bold: true }, { text: 'Qty', bold: true }],
          ['Apples', '3'],
          ['Pears', '5'],
        ],
      },
    },
    { ul: ['First', 'Second', 'Third'] },
  ],
  styles: {
    header: { fontSize: 18, bold: true, margin: [0, 0, 0, 10] },
  },
}).download('report.pdf')
```

### Get the PDF as a Blob or data URL (e.g. for a preview iframe)

In pdfmake 0.3 these methods return Promises.

```js
const doc = pdfmake.createPdf(docDefinition)

const blob = await doc.getBlob()
const url = await doc.getDataUrl()
```

### Custom fonts

Skip `autoInstallVFS` and register your own fonts with the `fonts` option:

```js
app.use(PDFPlugin, {
  fonts: {
    Inter: {
      normal: 'https://example.com/fonts/Inter-Regular.ttf',
      bold: 'https://example.com/fonts/Inter-Bold.ttf',
    },
  },
})
```

Then use them in a component (`pdfmake.addFonts()` also works at any time):

```js
const pdfmake = usePDF()

pdfmake.createPdf({
  content: ['Custom font!'],
  defaultStyle: { font: 'Inter' },
}).open()
```

### Standard PDF fonts (Helvetica, Times, Courier...)

`autoInstallVFS` only registers Roboto. The standard PDF fonts are separate files, so import only the ones you need:

```js
import Helvetica from 'vue3-pdfmake/dist/standard-fonts/Helvetica'

app.use(PDFPlugin, {
  autoInstallVFS: true,
  fontContainers: [Helvetica],
})
```

Then use it with `defaultStyle: { font: 'Helvetica' }`. Also available: `Courier`, `Symbol`, `Times` and `ZapfDingbats`.

## Documentation

For everything you can put in a document definition, see the [pdfmake documentation](https://pdfmake.github.io/docs/0.3/).

## Development

```bash
pnpm install
pnpm dev     # builds the library and starts the demo app
pnpm build   # builds dist/ with tsdown
```

The demo lives in `demo/` and imports the built `dist/` through a Vite alias.

## License

[MIT](./LICENSE)
