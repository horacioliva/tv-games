/* Genera los 40 niveles de Infragantoku y los escribe en infragantoku-niveles.js.
   Uso: node herramientas/generar-infragantoku.js
   Cada nivel sale con una única solución, comprobada con las mismas reglas que usa el juego (infragantoku.js). */
const fs = require('fs'), path = require('path');
const N = require('../infragantoku.js');
function azar(semilla){ let a = semilla >>> 0; return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const HECHOS = {
  cocina: ['Alguien se comió el último alfajor que estaba escondido en la cocina.', 'Alguien le metió el dedo a la torta en la cocina.', 'Alguien se tomó la gaseosa del pico en la cocina.', 'Alguien se devoró el vitel toné en la cocina antes de la cena.', 'Alguien dejó la heladera de la cocina abierta toda la tarde.', 'Alguien se comió las aceitunas de la picada en la cocina y dejó los carozos.'],
  living: ['Alguien se sentó arriba del control remoto en el living y cambió de canal justo en el gol.', 'Alguien abrió los regalos del living antes de las doce.', 'Alguien se quedó roncando en el living en pleno brindis.', 'Alguien volcó la gaseosa en el sillón del living y dio vuelta el almohadón.', 'Alguien tiró el arbolito del living y lo acomodó como pudo.'],
  bano: ['Alguien terminó el papel higiénico del baño y no avisó.', 'Alguien tapó el inodoro del baño y se fue silbando.', 'Alguien cantó a los gritos en el baño creyendo que no se escuchaba.', 'Alguien se limpió las manos con chimichurri en la toalla de visitas del baño.', 'Alguien se quedó una hora en el baño con el celular mientras había fila.'],
  patio: ['Alguien pisó lo que dejó el perro en el patio y entró caminando a la casa.', 'Alguien pateó la pelota en el patio y rompió la maceta de la abuela.', 'Alguien se cayó vestido a la pileta del patio.', 'Alguien quemó el asado en el patio por mirar el celular.', 'Alguien le dio un chorizo entero al perro en el patio.'],
  dormitorio: ['Alguien se probó la ropa del abuelo en el dormitorio y se sacó fotos.', 'Alguien saltó en la cama del dormitorio y rompió una tabla.', 'Alguien se escondió en el dormitorio para no lavar los platos.', 'Alguien leyó el diario íntimo que estaba en el dormitorio.', 'Alguien durmió la siesta en el dormitorio con los zapatos arriba del acolchado.'],
  garage: ['Alguien rayó el auto en el garage con la bici.', 'Alguien se escondió en el garage a comerse los turrones.', 'Alguien tocó bocina en el garage a la hora de la siesta.', 'Alguien dejó las luces del auto prendidas en el garage y lo dejó sin batería.'],
  comedor: ['Alguien se sirvió la última porción de pionono del comedor sin preguntar.', 'Alguien manchó el mantel blanco del comedor y lo tapó con la panera.', 'Alguien se guardó en el bolsillo los confites del pan dulce del comedor.', 'Alguien descorchó la sidra en el comedor antes de tiempo y le pegó a la lámpara.'],
  lavadero: ['Alguien lavó la camiseta de la selección con lavandina en el lavadero.', 'Alguien escondió los platos sucios en el lavadero para no lavarlos.', 'Alguien metió una media roja con la ropa blanca en el lavadero.', 'Alguien usó el secador de piso del lavadero como micrófono y lo filmaron.'],
  balcon: ['Alguien regó al vecino de abajo desde el balcón.', 'Alguien cantó el feliz cumpleaños desde el balcón al vecino equivocado.', 'Alguien colgó los calzones del abuelo en el balcón, a la vista de todos.', 'Alguien se quedó encerrado en el balcón y tuvo que golpear el vidrio.'],
  quincho: ['Alguien se comió las achuras del quincho antes de que llegaran todos.', 'Alguien desafinó en el karaoke del quincho y quedó grabado.', 'Alguien hizo trampa en el truco en el quincho con una carta en la manga.', 'Alguien se llevó a escondidas el último choripán del quincho.']
};
const OBJ_DE = {cocina:['heladera','torta'], living:['arbolito','sillon','tele'], bano:['inodoro'], patio:['parrilla','perro','cactus'], dormitorio:['cama'], garage:['auto','bici'], comedor:['sidra','regalos'], lavadero:['canasto'], balcon:['guitarra'], quincho:['radio']};
const usados = {}; Object.keys(HECHOS).forEach(k => usados[k] = 0);

function elegir(r, lista){ return lista[Math.floor(r() * lista.length)]; }
function mezclar(r, a){ a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = Math.floor(r()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; }
function pesado(r, items){ const t = items.reduce((s,x) => s + x.w, 0); let v = r()*t; for(const x of items){ v -= x.w; if(v <= 0) return x; } return items[items.length-1]; }

function plano(r, n, K){
  const g = Array.from({length:n}, () => Array(n).fill(-1)), tam = Array(K).fill(0);
  mezclar(r, Array.from({length:n*n}, (_, i) => i)).slice(0, K).forEach((c, k) => { g[Math.floor(c/n)][c%n] = k; tam[k] = 1; });
  for(let faltan = n*n - K; faltan > 0; faltan--){
    const ops = [];
    for(let y=0;y<n;y++) for(let x=0;x<n;x++) if(g[y][x] < 0){
      [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dy,dx]) => { const v = (g[y+dy] || [])[x+dx]; if(v >= 0) ops.push({y, x, k:v, w:1/(tam[v]*tam[v])}); });
    }
    const o = pesado(r, ops); g[o.y][o.x] = o.k; tam[o.k]++;
  }
  if(tam.some(t => t < 2)) return null;
  const nuevo = {}; let sig = 0;   /* numerar las habitaciones en orden de lectura */
  return g.map(f => f.map(v => { if(!(v in nuevo)) nuevo[v] = sig++; return nuevo[v]; }).join(''));
}

