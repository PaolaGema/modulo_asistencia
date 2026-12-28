import { CADENA_INICIAL } from './aprobacion'
import { CONFIG_RETIROS_INICIAL, calcularFiniquito, mesesDelPromedio, tiempoEntre } from './retiros'
import { masAnios, masDias, montoQuinquenio } from './quinquenios'
import { CONFIG_VACACIONES_INICIAL, vacacionAlRetiro } from './vacaciones'
import { SMN_INICIAL, smnVigenteEn } from './parametrosGenerales'

/* LOS CASOS DE FINIQUITO DE EJEMPLO (05/12/2026, pedido de Israel para la demo del CEO: «datos de
   ejemplo para finiquito»). Se cargan desde «Datos de la demo › Casos de finiquito».

   SEIS PERSONAS NUEVAS (ids 650–655), una por escenario de lo validado con Fabiola el 21/11:
     650 Rodrigo   renuncia con 4 años y 7 meses        indemnización, aguinaldo y vacación · en borrador
     651 Carla     retiro forzoso con 8 años             suma el desahucio (3 promedios) · aprobado, falta pagar
     652 Jorge     renuncia con 12 años y 2 quinquenios  la indemnización cuenta desde el último (método A) · pagado y visado
     653 Valeria   renuncia a los 2 meses y 10 días      menos de 90 días: no corresponde finiquito · solo el aviso
                   (antes 2 meses y 28 días; desde el 09/12 los 90 días se cuentan en el calendario y eso ya eran 91)
     654 Marco     más de 6 días seguidos sin ir (art. 16) sin indemnización ni desahucio · en borrador
     655 Silvia    vence su contrato a plazo fijo de 1 año la empresa decide la indemnización · solo el aviso

   SON PERSONAS NUEVAS A PROPÓSITO: no tocan a los siete casos de la planilla ni a la empresa grande,
   así que funcionan con cualquier demo cargada. Sus sueldos de los tres meses del promedio van
   ESCRITOS (como alguien cuyos meses son de antes de Souly): el finiquito dice «escrito» en vez de
   «planilla». Las fechas se arman alrededor del mes abierto de la planilla: los retiros caen en ese
   mes, salvo el de Jorge, que ya se pagó el mes anterior. Volver a cargarlos reemplaza los anteriores. */

/* 08/12/2026, con la maqueta «Flujos mejorados», dos quinquenios en camino (siguen trabajando):
     656 Gabriela  5 años y 3 meses: pide su quinquenio DESDE EL CELULAR · por revisar
     657 Andrés    3 años y 2 meses: un ADELANTO DE INDEMNIZACIÓN de menos de 5 años · aprobado */
export const IDS_RETIROS_EJEMPLO = [650, 651, 652, 653, 654, 655, 656, 657]
const POR = 'Datos de la demo'
const dos = n => String(n).padStart(2, '0')
const mesMas = (per, n) => { const [a, m] = per.split('-').map(Number); const t = a * 12 + (m - 1) + n; return `${Math.floor(t / 12)}-${dos(t % 12 + 1)}` }
const dia = (per, d) => `${per}-${dos(d)}`
const sumarDias = (iso, n) => { const x = new Date(iso + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) }
/* La fecha de ingreso que da exactamente ese tiempo trabajado hasta el retiro, contado a mano. */
const ingresoPara = (retiro, a, m, d) => {
  const [y, mm, dd] = retiro.split('-').map(Number)
  let t = (y - a) * 12 + (mm - 1) - m
  let dia1 = dd - d
  if (dia1 < 1) { dia1 += 30; t -= 1 }
  return `${Math.floor(t / 12)}-${dos(t % 12 + 1)}-${dos(Math.min(dia1, 28))}`
}
const ESCALA = [[25, 50], [20, 42], [15, 34], [11, 26], [8, 18], [5, 11], [2, 5]]
const pctAntiguedad = anios => (ESCALA.find(([desde]) => anios >= desde) || [0, 0])[1]

