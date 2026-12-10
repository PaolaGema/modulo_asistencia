import { useEffect, useState } from 'react'

/* ¿Caben dos columnas? (opción B de «Colaborador web · Propuestas», 13 nov 2026). En Mi espacio web, desde este
   ancho de ventana las pantallas del celular se reparten en lista y detalle (`components/layout/webDos`);
   más angosta, vuelven a ser la columna del celular. El menú de Mi espacio ocupa unos 300 px. */
const ANCHO_DOS = 1180

export function useAncho() {
  const consulta = `(min-width: ${ANCHO_DOS}px)`
  const [ancho, setAncho] = useState(() => typeof window !== 'undefined' && window.matchMedia(consulta).matches)
  useEffect(() => {
    const m = window.matchMedia(consulta)
    const cambio = () => setAncho(m.matches)
    m.addEventListener('change', cambio)
    return () => m.removeEventListener('change', cambio)
  }, [consulta])
  return ancho
}
