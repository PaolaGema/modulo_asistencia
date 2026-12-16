import { useEffect, useMemo, useState } from 'react'
import { Check, Pencil, Plus, Trash2 } from 'lucide-react'
import { useLocalStorage } from '../../hooks/useLocalStorage'
import { useUnsavedChanges } from '../../context/UnsavedChangesContext'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import {
  SUCURSALES_MINISTERIO_INICIAL, LLAVE_SUCURSALES_MINISTERIO, SUCURSALES_GESTORA_INICIAL, LLAVE_SUCURSALES_GESTORA,
  CAJAS_SALUD_INICIAL, LLAVE_CAJAS_SALUD,
  etiquetaSucursal, faltaEnSucursales, sucursalDeFicha,
} from '../../data/remuneracion/entidades'
import CabeceraParametros from './CabeceraParametros'
import { VentanaConfirmar } from './confirmar'
import { useAviso } from './parametrosComunes'

/* PARÁMETROS › ENTIDADES.

   Tres tablas iguales (nombre, código, estado), cada una con el campo de la ficha al que
   alimenta: las sucursales ante el Ministerio, las cajas de salud y las sucursales de la
   Gestora.

   SE EDITA COMO LA ESCALA DEL BONO: un botón abre la tabla en campos, y se guarda o se descarta
   entera. Mientras se edita, salir pregunta antes. */
const TABLAS = [
  {
    id: 'ministerio', titulo: 'Ministerio de Trabajo · sucursales', llave: LLAVE_SUCURSALES_MINISTERIO,
    inicial: SUCURSALES_MINISTERIO_INICIAL, campo: '3.55', ejemplo: '001',
    desc: 'Las sucursales con las que la empresa está registrada en la OVT, con su código. Es la lista de la que se elige la «Sucursal OVT» en la ficha de cada colaborador, y ese código es el que va en la columna «Sucursal» de la planilla del Ministerio.',
    nota: 'El código lo pone la empresa: es el mismo con el que registró la sucursal en la OVT.',
  },
  {
    id: 'cajas', titulo: 'Caja de Salud · cajas', llave: LLAVE_CAJAS_SALUD,
    inicial: CAJAS_SALUD_INICIAL, campo: '3.50', ejemplo: '1', cosa: 'caja', cosas: 'cajas',
    desc: 'Las cajas de salud, con el código del instructivo del Ministerio. Se activan las que usa la empresa: son las que se ofrecen en la «Caja de salud» de la ficha, y ese código es el que va en la columna «Caja de salud» de la planilla del Ministerio.',
    nota: 'Los códigos son los oficiales del Ministerio: no se cambian; solo se activan o inactivan.',
  },
  {
    id: 'gestora', titulo: 'Gestora · sucursales', llave: LLAVE_SUCURSALES_GESTORA,
    inicial: SUCURSALES_GESTORA_INICIAL, campo: '3.46', ejemplo: '01',
    desc: 'Las oficinas de la Gestora a las que la empresa reporta los aportes de su gente. Es la lista de la que se elige la «Sucursal Gestora» en la ficha de cada colaborador que aporta.',
    nota: 'Los códigos de arranque son de ejemplo: corríjalos con los que usa la Gestora.',
  },
]

export default function Entidades() {
  return (
    <div className="content-scroll">
      <CabeceraParametros>
        Los datos de la empresa ante cada entidad, que la planilla y las declaraciones piden codificados.
      </CabeceraParametros>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 900 }}>
        {TABLAS.map(t => <TablaSucursales key={t.id} {...t} />)}
      </div>
    </div>
  )
}

