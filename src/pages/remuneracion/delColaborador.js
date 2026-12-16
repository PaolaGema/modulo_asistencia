import { useMemo } from 'react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { datosBoleta, enLetras, estadoBoleta } from '../../data/remuneracion/boletas'
import { ahora, diaLocal, mesAnterior, nombreMes, ordenados } from '../../data/remuneracion/periodos'
import { kardex } from '../../data/remuneracion/vacaciones'
import { cronograma, cuotaDelMes, deudasDeAnticipo, anticipoQuincena, estadoPrestamo, pagadoPorPlanilla, saldoDe, totalDeDeuda } from '../../data/remuneracion/descuentosEmpresa'
import { aprobadasDe } from '../../data/remuneracion/mes'
import { datosDeFicha } from '../../data/remuneracion/planilla'
import { datosBoletaAguinaldo, leerCongelada } from '../../data/remuneracion/aguinaldo'
import { datosBoletaPrima, leerCongeladaPrima, tituloPrima } from '../../data/remuneracion/prima'
import { datosBoletaRetro } from '../../data/remuneracion/retroactivo'
import { mesDeReferencia } from '../../data/remuneracion/bonosEmpresa'
import { estadoF110, limiteDe, saldoAnteriorDe } from '../../data/remuneracion/formulario110'
import { alicuotaVigenteEn } from '../../data/remuneracion/rcIva'
import {
  useAguinaldos, useArea, useBoletas, useBoletasAguinaldo, useBoletasPrima, useBoletasRetro, useConfigBoleta, useConfigRcIva,
  useF110, useParametrosGuardados, usePedidosF110, usePeriodos, usePrimas, useRetroactivos, useSaldosIniciales,
  useConfigVacaciones, useIndividuales, usePrestamos, usePuntuales, useQuincenaPagos, useVacaciones,
} from './useRemuneracion'
import { useMesesConBoletas } from './boletasComunes'
import { useMesCalculado } from './descuentosComunes'
import { impuestoNetoDe } from './rcIvaComunes'

/* LO DEL COLABORADOR, UNA SOLA VEZ (26/11/2026, la app del celular).

   Mis boletas y Mi RC-IVA existen dos veces: en la web (Mi espacio) y en la app del celular (Zona HR ›
   Mis remuneraciones). Las dos leen lo mismo y escriben lo mismo —la boleta «vista» y «descargada»,
   el Formulario 110 que sube el trabajador—, así que la lógica vive aquí y cada pantalla solo dibuja.
   Hasta el 26/11 estaba dentro de MisBoletas.jsx y MiRcIva.jsx, sin cambios de reglas.

   EL MAPA (qué lee y escribe cada pantalla, de dónde sale cada dato y dónde lo ve RRHH) está en el
   PRD «App celular - Mis remuneraciones», sección «Cómo se conecta con Remuneración». Resumen: todo
   se filtra por `colaboradorId`; solo se escriben «vista», «descargada» y el Formulario 110. */

export const mesTxt = per => nombreMes(per).replace(' de ', ' ')
export const mesTitulo = per => mesTxt(per).replace(/^./, c => c.toUpperCase())

