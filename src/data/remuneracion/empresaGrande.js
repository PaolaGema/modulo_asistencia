/* UNA EMPRESA GRANDE DE EJEMPLO (21/10/2026).

   Pedido de Israel: «que en la carga de datos haya un organigrama con personas más completo; te
   puedes inventar los datos». Los siete casos de Remuneración prueban el cálculo, pero con siete
   personas no se ve nada de lo que se diseñó para 1.000: los filtros de las tablas, «Elegir las N
   que coinciden», los criterios de Organización con cientos de personas, las páginas.

   Así que esto agrega, alrededor de los siete casos, 93 personas INVENTADAS (nombres,
   carnets y cuentas no son de nadie), con todo lo que la planilla y Organización leen:
     · el organigrama: un cuadro por persona, con su jefe —Jefe de Farmacia en cada sucursal,
       Gerente de Ventas con un supervisor por regional, Supervisor de Almacén en cada depósito—;
     · la estructura: las mismas regionales, sucursales y depósitos de siempre, y cuatro unidades
       nuevas debajo de Operaciones y de Ventas;
     · la ficha completa: lugar (3.7, 3.8, 3.10), unidad de negocio y organizacional (3.3, 3.5),
       ingreso, haber, Gestora, Caja, sucursal ante el Ministerio, RC-IVA, banco y correos (un 8 %
       sin correo, para ver «Sin correo» en las boletas).
   Es determinista: cargarlo dos veces da la misma gente. Los ids van desde el 1001, así que no
   pisan a nadie de la demo ni a los que se den de alta.

   DE 326 A 93 (03/11/2026, Israel: «reduzcamos a solo 100»). La demo guarda todo en el navegador,
   que da unos 5 millones de caracteres, y con 333 personas un mes aprobado ocupaba 1,25 millones.
   Con 100 en total se mantiene la misma forma —las tres regionales, las nueve farmacias, los dos
   depósitos, todos los cargos y jefes— con menos gente en cada equipo. */
export const RANGO_GENERADOS = [1001, 9999]

import { organigramaDeCasos } from './casosOrganigrama'

const N_F = ['María', 'Ana', 'Carla', 'Gabriela', 'Daniela', 'Paola', 'Andrea', 'Lucía', 'Rocío', 'Silvia', 'Patricia', 'Sandra', 'Karen', 'Wendy', 'Jhanet', 'Mónica', 'Verónica', 'Ximena', 'Fernanda', 'Lidia', 'Rosa', 'Elena', 'Adriana', 'Cinthia', 'Noelia', 'Mariela', 'Roxana', 'Teresa', 'Yolanda', 'Beatriz']
const N_M = ['Juan', 'Carlos', 'Luis', 'Jorge', 'José', 'Miguel', 'Marcelo', 'Fernando', 'Sergio', 'Diego', 'Ramiro', 'Gonzalo', 'Iván', 'Edwin', 'Nelson', 'Víctor', 'Hernán', 'Rodrigo', 'Álvaro', 'Wilson', 'Freddy', 'Jhonny', 'Mauricio', 'Pablo', 'Daniel', 'Alejandro', 'Óscar', 'Rubén', 'Javier', 'Raúl']
const APE = ['Mamani', 'Quispe', 'Choque', 'Condori', 'Flores', 'Gutiérrez', 'Rojas', 'Vargas', 'Torrez', 'Apaza', 'Huanca', 'Limachi', 'Ticona', 'Villca', 'Copa', 'Cruz', 'Laura', 'Nina', 'Paco', 'Pérez', 'Ramos', 'Salazar', 'Medina', 'Arce', 'Ayala', 'Calle', 'Chambi', 'Tarqui', 'Alanoca', 'Suárez', 'Montaño', 'Rivero', 'Justiniano', 'Áñez', 'Vaca', 'Peña', 'Claros', 'Ortiz', 'Mercado', 'Soliz']
const COLORES = ['#0891b2', '#475569', '#7c3aed', '#db2777', '#059669', '#d97706', '#2563eb', '#dc2626', '#0d9488', '#9333ea']
const BANCOS = ['Banco Unión', 'Banco Nacional de Bolivia', 'Banco Mercantil Santa Cruz', 'Banco BISA', 'Banco de Crédito BCP', 'Banco Económico', 'Banco Ganadero', 'Banco Solidario (BancoSol)']

