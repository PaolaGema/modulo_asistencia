/* LA BOLETA DE PAGO (Etapa 2, 20/10/2026).

   Sale del HTML «Boleta · Ejemplo de diseño» (v1 a v3) y del análisis «Etapa 2 · Boleta de pago»
   (v1 a v5), aprobados por Israel.

   LA BOLETA NO CALCULA NI SE GUARDA: es la fila de la planilla APROBADA, vista por una persona.
   Los montos, el cargo, la sucursal y el banco salen de lo que la planilla congeló al aprobarse
   (`congelada.filas`, con la ficha de ese momento en `f`), así una boleta de 2026 no cambia si en
   2027 la persona cambia de cargo o de banco. Por eso no hay paso «Generar» ni «Validar»: si la
   boleta se lee de la planilla, no puede diferir de ella.

   LO ÚNICO QUE LA BOLETA GUARDA POR SU CUENTA es lo que no sale de la planilla:
     · cuándo se publicó y quién,
     · el aviso: a qué correo fue y cuándo,
     · cuándo la vio y cuándo la bajó la persona.

   DOS ESTADOS: «Sin publicar» (solo la ve RRHH) y «Publicada» (la ve el colaborador). Que la vio
   o la bajó no es otro estado: es una fecha al lado (decisión del análisis, v2).

   CUÁNDO SE PUBLICA lo elige cada empresa en Boletas de pago › Configuración: cuando RRHH la
   publica (lo de fábrica, para que no llegue antes que el comunicado de RRHH, la queja de Fabiola
   con el Salar), apenas se aprueba la planilla, o en una fecha fija del mes siguiente. */

import { aLocal, ahoraLocal, mesSiguiente, nombreMes } from './periodos'
import { textosArea } from './areaPlanillas'
import { codigoVerificacion, conGuion, qrSvg, urlVerificacion } from './verificacion'

export const LLAVE_BOLETAS = 'remuneracion_boletas'
export const LLAVE_CONFIG_BOLETA = 'remuneracion_boleta_config'

export const CONFIG_BOLETA_INICIAL = {
  publicar: 'mano', // mano · aprobar · fecha
  dia: 5, hora: '08:00', // para «en una fecha fija»: el día del mes siguiente
  aviso: true, // correo al publicar
  qr: false, // el QR para verificar que es auténtica (P8, 06/11/2026): apagado de fábrica
  /* `rcSaldo` (26/11/2026, aviso 17): el saldo a favor del RC-IVA en el encabezado, junto a los datos
     de la persona. Apagado de fábrica: ninguna ley lo pide y las boletas ya publicadas no cambian. */
  mostrar: { banco: true, nua: true, ant: true, letras: true, rcSaldo: false },
  gestora: 'una', // una línea o desglosada por componente
  hoja: 'completa', // completa · media
  firma: { firma: '', sello: '', nombre: '', cargo: '', poner: true, colaborador: true },
}

export const normalizarConfig = c => ({
  ...CONFIG_BOLETA_INICIAL, ...(c || {}),
  mostrar: { ...CONFIG_BOLETA_INICIAL.mostrar, ...(c?.mostrar || {}) },
  firma: { ...CONFIG_BOLETA_INICIAL.firma, ...(c?.firma || {}) },
})

const r2 = n => Math.round((Number(n) || 0) * 100) / 100
export const bsB = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const pctTxt = n => String(r2(n)).replace('.', ',')
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const fechaCorta = iso => (iso ? (l => `${l.slice(8, 10)}/${l.slice(5, 7)}/${l.slice(0, 4)}`)(aLocal(iso)) : '')

/* ── EL CORREO DEL AVISO: el corporativo; si no tiene, el personal ── */
const pareceCorreo = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim())
export function correoDe(f = {}) {
  const corp = String(f['3.22'] || '').trim()
  const pers = String(f['1.39'] || '').trim()
  if (corp) return { correo: corp, tipo: 'Corporativo', valido: pareceCorreo(corp) }
  if (pers) return { correo: pers, tipo: 'Personal', valido: pareceCorreo(pers) }
  return null
}

