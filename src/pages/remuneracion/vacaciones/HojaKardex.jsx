import { useRef } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { ORIGEN_VAC, antiguedadTxt, dec, escalaTxt, porGestion } from '../../../data/remuneracion/vacaciones'
import { descargarXLSX } from '../../../data/remuneracion/descargas'
import { Foto, KardexTabla, Miga, RAIZ, VerEn, fk, fm, ft, imprimirNodo, numPap, rango, useVac, useVer, vDisp, vGan, vTotGan } from './comunes'
import '../remuneracion.css'
import './vacaciones.css'

/* EL KÁRDEX DESCARGADO (aviso 23): lo que el Salar llama «Kárdex de colaborador». En PDF, una hoja A4
   para imprimir, firmar y guardar en el archivo de la persona; en Excel, los mismos datos con cada
   número exacto en su celda («Ver en» solo cambia cómo se muestran en pantalla). */

/* La hoja de una persona, también para «Reportes › Kárdex por persona» (todas, una hoja por persona). */
export function HojaKardexDoc({ g, k, vacs, ajustes, ver, empresa, hoy, estadoDe, escala }) {
  const p = g.p
  const lista = vacs.filter(v => v.personaId === p.id && ['aprobada', 'confirmada', 'pendiente'].includes(v.estado)).sort((a, b) => a.desde.localeCompare(b.desde))
  const aj = ajustes.filter(a => a.personaId === p.id)
  const verTxt = ver === 'duo' ? 'duodécimas (5 decimales)' : 'días enteros'
  return (
    <div className="vc-hoja">
      <div className="h-cab">
        <div><div className="h-emp">{empresa?.razonSocial || empresa?.nombre || 'La empresa'}</div><div className="h-tenue">{empresa?.nit ? `NIT ${empresa.nit}` : ''}</div></div>
        <div style={{ textAlign: 'right' }}><div className="h-tit">KÁRDEX DE VACACIONES</div><div className="h-tenue">Emitido el {ft(hoy)} · Días en {verTxt}</div></div>
      </div>
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <Foto persona={p} size={78} cuadro />
        <table className="h-datos" style={{ flex: 1 }}><tbody>
          <tr><td>Colaborador</td><td>{p.name}</td><td>Fecha de ingreso</td><td>{ft(k.ingreso) || '—'}</td></tr>
          <tr><td>Cargo</td><td>{p.cargo}</td><td>Antigüedad</td><td>{antiguedadTxt(k.ingreso, hoy)}</td></tr>
          <tr><td>Unidad</td><td>{g.unidad}</td><td>Gestión en curso</td><td>{k.enCurso ? `${k.enCurso.n}.ª · ${k.enCurso.escala} días por año` : '—'}</td></tr>
        </tbody></table>
      </div>
      <div className="h-res"><div><small>Saldo al {ft(hoy)}</small><b>{fk(k.saldo, k, ver)}</b></div><div><small>Tomados</small><b>{fm(k.tomados, ver)}</b></div><div><small>Aprobados por tomar</small><b>{fm(k.porTomar, ver)}</b></div><div><small>Pedidos por aprobar</small><b>{fm(k.pedidos, ver)}</b></div></div>
      <h3>1 · Vacaciones ganadas por gestión</h3>
      <KardexTabla k={k} ver={ver} pdf />
      <h3>2 · Vacaciones</h3>
      <table><thead><tr><th>Desde</th><th>Hasta</th><th>Retorno</th><th className="num">Días</th><th>Origen</th><th>Estado</th><th>N° papeleta</th></tr></thead>
        <tbody>
          {lista.map(v => <tr key={v.id}><td>{ft(v.desde)}{v.forma === 'medio' ? ` (${v.parte === 'manana' ? 'mañana' : 'tarde'})` : ''}</td><td>{ft(v.hasta)}</td><td>{ft(v.retorno)}</td><td className="num">{fm(v.dias, ver)}</td><td>{ORIGEN_VAC[v.origen]}</td><td>{estadoDe(v)[0]}{v.estado === 'pendiente' ? ' (no descuenta aún)' : ''}</td><td>{numPap(v)}</td></tr>)}
          {!lista.length && <tr><td colSpan={7} style={{ color: '#6b7785' }}>Sin vacaciones registradas.</td></tr>}
        </tbody></table>
      {aj.length > 0 && (<>
        <h3>3 · Ajustes del saldo</h3>
        <table><thead><tr><th>Fecha</th><th className="num">Días</th><th>Motivo</th></tr></thead>
          <tbody>{aj.map(a => <tr key={a.id}><td>{ft(a.desde)}</td><td className="num">{a.dias > 0 ? '+' : ''}{fm(Number(a.dias), ver)}</td><td>{a.nota || '—'}</td></tr>)}</tbody></table>
      </>)}
      <div className="h-notas">La gestión va de aniversario a aniversario: {escalaTxt(escala)}. La gestión en curso se gana día a día sobre un año de 360 días.
        {ver === 'ent' ? ' Los días se muestran enteros: la fracción de la gestión en curso no se muestra y sigue sumando.' : ''} No se listan las vacaciones rechazadas, canceladas ni anuladas; quedan en el historial de Souly.</div>
      <div className="h-firmas"><div>{p.name}<small>Colaborador</small></div><div>Recursos Humanos<small>Firma y sello</small></div></div>
      <div className="h-pie"><span>Souly HR · Kárdex de vacaciones · {p.name}</span><span>Emitido el {ft(hoy)}</span></div>
    </div>
  )
}

