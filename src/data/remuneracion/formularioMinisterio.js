/* EL FORMULARIO DEL MINISTERIO DE TRABAJO PARA EL FINIQUITO Y EL QUINQUENIO (08/12/2026).

   Israel aprobó la maqueta «Finiquito y quinquenio · Flujos mejorados» (08/12) y pidió pasarla al
   prototipo. Lo primero, porque es lo que hoy no deja presentar nada (decisión 1 de la maqueta):
   el formulario del Ministerio en EXCEL y en PDF.

   EL EXCEL ES LA PLANTILLA REAL, no una copia: la del quinquenio real de Ransa `[F16]` —es la que
   trae todos los campos: el subtítulo y el «Sigue trabajando»—, limpia en `public/plantillas/
   formulario-mteps.xlsx`: sin datos de Ransa, sin vínculos a otros libros, sin los «1 2» sueltos de
   las filas 12 y 14, sin nombres definidos ajenos y SIN COMPRIMIR, para que el navegador la lea y la
   llene sin librerías. La hoja «FINIQUITO» lee todo de la hoja «Datos» (B2 a B133, cada fila con su
   nombre: NombreCompleto, PromedioIndemnizable, SaldoLiteral…). Souly llena «Datos» y deja
   calculadas las fórmulas de «FINIQUITO» (así se ve bien también donde no se recalcula, como una
   vista previa); igual se recalcula al abrirlo en Excel.

   LO MISMO SIRVE PARA LOS TRES: finiquito, quinquenio y adelanto de indemnización. Cambian el
   subtítulo («QUINQUENIO» / «ADELANTO DE INDEMNIZACIÓN»), el motivo, el «Sigue trabajando» al lado de
   la ocupación y la fecha de retiro, que en el quinquenio es el fin del período. El título grande de
   arriba dice «FINIQUITO» en los tres, como el real (Israel, 08/12: «déjalo así»).

   EL ÚLTIMO MES: la fila «GESTIÓN … DE … DÍAS» (B66 a B68) es para el sueldo del mes del retiro
   cuando se paga dentro del finiquito, con su LÍQUIDO («Líquido pagable de la planilla de sueldos
   generada para el retiro»). De fábrica el último mes va en la planilla del mes y esa fila queda
   vacía (decisión 2). */
import { descargarBlob, zipPartes } from './descargas'
import { enLetras } from './boletas'

const r2 = n => Math.round(((Number(n) || 0) + Number.EPSILON) * 100) / 100
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const fechaDMA = iso => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : '')
const fechaLarga = iso => (iso ? `${Number(iso.slice(8, 10))}-${MES[Number(iso.slice(5, 7)) - 1]}-${iso.slice(0, 4)}` : '')
export const mesTxt = per => `${MES[Number(per.slice(5, 7)) - 1]} ${per.slice(0, 4)}`
const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })

/* LAS FILAS DE LA HOJA «Datos» (la del quinquenio real: B113 a B133 no están en el mismo lugar que
   en la plantilla de finiquito de Ransa; Souly usa una sola, esta). */
export const DATOS = {
  NombreCompleto: 2, EstadoCivil: 3, Edad: 4, Domicilio: 5, ProfesionOcupacion: 6, DocumentoIdentidad: 7,
  FechaIngreso: 8, FechaRetiro: 9, MotivoRetiro: 10, RemuneracionMensual: 11, AnosTrabajados: 12, MesesTrabajados: 13, DiasTrabajados: 14,
  Mes1: 15, Mes2: 16, Mes3: 17, Remuneracion1: 18, Remuneracion2: 19, Remuneracion3: 20, TotalRemuneracionMeses: 21,
  Retroactivo1: 22, Retroactivo2: 23, Retroactivo3: 24, TotalRetroactivoMeses: 25, TotalMes1: 26, TotalMes2: 27, TotalMes3: 28, TotalPromedio: 29, PromedioIndemnizable: 30,
  Desahucio: 31, PeriodoIndemnizacion: 32, TiempoTrabajadoAnos: 33, TiempoTrabajadoMeses: 34, TiempoTrabajadoDias: 35,
  MontoTrabajadoAnos: 36, MontoTrabajadoMeses: 37, MontoTrabajadoDias: 38, TotalMontoTrabajado: 39,
  AniosAguinaldo: 40, MesesAguinaldo: 41, DiasAguinaldo: 42, MontoAguinaldo: 43,
  AniosVacaciones: 48, MesesVacaciones: 49, DiasVacaciones: 50, MontoVacaciones: 51,
  OtrosBeneficios1: 60, MontoOtrosBeneficios1: 61, OtrosBeneficios2: 62, MontoOtrosBeneficios2: 63, OtrosBeneficios: 64, MontoOtrosBeneficios: 65,
  GestionDiasTrabajados: 66, DiasDiasTrabajados: 67, MontoDiasTrabajados: 68, TotalBeneficiosSociales: 69,
  Saldo: 80, SaldoLiteral: 81, Efectivo: 82, Cheque: 83, NumeroCheque: 84, Banco: 85, Departamento: 86, DiaRetiro: 87, MesRetiro: 88, AnioRetiro: 89,
  NombreEmpresa: 90, RamaActividadEconomica: 91, DireccionEmpresa: 92, Subtitulo: 113, EtiquetaCheque: 114,
  GerenteGeneral: 130, CargoFirma: 131, TextoPosteriorProfesionOcupacion: 132, EtiquetaTitulo: 133,
}
const FILA_DEDUCCION = [70, 72, 74, 76, 78] // el concepto; el monto va en la fila siguiente
const FILA_BONO = [93, 98, 103, 108, 115, 120, 125] // Etiqueta, Mes1, Mes2, Mes3, Total

