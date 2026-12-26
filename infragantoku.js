/* Infragantoku: mezcla de sudoku y "te agarré infraganti". En el plano de la casa hay una persona por fila y por columna.
   Cada una declara algo (todas dicen la verdad) y hay un hecho bochornoso en una habitación: el culpable es
   la única persona que estaba ahí. Los niveles están en infragantoku-niveles.js y se generan con
   herramientas/generar-infragantoku.js, que usa las mismas reglas de este archivo.
   Usa las utilidades globales de index.html (mostrar, sumar, equipo, EQ, bip, pantalla). Por ahora solo en español. */
(function(){
  var HAB = {cocina:'la cocina', living:'el living', bano:'el baño', patio:'el patio', dormitorio:'el dormitorio', garage:'el garage', comedor:'el comedor', lavadero:'el lavadero', balcon:'el balcón', quincho:'el quincho'};
  var OBJ = {heladera:['🧊','la heladera'], torta:['🎂','la torta'], arbolito:['🎄','el arbolito'], sillon:['🛋️','el sillón'], tele:['📺','la tele'], inodoro:['🚽','el inodoro'],
    parrilla:['🔥','la parrilla'], perro:['🐶','el perro'], cactus:['🌵','el cactus'], cama:['🛏️','la cama'], auto:['🚗','el auto'], bici:['🚲','la bici'], sidra:['🍾','la sidra'],
    regalos:['🎁','los regalos'], canasto:['🧺','el canasto de ropa'], guitarra:['🎸','la guitarra'], radio:['📻','la radio']};
  var PER = [['👵','Abuela Marta','la abuela Marta'],['👴','Abuelo Tito','el abuelo Tito'],['👨','Tío Juan','el tío Juan'],['👩','Tía Susana','la tía Susana'],['🧔','Primo Nico','el primo Nico'],
    ['👧','Sofi','Sofi'],['👦','Tomi','Tomi'],['👱','Cami','Cami'],['🧑','Prima Lu','la prima Lu'],['🤵','Cuñado Rober','el cuñado Rober'],['👸','Suegra Norma','la suegra Norma'],['🧓','Padrino Hugo','el padrino Hugo']];

  function hab(L, p){ return +L.m[p[0]].charAt(p[1]); }
  function cumple(L, pos, i, cl){
    var t = cl[0], a = cl[1], p = pos[i], q, o, j, n = L.n, borde = p[0] === 0 || p[0] === n-1 || p[1] === 0 || p[1] === n-1;
    if(t === 'hab') return hab(L, p) === a;
    if(t === 'nohab') return hab(L, p) !== a;
    if(t === 'fila' || t === 'col' || t === 'lado'){
      o = L.o[a];
      if(t === 'fila') return p[0] === o[0];
      if(t === 'col') return p[1] === o[1];
      return Math.abs(p[0]-o[0]) + Math.abs(p[1]-o[1]) === 1;
    }
    if(t === 'solo' || t === 'acomp'){
      var hay = false; for(j=0;j<pos.length;j++){ if(j !== i && hab(L, pos[j]) === hab(L, p)) hay = true; }
      return t === 'solo' ? !hay : hay;
    }
    if(t === 'borde') return borde;
    if(t === 'adentro') return !borde;
    if(t === 'esquina') return (p[0] === 0 || p[0] === n-1) && (p[1] === 0 || p[1] === n-1);
    q = pos[a];
    if(t === 'misma') return hab(L, p) === hab(L, q);
    if(t === 'otra') return hab(L, p) !== hab(L, q);
    if(t === 'arriba') return p[0] < q[0];
    if(t === 'abajo') return p[0] > q[0];
    if(t === 'izq') return p[1] < q[1];
    if(t === 'der') return p[1] > q[1];
    if(t === 'diag') return Math.abs(p[0]-q[0]) === 1 && Math.abs(p[1]-q[1]) === 1;
    return false;
  }
  function de(s){ return s.indexOf('el ') === 0 ? 'del ' + s.slice(3) : 'de ' + s; }
  function texto(L, cl){
    var t = cl[0], a = cl[1], o, q;
    if(t === 'hab') return 'Estaba en ' + HAB[L.h[a]] + '.';
    if(t === 'nohab') return 'No pisé ' + HAB[L.h[a]] + '.';
    if(t === 'fila' || t === 'col' || t === 'lado'){
      o = OBJ[L.o[a][2]][1];
      if(t === 'fila') return 'Estaba en la misma fila que ' + o + '.';
      if(t === 'col') return 'Estaba en la misma columna que ' + o + '.';
      return 'Tenía ' + o + ' justo al lado, no en diagonal.';
    }
    if(t === 'solo') return 'No había nadie más en mi habitación.';
    if(t === 'acomp') return 'Había alguien más en mi habitación.';
    if(t === 'borde') return 'Estaba contra un borde del plano.';
    if(t === 'adentro') return 'No estaba contra ningún borde del plano.';
    if(t === 'esquina') return 'Estaba en una esquina del plano.';
    q = PER[L.p[a]][2];
    if(t === 'misma') return 'Estaba en la misma habitación que ' + q + '.';
    if(t === 'otra') return 'No estaba en la misma habitación que ' + q + '.';
    if(t === 'arriba') return 'Estaba más arriba en el plano que ' + q + '.';
    if(t === 'abajo') return 'Estaba más abajo en el plano que ' + q + '.';
    if(t === 'izq') return 'Estaba más a la izquierda que ' + q + '.';
    if(t === 'der') return 'Estaba más a la derecha que ' + q + '.';
    if(t === 'diag') return 'Estaba tocando en diagonal la casilla ' + de(q) + '.';
    return '';
  }
  function hayObjeto(L, r, c){ for(var i=0;i<L.o.length;i++){ if(L.o[i][0] === r && L.o[i][1] === c) return L.o[i]; } return null; }
  /* Cuenta las ubicaciones que cumplen todo (una persona por fila y columna, nadie sobre un objeto, todas las declaraciones). */
  function contar(L, limite){
    var n = L.n, cols = [], usados = [], pos = [], total = 0, i;
    for(i=0;i<n;i++){ pos.push(null); }
    function todo(){ for(var a=0;a<n;a++){ for(var b=0;b<L.c[a].length;b++){ if(!cumple(L, pos, a, L.c[a][b])) return false; } } return true; }
    function fila(r){
      if(total >= limite) return;
      if(r === n){ asignar(0, []); return; }
      for(var c=0;c<n;c++){ if(!usados[c] && !hayObjeto(L, r, c)){ usados[c] = true; cols[r] = c; fila(r+1); usados[c] = false; } }
    }
    function asignar(k, tomadas){   /* qué persona va en cada fila */
      if(total >= limite) return;
      if(k === n){ if(todo()) total++; return; }
      for(var r=0;r<n;r++){ if(!tomadas[r]){ tomadas[r] = true; pos[k] = [r, cols[r]]; asignar(k+1, tomadas); tomadas[r] = false; } }
    }
    fila(0);
    return total;
  }
  var NUCLEO = {HAB:HAB, OBJ:OBJ, PER:PER, hab:hab, cumple:cumple, texto:texto, contar:contar, hayObjeto:hayObjeto};
  if(typeof module !== 'undefined' && module.exports){ module.exports = NUCLEO; return; }

  /* ---------- juego ---------- */
  var CLAVE = 'infragantoku-v1', COLORES = ['#27407f','#2c5f63','#5a3b70','#6a4b2c','#2c6042','#70343f','#3f4c60','#4a4a22'];
  var NIV = window.INFRA_NIVELES || [], hechos = {}, n0 = 0, L = null, pos = [], sel = -1, fase = 'lista', acusa = -1, fallaron = [false,false], msg = '', gano = -1;
  try{ var g = JSON.parse(localStorage.getItem(CLAVE)); if(g && g.hechos) hechos = g.hechos; }catch(e){}
  function guardar(){ try{ localStorage.setItem(CLAVE, JSON.stringify({hechos:hechos})); }catch(e){} }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function mayus(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
  function culpable(){ for(var i=0;i<L.s.length;i++){ if(hab(L, L.s[i]) === L.e) return i; } return -1; }
  function puntos(){ return Math.max(1, L.n - 3); }
  function primeroSinHacer(){ for(var i=0;i<NIV.length;i++){ if(!hechos[i]) return i; } return 0; }
  function todos(){ for(var i=0;i<pos.length;i++){ if(!pos[i]) return false; } return true; }
  function quienEn(r, c){ for(var i=0;i<pos.length;i++){ if(pos[i] && pos[i][0] === r && pos[i][1] === c) return i; } return -1; }
  function choca(i){ for(var j=0;j<pos.length;j++){ if(j !== i && pos[j] && pos[i] && (pos[j][0] === pos[i][0] || pos[j][1] === pos[i][1])) return true; } return false; }
  function hayChoque(){ for(var i=0;i<pos.length;i++){ if(choca(i)) return true; } return false; }

  function lista(){
    var h = '', i, sig = primeroSinHacer();
    for(i=0;i<NIV.length;i++) h += '<button class="ig-nv'+(hechos[i]?' ig-hecho':'')+'" data-act="ig-niv" data-i="'+i+'" aria-label="Nivel '+(i+1)+(hechos[i]?', resuelto':'')+'">'+(i+1)+(hechos[i]?' ✓':'')+'</button>';
    mostrar('<h2>Infragantoku</h2><p class="nota">En el plano de la casa hay una sola persona por fila y por columna, y nadie está parado sobre un objeto. Todos dicen la verdad. El culpable es la única persona que estaba en la habitación del hecho. El equipo que acusa bien se lleva los puntos.</p>'+
      '<div class="ig-nivs">'+h+'</div><div class="fila"><button class="grande b-oro" data-act="ig-niv" data-i="'+sig+'" data-foco>Jugar el nivel '+(sig+1)+'</button></div>');
  }
  function abrir(i){
    n0 = i; L = NIV[i]; pos = []; for(var k=0;k<L.n;k++) pos.push(null);
    sel = 0; fase = 'jugar'; acusa = -1; fallaron = [false,false]; gano = -1;
    msg = 'Elegí una persona de la lista y tocá la casilla donde creés que estaba.';
    pintar(); try{ window.scrollTo(0, 0); }catch(e){}
  }
  function tablero(){
    var fs = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16, n = L.n, lado = Math.floor(Math.min(27, window.innerWidth / fs - 3.8) * 10 / n) / 10, h = '', r, c, vistos = {}, k, o, q, st, cu = fase === 'fin' ? culpable() : -1, G = '0.22rem solid #eef2ff', F = '0.06rem solid rgba(238,242,255,0.25)';
    for(r=0;r<n;r++){ for(c=0;c<n;c++){
      k = +L.m[r].charAt(c); o = hayObjeto(L, r, c); q = quienEn(r, c);
      st = 'width:'+lado+'rem;height:'+lado+'rem;background:'+COLORES[k % COLORES.length]+';'+
        'border-top:'+(r === 0 || +L.m[r-1].charAt(c) !== k ? G : F)+';border-bottom:'+(r === n-1 || +L.m[r+1].charAt(c) !== k ? G : F)+';'+
        'border-left:'+(c === 0 || +L.m[r].charAt(c-1) !== k ? G : F)+';border-right:'+(c === n-1 || +L.m[r].charAt(c+1) !== k ? G : F)+';';
      h += '<button class="ig-c'+(!vistos[k] ? ' ig-conlab' : '')+(q >= 0 && choca(q) ? ' ig-choque' : '')+(q >= 0 && q === cu ? ' ig-culp' : '')+'" data-act="ig-cel" data-r="'+r+'" data-c="'+c+'" style="'+st+'" aria-label="Fila '+(r+1)+', columna '+(c+1)+', '+HAB[L.h[k]]+'">'+
        (!vistos[k] ? '<span class="ig-lab">'+(k === L.e ? '🚨 ' : '')+esc(mayus(HAB[L.h[k]].replace(/^(el|la) /,'')))+'</span>' : '')+
        (o ? '<span class="ig-o">'+OBJ[o[2]][0]+'</span>' : '')+
        (q >= 0 ? '<span class="ig-e">'+PER[L.p[q]][0]+'</span><span class="ig-nm">'+esc(PER[L.p[q]][1])+'</span>' : '')+'</button>';
      vistos[k] = true;
    } }
    return '<div class="ig-tab" style="grid-template-columns:repeat('+n+','+lado+'rem)">'+h+'</div>';
  }
  function pintar(){
    if(pantalla !== 'infra') return;
    if(fase === 'lista' || !L){ lista(); return; }
    var completo = todos() && !hayChoque(), cartas = '', bot = '', i, j, ok, cu = culpable(), cls;
    for(i=0;i<L.n;i++){
      var pistas = '';
      for(j=0;j<L.c[i].length;j++){
        ok = completo ? cumple(L, pos, i, L.c[i][j]) : null;
        pistas += '<span class="ig-pi'+(ok === true ? ' ig-ok' : ok === false ? ' ig-mal' : '')+'">'+(ok === true ? '✓ ' : ok === false ? '✗ ' : '')+'«'+esc(texto(L, L.c[i][j]))+'»</span>';
      }
      cls = 'ig-p' + (fase === 'jugar' && sel === i ? ' ig-sel' : '') + (fase === 'acusa' ? ' ig-acusable' : '') + (fase === 'fin' && i === cu ? ' ig-culp' : '');
      cartas += '<button class="'+cls+'" data-act="ig-per" data-i="'+i+'"><span class="ig-pn">'+PER[L.p[i]][0]+' '+esc(PER[L.p[i]][1])+(pos[i] ? '' : ' <small>sin ubicar</small>')+'</span>'+pistas+'</button>';
    }
    if(fase === 'jugar'){
      for(i=0;i<2;i++){ if(!fallaron[i]) bot += '<button class="grande '+EQ[i].c+'" data-act="ig-acusa" data-i="'+i+'">Acusan '+equipo(i)+'</button>'; }
      bot += '<button class="grande b-suave" data-act="ig-rendir">Ver la solución</button>';
    } else if(fase === 'acusa'){
      bot = '<button class="grande b-suave" data-act="ig-cancelar" data-foco>Todavía no</button>';
    } else {
      if(n0 + 1 < NIV.length) bot += '<button class="grande b-oro" data-act="ig-niv" data-i="'+(n0+1)+'" data-foco>Nivel '+(n0+2)+'</button>';
      bot += '<button class="grande b-suave" data-act="ig-lista">Todos los niveles</button>';
    }
    mostrar('<div class="ig-top"><span class="ig-nn">Nivel '+(n0+1)+' · vale '+puntos()+'</span><span class="ig-he">🚨 '+esc(L.t)+' ¿Quién fue?</span></div>'+
      '<p class="ig-regla">El culpable es <b>la única persona que estaba en '+esc(HAB[L.h[L.e]])+' 🚨</b>. Hay una persona por fila y por columna, nadie está sobre un objeto y todos dicen la verdad.</p>'+
      '<div class="ig-msg" aria-live="polite">'+esc(msg)+'</div>'+
      '<div class="ig-mesa">'+tablero()+'<div class="ig-lado">'+cartas+'</div></div><div class="fila ig-bot">'+bot+'</div>');
  }
  function terminar(equipoGanador){
    fase = 'fin'; acusa = -1; gano = equipoGanador; pos = L.s.map(function(p){ return [p[0], p[1]]; });
    try{ window.scrollTo(0, 0); }catch(e){}
    var cu = culpable(), base = 'Fue ' + PER[L.p[cu]][2] + ': era la única persona en ' + HAB[L.h[L.e]] + '.';
    if(equipoGanador >= 0){ sumar(equipoGanador, puntos()); hechos[n0] = 1; guardar(); msg = '¡Infraganti! ' + base + ' ' + (puntos() === 1 ? 'Un punto' : puntos() + ' puntos') + ' para ' + equipo(equipoGanador) + '.'; bip(880, 0.4); }
    else { msg = base + ' Nadie suma.'; bip(200, 0.4); }
    pintar();
  }

  window.infraAbrir = function(){ fase = 'lista'; L = null; pintar(); };
  window.infraClick = function(a, b){
    var i = +b.getAttribute('data-i'), r, c, q;
    if(a === 'ig-niv'){ if(NIV[i]) abrir(i); }
    else if(a === 'ig-lista'){ fase = 'lista'; L = null; pintar(); }
    else if(!L) return;
    else if(a === 'ig-per'){
      if(fase === 'jugar'){ sel = i; msg = 'Tocá la casilla donde estaba ' + PER[L.p[i]][2] + '.'; pintar(); }
      else if(fase === 'acusa'){
        if(i === culpable()) terminar(acusa);
        else {
          fallaron[acusa] = true; bip(200, 0.4);
          msg = 'No fue ' + PER[L.p[i]][2] + '. ' + equipo(acusa) + ' ya no pueden acusar en este nivel.';
          if(fallaron[0] && fallaron[1]) terminar(-1); else { fase = 'jugar'; acusa = -1; pintar(); }
        }
      }
    }
    else if(a === 'ig-cel'){
      if(fase !== 'jugar') return;
      r = +b.getAttribute('data-r'); c = +b.getAttribute('data-c'); q = quienEn(r, c);
      if(hayObjeto(L, r, c)){ msg = 'Ahí hay un objeto: nadie puede estar parado en esa casilla.'; }
      else if(q >= 0){ pos[q] = null; sel = q; msg = 'Sacaste a ' + PER[L.p[q]][2] + '. Tocá otra casilla para volver a ubicar.'; }
      else if(sel < 0){ msg = 'Primero elegí una persona de la lista.'; }
      else {
        pos[sel] = [r, c]; bip(660, 0.06);
        var sig = -1, k; for(k=1;k<=L.n;k++){ if(!pos[(sel + k) % L.n]){ sig = (sel + k) % L.n; break; } }
        if(sig >= 0){ sel = sig; msg = 'Ahora ' + PER[L.p[sig]][2] + '.'; }
        else if(hayChoque()){ msg = 'Hay dos personas en la misma fila o columna (marcadas en rojo).'; }
        else {
          var bien = true, x, y; for(x=0;x<L.n;x++){ for(y=0;y<L.c[x].length;y++){ if(!cumple(L, pos, x, L.c[x][y])) bien = false; } }
          msg = bien ? 'Todas las declaraciones cierran. ¿Quién estaba en ' + HAB[L.h[L.e]] + '? ¡Acusen!' : 'Hay declaraciones que no cierran (marcadas con ✗). Toquen una persona del plano para moverla.';
        }
      }
      pintar();
    }
    else if(a === 'ig-acusa'){ if(fase === 'jugar' && !fallaron[i]){ fase = 'acusa'; acusa = i; msg = equipo(i) + ': toquen en la lista a quien creen que fue.'; pintar(); var pl = document.querySelector('.ig-lado'); if(pl && window.innerWidth <= 900 && pl.scrollIntoView) pl.scrollIntoView(); } }
    else if(a === 'ig-cancelar'){ fase = 'jugar'; acusa = -1; msg = 'Sigan pensando.'; pintar(); }
    else if(a === 'ig-rendir'){ if(fase === 'jugar') terminar(-1); }
  };
  window.INFRA = { nucleo: NUCLEO, estado: function(){ return {nivel:n0, fase:fase, pos:pos, L:L, hechos:hechos}; } };
})();
