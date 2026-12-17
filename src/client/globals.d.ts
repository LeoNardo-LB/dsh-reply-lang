/** The DSH client module-table factory passes `require` as a parameter. */
declare const require: (id: string) => unknown

declare module '*.css' {
  const text: string
  export default text
}
