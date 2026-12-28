/* ── ASISTENCIA PRO · EL REGISTRO ÚNICO DE VACACIONES (24 dic 2026) ────────────────────────────
   Pro y Remuneración guardaban las vacaciones por separado y la misma persona podía tener dos saldos.
   Desde hoy hay UN SOLO REGISTRO, el de Remuneración (data/remuneracion/vacaciones.js), con sus
   reglas: la gestión va de aniversario a aniversario, la que corre se gana por día y lo usado se
   descuenta de la más antigua. Lo que se aprueba en Pro baja el saldo que paga el finiquito.

   Las pantallas de Pro siguen trabajando con su modelo de solicitud; este archivo traduce de un lado
   al otro. Lo que el registro no conoce (quién aprobó primero, si vino de la app) viaja en el mismo
   movimiento, así que ir y volver no pierde nada. */

import { enVer, estadoVac, kardex, papeletasNuevas, r5, vistaVac } from '../remuneracion/vacaciones'

const A_REGISTRO = { pendiente: 'pendiente', aprobado: 'aprobada', rechazado: 'rechazada', anulado: 'anulada', programada: 'programada', vencida: 'anulada' }
const A_PRO = { pendiente: 'pendiente', aprobada: 'aprobado', confirmada: 'aprobado', rechazada: 'rechazado', anulada: 'anulado', cancelada: 'anulado', programada: 'programada' }

/* Del registro a la solicitud que muestran las pantallas de Pro. */
export function aSolicitud(m) {
  const v = vistaVac(m)
  return {
    id: v.id, tipo: 'vacacion', colabId: v.personaId, desde: v.desde, hasta: v.hasta, medioDia: v.forma === 'medio', dias: Number(v.dias) || 0,
    obs: v.nota || '', estado: A_PRO[estadoVac(m)] || 'pendiente', creada: v.creado || v.desde, solicitante: v.por || '',
    historial: v.eventos.map(e => ({ texto: e.que, por: e.quien, cuando: e.cuando, ...(e.coment ? { motivo: e.coment } : {}) })),
    papeleta: v.pap, retorno: v.retorno, vence: v.vence, aprobJefe: v.aprobJefe, desdeApp: v.desdeApp,
  }
}

/* De la solicitud al registro. `antes` es el movimiento que ya existía: conserva su origen y su estado
   exacto si no cambió (una «confirmada» no pasa a «aprobada» por editar otra cosa). */
export function aMovimiento(s, antes) {
  const estado = antes && A_PRO[estadoVac(antes)] === s.estado ? estadoVac(antes) : A_REGISTRO[s.estado] || 'pendiente'
  const ultimo = s.historial?.[s.historial.length - 1]
  return {
    id: s.id, tipo: 'tomada', personaId: s.colabId, origen: antes ? antes.origen : 'asistencia_pro', forma: s.medioDia ? 'medio' : 'dias',
    desde: s.desde, hasta: s.hasta || s.desde, dias: s.dias, nota: s.obs || '', estado, creado: s.creada, por: s.solicitante,
    eventos: (s.historial || []).map(h => ({ cuando: h.cuando, que: h.texto, quien: h.por, coment: h.motivo || '' })),
    ...(['rechazada', 'anulada'].includes(estado) && ultimo?.motivo ? { motivo: ultimo.motivo } : {}),
    ...(s.vence ? { vence: s.vence } : {}), ...(s.aprobJefe ? { aprobJefe: s.aprobJefe } : {}), ...(s.desdeApp ? { desdeApp: true } : {}),
  }
}

/* PASAR AL REGISTRO lo que Pro tenía por su lado. Cada una entra por su id, así que repetirlo no
   duplica; si no falta ninguna devuelve la misma lista (nada que guardar). Las de ejemplo esperan a que
   haya directorio: con dos personas quedarían todas a su nombre. */
export function sembrarEnRegistro(libro, solicitudes, { hayDirectorio, propias, retornoDe }) {
  const ya = new Set(libro.map(m => m.id)), suyas = new Set((propias || []).map(x => x.id))
  const faltan = solicitudes.filter(s => s.tipo === 'vacacion' && !ya.has(s.id) && (hayDirectorio || suyas.has(s.id)))
    .sort((a, b) => String(a.creada).localeCompare(String(b.creada)))
  const nuevas = []
  for (const s of faltan) nuevas.push({ ...aMovimiento(s), ...(retornoDe ? { retorno: retornoDe(s.colabId, s.hasta || s.desde) } : {}), pap: papeletasNuevas([...libro, ...nuevas], String(s.creada).slice(0, 4), 1)[0], ...(/^s-(demo|hist)-/.test(s.id) ? { ejemplo: true } : {}) })
  return nuevas.length ? [...libro, ...nuevas] : libro
}

/* EL SALDO DE UNA PERSONA, listo para las pantallas.
     saldo      exacto, con las duodécimas de la gestión en curso (lo que paga el finiquito)
     disponible lo que puede usar: antes de cumplir el año, nada, salvo que la empresa lo permita
     enteros    lo disponible sin la fracción de la gestión en curso
     libres     lo que todavía puede pedir: los enteros menos lo que ya espera respuesta */
export function saldoDe(persona, libro, hoy, cfg) {
  const conFicha = persona && { id: persona.id, ficha: { '3.25': persona.ficha?.['3.25'] || persona.ingreso } }
  const k = kardex(conFicha, libro, hoy, cfg, { conProgramadas: true })
  const enteros = k.usaGanados ? enVer(k.disponible, k, 'ent') : k.disponible
  return {
    k, ganados: r5(k.ganados + k.extra), tomados: k.tomados, porTomar: k.porTomar, pendientes: k.pedidos,
    saldo: k.saldo, disponible: k.disponible, enteros, libres: Math.max(0, r5(enteros - k.pedidos)), puedeUsar: k.usaGanados,
    movimientos: libro.filter(m => m.personaId === persona?.id && m.tipo === 'tomada').map(aSolicitud),
    ajustes: libro.filter(m => m.personaId === persona?.id && m.tipo !== 'tomada'),
  }
}
