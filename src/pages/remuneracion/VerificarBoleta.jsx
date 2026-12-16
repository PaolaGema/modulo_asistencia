import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AlertTriangle, CheckCircle2, Clock, Search, XCircle } from 'lucide-react'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { aLocal, nombreMes } from '../../data/remuneracion/periodos'
import { buscarBoleta, conGuion, limpiarCodigo } from '../../data/remuneracion/verificacion'
import { usePeriodos } from './useRemuneracion'
import './remuneracion.css'

/* VERIFICAR UNA BOLETA (06/11/2026, P8): la página a la que lleva el QR, o donde se escribe el
   código corto. Fuera del menú y sin nada más: la ve un banco u otra empresa. Muestra SOLO que la
   boleta es auténtica —empresa, mes, nombre con la inicial del apellido y fecha de emisión—, nunca
   los montos (decisión P8). En el sistema real abre sin iniciar sesión; en el prototipo se simula. */

const fecha = iso => (iso ? (l => `${l.slice(8, 10)}/${l.slice(5, 7)}/${l.slice(0, 4)}`)(aLocal(iso)) : '')
const mesMin = per => nombreMes(per).replace(' de ', ' ')
const mesTxt = per => mesMin(per).replace(/^./, c => c.toUpperCase())

export default function VerificarBoleta() {
  const { codigo = '' } = useParams()
  const navigate = useNavigate()
  const [periodos] = usePeriodos()
  const { empresa } = useOnboardingData()
  const [escrito, setEscrito] = useState('')
  const c = limpiarCodigo(codigo)
  const r = c ? buscarBoleta(c, periodos, empresa || {}) : null
  useEffect(() => { document.title = 'Verificar una boleta · Souly HR' }, [])
  const ir = e => { e.preventDefault(); const x = limpiarCodigo(escrito); if (x) { navigate(`/verificar/${x}`); setEscrito('') } }

  return (
    <div className="vb">
      <div className="vb-caja">
        <div className="vb-marca">Souly HR · Verificar una boleta de pago</div>
        {r && (
          <div className={`vb-res ${r.estado}`} role="status">
            {r.estado === 'ok' && <>
              <CheckCircle2 size={40} />
              <h1>Boleta auténtica</h1>
              <dl>
                <dt>Empresa</dt><dd>{r.empresa}</dd>
                <dt>Mes</dt><dd>{mesTxt(r.periodo)}</dd>
                <dt>A nombre de</dt><dd>{r.nombre}</dd>
                <dt>Emitida el</dt><dd>{fecha(r.emitida)}</dd>
              </dl>
              <p>Los montos no se muestran. Para comprobarlos, compárelos con la boleta que tiene en la mano.</p>
            </>}
            {r.estado === 'reemplazada' && <>
              <AlertTriangle size={40} />
              <h1>Reemplazada</h1>
              <p>Esta boleta de {mesMin(r.periodo)}{r.empresa ? ` de ${r.empresa}` : ''} se corrigió el {fecha(r.cuando)} y ya no vale. Pida la nueva.</p>
            </>}
            {r.estado === 'correccion' && <>
              <Clock size={40} />
              <h1>En corrección</h1>
              <p>La empresa está corrigiendo las boletas de {mesMin(r.periodo)} desde el {fecha(r.cuando)}. Esta puede cambiar: pida la nueva cuando esté lista.</p>
            </>}
            {r.estado === 'no' && <>
              <XCircle size={40} />
              <h1>No la encontramos</h1>
              <p>El código {c.length === 6 ? conGuion(c) : `«${codigo}»`} no es de una boleta emitida con Souly HR. Revise que esté bien escrito.</p>
            </>}
          </div>
        )}
        <form className="vb-form" onSubmit={ir}>
          <label htmlFor="vb-c">{r ? 'Verificar otro código' : 'Escriba el código que está debajo del QR'}</label>
          <div>
            <input id="vb-c" className="pl-input" placeholder="Ej.: B7K-4QX" value={escrito} onChange={e => setEscrito(e.target.value)} maxLength={9} autoComplete="off" />
            <button type="submit" className="pl-btn-save" disabled={!limpiarCodigo(escrito)}><Search size={14} /> Verificar</button>
          </div>
        </form>
        <p className="vb-nota">Prototipo: en el sistema real esta página abre sin iniciar sesión.</p>
      </div>
    </div>
  )
}