/* La ficha de una persona inventada: lo que Planillas lee, con datos que no son de nadie. */
function persona(id, nombre, apellidos, cargo, area, tipo, haber, ingreso, extra = {}) {
  const [ap, am] = apellidos.split(' ')
  const corto = `${nombre} ${apellidos}`
  return {
    id, name: corto, email: `${nombre.toLowerCase()}.${ap.toLowerCase()}@demo.souly`, depto: area, cargo, rol: 'Colaborador',
    ingreso: '', status: 'activo', registro: 100, onb: 'n-a', initials: `${nombre[0]}${ap[0]}`, color: '#64748b',
    ficha: {
      '1.1': nombre, '1.4': ap, '1.5': am, '1.14': 'Bolivia', '1.10': 'Documento nacional de identidad', '1.11': String(4100000 + id * 137), '1.12': 'LP',
      '1.21': `19${80 + (id % 15)}-0${1 + (id % 8)}-1${id % 9}`, '1.27': extra.sexo || 'M · Masculino', '1.23': 'Bolivia', '1.24': 'si', '1.29': 'Soltero(a)',
      '3.7': 'Occidente', '3.8': 'Sucursal El Prado', '3.5': area, '3.12': tipo, '3.25': ingreso,
      '3.32': extra.contrato || '1 · Tiempo indefinido', '3.33': '1 · Escrito',
      '3.43': 'si', '3.44': 'Gestora Pública', '3.45': `5${id}-${id * 7}`, '3.46': '01 · La Paz', '3.47': 'D · Dependiente', '3.48': 'no',
      '3.49': 'si', '3.50': '1 · Caja Nacional de Salud (C.N.S.)', '3.55': '001 · La Paz', '3.56': 'si',
      '3.65': String(haber), '3.67': 'Mensual', '3.68': 'Mensual', '3.69a': 'no',
      '3.73': 'si', '3.74': 'si', '3.77': 'no', '3.81': 'si', '3.83': 'no',
      '3.88': 'Transferencia bancaria', '3.89': 'Banco Unión', '3.90': 'Caja de ahorro', '3.91': `1-${id}0${id}`, '3.93': 'BOB · Boliviano', '3.95': 'si',
    },
  }
}

/* LOS TRES MESES DEL PROMEDIO, escritos: haber + bono de antigüedad del mes (+ lo variable). */
function sueldos(p, fechaRetiro, smnLista, variable = [0, 0, 0]) {
  const haber = Number(p.ficha['3.65'])
  return Object.fromEntries(mesesDelPromedio(fechaRetiro).map((per, i) => {
    const anios = tiempoEntre(p.ficha['3.25'], `${per}-28`).a
    const smn = smnVigenteEn(smnLista, `${per}-01`)?.valor || 3300
    return [per, Math.round((haber + smn * 3 * pctAntiguedad(anios) / 100 + variable[i]) * 100) / 100]
  }))
}

const hist = (cuando, que, detalle) => ({ cuando, quien: POR, que, ...(detalle ? { detalle: [].concat(detalle) } : {}) })

