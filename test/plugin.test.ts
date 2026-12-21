import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, inject } from 'vue'
import { mount } from '@vue/test-utils'

const fakeVfs = { 'Roboto-Regular.ttf': 'AAAA' }

vi.mock('pdfmake/build/pdfmake', () => ({
  addVirtualFileSystem: vi.fn(),
  createPdf: vi.fn(),
}))

vi.mock('pdfmake/build/vfs_fonts', () => ({
  default: fakeVfs,
}))

const pdfMake = await import('pdfmake/build/pdfmake')
const { PDFPlugin, PDFMakeKey } = await import('../src/plugin')

const addVFS = vi.mocked((pdfMake as any).addVirtualFileSystem)

describe('PDFMakeKey', () => {
  it('is a symbol with a descriptive name', () => {
    expect(typeof PDFMakeKey).toBe('symbol')
    expect(PDFMakeKey.description).toBe('vue3-pdfmake')
  })
})

describe('PDFPlugin', () => {
  beforeEach(() => {
    addVFS.mockClear()
  })

  it('exposes an install function', () => {
    expect(typeof PDFPlugin.install).toBe('function')
  })

  it('provides pdfmake under PDFMakeKey', () => {
    const app = createApp({ render: () => null })
    app.use(PDFPlugin)

    expect(app._context.provides[PDFMakeKey as symbol]).toBe(pdfMake)
  })

  it('registers $pdf as a global property', () => {
    const app = createApp({ render: () => null })
    app.use(PDFPlugin)

    expect(app.config.globalProperties.$pdf).toBe(pdfMake)
  })

  it('makes pdfmake injectable from components', () => {
    let injected: unknown
    const Comp = defineComponent({
      setup() {
        injected = inject(PDFMakeKey)
        return () => h('div')
      },
    })

    mount(Comp, { global: { plugins: [PDFPlugin] } })

    expect(injected).toBe(pdfMake)
  })

  it('makes $pdf available in templates/render context', () => {
    const Comp = defineComponent({
      render() {
        return h('span', typeof this.$pdf.createPdf)
      },
    })

    const wrapper = mount(Comp, { global: { plugins: [PDFPlugin] } })

    expect(wrapper.text()).toBe('function')
  })

  it('does not install the VFS when no options are given', () => {
    createApp({ render: () => null }).use(PDFPlugin)

    expect(addVFS).not.toHaveBeenCalled()
  })

  it('does not install the VFS when autoInstallVFS is false', () => {
    createApp({ render: () => null }).use(PDFPlugin, { autoInstallVFS: false })

    expect(addVFS).not.toHaveBeenCalled()
  })

  it('installs the VFS (default export) when autoInstallVFS is true', () => {
    createApp({ render: () => null }).use(PDFPlugin, { autoInstallVFS: true })

    expect(addVFS).toHaveBeenCalledTimes(1)
    expect(addVFS).toHaveBeenCalledWith(fakeVfs)
  })
})

describe('PDFPlugin with a vfs_fonts module without default export', () => {
  it('falls back to the module namespace', async () => {
    vi.resetModules()
    vi.doMock('pdfmake/build/vfs_fonts', () => ({
      default: undefined,
      'Roboto-Regular.ttf': 'BBBB',
    }))

    const pdf = await import('pdfmake/build/pdfmake')
    const { PDFPlugin: FreshPlugin } = await import('../src/plugin')
    const fresh = vi.mocked((pdf as any).addVirtualFileSystem)
    fresh.mockClear()

    createApp({ render: () => null }).use(FreshPlugin, { autoInstallVFS: true })

    expect(fresh).toHaveBeenCalledTimes(1)
    expect(fresh.mock.calls[0][0]).toMatchObject({ 'Roboto-Regular.ttf': 'BBBB' })

    vi.doUnmock('pdfmake/build/vfs_fonts')
  })
})
