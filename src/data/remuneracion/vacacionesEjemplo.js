import { CONFIG_VACACIONES_INICIAL, cuentaDias, masDias, siguientePapeleta } from './vacaciones'

/* LAS VACACIONES DE EJEMPLO (05/12/2026, aviso 23): para mostrar Vacaciones con contenido sobre los
   siete casos de Remuneración (70–76). Las fechas salen de hoy, así siempre hay algo por aprobar, algo
   programado por confirmar y algo ya tomado:
     · Hernán (71) y Mario (72) entraron hace años: llevan su «saldo al empezar en Souly» al 01/01 del
       año pasado, para no arrastrar todas las gestiones desde el ingreso.
     · Rubén (74) no lo lleva: Souly cuenta todo desde 2019 y avisa que acumula más de 2 gestiones.
     · Desde el celular: Mario, Andrés y Lucía piden (Lucía todavía no cumple el año: RRHH lo ve al
       revisar); a Rubén se le rechazó una, con el motivo.
     · Programadas: Mario, aprobada y por confirmar; Daniela, confirmada; Hernán, enviada a aprobación.
   11/12/2026 (aviso 26): los días se cuentan con el calendario de feriados de la Configuración (si Mario
   pide sobre el 1 de enero, ese día no se cuenta) y Lucía pide la semana de Carnaval del año que viene;
   todas llevan su número de papeleta, no solo las del celular.
   Cada registro lleva `ejemplo: true`: cargar de nuevo reemplaza solo estos y no toca lo demás.
   No son montos de planilla: son días de vacación inventados para la demo. */

export const IDS_VACACIONES_EJEMPLO = [70, 71, 72, 73, 74, 75, 76]

const lunesDesde = (hoy, semanas) => {
  let f = masDias(hoy, 1)
  while (new Date(f + 'T00:00:00Z').getUTCDay() !== 1) f = masDias(f, 1)
  return masDias(f, 7 * semanas)
}

