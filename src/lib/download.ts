/** Descarrega texto gerado no navegador como ficheiro. Nada é enviado para um servidor. */
export function downloadText(filename: string, text: string, mime: string) {
  const url = URL.createObjectURL(new Blob([text], { type: `${mime};charset=utf-8` }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  // Alguns navegadores ainda estão a ler o ficheiro quando click() regressa.
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
