/* LA CADENA DE APROBACIÓN DE LA PLANILLA DE SUELDOS (06/10/2026).

   Lo pidió Fabiola en la reunión del 05/10: la planilla la prepara un analista y la aprueba
   «otra cabeza» —el jefe de RRHH, la jefa de administración, la gerencia—, y puede haber más de
   una aprobación en orden: «todo depende de la estructura que tenga cada empresa». Israel aprobó
   la maqueta «Propuesta - Cadena de aprobacion».

   UNA LISTA DE PASOS EN ORDEN; cada paso tiene un nombre y las cuentas que pueden aprobarlo
   (cualquiera de ellas alcanza). Y una regla: quien envía no aprueba, salvo que la empresa la
   apague (la empresa chica donde una sola persona hace todo).

   LA PLANILLA SE LLEVA UNA COPIA DE LA CADENA AL ENVIARSE: si alguien cambia la configuración, las
   planillas que ya están en camino siguen con la suya.

   Es la versión acotada: quién puede aprobar, sin los perfiles completos (preparar, consultar,
   ver sueldos), que llegan con «Roles y permisos». */

/* DE FÁBRICA, UN SOLO PASO Y QUIEN ENVÍA PUEDE APROBAR (22/10/2026, pedido de Israel: en una demo
   los dos pasos con «quien envía no aprueba» obligaban a cambiar de usuario tres veces y la planilla
   se trababa). Enviar y aprobar es de un usuario y dos clics. Los varios pasos siguen en Parámetros ›
   Aprobación; antes era Jefe de RRHH → Gerencia General, con la regla encendida.
   Los ids son de las cuentas del sistema (UserContext): 1 Juan Pérez; 11 Andrés Montenegro, suplente. */
export const CADENA_INICIAL = {
  pasos: [
    { nombre: 'Gerente de Recursos Humanos', personas: [1, 11] },
  ],
  separar: false,
}

/* La cadena de una planilla enviada antes del 06/10/2026 no existe: se la trata como un solo paso
   que cualquiera puede aprobar, que es como funcionaba. */
export const CADENA_LIBRE = { pasos: [{ nombre: 'Aprobación', personas: null }], separar: false }

export function cadenaDe(info) {
  return info?.cadena || CADENA_LIBRE
}

/* ¿PUEDE ESTA CUENTA APROBAR (O DEVOLVER) EL PASO EN QUE VA LA PLANILLA? Devuelve el motivo si no. */
export function puedeAprobar(info, usuario, nombreDe) {
  const cadena = cadenaDe(info)
  const paso = cadena.pasos[info.pasoActual || 0]
  if (!paso) return { puede: false, motivo: 'La planilla no tiene un paso de aprobación pendiente' }
  if (paso.personas && !paso.personas.includes(usuario.id)) {
    return { puede: false, motivo: `La cuenta de ${usuario.name} no aprueba este paso: le toca a ${paso.personas.map(nombreDe).join(' o ')}.` }
  }
  if (cadena.separar && info.envioId === usuario.id) {
    return { puede: false, motivo: 'Usted envió la planilla: la tiene que aprobar otra persona.' }
  }
  return { puede: true }
}

/* ── LA CADENA DE LOS PRÉSTAMOS Y LOS ANTICIPOS PUNTUALES (03/11/2026, P4) ─────────────────────

   La misma idea que la de la planilla, reutilizada, con dos cosas más: la lista puede quedar VACÍA
   (lo que registra RRHH queda aprobado) y un paso puede ser «EL JEFE INMEDIATO», sacado del
   organigrama. Fabiola (24/10): «primero el jefe inmediato, después RRHH».

   Un paso: { id, tipo: 'jefe' | 'cuentas', nombre, personas: [ids de cuenta] }.
   Al registrar, la solicitud se lleva su cadena RESUELTA: el jefe de esa persona ya con nombre. Si
   no tiene jefe en el organigrama, ese paso se salta. Cambiar la configuración después no toca lo
   que ya está en camino. */
export const TIPOS_PASO = { jefe: 'Jefe inmediato (organigrama)', cuentas: 'Personas con cuenta' }

export function resolverCadena(cadena, personaId, { jefeDe, nombreDe }) {
  const pasos = []
  for (const x of cadena?.pasos || []) {
    if (x.tipo === 'jefe') {
      const jefe = jefeDe(personaId)
      if (!jefe || jefe === personaId) continue
      pasos.push({ tipo: 'jefe', nombre: x.nombre || 'Jefe inmediato', jefeId: jefe, quien: nombreDe(jefe) })
    } else if ((x.personas || []).length) {
      pasos.push({ tipo: 'cuentas', nombre: x.nombre || 'Aprobación', personas: x.personas })
    }
  }
  return pasos
}

/* ¿Le toca a esta cuenta el paso en que va la solicitud? El jefe aprueba con su cuenta: la que
   está unida a su ficha (`colaboradorId`). */
export function leTocaPaso(paso, usuario) {
  if (!paso || !usuario) return false
  if (paso.tipo === 'jefe') return usuario.colaboradorId === paso.jefeId
  return (paso.personas || []).includes(usuario.id)
}

/* Quién puede aprobar un paso, en palabras. */
export function quienAprueba(paso, nombreCuenta) {
  if (!paso) return ''
  return paso.tipo === 'jefe' ? `${paso.quien} (jefe inmediato)` : paso.personas.map(nombreCuenta).join(' o ')
}

/* Una cuenta de la demo que puede aprobar el paso, para el atajo violeta. */
export function cuentaParaPaso(paso, users) {
  return (users || []).find(u => leTocaPaso(paso, u)) || null
}