/* Las sedes de siempre (organigramaData), con lo que la ficha necesita de cada una. */
const SEDES = {
  central: { nombre: 'Casa Matriz Equipetrol', reg: 'Oriente', ext: 'SC', ciudad: 'Santa Cruz', ovt: '002 · Santa Cruz', gst: '02 · Santa Cruz' },
  mtr: { nombre: 'Sucursal Montero', reg: 'Oriente', ext: 'SC', ciudad: 'Santa Cruz', ovt: '002 · Santa Cruz', gst: '02 · Santa Cruz' },
  lpz: { nombre: 'Sucursal Sopocachi', reg: 'Occidente', ext: 'LP', ciudad: 'La Paz', ovt: '001 · La Paz', gst: '01 · La Paz' },
  eal: { nombre: 'Sucursal 16 de Julio', reg: 'Occidente', ext: 'LP', ciudad: 'La Paz', ovt: '010 · El Alto', gst: '01 · La Paz' },
  oru: { nombre: 'Sucursal Plaza 10 de Febrero', reg: 'Occidente', ext: 'OR', ciudad: 'Oruro', ovt: '001 · La Paz', gst: '01 · La Paz' },
  pot: { nombre: 'Sucursal Villa Imperial', reg: 'Occidente', ext: 'PT', ciudad: 'Potosí', ovt: '001 · La Paz', gst: '01 · La Paz' },
  cbb: { nombre: 'Sucursal El Prado', reg: 'Valles', ext: 'CB', ciudad: 'Cochabamba', ovt: '003 · Cochabamba', gst: '03 · Cochabamba' },
  sre: { nombre: 'Sucursal La Recoleta', reg: 'Valles', ext: 'CH', ciudad: 'Sucre', ovt: '003 · Cochabamba', gst: '03 · Cochabamba' },
  tja: { nombre: 'Sucursal Las Américas', reg: 'Valles', ext: 'TJ', ciudad: 'Tarija', ovt: '003 · Cochabamba', gst: '03 · Cochabamba' },
}
const FARMACIAS = ['central', 'mtr', 'lpz', 'eal', 'oru', 'pot', 'cbb', 'sre', 'tja']
const DEPOSITOS = [{ sede: 'central', centro: 'Depósito Central' }, { sede: 'eal', centro: 'Depósito El Alto' }]
const REGIONES = [{ reg: 'Oriente', sede: 'central' }, { reg: 'Occidente', sede: 'lpz' }, { reg: 'Valles', sede: 'cbb' }]

/* Las unidades nuevas, debajo de las de siempre. */
export const UNIDADES_GRANDE = [
  { id: 'atencion-farm', nombre: 'Atención en Farmacias', corto: 'Farmacias', padreId: 'operaciones' },
  { id: 'logistica', nombre: 'Logística', corto: 'Logística', padreId: 'operaciones' },
  { id: 'visita-medica', nombre: 'Visita Médica', corto: 'Visita Médica', padreId: 'ventas' },
  { id: 'ventas-inst', nombre: 'Ventas Institucionales', corto: 'Institucionales', padreId: 'ventas' },
]
const NEGOCIO = { 'atencion-farm': 'Farmacias', logistica: 'Distribución', 'visita-medica': 'Farmacias', 'ventas-inst': 'Institucional', ventas: 'Farmacias' }
const NOMBRE_UNIDAD = { 'atencion-farm': 'Atención en Farmacias', logistica: 'Logística', 'visita-medica': 'Visita Médica', 'ventas-inst': 'Ventas Institucionales', ventas: 'Ventas', operaciones: 'Operaciones' }
const HABER = { 'Jefe de Farmacia': [6800, 8200], 'Químico Farmacéutico': [5200, 6400], 'Auxiliar de Farmacia': [3300, 3900], Cajero: [3300, 3700], Vendedor: [3400, 4200],
  'Supervisor de Almacén': [5600, 6600], 'Operario de Almacén': [3300, 3800], Chofer: [3600, 4300], Repartidor: [3300, 3800],
  'Gerente de Ventas': [16000, 16000], 'Supervisor de Ventas': [8500, 9800], 'Visitador Médico': [5200, 6500], 'Ejecutivo Institucional': [6000, 7400] }