/* Las filas del Excel del kárdex de una persona (una hoja). Los números van exactos. */
export function filasExcelKardex({ g, k, vacs, ajustes, empresa, hoy, estadoDe }) {
  const p = g.p, G = porGestion(k)
  const lista = vacs.filter(v => v.personaId === p.id && ['aprobada', 'confirmada', 'pendiente'].includes(v.estado)).sort((a, b) => a.desde.localeCompare(b.desde))
  const arriba = [['Kárdex de vacaciones'], [empresa?.razonSocial || empresa?.nombre || '', '', '', 'Emitido', ft(hoy)], [],
    ['Colaborador', p.name, '', 'Ingreso', ft(k.ingreso)], ['Cargo', p.cargo, '', 'Unidad', g.unidad], ['Antigüedad', antiguedadTxt(k.ingreso, hoy), '', 'Días en', 'duodécimas (5 decimales)'], []]
  const titulos = ['Gestión', 'N.° gestión', 'Días por año', 'Días ganados', 'Días utilizados', 'Días disponibles', 'Usados antes de Souly']
  const filas = [
    ...G.filas.map(f => [rango(f), `${f.n}.ª${f.cumplida ? '' : ' (en curso)'}`, f.e, f.gan, f.uso, f.disp, f.antes || '']),
    ...(G.sobra ? [['Saldo inicial sin gestión', '', '', '', '', G.sobra, '']] : []),
    ...(G.ajustes ? [['Ajustes del saldo', '', '', '', '', G.ajustes, '']] : []),
    ['Total', '', '', G.total, G.uso, k.saldo, ''], [],
    ['Ganados', 'Completas', 'En curso', 'Total'], ['', G.completas, G.duo, G.total], [],
    ['Desde', 'Hasta', 'Retorno', 'Días', 'Origen', 'Estado', 'N° papeleta'],
    ...lista.map(v => [ft(v.desde), ft(v.hasta), ft(v.retorno), v.dias, ORIGEN_VAC[v.origen], estadoDe(v)[0], numPap(v)]),
    ...(ajustes.some(a => a.personaId === p.id) ? [[], ['Ajuste (fecha)', 'Días', 'Motivo'], ...ajustes.filter(a => a.personaId === p.id).map(a => [ft(a.desde), Number(a.dias), a.nota || ''])] : []),
  ]
  return { arriba, titulos, filas, numericas: new Set([1, 2, 3, 4, 5, 6]) }
}

