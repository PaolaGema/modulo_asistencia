import { useCallback, useEffect, useMemo } from 'react'
import { abrirPeriodos, cerrarPeriodos } from '../../data/remuneracion/guardarPeriodos'
import { LLAVE_APORTES_ESPECIALES } from '../../data/remuneracion/aportesEspeciales'
import { CONFIG_NOVEDADES_INICIAL, LLAVE_CONFIG_NOVEDADES } from '../../data/remuneracion/novedades'
import { CONFIG_VACACIONES_INICIAL, LLAVE_CONFIG_VACACIONES, LLAVE_VACACIONES, normalizarConfigVacaciones } from '../../data/remuneracion/vacaciones'
import { CONFIG_RETIROS_INICIAL, LLAVE_CONFIG_RETIROS, LLAVE_QUINQUENIOS, LLAVE_RETIROS } from '../../data/remuneracion/retiros'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useAlmacenCompartido } from '../../hooks/useAlmacenCompartido'
import { SMN_INICIAL, CLASIFICACION_INICIAL, smnVigenteEn } from '../../data/remuneracion/parametrosGenerales'
import { CONFIG_SUBSIDIOS_INICIAL, LLAVE_BAJAS, LLAVE_CONFIG_SUBSIDIOS, LLAVE_MATERNIDAD, LLAVE_SEPELIOS, normalizarConfigSubsidios } from '../../data/remuneracion/subsidios'
import { ESCALA_INICIAL, MULTIPLICADOR_INICIAL } from '../../data/remuneracion/bonos'
import { APORTE_GESTORA_INICIAL, TOPE_INICIAL, TRAMOS_SOLIDARIO_INICIAL } from '../../data/remuneracion/descuentos'
import { ALICUOTA_INICIAL } from '../../data/remuneracion/rcIva'
import { APORTE_CAJA_INICIAL, APORTE_PATRONAL_GESTORA_INICIAL } from '../../data/remuneracion/aportesPatronales'
import { CADENA_INICIAL } from '../../data/remuneracion/aprobacion'
import { LLAVE_BONOS_EMPRESA, LLAVE_MONTOS_BONOS, normalizarBono } from '../../data/remuneracion/bonosEmpresa'
import {
  LLAVE_DESCUENTOS_EMPRESA, LLAVE_MONTOS_DESCUENTOS, LLAVE_CONFIG_DESCUENTOS, LLAVE_PRESTAMOS, LLAVE_INDIVIDUALES,
  LLAVE_ANTICIPOS_PUNTUALES, LLAVE_QUINCENA_MES, LLAVE_QUINCENA_CAMBIOS, LLAVE_QUINCENA_PAGOS, CONFIG_INICIAL, normalizarDescuento,
} from '../../data/remuneracion/descuentosEmpresa'
import { LLAVE_F110, LLAVE_SALDOS_INICIALES, LLAVE_PEDIDOS_F110, LLAVE_CONFIG_RCIVA, CONFIG_RCIVA_INICIAL, normalizarConfigRcIva } from '../../data/remuneracion/formulario110'
import { UFV_INICIAL } from '../../data/remuneracion/ufv'
import { LLAVE_AREA_PLANILLAS, textosArea } from '../../data/remuneracion/areaPlanillas'
import { aliviarPeriodos } from '../../data/remuneracion/mes'
import { LLAVE_BOLETAS, LLAVE_CONFIG_BOLETA, CONFIG_BOLETA_INICIAL, normalizarConfig } from '../../data/remuneracion/boletas'
import { CONFIG_AGUINALDO_INICIAL, LLAVE_AGUINALDOS, LLAVE_BOLETAS_AGUINALDO, LLAVE_CONFIG_AGUINALDO, LLAVE_MESES_PREVIOS, normalizarConfigAguinaldo } from '../../data/remuneracion/aguinaldo'
import { CONFIG_PRIMA_INICIAL, LLAVE_BOLETAS_PRIMA, LLAVE_CONFIG_PRIMA, LLAVE_PRIMAS, normalizarConfigPrima, otrosIngresosPorMes } from '../../data/remuneracion/prima'
import { LLAVE_COLUMNAS_INTERNAS } from '../../data/remuneracion/columnasInternas'
import { CONFIG_RETRO_INICIAL, LLAVE_BOLETAS_RETRO, LLAVE_CONFIG_RETRO, LLAVE_RETROACTIVOS, LLAVE_RETRO_PREVIOS, juntarOtrosIngresos, normalizarConfigRetro, otrosIngresosRetro } from '../../data/remuneracion/retroactivo'
import { SUCURSALES_MINISTERIO_INICIAL, LLAVE_SUCURSALES_MINISTERIO, SUCURSALES_GESTORA_INICIAL, LLAVE_SUCURSALES_GESTORA, CAJAS_SALUD_INICIAL, LLAVE_CAJAS_SALUD } from '../../data/remuneracion/entidades'

