import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, Plus, Search } from 'lucide-react'
import { useUser } from '../../context/UserContext'
import EmptyState from '../../components/layout/EmptyState'
import ConfirmarAccionModal from '../../components/layout/ConfirmarAccionModal'
import { mesDeReferencia } from '../../data/remuneracion/bonosEmpresa'
import { cuotaDelMes, pagadoPorPlanilla, saldoDe } from '../../data/remuneracion/descuentosEmpresa'
import { aprobadasDe } from '../../data/remuneracion/mes'
import { ahora, nombreMes } from '../../data/remuneracion/periodos'
import { useIndividuales, usePeriodos } from './useRemuneracion'
import { Barrita, Paginacion, Persona, bs, num, sinTildes, usePaginado, usePersonasConUbicacion } from './bonosComunes'
import { CatTxt, VentanaDescuentoPersona, useCategorias } from './descuentosComunes'
import { Respaldo } from './CargaMensual'
import './remuneracion.css'

/* DESCUENTOS › DESCUENTOS A UNA PERSONA (20/10/2026; v3 y v6 del HTML «Descuentos · Ejemplo de
   diseño»). Lo único de alguien —una multa, un daño, una deuda puntual—, cada uno con su motivo y
   su respaldo, en un mes o en cuotas. En el catálogo se juntan en una sola fila.

   Se crean con la misma ventana desde tres lugares: «Nuevo descuento» del catálogo, esta lista y
   el «+ Descuento» de la hoja del paso 3. Lo que se repite con otras personas (pérdidas,
   faltantes) no va acá: va como una línea en la Carga mensual de un descuento variable. */