export function vacacionesDeEjemplo({ hoy, cfg = CONFIG_VACACIONES_INICIAL, previos = [] }) {
  const anio = Number(hoy.slice(0, 4))
  const ts = (f, h = '09:30') => `${f}T${h}:00`
  const RRHH = 'Ximena Gutiérrez Choque'
  const movs = []
  let n = 0
  const id = () => `vaej${++n}`
  const vac = ({ personaId, quien, desde, dias: nd = 5, forma = 'dias', parte, origen, estado, nota = '', pedido, extra = {}, eventos }) => {
    const hasta = forma === 'medio' ? desde : masDias(desde, nd - 1 + 2 * Math.floor((nd - 1) / 5))
    const cd = cuentaDias(desde, hasta, cfg, { forma, parte })
    const m = {
      id: id(), ejemplo: true, tipo: 'tomada', personaId, origen, forma, parte, desde, hasta, dias: cd.total,
      retorno: cd.retorno, feriados: cd.feriados, nota, estado,
      creado: ts(pedido || masDias(desde, -20)), por: origen === 'celular' ? quien : RRHH, aprobaciones: [], eventos, ...extra,
    }
    // El número lleva el año en que se creó (en la demo, lo programado «se crea» como mucho hoy).
    m.pap = siguientePapeleta([...previos, ...movs], (m.creado.slice(0, 10) > hoy ? hoy : m.creado).slice(0, 4))
    if (origen === 'celular') m.pedido = pedido
    movs.push(m)
    return m
  }
  const ev = (cuando, que, quien, coment = '') => ({ cuando: ts(cuando), que, quien, coment })
  const rr = `${RRHH} (RRHH)`

  // Saldos al empezar en Souly.
  movs.push({ id: id(), ejemplo: true, tipo: 'inicial', personaId: 71, desde: `${anio - 1}-01-01`, dias: 25, nota: 'Saldo que traía del sistema anterior', creado: ts(`${anio - 1}-01-02`), por: RRHH })
  movs.push({ id: id(), ejemplo: true, tipo: 'inicial', personaId: 72, desde: `${anio - 1}-01-01`, dias: 18, nota: 'Saldo que traía del sistema anterior', creado: ts(`${anio - 1}-01-02`), por: RRHH })

  // Ya tomadas, cargadas por RRHH.
  const p1 = lunesDesde(masDias(hoy, -150), 0)
  vac({ personaId: 71, desde: p1, dias: 10, origen: 'registro', estado: 'aprobada', nota: 'Viaje familiar', eventos: [ev(masDias(p1, -10), 'Registro', rr, 'Viaje familiar')] })
  const p2 = lunesDesde(masDias(hoy, -95), 0)
  vac({ personaId: 74, desde: p2, dias: 5, origen: 'registro', estado: 'aprobada', eventos: [ev(masDias(p2, -7), 'Registro', rr)] })
  const p3 = masDias(lunesDesde(masDias(hoy, -40), 0), 4)
  vac({ personaId: 75, desde: p3, forma: 'medio', parte: 'tarde', origen: 'registro', estado: 'aprobada', nota: 'Trámite personal', eventos: [ev(masDias(p3, -2), 'Registro', rr, 'Trámite personal')] })

  // Pedidas desde el celular.
  const pedM = masDias(hoy, -2), dM = lunesDesde(hoy, 2)
  vac({ personaId: 72, quien: 'Mario Quiroga Arce', desde: dM, dias: 5, origen: 'celular', estado: 'pendiente', nota: 'Viaje a Cochabamba', pedido: pedM, eventos: [ev(pedM, 'Solicitud', 'Mario Quiroga Arce (colaborador)', 'Viaje a Cochabamba')] })
  const pedA = masDias(hoy, -1), dA = masDias(lunesDesde(hoy, 1), 2)
  vac({ personaId: 76, quien: 'Andrés Montenegro Lagos', desde: dA, dias: 3, origen: 'celular', estado: 'pendiente', pedido: pedA, eventos: [ev(pedA, 'Solicitud', 'Andrés Montenegro Lagos (colaborador)')] })
  // Lucía: la semana de Carnaval del año que viene, si está en el calendario (lunes y martes no cuentan).
  const carnaval = (cfg.feriados || []).find(x => x.f.startsWith(`${anio + 1}-`) && /carnaval/i.test(x.t))?.f
  const pedL = hoy, dL = carnaval && new Date(carnaval + 'T00:00:00Z').getUTCDay() === 1 ? carnaval : lunesDesde(`${anio + 1}-02-02`, 1)
  vac({ personaId: 73, quien: 'Lucía Fernández Romero', desde: dL, dias: 5, origen: 'celular', estado: 'pendiente', nota: 'Carnaval con la familia', pedido: pedL, eventos: [ev(pedL, 'Solicitud', 'Lucía Fernández Romero (colaborador)', 'Carnaval con la familia')] })
  const pedR = masDias(hoy, -12), dR = lunesDesde(hoy, 3)
  const motivoR = 'Cierre de gestión: lo necesitamos hasta el 10/01. Pídala desde el 11/01.'
  vac({ personaId: 74, quien: 'Rubén Condori Mamani', desde: dR, dias: 9, origen: 'celular', estado: 'rechazada', pedido: pedR, extra: { motivo: motivoR, rechazoPaso: 0 },
    eventos: [ev(pedR, 'Solicitud', 'Rubén Condori Mamani (colaborador)'), ev(masDias(pedR, 1), 'Rechazo', rr, motivoR)] })

  // Programadas por RRHH.
  const dMp = lunesDesde(hoy, 8)
  vac({ personaId: 72, desde: dMp, dias: 5, origen: 'programacion', estado: 'aprobada', extra: { vence: masDias(dMp, -cfg.diasVence), aprobaciones: [{ i: 0, quien: 'Recursos Humanos', por: RRHH, cuando: ts(masDias(hoy, -5)) }] },
    eventos: [ev(masDias(hoy, -5), 'Programación', rr), ev(masDias(hoy, -5), 'Aprobación', rr, 'Aprobada al programar')] })
  const dD = lunesDesde(hoy, 6)
  vac({ personaId: 75, desde: dD, dias: 10, origen: 'programacion', estado: 'confirmada', extra: { vence: masDias(dD, -cfg.diasVence), aprobaciones: [{ i: 0, quien: 'Recursos Humanos', por: RRHH, cuando: ts(masDias(hoy, -9)) }] },
    eventos: [ev(masDias(hoy, -9), 'Programación', rr), ev(masDias(hoy, -9), 'Aprobación', rr, 'Aprobada al programar'), ev(masDias(hoy, -3), 'Confirmación', 'Daniela Rocha Claros (colaborador)')] })
  const dH = lunesDesde(hoy, 10)
  vac({ personaId: 71, desde: dH, dias: 10, origen: 'programacion', estado: 'pendiente', extra: { vence: masDias(dH, -cfg.diasVence) },
    eventos: [ev(masDias(hoy, -1), 'Programación', rr, 'Enviada a aprobación')] })

  return movs
}