/* ── EL NÚMERO DE LA BOLETA: el mes y el código del colaborador. Se arma, no se guarda ── */
export function codigoBoleta(periodo, fila) {
  const cod = String(fila.f?.['3.1'] || fila.persona.id).replace(/\s+/g, '')
  return `BP-${periodo}-${cod.padStart(4, '0')}`
}

/* ── EL LÍQUIDO EN LETRAS: «tres mil ochenta y siete 94/100 bolivianos» ── */
const UNI = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince',
  'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis',
  'veintisiete', 'veintiocho', 'veintinueve']
const DEC = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa']
const CEN = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos']
function hasta999(n) {
  if (n === 0) return ''
  if (n === 100) return 'cien'
  const c = Math.floor(n / 100)
  const r = n % 100
  const resto = r < 30 ? UNI[r] : DEC[Math.floor(r / 10)] + (r % 10 ? ` y ${UNI[r % 10]}` : '')
  return [CEN[c], resto].filter(Boolean).join(' ')
}
// «uno» se acorta a «un» delante de mil y de millón: «veintiún mil», «un millón».
const apocope = s => s.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un')
export function enLetras(monto) {
  const total = Math.round((Number(monto) || 0) * 100)
  const entero = Math.floor(total / 100)
  const cent = String(total % 100).padStart(2, '0')
  const mill = Math.floor(entero / 1e6)
  const miles = Math.floor((entero % 1e6) / 1000)
  const resto = entero % 1000
  const partes = []
  if (mill) partes.push(mill === 1 ? 'un millón' : `${apocope(hasta999(mill))} millones`)
  if (miles) partes.push(miles === 1 ? 'mil' : `${apocope(hasta999(miles))} mil`)
  if (resto) partes.push(hasta999(resto))
  const letras = partes.join(' ') || 'cero'
  return `${letras} ${cent}/100 bolivianos`
}

/* ── LAS LÍNEAS DE LA BOLETA, desde la fila congelada ──────────────────────────────────────

   Cada concepto con su nombre: nada de «Otros ingresos» u «Otros descuentos» cuando se sabe el
   detalle (lo que pide la propuesta, y ya se cumple porque la planilla guarda bono por bono y
   descuento por descuento). Las líneas en cero no se muestran, salvo el RC-IVA, que se deja
   para que se vea que se calculó. La Caja de Salud y la Gestora patronal NO van: las paga la
   empresa, y si aparecieran como descuento «la boleta miente».

   `origen` es «de dónde sale cada monto»: solo lo ve RRHH, no sale en el PDF ni en Mis boletas. */