export default function HojaKardex() {
  const { personaId } = useParams()
  const [sp] = useSearchParams()
  const xls = sp.get('formato') === 'excel'
  const V = useVac()
  const { gente, kdx, vacs, ajustes, cfg, hoy, empresa } = V
  const [ver, setVer] = useVer(cfg)
  const ref = useRef(null)
  const i = gente.findIndex(g => String(g.p.id) === personaId)
  if (i < 0) return gente.length ? <Navigate to={`${RAIZ}/saldos`} replace /> : null
  const g = gente[i], p = g.p, k = kdx.get(p.id)
  const archivo = `Kárdex de vacaciones - ${p.name}.${xls ? 'xlsx' : 'pdf'}`
  const ant = gente[(i - 1 + gente.length) % gente.length], sig = gente[(i + 1) % gente.length]
  const datos = { g, k, vacs, ajustes, empresa, hoy, estadoDe: V.estadoDe, escala: cfg.escala }
  const ex = filasExcelKardex(datos)
  const bajarExcel = () => descargarXLSX(archivo, ex.titulos, ex.filas, { hoja: 'Kárdex', numericas: ex.numericas, arriba: ex.arriba })
  // La vista previa del Excel: lo mismo que el archivo, con el formato de «Ver en».
  const G = porGestion(k)
  const L = 'ABCDEFG'.split('')
  const celda = (t, cl = '') => ({ t, cl })
  const prev = [
    ...ex.arriba.map((f, r) => f.map((x, c) => celda(x, r === 0 ? 't' : (c === 0 || c === 3) && r > 2 ? 'b' : ''))),
    ex.titulos.map(t => celda(t, 'h')),
    ...G.filas.map(f => [celda(rango(f)), celda(`${f.n}.ª${f.cumplida ? '' : ' (en curso)'}`), celda(f.e, 'n'), celda(vGan(f, ver), 'n'), celda(fm(f.uso, ver), 'n'), celda(vDisp(f, ver), 'n'), celda(f.antes ? fm(f.antes, ver) : '', 'n')]),
    ...(G.sobra ? [[celda('Saldo inicial sin gestión'), celda(''), celda(''), celda(''), celda(''), celda(`+${fm(G.sobra, ver)}`, 'n')]] : []),
    ...(G.ajustes ? [[celda('Ajustes del saldo'), celda(''), celda(''), celda(''), celda(''), celda(`${G.ajustes > 0 ? '+' : ''}${fm(G.ajustes, ver)}`, 'n')]] : []),
    [celda('Total', 'b'), celda(''), celda(''), celda(vTotGan(G, ver), 'n b'), celda(fm(G.uso, ver), 'n b'), celda(fk(k.saldo, k, ver), 'n b')],
  ]
  return (
    <div className="content-scroll vc">
      <Miga items={[['Saldos', `${RAIZ}/saldos`], [p.name, `${RAIZ}/saldos/${p.id}`], [`Kárdex descargado (${xls ? 'Excel' : 'PDF'})`]]} />
      <div className="vc-cabeza">
        <div><h1 className="pl-title">Así queda el kárdex descargado</h1><p className="pl-subtitle">Archivo: <b>{archivo}</b>. {xls ? 'Una planilla con los mismos datos, lista para filtrar y sumar.' : 'Una hoja A4 para imprimir, firmar y guardar en el archivo de la persona.'}</p></div>
        <div className="vc-acciones">
          <div className="bc-seg corto"><Link to={`${RAIZ}/saldos/${p.id}/kardex`} className={xls ? '' : 'on'} style={{ display: 'grid', placeItems: 'center', height: 30, padding: '0 14px', borderRadius: 8, textDecoration: 'none', color: 'inherit', fontSize: 12.5 }}>PDF</Link><Link to={`${RAIZ}/saldos/${p.id}/kardex?formato=excel`} className={xls ? 'on' : ''} style={{ display: 'grid', placeItems: 'center', height: 30, padding: '0 14px', borderRadius: 8, textDecoration: 'none', color: 'inherit', fontSize: 12.5, ...(xls ? { background: 'var(--surface-card)', fontWeight: 600 } : {}) }}>Excel</Link></div>
          <VerEn ver={ver} setVer={setVer} />
          {xls ? <button type="button" className="pl-btn-save" onClick={bajarExcel}>Descargar Excel</button> : <button type="button" className="pl-btn-save" onClick={() => imprimirNodo(ref.current, archivo)}>Imprimir o guardar como PDF</button>}
        </div>
      </div>
      <div className="vc-pasar"><Link to={`${RAIZ}/saldos/${p.id}`}>‹ Volver a su kárdex</Link><span>·</span><Link to={`${RAIZ}/saldos/${ant.p.id}/kardex${xls ? '?formato=excel' : ''}`}>Persona anterior</Link><Link to={`${RAIZ}/saldos/${sig.p.id}/kardex${xls ? '?formato=excel' : ''}`}>Persona siguiente</Link></div>
      {xls ? (
        <div className="vc-xls">
          <div className="vc-xls-bar">{archivo}</div>
          <div className="vc-xls-scroll"><table><thead><tr><th />{L.map(l => <th key={l}>{l}</th>)}</tr></thead>
            <tbody>{prev.map((f, r) => <tr key={r}><th>{r + 1}</th>{L.map((l, c) => <td key={l} className={f[c]?.cl || ''}>{f[c]?.t ?? ''}</td>)}</tr>)}</tbody></table></div>
          <div className="vc-xls-tabs"><span className="on">Kárdex</span></div>
        </div>
      ) : (
        <div className="vc-hoja-wrap"><div ref={ref}><HojaKardexDoc {...datos} ver={ver} /></div></div>
      )}
      {xls && <p className="ag-nota">En el archivo, cada celda guarda el número exacto ({dec(k.saldo, 5)} de saldo); «Ver en» solo cambia cómo se muestra aquí. Debajo del kárdex, el archivo trae sus vacaciones y ajustes.</p>}
      {V.aviso}
    </div>
  )
}
