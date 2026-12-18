<script setup>
import { ref } from 'vue'
import { usePDF } from 'vue3-pdfmake'

const pdfmake = usePDF()
const previewUrl = ref('')

const docDefinition = () => ({
  content: [
    { text: 'vue3-pdfmake demo', style: 'header' },
    'Hello World from pdfmake!',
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
      margin: [0, 10, 0, 10],
    },
    { ul: ['First', 'Second', 'Third'] },
  ],
  styles: {
    header: { fontSize: 18, bold: true, margin: [0, 0, 0, 10] },
  },
})

const download = () => pdfmake.createPdf(docDefinition()).download('demo.pdf')
const open = () => pdfmake.createPdf(docDefinition()).open()
const print = () => pdfmake.createPdf(docDefinition()).print()
const preview = async () => {
  const blob = await pdfmake.createPdf(docDefinition()).getBlob()
  if (previewUrl.value) URL.revokeObjectURL(previewUrl.value)
  previewUrl.value = URL.createObjectURL(blob)
}
</script>

<template>
  <h1>vue3-pdfmake</h1>
  <div class="actions">
    <button @click="download">Download</button>
    <button @click="open">Open in new tab</button>
    <button @click="print">Print</button>
    <button @click="preview">Preview below</button>
  </div>
  <iframe v-if="previewUrl" :src="previewUrl" title="PDF preview" />
</template>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
  margin-top: 60px;
}
.actions { display: flex; gap: 8px; justify-content: center; }
iframe { width: 80%; height: 600px; margin-top: 24px; border: 1px solid #ddd; }
</style>