/* LOS CONCEPTOS DE UN MES DE PLANILLA, como los pide el formulario: A) el haber básico y B) lo
   demás, cada cosa con su nombre (bono de antigüedad, cada bono de la empresa, cada hora extra). */
export function conceptosDeFila(f) {
  if (!f) return { A: 0, B: [] }
  const B = []
  if (f.bono > 0) B.push({ c: 'Bono de antigüedad', m: f.bono })
  for (const b of f.bonosEmpresa || []) if (b.monto > 0) B.push({ c: b.nombre, m: b.monto })
  for (const x of f.novedades?.ingresos || []) if (x.monto > 0) B.push({ c: x.concepto, m: x.monto })
  // Lo que no se sabe de dónde viene (una planilla vieja sin el detalle) va como «Otros conceptos».
  const conocido = r2((f.haberGanado || 0) + B.reduce((a, x) => a + x.m, 0))
  const resto = r2((f.totalGanado || 0) - conocido)
  if (resto > 0.009) B.push({ c: 'Otros conceptos', m: resto })
  return { A: r2(f.haberGanado || 0), B }
}

/* EL PROMEDIO POR CONCEPTO: `meses` = [{ per, monto, de, conceptos }] (`conceptos` = conceptosDeFila de
   la fila de la planilla aprobada; se guarda eso y no la fila, que trae la ficha entera). Lo escrito a mano (sin planilla en
   Souly) va entero como «Total del mes»: no se sabe cómo se divide. */
export function promedioPorConcepto(meses) {
  const filas = meses.map(m => (m.de === 'planilla' && (m.conceptos || m.fila) ? m.conceptos || conceptosDeFila(m.fila) : { A: 0, B: m.monto ? [{ c: 'Total del mes (escrito)', m: Number(m.monto) || 0 }] : [] }))
  const nombres = []
  for (const f of filas) for (const x of f.B) if (!nombres.includes(x.c)) nombres.push(x.c)
  const B = nombres.map(c => ({ c, meses: filas.map(f => r2(f.B.filter(x => x.c === c).reduce((a, x) => a + x.m, 0))) })).map(x => ({ ...x, total: r2(x.meses.reduce((a, b) => a + b, 0)) }))
  const A = filas.map(f => f.A)
  const totales = meses.map((m, i) => r2(A[i] + B.reduce((a, x) => a + x.meses[i], 0)))
  return { A, totalA: r2(A.reduce((a, b) => a + b, 0)), B, totales, total: r2(totales.reduce((a, b) => a + b, 0)) }
}

/* DATOS COMUNES: la persona y la empresa. */
function datosPersona(p, empresa, hasta) {
  const f = p?.ficha || {}
  const nac = f['1.21']
  let edad = ''
  if (nac && hasta) { const [a1, m1, d1] = nac.split('-').map(Number); const [a2, m2, d2] = hasta.split('-').map(Number); edad = a2 - a1 - (m2 < m1 || (m2 === m1 && d2 < d1) ? 1 : 0) }
  const domicilio = [[f['1.47'], f['1.48'] && `N° ${f['1.48']}`].filter(Boolean).join(' '), f['1.46'], f['1.45']].filter(Boolean).join(', ') || f['2.6'] || ''
  const ciudad = String(empresa?.direccionLegal || '').split(',').pop().trim()
  return {
    [DATOS.NombreCompleto]: (p?.name || '').toUpperCase(), [DATOS.EstadoCivil]: f['1.29'] || '', [DATOS.Edad]: edad !== '' ? `${edad} AÑOS` : '',
    [DATOS.Domicilio]: domicilio.toUpperCase(), [DATOS.ProfesionOcupacion]: (p?.cargo || f['3.10'] || '').toUpperCase(),
    [DATOS.DocumentoIdentidad]: [f['1.11'] && `${f['1.11']}${f['1.13'] ? '-' + f['1.13'] : ''}`, f['1.12']].filter(Boolean).join(' '),
    [DATOS.FechaIngreso]: fechaDMA(f['3.25']),
    [DATOS.NombreEmpresa]: (empresa?.razonSocial || empresa?.nombre || '').toUpperCase(), [DATOS.RamaActividadEconomica]: (empresa?.rubro || '').toUpperCase(),
    [DATOS.DireccionEmpresa]: (empresa?.direccionLegal || '').toUpperCase(), [DATOS.Departamento]: ciudad,
    [DATOS.GerenteGeneral]: empresa?.representante || '.', [DATOS.CargoFirma]: empresa?.cargoRepresentante || 'Gerente General', [DATOS.EtiquetaTitulo]: 'FINIQUITO',
  }
}

