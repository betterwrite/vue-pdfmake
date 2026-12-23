<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { usePDF } from 'vue3-pdfmake'
import CodeEditor from './components/CodeEditor.vue'
import example from './example.js'

const RENDER_DELAY = 500
// Hides the browser viewer's own panels and fits the page to the pane width.
const VIEWER_PARAMS = '#toolbar=0&navpanes=0&view=FitH'

const pdfmake = usePDF()
const code = ref(example)
const previewUrl = ref('')
const error = ref('')

// Runs the editor's code in the page. Fine here: only the visitor's own code runs.
const createDocument = () => {
  new Function(code.value) // syntax check alone, so errors refer only to the user's code
  const docDefinition = new Function(
    `${code.value}\nreturn typeof docDefinition === 'undefined' ? undefined : docDefinition`,
  )()
  if (!docDefinition) throw new Error('Define a `docDefinition` object.')
  return pdfmake.createPdf(docDefinition)
}

let lastRender = 0
const render = async () => {
  const id = ++lastRender
  try {
    const blob = await createDocument().getBlob()
    if (id !== lastRender) return // a newer edit is already rendering
    URL.revokeObjectURL(previewUrl.value)
    previewUrl.value = URL.createObjectURL(blob)
    error.value = ''
  } catch (e) {
    // Keep the last valid preview while the code is broken.
    if (id === lastRender) error.value = String(e?.message ?? e)
  }
}

const run = async (action) => {
  try {
    await action(createDocument())
  } catch (e) {
    error.value = String(e?.message ?? e)
  }
}
const download = () => run((doc) => doc.download('demo.pdf'))
const open = () => run((doc) => doc.open())
const print = () => run((doc) => doc.print())
const reset = () => { code.value = example }

let timer
watch(code, () => {
  clearTimeout(timer)
  timer = setTimeout(render, RENDER_DELAY)
})
render()

onBeforeUnmount(() => {
  clearTimeout(timer)
  lastRender++
  URL.revokeObjectURL(previewUrl.value)
})
</script>

<template>
  <header>
    <h1>vue3-pdfmake</h1>
    <div class="actions">
      <button @click="reset">Reset</button>
      <button @click="download">Download</button>
      <button @click="open">Open in new tab</button>
      <button @click="print">Print</button>
    </div>
  </header>
  <main>
    <section class="code">
      <CodeEditor v-model="code" />
      <p v-if="error" class="error" role="alert">{{ error }}</p>
    </section>
    <iframe :src="previewUrl ? previewUrl + VIEWER_PARAMS : undefined" title="PDF preview" />
  </main>
</template>

<style>
* { box-sizing: border-box; }
body { margin: 0; }
#app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  font-family: Avenir, Helvetica, Arial, sans-serif;
  color: #2c3e50;
}
header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 16px;
  border-bottom: 1px solid #ddd;
}
h1 { margin: 0; font-size: 18px; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; }
main {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  flex: 1;
  min-height: 0;
}
.code {
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  min-height: 0;
  border-right: 1px solid #ddd;
}
.error {
  max-height: 120px;
  margin: 0;
  padding: 10px 16px;
  overflow: auto;
  background: #fdecea;
  color: #a4161a;
  font: 13px/1.4 monospace;
  white-space: pre-wrap;
}
iframe { width: 100%; height: 100%; border: 0; }

@media (max-width: 720px) {
  main { grid-template-columns: none; grid-template-rows: minmax(0, 1fr) minmax(0, 1fr); }
  .code { border-right: 0; border-bottom: 1px solid #ddd; }
}
</style>
