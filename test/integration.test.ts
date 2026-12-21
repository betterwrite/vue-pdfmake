import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { PDFPlugin, usePDF, type PDFMake } from '../src/index'

const mountWithPDF = (options = {}) => {
  let pdf!: PDFMake
  const Comp = defineComponent({
    setup() {
      pdf = usePDF()
      return () => h('div')
    },
  })
  mount(Comp, { global: { plugins: [[PDFPlugin, options]] } })
  return pdf
}

describe('integration with the real pdfmake', () => {
  it('exposes the pdfmake API', () => {
    const pdf = mountWithPDF()

    expect(typeof pdf.createPdf).toBe('function')
    expect(typeof pdf.addVirtualFileSystem).toBe('function')
  })

  it('generates a valid PDF buffer when autoInstallVFS is enabled', async () => {
    const pdf = mountWithPDF({ autoInstallVFS: true })

    const buffer = await pdf.createPdf({ content: ['Hello World from vitest!'] }).getBuffer()
    const header = new TextDecoder().decode(buffer.slice(0, 5))

    expect(buffer.length).toBeGreaterThan(0)
    expect(header).toBe('%PDF-')
  })
})
