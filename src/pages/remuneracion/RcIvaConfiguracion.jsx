import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { limiteDe, recordatoriosDe } from '../../data/remuneracion/formulario110'
import { mesDeReferencia } from '../../data/remuneracion/bonosEmpresa'
import { nombreMes } from '../../data/remuneracion/periodos'
import { useConfigRcIva, usePeriodos } from './useRemuneracion'
import { Interruptor } from './EditorBono'
import { Segmentado } from './bonosComunes'
import { fechaCortaDia } from './boletasComunes'
import { useAviso } from './parametrosComunes'
import { FilaParametro } from './PanelParametro'
import { enLista } from './rcIvaComunes'
import { GrupoAjustes } from '../asistenciaPro/comunes'
import './remuneracion.css'

/* RC-IVA › CONFIGURACIÓN (22/10/2026, HTML «RC-IVA y Formulario 110», v3, decisiones 5 y 6).

   Lo que cada empresa decide del Formulario 110: hasta qué día del mes lo recibe, si pide la foto o
   el PDF, y cuándo salen los recordatorios. Vive junto al RC-IVA y no en Parámetros, como la de la
   boleta: no mueve ningún monto.

   UNA FILA POR DATO, COMO EN PARÁMETROS (29/10/2026, punto 13 de la revisión de UX del 28/10). Antes
   era un formulario largo: el campo del día era ancho para dos números, la palabra «días» quedaba
   suelta al lado de los recordatorios y la mitad derecha, vacía. Ahora cada dato muestra su valor y
   «Cambiar» abre su editor debajo de la fila, de a uno. Sin paso de revisión —no mueve ningún
   monto—: se guarda y el aviso ofrece «Deshacer». */

const textoRecordatorios = r => (!r.length ? 'Sin recordatorios'
  : `${r.slice(0, -1).join(', ')}${r.length > 1 ? ' y ' : ''}${r[r.length - 1]} ${r.length === 1 && r[0] === 1 ? 'día' : 'días'} antes`)