function nivel(idx, semilla){
  const r = azar(semilla), n = idx < 8 ? 4 : idx < 22 ? 5 : 6, d = idx / 39;
  const K = n === 4 ? 4 : n === 5 ? 5 : (r() < 0.5 ? 6 : 7);
  const m = plano(r, n, K); if(!m) return null;
  const L = {n, m, h:[], o:[], p:[], c:[], e:-1, t:'', s:[]};
  const cols = mezclar(r, Array.from({length:n}, (_, i) => i));
  L.s = mezclar(r, cols.map((c, f) => [f, c]));
  L.p = mezclar(r, N.PER.map((_, i) => i)).slice(0, n);
  const cuenta = Array(K).fill(0); L.s.forEach(p => cuenta[N.hab(L, p)]++);
  const escenas = cuenta.map((c, k) => c === 1 ? k : -1).filter(k => k >= 0); if(!escenas.length) return null;
  L.e = elegir(r, escenas);
  const libres = Object.keys(HECHOS).filter(k => usados[k] < HECHOS[k].length).sort((a, b) => (HECHOS[b].length - usados[b]) - (HECHOS[a].length - usados[a]) || (r() - 0.5));
  if(!libres.length) return null;
  const tipoEscena = elegir(r, libres.slice(0, 3));
  const otros = mezclar(r, Object.keys(HECHOS).filter(k => k !== tipoEscena));
  for(let k=0;k<K;k++) L.h.push(k === L.e ? tipoEscena : otros.pop());
  L.t = HECHOS[tipoEscena][usados[tipoEscena]];
  const cuantos = n === 4 ? 2 : 3 + (n === 6 && r() < 0.5 ? 1 : 0), ocupadas = new Set(L.s.map(p => p[0]+','+p[1]));
  for(const k of mezclar(r, Array.from({length:K}, (_, i) => i))){
    if(L.o.length >= cuantos) break;
    const celdas = []; for(let y=0;y<n;y++) for(let x=0;x<n;x++) if(+m[y][x] === k && !ocupadas.has(y+','+x)) celdas.push([y, x]);
    if(celdas.length < 1) continue;
    const c = elegir(r, celdas); L.o.push([c[0], c[1], elegir(r, OBJ_DE[L.h[k]])]);
  }
  if(L.o.length < 2) return null;
  /* todas las declaraciones verdaderas posibles de cada persona, con un peso según la dificultad */
  const posibles = L.s.map((_, i) => {
    const c = [], add = (t, a, w) => { const cl = a === undefined ? [t] : [t, a]; if(N.cumple(L, L.s, i, cl)) c.push({cl, w}); };
    for(let k=0;k<K;k++){ if(k !== L.e) add('hab', k, 6*(1-d) + 0.4); add('nohab', k, 0.4 + 2*d); }
    L.o.forEach((_, j) => { add('fila', j, 2.5); add('col', j, 2.5); add('lado', j, 3); });
    add('solo', undefined, 1 + 2*d); add('acomp', undefined, 1.5 + 2*d); add('esquina', undefined, 2); add('borde', undefined, 1); add('adentro', undefined, 1.5);
    L.s.forEach((_, q) => { if(q !== i){ add('misma', q, 2.5); add('otra', q, 0.3 + 1.5*d); ['arriba','abajo','izq','der'].forEach(t => add(t, q, 0.6 + 1.6*d)); add('diag', q, 1.5 + 2*d); } });
    return c;
  });
  L.c = posibles.map(c => [pesado(r, c).cl]);
  const tiene = (i, cl) => L.c[i].some(x => x[0] === cl[0] && x[1] === cl[1]);
  for(let v = 0; N.contar(L, 2) !== 1; v++){
    if(v > 40) return null;
    const cortos = L.c.map((c, i) => i).filter(i => L.c[i].length < 2); if(!cortos.length) return null;
    const i = elegir(r, cortos), cl = pesado(r, posibles[i]).cl;
    if(!tiene(i, cl)) L.c[i].push(cl);
  }
  /* sacar lo que sobra: en los niveles fáciles se dejan pistas de más */
  if(d > 0.2) for(const i of mezclar(r, L.c.map((_, i) => i))){
    if(L.c[i].length < 2) continue;
    for(let j = L.c[i].length - 1; j >= 0 && L.c[i].length > 1; j--){ const q = L.c[i].splice(j, 1)[0]; if(N.contar(L, 2) !== 1) L.c[i].splice(j, 0, q); }
  }
  const directas = L.c.reduce((s, c) => s + c.filter(x => x[0] === 'hab').length, 0);
  if(directas > Math.round(n * (1 - d)) + 1) return null;   /* demasiado regalado para su número de nivel */
  usados[tipoEscena]++;
  return L;
}

const niveles = [];
for(let i=0;i<40;i++){
  let L = null, s = 1000 + i*7919;
  while(!L){ L = nivel(i, s++); if(s > 1000 + i*7919 + 5000) throw new Error('no sale el nivel ' + (i+1)); }
  niveles.push(L);
}
const salida = '/* Generado por herramientas/generar-infragantoku.js: no editar a mano. */\nwindow.INFRA_NIVELES = [\n' + niveles.map(L => JSON.stringify(L)).join(',\n') + '\n];\n';
fs.writeFileSync(path.join(__dirname, '..', 'infragantoku-niveles.js'), salida);
console.log('niveles:', niveles.length, '| pistas por nivel:', niveles.map(L => L.c.reduce((s, c) => s + c.length, 0)).join(' '));
