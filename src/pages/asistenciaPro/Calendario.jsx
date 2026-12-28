import { useState } from 'react'
import { Plus, Trash2, CalendarDays, PartyPopper, ChevronDown } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fmtFecha, fmtDia, fmtCuando, nuevoId, hoyPro, fijoVale, claveFijo } from '../../data/asistenciaPro/util'
import { periodoDeMes } from '../../data/asistenciaPro/semilla'
import SelectorFecha from '../../components/layout/SelectorFecha'
import { Cabecera, Carpeta, Modal, Campo, Etiqueta, MenuAcciones, EstadoProceso, AvanceProceso, Buscador, Filtro, ConfirmarAccionModal, Paginacion, TablaPaginada } from './comunes'

/* ── ASISTENCIA PRO › PERÍODOS Y FERIADOS ──────────────────────────────────────────────────────
   Los períodos de procesamiento (cada uno lleva el nombre del mes de la planilla y cubre el mes
   anterior: «Noviembre 2026» = 01/10 – 31/10) y los feriados, fijos (se repiten cada año) y
   ocasionales (los de fecha móvil y los departamentales, que valen solo en su regional). */

export default function Calendario() {
  const [vista, setVista] = useState('periodos')
  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Períodos y feriados" sub="Qué fechas se procesan juntas y qué días no se trabaja." />
        <Carpeta valor={vista} onCambio={setVista} aria="Períodos o feriados" items={[['periodos', 'Períodos'], ['feriados', 'Feriados']]}>
          {vista === 'periodos' ? <Periodos /> : <Feriados />}
        </Carpeta>
      </div>
    </div>
  )
}

/* LOS PERÍODOS: a la izquierda la lista de meses (agrupada por año, agrupada por año, cada año se pliega,
   con «1 de 3» solo en los meses pendientes); a la derecha, las regionales del mes elegido con un buscador y pestañas por estado.
   Escala en las dos direcciones: muchos meses (la lista se desplaza) y muchas regionales (se buscan y
   se filtran). */
