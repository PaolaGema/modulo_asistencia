import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Plus, Pencil, Eye, Power, Fingerprint, MonitorSmartphone, MapPin } from 'lucide-react'
import { useAsistencia } from '../../context/AsistenciaContext'
import MapaGeocerca from '../../components/asistencia/MapaGeocerca'
import Desplegable from '../../components/layout/Desplegable'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fmtFecha, hoyPro, nuevoId, coincide } from '../../data/asistenciaPro/util'
import { Cabecera, Buscador, Filtro, Modal, Campo, Ajuste, Numero, Interruptor, Carpeta, MenuAcciones, Etiqueta, Vacio, TablaPaginada, ConfirmarAccionModal } from './comunes'

/* ── ASISTENCIA PRO › AJUSTES › MARCADORES (28 dic 2026) ────────────────────────────────────────
   Los equipos donde se marca. Cada sucursal trae su biométrico y cada regional su marcador virtual;
   RR.HH. suma más biométricos. Tocar la fila solo muestra; editar y desactivar van aparte y piden
   confirmación. El virtual no se edita: solo se activa o desactiva. No se borra ninguno: sus
   marcaciones anteriores lo siguen nombrando. */

const activo = m => m.estado === 'activo'
const icono = m => (m.tipo === 'virtual' ? MonitorSmartphone : Fingerprint)

export default function Marcadores() {
  const [params, setParams] = useSearchParams()
  const vista = params.get('ver') === 'ubicacion' ? 'ubicacion' : 'puntos'
  return (
    <div className="content-scroll">
      <div className="ap-pagina">
        <Cabecera titulo="Puntos de marcación" sub="Dónde se puede marcar: el biométrico de cada sucursal, el celular y la web." />
        <Carpeta valor={vista} onCambio={v => setParams(v === 'ubicacion' ? { ver: 'ubicacion' } : {}, { replace: true })} aria="Sección de puntos de marcación" items={[['puntos', 'Equipos'], ['ubicacion', 'Ubicación de las sucursales']]}>
          {vista === 'puntos' ? <Puntos /> : <Ubicaciones />}
        </Carpeta>
      </div>
    </div>
  )
}

/* DÓNDE ESTÁ CADA SUCURSAL (31 dic 2026). Con su punto en el mapa, el celular y la web comprueban que la persona está
   en su lugar. Es el mismo punto de Asistencia (`at_geocercas`); en Pro la distancia es una sola, la de Parámetros. */
function Ubicaciones() {
  const ap = useAsistenciaPro()
  const { geocercas } = useAsistencia()
  const navegar = useNavigate()
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState('')
  const [estado, setEstado] = useState('')
  const [ubicar, setUbicar] = useState(null)
  const metros = ap.parametros.generales.virtualDistancia
  /* Las que faltan van primero. */
  const lista = ap.sucursales.filter(s => (!regional || s.regionalId === regional) && (!estado || (estado === 'con') === !!geocercas[s.id]) && coincide(`${s.nombre} ${s.ciudad || ''}`, busca))
    .sort((a, b) => !!geocercas[a.id] - !!geocercas[b.id])
  return (
    <section className="ap-lista">
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={setBusca} ph="Sucursal o ciudad…" aria="Buscar sucursal" />
        <Filtro valor={regional} onCambio={setRegional} ph="Regional" opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))]} />
        <Filtro valor={estado} onCambio={setEstado} ph="Ubicación" ancho={170} opciones={[{ valor: '', etiqueta: 'Todas' }, { valor: 'con', etiqueta: 'En el mapa' }, { valor: 'sin', etiqueta: 'Sin ubicación' }]} />
      </div>
      <TablaPaginada lista={lista} clave={`${busca}|${regional}|${estado}`} nombre="sucursales" nombreUno="sucursal"
        vacio={<Vacio Icono={MapPin} titulo="No hay sucursales con ese filtro" texto="Prueba con otro nombre u otra regional." />}>
        {visibles => <table className="as-table ap-tabla">
          <thead><tr><th>Sucursal</th><th>Regional</th><th>Ubicación</th><th>Desde el celular y la web</th><th /></tr></thead>
          <tbody>{visibles.map(s => {
            const geo = geocercas[s.id]
            return (
              <tr key={s.id} className="ap-clic" onClick={() => setUbicar(s)}>
                <td><strong>{s.nombre}</strong></td>
                <td>{ap.regionalPorId.get(s.regionalId)?.nombre || '—'}</td>
                <td>{geo ? <Etiqueta tono="verde">En el mapa</Etiqueta> : <Etiqueta tono="ambar">Sin ubicación</Etiqueta>}</td>
                <td className="dc-muted">{geo ? `Se marca hasta a ${metros} m` : 'No se comprueba dónde están'}</td>
                <td onClick={e => e.stopPropagation()} style={{ width: 44 }}><MenuAcciones items={[{ label: geo ? 'Cambiar su ubicación' : 'Ubicar en el mapa', Icono: MapPin, onClick: () => setUbicar(s) }]} /></td>
              </tr>
            )
          })}</tbody>
        </table>}
      </TablaPaginada>
      <p className="ap-resultado" style={{ marginTop: 0 }}>¿Alguien marca en varias sucursales? Se asigna en <button type="button" className="ap-enlace" onClick={() => navegar('/asistencia-pro/grupos?ver=sucursales')}>Grupos y asignación</button>.</p>
      {ubicar && <UbicarSucursal s={ubicar} onCerrar={() => setUbicar(null)} />}
    </section>
  )
}

