/* EL KÁRDEX DE VACACIONES, para la pantalla, el Excel y el papel. Las reglas son del registro único
   (data/remuneracion/vacaciones.js); aquí solo se decide cómo se muestran los días. */
import { acumula, acumulaTxt, antiguedadTxt, dec, enVer, escalaTxt, porGestion, r5 } from '../remuneracion/vacaciones'
import { descargarXLSX, imprimirPDF } from '../remuneracion/descargas'
import { ESTADOS_SOLICITUD } from './solicitudes'
import { fmtFecha } from './util'

/* DUODÉCIMAS O DÍAS ENTEROS. Lo que se mueve (tomado, pedido) ya son días enteros o medios; lo que se
   gana pierde, en días enteros, solo la fracción de la gestión en curso. Se guarda siempre lo exacto. */
export const VER_EN = [{ valor: 'duo', etiqueta: 'Duodécimas' }, { valor: 'ent', etiqueta: 'Días enteros' }]
export const fmtDias = (n, ver) => (ver === 'duo' && n ? dec(n, 5) : dec(n, n % 1 ? (Math.round(n * 10) / 10 === n ? 1 : 2) : 0))
export const fmtGanado = (n, k, ver) => fmtDias(enVer(n, k, ver), ver)

/* Lo que conviene mirar de un saldo: una sola señal, la que más importa. */
export function avisoDe(k, cfg) {
  if (!k.ingreso) return 'Falta el ingreso'
  if (!k.cumplioAnio) return 'Antes del año'
  if (!k.inicial && k.gestiones.filter(g => g.cumplida).length > 1) return 'Sin saldo inicial'
  if (acumula(k, cfg.avisoGestiones)) { const t = acumulaTxt(cfg.avisoGestiones); return t[0].toUpperCase() + t.slice(1) }
  return ''
}

/* Las filas del kárdex con el formato elegido; suman exactamente el saldo. */
export function filasKardex(k, ver) {
  const G = porGestion(k)
  const corte = f => (ver === 'duo' || f.cumplida ? 0 : r5(f.gan - Math.trunc(f.gan)))
  return {
    filas: G.filas.map(f => ({ ...f, ganTxt: fmtDias(r5(f.gan - corte(f)), ver), usoTxt: fmtDias(f.uso), dispTxt: fmtDias(r5(f.disp - corte(f)), ver) })),
    sobra: G.sobra, ajustes: G.ajustes,
    total: { gan: fmtGanado(G.total, k, ver), uso: fmtDias(G.uso), disp: fmtGanado(k.saldo, k, ver) },
  }
}

const TITULOS_SALDOS = ['Colaborador', 'Código', 'Regional', 'Ingreso', 'Gestión en curso', 'Ganados', 'Tomados', 'Por tomar', 'Pedidos', 'Saldo']
const NUM_SALDOS = new Set([5, 6, 7, 8, 9])
export function descargarSaldos(formato, filas, { ver, hoy, empresa }) {
  const base = ({ p, s }) => [p.name, p.codigo, p.regionalNombre, fmtFecha(s.k.ingreso), s.k.enCurso ? `${s.k.enCurso.n}.ª` : '']
  const titulo = `Saldos de vacaciones al ${fmtFecha(hoy)}`
  if (formato === 'excel') descargarXLSX(`Saldos de vacaciones al ${hoy}.xlsx`, TITULOS_SALDOS, filas.map(x => [...base(x), x.s.ganados, x.s.tomados, x.s.porTomar, x.s.pendientes, x.s.saldo]), { hoja: 'Saldos', numericas: NUM_SALDOS, arriba: [[empresa], [titulo]] })
  else imprimirPDF({ titulo, subtitulo: `${empresa} · en ${ver === 'duo' ? 'duodécimas' : 'días enteros'}`, titulos: TITULOS_SALDOS, numericas: NUM_SALDOS, filas: filas.map(x => [...base(x), fmtGanado(x.s.ganados, x.s.k, ver), fmtDias(x.s.tomados), fmtDias(x.s.porTomar), fmtDias(x.s.pendientes), fmtGanado(x.s.saldo, x.s.k, ver)]) })
}