/* LOS PARÁMETROS DE LA EMPRESA, leídos de las mismas llaves que escriben sus pantallas
   (Parámetros › Generales, Bonos, Descuentos, Aportes patronales, RC-IVA). Cambiar el mínimo allá mueve la planilla
   en borrador acá en el acto; una planilla aprobada no se mueve, porque guarda los suyos. */
export function useParametrosGuardados() {
  const [baseAnio] = useLocalStorage('remuneracion_base_calculo', { base: 360 })
  const [baseMes] = useLocalStorage('remuneracion_base_mes', { base: 30 })
  const [smn] = useLocalStorage('remuneracion_smn', SMN_INICIAL)
  const [multiplicadores] = useLocalStorage('remuneracion_multiplicador_antiguedad', MULTIPLICADOR_INICIAL)
  const [escalas] = useLocalStorage('remuneracion_escala_antiguedad', ESCALA_INICIAL)
  const [gestora] = useLocalStorage('remuneracion_aporte_gestora', APORTE_GESTORA_INICIAL)
  const [topes] = useLocalStorage('remuneracion_tope_aportes', TOPE_INICIAL)
  const [solidario] = useLocalStorage('remuneracion_tramos_solidario', TRAMOS_SOLIDARIO_INICIAL)
  const [alicuotas] = useLocalStorage('remuneracion_alicuota_rciva', ALICUOTA_INICIAL)
  const [clasificaciones] = useLocalStorage('remuneracion_clasificacion_laboral', CLASIFICACION_INICIAL)
  const [cajaPatronal] = useLocalStorage('remuneracion_aporte_caja', APORTE_CAJA_INICIAL)
  const [gestoraPatronal] = useLocalStorage('remuneracion_aporte_patronal_gestora', APORTE_PATRONAL_GESTORA_INICIAL)
  // El tope, el orden y las categorías de los descuentos de la empresa (Descuentos › Configuración).
  const [descuentosConfig] = useLocalStorage(LLAVE_CONFIG_DESCUENTOS, CONFIG_INICIAL)
  // Quién no aporta como todos (Planilla de sueldos › Aportes especiales, 23/11/2026). Va con los
  // parámetros para que entre en la foto de cada planilla y un cambio pida recalcular.
  const [aportesEspeciales] = useLocalStorage(LLAVE_APORTES_ESPECIALES, [])
  // Cómo se valoran las horas, faltas y atrasos (Parámetros › Horas y faltas, 23/11/2026).
  const [novedadesConfig] = useLocalStorage(LLAVE_CONFIG_NOVEDADES, CONFIG_NOVEDADES_INICIAL)
  // Los retiros y su configuración (Retiros, 23/11/2026): mueven los días del mes del retiro.
  const [retiros] = useLocalStorage(LLAVE_RETIROS, [])
  const [configRetiros] = useLocalStorage(LLAVE_CONFIG_RETIROS, CONFIG_RETIROS_INICIAL)
  return useMemo(() => ({
    baseAnio: baseAnio.base, baseMes: baseMes.base, smn, multiplicadores, escalas, gestora, topes, solidario, alicuotas, clasificaciones,
    cajaPatronal, gestoraPatronal, descuentosConfig, aportesEspeciales, novedadesConfig, retiros, configRetiros,
  }), [baseAnio, baseMes, smn, multiplicadores, escalas, gestora, topes, solidario, alicuotas, clasificaciones, cajaPatronal, gestoraPatronal, descuentosConfig, aportesEspeciales, novedadesConfig, retiros, configRetiros])
}

/* Retiros, su configuración y los quinquenios cobrados (23/11/2026). */
export function useRetiros() { return useLocalStorage(LLAVE_RETIROS, []) }
export function useConfigRetiros() { return useLocalStorage(LLAVE_CONFIG_RETIROS, CONFIG_RETIROS_INICIAL) }
export function useQuinquenios() { return useLocalStorage(LLAVE_QUINQUENIOS, []) }

