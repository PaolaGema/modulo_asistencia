/* ENTIDADES — las sucursales ante el Ministerio de Trabajo y la Gestora, y las cajas de salud.

   LAS TRES TABLAS SON IGUALES (decisión de Israel, 05/10/2026): nombre, código y estado, más
   cuántas fichas usan cada fila. Cada una alimenta un campo de la ficha del colaborador:
     Ministerio → «Sucursal OVT» (3.55)      → columna «Sucursal» de la planilla del Ministerio
     Caja       → «Caja de salud» (3.50)     → columna «Caja de salud» de la planilla del Ministerio
     Gestora    → «Sucursal Gestora» (3.46)  → la sucursal a la que se reportan sus aportes

   Lo que sigue se escribió para la del Ministerio y vale igual para las dos.

   Decisión de Israel (05/10/2026): una tabla de TRES columnas —nombre, código, estado— y nada
   más. Es la lista de la que se elige en la ficha del colaborador (Información laboral › Datos
   del Ministerio de Trabajo › «Sucursal OVT», campo 3.55), y de ahí sale la columna «Sucursal»
   de la planilla del Ministerio.

   EL CÓDIGO LO PONE LA EMPRESA, no el Ministerio: es la numeración con la que la empresa
   registró sus sucursales en la OVT (libro, D-01b). Por eso es una lista propia y editable, y
   no un catálogo nacional.

   LA FICHA GUARDA LA ETIQUETA ENTERA —«001 · La Paz»—, que es como ya venían los datos. Para
   leerla se usa EL CÓDIGO, no el nombre: renombrar una sucursal acá no deja a nadie sin
   sucursal; cambiarle el código, sí, y por eso el código no se repite ni queda vacío.

   SE INACTIVA, NO SE BORRA, si alguien la tiene en su ficha: borrarla dejaría ese campo apuntando
   a algo que ya no existe. Una inactiva no se ofrece para elegir, pero se sigue leyendo. */

export const SUCURSALES_MINISTERIO_INICIAL = [
  { id: 'ovt-001', nombre: 'La Paz', codigo: '001', estado: 'activa' },
  { id: 'ovt-002', nombre: 'Santa Cruz', codigo: '002', estado: 'activa' },
  { id: 'ovt-003', nombre: 'Cochabamba', codigo: '003', estado: 'activa' },
  { id: 'ovt-010', nombre: 'El Alto', codigo: '010', estado: 'activa' },
]

export const LLAVE_SUCURSALES_MINISTERIO = 'remuneracion_sucursales_ministerio'

/* LOS CÓDIGOS DE LA GESTORA SON DE EJEMPLO: no tenemos todavía la codificación real con la que
   la Gestora identifica sus oficinas. La empresa los corrige acá. */
export const SUCURSALES_GESTORA_INICIAL = [
  { id: 'gst-01', nombre: 'La Paz', codigo: '01', estado: 'activa' },
  { id: 'gst-02', nombre: 'Santa Cruz', codigo: '02', estado: 'activa' },
  { id: 'gst-03', nombre: 'Cochabamba', codigo: '03', estado: 'activa' },
]

export const LLAVE_SUCURSALES_GESTORA = 'remuneracion_sucursales_gestora'

/* LAS CAJAS DE SALUD SON EL CATÁLOGO OFICIAL: los nueve códigos del instructivo del Ministerio
   (libro, D-01b). La empresa no los inventa: ACTIVA las que usa, y solo esas se ofrecen en la
   ficha. Arranca con la Caja Nacional activa, que es la de casi todos. Los nombres son los mismos
   que ya traía la ficha, así que lo que estaba guardado se sigue leyendo. */
export const CAJAS_SALUD_INICIAL = [
  { id: 'caja-1', codigo: '1', nombre: 'Caja Nacional de Salud (C.N.S.)', estado: 'activa' },
  { id: 'caja-2', codigo: '2', nombre: 'Caja Petrolera de Salud (C.P.S.)', estado: 'inactiva' },
  { id: 'caja-3', codigo: '3', nombre: 'Caja de Salud de Caminos', estado: 'inactiva' },
  { id: 'caja-4', codigo: '4', nombre: 'Caja Bancaria Estatal de Salud (C.B.E.S.)', estado: 'inactiva' },
  { id: 'caja-5', codigo: '5', nombre: 'Caja de Salud de la Banca Privada (C.S.B.P.)', estado: 'inactiva' },
  { id: 'caja-6', codigo: '6', nombre: 'Caja de Salud Cordes', estado: 'inactiva' },
  { id: 'caja-7', codigo: '7', nombre: 'Seguro Social Universitario (S.I.S.S.U.B.)', estado: 'inactiva' },
  { id: 'caja-8', codigo: '8', nombre: 'Corporación del Seguro Social Militar (COOSMIL)', estado: 'inactiva' },
  { id: 'caja-9', codigo: '9', nombre: 'Seguro Integral de Salud (SINEC)', estado: 'inactiva' },
]

export const LLAVE_CAJAS_SALUD = 'remuneracion_cajas_salud'

export const etiquetaSucursal = s => `${s.codigo} · ${s.nombre}`

/* El código de lo que guardó la ficha: lo que va antes del « · ». Un valor viejo, de antes de
   que la lista tuviera códigos —«La Paz» a secas—, no tiene código. */
export const codigoDeFicha = valor => (valor && String(valor).includes(' · ') ? String(valor).split(' · ')[0].trim() : '')

/* Se busca por el código; si el valor es viejo y no lo tiene, por el nombre. */
export function sucursalDeFicha(valor, lista) {
  if (!valor) return null
  const cod = codigoDeFicha(valor)
  return (lista || []).find(s => (cod ? s.codigo === cod : s.nombre === String(valor).trim())) || null
}

/* Lo que rompe la declaración, y nada más: un código vacío o repetido, o una fila sin nombre.
   Un aviso por vez. */
export function faltaEnSucursales(lista) {
  const vistos = new Set()
  for (const s of lista) {
    if (!String(s.nombre).trim()) return 'Falta el nombre de una sucursal'
    const c = String(s.codigo).trim()
    if (!c) return `Falta el código de «${s.nombre}»`
    if (vistos.has(c)) return `El código ${c} está repetido: cada sucursal lleva el suyo`
    vistos.add(c)
  }
  return null
}