function UbicarSucursal({ s, onCerrar }) {
  const ap = useAsistenciaPro()
  const { geocercas, setGeocerca } = useAsistencia()
  const antes = geocercas[s.id] || null
  const [punto, setPunto] = useState(antes)
  const [confirmar, setConfirmar] = useState(false)
  const metros = +ap.parametros.generales.virtualDistancia || 100
  /* Sin punto todavía, el mapa abre cerca: en otra sucursal de su ciudad o de su regional. */
  const vecina = antes ? null : [...ap.sucursales].sort((a, b) => (b.ciudad === s.ciudad) - (a.ciudad === s.ciudad)).find(x => geocercas[x.id] && (x.ciudad === s.ciudad || x.regionalId === s.regionalId))
  const g = vecina && geocercas[vecina.id]
  const cambio = punto && (punto.lat !== antes?.lat || punto.lng !== antes?.lng)
  return (
    <Modal titulo={`Ubicación de ${s.nombre}`} Icono={MapPin} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!cambio} onClick={() => setConfirmar(true)}>Guardar ubicación</button></>}>
      <p className="dc-muted" style={{ fontSize: 13, margin: '0 0 10px' }}>Toca el mapa donde está la sucursal, o arrastra el punto.</p>
      <MapaGeocerca geo={punto && { ...punto, radio: metros }} cerca={g ? [g.lat, g.lng] : null} onCambio={p => setPunto(x => ({ radio: 150, ...x, ...p }))} />
      <p className="dc-muted" style={{ fontSize: 12.5, margin: '10px 0 0' }}>El círculo son los {metros} m desde donde se puede marcar. Se cambian en Parámetros › Generales.</p>
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={MapPin} zIndex={1100} titulo={`¿Guardar la ubicación de ${s.nombre}?`}
          descripcion={`Desde ahora, para marcar con el celular o la web, su gente tiene que estar a ${metros} m o menos de este punto. Lo que ya se marcó no cambia.`}
          textoConfirmar="Sí, guardar" onCancelar={() => setConfirmar(false)} onConfirmar={() => { setGeocerca(s.id, punto); onCerrar() }} />
      )}
    </Modal>
  )
}

