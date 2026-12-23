import { createApp } from 'vue'
import App from './App.vue'
import { PDFPlugin } from 'vue3-pdfmake'
import Courier from 'vue3-pdfmake/dist/standard-fonts/Courier'
import Helvetica from 'vue3-pdfmake/dist/standard-fonts/Helvetica'
import Symbol from 'vue3-pdfmake/dist/standard-fonts/Symbol'
import Times from 'vue3-pdfmake/dist/standard-fonts/Times'
import ZapfDingbats from 'vue3-pdfmake/dist/standard-fonts/ZapfDingbats'

createApp(App)
  .use(PDFPlugin, {
    autoInstallVFS: true, // Roboto only
    fontContainers: [Courier, Helvetica, Symbol, Times, ZapfDingbats],
  })
  .mount('#app')