const vigentes = s => s.movimientos.filter(m => ['aprobado', 'pendiente'].includes(m.estado)).sort((a, b) => a.desde.localeCompare(b.desde))
const ajustesVivos = s => s.ajustes.filter(a => !a.anulado)

export function descargarKardex(p, s, { hoy, empresa }) {
  const G = porGestion(s.k)
  descargarXLSX(`Kárdex de vacaciones - ${p.name}.xlsx`, ['Gestión', 'Del', 'Al', 'Días por año', 'Días ganados', 'Días utilizados', 'Días disponibles'], [
    ...G.filas.map(f => [`${f.n}.ª${f.cumplida ? '' : ' (en curso)'}`, fmtFecha(f.desde), fmtFecha(f.hasta), f.e, f.gan, f.uso, f.disp]),
    ...(G.sobra ? [['Saldo inicial sin gestión', '', '', '', '', '', G.sobra]] : []),
    ...(G.ajustes ? [['Ajustes del saldo', '', '', '', '', '', G.ajustes]] : []),
    ['Total', '', '', '', G.total, G.uso, s.k.saldo], [],
    ['Vacaciones', 'Del', 'Al', 'Retorno', 'Días', 'Estado', 'N.° de papeleta'],
    ...vigentes(s).map(m => ['', fmtFecha(m.desde), fmtFecha(m.hasta), fmtFecha(m.retorno), m.dias, ESTADOS_SOLICITUD[m.estado].label, m.papeleta || '']),
    ...(ajustesVivos(s).length ? [[], ['Ajustes', 'Fecha', 'Motivo', '', 'Días'], ...ajustesVivos(s).map(a => [a.tipo === 'inicial' ? 'Saldo inicial' : 'Ajuste', fmtFecha(a.desde), a.nota || '', '', Number(a.dias)])] : []),
  ], { hoja: 'Kárdex', numericas: new Set([3, 4, 5, 6]), arriba: [[empresa], ['Kárdex de vacaciones', p.name], ['Ingreso', fmtFecha(s.k.ingreso), 'Antigüedad', antiguedadTxt(s.k.ingreso, hoy)], ['Emitido', fmtFecha(hoy)], []] })
}