/* ── MIS BOLETAS: solo las publicadas, de sueldo, aguinaldo, prima y retroactivo ─────────────── */
export function useMisBoletas(yo) {
  const { empresa } = useOnboardingData()
  const [periodos] = usePeriodos()
  const [cfg] = useConfigBoleta()
  const meses = useMesesConBoletas()
  const [boletas, setBoletas] = useBoletas()
  const [aguinaldos] = useAguinaldos()
  const [boletasAg, setBoletasAg] = useBoletasAguinaldo()
  const [primas] = usePrimas()
  const [boletasPr, setBoletasPr] = useBoletasPrima()
  const [retros] = useRetroactivos()
  const [boletasRe, setBoletasRe] = useBoletasRetro()

  const mias = useMemo(() => meses.flatMap(per => {
    const c = periodos[per].congelada
    const r = (c.filas || []).find(x => x.persona.id === yo && !x.sinCalculo)
    if (!r) return []
    const est = estadoBoleta(boletas[per], yo, r)
    return est.publicada ? [{ per, r, c, est }] : []
  }), [meses, periodos, boletas, yo])
  /* EN CORRECCIÓN (06/11/2026, P7): la que se le retiró al reabrir la planilla y todavía no se
     publicó de nuevo. Se ve el mes, sin montos. */
  const enCorreccion = useMemo(() => Object.keys(boletas || {})
    .filter(per => boletas[per]?.personas?.[yo]?.retirada && !mias.some(x => x.per === per)).sort().reverse(), [boletas, yo, mias])
  const agMias = useMemo(() => Object.keys(aguinaldos || {}).filter(g => aguinaldos[g].estado === 'aprobada' && aguinaldos[g].congelada).flatMap(g => {
    const c = leerCongelada(aguinaldos[g].congelada)
    const r = c.filas.find(x => x.persona.id === yo)
    if (!r) return []
    const est = estadoBoleta(boletasAg[g], yo, r)
    return est.publicada ? [{ g, r, c, est }] : []
  }).sort((a, b) => b.g.localeCompare(a.g)), [aguinaldos, boletasAg, yo])
  const prMias = useMemo(() => Object.keys(primas || {}).filter(k => primas[k].estado === 'aprobada' && primas[k].congelada).flatMap(k => {
    const c = leerCongeladaPrima(primas[k].congelada)
    const r = c.filas.find(x => x.persona.id === yo)
    if (!r) return []
    const est = estadoBoleta(boletasPr[k], yo, r)
    return est.publicada ? [{ k, g: k.slice(0, 4), r, c, est, titulo: tituloPrima(k, primas[k]) }] : []
  }).sort((a, b) => b.k.localeCompare(a.k)), [primas, boletasPr, yo])
  const reMias = useMemo(() => Object.keys(retros || {}).filter(g => retros[g].estado === 'aprobada' && retros[g].congelada).flatMap(g => {
    const c = retros[g].congelada
    const r = c.filas.find(x => x.persona.id === yo)
    if (!r) return []
    const est = estadoBoleta(boletasRe[g], yo, r)
    return est.publicada ? [{ g, r, c, est }] : []
  }).sort((a, b) => b.g.localeCompare(a.g)), [retros, boletasRe, yo])

  /* Una lista sola, con lo que cada pantalla necesita para dibujar una boleta: `param` es la llave
     de la dirección en la web (?mes=, ?ag=, ?pr=, ?re=). */
  const items = useMemo(() => [
    ...reMias.map(x => ({ tipo: 'retro', param: 're', clave: x.g, anio: x.g, titulo: `Retroactivo ${x.g}`, clase: 'Retroactivo', liquido: x.r.liquido, est: x.est, x })),
    ...prMias.map(x => ({ tipo: 'prima', param: 'pr', clave: x.k, anio: x.g, titulo: x.titulo, clase: 'Prima', liquido: x.r.liquido, est: x.est, x })),
    ...agMias.map(x => ({ tipo: 'aguinaldo', param: 'ag', clave: x.g, anio: x.g, titulo: `Aguinaldo ${x.g}`, clase: 'Aguinaldo', liquido: x.r.liquido, est: x.est, x })),
    ...mias.map(x => ({ tipo: 'sueldo', param: 'mes', clave: x.per, anio: x.per.slice(0, 4), titulo: mesTitulo(x.per), clase: 'Sueldo', liquido: x.r.liquido, est: x.est, x })),
  ], [mias, agMias, prMias, reMias])

  const datosDe = it => {
    if (!it) return null
    const { x } = it
    const emp = x.c.empresa || empresa || {}
    if (it.tipo === 'sueldo') return { ...datosBoleta(x.r, { periodo: x.per, p: x.c.p, empresa: emp, cfg }), corregida: x.est.corregida }
    if (it.tipo === 'aguinaldo') return datosBoletaAguinaldo(x.r, { gestion: x.g, empresa: emp, enLetras })
    if (it.tipo === 'prima') return datosBoletaPrima(x.r, { clave: x.k, info: primas[x.k], pct: x.c.pct, empresa: emp, enLetras, mesPago: primas[x.k].datos?.mesPago })
    return datosBoletaRetro(x.r, { gestion: x.g, empresa: emp, enLetras, mesPago: retros[x.g].datos?.mesPago, meses: x.c.meses })
  }
  const aprobadaDe = it => (!it ? '' : it.tipo === 'sueldo' ? periodos[it.clave]?.aprobada : it.tipo === 'aguinaldo' ? aguinaldos[it.clave]?.aprobada : it.tipo === 'prima' ? primas[it.clave]?.aprobada : retros[it.clave]?.aprobada) || ''
  const tituloPdf = it => `Mi boleta · ${it.tipo === 'sueldo' ? mesTxt(it.clave) : it.titulo.toLowerCase()}`

  /* «vista» al abrirla y «descargada» al bajarla, la primera vez: es lo que RRHH ve en Boletas del mes. */
  const marcar = (it, campo) => {
    if (!it || !yo || it.est[campo]) return
    const set = { sueldo: setBoletas, aguinaldo: setBoletasAg, prima: setBoletasPr, retro: setBoletasRe }[it.tipo]
    set(prev => {
      const p = prev[it.clave] || { meta: { modo: 'mano' }, personas: {} }
      if (p.personas?.[yo]?.[campo]) return prev
      return { ...prev, [it.clave]: { ...p, personas: { ...p.personas, [yo]: { ...(p.personas?.[yo] || {}), [campo]: ahora() } } } }
    })
  }

  const primera = periodos[meses[meses.length - 1]]?.congelada?.filas?.find(x => x.persona.id === yo)?.f?.['3.25']
  return { items, mias, enCorreccion, datosDe, aprobadaDe, tituloPdf, marcar, cfg, primera }
}

