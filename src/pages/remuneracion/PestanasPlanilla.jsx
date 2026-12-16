import { useNavigate } from 'react-router-dom'

/* LAS PESTAÑAS DE «PLANILLAS»: sueldos, aguinaldo, prima (10/11/2026) y retroactivo (13/11/2026).
   Se pasa de una a otra sin perder el marco. */
export function PestanasPlanilla({ en }) {
  const navigate = useNavigate()
  const t = [['Sueldos', '/remuneracion/planilla'], ['Aguinaldo', '/remuneracion/aguinaldo'], ['Prima', '/remuneracion/prima'], ['Retroactivo', '/remuneracion/retroactivo']]
  return (
    <nav className="rm-tabs" aria-label="Tipo de planilla">
      {t.map(([l, to]) => (l === en ? <span key={l} className="rm-tab on">{l}</span> : <button key={l} type="button" className="rm-tab" onClick={() => navigate(to)}>{l}</button>))}
    </nav>
  )
}
