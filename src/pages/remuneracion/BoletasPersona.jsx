import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronRight, Download, Receipt, Search, X } from 'lucide-react'
import EmptyState from '../../components/layout/EmptyState'
import Avatar from '../../components/personas/Avatar'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { estadoBoleta, imprimirBoletas, datosBoleta } from '../../data/remuneracion/boletas'
import { nombreMes } from '../../data/remuneracion/periodos'
import { useBoletas, useConfigBoleta, usePeriodos } from './useRemuneracion'
import { bs, num, sinTildes } from './bonosComunes'
import { ChipBoleta, fechaCortaDia, useMesesConBoletas } from './boletasComunes'
import './remuneracion.css'

/* BOLETAS DE PAGO › POR PERSONA (20/10/2026).

   Todas las boletas de alguien, de todos los meses. Lo que pidió Fabiola el 05/10: «se consulta
   por persona, ingresando el nombre». Se lee de las planillas aprobadas, así que también aparece
   quien ya se retiró: no se borra nada.

   La columna «Tipo» dice «Sueldo»: cuando existan las planillas de aguinaldo, prima y retroactivo
   (Etapa 3), sus boletas entran en la misma lista sin rediseñar. */

export default function BoletasPersona() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [periodos] = usePeriodos()
  const [boletas] = useBoletas()
  const [cfg] = useConfigBoleta()
  const { empresa } = useOnboardingData()
  const meses = useMesesConBoletas()
  const [busca, setBusca] = useState('')
  const [anio, setAnio] = useState('')

  // Cada persona que tiene al menos una boleta, con sus filas mes por mes.
  const personas = useMemo(() => {
    const m = new Map()
    for (const per of meses) for (const r of periodos[per].congelada.filas || []) {
      if (r.sinCalculo) continue
      const v = m.get(r.persona.id) || { persona: r.persona, ultima: r, filas: [] }
      v.filas.push({ per, r })
      m.set(r.persona.id, v)
    }
    return [...m.values()].sort((a, b) => a.persona.name.localeCompare(b.persona.name))
  }, [meses, periodos])

  const id = params.get('id')
  const elegida = personas.find(x => String(x.persona.id) === String(id))
  const opciones = busca.trim() ? personas.filter(x => sinTildes(x.persona.name).includes(sinTildes(busca)) || String(x.ultima.f?.['1.11'] || '').includes(busca.trim())).slice(0, 8) : []
  const anios = elegida ? [...new Set(elegida.filas.map(x => x.per.slice(0, 4)))] : []
  const anioVer = anio && anios.includes(anio) ? anio : anios[0]
  const filas = elegida ? elegida.filas.filter(x => x.per.startsWith(anioVer || '')) : []
  const elegir = pid => { setParams({ id: String(pid) }); setBusca(''); setAnio('') }

  if (!meses.length) {
    return (
      <div className="content-scroll">
        <div className="pl-header"><div><h1 className="pl-title">Boletas por persona</h1></div></div>
        <div className="sec-card"><EmptyState icon={Receipt} title="Todavía no hay boletas" description="Las boletas existen cuando se aprueba una planilla." actionLabel="Ir a Planillas" onAction={() => navigate('/remuneracion/planilla')} /></div>
      </div>
    )
  }

  const descargarAnio = () => {
    const lista = filas.map(({ per, r }) => {
      const c = periodos[per].congelada
      return datosBoleta(r, { periodo: per, p: c.p, empresa: c.empresa || empresa || {}, cfg })
    })
    imprimirBoletas(lista, cfg, { titulo: `Boletas ${anioVer} · ${elegida.persona.name}` })
  }
  const f = elegida?.ultima.f || {}

  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Boletas por persona</h1>
          <p className="pl-subtitle">Todas las boletas de alguien, de todos los meses. También de quien ya se retiró: no se borra nada.</p>
        </div>
      </div>

      <div className="bl-busca-p">
        <label className="bc-buscar bl-buscar-g"><Search size={15} /><input autoFocus={!elegida} placeholder={`Buscar entre ${num(personas.length)} personas, por nombre o CI`} value={busca} onChange={e => setBusca(e.target.value)} /></label>
        {opciones.length > 0 && (
          <div className="bl-opciones" role="listbox">
            {opciones.map(x => (
              <button key={x.persona.id} type="button" role="option" aria-selected={false} onClick={() => elegir(x.persona.id)}>
                <Avatar persona={x.persona} size={28} clase="as-avatar" />
                <span><b>{x.persona.name}</b><small>{x.persona.cargo} · {x.filas.length} {x.filas.length === 1 ? 'boleta' : 'boletas'}</small></span>
              </button>
            ))}
          </div>
        )}
        {busca.trim() && !opciones.length && <p className="bc-tenue" style={{ margin: '6px 4px 0', fontSize: 12.5 }}>Nadie con boletas se llama así.</p>}
        {elegida && !busca && (
          <div className="bl-persona">
            <Avatar persona={elegida.persona} size={36} clase="as-avatar" />
            <span><b>{elegida.persona.name}</b><small>{[elegida.persona.cargo, elegida.ultima.ub?.nombres?.sucursal, f['1.11'] && `CI ${f['1.11']} ${f['1.12'] || ''}`.trim()].filter(Boolean).join(' · ')}</small></span>
            <button type="button" className="bl-ico-b" aria-label="Elegir a otra persona" onClick={() => setParams({})}><X size={14} /></button>
          </div>
        )}
      </div>

      {!elegida ? (
        <p className="bc-nota">Escriba un nombre o un CI para ver sus boletas. {num(personas.length)} personas tienen al menos una.</p>
      ) : (<>
        <div className="bc-barra" style={{ marginTop: 16 }}>
          <div className="bc-filtros">
            {anios.map(a => <button key={a} type="button" className={`bc-fil${anioVer === a ? ' on' : ''}`} onClick={() => setAnio(a)}>{a} <b>{elegida.filas.filter(x => x.per.startsWith(a)).length}</b></button>)}
          </div>
          <button type="button" className="pl-btn-cancel bc-chico" onClick={descargarAnio}><Download size={14} /> Descargar las de {anioVer}</button>
        </div>
        <div className="bc-tabla-x">
          <table className="bc-tb">
            <thead><tr><th>Mes</th><th>Tipo</th><th className="n">Total ganado</th><th className="n">Descuentos</th><th className="n">Líquido</th><th>Estado</th><th><span className="bc-sr">Abrir</span></th></tr></thead>
            <tbody>
              {filas.map(({ per, r }) => {
                const est = estadoBoleta(boletas[per], r.persona.id, r)
                const abrir = () => navigate(`/remuneracion/boletas/${per}/${r.persona.id}`)
                return (
                  <tr key={per} className="bc-fila" onClick={abrir} tabIndex={0} onKeyDown={e => e.key === 'Enter' && abrir()}>
                    <td><b>{nombreMes(per).replace(' de ', ' ').replace(/^./, c => c.toUpperCase())}</b></td>
                    <td>Sueldo</td>
                    <td className="n">{bs(r.totalGanado)}</td>
                    <td className="n">{bs(r.descuentos)}</td>
                    <td className="n"><b>{bs(r.liquido)}</b></td>
                    <td><ChipBoleta est={est} /> {est.publicada && <small className="bc-tenue">{est.vista ? `vista ${fechaCortaDia(est.vista)}` : 'sin ver'}</small>}</td>
                    <td className="bc-ir"><ChevronRight size={16} /></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="bc-nota">Tipo: por ahora, solo sueldo. Las boletas de aguinaldo, prima y retroactivo llegan con sus planillas.</p>
      </>)}
    </div>
  )
}
