import { describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'

vi.mock('pdfmake/build/pdfmake', () => ({
  default: { addVirtualFileSystem: vi.fn(), createPdf: vi.fn() },
}))
vi.mock('pdfmake/build/vfs_fonts', () => ({ default: {} }))

const pdfMake = ((await import('pdfmake/build/pdfmake')) as any).default
const { PDFPlugin, PDFMakeKey } = await import('../src/plugin')
const { usePDF } = await import('../src/use')

const ERROR = '[vue3-pdfmake] usePDF() needs app.use(PDFPlugin) and must be called inside setup().'

describe('usePDF', () => {
  it('returns the pdfmake instance provided by the plugin', () => {
    let result: unknown
    const Comp = defineComponent({
      setup() {
        result = usePDF()
        return () => h('div')
      },
    })

    mount(Comp, { global: { plugins: [PDFPlugin] } })

    expect(result).toBe(pdfMake)
  })

  it('works in deeply nested components', () => {
    let result: unknown
    const Child = defineComponent({
      setup() {
        result = usePDF()
        return () => h('i')
      },
    })
    const Parent = defineComponent({ render: () => h('div', [h(Child)]) })

    mount(Parent, { global: { plugins: [PDFPlugin] } })

    expect(result).toBe(pdfMake)
  })

  it('returns a custom value provided under PDFMakeKey', () => {
    const custom = { createPdf: vi.fn() }
    let result: unknown
    const Comp = defineComponent({
      setup() {
        result = usePDF()
        return () => h('div')
      },
    })

    mount(Comp, { global: { provide: { [PDFMakeKey as symbol]: custom } } })

    expect(result).toBe(custom)
  })

  it('throws when the plugin is not installed', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const Comp = defineComponent({
      setup() {
        usePDF()
        return () => h('div')
      },
    })

    expect(() => mount(Comp)).toThrow(ERROR)
    warn.mockRestore()
  })

  it('throws when called outside setup()', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    expect(() => usePDF()).toThrow(ERROR)
    warn.mockRestore()
  })
})
