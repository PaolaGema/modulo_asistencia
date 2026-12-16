/* PROPUESTAS DE MENÚ · REMUNERACIÓN — datos y piezas compartidas por las tres maquetas.

   LOS NÚMEROS NO SON INVENTADOS: son los cinco casos de prueba del prototipo de Paola (ids 70–74)
   calculados con el motor real para octubre de 2026 — salario mínimo Bs 3.300, base 30, Gestora
   12,71 %, Solidario por tramos y RC-IVA sin Form. 110. Así las tres propuestas enseñan la misma
   planilla y lo único que cambia entre ellas es cómo se llega a ella. */

const bs = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' })

const PERSONAS = [
  { id: 70, nombre: 'Ximena Gutiérrez Choque', cargo: 'Analista de Nóminas', ini: 'XG', color: '#0891b2',
    haber: 7600, dias: 16, anios: 0, bono: 0, tg: 4053.33, gestora: 515.18, solidario: 0, rciva: 0, liquido: 3538.15,
    marca: 'Ingresó el 15/10' },
  { id: 71, nombre: 'Hernán Salazar Vargas', cargo: 'Gerente de Operaciones', ini: 'HS', color: '#475569',
    haber: 38500, dias: 30, anios: 22, bono: 4158, tg: 42658, gestora: 5421.83, solidario: 2233.77, rciva: 3263.31, liquido: 31739.09 },
  { id: 72, nombre: 'Mario Quiroga Arce', cargo: 'Asesor Contable', ini: 'MQ', color: '#78716c',
    haber: 6500, dias: 30, anios: 16, bono: 3366, tg: 9866, gestora: null, solidario: 0, rciva: 0, liquido: 9866,
    marca: 'Jubilado: no aporta' },
  { id: 73, nombre: 'Lucía Fernández Romero', cargo: 'Gerente de Marca', ini: 'LF', color: '#db2777',
    haber: 14500, dias: 30, anios: 0, bono: 0, tg: 14500, gestora: 1842.95, solidario: 17.25, rciva: 356.17, liquido: 12283.63 },
  { id: 74, nombre: 'Rubén Condori Mamani', cargo: 'Operario de Almacén', ini: 'RC', color: '#65a30d',
    haber: 3500, dias: 30, anios: 7, bono: 1089, tg: 4589, gestora: 583.26, solidario: 0, rciva: 0, liquido: 4005.74 },
]
const suma = k => Math.round(PERSONAS.reduce((a, p) => a + (p[k] || 0), 0) * 100) / 100
const TOT = {
  haber: suma('haber'), bono: suma('bono'), tg: suma('tg'), gestora: suma('gestora'),
  solidario: suma('solidario'), rciva: suma('rciva'), liquido: suma('liquido'),
}
TOT.descuentos = Math.round((TOT.gestora + TOT.solidario + TOT.rciva) * 100) / 100

/* Los meses de la lista. Octubre es el de trabajo; los anteriores ya se declararon. */
const MESES = [
  { mes: 'Octubre 2026', estado: 'borrador', personas: 5, tg: TOT.tg, liquido: TOT.liquido, fecha: 'Generada el 28/10/2026 09:12' },
  { mes: 'Septiembre 2026', estado: 'declarada', personas: 4, tg: 70821.50, liquido: 57690.12, fecha: 'Aprobada el 02/10/2026 · declarada el 08/10/2026' },
  { mes: 'Agosto 2026', estado: 'declarada', personas: 4, tg: 70821.50, liquido: 57690.12, fecha: 'Aprobada el 02/09/2026 · declarada el 07/09/2026' },
  { mes: 'Julio 2026', estado: 'declarada', personas: 4, tg: 69402.00, liquido: 56611.40, fecha: 'Aprobada el 01/08/2026 · declarada el 06/08/2026' },
]
const ESTADO = { borrador: 'Borrador', revision: 'En revisión', aprobada: 'Aprobada', declarada: 'Declarada' }
const chip = e => `<span class="chip ${e}">${ESTADO[e]}</span>`

/* ── LAS PIEZAS ─────────────────────────────────────────────────────────────── */

const persona = p => `
  <div class="persona">
    <span class="ini" style="background:${p.color}">${p.ini}</span>
    <div><div class="fuerte">${p.nombre}</div><small>${p.cargo}</small></div>
  </div>`

