import logoSouly from '../../assets/imagenes/logo_souly_oscuro.png'

/* LO COMÚN DE LOS PDF DE ASISTENCIA PRO: el logo, imprimir y descargar. */

/* El logo, listo para el PDF. Si no se puede leer, el documento sale igual, sin él. */
export const leerLogo = () => new Promise(ok => {
  const img = new Image()
  img.onload = () => ok({ img, prop: img.naturalWidth / img.naturalHeight }); img.onerror = () => ok(null)
  img.src = logoSouly
})
export const descargarUrl = (url, archivo) => Object.assign(document.createElement('a'), { href: url, download: archivo }).click()
/* Imprime el mismo PDF desde un marco escondido, sin salir de la pantalla. `marco`: un ref, para reusarlo y quitarlo al cerrar. */
export function imprimirUrl(url, marco) {
  if (marco.current?.dataset.url === url) { marco.current.contentWindow.focus(); marco.current.contentWindow.print(); return }
  marco.current?.remove()
  const m = document.createElement('iframe')
  m.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;'
  m.dataset.url = url
  m.onload = () => { m.contentWindow.focus(); m.contentWindow.print() }
  m.src = url; document.body.appendChild(m); marco.current = m
}