/* ── MI RC-IVA: el formulario del mes, la estimación y la historia ─────────────────────────────── */
export function useMiRcIva(currentUser) {
  const [periodos] = usePeriodos()
  const [f110, setF110] = useF110()
  const [pedidos] = usePedidosF110()
  const [iniciales] = useSaldosIniciales()
  const [cfg] = useConfigRcIva()
  const guardados = useParametrosGuardados()
  const area = useArea()
  const yo = currentUser.colaboradorId
  const per = mesDeReferencia(periodos)
  const reg = f110[per]?.[yo] || null
  const est = estadoF110(reg, periodos[per]?.estado === 'aprobada')
  const pedido = pedidos[per]?.[yo] || null
  const limite = limiteDe(per, cfg)
  const alicuota = alicuotaVigenteEn(guardados.alicuotas, `${per}-28`).valor

  /* Mi historia: las planillas aprobadas en que estuve, con lo del RC-IVA. */
  const historia = useMemo(() => ordenados(periodos).filter(p => periodos[p].estado === 'aprobada' && periodos[p].congelada)
    .flatMap(p => { const r = periodos[p].congelada.filas.find(x => x.persona.id === yo && !x.sinCalculo); return r ? [{ per: p, r }] : [] }), [periodos, yo])
  const ultima = historia[0]
  /* Mi saldo para el mes que se está trabajando: el que dejó la última planilla aprobada, o el
     saldo inicial que registró RRHH. */
  const saldo = saldoAnteriorDe(yo, periodos[mesAnterior(per)]?.congelada?.filas, iniciales, per).monto
  /* Mi fila del mes que se está trabajando, calculada con la ficha de hoy: de ahí sale la estimación. */
  const mes = useMesCalculado(per)
  const mia = yo ? (mes?.filas || []).find(x => x.persona.id === yo && !x.sinCalculo) : null
  const impuestoNeto = mia?.rc ? impuestoNetoDe(mia) : ultima ? (ultima.r.rc?.impuestoNeto ?? 0) : 0

  const enviar = (casilla693, respaldo) => setF110(prev => ({ ...prev, [per]: { ...(prev[per] || {}), [yo]: { casilla693, respaldo, cargo: 'trabajador', por: currentUser.name, cuando: ahora(), verificado: null } } }))

  return { yo, per, reg, est, pedido, limite, alicuota, historia, ultima, saldo, mia, impuestoNeto, enviar, cfg, area }
}

/* ── MIS VACACIONES (26/11/2026): el mismo kárdex que ve RRHH en Remuneración › Vacaciones, con las
   vacaciones registradas por adelantado ya descontadas, como en esa pantalla. ───────────────────── */
