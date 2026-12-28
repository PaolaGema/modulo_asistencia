import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Undo2 } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useUser } from '../../context/UserContext'
import { COMPONENTES_RETRO, recibeIncremento } from '../../data/remuneracion/retroactivo'
import { SIN_FILTROS, filtrar, hayFiltros, indiceNodos, textoDeFiltros, ubicacionDe } from '../../data/remuneracion/ubicacion'
import { ahora, fechaHora } from '../../data/remuneracion/periodos'
import { useConfigRetro } from './useRemuneracion'
import { useAviso } from './parametrosComunes'
import { VentanaConfirmar } from './confirmar'
import FiltrosPlanilla from './FiltrosPlanilla'
import { Paginacion } from './bonosComunes'
import { PersonaPr, POR_PAGINA } from './PrimaPlanilla'
import { Carpeta, GrupoAjustes } from '../asistenciaPro/comunes'
import './remuneracion.css'

/* PAGOS ANUALES › RETROACTIVO › CONFIGURACIÓN (13/11/2026).

   D3 · A QUIÉN NO SE LE SUBE EL HABER. El decreto no obliga a subírselo a presidentes,
   vicepresidentes, directores, gerentes y subgerentes (Fabiola, 01/11: lo marcaba una vez, en el
   alta). Israel, 13/11: «una sección de configuración donde ahí puedo seleccionar quiénes tendrán
   retroactivo», y después el mismo dato en la ficha, «en ambos lados».
     · TODOS LO RECIBEN DE FÁBRICA: se desmarcan las excepciones.
     · ES UN SOLO DATO POR PERSONA. Cuando la ficha tenga su campo «¿Recibe el incremento del
       decreto?», mostrará este mismo dato: cambiarlo en un lado lo cambia en el otro. (Aviso a
       desarrollo: es un cambio en la ficha, que ya está en producción.)
     · PARA 2.500 PERSONAS: buscar, filtrar por Organización y marcar o desmarcar lo filtrado.
     · PROTEGIDO DEL ERROR DE DEDO: los cambios quedan pendientes hasta «Guardar»; guardar pide
       confirmar con el efecto, queda en el historial y se puede deshacer.
     · SOULY LO RECUERDA de un año a otro.
   D4 · QUÉ SUBE: el haber básico y el bono de antigüedad. Horas extra, recargo nocturno y bonos de
   la empresa quedan para después: la configuración ya guarda la lista de componentes. */

