import { inject } from 'vue';
import { PDFMakeKey, type PDFMake } from './plugin';

export const usePDF = (): PDFMake => {
  const pdf = inject(PDFMakeKey);

  if (!pdf) {
    throw new Error('[vue3-pdfmake] usePDF() needs app.use(PDFPlugin) and must be called inside setup().');
  }

  return pdf;
}
