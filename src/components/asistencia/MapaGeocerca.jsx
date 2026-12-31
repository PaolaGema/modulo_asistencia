import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

/* ── LA GEOCERCA EN EL MAPA ──
   El círculo es el radio dentro del cual se puede marcar. Se mueve tocando el mapa o arrastrando el
   punto, y el radio se cambia desde fuera (el control deslizante del formulario). Leaflet y
   OpenStreetMap, como el selector de ubicación de Organización: sin clave ni costo. */

const CENTRO_BOLIVIA = [-16.2902, -63.5887]

/* `persona`: { lat, lng, precision } de quien marcó. Con ella el mapa solo se mira: no se mueve el punto. */
/* `cerca`: [lat, lng] donde arrancar si todavía no hay punto (un lugar vecino ya ubicado). */
export default function MapaGeocerca({ geo, onCambio, cerca = null, persona = null }) {
  const nodo = useRef(null)
  const mapa = useRef(null)
  const marca = useRef(null)
  const circulo = useRef(null)
  const cambio = useRef(onCambio)
  useEffect(() => { cambio.current = onCambio }, [onCambio])

  useEffect(() => {
    const m = L.map(nodo.current, { zoomControl: true, attributionControl: false }).setView(geo ? [geo.lat, geo.lng] : cerca || CENTRO_BOLIVIA, geo ? 16 : cerca ? 14 : 5)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(m)
    if (!persona) m.on('click', e => cambio.current({ lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) }))
    mapa.current = m
    let vivo = true
    setTimeout(() => {
      if (!vivo) return
      m.invalidateSize()
      if (!persona) return
      const p = [persona.lat, persona.lng]
      const azul = L.circle(p, { radius: persona.precision || 1, color: '#1F86F0', weight: 1, fillColor: '#4DA3FF', fillOpacity: 0.12 }).addTo(m)
      L.circleMarker(p, { radius: 7, color: '#fff', weight: 3, fillColor: '#1F86F0', fillOpacity: 1 }).addTo(m)
      const b = azul.getBounds()
      m.fitBounds(geo ? b.extend(L.latLng(geo.lat, geo.lng).toBounds(geo.radio * 2)) : b, { padding: [20, 20], maxZoom: 17, animate: false })
    }, 60)
    return () => { vivo = false; m.remove(); mapa.current = null; marca.current = null; circulo.current = null }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const m = mapa.current
    if (!m || !geo) return
    const pos = [geo.lat, geo.lng]
    if (!marca.current) {
      const icono = L.divIcon({ className: '', html: '<div style="width:18px;height:18px;border-radius:50%;background:#00C27D;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35)"></div>', iconSize: [18, 18], iconAnchor: [9, 9] })
      marca.current = L.marker(pos, { draggable: !persona, icon: icono }).addTo(m)
      marca.current.on('dragend', e => { const p = e.target.getLatLng(); cambio.current({ lat: +p.lat.toFixed(6), lng: +p.lng.toFixed(6) }) })
      circulo.current = L.circle(pos, { radius: geo.radio, color: '#00C27D', weight: 2, fillColor: '#00E091', fillOpacity: 0.18 }).addTo(m)
      m.setView(pos, 16)
    } else {
      marca.current.setLatLng(pos)
      circulo.current.setLatLng(pos).setRadius(geo.radio)
    }
  }, [geo])

  return <div ref={nodo} className="at-mapa" aria-label={persona ? 'Mapa de dónde marcó' : 'Mapa del lugar: toque para mover el punto'} />
}
