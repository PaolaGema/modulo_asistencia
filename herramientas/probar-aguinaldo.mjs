/* PRUEBAS DEL AGUINALDO Y DE LOS FILTROS (09/11/2026): el cálculo, los topes, el mes vacío, los meses
   de antes de Souly, el Excel, la OVT, congelar, recalcular, la boleta, noviembre reabierto, los filtros
   con varios valores y la escala (2.500 personas). Correr con: node herramientas/probar-aguinaldo.mjs */
import { fileURLToPath } from 'node:url'
const ROOT=fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '')
const { createServer } = await import('vite')
const server = await createServer({ root: ROOT, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' })
const ag = await server.ssrLoadModule('/src/data/remuneracion/aguinaldo.js')
const ub = await server.ssrLoadModule('/src/data/remuneracion/ubicacion.js')
const bol = await server.ssrLoadModule('/src/data/remuneracion/boletas.js')
let ok=0, mal=0; const fallas=[]
const eq=(nombre,got,esp)=>{ const g=JSON.stringify(got), e=JSON.stringify(esp); if(g===e) ok++; else { mal++; fallas.push(`${nombre}: obtuvo ${g}, esperaba ${e}`) } }
// ---- fábrica de datos
let id=0
const persona=(o)=>({ id: ++id, n:o.n||('P'+id), ing:o.ing, tipo:o.tipo||'Administrativo', tg:o.tg, ci:o.ci||String(1000000+id), aplica:o.aplica, extra:o.extra||{}, comp:o.comp })
const fila=(x,k)=>({ persona:{id:x.id,name:x.n,cargo:'Cargo'}, totalGanado:x.tg[k], haberGanado:x.comp?x.comp[k][0]:x.tg[k], bono:x.comp?x.comp[k][1]:0, bonoProduccion:0, otrosBonos:x.comp?x.comp[k][2]:0, haber:x.tg[2],
  f:{'3.25':x.ing,'3.12':x.tipo,'1.11':x.ci,...(x.aplica===false?{'3.74':'no'}:{}),...x.extra}, ub:{}, ovt:{codigo:'001',nombre:'La Paz'} })
const per=(P,k,estado='aprobada')=>({estado, congelada:{p:{smn:3300}, filas:P.filter(x=>x.tg[k]!=null).map(x=>fila(x,k))}})
const periodosDe=(P,meses=[0,1,2])=>Object.fromEntries(meses.map(k=>[`2026-${9+k}`.replace('-9','-09'), per(P,k)]))
const calc=(P,o={})=>ag.calcularAguinaldo('2026',{periodos:o.periodos||periodosDe(P),colaboradores:o.cols||[],config:o.cfg||{},previos:o.prev||{}})
const de=(c,x)=>c.filas.find(r=>r.persona.id===x.id)
const fueraDe=(c,x)=>c.fuera.find(r=>r.persona.id===x.id)

// 1 · TIEMPO EN EL AÑO
const T=(i)=>{const t=ag.tiempoEnElAnio(i,'2026');return [t.meses,t.dias]}
eq('tiempo antes del año',T('2019-05-10'),[12,0]); eq('tiempo 01/01',T('2026-01-01'),[12,0]); eq('tiempo 02/01',T('2026-01-02'),[11,29])
eq('tiempo 30/09',T('2026-09-30'),[3,1]); eq('tiempo 01/10',T('2026-10-01'),[3,0]); eq('tiempo 31/10 (como 30)',T('2026-10-31'),[2,1])
eq('tiempo 15/10',T('2026-10-15'),[2,16]); eq('tiempo 30/11',T('2026-11-30'),[1,1]); eq('tiempo 01/12',T('2026-12-01'),[1,0]); eq('tiempo 28/02',T('2026-02-28'),[10,3])
// 2 · QUIÉN ENTRA (tope por fecha y tipo)
id=0
const A1=persona({n:'Adm 01/10',ing:'2026-10-01',tg:[null,6000,6000]}), A2=persona({n:'Adm 02/10',ing:'2026-10-02',tg:[null,5800,6000]}), A3=persona({n:'Adm 30/09',ing:'2026-09-30',tg:[200,6000,6000]})
const O1=persona({n:'Obr 30/11',ing:'2026-11-30',tipo:'Obrero',tg:[null,null,200]}), O2=persona({n:'Obr 01/11',ing:'2026-11-01',tipo:'Obrero',tg:[null,null,3500]})
const N1=persona({n:'No aplica',ing:'2020-01-01',tg:[5000,5000,5000],aplica:false}), R1=persona({n:'Retirado',ing:'2020-01-01',tg:[5000,5000,5000]})
const P1=[A1,A2,A3,O1,O2,N1,R1]
let c=calc(P1,{cols:[{id:R1.id,status:'desvinculado',ficha:{}}]})
eq('adm 01/10 entra',!!de(c,A1),true); eq('adm 02/10 no entra',fueraDe(c,A2)?.motivo,'Entró el 02/10/2026, después del tope de los administrativos (01/10/2026)')
eq('adm 30/09 entra',!!de(c,A3),true); eq('obr 30/11 entra',!!de(c,O1),true)
eq('no aplica fuera',fueraDe(c,N1)?.motivo,'Su ficha dice que no aplica aguinaldo'); eq('retirado fuera',fueraDe(c,R1)?.motivo,'Se retiró: el aguinaldo va en su finiquito')
eq('ficha de hoy apaga aplica',!!fueraDe(calc(P1,{cols:[{id:A1.id,status:'activo',ficha:{'3.74':'no'}}]}),A1),true)
eq('tope obr 01/12 → igual',!!de(calc(P1,{cfg:{topeObr:'12-01'}}),O1),true)
eq('tope adm 30/09 → 01/10 sale',!!fueraDe(calc(P1,{cfg:{topeAdm:'09-30'}}),A1),true)
eq('tope adm 15/10 → 02/10 entra',!!de(calc(P1,{cfg:{topeAdm:'10-15'}}),A2),true)
eq('tipo obrero de la ficha de hoy',de(calc(P1,{cols:[{id:A1.id,status:'activo',ficha:{'3.12':'Obrero'}}]}),A1)?.tipo,'obr')
// 3 · MONTOS · mes vacío los dos modos
eq('Ana 01/10 trabajados',de(c,A1).aguinaldo,1500); eq('Ana 01/10: «tres» guardado se ignora (S14, A5)',de(calc(P1,{cfg:{mesVacio:'tres'}}),A1).aguinaldo,1500)
eq('Carla 30/09 (mes incompleto tal cual)',de(c,A3).aguinaldo,1027.96); eq('Carla obs incompleto',de(c,A3).obs.length,1)
eq('Jorge 01/11 trabajados',de(c,O2).aguinaldo,583.33); eq('Jorge: «tres» guardado se ignora',de(calc(P1,{cfg:{mesVacio:'tres'}}),O2).aguinaldo,583.33)
eq('Rubén 30/11 (1m1d)',de(c,O1).aguinaldo,17.22)
eq('n de meses Ana',de(c,A1).n,2); eq('n con «tres» guardado',de(calc(P1,{cfg:{mesVacio:'tres'}}),A1).n,2)
eq('total',c.suma.aguinaldo,Math.round((1500+1027.96+17.22+583.33)*100)/100)
// 4 · SIN FILA EN UN MES APROBADO (ya trabajaba)
id=100; const S1=persona({n:'Sin fila oct',ing:'2015-01-01',tg:[6000,null,6000]})
c=calc([S1]); eq('sin fila → no figura (S14, A7)',de(c,S1).meses[1].origen,'noFigura'); eq('sin fila obs',de(c,S1).obs[0]?.startsWith('No figura en la planilla aprobada de octubre'),true); eq('sin fila: no se calcula',[de(c,S1).aguinaldo,de(c,S1).falta,de(c,S1).noFigura.join()],[0,true,'2026-10']); eq('sin fila en la suma',c.suma.noFiguran,1)
// 5 · MESES DE ANTES DE SOULY
id=200; const L=persona({n:'Lucía',ing:'2026-02-01',tg:[null,14500,14500],ci:'AAG1'}), H=persona({n:'Hernán',ing:'2004-03-01',tg:[null,42658,42658],ci:'331'}), X=persona({n:'Ximena',ing:'2026-10-15',tg:[null,4053.33,7600],ci:'784'})
const P5=[L,H,X], per5={'2026-10':per(P5,1),'2026-11':per(P5,2)}
eq('req sin sep',ag.requisitos('2026',per5,{}).bloqueo,'Falta septiembre: es de antes de Souly, súbalo en Excel')
eq('req nov abierta',ag.requisitos('2026',{...per5,'2026-11':{estado:'borrador'}},{}).bloqueo,'Primero hay que aprobar la planilla de sueldos de noviembre de 2026')
eq('req oct abierta',ag.requisitos('2026',{...per5,'2026-10':{estado:'revision'}},{'2026-09':{filas:{}}}).bloqueo,'La planilla de octubre no está aprobada')
const prev={'2026-09':{filas:{'AAG1':14500}}}
eq('req con prev',ag.requisitos('2026',per5,prev).puede,true)
c=calc(P5,{periodos:per5,prev})
eq('Lucía con previo',de(c,L).aguinaldo,13291.67); eq('Lucía origen previo',de(c,L).meses[0].origen,'previo')
eq('Hernán falta',de(c,H).falta,true); eq('Hernán aguinaldo 0',de(c,H).aguinaldo,0); eq('falta cuenta',c.suma.faltan,1)
eq('Ximena fuera (no falta)',fueraDe(c,X)?.motivo?.startsWith('Entró el 15/10'),true)
eq('Ximena tope 15/10',de(calc(P5,{periodos:per5,prev,cfg:{topeAdm:'10-15'}}),X).aguinaldo,1230.07)
eq('Ximena tope 15/10 con «tres» guardado: igual',de(calc(P5,{periodos:per5,prev,cfg:{topeAdm:'10-15',mesVacio:'tres'}}),X).aguinaldo,1230.07)
eq('Ximena no falta sep',de(calc(P5,{periodos:per5,prev,cfg:{topeAdm:'10-15'}}),X).falta,false)
eq('previo 0 cuenta',de(calc(P5,{periodos:per5,prev:{'2026-09':{filas:{'AAG1':14500,'331':0}}}}),H).n,3)
// 6 · LEER EL EXCEL DE PREVIOS
const lect = await server.ssrLoadModule('/src/data/remuneracion/lectura.js')
const pex = await server.ssrLoadModule('/src/pages/remuneracion/plantillaExcel.js')
const bc = await server.ssrLoadModule('/src/pages/remuneracion/bonosComunes.jsx')
const aux={esTituloCi:pex.esTituloCi,montoDeTexto:lect.montoDeTexto,sinTildes:bc.sinTildes}
let r=ag.leerFilasPrevios([['C.I.','Nombre','Septiembre','Octubre'],['AAG1','L','14.500,00','14500'],['331','H','abc',''],['','vacío','1',''],['784','X','','']],['2026-09','2026-10'],aux)
eq('excel montos',r.porMes,{'2026-09':{'AAG1':14500},'2026-10':{'AAG1':14500}}); eq('excel malas',r.malas.map(m=>m.linea),[3])
r=ag.leerFilasPrevios([['Nombre','Septiembre']],['2026-09'],aux); eq('excel sin CI',r.errores.length,1)
r=ag.leerFilasPrevios([['CI','Sep']],['2026-09'],aux); eq('excel sin columna mes',r.errores[0]?.includes('Septiembre'),true)
r=ag.leerFilasPrevios([['Carnet','SEPTIEMBRE 2026'],['1','1,240.50']],['2026-09'],aux); eq('excel titulo con año y formato inglés',r.porMes['2026-09']['1'],1240.5)
// 7 · COMPONENTES Y OVT
id=300; const K=persona({n:'Comp',ing:'2010-01-01',tg:[7000,7000,8000],comp:[[6000,500,500],[6000,500,500],[6500,500,1000]]})
c=calc([K]); const fk=de(c,K)
eq('componentes',fk.componentes,{haber:6166.67,bono:500,bonoProduccion:0,otrosBonos:666.67})
const o=ag.planillaOVTAguinaldo(c.filas,{})
eq('ovt 34',o.filas[0].valores.length,34); eq('ovt promedios',o.filas[0].valores.slice(24),['6166.67','500','0','','','','666.67','7333.33','12','7333.33'])
eq('ovt sin fila nov → error',ag.planillaOVTAguinaldo([{...fk,ref:null}],{}).filas[0].errores.length>0,true)
c=calc(P5,{periodos:per5,prev}); eq('ovt componentes vacíos con previo',ag.planillaOVTAguinaldo([de(c,L)],{}).filas[0].valores.slice(24,31).every(v=>v===''),true)
eq('ovt falta → error',ag.planillaOVTAguinaldo([de(c,H)],{}).filas[0].errores.some(e=>e.includes('antes de Souly')),true)
eq('ovt meses 3m1d',ag.planillaOVTAguinaldo([de(calc(P1),A3)],{}).filas[0].valores[32],'3.03')
// 8 · CONGELAR Y LEER
const cong=ag.congelarAguinaldo(calc(P1)); const leido=ag.leerCongelada(JSON.parse(JSON.stringify(cong)))
eq('congelada conserva montos',leido.filas.map(r=>r.aguinaldo),calc(P1).filas.map(r=>r.aguinaldo)); eq('congelada recupera ref',!!leido.filas[0].ref,true)
eq('ovt desde congelada',ag.planillaOVTAguinaldo(leido.filas,{}).filas[0].valores.length,34)
eq('congelada liviana sin fila completa',JSON.stringify(cong).includes('"persona":{"id"'),true)
// 9 · CAMBIOS (recalcular)
const ant=calc(P1), des=calc(P1,{cfg:{topeAdm:'10-15'}})
eq('cambios: entra',ag.cambiosAguinaldo(ant,des).map(l=>l.texto),['entra al aguinaldo'])
eq('cambios: «tres» ya no mueve nada',ag.cambiosAguinaldo(ant,calc(P1,{cfg:{mesVacio:'tres'}})).length,0)
eq('cambios: sale',ag.cambiosAguinaldo(ant,calc(P1,{cfg:{topeAdm:'09-30'}}))[0].texto.startsWith('sale del aguinaldo'),true)
eq('sin cambios',ag.cambiosAguinaldo(ant,calc(P1)).length,0)
// 10 · FOTO
const foto=ag.fotoAguinaldo({cfg:{topeAdm:'10-15'},previos:{...prev,'2025-09':{filas:{}}},colaboradores:[{id:1,status:'activo',ficha:{'3.74':'si','3.12':'Obrero','1.11':'secreto'}}]},'2026')
eq('foto previos solo del año',Object.keys(foto.previos),['2026-09']); eq('foto ficha mínima',foto.colaboradores[0].ficha,{'3.74':'si','3.12':'Obrero'}); eq('foto cfg normalizada',foto.cfg.topeObr,'11-30')
// 11 · BOLETA
const d=ag.datosBoletaAguinaldo(de(calc(P1),A1),{gestion:'2026',empresa:{nombre:'Demo'},enLetras:bol.enLetras})
eq('boleta liquido',d.liquido,1500); eq('boleta una linea',d.ingresos.length,1); eq('boleta tiempo',d.persona.tiempo,'3 meses'); eq('boleta letras',d.letras,bol.enLetras(1500))
eq('boleta html',bol.boletaHTML(d,{}).includes('Tiempo en el año'),true); eq('boleta sin "días" suelto',bol.boletaHTML(d,{}).includes('null días'),false)
// 12 · SIN NOVIEMBRE
eq('sin noviembre vacío',ag.calcularAguinaldo('2026',{periodos:{}}).filas.length,0)
// 12b · NOVIEMBRE REABIERTO
const reab={...periodosDe(P1),'2026-11':{estado:'borrador',reabierta:{cuando:'x'}}}
eq('reabierta sin filas',ag.calcularAguinaldo('2026',{periodos:reab}).filas.length,0)
eq('reabierta mensaje',ag.requisitos('2026',reab,{}).bloqueo,'La planilla de sueldos de noviembre de 2026 se reabrió: el aguinaldo espera a que se apruebe de nuevo')
eq('nov en revisión con congelada no se usa',ag.calcularAguinaldo('2026',{periodos:{...periodosDe(P1),'2026-11':{...per(P1,2),estado:'revision'}}}).filas.length,0)
// 13 · FILTROS (D7b)
const porId=new Map([['r1',{id:'r1',tipo:'region'}],['r2',{id:'r2',tipo:'region'}],['u1',{id:'u1',tipo:'unidad'}],['u1a',{id:'u1a',tipo:'unidad',padreId:'u1'}]])
const it=(n,reg,suc,uni,ovt,tipo)=>({persona:{name:n,cargo:'C'},ub:{regional:reg,sucursal:suc,unidad:uni},ovt:{codigo:ovt},gst:{codigo:'01'},tipo})
const items=[it('a','r1','s1','u1','001','adm'),it('b','r1','s2','u1a','001','obr'),it('c','r2','s3','u2','002','adm'),it('d','r2','s1','u1','002','adm')]
const F=(f)=>ub.filtrar(items,{...ub.SIN_FILTROS,...f},'',porId).map(x=>x.persona.name).join('')
eq('filtro texto viejo',F({regional:'r1'}),'ab'); eq('filtro lista',F({regional:['r1','r2']}),'abcd'); eq('filtro cruce',F({sucursal:['s1','s2'],unidad:['u1']}),'abd')
eq('filtro unidad hijas',F({unidad:['u1']}),'abd'); eq('filtro ovt',F({ovt:['002']}),'cd'); eq('filtro tipo',F({tipo:['obr']}),'b'); eq('filtro lista vacía',F({regional:[]}),'abcd')
eq('hayFiltros vacío',ub.hayFiltros(ub.SIN_FILTROS),false); eq('hayFiltros obs no cuenta',ub.hayFiltros({obs:'todas'}),false); eq('hayFiltros',ub.hayFiltros({tipo:['adm']}),true)
eq('texto filtros',ub.textoDeFiltros({regional:['r1','r2'],tipo:['obr']},{nodos:[{id:'r1',nombre:'Oriente'},{id:'r2',nombre:'Valles'}]}),'Oriente y Valles · Obreros')
// 14 · ESCALA: 2.500 personas
id=1000; const G=Array.from({length:2500},(_,i)=>persona({ing: i%7===0?'2026-10-01':'2015-03-01', tipo:i%3?'Administrativo':'Obrero', tg:[i%7===0?null:5000+i, 5000+i, 5200+i]}))
const t0=Date.now(); const cg=calc(G); const ms=Date.now()-t0
eq('escala entran',cg.filas.length,2500); eq('escala < 1,5 s',ms<1500,true)
const t1=Date.now(); ag.planillaOVTAguinaldo(cg.filas,{}); eq('escala ovt < 1 s',Date.now()-t1<1000,true)
console.log(`OK ${ok} · MAL ${mal} · escala ${ms} ms`); fallas.forEach(f=>console.log(' ✗ '+f))
await server.close()
