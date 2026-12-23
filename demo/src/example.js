// Initial content of the editor. It must define `docDefinition`.
export default `const docDefinition = {
  content: [
    { text: 'vue3-pdfmake demo', style: 'header' },
    'Hello World from pdfmake!',
    {
      table: {
        headerRows: 1,
        widths: ['*', 'auto'],
        body: [
          [{ text: 'Item', bold: true }, { text: 'Qty', bold: true }],
          ['Apples', '3'],
          ['Pears', '5'],
        ],
      },
      margin: [0, 10, 0, 10],
    },
    { ul: ['First', 'Second', 'Third'] },
  ],
  styles: {
    header: { fontSize: 18, bold: true, margin: [0, 0, 0, 10] },
  },
}
`
