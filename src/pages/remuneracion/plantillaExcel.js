import { datosDeFicha } from '../../data/remuneracion/planilla'
import { valorDe } from './asignacion'
import { nombreValor, sinTildes } from './bonosComunes'

/* LAS COLUMNAS QUE PUEDE LLEVAR UNA PLANTILLA DE EXCEL, además de las que se leen al subirla
   (05/11/2026). Las usan «Subir Excel» de la quincena y del Formulario 110: solo informan, para que
   quien la llena reconozca a cada persona. Los niveles de Organización son los que la empresa
   encendió, con su nombre. Cada pantalla recuerda las que eligió la empresa. */

export const fechaTxt = f => (/^\d{4}-\d{2}-\d{2}/.test(String(f || '')) ? String(f).slice(0, 10).split('-').reverse().join('/') : '')

export function columnasPosibles(ctx) {
  const org = (ctx.criterios || []).filter(c => c.on && (c.eje === 'fisica' || c.eje === 'organizacional'))
  return [
    { id: 'codigo', label: 'Código', de: it => it.persona.ficha?.['3.1'] || '' },
    { id: 'cargo', label: 'Cargo', de: it => it.puesto?.nombre || it.persona.cargo || '' },
    ...org.map(c => ({ id: c.key, label: c.label, de: it => { const v = valorDe(it, c.key); return v ? nombreValor(c.key, v, ctx) : '' } })),
    { id: 'ingreso', label: 'Fecha de ingreso', de: it => fechaTxt(it.persona.ficha?.['3.25']) },
    { id: 'haber', label: 'Haber básico', de: it => datosDeFicha(it.persona).haber || '', numero: true },
  ]
}

/* LA COLUMNA DEL CI en lo que se sube (05/11/2026, prueba de UX): «CI», «C.I.», «C. I.», «Carnet»,
   «Cédula de identidad», «Documento», «Nro. de documento». Antes «C.I.» no se reconocía y se leía
   la primera columna (un «Nro») como si fuera el CI: todas las filas salían con error. */
export function esTituloCi(celda) {
  const s = sinTildes(String(celda ?? '')).replace(/[.\s:_()-]/g, '')
  return /^(nro|numero|n°|no)?(de)?(ci|carnet|carnetdeidentidad|cedula|ceduladeidentidad|documento|documentodeidentidad)$/.test(s)
}
