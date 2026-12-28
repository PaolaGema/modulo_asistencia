/* LAS COLUMNAS DE LA HOJA DE REVISIÓN.

   La revisión de la planilla es una hoja: una fila por persona y una columna por concepto, como
   un Excel (pedido de Israel sobre la propuesta D, 05/10/2026). Acá vive qué columnas hay, de
   dónde sale cada valor y cómo se explica.

   Cada columna:
     k   llave          l    encabezado          g    grupo (el color de arriba)
     ovt va a la planilla del Ministerio (las 46 columnas oficiales, libro D-01)
     n   numérica (se alinea a la derecha y se suma)   ent  entera (días, horas, años)
     c   calculada (se pinta en azul)
     v   (fila, p) → el valor. `null` es «falta en la ficha»; '' o undefined, vacío.
     f   (fila, p) → de dónde sale el número, para la barra de fórmula
     ojo (fila, p) → una observación: la celda se pinta en ámbar
     falta          por qué falta, cuando el valor es null (texto, o (fila, p) → texto)

   La fila es lo que devuelve `calcularFila` más `ub` (la ubicación en la estructura) y `f`
   (la ficha). Los parámetros del mes llegan en `p`. */

// El mismo redondeo que el cálculo (`redondeo.js`): el medio centavo para arriba.
export { redondear as r2 } from './redondeo'
import { redondear as r2 } from './redondeo'
const bs = n => (n ?? 0).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const ufv5 = n => Number(n).toLocaleString('es-ES', { minimumFractionDigits: 5, maximumFractionDigits: 5 })
const fecha = iso => (/^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? iso.split('-').reverse().join('/') : '')
const siNo = v => (v === 'si' ? 'Sí' : v === 'no' ? 'No' : '')
const TIPO_DOC = { 'Documento nacional de identidad': 'CI', 'Pasaporte': 'Pasaporte', 'Carnet de extranjero': 'Carnet de extranjero' }

export const GRUPOS = {
  id: { t: 'Identificación', color: '#475569' },
  vin: { t: 'Vínculo y afiliación', color: '#0e7490' },
  ubi: { t: 'Ubicación', color: '#4f46e5' },
  tie: { t: 'Tiempo', color: '#7c3aed' },
  hab: { t: 'Haberes', color: '#0C2D40' },
  des: { t: 'Descuentos', color: '#b45309' },
  pat: { t: 'Aportes patronales', color: '#be185d' },
  res: { t: 'Resultado', color: '#00875A' },
}

/* EL DESGLOSE DE LA GESTORA: lo calcula `aporteGestora`, cada componente sobre su base (la
   topada o el total ganado entero) y con el redondeo ya repartido.

   Una planilla APROBADA antes del 06/10/2026 congeló sus filas sin ese desglose: se rehace como
   se calculó entonces —todo sobre la base topada— para que se siga viendo tal como se aprobó. */
export function componentesGestora(r, p) {
  const comps = p.componentesGestora || []
  if (!r.datos?.aportaGestora || !comps.length) return comps.map(() => 0)
  if (r.partesGestora?.length) return r.partesGestora.map(x => x.monto)
  const montos = comps.map(c => r2(r.base * c.pct / 100))
  montos[montos.length - 1] = r2(r.gestora - montos.slice(0, -1).reduce((a, b) => a + b, 0))
  return montos
}

/* La suma de los porcentajes que llevan tope (o los que no), para escribir la fórmula. */
/* Las partes de la Gestora como se suman (16/12/2026): cada una redondeada al centavo y el total es
   su suma, así que puede dar un centavo distinto de «total ganado × 12,71 %». */
const partesTxt = r => (r.partesGestora || []).filter(x => !x.sinCobrar).map(x => bs(x.monto)).join(' + ')
const pctTxt = (p, conTope) => String(Math.round((p.componentesGestora || []).filter(c => c.conTope === conTope).reduce((a, c) => a + c.pct, 0) * 100) / 100).replace('.', ',')

const enCalculo = fn => (r, p) => (r.sinCalculo ? undefined : fn(r, p))
const cero = enCalculo(() => 0)
const novedad = () => 'Novedades del mes: llegan con el módulo de Asistencia o se cargan a mano'

/* LOS BONOS DE LA EMPRESA DE UNA COLUMNA (Etapa 2): la suma, y en la barra de fórmula cada bono
   con su cuenta. Una planilla aprobada antes de los bonos no los tiene: sale 0. */
const bonosDe = col => r => (r.bonosEmpresa || []).filter(x => x.columna === col)
const formulaBonos = col => r => {
  const lista = bonosDe(col)(r)
  // «Bono producción» solo trae algo en planillas aprobadas antes del 19/10/2026.
  if (!lista.length && col === 'bp') return 'Columna fija de la planilla del Ministerio: va en 0. Los bonos de la empresa van a «Otros bonos y pagos»'
  if (!lista.length) return 'No tiene bonos de la empresa (Bonos › Bonos de la empresa)'
  return lista.map(x => `${x.nombre}: ${x.formula}`).join(' · ')
}
const ojoBonos = col => r => {
  const p = bonosDe(col)(r).filter(x => x.pendiente)
  return p.length > 0 && `${p.map(x => x.nombre).join(', ')}: ${p[0].pendiente === 'falta' ? 'falta cargar el monto del mes' : 'el monto del mes todavía no está aceptado'}`
}

/* La cuenta de los descuentos de la empresa: cada uno con lo programado y, si el tope lo cortó,
   lo aplicado y lo que queda para el mes siguiente. */
