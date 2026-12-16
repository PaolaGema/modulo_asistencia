import { Link } from 'react-router-dom'
import DescuentosEmpresaParametros from './DescuentosEmpresaParametros'
import { useAviso } from './parametrosComunes'
import './remuneracion.css'

/* DESCUENTOS › CONFIGURACIÓN (04/11/2026, pedido de Israel: «eso lo podemos colocar en la sección
   de descuentos, ya que va relacionado»).

   Lo que la empresa decide de sus propios descuentos: el tope del mes con el orden de las
   categorías, y el interés, la aprobación y la recuperación de préstamos y anticipos. Antes vivía
   en Parámetros › Descuentos, debajo de los de ley. Parámetros queda para lo que fija la ley
   (la Gestora y el Aporte Nacional Solidario); lo de la empresa vive en su menú, como la
   configuración del RC-IVA y la de la boleta. Los datos y su forma de guardarse no cambian. */
export default function DescuentosConfiguracion() {
  const [aviso, mostrarAviso] = useAviso()
  return (
    <div className="content-scroll">
      <div className="pl-header">
        <div>
          <h1 className="pl-title">Configuración de los descuentos</h1>
          <p className="pl-subtitle">Lo que su empresa decide de sus propios descuentos, préstamos y anticipos. Los de ley (Gestora y Aporte Nacional Solidario) están en <Link to="/remuneracion/parametros/descuentos">Parámetros › Descuentos de ley</Link>.</p>
        </div>
      </div>
      <div className="pg-grupos">
        <DescuentosEmpresaParametros mostrarAviso={mostrarAviso} />
      </div>
      {aviso}
    </div>
  )
}
