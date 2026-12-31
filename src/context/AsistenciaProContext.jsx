import { createContext, useCallback, useContext, useEffect, useMemo } from 'react'
import { extrasDemo } from '../data/asistenciaPro/sucursalesExtra'
import { detalle, porRevisar } from '../data/asistenciaPro/cierre'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useOnboardingData } from './OnboardingDataContext'
import { useDocumentacion } from './DocumentacionContext'
import { useUser } from './UserContext'
import { useAsistencia } from './AsistenciaContext'
import { useConfig } from './ConfigContext'
import { useVacaciones, useConfigVacaciones } from '../pages/remuneracion/useRemuneracion'
import { fotosDeEjemplo } from '../data/asistenciaPro/fotosEjemplo'
import { siguientePapeleta } from '../data/remuneracion/vacaciones'
import { aMovimiento, aSolicitud, sembrarEnRegistro, saldoDe } from '../data/asistenciaPro/registroVacaciones'
import { LLAVES, PARAMETROS_FABRICA, separarDominical, HORARIOS_FABRICA, HORARIOS_DEMO, PERIODOS_FABRICA, FERIADOS_FABRICA, procesosDemo, marcadoresDe, gruposDemo, REGIONALES_RESPALDO, regionalDeCiudad } from '../data/asistenciaPro/semilla'
import { DEMO_DESDE, hoyPro, nuevoId, fijoVale } from '../data/asistenciaPro/util'
import { MOTIVOS_FABRICA, PARAMETROS_SOLICITUDES, solicitudesDemo, solicitudesHistoricas, cubre, diasHabiles, minutosEntre, fechaLimite } from '../data/asistenciaPro/solicitudes'
import { juntarMarcadores, equipoDe } from '../data/asistenciaPro/marcadores'
import { textoAsume } from '../data/asistenciaPro/clientes'
import { queCambio } from '../data/asistenciaPro/horarios'
import { diaNum, fechasEntre, sumarDias, tsDe, fechaDeTs, procesarDia, marcasDemo, totales, hmsASeg, jornadasDelDia, separarHE, lunesDe, dominicalesPerdidos, diasDescuento, descuentoAtrasos, tiempoTrabajado, diaSemana } from '../data/asistenciaPro/motor'

/* ── ASISTENCIA PRO: LOS DATOS DEL MÓDULO (15 dic 2026) ────────────────────────────────────────
   Configurar → planificar → capturar → liquidar, con su propia memoria (`ap_*`). De afuera solo lee
   lo que es de toda la empresa: el directorio (vía Documentación, como el resto de módulos) y la
   estructura física de Organización (regionales y sucursales). LAS VACACIONES (24 dic 2026) son la
   excepción: viven en el registro de Remuneración, uno solo por persona, para que el saldo de aquí
   sea el mismo que paga el finiquito (ver data/asistenciaPro/registroVacaciones.js). No lee ni escribe nada del módulo
   Asistencia de siempre: puede estar prendido el uno o el otro, y cambiar no borra ninguno. */

const Ctx = createContext(null)


/* La hora de este momento en la hora local (sin «Z»): con toISOString(), de noche la fecha salía del día siguiente. */
const ahoraLocal = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19) }

