import type { App, InjectionKey, Plugin } from 'vue';
import type { UrlProtocolHandler } from 'pdfmake/build/pdfmake';
import type {
  CustomTableLayout,
  ProgressCallback,
  TFontContainer,
  TFontDictionary,
  TVirtualFileSystem,
} from 'pdfmake/interfaces';
import * as pdfMakeModule from 'pdfmake/build/pdfmake';
import * as vfsFonts from 'pdfmake/build/vfs_fonts';

export type PDFMake = typeof pdfMakeModule;

// Use the real instance: pdfmake's setters assign to `this`, and the properties
// of the module namespace are read-only, so addFonts() and others would throw.
const pdfMake: PDFMake = (pdfMakeModule as any).default ?? pdfMakeModule;

/** Like pdfmake's `TFontContainer`, but standard font containers have no `vfs`. */
export type FontContainer = Pick<TFontContainer, 'fonts'> & Partial<TFontContainer>;

export interface PluginOptions {
  /** Registers pdfmake's bundled Roboto fonts, and no others. Defaults to `false`. */
  autoInstallVFS?: boolean
  /** Files to add to the virtual file system, e.g. Base64-encoded fonts. */
  vfs?: TVirtualFileSystem
  /** Font containers (files + definitions), e.g. `vue3-pdfmake/dist/standard-fonts/Helvetica`. */
  fontContainers?: FontContainer[]
  /** Font definitions, merged with the ones already registered. */
  fonts?: TFontDictionary
  /** Custom table layouts, usable by name in a table's `layout`. */
  tableLayouts?: Record<string, CustomTableLayout>
  /** Called with the generation progress, from 0 to 1. */
  progressCallback?: ProgressCallback
  /** Returns whether an external URL may be downloaded. All are allowed by default. */
  urlAccessPolicy?: (url: string) => boolean
  /** Shares downloaded URL resources across documents. pdfmake's default is `false`. */
  urlResourceCaching?: boolean
  /** Maximum concurrent URL downloads per document. pdfmake's default is `5`. */
  urlResourceConcurrency?: number
  /** Extra URL protocols by scheme. Use `true` for pdfmake's built-in fetch handler. */
  urlProtocols?: Record<string, UrlProtocolHandler | true>
}

export const PDFMakeKey: InjectionKey<PDFMake> = Symbol('vue3-pdfmake');

const configure = (options: PluginOptions) => {
  if (options.autoInstallVFS) {
    pdfMake.addVirtualFileSystem((vfsFonts as any)?.default ?? vfsFonts);
  }
  if (options.vfs) pdfMake.addVirtualFileSystem(options.vfs);
  options.fontContainers?.forEach((container) => pdfMake.addFontContainer(container as TFontContainer));
  if (options.fonts) pdfMake.addFonts(options.fonts);
  if (options.tableLayouts) pdfMake.addTableLayouts(options.tableLayouts);
  if (options.progressCallback) pdfMake.setProgressCallback(options.progressCallback);
  if (options.urlAccessPolicy) pdfMake.setUrlAccessPolicy(options.urlAccessPolicy);
  if (options.urlResourceCaching !== undefined) {
    pdfMake.setUrlResourceCaching(options.urlResourceCaching);
  }
  if (options.urlResourceConcurrency !== undefined) {
    pdfMake.setUrlResourceConcurrency(options.urlResourceConcurrency);
  }
  for (const [protocol, handler] of Object.entries(options.urlProtocols ?? {})) {
    pdfMake.registerUrlProtocol(protocol, handler === true ? undefined : handler);
  }
};

export const PDFPlugin: Plugin<[PluginOptions?]> = {
  install: (app: App, options: PluginOptions = {}) => {
    configure(options);
    app.provide(PDFMakeKey, pdfMake);
    app.config.globalProperties.$pdf = pdfMake;
  },
};

declare module 'vue' {
  interface ComponentCustomProperties {
    $pdf: PDFMake
  }
}
