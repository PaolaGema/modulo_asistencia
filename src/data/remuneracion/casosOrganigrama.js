/* EL ORGANIGRAMA DE LOS CASOS DE REMUNERACIÓN.

   «Datos de la demo › Colaboradores para Remuneración» carga solo siete personas (ids 70–76). Sin
   esto, Organización quedaba con la estructura pero sin organigrama: ningún cargo, nadie sentado.
   Pedido de Israel (05/10/2026): que Organización tenga información.

   ES EL ORGANIGRAMA DE EJEMPLO DE PAOLA, con dos cambios:
     · Sus cargos quedan VACANTES: los ocupaban los 59 colaboradores de su demo, que este botón no
       carga. La estructura entera se ve; las sillas, vacías.
     · Los siete casos se SIENTAN en un puesto, con jefe, sede y nivel de mando. Donde el ejemplo no
       tenía el cargo, se agrega uno, en el área que dice la ficha de cada persona.

   No toca `orgSeed`: el ejemplo de Paola, con sus 59, sigue igual para «Cargar datos de ejemplo». */
import { orgSeed } from '../organigramaData'

// Persona → el cargo en el que se sienta. Lo que no existía en el ejemplo se crea abajo.
export const PUESTO_DE_CASO = {
  70: 'analista-nom',   // Ximena · Analista de Nóminas · Finanzas · Sucursal Sopocachi
  71: 'gte-op',         // Hernán · Gerente de Operaciones · Operaciones · Casa Matriz
  72: 'asesor-cont',    // Mario · Asesor Contable · Finanzas · de apoyo (staff) · Sopocachi
  73: 'gte-marca',      // Lucía · Gerente de Marca · Marketing · Casa Matriz
  74: 'operario-alm',   // Rubén · Operario de Almacén · Operaciones · 16 de Julio (El Alto)
  75: 'visitadora',     // Daniela · Visitadora Médica · Ventas · El Prado (Cochabamba)
  76: 'gg',             // Andrés · Gerente General · Dirección General · Casa Matriz (ya existía)
}

const NUEVOS = [
  { id: 'gte-op', nombre: 'Gerente de Operaciones', unidadId: 'operaciones', reportaA: 'gg', grado: 'medio', sucursalIds: ['central'] },
  { id: 'analista-nom', nombre: 'Analista de Nóminas', unidadId: 'finanzas', reportaA: 'tesorero', grado: 'bajo', sucursalIds: ['lpz'] },
  { id: 'asesor-cont', nombre: 'Asesor Contable', unidadId: 'finanzas', reportaA: 'tesorero', tipo: 'staff', sucursalIds: ['lpz'] },
  { id: 'gte-marca', nombre: 'Gerente de Marca', unidadId: 'marketing', reportaA: 'dir-mkt', grado: 'medio', sucursalIds: ['central'] },
  { id: 'operario-alm', nombre: 'Operario de Almacén', unidadId: 'operaciones', reportaA: 'coord-log', sucursalIds: ['eal'] },
  { id: 'visitadora', nombre: 'Visitadora Médica', unidadId: 'ventas', reportaA: 'lider-ventas', sucursalIds: ['cbb'] },
]

/* `conservar` (15/12/2026, al traer Remuneración a la app de Asistencia): allí los 59 de ejemplo siguen
   en el directorio con sus datos de pago, así que se quedan sentados donde estaban y los siete casos se
   suman en los puestos nuevos. Un puesto ya ocupado por uno de los 59 —el Gerente General— lo conserva. */
export function organigramaDeCasos({ conservar = false } = {}) {
  const ocupante = Object.fromEntries(Object.entries(PUESTO_DE_CASO).map(([p, c]) => [c, Number(p)]))
  const cargos = [
    ...orgSeed.cargos.map(c => {
      // El coordinador logístico pasa a reportarle al gerente de operaciones, que es nuevo.
      const reportaA = c.id === 'coord-log' ? 'gte-op' : c.reportaA
      const { ocupanteId, ocupantes, ...resto } = c // eslint-disable-line no-unused-vars
      return conservar ? { ...c, reportaA } : { ...resto, reportaA, ocupanteId: null, ocupantes: [] }
    }),
    ...NUEVOS.map(c => ({ ...c, ocupanteId: null, ocupantes: [] })),
  ].map(c => (ocupante[c.id] && !(conservar && c.ocupanteId) ? { ...c, ocupanteId: ocupante[c.id], ocupantes: [ocupante[c.id]] } : c))
  return { ...orgSeed, cargos }
}
