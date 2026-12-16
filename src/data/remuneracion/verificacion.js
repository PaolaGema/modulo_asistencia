/* VERIFICAR UNA BOLETA CON SU QR (06/11/2026, P8).

   Decisiones de Israel: P8 (03/11) «quien escanea ve solo que la boleta es auténtica», sin montos;
   P8a (06/11) el QR lleva debajo un CÓDIGO CORTO, para quien no puede escanear (una fotocopia, por
   teléfono). La empresa lo enciende en Boletas de pago › Configuración; viene apagado.

   EL CÓDIGO SALE DE LA BOLETA MISMA: el mes, la persona y sus montos (total ganado, descuentos,
   líquido y a pagar). No se guarda: se vuelve a calcular al verificar. Así, si la planilla se
   reabre (P7) y a esa persona no le cambió nada, su boleta impresa sigue valiendo con el mismo
   código; si le cambió, el código viejo ya no coincide con ninguna boleta vigente y se busca entre
   las reemplazadas, que se anotan al aprobar de nuevo (`correcciones[].reemplazadas`).

   La página de verificación tiene que abrir SIN INICIAR SESIÓN: en el sistema real es de los
   desarrolladores. En el prototipo es `/verificar/<código>`, fuera del menú. */

import qrcode from 'qrcode-generator'
import { montosDe } from './reabrir'

const LETRAS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ' // sin 0, O, 1, I: no se confunden al dictarlo

function hash(texto) {
  let h = 0x811c9dc5
  for (let i = 0; i < texto.length; i++) { h ^= texto.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0 }
  return h >>> 0
}
export function codigoDeMontos(periodo, id, montos) {
  let h = hash(`${periodo}|${id}|${(montos || []).join(',')}`)
  let s = ''
  for (let i = 0; i < 6; i++) { s += LETRAS[h & 31]; h = Math.floor(h / 32) }
  return s
}
export const codigoVerificacion = (periodo, fila) => codigoDeMontos(periodo, fila.persona.id, montosDe(fila))
export const conGuion = c => `${c.slice(0, 3)}-${c.slice(3)}`
export const limpiarCodigo = c => String(c || '').toUpperCase().replace(/[^0-9A-Z]/g, '')
export const urlVerificacion = codigo => `${typeof window !== 'undefined' ? window.location.origin : ''}/verificar/${codigo}`

/* El QR, como SVG en texto: va dentro del HTML de la boleta, que es el mismo en pantalla y en PDF. */
export function qrSvg(texto) {
  const q = qrcode(0, 'M')
  q.addData(texto)
  q.make()
  return q.createSvgTag({ cellSize: 3, margin: 0, scalable: true })
}

/* El nombre como lo ve quien escanea: el primer nombre y la inicial del apellido paterno. */
export function nombreCorto(fila) {
  const f = fila.f || {}
  const nombre = f['1.1'] || fila.persona.name.split(' ')[0]
  const ap = f['1.4'] || fila.persona.name.split(' ').slice(-2)[0] || ''
  return `${nombre} ${ap ? `${ap[0]}.` : ''}`.trim()
}

/* BUSCAR UN CÓDIGO: entre las boletas vigentes (planillas aprobadas), las de una planilla
   reabierta (en corrección) y las reemplazadas al aprobar de nuevo. */
export function buscarBoleta(codigo, periodos, empresaHoy = {}) {
  const c = limpiarCodigo(codigo)
  if (c.length !== 6) return { estado: 'no' }
  for (const [per, info] of Object.entries(periodos || {})) {
    const empresa = info.congelada?.empresa?.razonSocial || info.congelada?.empresa?.nombre || empresaHoy.razonSocial || empresaHoy.nombre || ''
    if (info.estado === 'aprobada' && info.congelada) {
      const fila = (info.congelada.filas || []).find(r => !r.sinCalculo && codigoVerificacion(per, r) === c)
      if (fila) return { estado: 'ok', periodo: per, empresa, nombre: nombreCorto(fila), emitida: info.aprobada }
      for (const corr of info.correcciones || []) {
        if (corr.reemplazadas?.[c]) return { estado: 'reemplazada', periodo: per, empresa, cuando: corr.reaprobada }
      }
    }
    if (info.reabierta) {
      const id = Object.keys(info.reabierta.antes || {}).find(x => codigoDeMontos(per, x, info.reabierta.antes[x]) === c)
      if (id) return { estado: 'correccion', periodo: per, empresa, cuando: info.reabierta.cuando }
    }
  }
  return { estado: 'no' }
}