function tablaPlanilla() {
  const filas = PERSONAS.map(p => `
    <tr>
      <td>${persona(p)}</td>
      <td class="num">${bs(p.haber)}</td>
      <td class="num">${p.dias}</td>
      <td class="num tenue">${p.anios} a</td>
      <td class="num">${p.bono ? bs(p.bono) : '<span class="tenue">—</span>'}</td>
      <td class="num fuerte">${bs(p.tg)}</td>
      <td class="num">${p.gestora === null ? '<span class="tenue" title="Jubilado">—</span>' : bs(p.gestora)}</td>
      <td class="num">${p.solidario ? bs(p.solidario) : '<span class="tenue">—</span>'}</td>
      <td class="num">${p.rciva ? bs(p.rciva) : '<span class="tenue">—</span>'}</td>
      <td class="num liquido">${bs(p.liquido)}</td>
    </tr>`).join('')
  return `
    <div class="tabla-envoltura"><table class="tabla">
      <thead><tr>
        <th>Colaborador</th><th class="num">Haber básico</th><th class="num">Días</th><th class="num">Antig.</th>
        <th class="num">Bono antig.</th><th class="num">Total ganado</th><th class="num">Gestora</th>
        <th class="num">A. Solidario</th><th class="num">RC-IVA</th><th class="num">Líquido pagable</th>
      </tr></thead>
      <tbody>${filas}</tbody>
      <tfoot><tr>
        <td>Total · ${PERSONAS.length} personas</td><td class="num">${bs(TOT.haber)}</td><td></td><td></td>
        <td class="num">${bs(TOT.bono)}</td><td class="num">${bs(TOT.tg)}</td><td class="num">${bs(TOT.gestora)}</td>
        <td class="num">${bs(TOT.solidario)}</td><td class="num">${bs(TOT.rciva)}</td><td class="num liquido">${bs(TOT.liquido)}</td>
      </tr></tfoot>
    </table></div>`
}

/* QUIÉN ENTRA A LA PLANILLA DEL MES y por qué. Es lo primero que hay que poder mirar: un
   ingreso o un retiro del mes cambia los días, y un error acá se arrastra a todo lo demás. */
function tablaPersonasMes() {
  const filas = PERSONAS.map(p => `
    <tr>
      <td>${persona(p)}</td>
      <td>${p.marca ? `<span class="chip ${p.id === 70 ? 'revision' : 'borrador'}">${p.marca}</span>` : '<span class="tenue">Mes completo</span>'}</td>
      <td class="num">${p.dias}</td>
      <td class="num">${bs(p.haber)}</td>
    </tr>`).join('')
  return `
    <div class="tabla-envoltura"><table class="tabla">
      <thead><tr><th>Colaborador</th><th>Situación del mes</th><th class="num">Días</th><th class="num">Haber básico</th></tr></thead>
      <tbody>${filas}</tbody>
    </table></div>`
}

/* LAS NOVEDADES DEL MES con la forma que mañana va a mandar Asistencia: días, horas y montos
   sueltos del mes. Hoy se cargan a mano; cuando exista Asistencia, llegan solas. */
function tablaNovedades() {
  const filas = PERSONAS.map(p => `
    <tr>
      <td>${persona(p)}</td>
      <td class="num"><input value="${p.dias}"></td>
      <td class="num"><input value="0"></td>
      <td class="num"><input value="0"></td>
      <td class="num"><input value="0"></td>
      <td class="num"><input value="0,00" style="width:90px"></td>
      <td class="num"><input value="0,00" style="width:90px"></td>
    </tr>`).join('')
  return `
    <div class="tabla-envoltura"><table class="tabla">
      <thead><tr>
        <th>Colaborador</th><th class="num">Días pagados</th><th class="num">Horas extra</th>
        <th class="num">Recargo nocturno</th><th class="num">Domingos trab.</th>
        <th class="num">Bono producción</th><th class="num">Otros bonos</th>
      </tr></thead>
      <tbody>${filas}</tbody>
    </table></div>`
}

