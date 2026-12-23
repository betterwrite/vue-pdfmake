// Not covered by @types/pdfmake. Keep this file free of top-level imports/exports:
// they would turn it into a module and disable the wildcard declaration.
declare module 'pdfmake/build/standard-fonts/*' {
  const container: import('./plugin').FontContainer;
  export default container;
}
