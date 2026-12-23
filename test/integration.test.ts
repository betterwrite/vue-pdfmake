import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import Courier from '../src/standard-fonts/Courier'
import Helvetica from '../src/standard-fonts/Helvetica'
import SymbolFont from '../src/standard-fonts/Symbol'
import Times from '../src/standard-fonts/Times'
import ZapfDingbats from '../src/standard-fonts/ZapfDingbats'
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

  // pdfmake's setters assign to `this`, which throws on a module namespace.
  it('applies every option and generates a PDF with them', async () => {
    const progressCallback = vi.fn()
    const hLineWidth = vi.fn(() => 0.5)
    const urlAccessPolicy = () => false
    const pdf = mountWithPDF({
      autoInstallVFS: true,
      fonts: { Custom: { normal: 'Roboto-Regular.ttf' } },
      tableLayouts: { thin: { hLineWidth } },
      progressCallback,
      urlAccessPolicy,
      urlResourceCaching: true,
      urlResourceConcurrency: 2,
      urlProtocols: { blob: true },
    })

    expect(Object.keys(pdf.fonts)).toEqual(expect.arrayContaining(['Roboto', 'Custom']))
    expect(pdf).toMatchObject({
      urlAccessPolicy,
      urlResourceCaching: true,
      urlResourceConcurrency: 2,
    })

    const buffer = await pdf
      .createPdf({
        content: [{ layout: 'thin', table: { body: [['cell']] } }],
        defaultStyle: { font: 'Custom' },
      })
      .getBuffer()

    expect(new TextDecoder().decode(buffer.slice(0, 5))).toBe('%PDF-')
    expect(hLineWidth).toHaveBeenCalled()
    expect(progressCallback).toHaveBeenCalled()
  })

  it.each([
    ['Courier', Courier],
    ['Helvetica', Helvetica],
    ['Symbol', SymbolFont],
    ['Times', Times],
    ['ZapfDingbats', ZapfDingbats],
  ])('ships the %s font container', (name, container) => {
    expect(Object.keys(container.fonts)).toEqual([name])
  })

  it('supports the standard fonts through fontContainers', async () => {
    const definition = () => ({ content: ['Hello'], defaultStyle: { font: 'Helvetica' } })

    const without = mountWithPDF({ autoInstallVFS: true })
    await expect(without.createPdf(definition()).getBuffer()).rejects.toThrow(/Font 'Helvetica'/)

    const pdf = mountWithPDF({ autoInstallVFS: true, fontContainers: [Helvetica] })
    const buffer = await pdf.createPdf(definition()).getBuffer()

    expect(new TextDecoder().decode(buffer.slice(0, 5))).toBe('%PDF-')
  })

  it('generates a valid PDF buffer when autoInstallVFS is enabled', async () => {
    const pdf = mountWithPDF({ autoInstallVFS: true })

    const buffer = await pdf.createPdf({ content: ['Hello World from vitest!'] }).getBuffer()
    const header = new TextDecoder().decode(buffer.slice(0, 5))

    expect(buffer.length).toBeGreaterThan(0)
    expect(header).toBe('%PDF-')
  })
})
