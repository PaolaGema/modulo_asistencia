import { mesAnterior } from './periodos'

/* LOS JUBILADOS DE EJEMPLO (14/12/2026, aviso 27): para probar con Fabiola la Gestora del jubilado
   y del mayor de 65, un caso por persona. Las fechas salen del mes de hoy, así los avisos siempre
   caen en el mes que se abre:
     660 Elena    · jubilada, decidió no aportar este mes (trámite el día 2), 62 años      → aviso «No aporta» (F1)
     661 Jorge    · cumple 65 el día 20 de este mes, no está jubilado                      → aviso «Cumplió 65» (F2)
     662 Rosa     · jubilada que sigue aportando, 60 años                                  → sin aviso: paga como todos
     663 Víctor   · jubilado que no aporta, en la lista desde hace dos años; cumple 65 el día 8 → aviso «Cumplió 65» aunque ya está en la lista (N1)
     664 Gloria   · jubilada que no aporta, 68 años, haber de Bs 16.000                    → aviso «No aporta»; con el Aporte Nacional Solidario (G11, F7)
     665 Ramiro   · decidió no aportar hace tres meses y nadie lo cargó, 63 años           → aviso «No aporta» con meses ya pagados (F4)
     666 Teresa   · jubilada, sin fecha de jubilación ni respuesta del SIP                 → «Faltan datos»
   Mario (72) ya viene en los casos de Remuneración, guardado a la antigua.
   Los haberes son de ejemplo (8.000 y 16.000, como en las pruebas de la Gestora): los montos de la
   planilla los calcula Souly y los confirma Fabiola; aquí no se escribe ningún resultado. */

export const IDS_JUBILADOS_EJEMPLO = [660, 661, 662, 663, 664, 665, 666]
const POR = 'Ximena Gutiérrez Choque'

function persona(id, nombre, apellidos, haber, nacimiento, gestora, sexo = 'M · Masculino') {
  const [ap, am] = apellidos.split(' ')
  return {
    id, name: `${nombre} ${apellidos}`, email: `${nombre.toLowerCase()}.${ap.toLowerCase()}@demo.souly`, depto: 'Administración', cargo: 'Asistente administrativo',
    rol: 'Colaborador', ingreso: '01/03/2015', status: 'activo', registro: 100, onb: 'n-a', initials: `${nombre[0]}${ap[0]}`, color: '#64748b', ejemploJubilado: true,
    ficha: {
      '1.1': nombre, '1.4': ap, '1.5': am, '1.14': 'Bolivia', '1.10': 'Documento nacional de identidad', '1.11': String(3200000 + id * 131), '1.12': 'LP',
      '1.21': nacimiento, '1.27': sexo, '1.23': 'Bolivia', '1.24': 'si', '1.29': 'Casado(a)',
      '3.7': 'Occidente', '3.8': 'Sucursal El Prado', '3.5': 'Administración', '3.12': 'Asistente administrativo', '3.25': '2015-03-01',
      '3.32': '1 · Tiempo indefinido', '3.33': '1 · Escrito',
      '3.43': 'si', '3.44': 'Gestora Pública', '3.45': `7${id}-${id * 3}`, '3.46': '01 · La Paz', '3.47': 'D · Dependiente', '3.48': 'no',
      '3.49': 'si', '3.50': '1 · Caja Nacional de Salud (C.N.S.)', '3.55': '001 · La Paz', '3.56': 'si',
      '3.65': String(haber), '3.67': 'Mensual', '3.68': 'Mensual', '3.69a': 'no',
      '3.73': 'si', '3.74': 'si', '3.77': 'no', '3.81': 'si', '3.83': 'no',
      '3.88': 'Transferencia bancaria', '3.89': 'Banco Unión', '3.90': 'Caja de ahorro', '3.91': `1-${id}0${id}`, '3.93': 'BOB · Boliviano', '3.95': 'si',
      ...gestora,
    },
  }
}

export function jubiladosDeEjemplo(hoy) {
  const Y = Number(hoy.slice(0, 4))
  const M = hoy.slice(0, 7)
  const MM = M.slice(5, 7)
  const hace = n => { let m = M; for (let i = 0; i < n; i++) m = mesAnterior(m); return m }
  const nac = edad => `${Y - edad}-01-05` // cumple en enero: tiene esa edad todo el año
  const noAporta = (desde, jub) => ({ '3.48': 'si', '3.48b': jub, '3.48c': 'Decidió no aportar', '3.48d': desde })

  const personas = [
    persona(660, 'Elena', 'Vargas Rojas', 8000, nac(62), noAporta(`${M}-02`, `${Y - 1}-06-01`), 'F · Femenino'),
    persona(661, 'Jorge', 'Salinas Mamani', 8000, `${Y - 65}-${MM}-20`, {}),
    persona(662, 'Rosa', 'Choque Flores', 8000, nac(60), { '3.48': 'si', '3.48b': `${Y - 1}-02-01`, '3.48c': 'Sigue aportando' }, 'F · Femenino'),
    persona(663, 'Víctor', 'Paredes Quispe', 8000, `${Y - 65}-${MM}-08`, noAporta(`${Y - 2}-04-10`, `${Y - 2}-03-01`)),
    persona(664, 'Gloria', 'Mendoza Ríos', 16000, nac(68), noAporta(`${Y - 3}-06-01`, `${Y - 3}-05-01`), 'F · Femenino'),
    persona(665, 'Ramiro', 'Cáceres Luna', 8000, nac(63), noAporta(`${hace(3)}-10`, `${hace(5)}-01`)),
    persona(666, 'Teresa', 'Aguilar Soria', 8000, nac(66), { '3.48': 'si' }, 'F · Femenino'),
  ]
  // Víctor ya estaba en la lista: sin renta de vejez desde su trámite, guardado por RRHH.
  const desdeV = `${Y - 2}-04`
  const lista = [{
    id: 'aeej663', personaId: 663, desde: desdeV, situacion: 'jubiladoNoAporta', sinCobrar: ['Renta de vejez'], creada: `${desdeV}-15T10:00:00`, ejemplo: true,
    historial: [{ cuando: `${desdeV}-15T10:00:00`, quien: POR, que: 'Tasas guardadas (desde la ficha)', detalle: [`Desde ${desdeV.slice(5)}/${desdeV.slice(0, 4)}: no paga renta de vejez`] }],
  }]
  return { personas, lista }
}