function datosPromedio(meses) {
  const pc = promedioPorConcepto(meses)
  const d = {}
  meses.forEach((m, i) => { d[DATOS.Mes1 + i] = mesTxt(m.per); d[DATOS.Remuneracion1 + i] = pc.A[i]; d[DATOS.Retroactivo1 + i] = 0; d[DATOS.TotalMes1 + i] = pc.totales[i] })
  d[DATOS.TotalRemuneracionMeses] = pc.totalA
  d[DATOS.TotalRetroactivoMeses] = 0
  d[DATOS.TotalPromedio] = pc.total
  // Hasta 7 conceptos con nombre; si hay más, los últimos se juntan en «Otros conceptos».
  let B = pc.B
  if (B.length > 7) {
    const resto = B.slice(6)
    B = [...B.slice(0, 6), { c: 'Otros conceptos', meses: [0, 1, 2].map(i => r2(resto.reduce((a, x) => a + x.meses[i], 0))), total: r2(resto.reduce((a, x) => a + x.total, 0)) }]
  }
  B.forEach((x, i) => { const f = FILA_BONO[i]; d[f] = x.c; d[f + 1] = x.meses[0]; d[f + 2] = x.meses[1]; d[f + 3] = x.meses[2]; d[f + 4] = x.total })
  return d
}

function datosPago(pago, fecha) {
  const forma = pago?.forma || ''
  return {
    [DATOS.Efectivo]: forma === 'Efectivo' ? 'X' : '', [DATOS.Cheque]: forma && forma !== 'Efectivo' ? 'X' : '',
    [DATOS.EtiquetaCheque]: forma === 'Transferencia' ? 'TRANSFERENCIA' : 'CHEQUE', [DATOS.NumeroCheque]: pago?.cheque || '.', [DATOS.Banco]: pago?.banco || '',
    [DATOS.DiaRetiro]: fecha ? Number(fecha.slice(8, 10)) : '', [DATOS.MesRetiro]: fecha ? MES[Number(fecha.slice(5, 7)) - 1].toUpperCase() : '', [DATOS.AnioRetiro]: fecha ? Number(fecha.slice(0, 4)) : '',
  }
}

const textoQuinquenio = q => `Pago de adelanto de beneficios de ${fechaDMA(q.desde)} a ${fechaDMA(q.hasta)}, Bs ${bs(q.monto)}`