function Puntos() {
  const ap = useAsistenciaPro()
  const [busca, setBusca] = useState('')
  const [regional, setRegional] = useState('')
  const [tipo, setTipo] = useState('')
  const [estado, setEstado] = useState('')
  const [ver, setVer] = useState(null)
  const [editar, setEditar] = useState(null)
  const [cambiar, setCambiar] = useState(null)
  const donde = m => (m.sucursalId ? ap.sucursalPorId.get(m.sucursalId)?.nombre || '—' : 'Todas las de la regional')
  const q = busca.trim()
  const lista = ap.marcadores.filter(m => (!regional || m.regionalId === regional) && (!tipo || m.tipo === tipo) && (!estado || m.estado === estado) && coincide(`${m.codigo} ${m.nombre} ${donde(m)}`, q))

  /* Al desactivar el último equipo de una sucursal, o el virtual, se dice dónde va a marcar su gente. */
  const alDesactivar = m => {
    if (m.tipo === 'virtual') return `Nadie de ${ap.regionalPorId.get(m.regionalId)?.nombre} podrá marcar desde el celular ni la web: tendrá que usar el biométrico de su sucursal.`
    const otro = ap.marcadores.some(x => x.id !== m.id && x.tipo === 'biometrico' && x.sucursalId === m.sucursalId && activo(x))
    return otro ? 'Deja de recibir marcaciones desde hoy. En la sucursal quedan otros biométricos.' : `Deja de recibir marcaciones desde hoy. Es el único biométrico activo de ${donde(m)}: su gente tendrá que marcar desde el celular o la web.`
  }

  return (
    <>
      <section className="ap-lista">
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={setBusca} ph="Código, nombre o sucursal…" aria="Buscar punto de marcación" />
        <Filtro valor={regional} onCambio={setRegional} ph="Regional" opciones={[{ valor: '', etiqueta: 'Todas las regionales' }, ...ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))]} />
        <Filtro valor={tipo} onCambio={setTipo} ph="Tipo" ancho={150} opciones={[{ valor: '', etiqueta: 'Todos los tipos' }, { valor: 'biometrico', etiqueta: 'Biométricos' }, { valor: 'virtual', etiqueta: 'Celular y web' }]} />
        <Filtro valor={estado} onCambio={setEstado} ph="Estado" ancho={150} opciones={[{ valor: '', etiqueta: 'Todos' }, { valor: 'activo', etiqueta: 'Activos' }, { valor: 'inactivo', etiqueta: 'Inactivos' }]} />
        <div className="ap-barra-der"><button type="button" className="pl-btn-new" onClick={() => setEditar({ nuevo: true })}><Plus size={15} /> Nuevo biométrico</button></div>
      </div>
      <TablaPaginada lista={lista} clave={`${busca}|${regional}|${tipo}|${estado}`} nombre="puntos de marcación" nombreUno="punto de marcación"
        vacio={<Vacio Icono={Fingerprint} titulo="No hay puntos de marcación con ese filtro" texto="Prueba con otro nombre, otra regional u otro estado." />}>
        {visibles => <table className="as-table ap-tabla">
          <thead><tr><th>Código</th><th>Punto de marcación</th><th>Tipo</th><th>Regional</th><th>Sucursal</th><th>Estado</th><th /></tr></thead>
          <tbody>{visibles.map(m => {
            const Ico = icono(m)
            return (
              <tr key={m.id} className={`ap-clic${activo(m) ? '' : ' ap-apagada'}`} onClick={() => setVer(m)}>
                <td className="ap-codigo">{m.codigo}</td>
                <td><strong>{m.nombre}</strong></td>
                <td><Etiqueta tono={m.tipo === 'virtual' ? 'azul' : 'gris'}><Ico size={12} /> {m.tipo === 'virtual' ? 'Celular y web' : 'Biométrico'}</Etiqueta></td>
                <td>{ap.regionalPorId.get(m.regionalId)?.nombre || '—'}</td>
                <td>{m.sucursalId ? donde(m) : <span className="dc-muted">{donde(m)}</span>}</td>
                <td>{!activo(m) ? <Etiqueta>Inactivo</Etiqueta> : m.cuenta ? <Etiqueta tono="verde">Activo</Etiqueta> : <Etiqueta tono="ambar" titulo="Sus marcaciones se ven, pero no entran en el cálculo">No cuenta</Etiqueta>}</td>
                <td onClick={e => e.stopPropagation()} style={{ width: 44 }}><MenuAcciones items={[
                  { label: 'Ver detalle', Icono: Eye, onClick: () => setVer(m) },
                  m.tipo === 'biometrico' && { label: 'Editar', Icono: Pencil, onClick: () => setEditar(m) },
                  { label: activo(m) ? 'Desactivar' : 'Activar', Icono: Power, peligro: activo(m), onClick: () => setCambiar(m) },
                ]} /></td>
              </tr>
            )
          })}</tbody>
        </table>}
      </TablaPaginada>
      </section>
      <p className="ap-resultado" style={{ marginTop: 0 }}>Cada sucursal nueva de Organización trae su biométrico, y cada regional, su marcación por celular y web.</p>

      {ver && <VerMarcador m={ver} donde={donde(ver)} onCerrar={() => setVer(null)} onEditar={() => { setEditar(ver); setVer(null) }} />}
      {editar && <EditarMarcador m={editar.nuevo ? null : editar} donde={donde(editar)} onCerrar={() => setEditar(null)} />}
      {cambiar && (
        <ConfirmarAccionModal tono={activo(cambiar) ? 'peligro' : 'normal'} icono={Power}
          titulo={`¿${activo(cambiar) ? 'Desactivar' : 'Activar'} «${cambiar.nombre}»?`}
          descripcion={activo(cambiar) ? `${alDesactivar(cambiar)} Lo que ya se marcó se conserva.` : 'Vuelve a recibir marcaciones desde hoy.'}
          textoConfirmar={activo(cambiar) ? 'Sí, desactivar' : 'Sí, activar'} onCancelar={() => setCambiar(null)}
          onConfirmar={() => { ap.guardarMarcador(cambiar.id, activo(cambiar) ? { estado: 'inactivo', inactivoDesde: hoyPro() } : { estado: 'activo', inactivoDesde: null }); setCambiar(null) }} />
      )}
    </>
  )
}

