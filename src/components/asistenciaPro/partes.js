import { useSyncExternalStore } from 'react'

/* LAS TRES PARTES EN QUE SE CONSTRUYÓ ASISTENCIA PRO, para revisarlas de a una.
   El selector de la barra de arriba (Header) elige la parte y el menú del módulo (ModuleNav)
   muestra solo sus pantallas. Es una ayuda de revisión: no cambia datos ni permisos, y «Todo el
   módulo» deja el menú como siempre. Inicio se ve en todas porque resume el mes entero. */
export const PARTES = [
  { valor: '', etiqueta: 'Todo el módulo' },
  { valor: '1', etiqueta: 'Parte 1 · La base', rutas: ['horarios', 'grupos', 'programacion', 'marcaciones', 'procesamiento', 'parametros', 'calendario', 'marcadores'] },
  { valor: '2', etiqueta: 'Parte 2 · Solicitudes', rutas: ['bandeja', 'permisos', 'vacaciones', 'horas-extra', 'compensaciones', 'cambios'] },
  { valor: '3', etiqueta: 'Parte 3 · Reportes y colaborador', rutas: ['rostros', 'reportes'] },
]

const LLAVE = 'ap_parte_revision'
const EVENTO = 'ap-parte-revision'
const leer = () => { try { return localStorage.getItem(LLAVE) || '' } catch { return '' } }
const suscribir = cb => {
  window.addEventListener(EVENTO, cb)
  window.addEventListener('storage', cb)
  return () => { window.removeEventListener(EVENTO, cb); window.removeEventListener('storage', cb) }
}

export function useParteRevision() {
  const parte = useSyncExternalStore(suscribir, leer, () => '')
  const setParte = v => {
    try { v ? localStorage.setItem(LLAVE, v) : localStorage.removeItem(LLAVE) } catch { /* sin almacenamiento: no pasa nada */ }
    window.dispatchEvent(new Event(EVENTO))
  }
  return [parte, setParte]
}

/* ¿La ruta '/asistencia-pro/xxx' es de la parte elegida? Inicio y la parte vacía, siempre. */
export const enParte = (parte, path) => {
  const p = PARTES.find(x => x.valor === parte)
  if (!p?.rutas) return true
  const seccion = path.replace('/asistencia-pro', '').split('/')[1]
  return !seccion || p.rutas.includes(seccion)
}
