import { Menu, X } from 'lucide-react'
import { CuentaBloque } from './Sidebar'
import MandosPrototipo from './MandosPrototipo'
import { useOnboardingData } from '../../context/OnboardingDataContext'
import { useLocation } from 'react-router-dom'
import Desplegable from './Desplegable'
import { PARTES, useParteRevision } from '../asistenciaPro/partes'

/* LA PROPUESTA CON ENCABEZADO — la otra mitad de la comparación.
   No es una barra nueva con controles nuevos: son EXACTAMENTE los mismos tres bloques que hoy
   viven en el riel —la sucursal desde la que miras, los avisos y el tema, y tu cuenta— sacados de
   la columna izquierda y puestos arriba. Se reutilizan los mismos componentes a propósito: si
   fueran copias, cualquier arreglo en uno dejaría al otro atrás y la comparación dejaría de ser
   entre dos sitios para el mismo control y pasaría a ser entre dos controles distintos.

   A la izquierda va el nombre de la empresa. Una barra superior con todo pegado a la derecha se
   ve coja, y además es donde uno espera leer de quién es el sistema que está mirando. */
export default function EncabezadoPropuesta({ menuAbierto, onMenu }) {
  const { empresa } = useOnboardingData()
  const enAsistenciaPro = useLocation().pathname.startsWith('/asistencia-pro')
  const [parte, setParte] = useParteRevision()

  return (
    <header
      className="app-encabezado"
      style={{
        height: 56,
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        padding: '0 20px 0 22px',
        /* EL COLOR DEL ARMAZÓN, NO EL DE UNA TARJETA. Leía `--surface-card` porque en su día la
           barra, la columna de módulos y las tarjetas eran el mismo azul, y con un solo token
           parecía que daba igual cuál. No daba igual: al subir el color de las tarjetas, la barra
           se fue con ellas y dejó de coincidir con el submenú que tiene justo debajo, que es de
           lo único de lo que esta barra tiene que ser inseparable. */
        background: 'var(--bg-nav)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
      {/* Solo se ve por debajo de 760 px, cuando los menús de la izquierda se guardan. */}
      <button
        type="button"
        className="app-menu-btn"
        onClick={onMenu}
        aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={!!menuAbierto}
      >
        {menuAbierto ? <X size={20} /> : <Menu size={20} />}
      </button>
      <span style={{
        fontSize: 14, fontWeight: 700, letterSpacing: '-.01em',
        color: 'var(--text-heading)', minWidth: 0,
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {empresa?.nombre || 'Sin nombre'}
      </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
        {/* ANDAMIO, Y SE BORRA CON UNA LÍNEA. El interruptor del prototipo de la ficha de alta.
            Sólo se dibuja en esa pantalla —el componente lo decide mirando la ruta— y va acá, en
            el grupo de la derecha junto a la cuenta.

            NO SUELTO EN EL MEDIO, que es donde estuvo: con `space-between` y tres hijos quedaba
            flotando en mitad de la barra, sin nada que lo sujetara, y encima su tarjeta se abría
            en el centro de la pantalla. Acá cuelga del borde derecho como el resto de los mandos
            de la aplicación, que es donde se buscan los controles.

            El día que el equipo elija una de las propuestas, se quitan esta línea y su import, se
            borra `MandosPrototipo.jsx` y no queda rastro. */}
        <MandosPrototipo />
        {/* REVISAR ASISTENCIA PRO POR PARTES: el menú del módulo muestra solo las pantallas de la
            parte elegida (ver asistenciaPro/partes.js). Solo dentro de Asistencia Pro. */}
        {enAsistenciaPro && (
          <div style={{ width: 260 }}>
            <Desplegable valor={parte} onCambio={setParte} ariaLabel="Parte del módulo" opciones={PARTES.map(p => ({ valor: p.valor, etiqueta: p.etiqueta }))} />
          </div>
        )}
        <CuentaBloque expanded barra />
      </div>
    </header>
  )
}