function boletaHTML(p) {
  return `
    <div class="boleta">
      <h3>Boleta de pago · Octubre 2026</h3>
      <div style="color:var(--apagado);margin:4px 0 12px">${p.nombre} · ${p.cargo}</div>
      <div class="linea"><span>Haber ganado (${p.dias} días)</span><span class="num">${bs(Math.round(p.haber / 30 * p.dias * 100) / 100)}</span></div>
      <div class="linea"><span>Bono de antigüedad</span><span class="num">${bs(p.bono)}</span></div>
      <div class="linea fuerte"><span>Total ganado</span><span class="num">${bs(p.tg)}</span></div>
      <div class="sep"></div>
      <div class="linea"><span>Gestora</span><span class="num">− ${bs(p.gestora || 0)}</span></div>
      <div class="linea"><span>Aporte Nacional Solidario</span><span class="num">− ${bs(p.solidario)}</span></div>
      <div class="linea"><span>RC-IVA</span><span class="num">− ${bs(p.rciva)}</span></div>
      <div class="sep"></div>
      <div class="linea total"><span>Líquido pagable</span><span class="num">Bs ${bs(p.liquido)}</span></div>
    </div>`
}

function listaBoletas() {
  return `
    <div class="tabla-envoltura"><table class="tabla">
      <thead><tr><th>Colaborador</th><th class="num">Líquido pagable</th><th>Estado</th><th></th></tr></thead>
      <tbody>${PERSONAS.map(p => `
        <tr><td>${persona(p)}</td><td class="num liquido">${bs(p.liquido)}</td>
        <td><span class="chip prox">Se emite al aprobar</span></td>
        <td class="num"><button class="btn btn-sec" disabled><i data-lucide="download"></i> PDF</button></td></tr>`).join('')}
      </tbody>
    </table></div>`
}

/* LAS SALIDAS. Las que se construyen en la Etapa 1 van encendidas; el resto se ve, pero
   apagado, para que se entienda dónde van a vivir cuando lleguen. */
function salidasHTML() {
  const t = (ico, tit, txt, boton, apagada) => `
    <div class="tarjeta ${apagada ? 'apagada' : ''}">
      <div class="icono-grande"><i data-lucide="${ico}"></i></div>
      <div class="fuerte">${tit}</div>
      <div style="color:var(--apagado);font-size:13px;flex:1">${txt}</div>
      ${apagada ? '<span class="chip prox">Etapa siguiente</span>' : `<button class="btn btn-primario" disabled title="Se habilita al aprobar"><i data-lucide="download"></i> ${boton}</button>`}
    </div>`
  return `<div class="rejilla k3 salidas">
    ${t('landmark', 'Planilla del Ministerio (OVT)', '46 columnas, con los catálogos oficiales. Se sube a la OVT.', 'Descargar Excel')}
    ${t('receipt', 'Boletas de pago', 'Una por persona, con el mismo desglose de la planilla.', 'Emitir boletas')}
    ${t('piggy-bank', 'Gestora Pública', 'Aportes y Aporte Nacional Solidario.', '', true)}
    ${t('heart-pulse', 'Caja de Salud', 'Aporte patronal del 10 %. Falta el formato.', '', true)}
    ${t('file-text', 'Planilla tributaria', 'RC-IVA de dependientes, para Impuestos.', '', true)}
    ${t('building', 'Pago por banco', 'Archivo de carga para el banco de la empresa.', '', true)}
  </div>`
}

function aprobarHTML() {
  return `
    <div class="rejilla k4" style="margin-bottom:18px">
      ${kpi('Personas', PERSONAS.length, 'Todos los activos del mes')}
      ${kpi('Total ganado', 'Bs ' + bs(TOT.tg), '+ 6,8 % contra septiembre')}
      ${kpi('Descuentos de ley', 'Bs ' + bs(TOT.descuentos), 'Gestora, Solidario, RC-IVA')}
      ${kpi('Líquido pagable', 'Bs ' + bs(TOT.liquido), 'A pagar a fin de mes')}
    </div>
    <div class="aviso bien"><i data-lucide="check-circle-2"></i><span><b>Sin errores que impidan aprobar.</b> Dos observaciones revisadas: un ingreso a mitad de mes y un jubilado que no aporta.</span></div>
    <div class="rejilla k2">
      <div class="tarjeta">
        <h2>Al aprobar</h2>
        <div style="color:var(--apagado);font-size:13.5px;line-height:1.6">La planilla <b>se congela</b>: sus números ya no cambian aunque cambie la ficha de alguien. El mes pasado se lee de aquí, no de la ficha. Se habilitan las salidas.</div>
        <div class="acciones" style="margin-top:16px">
          <button class="btn btn-sec"><i data-lucide="undo-2"></i> Devolver con observaciones</button>
          <button class="btn btn-verde"><i data-lucide="check"></i> Aprobar planilla</button>
        </div>
      </div>
      <div class="tarjeta">
        <h2>Bitácora</h2>
        <div class="bitacora">
          <div><b>Juan Pérez</b> envió a revisión · 28/10 10:40</div>
          <div><b>Juan Pérez</b> cargó novedades (5 personas) · 28/10 10:05</div>
          <div><b>Sistema</b> generó la planilla de octubre · 28/10 09:12</div>
        </div>
      </div>
    </div>`
}

