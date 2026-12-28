/* LA PLANILLA DEL MINISTERIO (OVT, Oficina Virtual de Trámites) — el archivo que se sube.

   Es la misión de la Etapa 1. Sale de una planilla APROBADA y respeta el instructivo oficial del
   Ministerio (libro, D-01 y D-01b) y la planilla real de junio de Pío Rico, que la OVT aceptó:

     · 46 columnas, en el orden oficial, con la fila de títulos de la planilla real.
     · CSV delimitado por comas, en UTF-8.
     · Números sin separador de miles, con punto decimal y como mucho dos decimales.
     · Fechas dd/mm/aaaa. Sí/no como 1/0. Sexo F/M.
     · Nombres y apellidos SIN TILDES (se validan contra el SEGIP); la Ñ se conserva.
     · Los catálogos, como CÓDIGO: tipo de documento CI/PASAPORTE, caja 1–9, Gestora 3,
       modalidad 1–5, tipo de contrato 1–2, sucursal la de Parámetros › Entidades,
       clasificación laboral la de Parámetros › Generales.

   «HABER BÁSICO» ES EL HABER GANADO POR LOS DÍAS PAGADOS, no el del contrato (Fabiola, reunión
   del 05/10/2026): a quien entró el 15 con Bs 7.600 se le declaran 4.053,33 —«no le voy a decir
   que ganó 7.600 porque no le he pagado eso»—, y desde el mes siguiente el sueldo entero. En un
   mes completo el ganado es el del contrato, así que no hay excepción que escribir; y el mes de
   retiro, cuando se construya, sale igual. Las faltas no lo tocan: se descuentan aparte.

   LO QUE TODAVÍA ES SUPUESTO: el Aporte Nacional Solidario NO va en esta planilla y «Otros
   descuentos» lleva TODOS LOS DESCUENTOS DE LA EMPRESA (decidido con Israel el 20/10/2026, v4
   del análisis de descuentos). EL ANTICIPO NO VA (03/11/2026, C1 del HTML «Propuestas tras tus
   comentarios»): es un adelanto del mismo sueldo y al Ministerio se le declara como si no lo
   hubiera (Fabiola, 24/10). Las dos cosas están en el libro, por confirmar con ella (V38).
   Lo comprobado con la planilla real: «Aporte AFP» es el 12,71 % (debajo del tope) y
   «Aporte caja de salud» el 10 % exacto del total ganado, que ahora sale de Parámetros › Aportes
   patronales. Desde el 16/12/2026 el aporte AFP es la suma de sus cuatro partes, cada una
   redondeada al centavo (`descuentos.js`): puede diferir un centavo del total × 12,71 %.

   SI FALTA UN OBLIGATORIO, LA FILA NO SALE: el Ministerio rechaza la carga. La pantalla lista
   cada falta con la persona y el dato, y no deja descargar hasta que estén completos.

   LO QUE SOLO SE AVISA, sin bloquear (decisión de Israel, 06/10/2026): un haber del contrato
   menor al salario mínimo. La OVT no acepta declarar menos del mínimo «a menos que sea la fecha
   de ingreso», así que se compara el del contrato, no el ganado de un mes de ingreso. */
import { r2 } from './columnasPlanilla'
import { descargarCSV, descargarXLSX, imprimirPDF } from './descargas'

export const TITULOS_OVT = [
  'NRO', 'TIPO DE DOCUMENTO DE IDENTIDAD', 'NÚMERO DE DOCUMENTO DE IDENTIDAD', 'LUGAR DE EXPEDICIÓN',
  'FECHA DE NACIMIENTO', 'APELLIDO PATERNO', 'APELLIDO MATERNO', 'NOMBRES', 'PAÍS DE NACIONALIDAD',
  'SEXO', 'JUBILADO', '¿APORTA A LA AFP?', '¿PERSONA CON DISCAPACIDAD?', 'TUTOR DE PERSONA CON DISCAPACIDAD',
  'FECHA DE INGRESO', 'FECHA DE RETIRO', 'MOTIVO RETIRO', 'CAJA DE SALUD', 'AFP A LA QUE APORTA', 'NUA/CUA',
  'SUCURSAL O UBICACIÓN ADICIONAL', 'CLASIFICACIÓN LABORAL', 'CARGO', 'MODALIDAD DE CONTRATO', 'TIPO CONTRATO',
  'DÍAS PAGADOS', 'HORAS PAGADAS', 'HABER BÁSICO', 'BONO DE ANTIGÜEDAD', 'HORAS EXTRA', 'MONTO HORAS EXTRA',
  'HORAS RECARGO NOCTURNO', 'MONTO HORAS EXTRA NOCTURNAS', 'HORAS EXTRA DOMINICALES', 'MONTO HORAS EXTRA DOMINICALES',
  'DOMINGOS TRABAJADOS', 'MONTO DOMINGO TRABAJADO', 'NRO. DOMINICALES', 'SALARIO DOMINICAL', 'BONO PRODUCCIÓN',
  'SUBSIDIO FRONTERA', 'OTROS BONOS Y PAGOS', 'RC-IVA', 'APORTE CAJA SALUD', 'APORTE AFP', 'OTROS DESCUENTOS',
]