export function empresaGrande() {
  let s = 20261021
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
  const de = l => l[Math.floor(r() * l.length)]
  const entre = (a, b) => Math.round(a + r() * (b - a))
  const base = organigramaDeCasos()
  const cargos = []
  const personas = []
  const cis = new Set()
  let id = 1001

  function persona(cargoNombre, unidadId, sedeKey, cargoId, { centro = '', jefatura = false } = {}) {
    const mujer = r() < 0.52
    const nombre = de(mujer ? N_F : N_M)
    const ap1 = de(APE); let ap2 = de(APE); if (ap2 === ap1) ap2 = de(APE)
    let ci; do { ci = String(entre(2100000, 9899999)) } while (cis.has(ci)); cis.add(ci)
    const sede = SEDES[sedeKey]
    const ingreso = `${entre(2005, 2026)}-${String(entre(1, 12)).padStart(2, '0')}-${String(entre(1, 28)).padStart(2, '0')}`
    const hoy = '2026-10-01'
    const ing = ingreso > hoy ? '2026-09-01' : ingreso
    const [hMin, hMax] = HABER[cargoNombre] || [3300, 5000]
    const haber = Math.round(entre(hMin, hMax) / 10) * 10
    const slug = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    const correoPers = r() < 0.08 ? '' : `${slug(nombre)}.${slug(ap1)}${entre(1, 99)}@gmail.com`
    const pid = id++
    const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    personas.push({
      id: pid, name: `${nombre} ${ap1} ${ap2}`, email: `${slug(nombre)}.${slug(ap1)}@farmavida.com.bo`,
      depto: NOMBRE_UNIDAD[unidadId] || unidadId, cargo: cargoNombre, rol: jefatura ? 'Líder de área' : 'Colaborador',
      ingreso: `${ing.slice(8, 10)} ${MESES[Number(ing.slice(5, 7)) - 1]} ${ing.slice(0, 4)}`, status: 'activo', registro: 100, onb: 'n-a',
      initials: `${nombre[0]}${ap1[0]}`, color: de(COLORES),
      ficha: {
        '1.1': nombre, '1.4': ap1, '1.5': ap2,
        '1.14': 'Bolivia', '1.10': 'Documento nacional de identidad', '1.11': ci, '1.12': sede.ext,
        '1.21': `${entre(1968, 2004)}-${String(entre(1, 12)).padStart(2, '0')}-${String(entre(1, 28)).padStart(2, '0')}`,
        '1.27': mujer ? 'F · Femenino' : 'M · Masculino', '1.23': 'Bolivia', '1.22': sede.ciudad, '1.24': 'si',
        '1.29': de(['Soltero(a)', 'Casado(a)', 'Soltero(a)', 'Unión libre']), '1.36': `+591 7${entre(10, 79)} ${entre(10, 99)} ${entre(100, 999)}`,
        ...(correoPers ? { '1.39': correoPers } : {}),
        ...(jefatura ? { '3.22': `${slug(nombre)}.${slug(ap1)}@farmavida.com.bo` } : {}),
        '3.1': String(pid),
        '3.7': sede.reg, '3.8': sede.nombre, ...(centro ? { '3.10': centro } : {}),
        '3.3': NEGOCIO[unidadId] || 'Institucional', '3.5': NOMBRE_UNIDAD[unidadId] || unidadId,
        '3.11': cargoId, '3.12': jefatura ? 'Administrativo' : 'Operativo', '3.25': ing,
        '3.32': '1 · Tiempo indefinido', '3.33': '1 · Escrito', '3.35': `CT-${ing.slice(0, 4)}-${String(pid).padStart(4, '0')}`,
        '3.43': 'si', '3.44': 'Gestora Pública', '3.45': `${entre(1000, 9999)}-${ci.slice(0, 4)}-${entre(10, 99)}`, '3.46': sede.gst, '3.47': 'D · Dependiente', '3.48': 'no',
        '3.49': 'si', '3.50': '1 · Caja Nacional de Salud (C.N.S.)', '3.51': `CNS-${entre(1000000, 9999999)}`, '3.52': sede.ciudad,
        '3.55': sede.ovt, '3.56': 'si', '3.57': `RC-${ci.slice(0, 4)}-${entre(10, 99)}`,
        '3.65': String(haber), '3.67': 'Mensual', '3.68': 'Mensual', '3.69a': 'no',
        '3.88': 'Transferencia bancaria', '3.89': de(BANCOS), '3.90': 'Caja de ahorro', '3.91': `${entre(1000, 4999)}-${ci.slice(0, 4)}-${entre(10, 99)}`, '3.93': 'BOB · Boliviano', '3.95': 'si',
      },
    })
    return pid
  }
  function cuadro(cid, nombre, unidadId, reportaA, sedeKey, opciones = {}) {
    const pid = persona(nombre, unidadId, sedeKey, cid, opciones)
    cargos.push({ id: cid, nombre, unidadId, reportaA, ocupanteId: pid, ocupantes: [pid], ...(opciones.grado ? { grado: opciones.grado } : {}), sucursalIds: [sedeKey] })
    return cid
  }

  // Ventas: un gerente y un supervisor por regional, con visitadores y ejecutivos institucionales.
  const gv = cuadro('gr-gte-ventas', 'Gerente de Ventas', 'ventas', 'gg', 'central', { grado: 'medio', jefatura: true })
  for (const { reg, sede } of REGIONES) {
    const sup = cuadro(`gr-sup-v-${reg.toLowerCase()}`, 'Supervisor de Ventas', 'visita-medica', gv, sede, { grado: 'bajo', jefatura: true })
    const sedesReg = FARMACIAS.filter(k => SEDES[k].reg === reg)
    for (let i = 0; i < 3; i++) cuadro(`gr-vis-${reg.toLowerCase()}-${i}`, 'Visitador Médico', 'visita-medica', sup, sedesReg[i % sedesReg.length])
    for (let i = 0; i < 1; i++) cuadro(`gr-inst-${reg.toLowerCase()}-${i}`, 'Ejecutivo Institucional', 'ventas-inst', sup, sede)
  }
  // Cada farmacia: un jefe y su equipo.
  for (const k of FARMACIAS) {
    const jefe = cuadro(`gr-jf-${k}`, 'Jefe de Farmacia', 'atencion-farm', 'gte-op', k, { grado: 'bajo', jefatura: true })
    const grande = ['central', 'lpz', 'cbb'].includes(k)
    const equipo = [['Químico Farmacéutico', 1], ['Auxiliar de Farmacia', grande ? 4 : 2], ['Cajero', grande ? 2 : 1], ['Vendedor', grande ? 2 : 1]]
    for (const [nombre, n] of equipo) for (let i = 0; i < n; i++) cuadro(`gr-${k}-${nombre.split(' ')[0].toLowerCase()}-${i}`, nombre, 'atencion-farm', jefe, k)
  }
  // Los depósitos: logística.
  for (const { sede, centro } of DEPOSITOS) {
    const sup = cuadro(`gr-sup-alm-${sede}`, 'Supervisor de Almacén', 'logistica', 'gte-op', sede, { grado: 'bajo', jefatura: true, centro })
    const equipo = [['Operario de Almacén', sede === 'central' ? 3 : 2], ['Chofer', 1], ['Repartidor', 1]]
    for (const [nombre, n] of equipo) for (let i = 0; i < n; i++) cuadro(`gr-${sede}-${nombre.split(' ')[0].toLowerCase()}-${i}`, nombre, 'logistica', sup, sede, { centro })
  }

  const org = { ...base, unidades: [...base.unidades, ...UNIDADES_GRANDE], cargos: [...base.cargos, ...cargos] }
  return { org, personas }
}
