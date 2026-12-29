import { useMemo, useState } from 'react'
import { ChevronRight, Handshake } from 'lucide-react'
import SelectorFecha from '../../components/layout/SelectorFecha'
import { useAsistenciaPro } from '../../context/AsistenciaProContext'
import { fmtHHMM, sumarDias } from '../../data/asistenciaPro/motor'
import { fmtFecha, hoyPro, coincide } from '../../data/asistenciaPro/util'
import { horasDeClientes, totalDeClientes, nombreCliente, fmtPct } from '../../data/asistenciaPro/clientes'
import BotonExportar from './BotonExportar'
import { Buscador, Filtro, PersonaCelda, TablaPaginada, Vacio } from './comunes'

/* REPORTES › POR CLIENTE. Todas: cuánto asume cada cliente. Con uno elegido (o al tocar su fila), el detalle
   por colaborador y día, que es lo que se le muestra al cobrarle. */
export default function ReporteClientes({ rango: r }) {
  const ap = useAsistenciaPro()
  const [busca, setBusca] = useState('')
  const [cliente, setCliente] = useState('')
  const lista = ap.parametros.clientes.lista
  const lineas = useMemo(() => {
    if (!r.desde || !r.hasta || r.hasta < r.desde) return []
    const con = new Set(ap.solicitudes.filter(s => s.asume).map(s => s.colabId))
    const pseudo = { id: `rep:${r.desde}:${r.hasta}`, inicio: r.desde, fin: r.hasta }
    const res = ap.personas.filter(p => con.has(p.id)).map(p => ap.resultadoDe(pseudo, p.id)).filter(Boolean)
    return horasDeClientes(res, ap.solicitudes, r.desde, r.hasta).map(f => ({ ...f, nombre: nombreCliente(f.parte, lista) })).sort((a, b) => a.fecha.localeCompare(b.fecha))
  }, [ap, r.desde, r.hasta, lista])
  const nombres = [...new Map([...lista.map(c => [c.id, c.nombre]), ...lineas.map(f => [f.parte.clienteId, f.nombre])])]
  const visibles = lineas.filter(f => (!cliente || f.parte.clienteId === cliente) && coincide(`${f.p.name} ${f.p.codigo}`, busca))
  /* La columna de los otros clientes, solo si hay horas repartidas entre varios. */
  const varios = visibles.some(f => f.otros > 0)
  const grupos = nombres.map(([id, nombre]) => ({ id, nombre, fs: visibles.filter(f => f.parte.clienteId === id) })).filter(g => g.fs.length).map(g => ({ ...g, t: totalDeClientes(g.fs) })).sort((a, b) => b.t.cliente - a.t.cliente)
  const total = totalDeClientes(visibles)
  const filas = cliente ? visibles : grupos
  const reporte = () => ({
    archivo: `asistencia-pro-horas-por-cliente-${r.desde}-a-${r.hasta}`, titulo: 'Horas extra por cliente',
    detalle: [`${fmtFecha(r.desde)} a ${fmtFecha(r.hasta)}`, cliente && nombres.find(([id]) => id === cliente)?.[1], busca && `«${busca}»`].filter(Boolean).join(' · '),
    cols: ['Cliente', 'Código', 'Colaborador', 'Fecha', 'Horas extra', 'Parte del cliente', 'Asume el cliente', 'Asumen otros clientes', 'Asume la empresa', 'Para qué fueron'],
    filas: visibles.map(f => [f.nombre, f.p.codigo, f.p.name, fmtFecha(f.fecha), fmtHHMM(f.minutos), fmtPct(f.parte.pct), fmtHHMM(f.cliente), fmtHHMM(f.otros), fmtHHMM(f.empresa), f.obs || '']),
    // Las horas compartidas entre varios clientes se cuentan una sola vez en el total.
    total: ['Total', '', '', '', fmtHHMM(total.minutos), '', fmtHHMM(total.cliente), '', fmtHHMM(total.empresa), ''],
  })
  const cero = n => <td className={`num${n ? '' : ' ap-cero'}`}>{fmtHHMM(n)}</td>
  const cifras = f => <><td className="num">{fmtHHMM(f.minutos)}</td><td className="num"><strong>{fmtHHMM(f.cliente)}</strong></td>{varios && (f === total && !cliente ? <td /> : cero(f.otros))}{cero(f.empresa)}</>
  return (
    <section className="at-q-card ap-lista ap-rep-cli">
      <div className="ap-barra">
        <Buscador valor={busca} onCambio={setBusca} />
        <Filtro valor={cliente} onCambio={setCliente} ph="Cliente" ancho={175} opciones={[{ valor: '', etiqueta: 'Todos los clientes' }, ...nombres.map(([valor, etiqueta]) => ({ valor, etiqueta }))]} />
        <Filtro valor={r.atajo} onCambio={r.elegir} ph="Fechas" ancho={190} opciones={r.opciones} />
        <div className="dc-filtro" style={{ width: 132 }}><SelectorFecha valor={r.desde} max={r.hasta} onCambio={r.setDesde} ariaLabel="Desde" obligatorio /></div>
        <div className="dc-filtro" style={{ width: 132 }}><SelectorFecha valor={r.hasta} min={r.desde} max={sumarDias(hoyPro(), -1)} onCambio={r.setHasta} ariaLabel="Hasta" obligatorio /></div>
        <div className="ap-barra-der"><BotonExportar disabled={!visibles.length} reporte={reporte} /></div>
      </div>
      <p className="ap-resultado">Horas extra que se pagan y asume un cliente, del {fmtFecha(r.desde)} al {fmtFecha(r.hasta)}. Las que asume solo la empresa no salen aquí.{varios && !cliente && ' Las que comparten varios clientes se cuentan una sola vez en el total.'}</p>
      <TablaPaginada lista={filas} clave={[busca, cliente, r.desde, r.hasta].join('|')} nombre={cliente ? 'registros' : 'clientes'} nombreUno={cliente ? 'registro' : 'cliente'}
        vacio={<Vacio Icono={Handshake} titulo="Ningún cliente asume horas en esas fechas" texto="Prueba con otro período. Quién asume se elige al registrar las horas extra." />}>
        {pagina => <table className="as-table ap-tabla">
          <thead><tr>{cliente ? <><th>Colaborador</th><th>Fecha</th><th className="num">Parte del cliente</th></> : <><th>Cliente</th><th className="num">Colaboradores</th></>}<th className="num">Horas extra</th><th className="num">Asume el cliente</th>{varios && <th className="num">Otros clientes</th>}<th className="num">Asume la empresa</th>{!cliente && <th />}</tr></thead>
          <tbody>
            <tr className="ap-total"><td>Total</td><td />{cliente && <td />}{cifras(total)}{!cliente && <td />}</tr>
            {cliente ? pagina.map(f => (
              <tr key={f.id}><td><PersonaCelda persona={f.p} sub={`${f.p.codigo} · ${f.p.regionalNombre}`} size={28} /></td><td>{fmtFecha(f.fecha)}</td><td className="num">{fmtPct(f.parte.pct)}</td>{cifras(f)}</tr>
            )) : pagina.map(g => (
              <tr key={g.id} className="ap-clic" onClick={() => setCliente(g.id)}><td><strong>{g.nombre}</strong></td><td className="num">{new Set(g.fs.map(f => f.p.id)).size}</td>{cifras(g.t)}<td style={{ width: 36 }}><ChevronRight size={16} className="dc-muted" /></td></tr>
            ))}
          </tbody>
        </table>}
      </TablaPaginada>
    </section>
  )
}
