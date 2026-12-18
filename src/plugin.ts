import type { App, InjectionKey, Plugin } from 'vue';
import * as pdfMake from 'pdfmake/build/pdfmake';
import * as vfsFonts from 'pdfmake/build/vfs_fonts';

export type PDFMake = typeof pdfMake;

export interface PluginOptions {
  autoInstallVFS?: boolean
}

export const PDFMakeKey: InjectionKey<PDFMake> = Symbol('vue3-pdfmake');

export const PDFPlugin: Plugin<[PluginOptions?]> = {
  install: (app: App, options: PluginOptions = {}) => {
    if (options.autoInstallVFS) {
      const vfs = (vfsFonts as any).default ?? vfsFonts;
      pdfMake.addVirtualFileSystem(vfs);
    }
    app.provide(PDFMakeKey, pdfMake);
    app.config.globalProperties.$pdf = pdfMake;
  },
};

declare module 'vue' {
  interface ComponentCustomProperties {
    $pdf: PDFMake
  }
}