/* Sin tildes ni diéresis, en mayúsculas, conservando la Ñ: lo que acepta el SEGIP. */
export function paraSegip(texto) {
  // Letra por letra: la Ñ se deja tal cual; a las demás se les quitan los acentos.
  return [...String(texto || '').normalize('NFC')]
    .map(ch => (ch === 'ñ' || ch === 'Ñ' ? ch : ch.normalize('NFD').replace(/\p{M}/gu, '')))
    .join('').toUpperCase().trim()
}

const fecha = iso => (/^\d{4}-\d{2}-\d{2}$/.test(iso || '') ? iso.split('-').reverse().join('/') : '')
const numero = n => String(Number(r2(Number(n) || 0).toFixed(2)))
// Para leer en pantalla, no para el archivo: con separador de miles y coma decimal.
const montoBs = n => Number(n).toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })
const bit = v => (v === 'si' ? '1' : '0')
const codigo = v => (v ? String(v).split(' · ')[0].trim() : '')

/* La nacionalidad que la ficha guarda es un gentilicio («Argentina», «Peruana»); el Ministerio
   pide el NOMBRE DEL PAÍS. Los vecinos y los más comunes; el resto, con aviso. */
const PAIS_DE = {
  Boliviana: 'BOLIVIA', Argentina: 'ARGENTINA', Brasileña: 'BRASIL', Chilena: 'CHILE', Peruana: 'PERU',
  Paraguaya: 'PARAGUAY', Uruguaya: 'URUGUAY', Colombiana: 'COLOMBIA', Venezolana: 'VENEZUELA',
  Ecuatoriana: 'ECUADOR', Mexicana: 'MEXICO', Española: 'ESPAÑA', Estadounidense: 'ESTADOS UNIDOS',
  Cubana: 'CUBA', Italiana: 'ITALIA', Alemana: 'ALEMANIA', Francesa: 'FRANCIA', China: 'CHINA',
}
const AFP_CODIGO = { 'AFP Previsión': '1', 'AFP Futuro': '2', 'Gestora Pública': '3' }