/* EL FINIQUITO → «Datos». `fin` es el de `calcularFiniquito` (o el congelado al aprobar). */
export function datosFiniquito({ retiro, persona, fin, empresa, cobrados = [], nombreMotivo }) {
  const d = { ...datosPersona(persona, empresa, retiro.fechaRetiro), ...datosPromedio(fin.meses) }
  const t = fin.tiempo || { a: 0, m: 0, d: 0 }
  const pi = fin.periodoIndem || t
  const indem = fin.lineas.find(l => l.k === 'indem') || { monto: 0 }
  const bruto = indem.bruto ?? indem.monto
  const restar = indem.restar || 0
  const base = fin.base || 360
  const prom = fin.promedio
  const desdeIndem = fin.ultimoQuinquenio && fin.metodo === 'A' ? masUnDia(fin.ultimoQuinquenio.hasta) : persona?.ficha?.['3.25']
  Object.assign(d, {
    [DATOS.FechaRetiro]: fechaDMA(retiro.fechaRetiro), [DATOS.MotivoRetiro]: nombreMotivo ? `${nombreMotivo(retiro.motivo)}.` : String(retiro.motivo),
    [DATOS.RemuneracionMensual]: prom, [DATOS.PromedioIndemnizable]: prom,
    [DATOS.AnosTrabajados]: t.a, [DATOS.MesesTrabajados]: t.m, [DATOS.DiasTrabajados]: t.d,
    [DATOS.Desahucio]: fin.lineas.find(l => l.k === 'desahucio')?.monto || '',
    [DATOS.PeriodoIndemnizacion]: indem.monto || restar ? `del ${fechaLarga(desdeIndem)}  al  ${fechaLarga(retiro.fechaRetiro)}` : '',
  })
  if (indem.monto || restar) {
    Object.assign(d, {
      [DATOS.TiempoTrabajadoAnos]: pi.a, [DATOS.TiempoTrabajadoMeses]: pi.m, [DATOS.TiempoTrabajadoDias]: pi.d,
      [DATOS.MontoTrabajadoAnos]: r2(prom * pi.a), [DATOS.MontoTrabajadoMeses]: r2(prom / 12 * pi.m), [DATOS.MontoTrabajadoDias]: r2(prom / base * pi.d), [DATOS.TotalMontoTrabajado]: r2(bruto),
    })
  }
  const ag = fin.lineas.find(l => l.k === 'aguinaldo')
  if (ag?.monto) Object.assign(d, { [DATOS.AniosAguinaldo]: ag.tiempo?.a || 0, [DATOS.MesesAguinaldo]: ag.tiempo?.m || 0, [DATOS.DiasAguinaldo]: ag.tiempo?.d || 0, [DATOS.MontoAguinaldo]: ag.monto })
  const vac = fin.lineas.find(l => l.k === 'vacacion')
  if (vac?.monto) Object.assign(d, { [DATOS.AniosVacaciones]: 0, [DATOS.MesesVacaciones]: 0, [DATOS.DiasVacaciones]: vac.dias, [DATOS.MontoVacaciones]: vac.monto })
  const otros = fin.lineas.filter(l => l.k === 'otro')
  if (otros[0]) Object.assign(d, { [DATOS.OtrosBeneficios1]: otros[0].t, [DATOS.MontoOtrosBeneficios1]: otros[0].monto })
  if (otros[1]) Object.assign(d, { [DATOS.OtrosBeneficios2]: otros[1].t, [DATOS.MontoOtrosBeneficios2]: otros[1].monto })
  if (otros.length > 2) Object.assign(d, { [DATOS.OtrosBeneficios]: otros.slice(2).map(o => o.t).join(', '), [DATOS.MontoOtrosBeneficios]: r2(otros.slice(2).reduce((a, o) => a + o.monto, 0)) })
  const ult = fin.lineas.find(l => l.k === 'ultimoMes')
  if (ult) Object.assign(d, { [DATOS.GestionDiasTrabajados]: Number(retiro.fechaRetiro.slice(0, 4)), [DATOS.DiasDiasTrabajados]: ult.dias, [DATOS.MontoDiasTrabajados]: ult.monto })
  // Con el método B, la indemnización va entera en D y lo cobrado en quinquenios, como deducción.
  d[DATOS.TotalBeneficiosSociales] = r2(fin.ingresos + restar)
  const ded = []
  for (const x of fin.descuentos) if (x.monto > 0) ded.push([x.k === 'rc' ? 'RC-IVA vacaciones pagadas' : x.t, x.monto])
  for (const q of cobrados) ded.push([textoQuinquenio(q), restar ? q.monto : ''])
  ded.slice(0, 5).forEach(([c, m], i) => { d[FILA_DEDUCCION[i]] = c; d[FILA_DEDUCCION[i] + 1] = m })
  Object.assign(d, { [DATOS.Saldo]: fin.aPagar, [DATOS.SaldoLiteral]: enLetras(fin.aPagar).toUpperCase(), ...datosPago(retiro.pago, retiro.pago?.fecha || retiro.fechaRetiro) })
  d[DATOS.Subtitulo] = ''
  d[DATOS.TextoPosteriorProfesionOcupacion] = ''
  return d
}

/* EL QUINQUENIO O EL ADELANTO → «Datos». */
export function datosQuinquenio({ q, persona, empresa, previos = [] }) {
  const adelanto = q.tipo === 'adelanto'
  const meses = (q.meses || []).map(m => ({ ...m }))
  const d = { ...datosPersona(persona, empresa, q.hasta), ...datosPromedio(meses) }
  const t = q.tiempo || (adelanto ? { a: 0, m: 0, d: 0 } : { a: 5, m: 0, d: 0 })
  const prom = q.promedio
  Object.assign(d, {
    [DATOS.FechaRetiro]: fechaDMA(q.hasta), [DATOS.MotivoRetiro]: adelanto ? 'Adelanto de indemnización' : 'Quinquenio',
    [DATOS.RemuneracionMensual]: prom, [DATOS.PromedioIndemnizable]: prom,
    [DATOS.AnosTrabajados]: t.a, [DATOS.MesesTrabajados]: t.m, [DATOS.DiasTrabajados]: t.d,
    [DATOS.PeriodoIndemnizacion]: `del ${fechaLarga(q.desde)}  al  ${fechaLarga(q.hasta)}`,
    [DATOS.TiempoTrabajadoAnos]: t.a, [DATOS.TiempoTrabajadoMeses]: t.m, [DATOS.TiempoTrabajadoDias]: t.d,
    [DATOS.MontoTrabajadoAnos]: r2(prom * t.a), [DATOS.MontoTrabajadoMeses]: r2(prom / 12 * t.m), [DATOS.MontoTrabajadoDias]: r2(prom / 360 * t.d), [DATOS.TotalMontoTrabajado]: q.monto,
    [DATOS.TotalBeneficiosSociales]: q.monto, [DATOS.Saldo]: q.monto, [DATOS.SaldoLiteral]: enLetras(q.monto).toUpperCase(),
    ...datosPago(q.pago, q.pago?.fecha || q.aprobado?.slice(0, 10) || q.carta),
    [DATOS.Subtitulo]: adelanto ? 'ADELANTO DE INDEMNIZACIÓN' : 'QUINQUENIO', [DATOS.TextoPosteriorProfesionOcupacion]: 'Sigue trabajando',
  })
  // Lo cobrado antes va como texto en las deducciones y no resta (así viene en el caso real).
  previos.slice(0, 5).forEach((x, i) => { d[FILA_DEDUCCION[i]] = textoQuinquenio(x); d[FILA_DEDUCCION[i] + 1] = '' })
  return d
}

