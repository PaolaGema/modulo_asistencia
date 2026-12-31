/* CAPTURAS DEL DOCUMENTO «CASOS DE ASISTENCIA PRO» (casos-asistencia-pro.md → public/casos-asistencia-pro.html).
   Toma de la maqueta, con los datos de la demo de Pro (nacen solos, de septiembre a ayer), una captura por
   pantalla de cada caso y las deja en public/assets/casos-pro/. Cuando cambia una pantalla, se corre de nuevo:

     npm run dev                       (o la maqueta en otro puerto: URL=http://localhost:5199)
     node herramientas/capturas-casos-pro.cjs            (todas)
     node herramientas/capturas-casos-pro.cjs 03,14      (solo las que empiezan así)

   Empieza en un navegador limpio, con «Asistencia Pro» elegida en Configuración › Módulos. */
const path = require('path')
const fs = require('fs')
const { chromium } = require(path.join(__dirname, '..', 'node_modules', 'playwright'))

const URL = process.env.URL || 'http://localhost:5173'
const OUT = path.join(__dirname, '..', 'public', 'assets', 'casos-pro')
fs.mkdirSync(OUT, { recursive: true })
const solo = process.argv[2] ? process.argv[2].split(',') : null
const espera = ms => new Promise(r => setTimeout(r, ms))