export function datosBoleta(fila, { periodo, p, empresa = {}, cfg = CONFIG_BOLETA_INICIAL }) {
  const f = fila.f || fila.persona.ficha || {}
  const ub = fila.ub?.nombres || {}
  const ingresos = []
  ingresos.push({ concepto: 'Haber básico', detalle: fila.dias < p.diasMes ? `${fila.dias} de ${p.diasMes} días` : `${fila.dias} días`, monto: fila.haberGanado,
    origen: `Haber básico Bs ${bsB(fila.haber)} ÷ ${p.diasMes} × ${fila.dias} días` })
  if (fila.bono > 0) ingresos.push({ concepto: 'Bono de antigüedad', detalle: fila.anios != null ? `${Math.floor(fila.anios)} ${Math.floor(fila.anios) === 1 ? 'año' : 'años'}` : '', monto: fila.bono,
    origen: `Salario mínimo × ${p.multiplicador} × ${pctTxt(fila.pctBono)} % (escala de antigüedad)` })
  for (const b of fila.bonosEmpresa || []) if (b.monto > 0) ingresos.push({ concepto: b.nombre, monto: b.monto, origen: `Catálogo de bonos${b.formula ? ` · ${b.formula}` : ''}` })
  // Las horas del mes, cada una con su nombre (Novedades, 23/11/2026).
  for (const x of fila.novedades?.ingresos || []) ingresos.push({ concepto: x.concepto, detalle: `${String(x.horas).replace('.', ',')} h`, monto: x.monto, origen: `Novedades · ${x.formula}` })

  const descuentos = []
  if (fila.gestora > 0) {
    const partes = fila.partesGestora || []
    if (cfg.gestora === 'des' && partes.length) {
      for (const x of partes) descuentos.push({ concepto: `Gestora · ${x.nombre.toLowerCase()}`, detalle: `${pctTxt(x.pct)} %`, monto: x.monto, origen: `Bs ${bsB(x.base)} × ${pctTxt(x.pct)} %` })
    } else {
      const pct = partes.reduce((a, x) => a + Number(x.pct), 0)
      descuentos.push({ concepto: 'Gestora · aporte laboral', detalle: pct ? `${pctTxt(pct)} %` : '', monto: fila.gestora,
        origen: partes.length ? partes.map(x => `${pctTxt(x.pct)} %`).join(' + ') + ' sobre el total ganado' : 'Aporte laboral a la Gestora' })
    }
  }
  if (fila.solidario > 0) descuentos.push({ concepto: 'Aporte Nacional Solidario', monto: fila.solidario, origen: 'Por tramos, sobre lo que pasa cada piso' })
  /* El RC-IVA con su Formulario 110 y el saldo a favor que pasa al mes siguiente (22/10/2026: «hay
     que colocarlo», Israel sobre la v2 del análisis). */
  const rc = fila.rc || {}
  // Con el saldo en el encabezado (aviso 17) no se repite en este renglón: un dato, un lugar.
  const detRc = [rc.f110 > 0 && `Form. 110: Bs ${bsB(rc.f110)}`, rc.utilizado > 0 && `usó Bs ${bsB(rc.utilizado)} de su saldo`, rc.siguiente > 0 && !normalizarConfig(cfg).mostrar.rcSaldo && `saldo a favor para ${nombreMes(mesSiguiente(periodo)).replace(/ de \d+$/, '')}: Bs ${bsB(rc.siguiente)}`].filter(Boolean).join(' · ')
  descuentos.push({ concepto: 'RC-IVA', detalle: detRc, monto: fila.rcIva || 0,
    origen: fila.rc ? (rc.f110 || rc.anterior ? 'Impuesto neto − casilla 693 del Form. 110 − saldo a favor actualizado' : fila.rc.rcIva > 0 ? `(${bsB(fila.rc.sujeto)} sujeto) × alícuota − crédito de un mínimo` : 'No pasa el mínimo no imponible') : 'RC-IVA' })
  /* EL ANTICIPO YA NO ES UN DESCUENTO (03/11/2026, C2): la boleta dice el líquido pagable y, debajo,
     lo ya pagado en el mes y lo que se paga ahora. Una planilla aprobada antes lo tenía entre los
     descuentos (`aPagar` no existe) y se muestra como se aprobó. */
  const antes = fila.aPagar === undefined
  if (antes && fila.anticipoQuin > 0) descuentos.push({ concepto: 'Anticipo de quincena', monto: fila.anticipoQuin, origen: 'De la ficha, o el cambio «solo este mes»' })
  if (antes && fila.anticipoPuntual > 0) descuentos.push({ concepto: 'Anticipos', monto: fila.anticipoPuntual, origen: 'Anticipos puntuales aprobados del mes' })
  const yaPagado = []
  if (!antes) {
    if (fila.anticipoQuin > 0) yaPagado.push({ concepto: 'Quincena', detalle: fila.quinFecha ? `pagada el ${fechaCorta(fila.quinFecha)}` : '', monto: fila.anticipoQuin, origen: 'La lista de la quincena, marcada como pagada' })
    for (const x of fila.puntuales || []) if (x.monto > 0) yaPagado.push({ concepto: 'Anticipo', detalle: x.fecha ? `pagado el ${fechaCorta(x.fecha)}` : '', monto: x.monto, origen: 'Anticipo puntual aprobado' })
    for (const x of fila.recuperos || []) if (x.aplicado > 0) yaPagado.push({ concepto: `Anticipo de ${nombreMes(x.de).replace(/ de \d+$/, '')} por recuperar`, detalle: x.cuotas > 1 ? `cuota ${x.nro} de ${x.cuotas}` : '', monto: x.aplicado, origen: 'Lo adelantado en otro mes que no alcanzó a cubrirse' })
  }
  const siguiente = nombreMes(mesSiguiente(periodo)).replace(/ de \d+$/, '')
  for (const x of fila.descEmpresa || []) {
    if (!(x.aplicado > 0) && !(x.pendiente > 0)) continue
    const extra = []
    let concepto = x.nombre
    if (x.cuota) {
      concepto = x.origen === 'prestamo' ? 'Préstamo de la empresa' : x.nombre.replace(/ \(cuota \d+ de \d+\)$/, '')
      if (x.cuota.de > 1) extra.push(`cuota ${x.cuota.nro} de ${x.cuota.de} · saldo Bs ${bsB(Math.max(0, r2(x.cuota.saldo - x.aplicado)))}`)
    }
    if (x.pendiente > 0) extra.push(`quedan Bs ${bsB(x.pendiente)} para ${siguiente}`)
    descuentos.push({ concepto, detalle: extra.join(' · '), monto: x.aplicado || 0, origen: x.formula || '' })
  }

  // Faltas, licencia sin goce y atrasos, cada uno con su nombre (Novedades, 23/11/2026).
  for (const x of fila.novedades?.descuentos || []) descuentos.push({ concepto: x.concepto, detalle: x.dias ? `${String(x.dias).replace('.', ',')} ${x.dias === 1 ? 'día' : 'días'}` : `${x.minutos} min`, monto: x.monto, origen: `Novedades · ${x.formula}` })

  const correo = correoDe(f)
  const cuenta = String(f['3.91'] || '').replace(/\D/g, '')
  return {
    periodo, codigo: codigoBoleta(periodo, fila), mes: nombreMes(periodo).replace(' de ', ' '),
    // El código para verificarla (P8): sale de sus montos; no se guarda.
    verificacion: (c => ({ codigo: c, url: urlVerificacion(c) }))(codigoVerificacion(periodo, fila)),
    empresa: { nombre: empresa.razonSocial || empresa.nombre || 'La empresa', nit: empresa.nit || '', direccion: empresa.direccionLegal || '', logo: empresa.logo || '', corto: (empresa.nombre || 'E').slice(0, 2).toUpperCase() },
    persona: {
      id: fila.persona.id, nombre: fila.persona.name, ci: [f['1.11'], f['1.12']].filter(Boolean).join(' '), codigo: f['3.1'] || '',
      cargo: fila.persona.cargo || f['3.11'] || '', sucursal: ub.sucursal || f['3.8'] || '', ingreso: fechaCorta(f['3.25'] || ''),
      anios: fila.anios != null ? Math.floor(fila.anios) : null, dias: fila.dias, nua: f['3.45'] || '',
      pago: [f['3.88'], f['3.89'], cuenta ? `****${cuenta.slice(-4)}` : ''].filter(Boolean).join(' · '),
      /* El saldo a favor del RC-IVA que le queda después de este mes (el mismo que pasa al siguiente).
         Sin cálculo de RC-IVA no hay dato y el encabezado no lo muestra. Con saldo cero se muestra
         «Bs 0,00»: así la persona sabe que no tiene, en vez de no saber si se olvidaron. */
      rcSaldo: fila.rc ? { monto: fila.rc.siguiente || 0, para: nombreMes(mesSiguiente(periodo)).replace(/ de \d+$/, '') } : null,
    },
    correo,
    ingresos, descuentos,
    totalGanado: fila.totalGanado, totalDescuentos: fila.descuentos, liquido: fila.liquido, letras: enLetras(fila.liquido),
    yaPagado, aPagar: antes ? null : fila.aPagar,
    porRecuperar: !antes && fila.anticipoDeuda > 0 ? { monto: fila.anticipoDeuda, cuotas: fila.anticipoCuotas, desde: nombreMes(mesSiguiente(periodo)).replace(/ de \d+$/, '') } : null,
  }
}