/* Vacaciones: los movimientos (vacaciones tomadas, ajustes, saldo inicial) y la configuración. */
/* UN SOLO REGISTRO DE VACACIONES (24/12/2026): lo escriben Remuneración y Asistencia Pro. Por eso van en
   el almacén compartido: lo que aprueba uno lo ve el otro en el momento. La configuración se lee
   siempre completa: lo guardado antes trae solo el sábado y «antes del año». */
const SIN_MOVIMIENTOS = []
export function useVacaciones() { return useAlmacenCompartido(LLAVE_VACACIONES, SIN_MOVIMIENTOS) }
export function useConfigVacaciones() {
  const [cfg, setCfg] = useAlmacenCompartido(LLAVE_CONFIG_VACACIONES, CONFIG_VACACIONES_INICIAL)
  return [useMemo(() => normalizarConfigVacaciones(cfg), [cfg]), setCfg]
}

/* Horas y faltas: la configuración y su escritura. */
export function useConfigNovedades() {
  return useLocalStorage(LLAVE_CONFIG_NOVEDADES, CONFIG_NOVEDADES_INICIAL)
}

/* Aportes especiales: la lista y su escritura (Planilla de sueldos › Aportes especiales). */
export function useAportesEspeciales() {
  return useLocalStorage(LLAVE_APORTES_ESPECIALES, [])
}

/* Las sucursales ante el Ministerio (Parámetros › Entidades). */
export function useSucursalesMinisterio() {
  const [lista] = useLocalStorage(LLAVE_SUCURSALES_MINISTERIO, SUCURSALES_MINISTERIO_INICIAL)
  return lista
}

export function useSucursalesGestora() {
  const [lista] = useLocalStorage(LLAVE_SUCURSALES_GESTORA, SUCURSALES_GESTORA_INICIAL)
  return lista
}

export function useCajasSalud() {
  const [lista] = useLocalStorage(LLAVE_CAJAS_SALUD, CAJAS_SALUD_INICIAL)
  return lista
}

/* Los meses generados y sus estados, y lo que se ajustó a mano en cada uno. */
export function usePeriodos() {
  // Lo que se repite de un mes a otro se guarda una sola vez (`guardarPeriodos.js`): acá se arma completo.
  const [guardado, setGuardado] = useLocalStorage('remuneracion_periodos', {})
  const periodos = useMemo(() => abrirPeriodos(guardado), [guardado])
  const setPeriodos = useCallback(v => setGuardado(prev => cerrarPeriodos(typeof v === 'function' ? v(abrirPeriodos(prev)) : v)), [setGuardado])
  /* Las planillas aprobadas antes del 03/11/2026 guardaban la foto y la ficha dos veces: se alivian
     solas la primera vez que se leen (`aliviarPeriodos`). No cambia ningún monto. */
  useEffect(() => {
    if (aliviarPeriodos(periodos)) setPeriodos(prev => aliviarPeriodos(prev) || prev)
  }, [periodos, setPeriodos])
  return [periodos, setPeriodos]
}
export function useAjustes() {
  return useLocalStorage('remuneracion_planillas', {})
}

/* Las planillas anuladas, aparte de los meses: una anulada deja libre su mes para generarlo de
   nuevo, pero no desaparece. */
export function useAnuladas() {
  return useLocalStorage('remuneracion_planillas_anuladas', [])
}

/* LOS BONOS DE LA EMPRESA (Bonos › Bonos de la empresa) y lo cargado en «Montos del mes», por
   mes y por bono (Etapa 2). */
/* Los bonos se leen siempre con la forma del 20/10/2026 (`normalizarBono`): los guardados antes
   —un valor por nivel, responsables con su lista— se adaptan al leerlos, sin migrar el dato. */
export function useBonosEmpresa() {
  const [crudo, setBonos] = useLocalStorage(LLAVE_BONOS_EMPRESA, [])
  const bonos = useMemo(() => (crudo || []).map(normalizarBono), [crudo])
  return [bonos, setBonos]
}
export function useMontosBonos() {
  return useLocalStorage(LLAVE_MONTOS_BONOS, {})
}