/* UNA FILA: los 46 valores y, aparte, lo que falta o no se puede declarar así. */
export function filaOVT(r, p, nro) {
  const f = r.f
  const errores = []
  const falta = (dato, dondeSeCompleta = 'en su ficha') => errores.push(`falta ${dato} ${dondeSeCompleta}`)

  const tipoDoc = f['1.10'] === 'Documento nacional de identidad' ? 'CI' : f['1.10'] === 'Pasaporte' ? 'PASAPORTE' : ''
  if (!f['1.10']) falta('el tipo de documento')
  else if (!tipoDoc) errores.push(`su documento es «${f['1.10']}»: el Ministerio solo acepta CI o pasaporte`)
  if (!f['1.11']) falta('el número de documento')
  const doc = f['1.11'] ? `${f['1.11']}${f['1.13'] ? '-' + f['1.13'] : ''}` : ''
  if (!fecha(f['1.21'])) falta('la fecha de nacimiento')
  if (!f['1.4'] && !f['1.5']) falta('el apellido')
  const nombres = [f['1.1'], f['1.2'], f['1.3']].filter(Boolean).join(' ')
  if (!nombres) falta('el nombre')
  let pais = ''
  if (f['1.24'] === 'si') pais = 'BOLIVIA'
  else if (f['1.25']) {
    pais = PAIS_DE[f['1.25']] || paraSegip(f['1.25'])
    if (!PAIS_DE[f['1.25']]) errores.push(`revisar el país de nacionalidad: la ficha dice «${f['1.25']}» y el Ministerio pide el nombre del país`)
  } else falta('la nacionalidad')
  const sexo = f['1.27']?.[0] || ''
  if (!sexo) falta('el sexo')
  if (!fecha(f['3.25'])) falta('la fecha de ingreso')
  const caja = f['3.49'] === 'no' ? '' : r.caja?.codigo || ''
  if (!caja) falta('la caja de salud')
  const afp = f['3.44'] ? AFP_CODIGO[f['3.44']] || '' : (f['3.43'] === 'si' ? '' : '3')
  /* «EN PROCESO» NO ES UNA GESTORA MAL ELEGIDA: es una afiliación que no terminó. Es una opción
     de la ficha para las altas —quien todavía no tiene su NUA/CUA— y Fabiola confirmó que va ahí y
     no en Parámetros (05/10/2026). Sin NUA el Ministerio no acepta la fila, así que bloquea igual,
     pero con un solo aviso que dice qué pasa. */
  const enProceso = f['3.43'] === 'si' && f['3.44'] === 'En proceso'
  if (enProceso) errores.push('su afiliación a la Gestora está en proceso: falta el NUA/CUA para declararlo')
  else if (f['3.43'] === 'si' && !afp) errores.push(f['3.44'] ? `su Gestora es «${f['3.44']}»: el Ministerio pide 1, 2 o 3` : 'falta la Gestora a la que aporta en su ficha')
  // El NUA/CUA va solo con sus dígitos, como en la planilla real.
  const nua = String(f['3.45'] || '').replace(/\D/g, '')
  if (!nua && !enProceso) falta('el NUA/CUA')
  const sucursal = r.ovt?.codigo || ''
  if (!sucursal) falta('la «Sucursal OVT»')
  if (!r.persona.cargo) falta('el cargo')
  const modalidad = codigo(f['3.32'])
  if (!modalidad) falta('la modalidad de contrato')
  const tipoC = codigo(f['3.33'])
  if (!tipoC) falta('el tipo de contrato')
  if (r.sinCalculo) errores.push('no se pudo calcular: falta el haber básico en su ficha')

  const tg = r.totalGanado || 0
  const nv = r.novedades?.ovt || {}
  const valores = [
    String(nro), tipoDoc, doc, tipoDoc === 'CI' ? (f['1.12'] || '') : '', fecha(f['1.21']),
    paraSegip(f['1.4']), paraSegip(f['1.5']), paraSegip(nombres), pais,
    sexo, bit(f['3.48']), f['3.43'] === 'si' ? '1' : '0', bit(f['1.60']), bit(f['1.62']),
    // La fecha y el motivo de retiro (08/12/2026): salen del retiro del mes (Retiros), con el código
    // del catálogo del Ministerio. Antes iban vacías y la planilla no se podía presentar bien.
    fecha(f['3.25']), r.retiro?.fecha ? fecha(r.retiro.fecha) : '', r.retiro?.motivo ? String(r.retiro.motivo) : '', caja, afp, nua,
    sucursal, p.clasificacion?.codigo || '', paraSegip(r.persona.cargo), modalidad, tipoC,
    String(r.dias ?? ''), String(Number(f['3.99']) || 8), numero(r.haberGanado ?? r.haber), numero(r.bono),
    // Las horas del mes (Novedades, 23/11/2026): horas extra (todas) y su monto (las de día), las de
    // noche con su monto, y las del domingo. Domingos trabajados y dominicales, en 0. El recargo
    // de la jornada de noche va a «Otros bonos y pagos», con los bonos de la empresa.
    numero(nv.he || 0), numero(nv.mhe || 0), numero(nv.hrn || 0), numero(nv.mrn || 0), numero(nv.hed || 0), numero(nv.mhed || 0), '0', '0', '0', '0',
    numero(r.bonoProduccion || 0), '0', numero((r.otrosBonos || 0) + (nv.rnJornada || 0)),
    // «Otros descuentos»: los de la empresa más las faltas, la licencia sin goce y los atrasos.
    numero(r.rcIva), numero(r.cajaPatronal ?? tg * 0.10), numero(r.gestora), numero((r.descEmpresaTotal || 0) + (r.novDescuentos || 0)),
  ]
  // Un aviso no bloquea la descarga: se muestra para que se revise antes de subirla.
  const avisos = []
  if (r.haber && p.smn && r.haber < p.smn) avisos.push(`su haber del contrato (Bs ${montoBs(r.haber)}) es menor al salario mínimo (Bs ${montoBs(p.smn)}): la OVT no acepta declarar menos del mínimo`)

  return { valores, errores, avisos }
}

export function planillaOVT(filas, p) {
  const salida = filas.map((r, i) => ({ persona: r.persona, ...filaOVT(r, p, i + 1) }))
  return { filas: salida, conErrores: salida.filter(x => x.errores.length), conAvisos: salida.filter(x => x.avisos.length) }
}

/* LA PLANILLA DEL MINISTERIO EN TRES FORMATOS.
   · Separado por comas: el archivo que se SUBE a la OVT, tal como lo pide el instructivo. Lleva
     la marca de UTF-8 al principio, que es la que pone Excel al guardar «CSV UTF-8».
   · Excel: las mismas 46 columnas para revisarla o completarla; los montos como números y los
     códigos con ceros adelante como texto.
   · PDF: para archivar o firmar. */
const NUMERICAS_OVT = new Set([0, 25, 26, ...Array.from({ length: 19 }, (_, i) => 27 + i)])

export function descargarOVT(formato, nombre, salida, { subtitulo = '' } = {}) {
  const filas = salida.filas.map(x => x.valores)
  if (formato === 'xlsx') return descargarXLSX(`${nombre}.xlsx`, TITULOS_OVT, filas, { hoja: 'Sueldos', numericas: NUMERICAS_OVT })
  if (formato === 'pdf') return imprimirPDF({ titulo: 'Planilla de sueldos · Ministerio de Trabajo', subtitulo, titulos: TITULOS_OVT, filas, numericas: NUMERICAS_OVT })
  return descargarCSV(`${nombre}.csv`, TITULOS_OVT, filas)
}