const ACCION = { no_iniciado: 'Procesar', revision: 'Revisar', cerrado: 'Ver resumen' }
function Periodos() {
  const ap = useAsistenciaPro()
  const navegar = useNavigate()
  const [confirmar, setConfirmar] = useState(null)
  const orden = [...ap.periodos].sort((a, b) => b.inicio.localeCompare(a.inicio))
  const ultimo = orden[0]
  const siguiente = ultimo ? (() => { const [a, m] = ultimo.fin.split('-').map(Number); return m === 12 ? periodoDeMes(a + 1, 1) : periodoDeMes(a, m + 1) })() : periodoDeMes(2026, 12)
  const usado = p => ap.regionales.some(r => ap.procesoDe(p.id, r.id).estado !== 'no_iniciado')
  // Elegido al entrar: el último mes ya terminado, el que se está cerrando.
  const hoy = hoyPro()
  const porDefecto = [...orden].reverse().filter(p => p.fin < hoy).pop() || orden[0]
  const [elegidoId, setElegidoId] = useState(porDefecto?.id)
  const elegido = ap.periodos.find(p => p.id === elegidoId) || porDefecto
  const [abiertos, setAbiertos] = useState({})
  const [todos, setTodos] = useState({})
  const [busca, setBusca] = useState('')
  const [filtro, setFiltro] = useState('')
  const estados = p => ap.regionales.map(r => ap.procesoDe(p.id, r.id).estado)
  const anios = [...new Set(orden.map(p => p.id.slice(0, 4)))]
  const filas = elegido ? ap.regionales.map(r => ({ r, pr: ap.procesoDe(elegido.id, r.id) })) : []
    const visibles = filas.filter(f => (!filtro || f.pr.estado === filtro) && f.r.nombre.toLowerCase().includes(busca.trim().toLowerCase()))
  const ESTADOS = [['', 'Todos los estados'], ['cerrado', 'Cerradas'], ['revision', 'En revisión'], ['no_iniciado', 'Sin procesar']]
  return (
    <>
      <section className="at-q-card ap-per">
        <div className="ap-per-lista">
          <div className="at-q-card-cab" style={{ alignItems: 'center' }}>
            <h2>Períodos</h2>
            {/* El botón de «crear algo nuevo» de toda la plataforma: el de Gestión de personas. */}
            <button type="button" className="pl-btn-new" style={{ padding: '0 13px', height: 32, fontSize: 11.5 }} onClick={() => setConfirmar({ tipo: 'nuevo' })} title={`Abrir ${siguiente.nombre}`}><Plus size={14} color="#00E091" /> Nuevo período</button>
          </div>
          {/* Los meses agrupados por año, cada año se pliega. Un año con pendientes empieza abierto y
              muestra lo pendiente y los últimos cerrados; los cerrados más viejos se juntan en
              «+ N meses cerrados». Un año todo cerrado empieza plegado con el chip «✓ Cerrado». */}
          <div className="ap-per-scroll">
            {anios.map(a => {
              const meses = orden.filter(p => p.id.startsWith(a))
              const pendientes = meses.filter(p => !estados(p).every(e => e === 'cerrado')).length
              const abierto = abiertos[a] ?? (pendientes > 0 || meses.some(p => p.id === elegido?.id))
              const corte = Math.max(pendientes + 4, meses.findIndex(p => p.id === elegido?.id) + 1)
              const visibles = todos[a] ? meses : meses.slice(0, corte)
              const ocultos = meses.length - visibles.length
              return (
                <div key={a} className="ap-cal-anio">
                  <button type="button" className="ap-cal-cab" aria-expanded={abierto} onClick={() => setAbiertos(x => ({ ...x, [a]: !abierto }))}>
                    <ChevronDown size={14} className={abierto ? '' : 'cerrado'} />
                    <b>{a}</b>
                    {/* El resumen del año solo con el año plegado: abierto, ya lo dicen los meses. */}
                    {!abierto && (pendientes ? <span className="ap-cal-chip medio">{pendientes} por cerrar</span> : <span className="ap-cal-chip ok">Cerrado</span>)}
                  </button>
                  {abierto && (
                    <div role="listbox" aria-label={`Períodos ${a}`}>
                      {visibles.map(p => {
                        const es = estados(p), c = es.filter(e => e === 'cerrado').length
                        return (
                          <button key={p.id} type="button" role="option" aria-selected={p.id === elegido?.id} className={`ap-per-item${p.id === elegido?.id ? ' on' : ''}`} onClick={() => setElegidoId(p.id)}>
                            <b className="ap-per-nom">{p.nombre.split(' ')[0]}</b>
                            {/* Una sola señal: «1 de 3» en gris solo en lo pendiente; un mes cerrado no dice nada. */}
                            {c < es.length && <span className="ap-per-cuenta">{c} de {es.length}</span>}
                          </button>
                        )
                      })}
                      {ocultos > 0 && <button type="button" className="ap-cal-mas" onClick={() => setTodos(x => ({ ...x, [a]: true }))}>+ {ocultos} {ocultos === 1 ? 'mes cerrado' : 'meses cerrados'}</button>}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
        {elegido && (
          <div className="ap-per-panel">
            <div className="at-q-card-cab" style={{ alignItems: 'center' }}>
              <div><h2>{elegido.nombre}</h2><p className="dc-muted" style={{ fontSize: 12.5, margin: '2px 0 0' }}>Del {fmtFecha(elegido.inicio)} al {fmtFecha(elegido.fin)}</p></div>
              <MenuAcciones items={[{ label: 'Eliminar período', Icono: Trash2, peligro: true, disabled: usado(elegido), titulo: usado(elegido) ? 'Ya se procesó en alguna regional' : undefined, onClick: () => setConfirmar({ tipo: 'borrar', p: elegido }) }]} />
            </div>
            {/* La misma barra que Feriados y Marcaciones: buscador y filtro desplegable. */}
            <div className="ap-barra" style={{ marginBottom: 12 }}>
              <Buscador valor={busca} onCambio={setBusca} ph="Buscar regional…" />
              <Filtro valor={filtro} onCambio={setFiltro} ph="Estado" aria="Estado" ancho={160} opciones={ESTADOS.map(([v, l]) => ({ valor: v, etiqueta: l }))} />
            </div>
            <TablaPaginada lista={visibles} clave={`${elegido.id}|${busca}|${filtro}`} nombre="regionales" nombreUno="regional" vacio={<p className="dc-muted" style={{ textAlign: 'center', padding: 24, margin: 0 }}>Ninguna regional coincide.</p>}>
              {pagina => <table className="as-table ap-tabla">
                <thead><tr><th>Regional</th><th>Estado</th><th>Avance</th><th /></tr></thead>
                <tbody>
                  {pagina.map(({ r, pr }) => {
                    const ult = pr.historial?.[pr.historial.length - 1]
                    return (
                      <tr key={r.id}>
                        <td><strong>{r.nombre}</strong><div className="dc-muted" style={{ fontSize: 11.5, marginTop: 2 }}>{ult ? `${ult.texto} · ${ult.por} · ${fmtCuando(ult.cuando)}` : 'Sin movimientos'}</div></td>
                        <td><EstadoProceso estado={pr.estado} /></td>
                        <td><AvanceProceso estado={pr.estado} /></td>
                        <td style={{ width: 1, whiteSpace: 'nowrap' }}><button type="button" className={pr.estado === 'cerrado' ? 'at-q-btn chico' : 'at-q-btn-fuerte chico'} onClick={() => navegar(`/asistencia-pro/procesamiento?periodo=${elegido.id}&regional=${r.id}`)}>{ACCION[pr.estado] || 'Procesar'}</button></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>}
            </TablaPaginada>
          </div>
        )}
      </section>
      {confirmar && (
        <ConfirmarAccionModal tono={confirmar.tipo === 'nuevo' ? 'normal' : 'peligro'} icono={confirmar.tipo === 'nuevo' ? CalendarDays : Trash2}
          titulo={confirmar.tipo === 'nuevo' ? `¿Abrir ${siguiente.nombre}?` : `¿Eliminar ${confirmar.p.nombre}?`}
          descripcion={confirmar.tipo === 'nuevo' ? `Cubre del ${fmtFecha(siguiente.inicio)} al ${fmtFecha(siguiente.fin)}, para todas las regionales.` : 'Nunca se procesó, así que no se pierde ningún resultado.'}
          textoConfirmar={confirmar.tipo === 'nuevo' ? 'Sí, abrir' : 'Sí, eliminar'}
          onCancelar={() => setConfirmar(null)}
          onConfirmar={() => { ap.setPeriodos(prev => (confirmar.tipo === 'nuevo' ? [...prev, siguiente] : prev.filter(x => x.id !== confirmar.p.id))); setConfirmar(null) }} />
      )}
    </>
  )
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
/* La fecha en la cajita verde de «Próximos feriados» del Inicio: el día grande y el mes corto. */
const FechaCaja = ({ mes, dia }) => <span className="ap-inicio-fecha"><b>{dia}</b><small>{MESES[mes - 1].slice(0, 3)}</small></span>
/* Cuánto falta para un feriado ocasional, o si ya pasó. */
const cuandoEs = fecha => {
  const dias = Math.round((new Date(`${fecha}T12:00:00`) - new Date(`${hoyPro()}T12:00:00`)) / 86400000)
  if (dias < 0) return <span className="dc-muted" style={{ fontSize: 12 }}>Ya pasó</span>
  if (dias === 0) return <Etiqueta tono="verde">Hoy</Etiqueta>
  if (dias === 1) return <Etiqueta tono="ambar">Mañana</Etiqueta>
  return <span className="dc-muted" style={{ fontSize: 12 }}>En {dias} días</span>
}
const fmtDiaMes = d => { const [m, dd] = d.split('-').map(Number); return `${dd} de ${MESES[m - 1]}` }

/* LOS FERIADOS, EN UNA SOLA TABLA. Dos tablas seguidas no escalaban: la de ocasionales suma unos
   siete por año y empujaba todo hacia abajo. Ahora es una tabla por año —abre en el actual— con
   buscador y filtros desplegables (tipo y año) en una sola barra, como Marcaciones. Los de todos los años
   aparecen con la fecha de ese año, y lo que ya pasó lleva la cajita de fecha en gris. */
/* 10 por página para que no sea larga. Como va por fecha, abre en la página del próximo feriado
   (en el año actual): si no, lo que viene quedaría escondido en la última página. */
const POR_PAGINA_FER = 10
function Feriados() {
  const ap = useAsistenciaPro()
  const [nuevo, setNuevo] = useState(false)
  const [borrar, setBorrar] = useState(null)
  const [cuanto, setCuanto] = useState('solo') // al eliminar uno de todos los años: 'solo' ese año o 'desde' ese año
  const actual = hoyPro().slice(0, 4)
  const anios = [...new Set([actual, String(+actual + 1), ...ap.feriados.ocasionales.map(f => f.fecha.slice(0, 4))])].sort((a, b) => b.localeCompare(a))
  const [anio, setAnio] = useState(actual)
  const [busca, setBusca] = useState('')
  const [tipo, setTipo] = useState('')
  const [alcance, setAlcance] = useState('')
  const [paginaElegida, setPagina] = useState(null)
  const filas = [
    ...ap.feriados.fijos.filter(f => fijoVale(f, anio)).map(f => ({ key: `fijo-${claveFijo(f)}`, fecha: `${anio}-${f.dia}`, fijo: true, f })),
    ...ap.feriados.ocasionales.filter(f => f.fecha.startsWith(anio)).map(f => ({ key: f.id, fecha: f.fecha, fijo: false, f })),
  ].sort((a, b) => a.fecha.localeCompare(b.fecha))
  const TIPOS = [['', 'Todos los tipos'], ['fijos', 'Todos los años'], ['ocasionales', 'Ocasionales']]
  const deAlcance = x => !alcance || (alcance === 'nacional' ? !x.f.regionales?.length : !!x.f.regionales?.includes(alcance))
  const visibles = filas.filter(x => (!tipo || x.fijo === (tipo === 'fijos')) && deAlcance(x) && x.f.nombre.toLowerCase().includes(busca.trim().toLowerCase()))
  const hoy = hoyPro()
  const iProximo = anio === actual ? visibles.findIndex(x => x.fecha >= hoy) : -1
  const pagina = paginaElegida ?? (iProximo > 0 ? Math.floor(iProximo / POR_PAGINA_FER) + 1 : 1)
  const irPagina = p => setPagina(typeof p === 'function' ? p(pagina) : p)
  return (
    <>
      <section className="at-q-card ap-fer">
        {/* UNA SOLA BARRA, COMO MARCACIONES: buscador, los filtros desplegables y el botón de crear a la
            derecha. Sin título arriba: la pestaña ya dice «Feriados». */}
        <div className="ap-barra" style={{ marginBottom: 12 }}>
          <Buscador valor={busca} onCambio={v => { setBusca(v); setPagina(null) }} ph="Buscar feriado…" />
          <Filtro valor={tipo} onCambio={v => { setTipo(v); setPagina(null) }} ph="Tipo" aria="Tipo de feriado" ancho={160} opciones={TIPOS.map(([v, l]) => ({ valor: v, etiqueta: l }))} />
          {/* El alcance, con los mismos nombres que la columna: Nacional o «Solo» una regional. */}
          <Filtro valor={alcance} onCambio={v => { setAlcance(v); setPagina(null) }} ph="Alcance" aria="Alcance" ancho={178} opciones={[{ valor: '', etiqueta: 'Todos los alcances' }, { valor: 'nacional', etiqueta: 'Nacional' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: `Solo ${r.nombre}` }))]} />
          <Filtro valor={anio} onCambio={a => { setAnio(a); setPagina(null) }} ph="Año" aria="Año" ancho={96} opciones={anios.map(a => ({ valor: a, etiqueta: a }))} />
          <div className="ap-barra-der">
            <button type="button" className="pl-btn-new" onClick={() => setNuevo(true)}><Plus size={15} /> Nuevo feriado</button>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
        <table className="as-table ap-tabla">
          <thead><tr><th style={{ width: 76 }}>Fecha</th><th>Feriado</th><th>Alcance</th><th /><th /></tr></thead>
          <tbody>
            {visibles.slice((pagina - 1) * POR_PAGINA_FER, pagina * POR_PAGINA_FER).map(({ key, fecha, fijo, f }) => (
              <tr key={key} className={fecha < hoy ? 'ap-fer-pasado' : undefined}>
                <td><FechaCaja mes={+fecha.slice(5, 7)} dia={+fecha.slice(8)} /></td>
                <td><strong>{f.nombre}</strong><div className="dc-muted" style={{ fontSize: 11.5, marginTop: 2 }}>{fijo ? `${fmtDiaMes(f.dia)} · todos los años` : `${fmtDia(fecha).split(' ')[0]} ${fmtFecha(fecha)}`}</div></td>
                {/* «Tipo» y «Alcance» en una sola etiqueta: nacional = todo el país; departamental = solo su regional. */}
                <td>{f.regionales?.length ? <Etiqueta tono="violeta">Solo {f.regionales.map(id => ap.regionalPorId.get(id)?.nombre).join(', ')}</Etiqueta> : <Etiqueta tono="azul">Nacional</Etiqueta>}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{cuandoEs(fecha)}</td>
                <td style={{ width: 1, whiteSpace: 'nowrap' }}><MenuAcciones items={[{ label: 'Eliminar', Icono: Trash2, peligro: true, onClick: () => { setCuanto('solo'); setBorrar(fijo ? { fijo: true, f } : { f }) } }]} /></td>
              </tr>
            ))}
            {!visibles.length && <tr><td colSpan={5} className="dc-muted" style={{ textAlign: 'center', padding: 24 }}>{filas.length ? 'Ningún feriado coincide.' : `Sin feriados en ${anio}.`}</td></tr>}
          </tbody>
        </table>
        </div>
        <Paginacion page={pagina} setPage={irPagina} total={visibles.length} perPage={POR_PAGINA_FER} nombre="feriados" nombreUno="feriado" />
      </section>
      {nuevo && <NuevoFeriado onCerrar={() => setNuevo(false)} />}
      {borrar && (
        <ConfirmarAccionModal icono={Trash2} titulo={`¿Eliminar «${borrar.f.nombre}»?`}
          descripcion={borrar.fijo
            ? 'Es un feriado de todos los años. Los años anteriores no cambian, y los períodos cerrados tampoco.'
            : 'Ese día vuelve a ser laborable para lo que se procese desde ahora. Los períodos cerrados no cambian.'}
          textoConfirmar="Sí, eliminar" onCancelar={() => setBorrar(null)}
          onConfirmar={() => {
            const { f } = borrar
            /* SOLO ESE AÑO queda como excepción. DESDE ESE AÑO le pone fin (hasta el año anterior);
               si empezaba ese mismo año o después, nunca valió antes y se quita entero. */
            ap.setFeriados(prev => (borrar.fijo
              ? { ...prev, fijos: prev.fijos.flatMap(x => {
                  if (claveFijo(x) !== claveFijo(f)) return [x]
                  if (cuanto === 'solo') return [{ ...x, excepto: [...(x.excepto || []), anio] }]
                  return x.desde && x.desde >= anio ? [] : [{ ...x, hasta: String(+anio - 1) }]
                }) }
              : { ...prev, ocasionales: prev.ocasionales.filter(x => x.id !== f.id) }))
            setBorrar(null)
          }}>
          {borrar.fijo && (
            <div className="ap-radios" role="radiogroup" aria-label="Qué años">
              <label className={`ap-radio${cuanto === 'solo' ? ' on' : ''}`}>
                <input type="radio" name="fer-cuanto" checked={cuanto === 'solo'} onChange={() => setCuanto('solo')} />
                <span>Solo en {anio}<small>Los demás años lo siguen teniendo.</small></span>
              </label>
              <label className={`ap-radio${cuanto === 'desde' ? ' on' : ''}`}>
                <input type="radio" name="fer-cuanto" checked={cuanto === 'desde'} onChange={() => setCuanto('desde')} />
                <span>Desde {anio} en adelante<small>Deja de ser feriado; los años anteriores lo conservan.</small></span>
              </label>
            </div>
          )}
        </ConfirmarAccionModal>
      )}
    </>
  )
}

function NuevoFeriado({ onCerrar }) {
  const ap = useAsistenciaPro()
  const [fecha, setFecha] = useState('')
  const [nombre, setNombre] = useState('')
  const [regional, setRegional] = useState('')
  const [fijo, setFijo] = useState(false)
  const [confirmar, setConfirmar] = useState(false)
  const listo = fecha && nombre.trim()
  return (
    <Modal titulo="Nuevo feriado" Icono={PartyPopper} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!listo} onClick={() => setConfirmar(true)}>Agregar</button></>}>
      <div className="ap-form">
        <Campo label="Fecha" ancho={170}><SelectorFecha valor={fecha} onCambio={setFecha} obligatorio /></Campo>
        <Campo label="Nombre"><input className="pl-input" value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Aniversario de Tarija" /></Campo>
      </div>
      <div className="ap-form" style={{ marginTop: 12 }}>
        <Campo label="Alcance"><Desplegable valor={fijo ? '' : regional} onCambio={setRegional} ariaLabel="Alcance" opciones={[{ valor: '', etiqueta: 'Nacional (todo el país)' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: `Solo ${r.nombre}` }))]} /></Campo>
      </div>
      <label className="ap-check" style={{ marginTop: 12 }}><input type="checkbox" checked={fijo} onChange={e => { setFijo(e.target.checked); if (e.target.checked) setRegional('') }} /> Se repite todos los años en la misma fecha (nacional)</label>
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={PartyPopper} zIndex={1100} titulo={`¿Agregar «${nombre}»?`}
          descripcion={`El ${fmtFecha(fecha)}${fijo ? ' y cada año en la misma fecha' : ''} no se espera a nadie${regional ? ` en ${ap.regionalPorId.get(regional)?.nombre}` : ''}, salvo en los horarios que trabajan feriados.`}
          textoConfirmar="Sí, agregar" onCancelar={() => setConfirmar(false)}
          onConfirmar={() => {
            ap.setFeriados(prev => (fijo ? { ...prev, fijos: [...prev.fijos, { dia: fecha.slice(5), nombre: nombre.trim(), desde: fecha.slice(0, 4) }] } : { ...prev, ocasionales: [...prev.ocasionales, { id: nuevoId('f'), fecha, nombre: nombre.trim(), naturaleza: regional ? 'departamental' : 'nacional', regionales: regional ? [regional] : [] }] }))
            onCerrar()
          }} />
      )}
    </Modal>
  )
}