export default function DescuentosIndividuales() {
  const navigate = useNavigate()
  const { currentUser } = useUser()
  const [individuales, setIndividuales] = useIndividuales()
  const [periodos] = usePeriodos()
  const { items } = usePersonasConUbicacion()
  const { cats } = useCategorias()
  const [filtro, setFiltro] = useState('activos')
  const [busca, setBusca] = useState('')
  const [ventana, setVentana] = useState(false)
  const [anulando, setAnulando] = useState(null)
  const ref = mesDeReferencia(periodos)
  const pagado = useMemo(() => pagadoPorPlanilla(aprobadasDe(periodos), '9999-12'), [periodos])
  const filas = useMemo(() => individuales.map(d => {
    const deuda = { ...d, capital: d.monto }
    const p = pagado.get(`i:${d.id}`) || 0
    const saldo = saldoDe(deuda, p)
    return { d, it: items.find(x => x.persona.id === d.personaId), saldo, cuota: cuotaDelMes(deuda, ref, p), terminado: d.estado !== 'activo' || saldo <= 0 }
  }), [individuales, items, pagado, ref])
  const activos = filas.filter(x => !x.terminado)
  const base = { activos, cuotas: activos.filter(x => x.d.cuotas > 1), sinRespaldo: activos.filter(x => !x.d.respaldo), terminados: filas.filter(x => x.terminado) }[filtro]
  const lista = base.filter(x => !busca || sinTildes(x.it?.persona.name).includes(sinTildes(busca)) || sinTildes(x.d.motivo).includes(sinTildes(busca)))
  const pag = usePaginado(lista, 10, `${filtro}|${busca}`)
  const anular = () => {
    setIndividuales(prev => prev.map(x => (x.id === anulando.id ? { ...x, estado: 'anulado', historial: [{ cuando: ahora(), quien: currentUser.name, que: 'Lo anuló' }, ...(x.historial || [])] } : x)))
    setAnulando(null)
  }

  return (
    <div className="content-scroll">
      <button type="button" className="bc-volver" onClick={() => navigate('/remuneracion/descuentos/catalogo')}><ChevronLeft size={15} /> Catálogo de descuentos</button>
      <div className="pl-header" style={{ marginTop: 4 }}>
        <div>
          <h1 className="pl-title">Descuentos a una persona</h1>
          <p className="pl-subtitle">Lo único de alguien, que no se repite con otros: una multa, un daño, una deuda puntual. Cada uno con su motivo y su respaldo, en un mes o en cuotas.</p>
        </div>
        <button className="pl-btn-save" onClick={() => setVentana(true)}><Plus size={14} /> Descuento a una persona</button>
      </div>
      {!individuales.length ? (
        <div className="sec-card"><EmptyState icon={Plus} title="Todavía no hay descuentos a una persona" description="Para una multa, un daño o una deuda puntual de alguien. Si se repite con otras personas, va en la Carga mensual." actionLabel="Descuento a una persona" onAction={() => setVentana(true)} /></div>
      ) : (<>
        <div className="bc-barra">
          <div className="bc-filtros">
            {[['activos', 'Activos', activos.length], ['cuotas', 'En cuotas', activos.filter(x => x.d.cuotas > 1).length], ['sinRespaldo', 'Sin respaldo', activos.filter(x => !x.d.respaldo).length], ['terminados', 'Terminados', filas.length - activos.length]].map(([k, t, n]) => (
              <button key={k} type="button" className={`bc-fil${filtro === k ? ' on' : ''}`} onClick={() => setFiltro(k)}>{t} <b>{n}</b></button>
            ))}
          </div>
          <label className="bc-buscar"><Search size={14} /><input placeholder="Buscar persona o motivo" value={busca} onChange={e => setBusca(e.target.value)} /></label>
        </div>
        <div className="bc-tabla-x">
          <table className="bc-tb">
            <thead><tr><th>Colaborador</th><th>Motivo</th><th>Categoría</th><th>Cómo</th><th className="n">{nombreMes(ref).split(' ')[0].replace(/^./, c => c.toUpperCase())}</th><th className="n">Saldo</th><th>Respaldo</th><th /></tr></thead>
            <tbody>
              {pag.visibles.map(x => (
                <tr key={x.d.id} className={x.terminado ? 'apagada' : ''}>
                  <td>{x.it ? <Persona persona={x.it.persona} sub={x.it.puesto?.nombre || x.it.persona.cargo} /> : `#${x.d.personaId}`}</td>
                  <td>{x.d.motivo}</td>
                  <td><CatTxt cat={cats.find(c => c.id === x.d.categoria) || cats.find(c => c.id === 'otros')} /></td>
                  <td>{x.d.cuotas > 1 ? <span className="dc-cuotas"><Barrita pct={x.cuota ? x.cuota.nro / x.cuota.de * 100 : 100} ancho={56} />{x.cuota ? `${x.cuota.nro} de ${x.cuota.de}` : `${x.d.cuotas} cuotas`}</span> : 'Un mes'}</td>
                  <td className="n"><b>{x.cuota ? bs(x.cuota.monto) : '—'}</b></td>
                  <td className="n">{bs(x.saldo)}</td>
                  <td>{x.d.respaldo ? <Respaldo r={x.d.respaldo} /> : <span className="rm-chip revision">Falta</span>}</td>
                  <td className="bc-acc-fila">{!x.terminado && <button type="button" className="bc-link-x" onClick={() => setAnulando(x.d)}>Anular</button>}</td>
                </tr>
              ))}
              {!lista.length && <tr><td colSpan={8} className="bc-vacio">Nada con este filtro.</td></tr>}
            </tbody>
          </table>
          <div className="bc-pie bc-pie-pag"><span>{pag.desde}–{pag.hasta} de {num(lista.length)}</span>{pag.paginas > 1 && <Paginacion pagina={pag.pagina} paginas={pag.paginas} onPagina={pag.setPagina} />}</div>
        </div>
        <p className="bc-nota">Se crean también desde el «+ Descuento» que aparece al pasar por el nombre en la hoja del paso 3. Si es de muchas cuotas y no es una falta, conviene registrarlo como préstamo.</p>
      </>)}
      {ventana && <VentanaDescuentoPersona onCerrar={() => setVentana(false)} />}
      {anulando && <ConfirmarAccionModal titulo="Anular el descuento" descripcion={`«${anulando.motivo}» deja de descontarse desde la próxima planilla que se genere o recalcule. Lo ya descontado en planillas aprobadas no cambia.`} textoConfirmar="Anular" onConfirmar={anular} onCancelar={() => setAnulando(null)} />}
    </div>
  )
}