const masUnDia = f => { const x = new Date(f + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10) }

/* ── EL EXCEL: leer la plantilla, llenar «Datos», calcular «FINIQUITO» y volver a armar el zip ── */
function leerZipGuardado(buf) {
  const v = new DataView(buf)
  const bytes = new Uint8Array(buf)
  const dec = new TextDecoder()
  const partes = []
  let i = 0
  while (i + 30 <= bytes.length && v.getUint32(i, true) === 0x04034b50) {
    const metodo = v.getUint16(i + 8, true)
    const tam = v.getUint32(i + 18, true)
    const ln = v.getUint16(i + 26, true)
    const le = v.getUint16(i + 28, true)
    const nombre = dec.decode(bytes.subarray(i + 30, i + 30 + ln))
    if (metodo !== 0) throw new Error(`La plantilla debe estar sin comprimir (${nombre})`)
    const ini = i + 30 + ln + le
    partes.push({ nombre, datos: bytes.slice(ini, ini + tam) })
    i = ini + tam
  }
  return partes
}

const xmlEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const xmlDes = s => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')
const celda = (ref, s, v) => {
  if (v === null || v === undefined || v === '') return `<c r="${ref}"${s}/>`
  if (typeof v === 'number') return `<c r="${ref}"${s}><v>${v}</v></c>`
  return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${xmlEsc(v)}</t></is></c>`
}

/* Las fórmulas de la plantilla son pocas y siempre de estas formas. */
function evaluar(f, B, vals) {
  let m
  const num = x => (typeof x === 'number' ? x : Number(x) || 0)
  if ((m = f.match(/^Datos!B(\d+)$/))) return B(+m[1])
  if ((m = f.match(/^UPPER\(Datos!B(\d+)\)$/))) return String(B(+m[1])).toUpperCase()
  if ((m = f.match(/^SUBSTITUTE\(Datos!B(\d+),"(.*?)","(.*?)"\)$/))) return String(B(+m[1])).split(m[2]).join(m[3])
  if ((m = f.match(/^IF\(LEN\(Datos!B(\d+)\)>0,(UPPER\()?Datos!B(\d+)\)?,""\)$/))) { if (String(B(+m[1])) === '') return ''; const x = B(+m[3]); return m[2] ? String(x).toUpperCase() : x }
  if ((m = f.match(/^IF\(Datos!B(\d+)>0,Datos!B(\d+),""\)$/))) return num(B(+m[1])) > 0 ? B(+m[2]) : ''
  if ((m = f.match(/^"\( "&IF\(LEN\(Datos!B(\d+)\)>0,Datos!B(\d+)," "\)&" \)"$/))) return `( ${String(B(+m[2])) || ' '} )`
  if ((m = f.match(/^SUM\(([A-Z0-9,]+)\)$/))) return r2(m[1].split(',').reduce((a, r) => a + num(vals[r]), 0))
  return null
}

export async function excelFormulario(datos, nombreArchivo) {
  const res = await fetch(`${import.meta.env.BASE_URL || '/'}plantillas/formulario-mteps.xlsx`)
  if (!res.ok) throw new Error('No se encontró la plantilla del formulario')
  const partes = leerZipGuardado(await res.arrayBuffer())
  const dec = new TextDecoder()
  const B = n => (datos[n] ?? '')
  const vals = {}
  for (const p of partes) {
    if (p.nombre === 'xl/worksheets/sheet2.xml') {
      const s = dec.decode(p.datos).replace(/<c r="B(\d+)"([^>]*?)(?:\/>|>.*?<\/c>)/gs, (todo, n, attrs) => {
        if (+n < 2) return todo
        const st = (attrs.match(/ s="\d+"/) || [''])[0]
        return celda(`B${n}`, st, datos[+n])
      })
      p.datos = s
    }
  }
  for (const p of partes) {
    if (p.nombre === 'xl/worksheets/sheet1.xml') {
      p.datos = dec.decode(p.datos).replace(/<c r="([A-Z]+\d+)"([^>]*)><f>(.*?)<\/f><\/c>/gs, (todo, ref, attrs, fx) => {
        const v = evaluar(xmlDes(fx), B, vals)
        if (v === null) return todo
        vals[ref] = v
        const a = attrs.replace(/ t="[^"]*"/, '')
        if (v === '' ) return `<c r="${ref}"${a} t="str"><f>${fx}</f><v></v></c>`
        if (typeof v === 'number') return `<c r="${ref}"${a}><f>${fx}</f><v>${v}</v></c>`
        return `<c r="${ref}"${a} t="str"><f>${fx}</f><v>${xmlEsc(v)}</v></c>`
      })
    }
  }
  const blob = zipPartes(partes.map(p => ({ nombre: p.nombre, contenido: p.datos })))
  descargarBlob(nombreArchivo, blob)
  return vals
}

/* ── EL PDF PARA FIRMAR: el mismo formulario en papel, tres copias (requisito 5) ── */
export function imprimirFormulario(datos, { copias = 3, titulo = 'Finiquito' } = {}) {
  const B = n => xmlEsc(datos[n] ?? '')
  const N = n => (datos[n] === '' || datos[n] == null ? '' : bs(datos[n]))
  const sub = datos[DATOS.Subtitulo]
  const bonos = FILA_BONO.map(f => (datos[f] ? `<tr><td class="l">${xmlEsc(String(datos[f]).toUpperCase())}</td><td class="r">${N(f + 1)}</td><td class="r">${N(f + 2)}</td><td class="r">${N(f + 3)}</td><td class="r b">${N(f + 4)}</td></tr>` : '')).join('')
  const ded = FILA_DEDUCCION.map(f => (datos[f] ? `<tr><td class="l">${B(f)}</td><td class="r">${N(f + 1)}</td></tr>` : '')).join('')
  const totalDed = FILA_DEDUCCION.reduce((a, f) => a + (Number(datos[f + 1]) || 0), 0)
  const hoja = `<section class="hoja">
    <div class="cab"><div class="esc">ESTADO PLURINACIONAL<br>DE BOLIVIA</div><h1>FINIQUITO</h1><div class="esc">MINISTERIO DE TRABAJO, EMPLEO<br>Y PREVISIÓN SOCIAL</div></div>
    <h2><span>I.- DATOS GENERALES</span>${sub ? `<b>${xmlEsc(sub)}</b>` : ''}</h2>
    <table>
      <tr><td class="l">RAZÓN SOCIAL O NOMBRE DE LA EMPRESA</td><td colspan="3" class="v">${B(DATOS.NombreEmpresa)}</td></tr>
      <tr><td class="l">RAMA DE ACTIVIDAD ECONÓMICA</td><td class="v">${B(DATOS.RamaActividadEconomica)}</td><td class="l">DOMICILIO</td><td class="v">${B(DATOS.DireccionEmpresa)}</td></tr>
      <tr><td class="l">NOMBRE DEL TRABAJADOR</td><td colspan="3" class="v b">${B(DATOS.NombreCompleto)}</td></tr>
      <tr><td class="l">ESTADO CIVIL</td><td class="v">${B(DATOS.EstadoCivil).toUpperCase()} · EDAD ${B(DATOS.Edad)}</td><td class="l">DOMICILIO</td><td class="v">${B(DATOS.Domicilio)}</td></tr>
      <tr><td class="l">PROFESIÓN U OCUPACIÓN</td><td colspan="3" class="v">${B(DATOS.ProfesionOcupacion)}${datos[DATOS.TextoPosteriorProfesionOcupacion] ? ` &nbsp; <i>${B(DATOS.TextoPosteriorProfesionOcupacion)}</i>` : ''}</td></tr>
      <tr><td class="l">C.I.</td><td class="v">${B(DATOS.DocumentoIdentidad)}</td><td class="l">FECHA DE INGRESO · RETIRO</td><td class="v">${B(DATOS.FechaIngreso)} · ${B(DATOS.FechaRetiro)}</td></tr>
      <tr><td class="l">MOTIVO DEL RETIRO</td><td class="v b">${B(DATOS.MotivoRetiro).toUpperCase()}</td><td class="l">REMUNERACIÓN MENSUAL</td><td class="v r">Bs ${N(DATOS.RemuneracionMensual)}</td></tr>
      <tr><td class="l">TIEMPO DE SERVICIO</td><td colspan="3" class="v">${B(DATOS.AnosTrabajados)} AÑOS · ${B(DATOS.MesesTrabajados)} MESES · ${B(DATOS.DiasTrabajados)} DÍAS</td></tr>
    </table>
    <h3>II.- LIQUIDACIÓN DE LA REMUNERACIÓN PROMEDIO INDEMNIZABLE EN BASE A LOS 3 ÚLTIMOS MESES</h3>
    <table>
      <tr class="th"><td class="l">A) MESES</td><td>${B(DATOS.Mes1)}</td><td>${B(DATOS.Mes2)}</td><td>${B(DATOS.Mes3)}</td><td>TOTALES</td></tr>
      <tr><td class="l">REMUNERACIÓN MENSUAL</td><td class="r">${N(DATOS.Remuneracion1)}</td><td class="r">${N(DATOS.Remuneracion2)}</td><td class="r">${N(DATOS.Remuneracion3)}</td><td class="r b">${N(DATOS.TotalRemuneracionMeses)}</td></tr>
      <tr><td class="l" colspan="5">B) OTROS CONCEPTOS PERCIBIDOS EN EL MES</td></tr>${bonos}
      <tr class="tot"><td class="l">TOTAL</td><td class="r">${N(DATOS.TotalMes1)}</td><td class="r">${N(DATOS.TotalMes2)}</td><td class="r">${N(DATOS.TotalMes3)}</td><td class="r">${N(DATOS.TotalPromedio)}</td></tr>
      <tr class="tot"><td class="l" colspan="4">III.- TOTAL REMUNERACIÓN PROMEDIO INDEMNIZABLE (A + B) DIVIDIDO ENTRE 3</td><td class="r">Bs ${N(DATOS.PromedioIndemnizable)}</td></tr>
    </table>
    <table>
      <tr><td class="l">C) DESAHUCIO TRES MESES (EN CASO DE RETIRO FORZOSO)</td><td></td><td class="r">${N(DATOS.Desahucio)}</td></tr>
      <tr><td class="l">D) INDEMNIZACIÓN POR TIEMPO DE TRABAJO: ${B(DATOS.PeriodoIndemnizacion)}</td><td>DE ${B(DATOS.TiempoTrabajadoAnos)} AÑOS · ${B(DATOS.TiempoTrabajadoMeses)} MESES · ${B(DATOS.TiempoTrabajadoDias)} DÍAS</td><td class="r">${N(DATOS.TotalMontoTrabajado)}</td></tr>
      <tr><td class="l">AGUINALDO DE NAVIDAD</td><td>${datos[DATOS.MontoAguinaldo] ? `DE ${B(DATOS.AniosAguinaldo)} AÑOS · ${B(DATOS.MesesAguinaldo)} MESES · ${B(DATOS.DiasAguinaldo)} DÍAS` : ''}</td><td class="r">${N(DATOS.MontoAguinaldo)}</td></tr>
      <tr><td class="l">AGUINALDO ESFUERZO POR BOLIVIA</td><td></td><td class="r"></td></tr>
      <tr><td class="l">VACACIÓN</td><td>${datos[DATOS.MontoVacaciones] ? `DE ${String(datos[DATOS.DiasVacaciones]).replace('.', ',')} DÍAS` : ''}</td><td class="r">${N(DATOS.MontoVacaciones)}</td></tr>
      <tr><td class="l">PRIMA LEGAL (SI CORRESPONDE)</td><td></td><td class="r"></td></tr>
      <tr><td class="l">OTROS ${B(DATOS.OtrosBeneficios1)}</td><td></td><td class="r">${N(DATOS.MontoOtrosBeneficios1)}</td></tr>
      <tr><td class="l">OTROS ${B(DATOS.OtrosBeneficios2)}</td><td></td><td class="r">${N(DATOS.MontoOtrosBeneficios2)}</td></tr>
      <tr><td class="l">OTROS ${B(DATOS.OtrosBeneficios)}</td><td></td><td class="r">${N(DATOS.MontoOtrosBeneficios)}</td></tr>
      <tr><td class="l">GESTIÓN ${B(DATOS.GestionDiasTrabajados)}</td><td>${datos[DATOS.DiasDiasTrabajados] ? `DE ${B(DATOS.DiasDiasTrabajados)} DÍAS` : ''}</td><td class="r">${N(DATOS.MontoDiasTrabajados)}</td></tr>
      <tr class="tot"><td class="l" colspan="2">IV.- TOTAL BENEFICIOS SOCIALES: C + D</td><td class="r">Bs ${N(DATOS.TotalBeneficiosSociales)}</td></tr>
    </table>
    <h3>E) DEDUCCIONES</h3>
    <table>${ded}<tr class="tot"><td class="l">TOTAL</td><td class="r">Bs ${bs(totalDed)}</td></tr></table>
    <table><tr class="tot"><td class="l">V.- IMPORTE LÍQUIDO A PAGAR: C + D − E =</td><td class="r">Bs ${N(DATOS.Saldo)}</td></tr></table>
    <p>FORMA DE PAGO: EFECTIVO ( ${B(DATOS.Efectivo) || ' '} ) &nbsp; ${B(DATOS.EtiquetaCheque)} ( ${B(DATOS.Cheque) || ' '} ) &nbsp; Nº ${B(DATOS.NumeroCheque)} &nbsp; C/BANCO ${B(DATOS.Banco)}</p>
    <p>IMPORTE DE LA SUMA CANCELADA: <b>${B(DATOS.SaldoLiteral)}</b></p>
    <p>YO <b>${B(DATOS.NombreCompleto)}</b>, MAYOR DE EDAD, CON C.I. Nº ${B(DATOS.DocumentoIdentidad)} DECLARO QUE EN LA FECHA RECIBO A MI ENTERA SATISFACCIÓN, EL IMPORTE DE BS. ${N(DATOS.Saldo)} POR CONCEPTO DE LA LIQUIDACIÓN DE MIS BENEFICIOS SOCIALES, DE CONFORMIDAD CON LA LEY GENERAL DEL TRABAJO, SU DECRETO REGLAMENTARIO Y DISPOSICIONES CONEXAS.</p>
    <p>LUGAR Y FECHA: ${B(DATOS.Departamento)}, ${B(DATOS.DiaRetiro)} DE ${B(DATOS.MesRetiro)} DE ${B(DATOS.AnioRetiro)}</p>
    <div class="firmas"><div>${B(DATOS.NombreCompleto)}<br>${B(DATOS.DocumentoIdentidad)}<span class="huella">huella</span></div><div>${B(DATOS.GerenteGeneral)}<br>${B(DATOS.CargoFirma)}</div></div>
    <div class="vobo"><span>Vo. Bo. MINISTERIO DE TRABAJO</span><span>SELLO</span></div>
    <div class="instr"><b>INSTRUCCIONES</b><ol>
      <li>En todos los casos en los cuales proceda el pago de beneficios sociales y que no estén comprendidos en el despido por las causales en el Art. 16 de la Ley General del Trabajo y el Art. 9 de su Reglamento, el Finiquito de contrato se suscribirá en el presente FORMULARIO.</li>
      <li>Los señores Directores, Jefes Departamentales e Inspectores Regionales, son los únicos funcionarios facultados para revisar y refrendar todo Finiquito de contrato de Trabajo, con cuya intervención alcanzará la correspondiente eficacia jurídica, en aplicación del Art. 22 de la Ley General del Trabajo.</li>
      <li>Las partes intervinientes en la suscripción del presente FINIQUITO, deberán acreditar su identidad personal con los documentos señalados por ley.</li>
      <li>Este Formulario no constituye Ley entre partes por su carácter esencialmente revisable, por lo tanto las cifras en él contenidas no causan estado ni revisten el sello de cosa juzgada.</li>
    </ol></div>
  </section>`
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${xmlEsc(titulo)}</title><style>
    @page { size: 216mm 330mm; margin: 10mm; }
    body { font-family: Arial, Helvetica, sans-serif; color: #111; margin: 0; font-size: 8.4pt; }
    .hoja { page-break-after: always; } .hoja:last-child { page-break-after: auto; }
    .cab { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; margin-bottom: 6px; }
    .cab .esc { font-size: 6.5pt; color: #333; } .cab .esc:last-child { text-align: right; }
    h1 { font-size: 15pt; letter-spacing: 4px; margin: 0; } h2 { display: flex; gap: 40px; font-size: 9pt; margin: 6px 0; border-bottom: 1.5px solid #000; padding-bottom: 3px; } h2 b { font-size: 11pt; }
    h3 { font-size: 8.4pt; margin: 8px 0 3px; }
    table { border-collapse: collapse; width: 100%; margin-bottom: 4px; } td { border: 1px solid #555; padding: 2.5px 5px; vertical-align: top; }
    td.l { font-weight: normal; } td.v { font-weight: bold; } td.r { text-align: right; white-space: nowrap; } .b { font-weight: bold; } tr.tot td { font-weight: bold; } tr.th td { font-weight: bold; text-align: center; background: #f2f2f2; }
    p { margin: 5px 0; line-height: 1.45; }
    .firmas { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-top: 46px; text-align: center; } .firmas div { border-top: 1px solid #000; padding-top: 4px; position: relative; }
    .huella { position: absolute; left: 6px; top: -60px; width: 50px; height: 58px; border: 1px dashed #999; font-size: 6pt; color: #999; display: grid; place-items: center; }
    .vobo { display: flex; justify-content: space-between; margin-top: 46px; } .vobo span { border-top: 1px solid #000; padding: 4px 30px 0; }
    .instr { border: 1px solid #000; padding: 6px 8px; margin-top: 18px; font-size: 6.8pt; } .instr ol { margin: 4px 0 0 14px; padding: 0; }
  </style></head><body>${Array.from({ length: copias }, () => hoja).join('')}</body></html>`
  const marco = document.createElement('iframe')
  marco.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;'
  document.body.appendChild(marco)
  const doc = marco.contentWindow.document
  doc.open(); doc.write(html); doc.close()
  setTimeout(() => { marco.contentWindow.focus(); marco.contentWindow.print(); setTimeout(() => marco.remove(), 60000) }, 250)
}

/* EL NOMBRE DEL ARCHIVO: Finiquito_Rojas-Mendez-Daniela_2026-12-12.xlsx */
export function nombreArchivo(tipo, persona, fecha, ext = 'xlsx') {
  const f = persona?.ficha || {}
  const partes = [f['1.4'], f['1.5'], f['1.1']].filter(Boolean)
  const nombre = (partes.length ? partes : String(persona?.name || 'persona').split(' ')).join('-')
    .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9-]/g, '')
  return `${tipo}_${nombre}_${fecha}.${ext}`
}
