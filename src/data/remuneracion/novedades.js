/* NOVEDADES DEL MES: HORAS, FALTAS, LICENCIA SIN GOCE Y ATRASOS (23/11/2026).

   De la sesión con Fabiola del 21/11 (HTML «Novedades del mes», 06/11, y la revisión del 23/11)
   y de las decisiones de Israel del 23/11:
     · Se cargan CANTIDADES —horas, días, minutos— y Souly pone los bolivianos (D8: «los usuarios
       deben subir los datos o cantidades… para que el sistema cargue el valor monetario»).
     · Tres nombres para las horas (P9): Hora extra · Recargo nocturno · Hora extra con recargo
       nocturno. El feriado y el día de descanso entre semana se cargan como hora extra (P7, P8);
       el domingo, en su columna (D5: el usuario decide en qué columna va cada hora).
     · Los números fijos son editables por empresa (240, 30, × 2, × 2,25, × 3) y el recargo
       nocturno sale del rubro (25 % comercio, 30 % industria, 50 % minería) más el 40 % de las
       mujeres de la tabla de Fabiola (D4: «se toma prioridad la tabla de Fabiola»).
     · La hora extra de noche: el doble más el recargo del rubro (2 + 25 % = 2,25; con 30 %, 2,30),
       como la planilla real de Pío Rico (13,75 × 2,25). La empresa puede fijar otro número.
     · La falta y la licencia sin goce NO bajan los días pagados (P1, P10: «es ilegal»): van a
       «Otros descuentos» por el valor del día. Dos columnas (D8). Cuántos días descuenta cada
       falta lo pone la empresa (05/12/2026, Israel: «que lo parametrice el usuario», como el
       valor de la hora y del día): viene en 1; 2 = la falta y el descanso de esa semana (P2, D7:
       es política de la empresa). Nunca se aplica a la licencia sin goce.
     · Los atrasos llegan en MINUTOS YA DECIDIDOS (D6): Souly no aplica tolerancia; solo los valora
       por el valor del minuto.
     · Más de 16 horas extra en el mes: solo aviso; se pagan todas (P12). */

export const LLAVE_CONFIG_NOVEDADES = 'remuneracion_config_novedades'

export const RUBROS = [
  { id: 'comercio', t: 'Comercio y oficinas', pct: 25 },
  { id: 'industria', t: 'Industria y fábricas', pct: 30 },
  { id: 'mineria', t: 'Minería y trabajo peligroso (00:00 a 06:00)', pct: 50 },
]

export const CONFIG_NOVEDADES_INICIAL = {
  horasMes: 240,          // valor de la hora = haber básico ÷ esto
  diasValor: 30,          // valor del día (faltas y licencia sin goce) = haber básico ÷ esto
  factorHE: 2,            // hora extra
  factorHEN: null,        // hora extra con recargo nocturno: null = el doble + el recargo del rubro
  factorDom: 3,           // hora en domingo (dominical)
  rubro: 'comercio',
  recargos: { comercio: 25, industria: 30, mineria: 50 },
  mujeres: { activo: true, pct: 40 },
  diasPorFalta: 1,        // días de sueldo que descuenta cada falta (2 = con el descanso de la semana)
  topeHoras: 16,
  historial: [],
}

export function normalizarConfigNovedades(c) {
  const b = CONFIG_NOVEDADES_INICIAL
  // Las configuraciones guardadas antes del 05/12/2026 tenían «faltaDoble» (sí / no / sin elegir).
  const viejo = c && c.diasPorFalta == null && c.faltaDoble === true ? { diasPorFalta: 2 } : {}
  const resto = { ...(c || {}) }
  delete resto.faltaDoble
  return { ...b, ...resto, ...viejo, recargos: { ...b.recargos, ...(c?.recargos || {}) }, mujeres: { ...b.mujeres, ...(c?.mujeres || {}) } }
}

/* El recargo nocturno de una persona: el del rubro de la empresa, o el de las mujeres si es mayor. */
export function recargoDe(cfg, ficha) {
  const rubro = Number(cfg.recargos?.[cfg.rubro] ?? 25)
  const mujer = String(ficha?.['1.27'] || '').startsWith('F')
  if (mujer && cfg.mujeres?.activo && Number(cfg.mujeres.pct) > rubro) return { pct: Number(cfg.mujeres.pct), porMujer: true }
  return { pct: rubro, porMujer: false }
}
export const factorHENDe = (cfg, recargo) => (cfg.factorHEN != null && cfg.factorHEN !== '' ? Number(cfg.factorHEN) : Math.round((Number(cfg.factorHE) + recargo / 100) * 100) / 100)