export default function RcIvaConfiguracion() {
  const [guardada, setGuardada] = useConfigRcIva()
  const [periodos] = usePeriodos()
  const [aviso, mostrarAviso] = useAviso()
  const [editando, setEditando] = useState(null) // { id, v }
  const [nuevo, setNuevo] = useState('')
  const ej = mesDeReferencia(periodos)
  const ejTxt = nombreMes(ej).replace(/ de \d+$/, '')

  const abrir = (id, v) => { setEditando({ id, v }); setNuevo('') }
  const cambiar = v => setEditando(x => ({ ...x, v }))
  function guardar(cambio, texto) {
    const antes = guardada
    setGuardada({ ...guardada, ...cambio })
    setEditando(null)
    mostrarAviso(texto, () => setGuardada(antes))
  }

  /* El editor de cada dato, debajo de su fila. */
  const pie = (listo, alGuardar) => (
    <div className="rc-cfg-acc">
      <button type="button" className="pl-btn-cancel bc-chico" onClick={() => setEditando(null)}>Cancelar</button>
      <button type="button" className="pl-btn-save bc-chico" disabled={!listo} onClick={alGuardar}>Guardar</button>
    </div>
  )
  const ed = editando
  const dia = ed?.id === 'dia' ? Number(ed.v) : null
  const diaOk = dia >= 1 && dia <= 28 && Number.isInteger(dia)
  const dias = Number(nuevo)
  const sePuedeSumar = ed?.id === 'recordatorios' && dias >= 1 && dias <= 27 && Number.isInteger(dias) && !ed.v.includes(dias)
  const sumar = () => {
    if (!sePuedeSumar) return
    cambiar([...ed.v, dias].sort((a, b) => b - a))
    setNuevo('')
  }

  const editorDia = ed?.id === 'dia' && (
    <div className="rc-cfg-ed">
      <label className="rc-cfg-linea">Se recibe hasta el día
        <input type="number" min={1} max={28} value={ed.v} autoFocus onChange={e => cambiar(e.target.value)} onKeyDown={e => e.key === 'Enter' && diaOk && guardar({ diaLimite: dia }, 'Día límite guardado')} />
        de cada mes
      </label>
      <small className={diaOk ? 'bc-tenue' : 'rc-error'}>{diaOk ? `Con ${ejTxt}: hasta el ${fechaCortaDia(limiteDe(ej, { diaLimite: dia }))}.` : 'Va del 1 al 28: así existe en todos los meses.'}</small>
      {pie(diaOk && dia !== guardada.diaLimite, () => guardar({ diaLimite: dia }, 'Día límite guardado'))}
    </div>
  )
  const editorRespaldo = ed?.id === 'respaldo' && (
    <div className="rc-cfg-ed">
      <Segmentado opciones={[{ id: 'obligatorio', label: 'Foto o PDF obligatorio' }, { id: 'opcional', label: 'Opcional' }]} valor={ed.v} onCambio={cambiar} />
      <small className="bc-tenue">{ed.v === 'obligatorio' ? 'Sin la foto o el PDF del formulario no se puede registrar. Lo subido desde Excel queda marcado «sin respaldo».' : 'Se puede registrar solo con el monto de la casilla 693.'}</small>
      {pie(ed.v !== guardada.respaldo, () => guardar({ respaldo: ed.v }, 'Respaldo guardado'))}
    </div>
  )
  const editorRecordatorios = ed?.id === 'recordatorios' && (
    <div className="rc-cfg-ed">
      <div className="rc-chips">
        {ed.v.map(n => (
          <span key={n} className="rc-chip">{n === 1 ? '1 día antes' : `${n} días antes`}<button type="button" aria-label={`Quitar ${n} días antes`} onClick={() => cambiar(ed.v.filter(x => x !== n))}><X size={12} /></button></span>
        ))}
        {!ed.v.length && <span className="bc-tenue">Ninguno</span>}
      </div>
      <div className="rc-cfg-linea">Sumar uno:
        <input type="number" min={1} max={27} value={nuevo} onChange={e => setNuevo(e.target.value)} onKeyDown={e => e.key === 'Enter' && sumar()} aria-label="Días antes del límite" />
        días antes del límite
        <button type="button" className="pl-btn-cancel bc-chico" onClick={sumar} disabled={!sePuedeSumar}><Plus size={13} /> Sumar</button>
      </div>
      <small className="bc-tenue">{ed.v.length ? `Con ${ejTxt}: ${enLista(recordatoriosDe(ej, { ...guardada, recordatorios: ed.v }).map(fechaCortaDia))}.` : 'Sin recordatorios: solo el pedido.'}</small>
      {pie(JSON.stringify(ed.v) !== JSON.stringify(guardada.recordatorios), () => guardar({ recordatorios: ed.v }, 'Recordatorios guardados'))}
    </div>
  )
  const editorAviso = ed?.id === 'aviso' && (
    <div className="rc-cfg-ed">
      <Interruptor activo={ed.v} onCambio={cambiar} titulo="Pedir también por correo"
        ayuda="Al corporativo; si no tiene, al personal. Todos lo ven además en Mi RC-IVA (web y app); para WhatsApp, «Copiar aviso» en el Registro. Sin montos." />
      {pie(ed.v !== guardada.aviso, () => guardar({ aviso: ed.v }, 'Aviso guardado'))}
    </div>
  )

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Configuración del RC-IVA</h1>
          <p className="pl-subtitle">Cómo recibe esta empresa el Formulario 110. Ningún monto se cambia acá: el cálculo sale de Parámetros › RC-IVA.</p>
        </div>
      </div>

      <div className="pm-carpeta">
        <GrupoAjustes titulo="Cómo se recibe el Formulario 110" desc="Hasta cuándo, con qué respaldo y cómo se avisa." contar={false}>
            <FilaParametro nombre="Día límite"
              desc="Hasta qué día del mes se recibe el Formulario 110. Es la fecha del pedido y de los recordatorios; lo que llega después se registra igual mientras la planilla no esté aprobada."
              valor={`Día ${guardada.diaLimite}`} detalle={`con ${ejTxt}: el ${fechaCortaDia(limiteDe(ej, guardada))}`}
              onCambiar={ed?.id === 'dia' ? null : () => abrir('dia', String(guardada.diaLimite))} debajo={editorDia} />
            <FilaParametro nombre="Respaldo" desc="Si se pide la foto o el PDF del formulario para registrarlo."
              valor={guardada.respaldo === 'obligatorio' ? 'Obligatorio' : 'Opcional'} detalle={guardada.respaldo === 'obligatorio' ? 'foto o PDF' : 'solo el monto'}
              onCambiar={ed?.id === 'respaldo' ? null : () => abrir('respaldo', guardada.respaldo)} debajo={editorRespaldo} />
            <FilaParametro nombre="Recordatorios" desc="Salen solos a quienes pagan RC-IVA y todavía no lo presentaron."
              valor={textoRecordatorios(guardada.recordatorios)} detalle={guardada.recordatorios.length ? `con ${ejTxt}: ${enLista(recordatoriosDe(ej, guardada).map(fechaCortaDia))}` : 'solo el pedido'}
              onCambiar={ed?.id === 'recordatorios' ? null : () => abrir('recordatorios', guardada.recordatorios)} debajo={editorRecordatorios} />
            <FilaParametro nombre="Pedir también por correo" desc="Todos lo ven en Mi RC-IVA; el correo es además. Para WhatsApp, «Copiar aviso» en el Registro."
              valor={guardada.aviso ? 'Sí' : 'No'} detalle={guardada.aviso ? 'al corporativo o al personal' : 'solo en la app'}
              onCambiar={ed?.id === 'aviso' ? null : () => abrir('aviso', guardada.aviso)} debajo={editorAviso} />
        </GrupoAjustes>
      </div>

      {aviso}
    </div>
  )
}