export default function RetroactivoConfiguracion() {
  const [tab, setTab] = useState('quien')
  const { colaboradores, nodos } = useOnboardingData()
  const { currentUser } = useUser()
  const [cfg, setCfg] = useConfigRetro()
  const [aviso, mostrarAviso] = useAviso()
  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const [busqueda, setBusqueda] = useState('')
  const [vista, setVista] = useState('todos')
  const [pend, setPend] = useState({}) // id → true (recibe) / false (no recibe), solo lo cambiado
  const [pag, setPag] = useState(1)
  const [confirmar, setConfirmar] = useState(false)
  const porId = useMemo(() => indiceNodos(nodos), [nodos])

  const items = useMemo(() => colaboradores.filter(c => c.status !== 'desvinculado')
    .map(c => ({ persona: c, ub: ubicacionDe(c, nodos, porId), f: c.ficha || {} })), [colaboradores, nodos, porId])
  const recibe = id => (id in pend ? pend[id] : recibeIncremento(cfg, id))
  const cambios = Object.entries(pend).filter(([id, v]) => v !== recibeIncremento(cfg, Number(id)))
  const vistos = filtrar(items, filtros, busqueda, porId).filter(it => vista === 'todos' || (vista === 'no') === !recibe(it.persona.id))
  const filtrado = hayFiltros(filtros) || !!busqueda.trim()
  const paginas = Math.max(1, Math.ceil(vistos.length / POR_PAGINA))
  const n = Math.min(pag, paginas)
  const visibles = vistos.slice((n - 1) * POR_PAGINA, n * POR_PAGINA)
  const noReciben = items.filter(it => !recibe(it.persona.id)).length

  const poner = (lista, v) => setPend(prev => {
    const out = { ...prev }
    for (const it of lista) { const id = it.persona.id; if (v === recibeIncremento(cfg, id)) delete out[id]; else out[id] = v }
    return out
  })
  const nombre = id => colaboradores.find(c => c.id === Number(id))?.name || `Persona ${id}`
  function guardar() {
    const antes = cfg
    const sin = { ...cfg.sinIncremento }
    const quitan = []
    const dan = []
    for (const [id, v] of cambios) {
      if (v) { delete sin[id]; dan.push(nombre(id)) } else { sin[id] = { cuando: ahora(), por: currentUser.name }; quitan.push(nombre(id)) }
    }
    const h = []
    if (quitan.length) h.push({ cuando: ahora(), quien: currentUser.name, que: `Sin el incremento del haber: ${quitan.length === 1 ? 'una persona' : `${quitan.length} personas`}`, det: quitan.slice(0, 12).join(', ') + (quitan.length > 12 ? ` y ${quitan.length - 12} más` : '') })
    if (dan.length) h.push({ cuando: ahora(), quien: currentUser.name, que: `Vuelven a recibir el incremento: ${dan.length === 1 ? 'una persona' : `${dan.length} personas`}`, det: dan.slice(0, 12).join(', ') + (dan.length > 12 ? ` y ${dan.length - 12} más` : '') })
    setCfg({ ...cfg, sinIncremento: sin, historial: [...h, ...(cfg.historial || [])] })
    setPend({})
    setConfirmar(false)
    mostrarAviso(`Guardado: ${cambios.length === 1 ? 'un cambio' : `${cambios.length} cambios`}`, () => setCfg({ ...antes, historial: [{ cuando: ahora(), quien: currentUser.name, que: 'Deshizo el último cambio', det: '' }, ...(antes.historial || [])] }))
  }
  const quitan = cambios.filter(([, v]) => !v).map(([id]) => nombre(id))
  const dan = cambios.filter(([, v]) => v).map(([id]) => nombre(id))

  return (
    <div className="content-scroll">
      <div className="rm-miga"><Link to="/remuneracion/retroactivo">Pagos anuales › Retroactivo</Link> › Configuración</div>
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Configuración del retroactivo</h1>
          <p className="pl-subtitle">Lo que no cambia de un año a otro. Lo del decreto —el mínimo nuevo, el porcentaje y los meses— se carga en cada retroactivo.</p>
        </div>
      </div>
      <Carpeta className="pm-carpeta" valor={tab} onCambio={setTab} aria="Configuración del retroactivo" items={[['quien', 'Quién lo recibe'], ['sube', 'Qué sube'], ['historial', 'Historial']]}>
        {tab === 'sube' && <GrupoAjustes titulo="Qué sube con el decreto" desc="Lo que obliga la ley." contar={false}>
          <div className="re-comp">
            {COMPONENTES_RETRO.map(c => <span key={c.k} className="re-comp-it"><Check size={13} /> {c.t}</span>)}
          </div>
          <p className="ag-nota">Es lo que obliga la ley. Las horas extra, el recargo nocturno y los bonos de la empresa se podrán sumar más adelante, si la empresa decide pagarles también la diferencia.</p>
        </GrupoAjustes>}

        {tab === 'quien' && <GrupoAjustes titulo="Quién recibe el incremento del haber" desc="Todos lo reciben de fábrica. Desmarque a quien la empresa no se lo sube." contar={false}>
          <p className="ag-nota" style={{ marginTop: 0 }}>El decreto no obliga a subírselo a presidentes, directores, gerentes y subgerentes: desmárquelos aquí. Igual cobran la diferencia del bono de antigüedad, porque sale del salario mínimo. Souly lo recuerda para los próximos años.</p>
          <FiltrosPlanilla items={items} nodos={nodos} porId={porId} filtros={filtros} setFiltros={f => { setFiltros(f); setPag(1) }} busqueda={busqueda} setBusqueda={b => { setBusqueda(b); setPag(1) }} sinArchivos
            derecha={<span className="pll-tenue" style={{ fontSize: 13 }}>{noReciben ? `${noReciben} de ${items.length} sin el incremento` : `Las ${items.length} personas lo reciben`}</span>}>
            <div className="fp-rapidos">
              <button type="button" className={`bc-fil${vista === 'todos' ? ' on' : ''}`} onClick={() => { setVista('todos'); setPag(1) }}>Todos <b>{items.length}</b></button>
              <button type="button" className={`bc-fil${vista === 'no' ? ' on' : ''}`} onClick={() => { setVista('no'); setPag(1) }}>Sin el incremento <b>{noReciben}</b></button>
            </div>
          </FiltrosPlanilla>
          {filtrado && vistos.length > 0 && (
            <div className="re-masivo">
              <span>{textoDeFiltros(filtros, { nodos, items }) || `Búsqueda «${busqueda.trim()}»`} · {vistos.length} {vistos.length === 1 ? 'persona' : 'personas'}</span>
              <button type="button" className="pl-btn-cancel bc-chico" disabled={vistos.every(it => !recibe(it.persona.id))} onClick={() => poner(vistos, false)}>Quitarles el incremento</button>
              <button type="button" className="pl-btn-cancel bc-chico" disabled={vistos.every(it => recibe(it.persona.id))} onClick={() => poner(vistos, true)}>Darles el incremento</button>
            </div>
          )}
          <div className="as-table-wrap" style={{ overflowX: 'auto' }}>
            <table className="as-table rm-tabla pll-tabla">
              <thead><tr><th style={{ width: 44 }} /><th>Colaborador</th><th>Recibe el incremento del haber</th></tr></thead>
              <tbody>
                {visibles.map(it => {
                  const id = it.persona.id
                  const on = recibe(id)
                  const cambiado = id in pend
                  return (
                    <tr key={id} className={cambiado ? 're-cambiada' : ''}>
                      <td><input type="checkbox" className="re-check" checked={on} onChange={() => poner([it], !on)} aria-label={`${it.persona.name} recibe el incremento`} /></td>
                      <td><PersonaPr persona={it.persona} sub={it.persona.cargo} /></td>
                      <td>{on ? 'Sí' : <b className="ag-rojo">No: solo la diferencia del bono de antigüedad</b>}{cambiado && <div className="rm-sub">Sin guardar</div>}</td>
                    </tr>
                  )
                })}
                {!visibles.length && <tr><td colSpan={3} className="pll-tenue" style={{ textAlign: 'center', padding: 22 }}>{vista === 'no' && !noReciben ? 'Todos reciben el incremento.' : 'Nadie coincide con los filtros.'}</td></tr>}
              </tbody>
            </table>
          </div>
          {vistos.length > POR_PAGINA && (
            <div className="mc-pie"><span>{(n - 1) * POR_PAGINA + 1}–{Math.min(n * POR_PAGINA, vistos.length)} de {vistos.length} personas</span><Paginacion pagina={n} paginas={paginas} onPagina={setPag} /></div>
          )}
        </GrupoAjustes>}

        {tab === 'historial' && <GrupoAjustes titulo="Historial" desc="Quién cambió algo, cuándo y qué." contar={false}>
          {cfg.historial.length ? (
            <table className="rm-bita">
              <thead><tr><th>Fecha y hora</th><th>Usuario</th><th>Cambio</th></tr></thead>
              <tbody>{cfg.historial.map((h, i) => <tr key={i}><td className="cuando">{fechaHora(h.cuando)}</td><td className="quien">{h.quien}</td><td>{h.que}{h.det && <span className="det">{h.det}</span>}</td></tr>)}</tbody>
            </table>
          ) : <p className="pll-tenue" style={{ fontSize: 13 }}>Sin cambios: todos reciben el incremento.</p>}
        </GrupoAjustes>}
      </Carpeta>
          {cambios.length > 0 && (
            <div className="re-barra">
              <span><b>{cambios.length === 1 ? '1 cambio sin guardar' : `${cambios.length} cambios sin guardar`}</b></span>
              <button type="button" className="pl-btn-cancel" onClick={() => setPend({})}><Undo2 size={14} /> Descartar</button>
              <button type="button" className="pl-btn-save" onClick={() => setConfirmar(true)}><Check size={14} /> Guardar</button>
            </div>
          )}

      {confirmar && (
        <VentanaConfirmar titulo="Guardar quién recibe el incremento" no="Seguir revisando" si="Guardar" peligro={false} onNo={() => setConfirmar(false)} onSi={guardar}>
          {quitan.length > 0 && <p><b>{quitan.length === 1 ? 'Una persona deja' : `${quitan.length} personas dejan`} de recibir el incremento del haber:</b> {quitan.slice(0, 8).join(', ')}{quitan.length > 8 ? ` y ${quitan.length - 8} más` : ''}. En el próximo retroactivo cobran solo la diferencia del bono de antigüedad.</p>}
          {dan.length > 0 && <p><b>{dan.length === 1 ? 'Una persona vuelve' : `${dan.length} personas vuelven`} a recibirlo:</b> {dan.slice(0, 8).join(', ')}{dan.length > 8 ? ` y ${dan.length - 8} más` : ''}.</p>}
          <p className="dc-conf-nota">Los retroactivos en borrador lo toman al recalcular; los aprobados no cambian. Queda en el historial y se puede deshacer.</p>
        </VentanaConfirmar>
      )}
      {aviso}
    </div>
  )
}