function formulaEmpresa(lista, r) {
  if (!lista.length) return 'No tiene descuentos de la empresa este mes'
  const partes = lista.map(x => (x.pendiente > 0 ? `${x.nombre}: ${bs(x.programado)} → tope → ${bs(x.aplicado)} (quedan ${bs(x.pendiente)} para el mes siguiente)` : `${x.nombre}: ${bs(x.aplicado)}`))
  const total = lista.reduce((a, x) => a + x.aplicado, 0)
  return `${partes.join(' + ')} = ${bs(total)}${r?.topeDesc != null && lista.some(x => x.pendiente > 0) ? ` · tope del mes: Bs ${bs(r.topeDesc)}` : ''}`
}
const ojoEmpresa = r => {
  const pend = (r.descEmpresa || []).filter(x => x.pendiente > 0)
  if (pend.length) return `Pasa el tope: quedan Bs ${bs(pend.reduce((a, x) => a + x.pendiente, 0))} para el mes siguiente`
  const sin = (r.descEmpresa || []).find(x => x.pendienteCarga)
  return sin && `${sin.nombre}: ${sin.formula}`
}

/* UNA COLUMNA POR CATEGORÍA de descuento de la empresa, con las del mes (las de la planilla, que
   guarda sus categorías con `p`). La hoja muestra solo las que tienen montos. */
export function columnasDeCategorias(p) {
  return (p?.categoriasDesc || []).map(c => ({
    k: `dc:${c.id}`, l: c.nombre, g: 'des', n: 1, c: 1, cat: c.id,
    v: enCalculo(r => r.porCategoria?.[c.id] ?? 0),
    f: r => formulaEmpresa((r.descEmpresa || []).filter(x => x.categoria === c.id), r),
    ojo: r => { const x = (r.descEmpresa || []).filter(y => y.categoria === c.id && y.pendiente > 0); return x.length > 0 && `Topado: quedan Bs ${bs(x.reduce((a, y) => a + y.pendiente, 0))} para el mes siguiente` },
  }))
}

