/* Mientras se calculan los meses (useHechos.js): cuántos son y cuánto falta. */
const CargandoMeses = ({ hechas, de }) => (
  <div className="ind-carga" role="status">
    <b>{de > 1 ? `Calculando ${de} meses…` : 'Calculando el mes…'}</b>
    <span><i style={{ width: `${hechas / de * 100}%` }} /></span>
  </div>
)

export default CargandoMeses