/* LOS DESCUENTOS DE LA EMPRESA Y LOS ANTICIPOS (Etapa 2, 20/10/2026; `descuentosEmpresa.js`). */
export function useDescuentosEmpresa() {
  const [crudo, set] = useLocalStorage(LLAVE_DESCUENTOS_EMPRESA, [])
  const lista = useMemo(() => (crudo || []).map(normalizarDescuento), [crudo])
  return [lista, set]
}
export const useMontosDescuentos = () => useLocalStorage(LLAVE_MONTOS_DESCUENTOS, {})
export const useConfigDescuentos = () => useLocalStorage(LLAVE_CONFIG_DESCUENTOS, CONFIG_INICIAL)
export const usePrestamos = () => useLocalStorage(LLAVE_PRESTAMOS, [])
export const useIndividuales = () => useLocalStorage(LLAVE_INDIVIDUALES, [])
export const usePuntuales = () => useLocalStorage(LLAVE_ANTICIPOS_PUNTUALES, [])
export const useQuincenaMes = () => useLocalStorage(LLAVE_QUINCENA_MES, {})
export const useQuincenaCambios = () => useLocalStorage(LLAVE_QUINCENA_CAMBIOS, [])
// La quincena pagada de cada mes (03/11/2026, P1a).
export const useQuincenaPagos = () => useLocalStorage(LLAVE_QUINCENA_PAGOS, {})

/* Todo lo de descuentos y anticipos que necesita el cálculo de un mes, junto: va a la foto de la
   planilla como los bonos. */
export function useEntradasDescuentos() {
  const [descuentosEmpresa] = useDescuentosEmpresa()
  const [montosDescuentos] = useMontosDescuentos()
  const [prestamos] = usePrestamos()
  const [individuales] = useIndividuales()
  const [puntuales] = usePuntuales()
  const [quincenaMes] = useQuincenaMes()
  const [quincenaPagos] = useQuincenaPagos()
  return useMemo(() => ({ descuentosEmpresa, montosDescuentos, prestamos, individuales, puntuales, quincenaMes, quincenaPagos }),
    [descuentosEmpresa, montosDescuentos, prestamos, individuales, puntuales, quincenaMes, quincenaPagos])
}

/* La cadena de aprobación vigente (Parámetros › Aprobación). */
export function useCadena() {
  return useLocalStorage('remuneracion_cadena_aprobacion', CADENA_INICIAL)
}

/* LA BOLETA DE PAGO (Etapa 2, 20/10/2026): el registro de cada mes —publicada, aviso, vista,
   descargada— y la configuración de la empresa (Boletas de pago › Configuración). */
export function useBoletas() {
  return useLocalStorage(LLAVE_BOLETAS, {})
}
export function useConfigBoleta() {
  const [crudo, setConfig] = useLocalStorage(LLAVE_CONFIG_BOLETA, CONFIG_BOLETA_INICIAL)
  const config = useMemo(() => normalizarConfig(crudo), [crudo])
  return [config, setConfig]
}

/* EL RC-IVA (Etapa 2, 22/10/2026, `formulario110.js`): el registro del Formulario 110 por mes, los
   saldos iniciales, los pedidos, la configuración y la UFV. */
export const useF110 = () => useLocalStorage(LLAVE_F110, {})
export const useSaldosIniciales = () => useLocalStorage(LLAVE_SALDOS_INICIALES, [])
export const usePedidosF110 = () => useLocalStorage(LLAVE_PEDIDOS_F110, {})
export const useUfvs = () => useLocalStorage('remuneracion_ufv', UFV_INICIAL)
export function useConfigRcIva() {
  const [crudo, setConfig] = useLocalStorage(LLAVE_CONFIG_RCIVA, CONFIG_RCIVA_INICIAL)
  const config = useMemo(() => normalizarConfigRcIva(crudo), [crudo])
  return [config, setConfig]
}

/* Lo del RC-IVA que necesita el cálculo de un mes: va a la foto de la planilla como los bonos. */
export function useEntradasRcIva() {
  const [f110] = useF110()
  const [saldosIniciales] = useSaldosIniciales()
  const [ufvs] = useUfvs()
  // La prima aprobada de quien sigue trabajando, por mes de pago (10/11/2026, D2 de la prima).
  const [primas] = usePrimas()
  // Y el neto del retroactivo aprobado (13/11/2026): los dos se suman si caen en el mismo mes.
  const [retros] = useRetroactivos()
  const otrosIngresos = useMemo(() => juntarOtrosIngresos(otrosIngresosPorMes(primas), otrosIngresosRetro(retros)), [primas, retros])
  return useMemo(() => ({ f110, saldosIniciales, ufvs, otrosIngresos }), [f110, saldosIniciales, ufvs, otrosIngresos])
}