export function AsistenciaProProvider({ children }) {
  const { nodos, sucursales: sucursalesBase } = useOnboardingData()
  const doc = useDocumentacion()
  const { currentUser, users } = useUser()
  const yo = currentUser?.name || 'RR.HH.'

  /* ── LA ESTRUCTURA: regionales y sucursales de Organización ── */
  const regionales = useMemo(() => {
    const deNodos = (nodos || []).filter(n => n.tipo === 'region' && n.estado !== 'inactiva').map(n => ({ id: n.id, nombre: n.nombre, codigo: n.codigo, ciudad: n.ciudad }))
    return deNodos.length ? deNodos : REGIONALES_RESPALDO
  }, [nodos])
  /* Las sucursales del directorio (las de cada colaborador), con su regional: la del árbol de
     Organización si la sucursal está ahí; si no, la de su ciudad. */
  const sucursales = useMemo(() => {
    const nodoDe = new Map((nodos || []).filter(n => n.tipo === 'sucursal').map(n => [n.id, n]))
    const ids = new Set(regionales.map(r => r.id))
    const lista = [...sucursalesBase, ...[...nodoDe.values()].filter(n => !sucursalesBase.some(s => s.id === n.id))]
    return lista.map(s => {
      const padre = nodoDe.get(s.id)?.padreId
      return { id: s.id, nombre: s.nombre, ciudad: s.ciudad, regionalId: ids.has(padre) ? padre : ids.has(regionalDeCiudad(s.ciudad)) ? regionalDeCiudad(s.ciudad) : regionales[0]?.id }
    })
  }, [nodos, sucursalesBase, regionales])
  const regionalPorId = useMemo(() => new Map(regionales.map(r => [r.id, r])), [regionales])
  const sucursalPorId = useMemo(() => new Map(sucursales.map(s => [s.id, s])), [sucursales])

  const fotos = useMemo(() => fotosDeEjemplo(doc?.personas || []), [doc?.personas])
  const personas = useMemo(() => (doc?.personas || []).filter(p => p.status !== 'desvinculado').map(p => {
    const suc = sucursalPorId.get(p.sede)
    const regionalId = suc?.regionalId || regionales[0]?.id || null
    return { ...p, foto: p.foto || fotos.get(p.id), sucursalId: p.sede, sucursalNombre: suc?.nombre || p.sedeNombre || '—', regionalId, regionalNombre: regionalPorId.get(regionalId)?.nombre || '—' }
  }), [doc?.personas, fotos, sucursalPorId, regionalPorId, regionales])
  const personaPorId = useMemo(() => new Map(personas.map(p => [p.id, p])), [personas])

  /* ── CONFIGURAR ── */
  const [parametrosGuardados, setParametros] = useLocalStorage(LLAVES.parametros, PARAMETROS_FABRICA)
  /* La distancia de fábrica pasó de 50 a 100 m (31 dic 2026): lo guardado con la vieja se pone al día una vez. */
  const [distanciaAlDia, setDistanciaAlDia] = useLocalStorage('ap_distancia_100', false)
  useEffect(() => {
    if (distanciaAlDia) return
    setParametros(prev => (+prev.generales?.virtualDistancia === 50 ? { ...prev, generales: { ...prev.generales, virtualDistancia: 100 } } : prev))
    setDistanciaAlDia(true)
  }, [distanciaAlDia, setParametros, setDistanciaAlDia])
  /* Lo guardado antes de la Parte 2 no trae la pestaña «Solicitudes»: se completa con la de fábrica. */
  /* Los generales se completan con los de fábrica (un ajuste nuevo no queda vacío). El viejo `sinMarcacion`
     pasa a `marcaIncompleta`: «atraso» era no descontar; lo demás, falta. */
  /* Lo guardado antes del 17 dic tenía una sola regla de aprobación: pasa a ser la de cada tipo. */
  const solicitudesConReglas = sg => {
    const g = sg || {}
    const base = g.aprobacion || PARAMETROS_SOLICITUDES.aprobacion
    const porTipo = Object.fromEntries(Object.keys(PARAMETROS_SOLICITUDES.aprobacionPor).map(k => [k, g.aprobacionPor?.[k] || base]))
    return { ...PARAMETROS_SOLICITUDES, ...g, aprobacionPor: porTipo }
  }
  const parametros = useMemo(() => {
    const g = parametrosGuardados.generales || {}
    const deAntes = g.marcaIncompleta === 'nada' ? { marcaIncompleta: 'horario' }
      : g.sinMarcacion && !g.marcaIncompleta ? { marcaIncompleta: g.sinMarcacion === 'atraso' ? 'horario' : g.sinMarcacion } : {}
    return { ...PARAMETROS_FABRICA, ...parametrosGuardados, ...separarDominical(parametrosGuardados), atrasos: { ...PARAMETROS_FABRICA.atrasos, ...parametrosGuardados.atrasos }, rn: { ...PARAMETROS_FABRICA.rn, ...parametrosGuardados.rn }, feriados: { ...PARAMETROS_FABRICA.feriados, ...parametrosGuardados.feriados }, clientes: { ...PARAMETROS_FABRICA.clientes, ...parametrosGuardados.clientes }, clasificaciones: { ...PARAMETROS_FABRICA.clasificaciones, ...parametrosGuardados.clasificaciones }, planilla: { ...PARAMETROS_FABRICA.planilla, ...parametrosGuardados.planilla }, generales: { ...PARAMETROS_FABRICA.generales, ...g, ...deAntes }, solicitudes: solicitudesConReglas(parametrosGuardados.solicitudes) }
  }, [parametrosGuardados])
  /* La historia de la demo (desde enero de 2025) se suma a lo guardado: un navegador que ya abrió
     períodos o cargó feriados también ve los meses y feriados viejos. */
  const [periodosGuardados, setPeriodos] = useLocalStorage(LLAVES.periodos, PERIODOS_FABRICA)
  const periodos = useMemo(() => {
    const desde = periodosGuardados.reduce((m, p) => (p.inicio < m ? p.inicio : m), '9999')
    return [...PERIODOS_FABRICA.filter(f => f.inicio < desde && !periodosGuardados.some(p => p.id === f.id)), ...periodosGuardados]
  }, [periodosGuardados])
  const [feriadosGuardados, setFeriados] = useLocalStorage(LLAVES.feriados, FERIADOS_FABRICA)
  const feriados = useMemo(() => ({ ...feriadosGuardados, ocasionales: [...FERIADOS_FABRICA.ocasionales.filter(f => f.fecha < '2026-01-01' && !feriadosGuardados.ocasionales.some(x => x.id === f.id)), ...feriadosGuardados.ocasionales] }), [feriadosGuardados])
  const feriadoDe = useCallback((iso, regionalId) => {
    const fijo = feriados.fijos.find(f => f.dia === iso.slice(5) && fijoVale(f, iso.slice(0, 4)))
    if (fijo) return { nombre: fijo.nombre, naturaleza: 'nacional' }
    return feriados.ocasionales.find(f => f.fecha === iso && (!f.regionales?.length || f.regionales.includes(regionalId))) || null
  }, [feriados])

  /* ── PLANIFICAR ── */
  /* Los horarios extra de la demo se suman a lo guardado; el que se edita pasa a lo guardado y manda ese. */
  const [horariosGuardados, setHorarios] = useLocalStorage(LLAVES.horarios, HORARIOS_FABRICA)
  const horarios = useMemo(() => [...horariosGuardados, ...HORARIOS_DEMO.filter(d => !horariosGuardados.some(h => h.id === d.id))], [horariosGuardados])
  const horarioPorId = useMemo(() => new Map(horarios.map(h => [h.id, h])), [horarios])
  const [gruposGuardados, setGrupos] = useLocalStorage(LLAVES.grupos, null)
  /* Hasta que RR.HH. toque algo, los grupos salen del directorio de hoy: así un colaborador nuevo
     de la demo ya tiene horario. Al primer cambio quedan guardados. */
  const grupos = useMemo(() => gruposGuardados || gruposDemo(personas, regionales), [gruposGuardados, personas, regionales])
  const [individuales, setIndividuales] = useLocalStorage(LLAVES.individuales, {})
  const [reprog, setReprog] = useLocalStorage(LLAVES.reprog, {})
  /* Quiénes marcan en más de una sucursal. Hasta que RR.HH. toque algo, los ejemplos de la demo. */
  const [extraGuardado, setSucursalesExtra] = useLocalStorage(LLAVES.sucursalesExtra, null)
  const sucursalesExtra = useMemo(() => extraGuardado || extrasDemo(personas, sucursales), [extraGuardado, personas, sucursales])
  const asignarSucursales = useCallback((id, datos) => { const n = { ...sucursalesExtra }; if (datos) n[id] = datos; else delete n[id]; setSucursalesExtra(n) }, [sucursalesExtra, setSucursalesExtra])

  /* ── JUSTIFICAR (Parte 2): un solo modelo de solicitud para todos los tipos ── */
  const [motivos, setMotivos] = useLocalStorage('ap_motivos', MOTIVOS_FABRICA)
  const motivoPorId = useMemo(() => new Map(motivos.map(m => [m.id, m])), [motivos])
  const [solicitudesGuardadas, setSolicitudesGuardadas] = useLocalStorage('ap_solicitudes', null)
  /* Quien cambia la lista recibe también la historia, así se puede anular o mirar una solicitud vieja. */
  const setSolicitudes = useCallback(v => setSolicitudesGuardadas(prev => (typeof v === 'function' ? v(prev ? [...solicitudesHistoricas(personas, yo).filter(h => !prev.some(x => x.id === h.id)), ...prev] : null) : v)), [setSolicitudesGuardadas, personas, yo])
  const historicas = useMemo(() => solicitudesHistoricas(personas, yo), [personas, yo])
  const conHistoria = useCallback(lista => [...historicas.filter(h => !lista.some(x => x.id === h.id)), ...lista], [historicas])
  const deAntes = useMemo(() => conHistoria(solicitudesGuardadas || solicitudesDemo(personas, hoyPro(), yo)), [solicitudesGuardadas, personas, yo, conHistoria])
  /* `otras`: todo menos vacaciones, lo que guarda Pro. Las vacaciones se leen del registro único. */
  const otras = useMemo(() => deAntes.filter(x => x.tipo !== 'vacacion'), [deAntes])
  const [libro, setLibro] = useVacaciones()
  const [cfgVacaciones] = useConfigVacaciones()
  const { moduloAsistencia } = useConfig()
  const solicitudes = useMemo(() => [...otras, ...libro.filter(m => m.tipo === 'tomada').map(aSolicitud)], [otras, libro])
  /* Las aprobadas de cada colaborador, por tipo: es lo que lee el motor. */
  const aprobadasDe = useMemo(() => {
    const m = new Map()
    for (const x of solicitudes) {
      if (x.estado !== 'aprobado') continue
      if (!m.has(x.colabId)) m.set(x.colabId, [])
      m.get(x.colabId).push(x)
    }
    return m
  }, [solicitudes])
  const aprobadaEn = useCallback((colabId, iso, tipo) => (aprobadasDe.get(colabId) || []).filter(x => x.tipo === tipo && cubre(x, iso)), [aprobadasDe])

  const grupoDe = useMemo(() => {
    const m = new Map()
    for (const g of grupos) for (const id of g.miembros) m.set(id, g)
    return m
  }, [grupos])
  const vigente = (lista, iso) => [...(lista || [])].reverse().find(a => a.desde <= iso && (!a.hasta || a.hasta >= iso)) || null

  /* El horario de un colaborador en una fecha. Manda, de más a menos: la reprogramación de ese día,
     su asignación individual y la de su grupo. Devuelve también de dónde salió. */
  const programacionDe = useCallback((colabId, iso) => {
    const r = reprog[`${colabId}|${iso}`]
    if (r) return r.horarioId === 'libre' ? { horario: null, origen: 'reprogramado', libre: true } : { horario: horarioPorId.get(r.horarioId) || null, origen: 'reprogramado' }
    // Un cambio de horario aprobado reemplaza la programación de esa fecha.
    const cambio = aprobadaEn(colabId, iso, 'cambio')[0]
    if (cambio) return { horario: horarioPorId.get(cambio.horarioId) || null, origen: 'cambio', solicitud: cambio }
    const ind = vigente(individuales[colabId], iso)
    if (ind) return { horario: horarioPorId.get(ind.horarioId) || null, origen: 'individual' }
    const g = grupoDe.get(colabId)
    const ag = g ? vigente(g.asignaciones, iso) : null
    if (ag) return { horario: horarioPorId.get(ag.horarioId) || null, origen: 'grupo', grupo: g }
    return { horario: null, origen: null }
  }, [reprog, individuales, grupoDe, horarioPorId, aprobadaEn])

  /* ── CAPTURAR ── */
  const [marcadoresGuardados, setMarcadoresGuardados] = useLocalStorage(LLAVES.marcadores, {})
  const marcadores = useMemo(() => juntarMarcadores(marcadoresDe(sucursales, regionales), marcadoresGuardados), [sucursales, regionales, marcadoresGuardados])
  const guardarMarcador = useCallback((id, campos) => setMarcadoresGuardados(prev => ({ ...prev, [id]: { ...prev[id], ...campos } })), [setMarcadoresGuardados])
  /* Los que no se toman en cuenta: sus marcaciones se ven, pero no entran en el cálculo. */
  const sinContar = useMemo(() => new Set(marcadores.filter(m => !m.cuenta).map(m => m.id)), [marcadores])
  const [manuales, setManuales] = useLocalStorage(LLAVES.marcaciones, [])
  const [anuladas, setAnuladas] = useLocalStorage(LLAVES.anuladas, {})

  /* Las marcaciones de un colaborador entre dos fechas: las de la demo (del biométrico de su
     sucursal, y algunas del marcador virtual) más las manuales y las de Excel. */
  const marcacionesDe = useCallback((colabId, desde, hasta, { conAnuladas = false } = {}) => {
    const p = personaPorId.get(colabId)
    if (!p) return []
    const out = []
    const hoy = hoyPro()
    for (const iso of fechasEntre(desde, hasta)) {
      if (iso < DEMO_DESDE || iso >= hoy) continue
      const { horario } = programacionDe(colabId, iso)
      /* De vacaciones o con licencia todo el día, la demo no marca (el olvido de marcación sí marca: se olvidó). */
      if (aprobadaEn(colabId, iso, 'vacacion').some(v => !v.medioDia) || aprobadaEn(colabId, iso, 'permiso').some(x => !x.porHora && !x.remoto && !['m-olvido', 'm-biometrico'].includes(x.motivoId))) continue
      /* El día que pidió horas extra, en la demo se quedó: su última salida va a la hora de fin más
         lo pedido (y unos minutos). Así las HE de ejemplo tienen respaldo en marcaciones. */
      const pidioHe = solicitudes.find(x => x.tipo === 'he' && x.colabId === colabId && x.desde === iso && x.estado !== 'anulado')
      let demo = marcasDemo(colabId, iso, horario)
      if (pidioHe && demo.length) {
        const js = jornadasDelDia(horario, iso)
        if (js.length) demo = [...demo.slice(0, -1), js[js.length - 1].fin + pidioHe.minutos * 60 + 240]
      }
      demo.forEach((ts, i) => {
        const marcadorId = equipoDe(marcadores, p, iso, (colabId + diaNum(iso)) % 9 === 0)
        if (!marcadorId) return
        out.push({ key: `d|${colabId}|${ts}`, colabId, ts, tipo: 'sin_definir', origen: 'automatico', marcadorId, j: i })
      })
    }
    for (const m of manuales) if (m.colabId === colabId && fechaDeTs(m.ts) >= desde && fechaDeTs(m.ts) <= hasta) out.push({ ...m, key: m.id })
    return out
      .map(m => ({ ...m, anulada: anuladas[m.key] || null }))
      .filter(m => conAnuladas || !m.anulada)
      .sort((a, b) => a.ts - b.ts)
  }, [personaPorId, programacionDe, manuales, anuladas, aprobadaEn, solicitudes, marcadores])

  /* ── LIQUIDAR ── */
  /* Los cierres de la demo (la historia desde 2025) van debajo de lo guardado: lo que haga RR.HH. manda. */
  const [procesosGuardados, setProcesosGuardados] = useLocalStorage(LLAVES.procesos, {})
  const procesosBase = useMemo(() => procesosDemo(periodos, regionales), [periodos, regionales])
  const procesos = useMemo(() => ({ ...procesosBase, ...procesosGuardados }), [procesosBase, procesosGuardados])
  const setProcesos = useCallback(v => setProcesosGuardados(prev => (typeof v === 'function' ? v({ ...procesosBase, ...prev }) : v)), [procesosBase, setProcesosGuardados])
  const [ediciones, setEdiciones] = useLocalStorage(LLAVES.resultados, {})
  const procesoDe = useCallback((periodoId, regionalId) => procesos[`${periodoId}|${regionalId}`] || { estado: 'no_iniciado', historial: [] }, [procesos])

  /* Un período ya cerrado no deja tocar lo que lo alimenta: ni marcaciones ni programación. */
  const fechaCerrada = useCallback((iso, regionalId) => {
    const per = periodos.find(p => p.inicio <= iso && p.fin >= iso)
    return !!per && procesoDe(per.id, regionalId).estado === 'cerrado'
  }, [periodos, procesoDe])

  /* La fecha límite para pedir o aprobar lo de ese día, si ya pasó; '' si no. */
  const pasoLimite = useCallback((iso, cual = 'pedir') => { const l = fechaLimite(periodos, iso, parametros.solicitudes, cual); return l && hoyPro() > l ? l : '' }, [periodos, parametros])

  /* El resultado de un colaborador en un período: jornada por jornada, CAL (lo que calcula el motor)
     y EFE (lo que va a la planilla: CAL con los ajustes de RR.HH. encima). */
  const vigentes = parametros
  const resultadoDe = useCallback((periodo, colabId) => {
    const persona = personaPorId.get(colabId)
    if (!persona) return null
    /* Los cierres de la demo no traen su resumen congelado: se leen con las reglas de fábrica, así cambiar
       Parámetros no mueve un período cerrado. */
    const pr = procesoDe(periodo.id, persona.regionalId)
    const cierreDemo = pr.estado === 'cerrado' && !pr.resumen
    const parametros = cierreDemo ? PARAMETROS_FABRICA : vigentes
    const p = { ...parametros.generales, toleranciaCuenta: parametros.atrasos.toleranciaCuenta, rn: parametros.rn, feriadoCuenta: parametros.feriados.cuentaTrabajado, domingoTrabajado: parametros.domingos.trabajado }
    /* Se empieza el lunes de la primera semana: el dominical de esa semana es de este período, y pueden
       perderlo faltas de los últimos días del anterior. Esos días no salen en la lista ni en los totales. */
    const desdeLunes = lunesDe(periodo.inicio)
    const previas = []
    const marcas = marcacionesDe(colabId, sumarDias(desdeLunes, -1), sumarDias(periodo.fin, 1)).filter(m => cierreDemo || !sinContar.has(m.marcadorId)).map(m => m.ts)
    const filas = []
    for (const iso of fechasEntre(desdeLunes, periodo.fin)) {
      const antes = iso < periodo.inicio
      // (un reporte no es un período: sus ajustes de RR.HH. son los del período de cada día)
      const periodoDia = antes || String(periodo.id).startsWith('rep:') ? periodos.find(x => x.inicio <= iso && x.fin >= iso)?.id : periodo.id
      const prog = programacionDe(colabId, iso)
      const feriado = feriadoDe(iso, persona.regionalId)
      const desdeTs = tsDe(iso, '00:00') - 6 * 3600, hastaTs = tsDe(iso, '23:59') + 14 * 3600
      const delDia = iso >= hoyPro() ? [] : marcas.filter(t => t >= desdeTs && t <= hastaTs)
      const jornadas = iso >= hoyPro() ? [] : procesarDia({ iso, horario: prog.horario, marcas: delDia, feriado, p })
      if (!jornadas.length) { if (!antes) filas.push({ fecha: iso, n: 0, sinJornada: true, libre: prog.libre, feriado: feriado?.nombre || null, futuro: iso >= hoyPro() }); continue }
      /* Lo que justifica ese día: vacaciones, permisos y HE aprobadas. */
      const vacs = aprobadaEn(colabId, iso, 'vacacion')
      // (el trabajo remoto no justifica: ese día se marca desde donde esté y se calcula como cualquiera)
      const perms = aprobadaEn(colabId, iso, 'permiso').filter(x => !x.remoto)
      const hes = aprobadaEn(colabId, iso, 'he')
      let heDia = hes.reduce((t, x) => t + (x.minutos || 0), 0)
      const potDia = jornadas.reduce((t, j) => t + j.heMin, 0)
      let rnDia = (parametros.rn.limiteHorasDia ?? 24) * 60
      const esDom = diaSemana(iso) === 7 && parametros.domingos.trabajado !== 'normal'
      for (const j of jornadas) {
        let just = null
        const vac = vacs.find(v => !v.medioDia || j.n === 1)
        if (vac) just = { tipo: 'vacacion', texto: vac.medioDia ? 'Vacación (medio día)' : 'Vacación', solicitudId: vac.id }
        const per = perms.find(x => !x.porHora || (hmsASeg(x.horaIni) < (j.fin % 86400 || 86400) && hmsASeg(x.horaFin) > j.ini % 86400))
        if (!just && per) { const mo = motivoPorId.get(per.motivoId); just = { tipo: 'permiso', texto: mo ? mo.nombre : 'Permiso', goce: mo?.goce !== false, solicitudId: per.id, motivoId: per.motivoId, porHora: !!per.porHora } }
        const base = { falta: j.falta, atraso: j.atraso, abandono: j.abandono }
        // Con goce, la jornada queda justificada. Sin goce, la falta se mantiene (falta con licencia).
        if (just && just.goce !== false) { base.falta = 0; base.atraso = 0; base.abandono = 0 }
        if (just && just.goce === false) { base.atraso = 0; base.abandono = 0 }
        /* HE aprobadas: solo las que tienen respaldo en marcaciones (como mucho, la HE potencial). Se
           reparten entre las jornadas del día según cuánto potencial tiene cada una. */
        const heApr = heDia > 0 ? Math.min(heDia, j.heMin, potDia) : 0
        heDia -= heApr
        /* El tope de noche es por día: lo que pasa se cuenta como hora extra, sin pedirla (es de su horario). */
        const rnMin = Math.min(j.rnMin, rnDia), rnPasa = j.rnMin - rnMin
        rnDia -= rnMin
        const cal = { ...base, heMin: j.heMin, heApr, rnMin }
        const ed = ediciones[`${periodoDia}|${colabId}|${iso}|${j.n}`]
        const efe = { ...cal, ...(ed?.valores || {}) }
        const tipos = separarHE(j, efe.heApr, p)
        tipos[parametros.rn.pasaTope === 'noche' ? 'noche' : 'normal'] += rnPasa
        /* Las horas de su horario que cayeron en domingo o feriado (sin las extra). */
        const enTurno = j.ent != null && j.sal != null ? Math.max(0, j.tefMin - j.heMin) : 0
        const conGoce = !!just && just.goce !== false
        const tefMin = tiempoTrabajado(j, conGoce, parametros.generales, just?.tipo === 'permiso' && per?.porHora ? minutosEntre(per.horaIni, per.horaFin) : null)
        const fila = { ...j, tefMin, cal, efe, tipos, rnPasa, domTurnoMin: esDom ? enTurno : 0, ferTurnoMin: j.feriado && !esDom ? enTurno : 0, editada: ed || null, origen: prog.origen, justificada: just }
        ;(antes ? previas : filas).push(fila)
      }
    }
    const jornadas = filas.filter(f => !f.sinJornada)
    /* Cuántos tramos tiene cada día: con dos, la marca del medio es la salida o la vuelta del descanso. */
    const porFecha = new Map()
    for (const f of jornadas) porFecha.set(f.fecha, (porFecha.get(f.fecha) || 0) + 1)
    for (const f of jornadas) f.tramosDia = porFecha.get(f.fecha)
    /* Lo que se descuenta por faltas, calculado y con los ajustes de RR.HH.: si se quita la falta, vuelve el dominical. */
    const descuento = (lado, sinFalta) => {
      const dia = f => ({ fecha: f.fecha, feriado: f.feriado, conLicencia: f.justificada?.goce === false, falta: sinFalta?.(f) ? 0 : f[lado].falta, atraso: f[lado].atraso })
      const semanas = dominicalesPerdidos([...previas, ...jornadas].map(dia), parametros.domingos, periodo.inicio, periodo.fin)
      const dominical = semanas.reduce((t, x) => t + x.valor, 0)
      const seg = k => jornadas.reduce((t, f) => t + (f[lado][k] || 0), 0)
      const dtoAtraso = descuentoAtrasos(seg('atraso'), seg('abandono'), parametros.atrasos)
      return { dominical, dominicalSemanas: semanas, dtoAtraso, descuentoDias: diasDescuento(jornadas.map(dia), parametros.faltas, dominical + dtoAtraso.dias) }
    }
    /* Los días que se dejarían de descontar si se ponen las marcaciones que faltan (con su dominical). */
    const efeDto = descuento('efe'), quitaRevisar = jornadas.some(porRevisar) ? Math.round((efeDto.descuentoDias - descuento('efe', porRevisar).descuentoDias) * 1000) / 1000 : 0
    const suma = k => jornadas.reduce((t, f) => t + (f[k] || 0), 0)
    const tipos = jornadas.reduce((t, f) => { for (const k of Object.keys(t)) t[k] += f.tipos[k]; return t }, { normal: 0, dom: 0, fer: 0, noche: 0 })
    return {
      persona, filas,
      cal: { ...totales(jornadas.map(f => ({ ...f.cal, tpMin: f.tpMin, tefMin: f.tefMin }))), ...descuento('cal') },
      efe: { ...totales(jornadas.map(f => ({ ...f.efe, heMin: f.efe.heApr, tpMin: f.tpMin, tefMin: f.tefMin }))), ...efeDto, quitaRevisar, tipos, domTurnoMin: suma('domTurnoMin'), ferTurnoMin: suma('ferTurnoMin'), ...detalle(jornadas) },
      // Las aprobadas y las que pasan del tope de noche: lo mismo que suman los tipos.
      heApr: jornadas.reduce((s, f) => s + (f.efe.heApr || 0) + f.rnPasa, 0),
      editadas: jornadas.filter(f => Object.keys(f.editada?.valores || {}).length).length,
    }
  }, [personaPorId, vigentes, procesoDe, marcacionesDe, sinContar, programacionDe, feriadoDe, ediciones, aprobadaEn, motivoPorId, periodos])

  /* ── LAS ACCIONES ── */
  const accion = (texto, extra = {}) => ({ texto, por: yo, cuando: ahoraLocal(), ...extra })

  const procesar = useCallback((periodoId, regionalId) => setProcesos(prev => {
    const k = `${periodoId}|${regionalId}`, antes = prev[k]
    return { ...prev, [k]: { ...antes, estado: 'revision', procesadoEl: ahoraLocal(), procesadoPor: yo, historial: [...(antes?.historial || []), accion(antes ? 'Volvió a procesar' : 'Procesó')] } }
  }), [setProcesos, yo]) // eslint-disable-line react-hooks/exhaustive-deps
  const cerrar = useCallback((periodoId, regionalId, resumen) => setProcesos(prev => {
    const k = `${periodoId}|${regionalId}`
    return { ...prev, [k]: { ...prev[k], estado: 'cerrado', cerradoEl: ahoraLocal(), cerradoPor: yo, resumen, historial: [...(prev[k]?.historial || []), accion('Cerró')] } }
  }), [setProcesos, yo]) // eslint-disable-line react-hooks/exhaustive-deps
  const reabrir = useCallback((periodoId, regionalId, motivo) => setProcesos(prev => {
    const k = `${periodoId}|${regionalId}`
    return { ...prev, [k]: { ...prev[k], estado: 'revision', resumen: null, historial: [...(prev[k]?.historial || []), accion('Reabrió', { motivo })] } }
  }), [setProcesos, yo]) // eslint-disable-line react-hooks/exhaustive-deps

  /* Ajustar EFE de una jornada. Cada cambio deja su rastro: qué cambió, de cuánto a cuánto, quién y por qué. */
  const editarEfe = useCallback((periodoId, colabId, iso, n, valores, motivo, cal) => setEdiciones(prev => {
    const k = `${periodoId}|${colabId}|${iso}|${n}`
    const antes = prev[k]
    const nuevos = { ...(antes?.valores || {}), ...valores }
    // Lo que vuelve a ser igual a CAL deja de ser un ajuste.
    for (const c of Object.keys(nuevos)) if (cal && nuevos[c] === cal[c]) delete nuevos[c]
    const traza = [...(antes?.traza || []), accion('Ajustó EFE', { valores, motivo })]
    if (!Object.keys(nuevos).length) return { ...prev, [k]: { ...(antes?.revisada ? { revisada: true } : {}), valores: {}, traza, motivo } }
    return { ...prev, [k]: { ...(antes?.revisada ? { revisada: true } : {}), valores: nuevos, motivo, traza, por: yo, cuando: ahoraLocal() } }
  }), [setEdiciones, yo]) // eslint-disable-line react-hooks/exhaustive-deps
  /* «Dejar la falta» de una marcación olvidada: no cambia ningún número, solo dice que ya se revisó. */
  const revisarFalta = useCallback((periodoId, colabId, iso, n, si) => setEdiciones(prev => {
    const k = `${periodoId}|${colabId}|${iso}|${n}`, antes = prev[k]
    return { ...prev, [k]: { ...antes, valores: antes?.valores || {}, revisada: si, traza: [...(antes?.traza || []), accion(si ? 'Dejó la falta' : 'Volvió a revisar')] } }
  }), [setEdiciones, yo]) // eslint-disable-line react-hooks/exhaustive-deps

  const registrarMarcacion = useCallback((m) => setManuales(prev => [...prev, { id: nuevoId('mm'), origen: 'manual', tipo: 'sin_definir', por: yo, cuando: ahoraLocal(), ...m }]), [setManuales, yo])
  const importarMarcaciones = useCallback((lista, archivo) => setManuales(prev => [...prev, ...lista.map(m => ({ id: nuevoId('mx'), origen: 'excel', tipo: 'sin_definir', archivo, por: yo, cuando: ahoraLocal(), ...m }))]), [setManuales, yo])
  const anularMarcacion = useCallback((key, motivo) => setAnuladas(prev => ({ ...prev, [key]: { motivo, por: yo, cuando: ahoraLocal() } })), [setAnuladas, yo])
  const restaurarMarcacion = useCallback(key => setAnuladas(prev => { const n = { ...prev }; delete n[key]; return n }), [setAnuladas])

  /* Cada guardado deja en el horario quién lo hizo, cuándo y qué cambió (una copia empieza su propio historial). */
  const guardarHorario = useCallback(h => {
    const antes = horarioPorId.get(h.id), texto = queCambio(antes, h)
    if (!texto) return
    const nuevo = { ...h, id: h.id || nuevoId('h'), historial: [...(antes?.historial || []), { texto, por: yo, cuando: ahoraLocal() }] }
    setHorarios(prev => (prev.some(x => x.id === nuevo.id) ? prev.map(x => (x.id === nuevo.id ? nuevo : x)) : [...prev, nuevo]))
  }, [setHorarios, horarioPorId, yo])
  const guardarGrupos = useCallback(fn => setGrupos(prev => fn(prev || grupos)), [setGrupos, grupos])

  /* El día que vuelve a trabajar: el primero hábil para su horario, saltando los feriados de su regional. */
  const retornoDeVacacion = useCallback((colabId, fin) => {
    const p = personaPorId.get(colabId)
    for (let d = sumarDias(fin, 1), i = 0; i < 30; d = sumarDias(d, 1), i++) {
      const trabajaSabado = !!programacionDe(colabId, d).horario?.dias?.[6]?.length
      if (diasHabiles(d, d, { feriadoDe: x => feriadoDe(x, p?.regionalId), trabajaSabado })) return d
    }
    return sumarDias(fin, 1)
  }, [personaPorId, programacionDe, feriadoDe])

  /* Las vacaciones que Pro guardaba por su lado (y las de la demo) pasan al registro una sola vez, y
     solo si la empresa usa Pro: con «Asistencia», Remuneración queda como estaba. */
  useEffect(() => {
    if (moduloAsistencia !== 'pro') return
    setLibro(prev => sembrarEnRegistro(prev, deAntes, { hayDirectorio: personas.length >= 10, propias: solicitudesGuardadas, retornoDe: retornoDeVacacion }))
  }, [moduloAsistencia, deAntes, personas.length, solicitudesGuardadas, libro, setLibro, retornoDeVacacion])

  /* ── LAS SOLICITUDES: pedir, decidir, anular ── */
  const crearSolicitud = useCallback((datos, auto) => {
    const ahora = ahoraLocal()
    const h = [accion(datos.origen === 'revision' ? (auto ? 'Registró y aprobó desde la revisión' : 'Envió desde la revisión') : auto ? 'Registró y aprobó' : datos.estado === 'programada' ? 'Programó' : datos.estado === 'propuesta' ? 'Propuso' : datos.despues ? 'Pidió (ya las trabajó)' : 'Pidió')]
    const nueva = { id: nuevoId('s'), creada: ahora, solicitante: yo, estado: auto ? 'aprobado' : 'pendiente', ...datos, historial: h }
    if (datos.tipo !== 'vacacion') { setSolicitudes(prev => [...(prev || otras), nueva]); return }
    const fin = datos.hasta || datos.desde, p = personaPorId.get(datos.colabId)
    const feriadosDe = fechasEntre(datos.desde, fin).filter(d => feriadoDe(d, p?.regionalId))
    setLibro(prev => [...prev, { ...aMovimiento(nueva), feriados: feriadosDe, retorno: retornoDeVacacion(datos.colabId, fin), pap: siguientePapeleta(prev, ahora.slice(0, 4)) }])
  }, [setSolicitudes, setLibro, otras, yo, personaPorId, feriadoDe, retornoDeVacacion]) // eslint-disable-line react-hooks/exhaustive-deps
  const cambiarSolicitud = useCallback((id, estado, texto, motivo, extra = {}) => {
    const cambia = x => ({ ...x, ...extra, estado, historial: [...(x.historial || []), accion(texto, motivo ? { motivo } : {})] })
    if (libro.some(m => m.id === id)) setLibro(prev => prev.map(m => (m.id === id ? { ...m, ...aMovimiento(cambia(aSolicitud(m)), m) } : m)))
    else setSolicitudes(prev => (prev || otras).map(x => (x.id === id ? cambia(x) : x)))
  }, [setSolicitudes, setLibro, libro, otras, yo]) // eslint-disable-line react-hooks/exhaustive-deps
  /* Con «su jefe y después RR.HH.», la primera aprobación es la del jefe: la solicitud sigue pendiente
     (con `aprobJefe`) hasta que aprueba RR.HH. */
  const aprobar = useCallback((id, motivo) => {
    const s = solicitudes.find(x => x.id === id)
    const regla = s && (parametros.solicitudes.aprobacionPor?.[s.tipo] || parametros.solicitudes.aprobacion)
    if (regla === 'ambos' && !s.aprobJefe) return cambiarSolicitud(id, 'pendiente', 'Aprobó su jefe · falta RR.HH.', motivo, { aprobJefe: { cuando: ahoraLocal() } })
    return cambiarSolicitud(id, 'aprobado', 'Aprobó', motivo)
  }, [cambiarSolicitud, solicitudes, parametros])
  /* Quién asume las horas extra: no cambia el estado ni lo que se paga. */
  const asignarAsume = useCallback((s, asume) => cambiarSolicitud(s.id, s.estado, `Quién asume: ${textoAsume(asume, s.minutos, parametros.clientes.lista)}`, null, { asume }), [cambiarSolicitud, parametros])
  const rechazar = useCallback((id, motivo) => cambiarSolicitud(id, 'rechazado', 'Rechazó', motivo), [cambiarSolicitud])
  /* Horas extra que propuso el jefe: el colaborador acepta o no. Aceptar vale como el acuerdo de las dos
     partes (quien propuso ya estaba de acuerdo); con «su jefe y después RR.HH.» falta todavía RR.HH. */
  const responderPropuesta = useCallback((id, acepta) => {
    if (!acepta) return cambiarSolicitud(id, 'rechazado', 'No aceptó el colaborador')
    const regla = parametros.solicitudes.aprobacionPor?.he || parametros.solicitudes.aprobacion
    if (regla === 'ambos') return cambiarSolicitud(id, 'pendiente', 'Aceptó el colaborador · falta RR.HH.', null, { aprobJefe: { cuando: ahoraLocal() } })
    return cambiarSolicitud(id, 'aprobado', 'Aceptó el colaborador')
  }, [cambiarSolicitud, parametros])
  const anularSolicitud = useCallback((id, motivo) => cambiarSolicitud(id, 'anulado', 'Anuló', motivo), [cambiarSolicitud])
  /* Una vacación programada (el plan) se confirma y pasa a pedirse; si no, vence. */
  const confirmarProgramada = useCallback(id => cambiarSolicitud(id, 'pendiente', 'Confirmó la programación'), [cambiarSolicitud])

  /* ¿Hay otra solicitud de ausencia (permiso o vacación) viva que se cruce con estas fechas? */
  const seCruza = useCallback((colabId, desde, hasta, excepto) => solicitudes.find(x => x.id !== excepto && x.colabId === colabId && ['permiso', 'vacacion'].includes(x.tipo) && ['pendiente', 'aprobado', 'programada'].includes(x.estado) && x.desde <= hasta && (x.hasta || x.desde) >= desde) || null, [solicitudes])

  /* EL SALDO DE VACACIONES: el kárdex del registro único, el mismo que lee el finiquito. */
  const saldoVacaciones = useCallback(colabId => saldoDe(personaPorId.get(colabId), libro, hoyPro(), cfgVacaciones), [personaPorId, libro, cfgVacaciones])
  /* El mismo saldo en otra fecha (la evolución de Indicadores). */
  const saldoVacacionesAl = useCallback((colabId, fecha) => saldoDe(personaPorId.get(colabId), libro, fecha, cfgVacaciones).saldo, [personaPorId, libro, cfgVacaciones])
  /* Un ajuste o el saldo con que empezó en Souly: movimientos del registro que no son vacaciones. */
  const ajustarVacaciones = useCallback((colabId, tipo, { fecha, dias, nota }) => setLibro(prev => [...prev, { id: nuevoId('va'), personaId: colabId, tipo, desde: fecha, dias, nota, creado: ahoraLocal(), por: yo }]), [setLibro, yo])
  const anularAjuste = useCallback(id => setLibro(prev => prev.map(m => (m.id === id ? { ...m, anulado: { cuando: ahoraLocal(), por: yo } } : m))), [setLibro, yo])
  const papeletaSiguiente = useMemo(() => siguientePapeleta(libro, hoyPro().slice(0, 4)), [libro])

  /* EL SALDO DE HORAS POR COMPENSAR: lo aprobado menos lo usado con el motivo «Compensación de horas». */
  const saldoCompensacion = useCallback(colabId => {
    const delColab = solicitudes.filter(x => x.colabId === colabId && x.estado === 'aprobado')
    const ganados = delColab.filter(x => x.tipo === 'compensacion').reduce((t, x) => t + (x.minutos || 0), 0)
    const usados = delColab.filter(x => x.tipo === 'permiso' && motivoPorId.get(x.motivoId)?.compensa).reduce((t, x) => t + (x.porHora ? minutosEntre(x.horaIni, x.horaFin) : 480 * fechasEntre(x.desde, x.hasta).length), 0)
    return { ganados, usados, saldo: ganados - usados }
  }, [solicitudes, motivoPorId])

  /* Las solicitudes de un período y regional en un estado (de fábrica, las que esperan respuesta): basta que toque
     un día del período. Con alguna pendiente, el período no se cierra. */
  const solicitudesDelPeriodo = useCallback((periodo, regionalId, estado = 'pendiente') => solicitudes.filter(s => s.estado === estado && s.desde <= periodo.fin && (s.hasta || s.desde) >= periodo.inicio && personaPorId.get(s.colabId)?.regionalId === regionalId), [solicitudes, personaPorId])

  /* HE pendientes de aprobar en un período y regional: con alguna, no se procesa. */
  const hePendientes = useCallback((periodo, regionalId) => solicitudes.filter(x => x.tipo === 'he' && x.estado === 'pendiente' && x.desde >= periodo.inicio && x.desde <= periodo.fin && personaPorId.get(x.colabId)?.regionalId === regionalId), [solicitudes, personaPorId])

  /* ── EL COLABORADOR (Parte 3) ──
     Quién es la persona que entró, en el directorio de Pro (por su nombre, como Mi ficha). Sin ficha
     (los usuarios de RR.HH. de la demo), null: su Mi asistencia lo dice. */
  const yoPersona = useMemo(() => personas.find(p => p.name === currentUser?.name) || null, [personas, currentUser?.name])
  /* Marcar desde el teléfono o la web: la hora la pone «el servidor» (este reloj), nunca el dispositivo.
     Llega a Marcaciones con origen «App», como las del marcador virtual de SALAR. */
  const marcarApp = useCallback((colabId, extra = {}) => {
    const d = new Date()
    const ts = tsDe(hoyPro(), `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`)
    const p = personaPorId.get(colabId)
    setManuales(prev => [...prev, { id: nuevoId('ma'), colabId, ts, tipo: 'sin_definir', origen: 'app', marcadorId: p ? `mv-${p.regionalId}` : null, por: p?.name || yo, cuando: d.toISOString(), ...extra }])
    return ts
  }, [setManuales, personaPorId, yo])

  /* LAS MARCAS CON UN ROSTRO EN REVISIÓN (30 dic 2026). El rostro es de la persona y se decide en un solo lugar
     (AsistenciaContext › resolverRostro). Cuando RR.HH. lo aprueba, sus marcas «Por confirmar» quedan normales;
     si lo rechaza porque no es la persona, pasan a «Por revisar». */
  const { biometria, ajustesGenerales, actualizarBio } = useAsistencia()
  const apruebaRostro = !!ajustesGenerales.aprobarRostro?.on
  useEffect(() => {
    const espera = m => m.porConfirmar && apruebaRostro && biometria[m.colabId]?.porAprobar
    if (!manuales.some(m => m.porConfirmar && !espera(m))) return
    setManuales(prev => prev.map(m => {
      if (!m.porConfirmar || espera(m)) return m
      const { porConfirmar, ...resto } = m // eslint-disable-line no-unused-vars
      return biometria[m.colabId]?.rechazado?.motivo === 'persona' ? { ...resto, porRevisar: 'rostro' } : resto
    }))
  }, [manuales, biometria, apruebaRostro, setManuales])
  /* LA DEMO EMPIEZA POR EL REGISTRO DEL ROSTRO (30 dic 2026). Los usuarios con los que se entra a la demo no traen
     rostro: su primera marca, también después de «Resetear demo», empieza por registrarlo. Va una sola vez por
     persona; el resto del directorio conserva el suyo, para que RR.HH. tenga qué ver. */
  const [rostroInicio, setRostroInicio] = useLocalStorage('ap_rostro_inicio', {})
  useEffect(() => {
    /* Vacía = Asistencia todavía no escribió sus rostros de ejemplo: se espera. */
    if (moduloAsistencia !== 'pro' || !Object.keys(biometria || {}).length) return
    const faltan = personas.filter(p => !rostroInicio[p.id] && users.some(u => u.name === p.name))
    if (!faltan.length) return
    /* Se da por hecho recién cuando ya no lo tienen. */
    const conRostro = faltan.filter(p => biometria[p.id]?.enrolado || biometria[p.id]?.consentimiento)
    if (conRostro.length) conRostro.forEach(p => actualizarBio(p.id, { consentimiento: null, enrolado: null, porAprobar: null, aprobado: null, rechazado: null, pedidoRegistro: null }))
    else setRostroInicio(prev => ({ ...prev, ...Object.fromEntries(faltan.map(p => [p.id, true])) }))
  }, [moduloAsistencia, biometria, personas, users, rostroInicio, actualizarBio, setRostroInicio])
  /* Una marca «Por revisar» que sí era de la persona queda normal, con quién lo dijo. */
  const validarMarcacion = useCallback(id => setManuales(prev => prev.map(m => (m.id === id ? { ...m, porRevisar: null, validada: { por: yo, cuando: ahoraLocal() } } : m))), [setManuales, yo])

  /* Volver todo a como vino de fábrica (Datos de la demo). */
  const reiniciar = useCallback(() => {
    setParametros(PARAMETROS_FABRICA); setPeriodos(PERIODOS_FABRICA); setFeriados(FERIADOS_FABRICA); setHorarios(HORARIOS_FABRICA)
    setGrupos(null); setIndividuales({}); setReprog({}); setSucursalesExtra(null); setManuales([]); setAnuladas({}); setMarcadoresGuardados({}); setProcesos({}); setEdiciones({}); setSolicitudes(null); setLibro(prev => prev.filter(m => m.origen !== 'asistencia_pro')); setMotivos(MOTIVOS_FABRICA)
  }, [setSolicitudes, setLibro, setMotivos, setParametros, setPeriodos, setFeriados, setHorarios, setGrupos, setIndividuales, setReprog, setSucursalesExtra, setManuales, setAnuladas, setMarcadoresGuardados, setProcesos, setEdiciones])

  const valor = {
    regionales, sucursales, regionalPorId, sucursalPorId, personas, personaPorId,
    parametros, setParametros, periodos, setPeriodos, feriados, setFeriados, feriadoDe,
    horarios, horarioPorId, guardarHorario, setHorarios, grupos, guardarGrupos, grupoDe, individuales, setIndividuales, reprog, setReprog, programacionDe, sucursalesExtra, asignarSucursales,
    marcadores, guardarMarcador, marcacionesDe, registrarMarcacion, importarMarcaciones, anularMarcacion, restaurarMarcacion, validarMarcacion, manuales,
    procesos, procesoDe, procesar, cerrar, reabrir, ediciones, editarEfe, revisarFalta, resultadoDe, fechaCerrada,
    pasoLimite,
    motivos, setMotivos, motivoPorId, solicitudes, crearSolicitud, aprobar, asignarAsume, rechazar, responderPropuesta, anularSolicitud, confirmarProgramada, seCruza, saldoVacaciones, saldoVacacionesAl, ajustarVacaciones, anularAjuste, retornoDeVacacion, papeletaSiguiente, cfgVacaciones, saldoCompensacion, hePendientes, solicitudesDelPeriodo, aprobadaEn,
    yo, yoPersona, marcarApp,
    reiniciar,
  }
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAsistenciaPro = () => useContext(Ctx)