function VerMarcador({ m, donde, onCerrar, onEditar }) {
  const ap = useAsistenciaPro()
  const virtual = m.tipo === 'virtual'
  const fila = (a, b) => <div><dt>{a}</dt><dd>{b}</dd></div>
  return (
    <Modal titulo={m.nombre} Icono={icono(m)} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cerrar</button>{!virtual && <button type="button" className="pl-btn-save" onClick={onEditar}>Editar biométrico</button>}</>}>
      <dl className="ap-ficha">
        {fila('Tipo', virtual ? 'Celular y web (marcador virtual)' : 'Biométrico')}
        {fila(virtual ? 'Código' : 'Código del equipo', m.codigo)}
        {fila('Regional', ap.regionalPorId.get(m.regionalId)?.nombre || '—')}
        {fila('Sucursal', donde)}
        {virtual ? fila('Distancia para marcar', `Hasta ${ap.parametros.generales.virtualDistancia} m de la sucursal`) : fila('Puede enviar tarde', +m.diasRetraso ? `Hasta ${m.diasRetraso} ${+m.diasRetraso === 1 ? 'día' : 'días'} después` : 'No, llega el mismo día')}
        {!virtual && fila('Sus marcaciones', m.cuenta ? 'Entran en el cálculo' : 'Se ven, pero no entran en el cálculo')}
        {fila('Estado', activo(m) ? 'Activo' : `Inactivo${m.inactivoDesde ? ` desde el ${fmtFecha(m.inactivoDesde)}` : ''}`)}
      </dl>
    </Modal>
  )
}