/* QUIÉN LLEVA LAS PLANILLAS (28/10/2026): el nombre que escribe la empresa en Parámetros › Generales,
   y las formas que usan los textos (ver `areaPlanillas.js`). */
export const useAreaPlanillas = () => useLocalStorage(LLAVE_AREA_PLANILLAS, '')
export function useArea() {
  const [nombre] = useAreaPlanillas()
  return useMemo(() => textosArea(nombre), [nombre])
}

/* EL AGUINALDO (09/11/2026, `aguinaldo.js`): su configuración —que vive en su sección, no en
   Parámetros—, las planillas por gestión, los meses de antes de Souly y el registro de sus boletas. */
export function useConfigAguinaldo() {
  const [crudo, set] = useLocalStorage(LLAVE_CONFIG_AGUINALDO, CONFIG_AGUINALDO_INICIAL)
  const config = useMemo(() => normalizarConfigAguinaldo(crudo), [crudo])
  return [config, set]
}
export const useAguinaldos = () => useLocalStorage(LLAVE_AGUINALDOS, {})
export const useMesesPrevios = () => useLocalStorage(LLAVE_MESES_PREVIOS, {})
export const useBoletasAguinaldo = () => useLocalStorage(LLAVE_BOLETAS_AGUINALDO, {})

/* LA PRIMA ANUAL (10/11/2026, `prima.js`): su configuración —solo el cierre de la gestión—, las
   planillas por gestión (y la segunda prima, «2026-2») y el registro de sus boletas. */
export function useConfigPrima() {
  const [crudo, set] = useLocalStorage(LLAVE_CONFIG_PRIMA, CONFIG_PRIMA_INICIAL)
  const config = useMemo(() => normalizarConfigPrima(crudo), [crudo])
  return [config, set]
}
export const usePrimas = () => useLocalStorage(LLAVE_PRIMAS, {})
export const useBoletasPrima = () => useLocalStorage(LLAVE_BOLETAS_PRIMA, {})
/* Las columnas que la empresa eligió para la planilla interna, por tipo (D5). */
export const useColumnasInternas = () => useLocalStorage(LLAVE_COLUMNAS_INTERNAS, {})

/* EL RETROACTIVO (13/11/2026, `retroactivo.js`): su configuración —a quién no se le sube el haber
   (D3) y qué componentes entran (D4)—, las planillas por gestión, el Excel de los meses de antes de
   Souly (el haber básico de cada mes) y el registro de sus boletas. */
export function useConfigRetro() {
  const [crudo, set] = useLocalStorage(LLAVE_CONFIG_RETRO, CONFIG_RETRO_INICIAL)
  const config = useMemo(() => normalizarConfigRetro(crudo), [crudo])
  return [config, set]
}
export const useRetroactivos = () => useLocalStorage(LLAVE_RETROACTIVOS, {})
export const useRetroPrevios = () => useLocalStorage(LLAVE_RETRO_PREVIOS, {})
export const useBoletasRetro = () => useLocalStorage(LLAVE_BOLETAS_RETRO, {})

/* SUBSIDIOS (16/11/2026, `subsidios.js`): las bajas médicas, los subsidios de maternidad, los
   sepelios y su configuración (porcentajes, días que no cubre la Caja, montos en salarios mínimos y
   días de aviso). El salario mínimo vigente, para los montos en Bs. */
export function useConfigSubsidios() {
  const [crudo, set] = useLocalStorage(LLAVE_CONFIG_SUBSIDIOS, CONFIG_SUBSIDIOS_INICIAL)
  const config = useMemo(() => normalizarConfigSubsidios(crudo), [crudo])
  return [config, set]
}
export const useBajas = () => useLocalStorage(LLAVE_BAJAS, [])
export const useMaternidad = () => useLocalStorage(LLAVE_MATERNIDAD, [])
export const useSepelios = () => useLocalStorage(LLAVE_SEPELIOS, [])
export function useSmnHoy(fecha) {
  const [lista] = useLocalStorage('remuneracion_smn', SMN_INICIAL)
  return smnVigenteEn(lista, fecha)?.valor || 0
}