/* Todo lo que hay que escribir: personas, retiros, quinquenios cobrados y saldos de vacación. */
export function retirosDeEjemplo({ mesAbierto, smnLista = SMN_INICIAL, cfgRetiros = {}, cfgVac = CONFIG_VACACIONES_INICIAL } = {}) {
  const M = mesAbierto
  const antes = mesMas(M, -1)
  const ahora = `${dia(M, 1)}T09:00:00`
  const cfg = { ...CONFIG_RETIROS_INICIAL, ...cfgRetiros }

  const fr = { 650: dia(M, 12), 651: dia(M, 15), 652: dia(antes, 20), 653: dia(M, 10), 654: dia(M, 8), 655: dia(M, 14) }
  const personas = [
    persona(650, 'Rodrigo', 'Vargas Paz', 'Supervisor de Ventas', 'Ventas', 'Administrativo', 7200, ingresoPara(fr[650], 4, 7, 0)),
    persona(651, 'Carla', 'Mendoza Arias', 'Analista Contable', 'Finanzas', 'Administrativo', 6800, ingresoPara(fr[651], 8, 3, 0), { sexo: 'F · Femenino' }),
    persona(652, 'Jorge', 'Quispe Mamani', 'Jefe de Almacén', 'Operaciones', 'Administrativo', 6000, ingresoPara(fr[652], 12, 2, 0)),
    persona(653, 'Valeria', 'Soria Rojas', 'Promotora de Ventas', 'Ventas', 'Administrativo', 3800, ingresoPara(fr[653], 0, 2, 10), { sexo: 'F · Femenino' }),
    persona(654, 'Marco', 'Flores Cruz', 'Chofer Repartidor', 'Operaciones', 'Obrero', 4500, ingresoPara(fr[654], 3, 4, 0)),
    persona(655, 'Silvia', 'Choque Limachi', 'Asistente Administrativa', 'Administración', 'Administrativo', 4200, ingresoPara(fr[655], 1, 0, 0), { sexo: 'F · Femenino', contrato: '2 · A plazo fijo' }),
    persona(656, 'Gabriela', 'Torres Vaca', 'Jefa de Compras', 'Operaciones', 'Administrativo', 8200, ingresoPara(dia(M, 2), 5, 3, 0), { sexo: 'F · Femenino' }),
    persona(657, 'Andrés', 'Rojas Lima', 'Técnico de Sistemas', 'Tecnología', 'Administrativo', 6400, ingresoPara(dia(antes, 18), 3, 2, 0)),
  ]
  const p = id => personas.find(x => x.id === id)

  /* Jorge cobró sus dos quinquenios (de 5 años cada uno) antes de usar Souly. */
  const ingJ = p(652).ficha['3.25']
  const anio = (iso, n) => `${Number(iso.slice(0, 4)) + n}${iso.slice(4)}`
  const quinquenios = [
    { id: 'demo-q-652a', personaId: 652, tipo: 'previo', desde: ingJ, hasta: sumarDias(anio(ingJ, 5), -1), carta: '', promedio: 0, monto: 26500, meses: [], estado: 'pagado', creado: ahora, por: POR, historial: [hist(ahora, 'Registró un quinquenio cobrado antes de Souly: Bs 26.500,00')] },
    { id: 'demo-q-652b', personaId: 652, tipo: 'previo', desde: anio(ingJ, 5), hasta: sumarDias(anio(ingJ, 10), -1), carta: '', promedio: 0, monto: 29800, meses: [], estado: 'pagado', creado: ahora, por: POR, historial: [hist(ahora, 'Registró un quinquenio cobrado antes de Souly: Bs 29.800,00')] },
  ]

  /* El saldo de vacación con el que empezaron en Souly (sin esto, Souly contaría todas las
     gestiones desde el ingreso como no usadas). */
  const vacIni = (id, desde, dias) => ({ id: `demo-v-${id}`, personaId: id, tipo: 'inicial', desde, dias, nota: 'Saldo al empezar en Souly', creado: ahora, por: POR })
  const movsVac = [vacIni(650, dia(mesMas(M, -3), 1), 12), vacIni(651, dia(mesMas(M, -3), 1), 20), vacIni(652, dia(mesMas(antes, -3), 1), 8), vacIni(654, dia(mesMas(M, -3), 1), 4), vacIni(656, dia(mesMas(M, -3), 1), 15), vacIni(657, dia(mesMas(M, -3), 1), 9)]

  const retiro = (id, motivo, estado, diasAviso, extra = {}) => {
    const fechaAviso = sumarDias(fr[id], -diasAviso)
    return {
      id: `demo-re-${id}`, personaId: id, fechaAviso, fechaRetiro: fr[id], motivo, estado, creado: `${fechaAviso}T10:00:00`, por: POR,
      mesesManuales: extra.mesesManuales,
      historial: [...(extra.historial || []), hist(`${fechaAviso}T10:00:00`, 'Registró el aviso de retiro')],
      ...(extra.resto || {}),
    }
  }
  const smnDe = fecha => smnVigenteEn(smnLista, fecha)?.valor || 3300
  /* El finiquito ya aprobado se guarda calculado, como lo deja la pantalla al aprobar. */
  const congelar = (r, aprobado) => {
    const per = p(r.personaId)
    const meses = mesesDelPromedio(r.fechaRetiro).map(x => ({ per: x, monto: r.mesesManuales?.[x] ?? 0, de: 'escrito' }))
    const fin = calcularFiniquito({ persona: per, retiro: r, promedioMeses: meses, quinquenios, diasVacacion: vacacionAlRetiro(per, movsVac, r.fechaRetiro, cfgVac).dias, cfg, smn: smnDe(r.fechaRetiro), netoMes: 0 })
    return { ...fin, aprobado, por: POR }
  }

  const rodrigo = retiro(650, 1, 'borrador', 15, { mesesManuales: sueldos(p(650), fr[650], smnLista, [850, 1200, 640]) })
  const carla0 = retiro(651, 10, 'aprobado', 0, { mesesManuales: sueldos(p(651), fr[651], smnLista) })
  /* Carla: aprobada, en «Formulario y carpeta» (08/12/2026): el pago todavía sin preparar. */
  const carla = { ...carla0, finiquito: congelar(carla0, `${sumarDias(fr[651], 2)}T16:00:00`), pago: { forma: 'Transferencia', banco: 'Banco Mercantil Santa Cruz' },
    aprobacion: { cadena: CADENA_INICIAL, pasoActual: 0, aprobaciones: [{ paso: 0, nombre: CADENA_INICIAL.pasos[0].nombre, quien: POR, cuando: `${sumarDias(fr[651], 2)}T16:00:00` }] },
    historial: [hist(`${sumarDias(fr[651], 2)}T16:00:00`, 'Aprobó el finiquito'), ...carla0.historial] }
  const jorge0 = retiro(652, 1, 'pagado', 15, { mesesManuales: sueldos(p(652), fr[652], smnLista) })
  const jorge = { ...jorge0, finiquito: congelar(jorge0, `${sumarDias(fr[652], 2)}T16:00:00`), firmado: sumarDias(fr[652], 3),
    pago: { fecha: sumarDias(fr[652], 6), forma: 'Cheque', banco: 'Banco Unión', cheque: '0045821', preparado: `${sumarDias(fr[652], 4)}T11:00:00`, respaldo: { nombre: 'Cheque 0045821.pdf', tamano: 84000 } },
    visado: { fecha: sumarDias(fr[652], 6), jefatura: 'Jefatura Departamental de Trabajo La Paz', tramite: 'JDT-LP 4821', archivo: { nombre: 'Finiquito visado - Jorge Quispe.pdf', tamano: 412000 } },
    carpeta: { deposito: { nombre: 'Depósito Bs 39.pdf', tamano: 51000 }, gestora: { nombre: 'Extracto Gestora.pdf', tamano: 120000 }, folder: true, empresa: true },
    historial: [hist(`${sumarDias(fr[652], 6)}T12:00:00`, 'Subió el finiquito visado: pagado y cerrado', 'Visado el ' + sumarDias(fr[652], 6).split('-').reverse().join('/')), hist(`${sumarDias(fr[652], 4)}T11:00:00`, 'Preparó el pago', 'Cheque · Banco Unión · N.º 0045821'), hist(`${sumarDias(fr[652], 2)}T16:00:00`, 'Aprobó el finiquito'), ...jorge0.historial] }
  const valeria = retiro(653, 1, 'avisado', 10, { mesesManuales: sueldos(p(653), fr[653], smnLista) })
  /* Marco: el finiquito enviado a aprobar (la cadena de Parámetros › Aprobación). */
  const marco0 = retiro(654, 7, 'revision', 0, { mesesManuales: sueldos(p(654), fr[654], smnLista) })
  const marco = { ...marco0, finiquito: { ...congelar(marco0, undefined), aprobado: undefined, enviado: `${sumarDias(fr[654], 1)}T10:00:00` },
    aprobacion: { cadena: CADENA_INICIAL, pasoActual: 0, aprobaciones: [], envioId: 99, envioPor: POR },
    historial: [hist(`${sumarDias(fr[654], 1)}T10:00:00`, 'Envió el finiquito a aprobar'), ...marco0.historial] }
  const silvia = retiro(655, 2, 'avisado', 30, { mesesManuales: sueldos(p(655), fr[655], smnLista) })

  /* Los dos quinquenios en camino: el promedio, escrito como en los retiros; el monto, como lo calcula Souly. */
  const pedido = (id, tipo, carta, desde, hasta, extra) => {
    const sue = sueldos(p(id), carta, smnLista)
    const meses = Object.entries(sue).map(([per, monto]) => ({ per, monto, de: 'escrito' }))
    const c = montoQuinquenio(tipo, meses, desde, hasta)
    return { id: `demo-q-${id}`, personaId: id, tipo, desde, hasta, carta, promedio: c.promedio, monto: c.monto, tiempo: c.tiempo, meses, creado: `${carta}T09:00:00`, por: POR, ...extra(c) }
  }
  const ingG = p(656).ficha['3.25']
  quinquenios.push(pedido(656, 'quinquenio', dia(M, 2), ingG, masDias(masAnios(ingG, 5), -1), c => ({
    estado: 'solicitado', origen: 'celular', por: 'Gabriela Torres Vaca', aprobacion: { cadena: CADENA_INICIAL, pasoActual: 0, aprobaciones: [], envioId: null },
    respaldo: { nombre: 'Carta de solicitud - Gabriela Torres.pdf', tamano: 96000 },
    historial: [hist(`${dia(M, 2)}T09:00:00`, 'Pidió su quinquenio desde el celular', `Bs ${c.monto.toLocaleString('es-ES', { minimumFractionDigits: 2, useGrouping: 'always' })}`)].map(h => ({ ...h, quien: 'Gabriela Torres Vaca (colaboradora)' })),
  })))
  const ingA = p(657).ficha['3.25']
  const cartaA = dia(antes, 18)
  quinquenios.push(pedido(657, 'adelanto', cartaA, ingA, masDias(cartaA, -1), () => ({
    estado: 'aprobado', origen: 'pantalla', aprobado: `${sumarDias(cartaA, 3)}T15:00:00`, aprobadoPor: POR,
    aprobacion: { cadena: CADENA_INICIAL, pasoActual: 0, aprobaciones: [{ paso: 0, nombre: CADENA_INICIAL.pasos[0].nombre, quien: POR, cuando: `${sumarDias(cartaA, 3)}T15:00:00` }] },
    respaldo: { nombre: 'Carta de solicitud de adelanto - Andrés Rojas.pdf', tamano: 88000 },
    historial: [hist(`${sumarDias(cartaA, 3)}T15:00:00`, 'Aprobó el adelanto'), hist(`${cartaA}T09:00:00`, 'Registró adelanto de indemnización (menos de 5 años)')],
  })))

  return { personas, retiros: [rodrigo, carla, jorge, valeria, marco, silvia], quinquenios, movsVac }
}
