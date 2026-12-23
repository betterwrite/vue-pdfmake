<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { basicSetup, EditorView } from 'codemirror'
import { javascript } from '@codemirror/lang-javascript'

const code = defineModel({ type: String, required: true })
const host = ref(null)
let view

onMounted(() => {
  view = new EditorView({
    doc: code.value,
    parent: host.value,
    extensions: [
      basicSetup,
      javascript(),
      EditorView.contentAttributes.of({ 'aria-label': 'Document definition code' }),
      EditorView.updateListener.of((update) => {
        if (update.docChanged) code.value = update.state.doc.toString()
      }),
    ],
  })
})

// Changes made outside the editor, e.g. the Reset button.
watch(code, (value) => {
  const current = view.state.doc.toString()
  if (value !== current) {
    view.dispatch({ changes: { from: 0, to: current.length, insert: value } })
  }
})

onBeforeUnmount(() => view?.destroy())
</script>

<template>
  <div ref="host" class="editor" />
</template>

<style scoped>
.editor { min-height: 0; overflow: hidden; }
.editor :deep(.cm-editor) { height: 100%; font-size: 14px; }
.editor :deep(.cm-editor.cm-focused) { outline: none; }
.editor :deep(.cm-scroller) { overflow: auto; }
</style>