/* ── EL DOCUMENTO: un solo HTML para la pantalla, el PDF, Mis boletas y la vista previa ────── */
export const CSS_BOLETA = `
.bp{font-family:Poppins,Arial,Helvetica,sans-serif;background:#fff;color:#0C2D40;font-size:12.5px;line-height:1.4;padding:26px 28px;box-sizing:border-box}
.bp *{box-sizing:border-box}
.bp-h{display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center;padding-bottom:12px;border-bottom:2px solid #0C2D40}
.bp-logo{width:46px;height:46px;border-radius:10px;background:#0C2D40;color:#00E091;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;overflow:hidden}
.bp-logo img{width:100%;height:100%;object-fit:contain;background:#fff}
.bp-emp b{display:block;font-size:14px}
.bp-emp span{display:block;color:#64748b;font-size:11.5px}
.bp-t{text-align:right;line-height:1.35}
.bp-t b{display:block;font-size:13px;letter-spacing:.08em}
.bp-t span{display:block;font-size:14px;font-weight:600}
.bp-t small{color:#64748b;font-size:11px}
.bp-corr{display:inline-block;margin-top:4px;font-style:normal;font-size:10.5px;font-weight:700;letter-spacing:.04em;color:#b45309;border:1px solid #f0c27a;background:#fff7e6;border-radius:999px;padding:1px 8px}
.bp-p{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 16px;padding:12px 0;border-bottom:1px solid #e8ecf0}
.bp-p small{display:block;font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:#64748b;font-weight:600}
.bp-c{display:grid;grid-template-columns:1fr 1fr;gap:24px;padding-top:12px}
.bp-sec{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:#64748b;margin-bottom:4px}
.bp-r{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:6px 0;border-bottom:1px dashed #e8ecf0}
.bp-r>span{min-width:0}
.bp-r small{display:block;font-size:11px;color:#64748b}
.bp-r b{font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums}
.bp-r.tot{border-bottom:0;border-top:1.5px solid #0C2D40;margin-top:2px;font-weight:700}
.bp-r.tot b{font-weight:800}
.bp-o{display:none;font-size:11px;color:#00875A;background:#F3FFF9;border-radius:4px;padding:1px 6px;margin-top:2px}
.bp.con-origen .bp-o{display:block}
.bp-l{display:flex;justify-content:space-between;align-items:center;margin-top:16px;padding:12px 16px;background:#F3FFF9;border:1px solid rgba(0,135,90,.25);border-radius:10px;font-size:15px;font-weight:700;color:#00875A}
.bp-l b{font-size:19px;font-variant-numeric:tabular-nums}
.bp-letras{margin-top:6px;font-size:11.5px;color:#64748b}
.bp-ya{margin-top:12px;max-width:50%;margin-left:auto}
.bp-ya .bp-r.apagar{font-size:14px;color:#0C2D40}
.bp-ya .bp-r.apagar small{font-weight:400;font-size:11px;color:#64748b}
.bp.movil .bp-ya{max-width:none}
.bp-f{display:grid;grid-template-columns:1fr 1fr;gap:34px;margin-top:30px;text-align:center;font-size:11.5px}
.bp-f.uno{grid-template-columns:1fr;max-width:50%;margin-left:auto;margin-right:auto}
.bp-f small{color:#64748b}
.bp-firma{height:56px;border-bottom:1px solid #0C2D40;margin-bottom:6px;display:flex;align-items:flex-end;justify-content:center;gap:10px}
.bp-firma img{max-height:52px;max-width:45%;object-fit:contain}
.bp-pie{margin-top:16px;font-size:10px;color:#94a3b8;text-align:center}
.bp-ver{display:flex;align-items:center;justify-content:flex-end;gap:12px;margin-top:14px;font-size:10px;color:#64748b;text-align:right;line-height:1.4}
.bp-ver b{color:#334155;font-weight:600}
.bp-ver a{display:flex;flex-direction:column;align-items:center;gap:3px;text-decoration:none;color:#0f172a}
.bp-ver svg{width:66px;height:66px;display:block}
.bp-ver small{font:600 10.5px ui-monospace,Menlo,monospace;letter-spacing:.08em}
.bp.media{padding:16px 18px;font-size:11.5px}
.bp.media .bp-r{padding:3px 0}
.bp.media .bp-f{margin-top:14px}
.bp.media .bp-firma{height:40px}
.bp.media .bp-pie{display:none}
.bp.movil{padding:14px;font-size:11px}
.bp.movil .bp-h{grid-template-columns:auto 1fr}
.bp.movil .bp-t{grid-column:1/-1;text-align:left}
.bp.movil .bp-p{grid-template-columns:1fr 1fr}
.bp.movil .bp-c{grid-template-columns:1fr;gap:12px}
.bp.movil .bp-f{display:none}
.bp-flash{animation:bp-flash 1.1s ease-out}
@keyframes bp-flash{0%{background:rgba(0,224,145,.35);box-shadow:0 0 0 4px rgba(0,224,145,.35)}100%{background:transparent;box-shadow:0 0 0 4px rgba(0,224,145,0)}}
@media (prefers-reduced-motion: reduce){.bp-flash{animation:none}}
`