export const COLUMNAS = [
  // ── Identificación ──
  { k: 'tipoDoc', l: 'Tipo de documento', g: 'id', ovt: 1, v: r => TIPO_DOC[r.f['1.10']] || r.f['1.10'] || null, falta: 'La ficha no tiene el tipo de documento' },
  { k: 'doc', l: 'Número de documento', g: 'id', ovt: 1, v: r => (r.f['1.11'] ? r.f['1.11'] + (r.f['1.13'] ? '-' + r.f['1.13'] : '') : null), falta: 'La ficha no tiene el número de documento' },
  { k: 'exp', l: 'Expedido', g: 'id', ovt: 1, v: r => (r.f['1.10'] === 'Documento nacional de identidad' ? r.f['1.12'] || null : ''), vacio: 'Solo el documento nacional lleva extensión', falta: 'Falta la extensión del documento' },
  { k: 'nac', l: 'Fecha de nacimiento', g: 'id', ovt: 1, v: r => fecha(r.f['1.21']) || null, falta: 'La ficha no tiene la fecha de nacimiento' },
  { k: 'apP', l: 'Apellido paterno', g: 'id', ovt: 1, v: r => r.f['1.4'] || '' },
  { k: 'apM', l: 'Apellido materno', g: 'id', ovt: 1, v: r => r.f['1.5'] || '' },
  { k: 'nom', l: 'Nombres', g: 'id', ovt: 1, v: r => [r.f['1.1'], r.f['1.2'], r.f['1.3']].filter(Boolean).join(' ') || null, falta: 'La ficha no tiene los nombres' },
  { k: 'nacio', l: 'País de nacionalidad', g: 'id', ovt: 1, v: r => (r.f['1.24'] === 'si' ? 'Bolivia' : r.f['1.25'] || null), falta: 'La ficha no tiene la nacionalidad' },
  { k: 'sexo', l: 'Sexo', g: 'id', ovt: 1, v: r => r.f['1.27']?.[0] || null, falta: 'La ficha no tiene el sexo' },
  { k: 'jub', l: 'Jubilado', g: 'id', ovt: 1, v: r => siNo(r.f['3.48']) || 'No' },
  { k: 'aporta', l: '¿Aporta a la Gestora?', g: 'id', ovt: 1, v: r => siNo(r.f['3.43']) || 'No' },
  { k: 'disc', l: 'Persona con discapacidad', g: 'id', ovt: 1, v: r => siNo(r.f['1.60']) || 'No' },
  { k: 'tutor', l: 'Tutor de persona con discapacidad', g: 'id', ovt: 1, v: r => siNo(r.f['1.62']) || 'No' },

  // ── Vínculo y afiliación ──
  { k: 'ingreso', l: 'Fecha de ingreso', g: 'vin', ovt: 1, v: r => fecha(r.f['3.25']) || null, falta: 'La ficha no tiene la fecha de ingreso' },
  { k: 'retiro', l: 'Fecha de retiro', g: 'vin', ovt: 1, v: () => '', vacio: 'Sin retiro este mes' },
  { k: 'motivo', l: 'Motivo de retiro', g: 'vin', ovt: 1, v: () => '', vacio: 'Sin retiro este mes' },
  /* La caja de salud: la de la ficha, leída por su código oficial en Parámetros › Entidades. */
  { k: 'caja', l: 'Caja de salud', g: 'vin', ovt: 1,
    v: r => (r.f['3.49'] === 'no' ? '' : r.caja ? `${r.caja.codigo} · ${r.caja.nombre}` : null),
    vacio: 'No aplica caja de salud (ficha)',
    falta: r => (r.f['3.50'] ? `La ficha dice «${r.f['3.50']}», que no está en Parámetros › Entidades` : 'La ficha no dice a qué caja de salud está afiliado'),
    ojo: r => r.caja?.estado === 'inactiva' && 'Esa caja está inactiva en Parámetros › Entidades',
    f: r => `Ficha › Datos de Caja de Salud › Caja de salud: código ${r.caja.codigo}, el del instructivo del Ministerio` },
  { k: 'afp', l: 'Gestora (AFP)', g: 'vin', ovt: 1, v: r => (r.f['3.43'] === 'si' ? r.f['3.44'] || null : ''), vacio: 'No aporta a la Gestora', falta: 'La ficha no dice a qué Gestora aporta' },
  { k: 'nua', l: 'NUA / CUA', g: 'vin', ovt: 1, v: r => r.f['3.45'] || '' },
  /* La sucursal de la Gestora no va a la planilla del Ministerio: es para la declaración de
     pensiones. Se lee igual que la del Ministerio, por el código de Parámetros › Entidades. */
  { k: 'sucGst', l: 'Sucursal Gestora', g: 'vin',
    v: r => (r.f['3.43'] !== 'si' ? '' : r.gst ? `${r.gst.codigo} · ${r.gst.nombre}` : null),
    vacio: 'No aporta a la Gestora',
    falta: r => (r.f['3.46'] ? `La ficha dice «${r.f['3.46']}», que no está en Parámetros › Entidades` : 'La ficha no tiene la «Sucursal Gestora»'),
    ojo: r => r.gst?.estado === 'inactiva' && 'Esa sucursal está inactiva en Parámetros › Entidades',
    f: r => `Ficha › Datos de Gestora Pública › Sucursal Gestora: código ${r.gst.codigo}, como está en Parámetros › Entidades` },
  /* LA SUCURSAL ANTE EL MINISTERIO: la que la ficha eligió en «Sucursal OVT» (3.55), leída por su
     código en Remuneración › Parámetros › Entidades. Al Ministerio va el código. */
  { k: 'sucOvt', l: 'Sucursal (código)', g: 'vin', ovt: 1,
    v: r => (r.ovt ? `${r.ovt.codigo} · ${r.ovt.nombre}` : null),
    falta: r => (r.f['3.55'] ? `La ficha dice «${r.f['3.55']}», que ya no está en Parámetros › Entidades` : 'La ficha no tiene la «Sucursal OVT»'),
    ojo: r => r.ovt?.estado === 'inactiva' && 'Esa sucursal está inactiva en Parámetros › Entidades',
    f: r => `Ficha › Datos del Ministerio de Trabajo › Sucursal OVT: código ${r.ovt.codigo}, como está en Parámetros › Entidades` },
  /* LA CLASIFICACIÓN LABORAL ES DE LA EMPRESA, no de la persona: sale de Parámetros › Generales
     y es la misma para todos. Es opcional para el Ministerio, así que sin configurar queda vacía. */
  { k: 'clasif', l: 'Clasificación laboral', g: 'vin', ovt: 1,
    v: (r, p) => (p.clasificacion ? `${p.clasificacion.codigo} · ${p.clasificacion.nombre}` : ''),
    vacio: 'La empresa todavía no configuró su clasificación laboral (Parámetros › Generales). Es opcional para el Ministerio',
    f: (r, p) => `Parámetros › Generales › Clasificación laboral de la empresa: código ${p.clasificacion.codigo}, igual para todos` },
  { k: 'cargo', l: 'Cargo', g: 'vin', ovt: 1, v: r => r.persona.cargo || null, falta: 'Sin cargo' },
  { k: 'modal', l: 'Modalidad de contrato', g: 'vin', ovt: 1, v: r => r.f['3.32'] || null, falta: 'La ficha no tiene la modalidad de contrato' },
  { k: 'tipoC', l: 'Tipo de contrato', g: 'vin', ovt: 1, v: r => r.f['3.33'] || null, falta: 'La ficha no tiene el tipo de contrato' },

  // ── Ubicación (de la estructura de Organización: son los filtros) ──
  { k: 'regional', l: 'Regional', g: 'ubi', v: r => r.ub.nombres.regional, vacio: 'La ficha no dice la regional', f: r => (r.ub.regional && !r.f['3.7'] ? `Deducida: la regional de «${r.ub.nombres.sucursal}»` : 'Ficha › Información organizacional › Región') },
  { k: 'sucursal', l: 'Sucursal', g: 'ubi', v: r => r.ub.nombres.sucursal, vacio: 'La ficha no dice la sucursal' },
  { k: 'centro', l: 'Centro de trabajo', g: 'ubi', v: r => r.ub.nombres.centro, vacio: 'Trabaja en la sucursal, sin centro propio' },
  { k: 'negocio', l: 'Unidad de negocio', g: 'ubi', v: r => r.ub.nombres.negocio, vacio: 'La ficha no dice la unidad de negocio' },
  { k: 'unidad', l: 'Unidad organizacional', g: 'ubi', v: r => r.ub.nombres.unidad, vacio: 'La ficha no dice la unidad organizacional' },

  // ── Tiempo ──
  { k: 'dias', l: 'Días pagados', g: 'tie', ovt: 1, n: 1, ent: 1, v: r => r.dias,
    ojo: (r, p) => r.dias < p.diasMes && r.f['3.25']?.slice(0, 7) === p.fin.slice(0, 7) && `Ingresó el ${fecha(r.f['3.25'])}: le tocan ${r.dias} días`,
    f: (r, p) => (r.f['3.25']?.slice(0, 7) === p.fin.slice(0, 7)
      ? `${p.diasMes} − ${Number(r.f['3.25'].slice(8))} + 1 = ${r.dias} (ingresó el ${fecha(r.f['3.25'])}, mes de ${p.diasMes} días)`
      : r.dias < p.diasMes ? `Corregido a mano: ${r.dias} de ${p.diasMes}` : `Mes completo, base de ${p.diasMes} días`) },
  { k: 'horas', l: 'Horas pagadas', g: 'tie', ovt: 1, n: 1, ent: 1, v: r => Number(r.f['3.99']) || 8,
    ojo: r => !Number(r.f['3.99']) && 'La ficha no trae la jornada diaria: se asumen 8 horas',
    f: r => (Number(r.f['3.99']) ? 'Ficha › Asistencia › Horas de trabajo por día' : 'Supuesto: 8 horas (la ficha no lo dice)') },

  // ── Haberes ──
  /* Debajo del mínimo: se avisa sin bloquear (decisión de Israel, 06/10/2026), pero antes de aprobar
     y no solo en la salida del Ministerio, que es la que lo rechaza (prueba por capas, 13/11). */
  { k: 'haber', l: 'Haber básico', g: 'hab', n: 1, v: r => r.haber ?? null, falta: 'La ficha no tiene haber básico', f: () => 'Ficha › Remuneración › Haber básico (el del contrato)',
    ojo: (r, p) => (r.haber && p.smn && r.haber < p.smn ? `gana menos que el salario mínimo (Bs ${bs(r.haber)} y el mínimo es Bs ${bs(p.smn)}): la OVT no lo acepta` : null) },
  /* El ganado es lo que va a la columna «Haber básico» de la planilla del Ministerio: por eso la
     marca OVT está acá y no en la de arriba (reunión del 05/10/2026). */
  { k: 'hg', l: 'Haber ganado', g: 'hab', ovt: 1, n: 1, c: 1, v: enCalculo(r => r.haberGanado),
    f: (r, p) => `${bs(r.haber)} ÷ ${p.diasMes} × ${r.dias} días = ${bs(r.haberGanado)} · es el «Haber básico» de la planilla del Ministerio` },
  { k: 'anios', l: 'Años de antigüedad', g: 'hab', n: 1, ent: 1, c: 1, v: enCalculo(r => r.anios ?? ''), f: (r, p) => `Desde el ${fecha(r.f['3.25'])} hasta el ${fecha(p.fin)}, año de ${p.baseAnio} días` },
  { k: 'bono', l: 'Bono de antigüedad', g: 'hab', ovt: 1, n: 1, c: 1, v: enCalculo(r => r.bono),
    f: (r, p) => (!r.datos.sujetoBono ? 'No está sujeto a bono (ficha)' : r.pctBono ? `${p.multiplicador} × ${bs(p.smn)} × ${r.pctBono} % (tramo de ${r.anios} años) = ${bs(r.bono)}` : 'Menos de 2 años: todavía sin bono') },
  /* LAS HORAS DEL MES (23/11/2026, Novedades): se cargan en el paso 2 y Souly pone los montos.
     «Horas extra» de la OVT lleva todas, también las de noche; su monto, solo las de día (como la
     planilla de junio de Pío Rico). Las de noche, en «Horas recargo nocturno» con su monto. */
  { k: 'he', l: 'Horas extra', g: 'hab', ovt: 1, n: 1, ent: 1, v: enCalculo(r => r.novedades?.ovt.he || 0),
    f: r => (r.novedades?.ovt.he ? `${r.novedades.q.he} de hora extra + ${r.novedades.q.hen} con recargo nocturno (Novedades)` : 'Sin horas extra este mes (Novedades)') },
  { k: 'mhe', l: 'Monto horas extra', g: 'hab', ovt: 1, n: 1, v: enCalculo(r => r.novedades?.ovt.mhe || 0),
    f: r => r.novedades?.ingresos.find(x => x.k === 'he')?.formula?.concat(` = ${bs(r.novedades.ovt.mhe)}`) || 'Sin horas extra este mes (Novedades)' },
  { k: 'hrn', l: 'Horas recargo nocturno', g: 'hab', ovt: 1, n: 1, ent: 1, v: enCalculo(r => r.novedades?.ovt.hrn || 0),
    f: () => 'Las horas extra hechas de noche (Novedades › Hora extra con recargo nocturno)' },
  { k: 'mrn', l: 'Monto horas extra nocturnas', g: 'hab', ovt: 1, n: 1, v: enCalculo(r => r.novedades?.ovt.mrn || 0),
    f: r => r.novedades?.ingresos.find(x => x.k === 'hen')?.formula?.concat(` = ${bs(r.novedades.ovt.mrn)}`) || 'Sin horas extra de noche (Novedades)' },
  { k: 'hed', l: 'Horas extra dominicales', g: 'hab', ovt: 1, n: 1, ent: 1, v: enCalculo(r => r.novedades?.ovt.hed || 0),
    f: () => 'Las horas trabajadas en domingo (Novedades › Domingo)' },
  { k: 'mhed', l: 'Monto horas extra dominicales', g: 'hab', ovt: 1, n: 1, v: enCalculo(r => r.novedades?.ovt.mhed || 0),
    f: r => r.novedades?.ingresos.find(x => x.k === 'dom')?.formula?.concat(` = ${bs(r.novedades.ovt.mhed)}`) || 'Sin domingos este mes (Novedades)' },
  { k: 'rnj', l: 'Recargo nocturno de la jornada', g: 'hab', n: 1, c: 1, v: enCalculo(r => r.novedades?.ovt.rnJornada || 0),
    f: r => r.novedades?.ingresos.find(x => x.k === 'rn')?.formula?.concat(` = ${bs(r.novedades.ovt.rnJornada)} · la OVT no tiene columna: va a «Otros bonos y pagos»`) || 'Sin horas de noche en su jornada (Novedades)' },
  { k: 'dt', l: 'Domingos trabajados', g: 'hab', ovt: 1, n: 1, ent: 1, v: cero, f: novedad },
  { k: 'mdt', l: 'Monto domingo trabajado', g: 'hab', ovt: 1, n: 1, v: cero, f: novedad },
  { k: 'nd', l: 'Nro. dominicales', g: 'hab', ovt: 1, n: 1, ent: 1, v: cero, f: novedad },
  { k: 'sd', l: 'Salario dominical', g: 'hab', ovt: 1, n: 1, v: cero, f: novedad },
  { k: 'bp', l: 'Bono producción', g: 'hab', ovt: 1, n: 1, c: 1, v: enCalculo(r => r.bonoProduccion ?? 0), f: formulaBonos('bp'), ojo: ojoBonos('bp') },
  { k: 'sf', l: 'Subsidio frontera', g: 'hab', ovt: 1, n: 1, v: cero, f: novedad },
  { k: 'ob', l: 'Otros bonos y pagos', g: 'hab', ovt: 1, n: 1, c: 1, v: enCalculo(r => r.otrosBonos ?? 0), f: formulaBonos('ob'), ojo: ojoBonos('ob') },
  { k: 'tg', l: 'Total ganado', g: 'hab', n: 1, c: 1, fuerte: 1, v: enCalculo(r => r.totalGanado),
    f: r => (r.novIngresos
      ? `${bs(r.haberGanado)} haber ganado + ${bs(r.bono)} bono de antigüedad${r.bonosEmpresaTotal ? ` + ${bs(r.bonosEmpresaTotal)} bonos de la empresa` : ''} + ${bs(r.novIngresos)} de horas (Novedades) = ${bs(r.totalGanado)}`
      : r.bonosEmpresaTotal
      ? `${bs(r.haberGanado)} haber ganado + ${bs(r.bono)} bono de antigüedad + ${bs(r.bonosEmpresaTotal)} bonos de la empresa = ${bs(r.totalGanado)}`
      : `${bs(r.haberGanado)} haber ganado + ${bs(r.bono)} bono = ${bs(r.totalGanado)}`) },

  // ── Descuentos ──
  ...[0, 1, 2, 3].map(i => ({
    k: `gc${i}`, g: 'des', n: 1, c: 1, comp: i,
    l: p => (p.componentesGestora?.[i] ? `Gestora · ${p.componentesGestora[i].nombre.toLowerCase()} ${String(p.componentesGestora[i].pct).replace('.', ',')} %` : `Gestora · componente ${i + 1}`),
    v: enCalculo((r, p) => componentesGestora(r, p)[i] ?? 0),
    f: (r, p) => (!r.datos.aportaGestora ? 'No aporta a la Gestora'
      : r.partesGestora?.[i]?.sinCobrar ? `No se cobra: ${r.aporteEspecial?.texto?.toLowerCase() || 'aporte especial'} (Planilla de sueldos › Aportes especiales)`
      : !r.partesGestora?.length ? `${bs(r.base)} × ${String(p.componentesGestora[i].pct).replace('.', ',')} % = ${bs(componentesGestora(r, p)[i])} (aprobada con el tope sobre los cuatro componentes)`
      : `${bs(r.partesGestora[i].base)} × ${String(p.componentesGestora[i].pct).replace('.', ',')} % = ${bs(componentesGestora(r, p)[i])}${r.partesGestora[i].conTope ? (r.totalGanado > p.techo ? ` · con tope: ${p.tope} mínimos = Bs ${bs(p.techo)}` : ' · lleva tope, no lo alcanza') : ' · sin tope: sobre todo el total ganado'}`),
  })),
  { k: 'gestora', l: p => `Aporte a la Gestora (${String(p.tasaGestora).replace('.', ',')} %)`, g: 'des', ovt: 1, n: 1, c: 1, fuerte: 1, v: enCalculo(r => r.gestora),
    ojo: r => !r.aporteEspecial && r.f['3.48'] === 'si' && r.f['3.43'] !== 'si' && 'Jubilado guardado a la antigua (no afiliado): en su ficha marque «¿Está afiliado?» Sí y «Decidió no aportar» (14/12/2026)',
    f: (r, p) => (!r.datos.aportaGestora ? 'No aporta a la Gestora (ficha)'
      : r.aporteEspecial ? `Aportes especiales · ${r.aporteEspecial.texto}: paga ${String(r.aporteEspecial.tasa).replace('.', ',')} % (${r.partesGestora.filter(x => !x.sinCobrar).map(x => bs(x.monto)).join(' + ')}) = ${bs(r.gestora)}`
      : !r.partesGestora ? `${bs(r.base)} × ${String(p.tasaGestora).replace('.', ',')} % = ${bs(r.gestora)} (aprobada con el tope sobre todo el 12,71 %)`
      : r.totalGanado > p.techo
        ? `${bs(p.techo)} (tope de ${p.tope} mínimos) × ${pctTxt(p, true)} % + ${bs(r.totalGanado)} × ${pctTxt(p, false)} %: ${partesTxt(r)} = ${bs(r.gestora)} (cada parte redondeada al centavo)`
        : `${bs(r.totalGanado)} × ${String(p.tasaGestora).replace('.', ',')} %: ${partesTxt(r)} = ${bs(r.gestora)} (cada parte redondeada al centavo) · no alcanza el tope de Bs ${bs(p.techo)}`) },
  { k: 'solidario', l: 'Aporte Nacional Solidario', g: 'des', n: 1, c: 1, v: enCalculo(r => r.solidario),
    f: r => (r.solidario ? `Por tramos sobre lo que pasa de Bs 13.000, sobre todo el total ganado (${bs(r.totalGanado)}, sin tope) = ${bs(r.solidario)}` : r.datos.aportaGestora ? 'Gana menos de Bs 13.000' : 'No aporta a la Gestora') },
  { k: 'otrosIng', l: 'RC-IVA · otros ingresos', g: 'des', n: 1, c: 1, v: enCalculo(r => r.rc?.otros || 0),
    f: r => (r.rc?.otros ? `${r.rc.otrosConcepto}: ${bs(r.rc.otros)}. Se paga en su propia planilla; aquí solo suma al neto del RC-IVA` : 'Sin otros ingresos este mes') },
  { k: 'neto', l: 'RC-IVA · neto', g: 'des', n: 1, c: 1, v: enCalculo(r => r.rc?.neto), f: r => `${bs(r.totalGanado)}${r.rc?.otros ? ` + ${bs(r.rc.otros)} (${r.rc.otrosConcepto || 'otros ingresos'})` : ''} − ${bs(r.gestora)} − ${bs(r.solidario)} = ${bs(r.rc.neto)}` },
  { k: 'sujeto', l: 'RC-IVA · sujeto a impuesto', g: 'des', n: 1, c: 1, v: enCalculo(r => r.rc?.sujeto), f: (r, p) => `${bs(r.rc.neto)} − 2 × ${bs(p.smn)} = ${bs(r.rc.sujeto)} (nunca negativo)` },
  { k: 'impuesto', l: 'RC-IVA · impuesto', g: 'des', n: 1, c: 1, v: enCalculo(r => r.rc?.impuesto), f: (r, p) => `${bs(r.rc.sujeto)} × ${p.alicuota} % = ${bs(r.rc.impuesto)}` },
  { k: 'credito', l: 'RC-IVA · crédito de 1 mínimo', g: 'des', n: 1, c: 1, v: enCalculo(r => r.rc?.credito), f: (r, p) => `${bs(p.smn)} × ${p.alicuota} % = ${bs(r.rc.credito)}` },
  /* EL FORMULARIO 110 Y EL SALDO A FAVOR (22/10/2026, `formulario110.js`). Una planilla aprobada
     antes no los guardó: van en 0. */
  { k: 'f110', l: 'RC-IVA · Form. 110 (casilla 693)', g: 'des', n: 1, c: 1, v: enCalculo(r => r.rc?.f110 ?? 0),
    ojo: r => r.rc?.porVerificar && 'Subió su Formulario 110 y está por verificar: no entra hasta que se verifique (RC-IVA › Registro)',
    f: r => (r.rc?.f110 ? `Casilla 693 del Formulario 110 verificado: ${bs(r.rc.f110)}` : r.rc?.porVerificar ? 'Por verificar: no entra todavía' : 'No presentó Formulario 110 este mes') },
  { k: 'saldoAnt', l: 'RC-IVA · saldo anterior actualizado', g: 'des', n: 1, c: 1, v: enCalculo(r => r.rc?.actualizado ?? 0),
    ojo: r => r.rc?.sinUfv && 'Trae saldo a favor y falta la UFV del mes: no se puede actualizar ni aprobar la planilla',
    f: r => (!r.rc?.anterior ? 'No trae saldo a favor del mes anterior'
      : r.rc.sinUfv ? `${bs(r.rc.anterior)} sin actualizar: falta la UFV inicial o la final`
      : `${bs(r.rc.anterior)} × (UFV ${ufv5(r.rc.ufvFinal)} ÷ ${ufv5(r.rc.ufvInicial)}) = ${bs(r.rc.actualizado)} (mantenimiento de valor ${bs(r.rc.mantenimiento)})`) },
  { k: 'rciva', l: 'RC-IVA a retener', g: 'des', ovt: 1, n: 1, c: 1, fuerte: 1, v: enCalculo(r => r.rcIva),
    f: r => (r.rc?.f110 || r.rc?.anterior
      ? `${bs(r.rc.impuesto)} − ${bs(r.rc.credito)} = ${bs(r.rc.impuestoNeto)} de impuesto neto${r.rc.f110 ? ` − ${bs(r.rc.f110)} del Form. 110` : ''}${r.rc.utilizado ? ` − ${bs(r.rc.utilizado)} del saldo a favor` : ''} = ${bs(r.rcIva)} (nunca negativo)`
      : `${bs(r.rc.impuesto)} − ${bs(r.rc.credito)} = ${bs(r.rcIva)} (sin Form. 110; nunca negativo)`) },
  { k: 'saldoSig', l: 'RC-IVA · saldo para el mes siguiente', g: 'des', n: 1, c: 1, v: enCalculo(r => r.rc?.siguiente ?? 0),
    f: r => (r.rc?.siguiente ? `${bs(r.rc.aFavorDependiente)} del Form. 110 que sobró + ${bs(r.rc.actualizado)} actualizado − ${bs(r.rc.utilizado)} usado = ${bs(r.rc.siguiente)}` : 'No le queda saldo a favor') },
  /* LOS DESCUENTOS DE LA EMPRESA (Etapa 2, 20/10/2026), en UNA columna: la hoja la abre en una
     columna por categoría (opción A del análisis) y la junta en esta con «Comprimidos». */
  { k: 'dEmp', l: 'Descuentos de la empresa', g: 'des', n: 1, c: 1, v: enCalculo(r => r.descEmpresaTotal ?? 0), f: r => formulaEmpresa(r.descEmpresa || [], r), ojo: ojoEmpresa },
  /* Desde el 03/11/2026 (C2) el anticipo ya no es un descuento: se resta después del líquido. Una
     planilla aprobada antes lo tenía dentro del total (`aPagar` no existe): se explica como era. */
  /* FALTAS, LICENCIA SIN GOCE Y ATRASOS (23/11/2026): van a «Otros descuentos» de la OVT junto con
     los de la empresa; no bajan los días pagados. */
  { k: 'dNov', l: 'Faltas, licencia sin goce y atrasos', g: 'des', n: 1, c: 1, v: enCalculo(r => r.novDescuentos ?? 0),
    f: r => (r.novedades?.descuentos.length ? r.novedades.descuentos.map(x => `${x.concepto}: ${x.formula} = ${bs(x.monto)}`).join(' · ') : 'Sin faltas, licencias sin goce ni atrasos (Novedades)') },
  { k: 'desc', l: 'Total descuentos', g: 'des', n: 1, c: 1, fuerte: 1, v: enCalculo(r => r.descuentos),
    f: r => `${bs(r.gestora)} + ${bs(r.solidario)} + ${bs(r.rcIva)}${r.aPagar === undefined ? ` + ${bs(r.anticipo)} de anticipo` : ''}${r.descEmpresaTotal ? ` + ${bs(r.descEmpresaTotal)} de la empresa` : ''}${r.novDescuentos ? ` + ${bs(r.novDescuentos)} de faltas y atrasos` : ''} = ${bs(r.descuentos)}` },

  // ── Aportes patronales ──
  /* Los aportes patronales salen de Parámetros › Aportes patronales. Una planilla aprobada antes
     del 06/10/2026 no los guardó: la Caja se rehace con el 10 % de entonces y la Gestora patronal
     queda vacía, como se aprobó. */
  { k: 'caja10', l: p => `Aporte Caja de Salud (${String(p.pctCaja ?? 10).replace('.', ',')} %)`, g: 'pat', ovt: 1, n: 1, c: 1,
    v: enCalculo(r => r.cajaPatronal ?? r2(r.totalGanado * 0.10)),
    f: (r, p) => `${bs(r.totalGanado)} × ${String(p.pctCaja ?? 10).replace('.', ',')} % = ${bs(r.cajaPatronal ?? r2(r.totalGanado * 0.10))} · lo paga la empresa` },
  ...[0, 1, 2].map(i => ({
    k: `pc${i}`, g: 'pat', n: 1, c: 1,
    l: p => (p.componentesPatronal?.[i] ? `Gestora patronal · ${p.componentesPatronal[i].nombre.toLowerCase()} ${String(p.componentesPatronal[i].pct).replace('.', ',')} %` : `Gestora patronal · componente ${i + 1}`),
    v: enCalculo(r => r.partesPatronal?.[i]?.monto ?? 0),
    f: (r, p) => (!r.partesPatronal?.[i] ? (r.datos.aportaGestora ? 'Sin aporte patronal en esta planilla' : 'No aporta a la Gestora (ficha): supuesto, sin aporte patronal')
      : r.partesPatronal[i].sinCobrar ? `No se cobra: ${r.aporteEspecial?.texto?.toLowerCase() || 'aporte especial'} (Planilla de sueldos › Aportes especiales)`
      : `${bs(r.partesPatronal[i].base)} × ${String(p.componentesPatronal[i].pct).replace('.', ',')} % = ${bs(r.partesPatronal[i].monto)}${r.partesPatronal[i].conTope ? ' · con tope' : ' · sin tope (falta confirmar si lleva)'} · lo paga la empresa`),
  })),
  { k: 'patronal', l: p => `Aporte patronal a la Gestora (${String(Math.round((p.componentesPatronal || []).reduce((a, c) => a + c.pct, 0) * 100) / 100).replace('.', ',')} %)`, g: 'pat', n: 1, c: 1, fuerte: 1,
    v: enCalculo(r => r.patronalGestora ?? 0),
    f: r => (r.partesPatronal?.length ? `${r.partesPatronal.filter(x => !x.sinCobrar).map(x => bs(x.monto)).join(' + ')} = ${bs(r.patronalGestora)} · lo paga la empresa${r.aporteEspecial ? ` (Aportes especiales: ${String(r.aporteEspecial.tasaPatronal).replace('.', ',')} %)` : ''}` : r.datos.aportaGestora ? 'Sin aporte patronal en esta planilla' : 'No aporta a la Gestora (ficha): supuesto, sin aporte patronal') },

  // ── Resultado ──
  { k: 'liquido', l: 'Líquido pagable', g: 'res', n: 1, c: 1, liq: 1, v: enCalculo(r => r.liquido), f: r => `${bs(r.totalGanado)} − ${bs(r.descuentos)} = ${bs(r.liquido)}` },
  /* LO QUE YA SE ADELANTÓ Y LO QUE FALTA PAGAR (03/11/2026, C2 y P1a/P1b). La quincena es la de la
     lista pagada del 15; sin esa lista marcada como pagada, no se resta. */
  { k: 'anticipo', l: 'Anticipos ya pagados', g: 'res', n: 1, v: enCalculo(r => r.anticipo),
    ojo: r => (r.quinPrevista > 0 ? `La quincena de este mes no está marcada como pagada: no se le resta (le tocarían ${bs(r.quinPrevista)})`
      : r.anticipoSolo && r.anticipoQuin ? 'La quincena de este mes se cambió solo por este mes (Descuentos › Anticipos)' : ''),
    f: r => (!r.anticipo ? (r.quinPrevista > 0 ? `Sin quincena pagada este mes (la ficha dice ${bs(r.quinPrevista)})` : 'No recibió anticipos este mes')
      : [r.anticipoQuin && `Quincena ${bs(r.anticipoQuin)}${r.quinFecha ? `, pagada el ${fecha(r.quinFecha)}` : ''}`, r.anticipoPuntual && `puntuales ${bs(r.anticipoPuntual)}`].filter(Boolean).join(' + ') + (r.anticipoQuin && r.anticipoPuntual ? ` = ${bs(r.anticipo)}` : '')) },
  { k: 'recup', l: 'Anticipo por recuperar', g: 'res', n: 1, v: enCalculo(r => r.recupero ?? 0),
    ojo: r => (r.recuperos || []).some(x => x.pendiente > 0) && 'No entró entero por el tope o por el líquido: lo que falta pasa al mes siguiente',
    f: r => (!(r.recuperos || []).length ? 'No trae anticipos por recuperar'
      : r.recuperos.map(x => `De ${x.de.split('-').reverse().join('/')}: cuota ${x.nro} de ${x.cuotas}, ${bs(x.aplicado)}${x.pendiente > 0 ? ` (quedan ${bs(x.pendiente)})` : ''}`).join(' · ')) },
  { k: 'apagar', l: 'A pagar', g: 'res', n: 1, c: 1, liq: 1, v: enCalculo(r => r.aPagar ?? r.liquido),
    ojo: r => r.anticipoDeuda > 0 && `Los anticipos superan el líquido: quedan ${bs(r.anticipoDeuda)} por recuperar en ${r.anticipoCuotas === 1 ? 'una cuota' : `${r.anticipoCuotas} cuotas`}`,
    f: r => (r.aPagar === undefined ? 'Planilla aprobada antes del 03/11/2026: el líquido ya restaba el anticipo'
      : r.anticipoDeuda > 0 ? `${bs(r.liquido)} − ${bs(r.anticipo)} no alcanza: se paga ${bs(r.aPagar)}${r.acuerdoAnticipo ? ' (lo acordado)' : ''} y quedan ${bs(r.anticipoDeuda)} por recuperar`
      : `${bs(r.liquido)} − ${bs(r.anticipo)}${r.recupero ? ` − ${bs(r.recupero)}` : ''} = ${bs(r.aPagar)} · lo que va al banco`) },
]