;(async () => {
  const b = await chromium.launch()
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, permissions: ['geolocation'], geolocation: { latitude: -16.5112, longitude: -68.1258, accuracy: 15 } }) // en la Sucursal Sopocachi, la de Carlos
  const errores = []
  p.on('pageerror', e => errores.push(e.message))
  const quiere = k => !solo || solo.some(s => k.startsWith(s))
  /* Una pieza; si es más alta que la ventana (una pantalla con su propio desplazamiento), solo lo que se ve. */
  const foto = async (loc, nombre) => {
    const caja = await loc.boundingBox()
    const ruta = path.join(OUT, nombre + '.png')
    if (caja && caja.y + caja.height > 900) await p.screenshot({ path: ruta, clip: { x: caja.x, y: caja.y, width: caja.width, height: 900 - caja.y } })
    else await loc.screenshot({ path: ruta })
    console.log('✓', nombre)
  }
  /* El área de contenido tal como se ve (sin el riel ni la barra de arriba). */
  const pagina = () => p.locator('.content-scroll').first()
  const modal = () => p.locator('.pl-modal').last()
  const cerrar = async () => { await p.keyboard.press('Escape'); await espera(300) }
  const ir = async ruta => { await p.goto(URL + ruta, { waitUntil: 'networkidle' }); await espera(900) }
  const intentar = async (nombre, fn) => { if (!quiere(nombre)) return; try { await fn() } catch (e) { console.log('✗', nombre, e.message.split('\n').slice(0, 2).join(' | ')) } }
  const boton = nombre => p.getByRole('button', { name: nombre }).first()

  /* Navegador limpio y Asistencia Pro elegida. */
  await ir('/')
  await p.evaluate(() => { localStorage.clear(); localStorage.setItem('onb_demo_config', JSON.stringify({ moduloAsistencia: 'pro' })) })
  await ir('/')

  await intentar('01-modulos', async () => { await ir('/configuracion/modulos'); await foto(p.locator('main').first(), '01-modulos') })
  await intentar('48-indicadores', async () => {
    await ir('/asistencia-pro?ver=indicadores'); await p.waitForSelector('.ind-temas'); await p.setViewportSize({ width: 1440, height: 900 }); await espera(500); await foto(pagina(), '48-indicadores')
    await p.locator('.ind-tema').nth(3).click(); await p.locator('.ind-escena').evaluate(e => e.scrollIntoView({ block: 'start' })); await espera(400); await foto(pagina(), '48-indicadores-tarde')
    await p.locator('.ind-barras button').first().click(); await espera(400); await foto(modal(), '48-indicadores-quienes'); await cerrar()
    const ra = p.locator('.ra'); await ra.scrollIntoViewIfNeeded(); await espera(500); await foto(ra, '48-indicadores-reconocer')
    await ra.getByRole('button', { name: 'Sin vacaciones' }).click(); await espera(300); await foto(ra, '48-indicadores-vacaciones')
  })
  await intentar('02-inicio', async () => { await ir('/asistencia-pro'); await foto(pagina(), '02-inicio') })
  await intentar('03-horario', async () => { await ir('/asistencia-pro/horarios/h-adm48'); await foto(pagina(), '03-horario') })
  await intentar('04-programacion', async () => { await ir('/asistencia-pro/programacion'); await foto(pagina(), '04-programacion') })

  /* Procesar noviembre 2026 (octubre trabajado) en Occidente y abrir la revisión del primero. */
  const proc = '/asistencia-pro/procesamiento?periodo=2026-11&regional=reg-occidente'
  await intentar('05-procesar', async () => {
    await ir(proc)
    if (await boton(/^Procesar$/).count()) { await boton(/^Procesar$/).click(); await espera(300); await foto(modal(), '05-procesar-confirmar'); await boton(/Sí, procesar/).click(); await espera(1200) }
    await foto(pagina(), '05-procesar')
    await ir(`${proc}&ver=marcaciones`); await foto(pagina(), '49-cierre-marcaciones')
    if (await boton(/^Completar$/).count()) { await boton(/^Completar$/).click(); await espera(400); await foto(modal(), '49-cierre-completar'); await cerrar() }
    await ir(proc); await p.locator('.pc-tabla tr.ap-clic').first().click(); await espera(400); await foto(modal(), '49-cierre-descuentos')
    const diaMes = p.locator('.pc-cal button').first(); if (await diaMes.count()) { await diaMes.click(); await espera(400); await foto(modal(), '49-cierre-dias') } await cerrar()
  })
  await intentar('06-revisar', async () => {
    await ir(proc)
    await p.locator('.pc-tabla tr.ap-clic').first().click(); await boton(/Revisar y ajustar/).click(); await espera(1200)
    await foto(pagina(), '06-revisar'); await boton(/Todos los días/).click(); await espera(300)
    /* Tocar una jornada abre «Ajustar jornada». */
    await p.locator('.ap-pagina tbody tr.ap-clic').nth(2).click(); await espera(400); await foto(modal(), '07-ajustar'); await cerrar()
  })
  /* 17 dic 2026: la HE potencial de un día sin horas extra pedidas se convierte desde la revisión.
     Se busca, colaborador por colaborador, la primera jornada que ofrece «Convertir en horas extra». */
  await intentar('42-convertir', async () => {
    await ir(proc)
    if (await boton(/^Procesar$/).count()) { await boton(/^Procesar$/).click(); await espera(300); await boton(/Sí, procesar/).click(); await espera(1200) }
    await ir(proc); await p.locator('.pc-tabla tr.ap-clic').first().click(); await boton(/Revisar y ajustar/).click(); await espera(1200)
    for (let c = 0; c < 30; c++) {
      const filas = p.locator('.ap-pagina tbody tr.ap-clic')
      const n = await filas.count()
      for (let i = 0; i < n; i++) {
        await filas.nth(i).click(); await espera(250)
        if (await p.locator('.pl-modal').getByRole('button', { name: /Convertir en horas extra/ }).count()) {
          await foto(modal(), '42-ajustar-he')
          await p.locator('.pl-modal').getByRole('button', { name: /Convertir en horas extra/ }).click(); await espera(400)
          await modal().locator('textarea').fill('Cierre de inventario de fin de mes.')
          await foto(modal(), '42-convertir-he')
          await p.locator('.pl-modal .pl-btn-save').last().click(); await espera(300)
          await foto(p.locator('.pl-modal').last(), '42-convertir-confirmar')
          await cerrar(); await cerrar()
          return
        }
        await cerrar()
      }
      const sig = p.getByRole('button', { name: 'Colaborador siguiente' })
      if (await sig.isDisabled()) break
      await sig.click(); await espera(700)
    }
    throw new Error('ninguna jornada con HE potencial sin pedir')
  })
  await intentar('08-cerrar', async () => {
    await ir(proc)
    if (await boton(/Cerrar período/).count()) { await boton(/Cerrar período/).click(); await espera(400); if (await p.locator('.pc-entiendo input').count()) await p.locator('.pc-entiendo input').check(); await foto(modal(), '08-cerrar-confirmar'); await p.locator('.pl-modal .pl-btn-save').last().click(); await espera(800) }
    await foto(pagina(), '08-cerrado')
  })
  /* Enero 2027 en Occidente (diciembre trabajado): la HE pendiente de Andrea no deja procesar. */
  await intentar('09-bloqueo', async () => {
    await ir('/asistencia-pro/procesamiento?periodo=2027-01&regional=reg-occidente')
    await boton(/^Procesar$/).click(); await espera(400); await foto(modal(), '09-bloqueo-he')
    await cerrar()
  })

  await intentar('10-marcaciones', async () => { await ir('/asistencia-pro/marcaciones'); await foto(pagina(), '10-marcaciones') })
  await intentar('11-anular', async () => {
    await ir('/asistencia-pro/marcaciones')
    await p.locator('.ap-pagina tbody tr td:last-child button').first().click(); await espera(200)
    await p.getByRole('menuitem', { name: 'Anular' }).first().click().catch(async () => { await p.getByText('Anular', { exact: true }).first().click() }); await espera(400); await foto(modal(), '11-anular'); await cerrar()
  })
  await intentar('12-excel', async () => {
    await ir('/asistencia-pro/marcaciones')
    await boton(/Importar|Excel/).click(); await espera(400)
    if (await boton(/Cargar un ejemplo/).count()) { await boton(/Cargar un ejemplo/).click(); await espera(600) }
    await foto(modal(), '12-excel'); await cerrar()
  })

  await intentar('13-bandeja', async () => { await ir('/asistencia-pro/bandeja'); await foto(pagina(), '13-bandeja') })
  await intentar('14-permiso', async () => {
    await ir('/asistencia-pro/permisos')
    await boton(/Registrar permiso/).click(); await espera(300)
    await boton('Colaborador').click(); await p.keyboard.type('Diego'); await p.keyboard.press('Enter'); await espera(150)
    await boton('Motivo').click(); await p.keyboard.type('Baja'); await p.keyboard.press('Enter'); await espera(300)
    await foto(modal(), '14-permiso-adjunto'); await cerrar()
  })
  await intentar('15-vacaciones', async () => {
    await ir('/asistencia-pro/vacaciones'); await foto(pagina(), '15-vacaciones')
    await p.locator('table tbody tr').first().click(); await espera(400); await foto(modal(), '15-kardex'); await cerrar()
  })
  await intentar('16-he', async () => {
    await ir('/asistencia-pro/horas-extra'); await foto(pagina(), '16-horas-extra')
    await boton(/Registrar horas extra/).click(); await espera(300)
    await boton('Colaborador').click(); await p.keyboard.type('Diego'); await p.keyboard.press('Enter'); await espera(400)
    await foto(modal(), '16-he-sugeridas'); await cerrar()
  })
  await intentar('17-compensaciones', async () => { await ir('/asistencia-pro/compensaciones'); await foto(pagina(), '17-compensaciones') })
  await intentar('18-cambios', async () => { await ir('/asistencia-pro/cambios'); await foto(pagina(), '18-cambios') })
  await intentar('19-reportes', async () => {
    await ir('/asistencia-pro/reportes'); await p.waitForSelector('.rk-res', { timeout: 40000 }); await p.locator('.rk-preg button').nth(2).click(); await espera(300); await foto(pagina(), '19-reportes-ranking')
    await p.locator('.rk-preg button').nth(7).click(); await espera(300); await foto(pagina(), '19-reportes-ranking-puntuales')
    await ir('/asistencia-pro/reportes?ver=atrasos'); await foto(pagina(), '19-reportes-atrasos')
    await ir('/asistencia-pro/reportes?ver=faltantes'); await foto(pagina(), '19-reportes-faltantes')
    await ir('/asistencia-pro/reportes?ver=resultados'); await foto(pagina(), '19-reportes-resultados')
  })
  await intentar('20-parametros', async () => { await ir('/asistencia-pro/parametros'); await foto(pagina(), '20-parametros') })

  /* VERSIÓN 1.1 · Parámetros con «?», la marca faltante, quién aprueba, períodos, feriados y horas extra como acuerdo. */
  await intentar('35-param', async () => {
    await ir('/asistencia-pro/parametros')
    await p.getByRole('tab', { name: 'Faltas', exact: true }).click(); await espera(300)
    const g35 = p.locator('.ap-grupo', { hasText: 'Cuando le falta una marcación' }).first(); await foto(g35, '35-param-marca')
    await g35.locator('.ap-ajuste-tit .og-ayuda').first().hover(); await espera(400)
    await foto(p.locator('.og-ayuda-globo').first(), '35-param-ayuda'); await p.mouse.move(5, 5)
    await p.getByRole('tab', { name: 'Solicitudes' }).click(); await espera(400)
    await foto(p.locator('.ap-grupo', { hasText: 'Aprobación' }).first(), '36-param-aprobacion')
  })
  await intentar('43-param', async () => {
    await ir('/asistencia-pro/parametros')
    for (const [t, n] of [['Horas extra', 'horas-extra'], ['Recargo nocturno', 'nocturno'], ['Domingos', 'domingos'], ['Feriados', 'feriados']]) {
      await p.getByRole('tab', { name: t, exact: true }).click(); await espera(300); await foto(p.locator('.ap-carpeta').first(), `43-param-${n}`)
    }
  })
  await intentar('47-planilla', async () => {
    await ir('/asistencia-pro/parametros'); await p.getByRole('tab', { name: 'Planilla', exact: true }).click(); await espera(300)
    await foto(p.locator('.ap-carpeta').first(), '47-param-planilla')
  })
  await intentar('46-plazo', async () => {
    await ir('/asistencia-pro/parametros'); await p.getByRole('tab', { name: 'Solicitudes', exact: true }).click(); await espera(300)
    const g46 = p.locator('.ap-grupo', { hasText: 'Plazo para pedir permisos' }).first(); await g46.getByRole('switch').first().click(); await g46.scrollIntoViewIfNeeded(); await foto(g46, '46-param-plazo')
    await ir('/asistencia-pro/horas-extra'); await boton(/Registrar horas extra/).click(); await espera(300)
    await p.getByRole('tab', { name: 'Proponer al colaborador' }).click()
    await p.getByRole('button', { name: 'Colaborador', exact: true }).click(); await p.getByRole('option').first().click()
    for (const [k, v] of [['Desde', '05:00'], ['Hasta', '22:00']]) { const i = p.getByLabel(k, { exact: true }).last(); await i.fill(v); await i.press('Tab') }
    await modal().locator('textarea').fill('Cierre de inventario'); await boton('Proponer').last().click(); await espera(300)
    const av = p.locator('.modal, [role="dialog"]').last(); console.log('  aviso:', (await p.getByText(/Ojo: con estas/).innerText()).slice(-130)); await foto(av, '46-aviso-he')
  })
  await intentar('45-param-atrasos', async () => {
    await ir('/asistencia-pro/parametros'); await p.getByRole('tab', { name: 'Atrasos', exact: true }).click(); await espera(300)
    await foto(p.locator('.ap-carpeta').first(), '45-param-atrasos')
  })
  await intentar('44-asume', async () => {
    await ir('/asistencia-pro/parametros'); await p.getByRole('tab', { name: 'Horas extra', exact: true }).click(); await espera(300)
    const g = p.locator('.ap-grupo', { hasText: 'Agregar cliente' }).first(); await g.scrollIntoViewIfNeeded(); await foto(g, '44-clientes')
    await ir('/asistencia-pro/horas-extra'); await boton(/Registrar horas extra/).click(); await p.getByRole('tab', { name: 'Proponer al colaborador' }).click()
    await p.getByRole('tab', { name: 'Compartido' }).click(); await p.getByLabel('Cliente que asume').first().click(); await p.getByRole('option', { name: /Álamos/ }).click(); await boton('Agregar otro cliente').click()
    await p.getByLabel('Cliente que asume').last().click(); await p.getByRole('option', { name: /Constructora/ }).click()
    await p.getByLabel('Horas que asume (hh:mm)').last().fill('00:30'); await espera(300)
    await foto(modal(), '44-asume'); await cerrar()
    await ir('/asistencia-pro/reportes?ver=clientes'); await foto(pagina(), '44-reporte-clientes')
  })
  await intentar('37-periodos', async () => {
    await ir('/asistencia-pro/calendario'); await p.mouse.move(5, 5)
    await foto(p.locator('.ap-carpeta').first(), '37-periodos')
    await p.getByRole('tab', { name: 'Feriados' }).click(); await espera(500); await p.mouse.move(5, 5)
    await foto(p.locator('.ap-carpeta').first(), '38-feriados')
    await p.locator('tbody tr', { hasText: 'Navidad' }).first().locator('td:last-child button').click(); await espera(200)
    await p.getByRole('menuitem', { name: 'Eliminar' }).click(); await espera(400)
    await foto(modal(), '38-feriado-eliminar'); await cerrar()
  })
  await intentar('39-he', async () => {
    await ir('/asistencia-pro/horas-extra')
    await boton(/Registrar horas extra/).click(); await espera(300)
    await p.getByRole('tab', { name: 'Proponer al colaborador' }).click(); await espera(200)
    await boton('Colaborador').click(); await p.keyboard.type('Juan Pérez'); await espera(300); await p.getByRole('option').first().click(); await espera(200)
    await p.locator('.pl-modal textarea').fill('Cierre de inventario')
    await foto(modal(), '39-he-proponer')
    await boton(/^Proponer$/).click(); await espera(300); await boton(/Sí, proponer/).click(); await espera(600)
    await foto(pagina(), '39-he-lista')
    await ir('/mi-espacio/mi-asistencia'); await espera(800)
    await foto(p.locator('.content-scroll').first(), '40-web-aviso-propuesta')
    await p.getByRole('button', { name: 'Ver', exact: true }).first().click(); await espera(600)
    await foto(p.locator('.content-scroll').first(), '40-web-propuesta')
    await p.getByRole('button', { name: 'Acepto' }).click(); await espera(500)
    await p.getByRole('button', { name: 'Pedir algo' }).first().click(); await espera(300)
    await p.getByRole('menuitem', { name: /extra/i }).first().click(); await espera(600)
    await boton('Ya las trabajé').click(); await espera(500)
    await foto(p.locator('.content-scroll').first(), '41-web-ya-trabaje')
  })

  /* EL COLABORADOR, en el teléfono: Carlos Mendoza Ríos (Occidente, Administrativo 48 h). */
  await intentar('21-cel', async () => {
    await ir('/')
    await p.locator('[aria-label^="Ver la demo como"], [title^="Ver la demo como"]').first().click(); await espera(300)
    await p.locator('button', { hasText: 'Colaborador Mobile — Tecnología' }).first().click(); await espera(1500)
    const tel = p.locator('#marco-telefono')
    await tel.locator('div:has(> svg.lucide-house)').last().click(); await espera(700)
    await foto(tel, '21-cel-inicio')
    const marcar = async (i) => {
      await tel.locator('button', { hasText: /Entrada|Salida/ }).first().click(); await espera(300)
      /* La demo empieza sin rostro: la primera marca lo registra. */
      if (await tel.getByRole('button', { name: 'Registrar mi rostro' }).count()) {
        await foto(tel, '51-cel-rostro-antes')
        await tel.getByRole('button', { name: 'Registrar mi rostro' }).click(); await espera(300)
        await tel.getByRole('button', { name: 'Acepto y continúo' }).click(); await espera(900)
        for (let j = 0; j < 3; j++) { await tel.locator('.tm-btn').click(); await espera(500); if (j === 0) await foto(tel, '51-cel-rostro-tomas') }
        await foto(tel, '51-cel-rostro-trio')
        await tel.getByRole('button', { name: 'Usar estas fotos' }).click(); await espera(400)
        await foto(tel, '51-cel-rostro-revision')
        await tel.getByRole('button', { name: /Seguir con mi/ }).click()
      }
      if (i === 0) { await espera(500); await foto(tel, '22-cel-buscando') }
      await espera(1700)
      if (i === 0) await foto(tel, '22-cel-confirmar')
      await tel.locator('.tm-btn').click(); await espera(900)
      if (i === 0) await foto(tel, '22-cel-leyendo')
      await espera(1900)
      if (i === 0) await foto(tel, '22-cel-reconocido')
      await espera(1700)
      if (i === 1) await foto(tel, '23-cel-listo')
      await tel.getByRole('button', { name: 'Listo' }).click(); await espera(600)
      await tel.locator('div:has(> svg.lucide-house)').last().click(); await espera(600)
    }
    await marcar(0); await marcar(1)
    await foto(tel, '24-cel-almuerzo')
    await tel.locator('div:has(> svg.lucide-layout-grid)').last().click(); await espera(600)
    await tel.getByText('Mi asistencia', { exact: false }).first().click(); await espera(900)
    await foto(tel, '25-cel-mi-asistencia')
    const hoyD = new Date().getDate()
    await tel.locator('button[aria-pressed]', { hasText: new RegExp(`^\\w\\w\\s*${hoyD - 1}$`) }).first().click().catch(() => {}); await espera(400)
    await foto(tel, '26-cel-dia-pasado')
    const futuro = tel.locator('button[aria-pressed]').filter({ hasText: new RegExp(`^\\w\\w\\s*${hoyD + 2}$`) }).first()
    if (await futuro.count()) { await futuro.click(); await espera(400); await foto(tel, '27-cel-dia-futuro') }
    await tel.getByRole('button', { name: 'Pedir algo' }).click(); await espera(300); await foto(tel, '28-cel-menu')
    await tel.getByRole('menuitem', { name: /Cambiar el horario/ }).click(); await espera(400)
    await tel.locator('button[aria-pressed]').first().click(); await espera(200); await foto(tel, '29-cel-cambio')
    await tel.getByRole('button', { name: 'Enviar a aprobación' }).click(); await espera(500)
    await tel.getByRole('button', { name: 'Pedir algo' }).click(); await espera(300)
    await tel.getByRole('menuitem', { name: /Trabajo por compensar/ }).click(); await espera(400)
    await tel.locator('input[placeholder^="Inventario"]').fill('Inventario de fin de mes'); await foto(tel, '30-cel-compensar')
    await tel.getByRole('button', { name: 'Enviar a aprobación' }).click(); await espera(500)
    await tel.getByRole('button', { name: /Ver el mes/ }).click(); await espera(500); await foto(tel, '31-cel-mes')
    await tel.locator('button', { hasText: 'Mi asistencia' }).first().click(); await espera(400)
    await tel.locator('button', { hasText: 'Zona HR' }).first().click(); await espera(600)
    await tel.getByText('Mis solicitudes', { exact: false }).first().click(); await espera(800); await foto(tel, '32-cel-solicitudes')
    /* RR.HH. lo ve: un navegador nuevo entra como Juan con los mismos datos. */
    await ir('/asistencia-pro/bandeja'); await foto(pagina(), '33-bandeja-carlos')
    await ir('/asistencia-pro/marcaciones'); await p.locator('.ap-barra input').first().fill('Carlos').catch(() => {}); await espera(500); await foto(pagina(), '34-marcaciones-app')
  })

  console.log(errores.length ? `Errores de la página: ${errores.slice(0, 3).join(' | ')}` : 'Sin errores en la página.')
  await b.close()
})()