/* `modo`: '' (hoja), 'movil' (Mis boletas en el celular). `origen`: mostrar de dónde sale cada monto. */
export function boletaHTML(d, cfgCruda, { modo = '', origen = false, aprobada = '' } = {}) {
  const cfg = normalizarConfig(cfgCruda)
  const m = cfg.mostrar
  const linea = x => `<div class="bp-r"><span>${esc(x.concepto)}${x.detalle ? `<small>${esc(x.detalle)}</small>` : ''}${x.origen ? `<span class="bp-o">${esc(x.origen)}</span>` : ''}</span><b>${bsB(x.monto)}</b></div>`
  const dato = (k, t, v) => (v ? `<div${k ? ` data-k="${k}"` : ''}><small>${esc(t)}</small>${esc(v)}</div>` : '')
  const fi = cfg.firma
  const firmaEmp = fi.poner && (fi.firma || fi.sello) ? `${fi.firma ? `<img src="${esc(fi.firma)}" alt="Firma">` : ''}${fi.sello ? `<img src="${esc(fi.sello)}" alt="Sello">` : ''}` : ''
  const quienFirma = [fi.nombre, fi.cargo].filter(Boolean).join(' · ')
  const clases = ['bp', cfg.hoja === 'media' ? 'media' : '', modo, origen ? 'con-origen' : ''].filter(Boolean).join(' ')
  return `<div class="${clases}">
  <div class="bp-h">
    <div class="bp-logo">${d.empresa.logo ? `<img src="${esc(d.empresa.logo)}" alt="">` : esc(d.empresa.corto)}</div>
    <div class="bp-emp"><b>${esc(d.empresa.nombre)}</b>${d.empresa.nit ? `<span>NIT ${esc(d.empresa.nit)}</span>` : ''}${d.empresa.direccion ? `<span>${esc(d.empresa.direccion)}</span>` : ''}</div>
    <div class="bp-t"><b>BOLETA DE PAGO</b><span>${esc(d.mes.charAt(0).toUpperCase() + d.mes.slice(1))}</span><small>${esc(d.codigo)}</small>${d.corregida ? `<em class="bp-corr">Corregida el ${esc(fechaCorta(d.corregida))}</em>` : ''}</div>
  </div>
  <div class="bp-p">
    ${dato('', 'Colaborador', d.persona.nombre)}${dato('', 'CI', d.persona.ci)}${dato('', 'Código', d.persona.codigo)}
    ${dato('', 'Cargo', d.persona.cargo)}${dato('', 'Sucursal', d.persona.sucursal)}${dato('', 'Fecha de ingreso', d.persona.ingreso)}
    ${m.ant ? (d.persona.tiempo ? dato('ant', d.persona.tiempoTitulo || 'Tiempo en el año', d.persona.tiempo) : dato('ant', 'Antigüedad · días', [d.persona.anios != null ? `${d.persona.anios} ${d.persona.anios === 1 ? 'año' : 'años'}` : '', `${d.persona.dias} ${d.persona.dias === 1 ? 'día' : 'días'}`].filter(Boolean).join(' · '))) : ''}
    ${m.nua ? dato('nua', 'NUA/CUA', d.persona.nua) : ''}${m.banco ? dato('banco', 'Pago', d.persona.pago) : ''}
    ${m.rcSaldo && d.persona.rcSaldo ? dato('rcSaldo', 'Saldo a favor RC-IVA', `Bs ${bsB(d.persona.rcSaldo.monto)} para ${d.persona.rcSaldo.para}`) : ''}
  </div>
  <div class="bp-c">
    <div><div class="bp-sec">Ingresos</div>${d.ingresos.map(linea).join('')}<div class="bp-r tot"><span>Total ganado</span><b>${bsB(d.totalGanado)}</b></div></div>
    <div data-k="gestora"><div class="bp-sec">Descuentos</div>${d.descuentos.map(linea).join('')}<div class="bp-r tot"><span>Total descuentos</span><b>${bsB(d.totalDescuentos)}</b></div></div>
  </div>
  <div class="bp-l"><span>Líquido pagable</span><b>Bs ${bsB(d.liquido)}</b></div>
  ${m.letras ? `<div class="bp-letras" data-k="letras">Son: ${esc(d.letras)}</div>` : ''}
  ${d.nota ? `<div class="bp-letras">${esc(d.nota)}</div>` : ''}
  ${d.aPagar != null && (d.yaPagado || []).length ? `<div class="bp-ya"><div class="bp-sec">Ya pagado en el mes</div>${d.yaPagado.map(linea).join('')}
    <div class="bp-r tot apagar"><span>A pagar${d.porRecuperar ? `<small>Quedan Bs ${bsB(d.porRecuperar.monto)} de anticipo por recuperar desde ${esc(d.porRecuperar.desde)}${d.porRecuperar.cuotas > 1 ? `, en ${d.porRecuperar.cuotas} cuotas` : ''}</small>` : ''}</span><b>Bs ${bsB(d.aPagar)}</b></div></div>` : ''}
  <div class="bp-f${fi.colaborador ? '' : ' uno'}">
    <div data-k="firma"><div class="bp-firma">${firmaEmp}</div>${esc(quienFirma || 'Por la empresa')}<br><small>Entregué conforme</small></div>
    ${fi.colaborador ? `<div data-k="colaborador"><div class="bp-firma"></div>${esc(d.persona.nombre)}<br><small>Recibí conforme</small></div>` : ''}
  </div>
  ${cfg.qr && d.verificacion ? `<div class="bp-ver" data-k="qr"><span>Para comprobar que esta boleta es auténtica, escanee el código o escríbalo en<br><b>${esc(d.verificacion.url.replace(/\/[^/]*$/, ''))}</b></span><a href="${esc(d.verificacion.url)}" target="_blank" rel="noopener" title="Abrir la verificación">${qrSvg(d.verificacion.url)}<small>${esc(conGuion(d.verificacion.codigo))}</small></a></div>` : ''}
  <div class="bp-pie">Generada por Souly HR desde la planilla de ${esc(d.mes)}${aprobada ? `, aprobada el ${esc(fechaCorta(aprobada))}` : ''}.</div>
</div>`
}