function EditarMarcador({ m, donde, onCerrar }) {
  const ap = useAsistenciaPro()
  const [b, setB] = useState(() => m || { nombre: '', codigo: '', regionalId: ap.regionales[0]?.id, sucursalId: '', diasRetraso: 15, cuenta: true })
  const [confirmar, setConfirmar] = useState(false)
  const pon = c => setB(x => ({ ...x, ...c }))
  const sucursales = useMemo(() => [...ap.sucursalPorId.values()].filter(s => s.regionalId === b.regionalId), [ap.sucursalPorId, b.regionalId])
  const deSucursal = m && !m.propio // el que trajo su sucursal: no se muda a otra
  const codigo = b.codigo.trim()
  const repetido = ap.marcadores.find(x => x.id !== m?.id && x.codigo.toLowerCase() === codigo.toLowerCase())
  const listo = b.nombre.trim() && codigo && !repetido && b.sucursalId
  const guardar = () => {
    const c = { nombre: b.nombre.trim(), codigo, diasRetraso: +b.diasRetraso || 0, cuenta: b.cuenta }
    ap.guardarMarcador(m?.id || nuevoId('bio'), deSucursal ? c : { ...c, propio: true, regionalId: b.regionalId, sucursalId: b.sucursalId })
    onCerrar()
  }
  return (
    <Modal titulo={m ? `Editar ${m.nombre}` : 'Nuevo biométrico'} Icono={Fingerprint} onCerrar={onCerrar}
      pie={<><button type="button" className="pl-btn-cancel" onClick={onCerrar}>Cancelar</button><button type="button" className="pl-btn-save" disabled={!listo} onClick={() => setConfirmar(true)}>{m ? 'Guardar cambios' : 'Crear biométrico'}</button></>}>
      <div className="ap-form">
        <Campo label="Nombre"><input className="pl-input" value={b.nombre} onChange={e => pon({ nombre: e.target.value })} placeholder="Biométrico almacén" /></Campo>
        <Campo label="Código del equipo" ancho={170}><input className="pl-input" value={b.codigo} onChange={e => pon({ codigo: e.target.value })} placeholder="El que trae el equipo" /></Campo>
      </div>
      {repetido && <div className="ap-aviso" style={{ marginTop: 12 }}><p>Ese código ya lo tiene «{repetido.nombre}».</p></div>}
      {deSucursal ? <p className="dc-muted" style={{ fontSize: 12.5, margin: '12px 0 0' }}>{ap.regionalPorId.get(m.regionalId)?.nombre} · {donde}</p> : (
        <div className="ap-form" style={{ marginTop: 12 }}>
          <Campo label="Regional"><Desplegable valor={b.regionalId} onCambio={v => pon({ regionalId: v, sucursalId: '' })} opciones={ap.regionales.map(r => ({ valor: r.id, etiqueta: r.nombre }))} ariaLabel="Regional" /></Campo>
          <Campo label="Sucursal"><Desplegable valor={b.sucursalId} onCambio={v => pon({ sucursalId: v })} placeholder="Elige la sucursal" opciones={sucursales.map(s => ({ valor: s.id, etiqueta: s.nombre }))} ariaLabel="Sucursal" /></Campo>
        </div>
      )}
      <div style={{ marginTop: 14 }}>
        <Ajuste titulo="Cuántos días puede tardar en enviar" desc="Al procesar un mes, te avisa si todavía pueden llegar marcaciones."><Numero valor={b.diasRetraso} onCambio={v => pon({ diasRetraso: v })} unidad="días" aria="días para enviar" /></Ajuste>
        <Ajuste titulo="Tomar en cuenta sus marcaciones" desc="Apagado, se ven en la lista, pero no entran en el cálculo."><Interruptor on={b.cuenta} onCambio={v => pon({ cuenta: v })} label="Tomar en cuenta sus marcaciones" /></Ajuste>
      </div>
      {confirmar && (
        <ConfirmarAccionModal tono="normal" icono={Fingerprint} zIndex={1100}
          titulo={m ? `¿Guardar «${b.nombre.trim()}»?` : `¿Crear «${b.nombre.trim()}»?`}
          descripcion={!m ? `Queda activo en ${ap.sucursalPorId.get(b.sucursalId)?.nombre}, con el código ${codigo}.${b.cuenta ? '' : ' Sus marcaciones no entran en el cálculo.'}`
            : m.cuenta && !b.cuenta ? 'Sus marcaciones dejan de entrar en el cálculo: su gente puede quedar con faltas en los períodos abiertos. Los cerrados no cambian.'
              : !m.cuenta && b.cuenta ? 'Sus marcaciones vuelven a entrar en el cálculo de los períodos abiertos. Los cerrados no cambian.' : 'Los cambios valen desde ahora. Sus marcaciones se conservan.'}
          textoConfirmar={m ? 'Sí, guardar' : 'Sí, crear'} onCancelar={() => setConfirmar(false)} onConfirmar={guardar} />
      )}
    </Modal>
  )
}
