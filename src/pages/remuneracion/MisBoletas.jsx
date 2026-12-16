import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronLeft, Download, Receipt } from 'lucide-react'
import EmptyState from '../../components/layout/EmptyState'
import { useUser } from '../../context/UserContext'
import { imprimirBoletas } from '../../data/remuneracion/boletas'
import { bs } from './bonosComunes'
import { BoletaDoc, fechaCortaDia } from './boletasComunes'
import { mesTitulo, useMisBoletas } from './delColaborador'
import './remuneracion.css'

/* MI ESPACIO › MIS BOLETAS (20/10/2026).

   Lo que ve el colaborador: solo sus boletas, solo las publicadas. La lista de meses y, al tocar
   uno, la boleta en una columna con «Descargar PDF». El PDF es el mismo que imprime RRHH.

   Abrirla queda registrado como «vista», y bajarla como «descargada»: es lo que RRHH ve en
   Boletas del mes («ya la vieron», «sin ver»). Se llega también desde el enlace del aviso.

   26/11/2026: lo que lee y escribe vive en `delColaborador.js`, compartido con la app del celular
   (Zona HR › Mis remuneraciones). Esta pantalla quedó igual. */

export default function MisBoletas() {
  const { currentUser } = useUser()
  const [params, setParams] = useSearchParams()
  const [anio, setAnio] = useState('')
  const yo = currentUser.colaboradorId
  const { items, enCorreccion, datosDe, aprobadaDe, tituloPdf, marcar, cfg, primera } = useMisBoletas(yo)

  // La abierta: ?mes=, ?ag=, ?pr= o ?re=, como antes.
  const abierta = items.find(it => params.get(it.param) === it.clave) || null
  const datos = abierta ? datosDe(abierta) : null
  // Abrirla la marca como vista (la primera vez).
  useEffect(() => { if (abierta) marcar(abierta, 'vista') }, [abierta?.tipo, abierta?.clave]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!yo) {
    return (
      <div className="content-scroll"><div className="sec-card">
        <EmptyState icon={Receipt} title="Su cuenta no está unida a una ficha" description="Las boletas se leen de la ficha de cada persona. En la demo, pruebe «Ver la demo como» con Lucía, Ximena o Andrés." />
      </div></div>
    )
  }

  const descargar = () => {
    imprimirBoletas([datos], cfg, { titulo: tituloPdf(abierta), aprobada: aprobadaDe(abierta) })
    marcar(abierta, 'descargada')
  }

  const anios = [...new Set(items.map(it => it.anio))].sort().reverse()
  const anioVer = anio && anios.includes(anio) ? anio : anios[0]
  // El orden de siempre: retroactivo, prima y aguinaldo del año, y después los meses de sueldo.
  const delAnio = items.filter(it => it.anio === (anioVer || it.anio))

  return (
    <div className="content-scroll bl-mis">
      {abierta && datos ? (
        <div className="bl-mis-una">
          <div className="bl-mis-top">
            <button type="button" className="bc-link" onClick={() => setParams({})}><ChevronLeft size={15} /> Mis boletas</button>
            <b>{abierta.tipo === 'sueldo' ? datos.mes.replace(/^./, c => c.toUpperCase()) : abierta.titulo}</b>
          </div>
          <div className="bl-papel"><BoletaDoc datos={datos} cfg={cfg} modo={currentUser.mobile ? 'movil' : ''} aprobada={aprobadaDe(abierta)} /></div>
          <button type="button" className="pl-btn-save bl-mis-desc" onClick={descargar}><Download size={15} /> Descargar PDF</button>
        </div>
      ) : (<>
        <div className="pl-header"><div><h1 className="pl-title">Mis boletas</h1><p className="pl-subtitle">Sus boletas de pago. Solo usted las ve.</p></div></div>
        {enCorreccion.map(per => (
          <div key={per} className="bl-mis-it bl-mis-corr" role="status">
            <span><b>{mesTitulo(per)}</b><small>En corrección: la empresa está corrigiendo esta boleta. Le avisarán cuando esté lista.</small></span>
            <span className="rm-chip revision">En corrección</span>
          </div>
        ))}
        {!items.length && enCorreccion.length ? null : !items.length ? (
          <div className="sec-card"><EmptyState icon={Receipt} title="Todavía no tiene boletas publicadas" description="La de este mes aparecerá aquí cuando se publique." /></div>
        ) : (<>
          {anios.length > 1 && <div className="bc-filtros" style={{ marginBottom: 10 }}>{anios.map(a => <button key={a} type="button" className={`bc-fil${anioVer === a ? ' on' : ''}`} onClick={() => setAnio(a)}>{a}</button>)}</div>}
          <div className="bl-mis-lista">
            {delAnio.map(it => (
              <button key={`${it.tipo}${it.clave}`} type="button" className={`bl-mis-it${it.est.vista ? '' : ' nueva'}`} onClick={() => setParams({ [it.param]: it.clave })}>
                <span><b>{it.titulo}</b><small>{it.clase} · publicada el {fechaCortaDia(it.est.publicada)}{it.est.corregida ? ' · corregida' : ''}</small></span>
                <span className="bl-mis-m">Bs {bs(it.liquido)}{!it.est.vista && <span className="rm-chip aprobada">Nueva</span>}</span>
              </button>
            ))}
          </div>
          {primera && <p className="bc-nota" style={{ textAlign: 'center' }}>Sus boletas desde que entró a la empresa.</p>}
        </>)}
      </>)}
    </div>
  )
}