export const titulo = (c, p) => (typeof c.l === 'function' ? c.l(p) : c.l)

/* LAS VISTAS RÁPIDAS: juegos de columnas para lo que se viene a mirar. El Desglose lleva el RC-IVA
   entero, con el Formulario 110 y el saldo a favor (28/10/2026): sin ellos, un RC-IVA en 0 o rebajado
   no cuadraba con los pasos anteriores. «Cálculo» no los lleva: casi siempre serían ceros. */
export const VISTAS = [
  { key: 'calculo', label: 'Cálculo', cols: ['sucursal', 'dias', 'haber', 'hg', 'anios', 'bono', 'bp', 'ob', 'tg', 'gestora', 'solidario', 'rciva', 'dEmp', 'desc', 'liquido', 'anticipo', 'apagar'] },
  { key: 'desglose', label: 'Desglose', cols: ['dias', 'haber', 'hg', 'bono', 'bp', 'ob', 'tg', 'gc0', 'gc1', 'gc2', 'gc3', 'gestora', 'solidario', 'otrosIng', 'neto', 'sujeto', 'impuesto', 'credito', 'f110', 'saldoAnt', 'rciva', 'saldoSig', 'dEmp', 'desc', 'liquido', 'anticipo', 'recup', 'apagar'] },
  // Los descuentos de la empresa, por categoría (20/10/2026).
  { key: 'descuentos', label: 'Descuentos', cols: ['tg', 'gestora', 'solidario', 'rciva', 'dEmp', 'desc', 'liquido', 'anticipo', 'recup', 'apagar'] },
  { key: 'ubicacion', label: 'Ubicación', cols: ['regional', 'sucursal', 'centro', 'negocio', 'unidad', 'tg', 'liquido'] },
  { key: 'ministerio', label: 'Formato Ministerio', cols: COLUMNAS.filter(c => c.ovt).map(c => c.k) },
  { key: 'todas', label: 'Todas', cols: COLUMNAS.map(c => c.k) },
]
