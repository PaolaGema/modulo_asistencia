import { useAsistencia } from '../context/AsistenciaContext'
import { useProColaborador } from './useProColaborador'
import { rostroPorAprobar, rostroBloquea } from '../data/asistenciaData'

/* ── EL ROSTRO DEL COLABORADOR, EN ASISTENCIA PRO (30 dic 2026) ──
   El rostro es de la persona, no del módulo: se registra una sola vez y vale en Asistencia y en Asistencia Pro
   (`at_biometria`, el mismo consentimiento, la misma aprobación de RR.HH.). Aquí, lo que las pantallas de Pro
   necesitan saber. null sin Pro o sin ficha.
   · `falta`: no aceptó el consentimiento o no tiene rostro (nunca, RR.HH. lo borró o lo rechazó).
   · `revision`: espera a RR.HH.; `bloquea`: y mientras tanto no puede marcar.
   · `aviso`: la línea del Inicio, con la forma de `avisoDeInicio`. */
export function useRostroPro() {
  const at = useAsistencia()
  const pro = useProColaborador()
  if (!pro?.yo) return null
  const g = at.ajustesGenerales
  const bio = at.personaPorId.get(String(pro.yo.id))?.bio || null
  /* Con el marcador virtual de su regional desactivado se marca en el biométrico: aquí no hace falta el rostro. */
  const virtual = pro.ap.marcadores.find(m => m.id === `mv-${pro.yo.regionalId}`)?.estado !== 'inactivo'
  const falta = !bio?.consentimiento || !bio?.enrolado
  const revision = rostroPorAprobar(bio, g)
  const bloquea = rostroBloquea(bio, g)
  const aviso = !virtual ? null
    : !bio?.enrolado && bio?.rechazado ? { tipo: 'rechazado', motivo: bio.rechazado.texto }
      : falta ? { tipo: 'rostro', deNuevo: !!bio?.pedidoRegistro }
        : revision ? { tipo: 'revision', espera: bloquea } : null
  /* El rostro se registra antes de saber dónde está: al marcar en su lugar, RR.HH. ya lo ve en la revisión. */
  const ubicar = enSuLugar => { if (enSuLugar && bio?.porAprobar?.dentro === null) at.actualizarBio(pro.yo.id, { porAprobar: { ...bio.porAprobar, dentro: true } }) }
  return { ubicar, bio, falta, revision, bloquea, aviso, aprueba: !!g.aprobarRostro?.on, espera: !!g.aprobarRostro?.on && g.aprobarRostro.mientras === 'espera', diasSelfie: g.retencionSelfies, guardar: datos => at.actualizarBio(pro.yo.id, datos) }
}
