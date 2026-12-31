import { useEffect, useState } from 'react'
import { distanciaM } from '../data/asistenciaData'

/* ── DÓNDE ESTÁ QUIEN MARCA (31 dic 2026) ────────────────────────────────────────────────────────
   Pide la ubicación real al navegador y la compara con los lugares donde puede marcar. Vale igual en el celular y
   en la web, en Asistencia y en Asistencia Pro.
   `estado`: busca · pide (el navegador está preguntando) · ok · fuera · aprox (el equipo no da una ubicación precisa:
   puede marcar y queda «Por revisar») · permiso (la negó) · falla (no se encontró) · libre (hoy no se le exige).
   `puntos`: [{ id, nombre, geo: { lat, lng }, radio }]; cuenta el más cercano. */
const MIN_VISIBLE = 1200 // que se alcance a ver que la busca
const AFINA = 3000 // la primera lectura suele ser gruesa: se espera un poco por una mejor
const LIMITE = 12000

/* DEMO: de fábrica simula que está en su lugar y el navegador no pide la ubicación. «Ubicación real» la pide de verdad y
   se recuerda mientras dure la pestaña. En el producto, `demo` es siempre 'real'. */
const LLAVE_DEMO = 'souly_demo_ubicacion'
const demoGuardada = () => { try { return sessionStorage.getItem(LLAVE_DEMO) === 'real' ? 'real' : 'cerca' } catch { return 'cerca' } }

function leer(sirve) {
  return new Promise(listo => {
    if (!navigator.geolocation) return listo({ error: 'falla' })
    let mejor = null, id = null, afina = null
    const fin = r => { if (id != null) navigator.geolocation.clearWatch(id); clearTimeout(afina); listo(r) }
    id = navigator.geolocation.watchPosition(({ coords: c }) => {
      const u = { lat: c.latitude, lng: c.longitude, precision: Math.round(c.accuracy) }
      if (!mejor || u.precision < mejor.precision) mejor = u
      if (u.precision <= sirve) fin(mejor)
      else afina ??= setTimeout(() => fin(mejor), AFINA)
    }, e => fin(mejor || { error: e.code === 1 ? 'permiso' : 'falla' }), { enableHighAccuracy: true, timeout: LIMITE, maximumAge: 0 })
  })
}

function simular(demo, punto) {
  if (demo === 'permiso') return { error: 'permiso' }
  const d = demo === 'lejos' ? punto.radio + 540 : Math.round(punto.radio * (0.2 + Math.random() * 0.5)), a = Math.random() * 6.28
  return { lat: punto.geo.lat + (d * Math.cos(a)) / 111320, lng: punto.geo.lng + (d * Math.sin(a)) / (111320 * Math.cos(punto.geo.lat * Math.PI / 180)), precision: demo === 'aprox' ? 1500 : 12 }
}

/* Qué significa una lectura para los lugares donde puede marcar. */
export function comparar(u, puntos, computadora) {
  if (u.error === 'permiso') return { estado: 'permiso' }
  if (u.error) return { estado: computadora ? 'aprox' : 'falla' }
  const cerca = puntos.map(p => ({ p, d: Math.round(distanciaM(u, p.geo)) })).sort((a, b) => (a.d - a.p.radio) - (b.d - b.p.radio))[0]
  if (!cerca) return { estado: 'libre', pos: u }
  const { p, d } = cerca
  const pos = { ...u, distancia: d, lugar: p.nombre, lugarId: p.id, radio: p.radio, dx: (u.lng - p.geo.lng) * Math.cos(p.geo.lat * Math.PI / 180), dy: p.geo.lat - u.lat }
  return { estado: u.precision > Math.max(p.radio, 100) ? 'aprox' : d <= p.radio ? 'ok' : 'fuera', pos }
}

export function useUbicacion({ puntos, exige, activa }) {
  const [demo, setDemo] = useState(demoGuardada)
  const [vez, setVez] = useState(0)
  /* Sin un punto en el mapa no hay con qué comparar: se registra dónde marcó, sin exigirle nada. */
  const revisa = exige && puntos.length > 0
  const alEmpezar = { estado: revisa ? 'busca' : 'libre' }
  const [r, setR] = useState(alEmpezar)
  useEffect(() => {
    if (!activa) return
    let vivo = true
    const inicio = Date.now()
    const real = demo === 'real'
    if (!real && !revisa) return // nada que comprobar ni que simular
    if (real) navigator.permissions?.query({ name: 'geolocation' }).then(p => { if (vivo && p.state === 'prompt') setR(x => (x.estado === 'busca' ? { estado: 'pide' } : x)) }).catch(() => {})
    const lectura = !real ? Promise.resolve(simular(demo, (demo === 'otra' && puntos[1]) || puntos[0])) : leer(Math.min(50, ...puntos.map(p => p.radio)))
    lectura.then(u => setTimeout(() => {
      if (!vivo) return
      const res = comparar(u, puntos, !window.matchMedia?.('(pointer: coarse)').matches)
      setR(revisa ? res : { estado: 'libre', pos: res.pos })
    }, revisa ? Math.max(0, MIN_VISIBLE - (Date.now() - inicio)) : 0))
    return () => { vivo = false }
  }, [activa, revisa, demo, vez]) // eslint-disable-line react-hooks/exhaustive-deps
  const probar = d => {
    try { if (d === 'real') sessionStorage.setItem(LLAVE_DEMO, d); else sessionStorage.removeItem(LLAVE_DEMO) } catch { /* sin guardado, solo esta vez */ }
    setDemo(d); setR(alEmpezar); setVez(n => n + 1)
  }
  /* Volver a intentar: si simulaba un problema, ahora sí está en su lugar. */
  const reintentar = () => { setDemo(d => (d === 'real' ? d : 'cerca')); setR(alEmpezar); setVez(n => n + 1) }
  return { ...r, demo, probar, reintentar }
}

/* Lo que se guarda con la marca, para que RR.HH. vea desde dónde se marcó. */
export const ubicacionDeMarca = u => (u.pos ? { lat: +u.pos.lat.toFixed(6), lng: +u.pos.lng.toFixed(6), precision: u.pos.precision, ...(u.pos.distancia != null ? { distancia: u.pos.distancia, lugarId: u.pos.lugarId } : {}) } : null)