/* UNA TABLA DE SUCURSALES, la misma para las dos entidades. */
function TablaSucursales({ titulo, desc, nota, llave, inicial, campo, ejemplo, cosa = 'sucursal', cosas = 'sucursales' }) {
  const [sucursales, setSucursales] = useLocalStorage(llave, inicial)
  const [edicion, setEdicion] = useState(null)
  const { colaboradores, setColaboradores } = useOnboardingData()
  const { setDirty } = useUnsavedChanges()
  const [confirmar, setConfirmar] = useState(null)
  const [avisoNodo, mostrarAviso] = useAviso()

  useEffect(() => {
    setDirty(!!edicion)
    return () => setDirty(false)
  }, [edicion, setDirty])

  /* Cuántas personas tienen cada sucursal en su ficha: decide si se puede quitar o solo inactivar. */
  const enUso = useMemo(() => {
    const m = {}
    for (const c of colaboradores) {
      const s = sucursalDeFicha(c.ficha?.[campo], sucursales)
      if (s) m[s.id] = (m[s.id] || 0) + 1
    }
    return m
  }, [colaboradores, sucursales, campo])

  const falta = edicion ? faltaEnSucursales(edicion) : null
  const editar = (i, campo, valor) => setEdicion(ed => ed.map((s, j) => (j === i ? { ...s, [campo]: valor } : s)))
  const anadir = () => setEdicion(ed => [...ed, { id: `ovt-${Date.now()}`, nombre: '', codigo: '', estado: 'activa', nueva: true }])
  const quitar = i => setEdicion(ed => ed.filter((_, j) => j !== i))
  /* LO QUE CAMBIA PARA QUIEN YA LA TIENE EN SU FICHA: el código o el nombre van a la planilla del
     Ministerio (y a la ficha); inactivarla deja de ofrecerla. Eso pide confirmar (error de dedo). */
  function cambiosEnUso(nuevas) {
    const out = []
    for (const a of sucursales) {
      const n = nuevas.find(x => x.id === a.id)
      if (!n || !enUso[a.id]) continue
      const partes = []
      if (String(n.codigo) !== String(a.codigo)) partes.push(`código ${a.codigo} → ${n.codigo}`)
      if (n.nombre !== a.nombre) partes.push(`nombre «${a.nombre}» → «${n.nombre}»`)
      if (n.estado !== a.estado) partes.push(n.estado === 'activa' ? 'vuelve a estar activa' : 'queda inactiva')
      if (partes.length) out.push({ nombre: a.nombre, texto: partes.join(', '), personas: enUso[a.id] })
    }
    return out
  }
  function guardar() {
    if (falta) return
    const nuevas = edicion.map(({ id, nombre, codigo, estado }) => ({ id, nombre: nombre.trim(), codigo: String(codigo).trim(), estado }))
    const enUsoCambian = cambiosEnUso(nuevas)
    if (enUsoCambian.length && !confirmar) { setConfirmar({ nuevas, cambios: enUsoCambian }); return }
    aplicar(nuevas, enUsoCambian)
  }
  function aplicar(nuevas, enUsoCambian) {
    const antes = sucursales
    const fichasAntes = colaboradores.map(c => ({ id: c.id, v: c.ficha?.[campo] }))
    setConfirmar(null)
    setSucursales(nuevas)
    /* LA FICHA GUARDA LA ETIQUETA ENTERA («002 · Santa Cruz»), así que un cambio de nombre o de
       código se lleva a las fichas que tenían elegida esa sucursal. Sin esto, la ficha se quedaba
       con la etiqueta vieja y su desplegable aparecía vacío. */
    /* Y un valor viejo, de solo nombre, se completa con su código la primera vez que se guarda. */
    setColaboradores(prev => prev.map(c => {
      const antes = sucursalDeFicha(c.ficha?.[campo], sucursales)
      const ahora = antes && nuevas.find(n => n.id === antes.id)
      return ahora && c.ficha[campo] !== etiquetaSucursal(ahora) ? { ...c, ficha: { ...c.ficha, [campo]: etiquetaSucursal(ahora) } } : c
    }))
    setDirty(false)
    setEdicion(null)
    if (enUsoCambian.length) {
      mostrarAviso(`Guardado: ${enUsoCambian.length === 1 ? `cambió ${enUsoCambian[0].nombre}` : `cambiaron ${enUsoCambian.length} ${cosas}`}`, () => {
        setSucursales(antes)
        const m = new Map(fichasAntes.map(x => [x.id, x.v]))
        setColaboradores(prev => prev.map(c => (m.has(c.id) && c.ficha?.[campo] !== m.get(c.id) ? { ...c, ficha: { ...c.ficha, [campo]: m.get(c.id) } } : c)))
      })
    }
  }

  const filas = edicion || sucursales

  return (
        <section className="cfg-card">
          <h2 className="cfg-tit">{titulo}</h2>
          <p className="cfg-desc">{desc}</p>
          <div style={{ overflowX: 'auto' }}>
            <table className="as-table rm-tabla">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th style={{ width: 130 }}>Código</th>
                  <th style={{ width: 150 }}>Estado</th>
                  {!edicion && <th style={{ width: 130 }}>En fichas</th>}
                  {edicion && <th style={{ width: 50 }} />}
                </tr>
              </thead>
              <tbody>
                {filas.map((s, i) => {
                  const usada = enUso[s.id] || 0
                  return (
                    <tr key={s.id}>
                      <td>
                        {edicion
                          ? <input value={s.nombre} onChange={e => editar(i, 'nombre', e.target.value)} placeholder="Nombre de la sucursal" style={{ maxWidth: 'none', width: '100%' }} />
                          : <span className="pll-fuerte">{s.nombre}</span>}
                      </td>
                      <td>
                        {edicion
                          ? <input value={s.codigo} onChange={e => editar(i, 'codigo', e.target.value)} placeholder={ejemplo} />
                          : <span style={{ fontVariantNumeric: 'tabular-nums' }}>{s.codigo}</span>}
                      </td>
                      <td>
                        {edicion ? (
                          <select value={s.estado} onChange={e => editar(i, 'estado', e.target.value)} className="hj-sel">
                            <option value="activa">Activa</option>
                            <option value="inactiva">Inactiva</option>
                          </select>
                        ) : (
                          <span className={`rm-chip ${s.estado === 'activa' ? 'aprobada' : 'revision'}`}>{s.estado === 'activa' ? 'Activa' : 'Inactiva'}</span>
                        )}
                      </td>
                      {!edicion && (
                        <td className="pll-tenue">{usada ? `${usada} ${usada === 1 ? 'persona' : 'personas'}` : '—'}</td>
                      )}
                      {edicion && (
                        <td style={{ textAlign: 'right' }}>
                          {/* Si alguien la tiene en su ficha no se quita: se inactiva. */}
                          {usada && !s.nueva
                            ? <span className="pll-tenue" title={`La tienen ${usada} ${usada === 1 ? 'persona' : 'personas'} en su ficha: se inactiva en vez de quitarla`}>—</span>
                            : <button className="cfg-ico cfg-ico-borrar" title="Quitar esta sucursal" onClick={() => quitar(i)}><Trash2 size={14} /></button>}
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div className="pg-pie">
            {edicion ? (
              <>
                <button className="pl-btn-save" disabled={!!falta} onClick={guardar}><Check size={14} /> Guardar</button>
                <button className="pl-btn-cancel" onClick={anadir}><Plus size={14} /> Añadir {cosa}</button>
                <button className="pl-btn-cancel" onClick={() => setEdicion(null)}>Descartar</button>
                <span className={`cfg-editar-nota${falta ? ' error' : ''}`}>
                  {falta || <>Una sucursal que alguien tiene en su ficha no se quita: se inactiva, y deja de ofrecerse para elegir.</>}
                </span>
              </>
            ) : (
              <>
                <button className="pl-btn-cancel" onClick={() => setEdicion(sucursales.map(s => ({ ...s })))}><Pencil size={14} /> Editar {cosas}</button>
                <span className="cfg-editar-nota">
                  {sucursales.filter(s => s.estado === 'activa').length} activas. {nota}
                </span>
              </>
            )}
          </div>
          {confirmar && (
            <VentanaConfirmar titulo={`Guardar los cambios de ${titulo.split(' · ')[0]}`} no="Seguir editando" si="Guardar" peligro={false}
              onNo={() => setConfirmar(null)} onSi={() => aplicar(confirmar.nuevas, confirmar.cambios)}>
              <p><b>{confirmar.cambios.length === 1 ? 'Cambia algo que ya usan personas en su ficha:' : 'Cambian cosas que ya usan personas en su ficha:'}</b></p>
              <ul>{confirmar.cambios.map(c => <li key={c.nombre}><b>{c.nombre}</b>: {c.texto} · {c.personas === 1 ? 'una persona' : `${c.personas} personas`}</li>)}</ul>
              <p>Se actualiza su ficha, y las planillas que se generen o recalculen desde ahora lo llevan. Las aprobadas no cambian.</p>
              <p className="dc-conf-nota">Se puede deshacer apenas se guarda.</p>
            </VentanaConfirmar>
          )}
          {avisoNodo}
        </section>
  )
}