/* ── EL PDF: la impresión del navegador, como el resto de las descargas ──────────────────────
   Una boleta por hoja; con media hoja, dos por hoja. Con duplicado, cada una sale dos veces: una
   para el colaborador y otra que firma y devuelve (como el Salar, para repartir en papel). */
export function imprimirBoletas(lista, cfgCruda, { titulo = 'Boletas de pago', duplicado = false, aprobada = '' } = {}) {
  const cfg = normalizarConfig(cfgCruda)
  const docs = lista.flatMap(d => (duplicado ? [d, d] : [d])).map(d => boletaHTML(d, cfg, { aprobada }))
  const porHoja = cfg.hoja === 'media' ? 2 : 1
  const hojas = []
  for (let i = 0; i < docs.length; i += porHoja) hojas.push(`<section class="hoja">${docs.slice(i, i + porHoja).join('<div class="corte"></div>')}</section>`)
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(titulo)}</title><style>
    @page { size: A4 portrait; margin: 10mm; }
    body { margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .hoja { page-break-after: always; } .hoja:last-child { page-break-after: auto; }
    .corte { border-top: 1px dashed #94a3b8; margin: 6mm 0; }
    ${CSS_BOLETA}
  </style></head><body>${hojas.join('')}</body></html>`
  const marco = document.createElement('iframe')
  marco.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;'
  document.body.appendChild(marco)
  const doc = marco.contentWindow.document
  doc.open(); doc.write(html); doc.close()
  setTimeout(() => {
    marco.contentWindow.focus()
    marco.contentWindow.print()
    setTimeout(() => marco.remove(), 60000)
  }, 300)
}

/* ── EL ESTADO DE CADA BOLETA ─────────────────────────────────────────────────────────────────

   El registro, por mes: { meta: { modo, publicada?, programada?, aviso, por? }, personas: { [id]:
   { publicada, por, aviso: { correo, tipo, cuando, estado }, vista, descargada } } }.

   `meta` se escribe al aprobar la planilla con la configuración de ese momento: si la empresa
   cambia la configuración después, las boletas de ese mes siguen como se decidió al aprobar. */
export function programadaPara(periodo, cfg) {
  const dia = String(Math.min(28, Math.max(1, Number(cfg.dia) || 5))).padStart(2, '0')
  return `${mesSiguiente(periodo)}-${dia}T${cfg.hora || '08:00'}`
}
export function metaAlAprobar(periodo, cfgCruda, ahora, quien) {
  const cfg = normalizarConfig(cfgCruda)
  if (cfg.publicar === 'aprobar') return { modo: 'aprobar', publicada: ahora, por: quien, aviso: cfg.aviso }
  if (cfg.publicar === 'fecha') return { modo: 'fecha', programada: programadaPara(periodo, cfg), aviso: cfg.aviso }
  return { modo: 'mano', aviso: cfg.aviso }
}

export function estadoBoleta(reg, id, fila, ahora = ahoraLocal()) {
  const meta = reg?.meta || { modo: 'mano' }
  const pers = reg?.personas?.[id] || {}
  const auto = meta.modo === 'aprobar' ? meta.publicada : meta.modo === 'fecha' && ahora >= meta.programada ? meta.programada : null
  const publicada = pers.publicada || auto || null
  /* REABIERTA (06/11/2026, P7): «Corregida» es la de quien tuvo algún monto distinto (R1). A quien
     se le retiró y no le cambió nada no se le manda otro aviso: ya lo tenía (R3 es solo para las
     corregidas). */
  const corregida = meta.corregida?.ids?.includes(String(id)) ? meta.corregida.cuando : null
  let aviso = pers.aviso || null
  if (!aviso && auto && meta.aviso && !(pers.retirada && !corregida)) {
    const c = correoDe(fila?.f)
    aviso = c ? { ...c, cuando: auto, estado: c.valido ? 'enviado' : 'error' } : { estado: 'sin' }
  }
  return { publicada, por: pers.por || meta.por || '', aviso, vista: pers.vista || null, descargada: pers.descargada || null, programada: !publicada && meta.modo === 'fecha' ? meta.programada : null,
    retirada: pers.retirada || null, antes: pers.antes || null, corregida }
}

/* El aviso de una persona al publicar: a qué correo y si salió. En el prototipo no se manda nada
   de verdad: se registra como se registraría. */
export function avisoPara(fila, cuando) {
  const c = correoDe(fila.f)
  if (!c) return { estado: 'sin' }
  return { ...c, cuando, estado: c.valido ? 'enviado' : 'error' }
}

/* El aviso para copiar y pegar a mano (WhatsApp, un grupo), tenga o no correo la persona: el aviso
   es opcional y puede ir por cualquier canal (28/10/2026). Sin montos; firma el área que lleva las
   planillas (`areaPlanillas.js`). */
export function avisoTexto({ nombre, mes, empresa, area = textosArea(''), corregida = false }) {
  // La corregida (06/11/2026, R3): el mismo aviso, sin montos, diciendo que se corrigió.
  const saludo = nombre ? `Hola, ${nombre.split(' ')[0]}. Su boleta de pago de ${mes} ${corregida ? 'se corrigió: ya está disponible la nueva' : 'ya está disponible'}.` : `📄 Ya están disponibles las boletas de pago de ${mes}.`
  return `${saludo} Para verla, ingrese con su usuario: ${typeof window !== 'undefined' ? window.location.origin : ''}/mi-espacio/boletas${empresa ? `\n${empresa} · ${area.firma}` : ''}`
}