const kpi = (t, v, p) => `<div class="kpi"><div class="t">${t}</div><div class="v">${v}</div><div class="p">${p}</div></div>`

/* ── EL ARMAZÓN ─────────────────────────────────────────────────────────────── */

function armazon() {
  const iconos = ['house', 'circle-user', 'building-2', 'user', 'folder-check', 'banknote', 'rocket', 'message-circle', 'clipboard-check', 'folder', 'settings']
  document.querySelector('.riel').innerHTML = `<div class="logo">S</div>` +
    iconos.map(i => `<div class="ico ${i === 'banknote' ? 'activo' : ''}"><i data-lucide="${i}"></i></div>`).join('')
  document.querySelector('.cabecera').innerHTML = `
    <span class="empresa">FarmaVida</span>
    <div class="usuario"><i data-lucide="bell" style="width:19px"></i>
      <span class="avatar">JP</span><div><b>Juan Pérez Gómez</b><small>Administrador HR</small></div></div>`
}

/* NAVEGAR: cualquier elemento con `data-ir="id"` enseña esa vista y enciende en el menú el
   ítem que apunta a ella. `data-menu` deja encendido otro ítem (la planilla de un mes cuelga
   de «Planillas», por ejemplo). */
function ir(id) {
  document.querySelectorAll('.vista').forEach(v => v.classList.toggle('visible', v.id === id))
  const vista = document.getElementById(id)
  const menu = vista?.dataset.menu || id
  document.querySelectorAll('.item-menu[data-ir]').forEach(b => b.classList.toggle('activo', b.dataset.ir === menu))
  document.querySelector('.contenido').scrollTop = 0
  window.scrollTo(0, 0)
}

/* EL PASO A PASO: `pasos` es la lista; cada panel de contenido lleva `data-paso="n"`. */
function pasoAPaso(contenedor, pasos, actual) {
  const dibujar = n => {
    contenedor.querySelector('.pasos').innerHTML = pasos.map((p, i) => `
      <button class="paso ${i < n ? 'hecho' : ''} ${i === n ? 'actual' : ''}" data-n="${i}">
        <span class="n">${i < n ? '✓' : i + 1}</span>
        <span><div class="t">${p.t}</div><div class="d">${p.d}</div></span>
      </button>`).join('')
    contenedor.querySelectorAll('[data-paso]').forEach(el => { el.style.display = Number(el.dataset.paso) === n ? '' : 'none' })
    contenedor.querySelectorAll('.paso').forEach(b => b.onclick = () => dibujar(Number(b.dataset.n)))
    contenedor.querySelectorAll('[data-a-paso]').forEach(b => b.onclick = () => dibujar(Number(b.dataset.aPaso)))
  }
  dibujar(actual)
}

function arrancar(vistaInicial) {
  armazon()
  document.addEventListener('click', e => {
    const destino = e.target.closest('[data-ir]')
    if (destino) { ir(destino.dataset.ir); return }
    const grupo = e.target.closest('[data-grupo]')
    if (grupo) {
      grupo.classList.toggle('abierto')
      const hijos = document.getElementById(grupo.dataset.grupo)
      if (hijos) hijos.style.display = grupo.classList.contains('abierto') ? '' : 'none'
    }
    const pest = e.target.closest('.pestana')
    if (pest) {
      const caja = pest.closest('[data-pestanas]')
      caja.querySelectorAll('.pestana').forEach(p => p.classList.toggle('activa', p === pest))
      caja.querySelectorAll('[data-pestana]').forEach(el => { el.style.display = el.dataset.pestana === pest.dataset.p ? '' : 'none' })
    }
  })
  ir(vistaInicial)
  if (window.lucide) lucide.createIcons()
}