/* LA HOJA PARA FIRMAR: A4 vertical, siempre en blanco, por la impresión del navegador. */
const x = v => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const tabla = (titulos, filas, num) => `<table><thead><tr>${titulos.map((t, i) => `<th${num.includes(i) ? ' class="n"' : ''}>${x(t)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr${f.total ? ' class="t"' : ''}>${f.c.map((v, i) => `<td${num.includes(i) ? ' class="n"' : ''}>${x(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
export function htmlKardex(p, s, { ver, hoy, empresa, nit, escala }) {
  const F = filasKardex(s.k, ver), masMenos = n => `${n > 0 ? '+' : ''}${fmtDias(n, ver)}`
  const gestiones = [
    ...F.filas.map(f => ({ c: [`${f.n}.ª${f.cumplida ? '' : ' (en curso)'}`, `${fmtFecha(f.desde)} – ${fmtFecha(f.hasta)}`, f.ganTxt, f.usoTxt, f.dispTxt] })),
    ...(F.sobra ? [{ c: ['Saldo inicial sin gestión', '', '', '', masMenos(F.sobra)] }] : []),
    ...(F.ajustes ? [{ c: ['Ajustes del saldo', '', '', '', masMenos(F.ajustes)] }] : []),
    { total: true, c: ['Total', '', F.total.gan, F.total.uso, F.total.disp] },
  ]
  const vacs = vigentes(s).map(m => ({ c: [fmtFecha(m.desde), fmtFecha(m.hasta), fmtFecha(m.retorno), fmtDias(m.dias), `${ESTADOS_SOLICITUD[m.estado].label}${m.estado === 'pendiente' ? ' (no descuenta aún)' : ''}`, m.papeleta || '—'] }))
  const aj = ajustesVivos(s)
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Kárdex de vacaciones - ${x(p.name)}</title><style>
    @page { size: A4; margin: 14mm; } body { font: 9.5pt Arial, Helvetica, sans-serif; color: #1f2933; margin: 0; }
    header { display: flex; justify-content: space-between; border-bottom: 2px solid #0C2D40; padding-bottom: 8px; } h1 { font-size: 13pt; margin: 0; color: #0C2D40; } h2 { font-size: 10pt; margin: 16px 0 5px; color: #0C2D40; }
    p { margin: 2px 0; } small, .g { color: #5b6875; font-size: 8.5pt; } dl { display: grid; grid-template-columns: 90px 1fr 100px 1fr; gap: 4px 8px; margin: 12px 0; } dt { color: #5b6875; } dd { margin: 0; font-weight: bold; }
    table { width: 100%; border-collapse: collapse; } th, td { border: 1px solid #cfd7e0; padding: 4px 6px; text-align: left; font-size: 9pt; } th { background: #EEF2F6; } .n { text-align: right; white-space: nowrap; } .t td { font-weight: bold; background: #F6F8FA; } tr { page-break-inside: avoid; }
    .f { display: flex; justify-content: space-around; margin-top: 70px; text-align: center; page-break-inside: avoid; } .f div { width: 210px; border-top: 1px solid #1f2933; padding-top: 4px; }
  </style></head><body><header><div><b>${x(empresa)}</b><p class="g">${nit ? `NIT ${x(nit)}` : ''}</p></div><div style="text-align:right"><h1>Kárdex de vacaciones</h1><p class="g">Emitido el ${fmtFecha(hoy)} · en ${ver === 'duo' ? 'duodécimas' : 'días enteros'}</p></div></header>
  <dl><dt>Colaborador</dt><dd>${x(p.name)}</dd><dt>Ingreso</dt><dd>${fmtFecha(s.k.ingreso)}</dd><dt>Cargo</dt><dd>${x(p.cargo)}</dd><dt>Antigüedad</dt><dd>${x(antiguedadTxt(s.k.ingreso, hoy))}</dd><dt>Sucursal</dt><dd>${x(p.sucursalNombre)}</dd><dt>Saldo</dt><dd>${F.total.disp} días</dd></dl>
  <h2>Por gestión</h2>${tabla(['Gestión', 'Fechas', 'Ganados', 'Utilizados', 'Disponibles'], gestiones, [2, 3, 4])}
  <h2>Vacaciones</h2>${vacs.length ? tabla(['Desde', 'Hasta', 'Retorno', 'Días', 'Estado', 'N.° de papeleta'], vacs, [3]) : '<p class="g">Sin vacaciones registradas.</p>'}
  ${aj.length ? `<h2>Ajustes</h2>${tabla(['Fecha', 'Qué es', 'Motivo', 'Días'], aj.map(a => ({ c: [fmtFecha(a.desde), a.tipo === 'inicial' ? 'Saldo inicial' : 'Ajuste', a.nota || '—', a.tipo === 'inicial' ? fmtDias(Number(a.dias), ver) : masMenos(Number(a.dias))] })), [3])}` : ''}
  <p class="g" style="margin-top:12px">La gestión va de aniversario a aniversario: ${x(escalaTxt(escala))}. La gestión en curso se gana día a día, sobre un año de 360 días.</p>
  <div class="f"><div>${x(p.name)}<br><small>Colaborador</small></div><div>Recursos Humanos<br><small>Firma y sello</small></div></div></body></html>`
}
export function imprimirKardex(p, s, opciones) {
  const marco = document.createElement('iframe')
  marco.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;'
  document.body.appendChild(marco)
  const doc = marco.contentWindow.document
  doc.open(); doc.write(htmlKardex(p, s, opciones)); doc.close()
  setTimeout(() => { marco.contentWindow.focus(); marco.contentWindow.print(); setTimeout(() => marco.remove(), 60000) }, 250)
}
