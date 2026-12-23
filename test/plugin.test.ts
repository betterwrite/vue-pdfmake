import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, inject } from 'vue'
import { mount } from '@vue/test-utils'
import type { PluginOptions } from '../src/plugin'

const fakeVfs = { 'Roboto-Regular.ttf': 'AAAA' }

vi.mock('pdfmake/build/pdfmake', () => ({
  default: {
    addFontContainer: vi.fn(),
    addFonts: vi.fn(),
    addTableLayouts: vi.fn(),
    addVirtualFileSystem: vi.fn(),
    createPdf: vi.fn(),
    registerUrlProtocol: vi.fn(),
    setProgressCallback: vi.fn(),
    setUrlAccessPolicy: vi.fn(),
    setUrlResourceCaching: vi.fn(),
    setUrlResourceConcurrency: vi.fn(),
  },
}))

vi.mock('pdfmake/build/vfs_fonts', () => ({
  default: fakeVfs,
}))

const pdfMake = ((await import('pdfmake/build/pdfmake')) as any).default
const { PDFPlugin, PDFMakeKey } = await import('../src/plugin')

const addVFS = vi.mocked(pdfMake.addVirtualFileSystem)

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

describe('PDFPlugin options', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const install = (options?: PluginOptions) =>
    createApp({ render: () => null }).use(PDFPlugin, options)

  const fonts = { Inter: { normal: 'Inter-Regular.ttf' } }
  const vfs = { 'Inter-Regular.ttf': 'CCCC' }
  const tableLayouts = { thin: { hLineWidth: () => 0.5 } }
  const callback = () => {}
  const policy = () => true

  it.each<[keyof PluginOptions, PluginOptions, string, unknown[]]>([
    ['vfs', { vfs }, 'addVirtualFileSystem', [vfs]],
    ['fonts', { fonts }, 'addFonts', [fonts]],
    ['tableLayouts', { tableLayouts }, 'addTableLayouts', [tableLayouts]],
    ['progressCallback', { progressCallback: callback }, 'setProgressCallback', [callback]],
    ['urlAccessPolicy', { urlAccessPolicy: policy }, 'setUrlAccessPolicy', [policy]],
    ['urlResourceCaching', { urlResourceCaching: false }, 'setUrlResourceCaching', [false]],
    ['urlResourceConcurrency', { urlResourceConcurrency: 2 }, 'setUrlResourceConcurrency', [2]],
  ])('forwards %s to pdfmake', (_, options, method, args) => {
    install(options)

    expect(pdfMake[method]).toHaveBeenCalledTimes(1)
    expect(pdfMake[method]).toHaveBeenCalledWith(...args)
  })

  it('registers every font container', () => {
    const a = { vfs, fonts }
    const b = { vfs: {}, fonts: {} }
    install({ fontContainers: [a, b] })

    expect(pdfMake.addFontContainer.mock.calls).toEqual([[a], [b]])
  })

  it('registers URL protocols, using the built-in handler for true', () => {
    const handler = async (url: string) => ({ buffer: new ArrayBuffer(0), url })
    install({ urlProtocols: { asset: handler, blob: true } })

    expect(pdfMake.registerUrlProtocol.mock.calls).toEqual([
      ['asset', handler],
      ['blob', undefined],
    ])
  })

  it('leaves the pdfmake configuration untouched without options', () => {
    install()

    for (const method of Object.values(pdfMake)) {
      expect(method).not.toHaveBeenCalled()
    }
  })
})

describe('PDFPlugin with a vfs_fonts module without default export', () => {
  it('falls back to the module namespace', async () => {
    vi.resetModules()
    vi.doMock('pdfmake/build/vfs_fonts', () => ({
      default: undefined,
      'Roboto-Regular.ttf': 'BBBB',
    }))

    const pdf = ((await import('pdfmake/build/pdfmake')) as any).default
    const { PDFPlugin: FreshPlugin } = await import('../src/plugin')
    const fresh = vi.mocked(pdf.addVirtualFileSystem)
    fresh.mockClear()

    createApp({ render: () => null }).use(FreshPlugin, { autoInstallVFS: true })

    expect(fresh).toHaveBeenCalledTimes(1)
    expect(fresh.mock.calls[0][0]).toMatchObject({ 'Roboto-Regular.ttf': 'BBBB' })

    vi.doUnmock('pdfmake/build/vfs_fonts')
  })
})