export function useMisVacaciones(yo) {
  const { colaboradores } = useOnboardingData()
  const [movs] = useVacaciones()
  const [cfg] = useConfigVacaciones()
  const hoy = diaLocal()
  const persona = (colaboradores || []).find(c => c.id === yo) || null
  const k = useMemo(() => (persona ? kardex(persona, movs, hoy, cfg, { conProgramadas: true }) : null), [persona, movs, hoy, cfg])
  // El día en que puede empezar a usarla: el primer aniversario.
  const desdeCuando = k?.ingreso ? (([a, m, d]) => `${a + 1}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`)(k.ingreso.split('-').map(Number)) : null
  return { k, hoy, desdeCuando, antesDelAnio: !!cfg.antesDelAnio }
}

/* ── MIS PRÉSTAMOS Y ANTICIPOS (26/11/2026): lo que le prestó o adelantó la empresa. Lo pagado no
   se guarda: sale de las planillas aprobadas, como en Descuentos › Préstamos. ──────────────────── */
export function useMisPrestamos(yo) {
  const { colaboradores } = useOnboardingData()
  const [periodos] = usePeriodos()
  const [prestamos] = usePrestamos()
  const [individuales] = useIndividuales()
  const [puntuales] = usePuntuales()
  const [quincenaPagos] = useQuincenaPagos()
  const ref = mesDeReferencia(periodos)
  return useMemo(() => {
    const aprobadas = aprobadasDe(periodos)
    const pagado = pagadoPorPlanilla(aprobadas, '9999-12')
    const mios = (prestamos || []).filter(pr => pr.personaId === yo && pr.estado !== 'anulado').map(pr => {
      const pag = pagado.get(`p:${pr.id}`) || 0
      const plan = cronograma(pr)
      const total = totalDeDeuda(pr)
      return { pr, total, saldo: saldoDe(pr, pag), pagado: Math.max(0, total - saldoDe(pr, pag)), cuota: cuotaDelMes(pr, ref, pag), plan, estado: estadoPrestamo(pr, pag, ref), termina: plan[plan.length - 1]?.per || null }
    })
    // Los descuentos «a una persona» en cuotas (un daño, una deuda puntual): también son una deuda.
    const enCuotas = (individuales || []).filter(d => d.personaId === yo && d.estado === 'activo' && Number(d.cuotas) > 1).map(d => {
      const deuda = { ...d, capital: d.monto }
      const pag = pagado.get(`i:${d.id}`) || 0
      return { d, saldo: saldoDe(deuda, pag), cuota: cuotaDelMes(deuda, ref, pag), total: Number(d.monto) || 0 }
    }).filter(x => x.saldo > 0)
    // Lo adelantado de más en un mes, que se devuelve en cuotas desde el siguiente.
    const porRecuperar = deudasDeAnticipo(aprobadas, '9999-12').filter(d => d.personaId === yo)
      .map(d => ({ d, saldo: saldoDe(d, pagado.get(d.id) || 0), cuota: cuotaDelMes(d, ref, pagado.get(d.id) || 0) })).filter(x => x.saldo > 0)
    const anticipos = (puntuales || []).filter(x => x.personaId === yo).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))
    const persona = (colaboradores || []).find(c => c.id === yo)
    const quincena = persona ? anticipoQuincena(datosDeFicha(persona)) : { monto: 0 }
    const ultimaQuincena = Object.keys(quincenaPagos || {}).sort().reverse().find(per => quincenaPagos[per]?.montos?.[yo] > 0)
    return {
      ref, prestamos: mios, enCuotas, porRecuperar, anticipos, quincena,
      ultimaQuincena: ultimaQuincena ? { per: ultimaQuincena, fecha: quincenaPagos[ultimaQuincena].fecha, monto: quincenaPagos[ultimaQuincena].montos[yo] } : null,
      debe: [...mios.filter(x => !['cancelado', 'porAprobar', 'rechazado'].includes(x.estado.k)), ...enCuotas, ...porRecuperar].reduce((a, x) => a + x.saldo, 0),
    }
  }, [periodos, prestamos, individuales, puntuales, quincenaPagos, colaboradores, yo, ref])
}