// Los campos que se cargan, con su unidad. `k` es la llave en los ajustes del mes.
export const CAMPOS_NOVEDADES = [
  { k: 'he', t: 'Hora extra', u: 'horas', grupo: 'horas', ayuda: 'También el feriado y el día de descanso entre semana' },
  { k: 'rn', t: 'Recargo nocturno', u: 'horas', grupo: 'horas', ayuda: 'Horas de noche dentro de su jornada: solo el recargo' },
  { k: 'hen', t: 'Hora extra con recargo nocturno', u: 'horas', grupo: 'horas', ayuda: 'Horas extra hechas de noche (20:00 a 06:00)' },
  { k: 'dom', t: 'Domingo', u: 'horas', grupo: 'horas', ayuda: 'Horas trabajadas en domingo (dominical)' },
  { k: 'faltas', t: 'Faltas', u: 'días', grupo: 'desc', ayuda: 'Faltas sin permiso: no bajan los días pagados' },
  { k: 'lsg', t: 'Licencia sin goce', u: 'días', grupo: 'desc', ayuda: 'Permiso sin goce de haber: nunca se descuenta doble' },
  { k: 'atraso', t: 'Atrasos', u: 'minutos', grupo: 'desc', ayuda: 'Los minutos que se descuentan, ya decididos' },
]

const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100
const num = v => { const n = Number(String(v ?? '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? n : 0 }
const t2 = n => String(r2(n)).replace('.', ',')

/* LO QUE SALE DE LAS NOVEDADES DE UNA PERSONA EN EL MES. `ajuste` trae las cantidades cargadas. */
export function calcularNovedades(haber, ajuste, cfgIn, ficha) {
  const cfg = normalizarConfigNovedades(cfgIn)
  const q = Object.fromEntries(CAMPOS_NOVEDADES.map(c => [c.k, num(ajuste?.[c.k])]))
  const vh = haber / Number(cfg.horasMes || 240)
  const vd = haber / Number(cfg.diasValor || 30)
  const rec = recargoDe(cfg, ficha)
  const fHEN = factorHENDe(cfg, rec.pct)
  const ingresos = []
  const descuentos = []
  const vhT = t2(vh)
  if (q.he) ingresos.push({ k: 'he', concepto: 'Hora extra', horas: q.he, monto: r2(q.he * vh * cfg.factorHE), formula: `${t2(q.he)} h × ${vhT} × ${t2(cfg.factorHE)}` })
  if (q.rn) ingresos.push({ k: 'rn', concepto: 'Recargo nocturno', horas: q.rn, monto: r2(q.rn * vh * rec.pct / 100), formula: `${t2(q.rn)} h × ${vhT} × ${rec.pct} %${rec.porMujer ? ' (mujeres)' : ''}` })
  if (q.hen) ingresos.push({ k: 'hen', concepto: 'Hora extra con recargo nocturno', horas: q.hen, monto: r2(q.hen * vh * fHEN), formula: `${t2(q.hen)} h × ${vhT} × ${t2(fHEN)}` })
  if (q.dom) ingresos.push({ k: 'dom', concepto: 'Domingo trabajado', horas: q.dom, monto: r2(q.dom * vh * cfg.factorDom), formula: `${t2(q.dom)} h × ${vhT} × ${t2(cfg.factorDom)}` })
  const xFalta = Number(cfg.diasPorFalta) > 0 ? Number(cfg.diasPorFalta) : 1
  if (q.faltas) descuentos.push({ k: 'faltas', concepto: 'Faltas', dias: q.faltas, monto: r2(q.faltas * vd * xFalta), formula: `${t2(q.faltas)} ${q.faltas === 1 ? 'falta' : 'faltas'} × ${t2(vd)} × ${t2(xFalta)}` })
  if (q.lsg) descuentos.push({ k: 'lsg', concepto: 'Licencia sin goce', dias: q.lsg, monto: r2(q.lsg * vd), formula: `${t2(q.lsg)} ${q.lsg === 1 ? 'día' : 'días'} × ${t2(vd)}` })
  if (q.atraso) descuentos.push({ k: 'atraso', concepto: 'Atrasos', minutos: q.atraso, monto: r2(q.atraso * vh / 60), formula: `${t2(q.atraso)} min × ${vhT} ÷ 60` })
  const avisos = []
  const horasExtra = q.he + q.hen
  if (cfg.topeHoras && horasExtra > Number(cfg.topeHoras)) avisos.push(`${t2(horasExtra)} horas extra en el mes: pasa las ${cfg.topeHoras} de la ley. Se pagan todas (solo aviso)`)
  return {
    q, vh: r2(vh), vd: r2(vd), recargo: rec, factorHEN: fHEN, ingresos, descuentos, avisos,
    totalIngresos: r2(ingresos.reduce((a, x) => a + x.monto, 0)),
    totalDescuentos: r2(descuentos.reduce((a, x) => a + x.monto, 0)),
    // Para la planilla del Ministerio: «Horas extra» lleva todas (también las de noche), su monto
    // solo las de día; las de noche van a «Horas recargo nocturno» con su monto (como la planilla
    // de junio de Pío Rico). El recargo de la jornada de noche no tiene columna: va a «Otros bonos».
    ovt: {
      he: horasExtra, mhe: ingresos.find(x => x.k === 'he')?.monto || 0,
      hrn: q.hen, mrn: ingresos.find(x => x.k === 'hen')?.monto || 0,
      hed: q.dom, mhed: ingresos.find(x => x.k === 'dom')?.monto || 0,
      rnJornada: ingresos.find(x => x.k === 'rn')?.monto || 0,
    },
  }
}

export const hayNovedades = ajuste => CAMPOS_NOVEDADES.some(c => num(ajuste?.[c.k]) > 0)
