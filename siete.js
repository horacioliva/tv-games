/* Siete y me planto: juego de cartas individual, de 2 a 8 jugadores, para jugar en la tele con un solo control.
   Cada uno da vuelta cartas de a una: si repite un número pierde la ronda, si se planta asegura sus puntos,
   y el que junta siete números distintos cierra la ronda con un bono. Gana quien pasa los 200.
   Usa las utilidades globales de index.html (mostrar, ajustar, mezclar, bip, $). Por ahora solo en español. */
(function(){
  var CLAVE = 'siete-y-me-planto-v1';
  var EMOS = ['🦊','🐼','🦁','🐸','🐙','🦉','🐯','🐨'];
  var COLORES = ['#ff7b6b','#7fe0b0','#ffd166','#8ab4ff','#e39bff','#ffa94d','#6fe3e1','#f78fb3'];
  var NOMBRE_ACCION = {freeze:'Congelar', flip3:'Revelá tres', sc:'Segunda oportunidad'};
  var META = 200, BONO = 15, MAX = 8;
  var G = null, tmr = null, uid = 0;

  /* 94 cartas: un 0, un 1, dos 2 … doce 12; +2 +4 +6 +8 +10 y un x2; tres de cada acción. */
  function nuevoMazo(){
    var m = [{t:'n', v:0}], v, i;
    for(v=1;v<=12;v++){ for(i=0;i<v;i++) m.push({t:'n', v:v}); }
    [2,4,6,8,10].forEach(function(x){ m.push({t:'m', v:x}); });
    m.push({t:'x2'});
    ['freeze','flip3','sc'].forEach(function(k){ for(i=0;i<3;i++) m.push({t:'a', k:k}); });
    return mezclar(m);
  }
  function estadoNuevo(){ return {fase:'lobby', jugadores:[], mazo:[], descarte:[], mano:-1, turno:-1, cola:[], espera:null, ultima:null, msg:'', ronda:0, siete:-1, sig:1}; }
  function guardar(){ try{ localStorage.setItem(CLAVE, JSON.stringify(G)); }catch(e){} }
  function leerGuardada(){ try{ var x = JSON.parse(localStorage.getItem(CLAVE)); return x && x.jugadores ? x : null; }catch(e){ return null; } }
  function pausa(){ return window.SIETE_RAPIDO ? 0 : 900; }

  function jug(id){ for(var i=0;i<G.jugadores.length;i++){ if(G.jugadores[i].id === id) return G.jugadores[i]; } return null; }
  function activos(){ return G.jugadores.filter(function(p){ return p.estado === 'activo'; }); }
  function sumarJugador(){
    if(G.jugadores.length >= MAX) return;
    var n = G.sig++, usados = G.jugadores.map(function(p){ return p.emo; }), i = 0;
    while(usados.indexOf(EMOS[i % EMOS.length]) >= 0 && i < EMOS.length) i++;
    G.jugadores.push({id:n, nombre:'Jugador '+n, emo:EMOS[i % EMOS.length], color:COLORES[i % COLORES.length], total:0, nums:[], mods:[], x2:false, sc:false, estado: G.fase === 'lobby' ? 'activo' : 'espera', pts:0});
  }
  function puntos(p){
    if(p.estado === 'perdio') return 0;
    var s = p.nums.reduce(function(a,b){ return a+b; }, 0);
    if(p.x2) s *= 2;
    s += p.mods.reduce(function(a,b){ return a+b; }, 0);
    if(G.siete === p.id) s += BONO;
    return s;
  }
  function robar(){
    if(!G.mazo.length){ G.mazo = mezclar(G.descarte); G.descarte = []; }
    return G.mazo.length ? G.mazo.pop() : null;
  }
  function siguienteActivo(desde){
    var n = G.jugadores.length, i, k;
    for(i=1;i<=n;i++){ k = (desde + i) % n; if(G.jugadores[k].estado === 'activo') return k; }
    return -1;
  }
  /* Si el dueño de un "revelá tres" pierde o cierra, lo que quedaba de esa tanda se descarta. */
  function limpiarTanda(pid){
    G.cola = G.cola.filter(function(x){
      var fuera = x.tanda && x.dueno === pid;
      if(fuera && x.tipo === 'asignar') G.descarte.push({t:'a', k:x.k});
      return !fuera;
    });
  }

  function aplicarAccion(k, a){
    var p = jug(a);
    G.descarte.push({t:'a', k:k});
    if(k === 'freeze'){ p.estado = 'congelado'; G.msg = '❄ ' + p.nombre + ' queda congelado y se asegura ' + puntos(p) + '.'; bip(300,0.3); }
    else if(k === 'flip3'){
      var tanda = ++uid, i;
      for(i=0;i<3;i++) G.cola.unshift({tipo:'robar', pid:p.id, tanda:tanda, dueno:p.id});
      G.msg = p.nombre + ' tiene que dar vuelta tres cartas.';
    }
  }
  function darSegunda(a){ var p = jug(a); p.sc = true; G.msg = '♥ ' + p.nombre + ' recibe una segunda oportunidad.'; }

  function aplicar(p, c, tarea){
    if(c.t === 'n'){
      if(p.nums.indexOf(c.v) >= 0){
        if(p.sc){
          p.sc = false; G.descarte.push(c); G.descarte.push({t:'a', k:'sc'});
          G.msg = '♥ ¡Repetido! ' + p.nombre + ' usa su segunda oportunidad y sigue en juego.'; bip(520,0.25);
        } else {
          p.nums.push(c.v); p.estado = 'perdio'; limpiarTanda(p.id);
          G.msg = '💥 ¡Repetido! ' + p.nombre + ' pierde la ronda.'; bip(160,0.6);
        }
      } else {
        p.nums.push(c.v); G.msg = p.nombre + ' da vuelta un ' + c.v + '.'; bip(660,0.08);
        if(p.nums.length === 7){ G.siete = p.id; G.msg = '🎉 ¡' + p.nombre + ' juntó siete números! Cierra la ronda con ' + BONO + ' de bono.'; cerrarRonda(); }
      }
    } else if(c.t === 'm'){ p.mods.push(c.v); G.msg = p.nombre + ' suma un +' + c.v + '.'; bip(740,0.1); }
    else if(c.t === 'x2'){ p.x2 = true; G.msg = p.nombre + ' duplica sus números con el x2.'; bip(740,0.1); }
    else if(c.k === 'sc'){
      if(!p.sc){ darSegunda(p.id); }
      else {
        var ops = activos().filter(function(o){ return o.id !== p.id && !o.sc; }).map(function(o){ return o.id; });
        if(!ops.length){ G.descarte.push(c); G.msg = p.nombre + ' ya tiene una segunda oportunidad y nadie más puede recibirla: se descarta.'; }
        else if(ops.length === 1){ darSegunda(ops[0]); }
        else { G.espera = {k:'sc', de:p.id, ops:ops}; G.msg = p.nombre + ' ya tiene una. ¿A quién se la da?'; }
      }
    } else {
      /* congelar y revelá tres: se resuelven ya, salvo que salgan en medio de una tanda de tres, que esperan al final */
      var t2 = {tipo:'asignar', k:c.k, de:p.id};
      if(tarea.tanda){
        t2.tanda = tarea.tanda; t2.dueno = tarea.dueno;
        var pos = -1; G.cola.forEach(function(x, i){ if(x.tanda === tarea.tanda) pos = i; });
        G.cola.splice(pos + 1, 0, t2);
        G.msg = p.nombre + ' saca ' + NOMBRE_ACCION[c.k] + ': se juega cuando termine de dar vuelta.';
      } else { G.cola.unshift(t2); G.msg = p.nombre + ' saca ' + NOMBRE_ACCION[c.k] + '.'; }
    }
  }
  function hacer(tarea){
    var p;
    if(tarea.tipo === 'robar'){
      p = jug(tarea.pid); if(!p || p.estado !== 'activo') return;
      var c = robar(); if(!c) return;
      G.ultima = {c:c, pid:p.id};
      aplicar(p, c, tarea);
    } else {
      var ops = activos().map(function(o){ return o.id; });
      if(!ops.length){ G.descarte.push({t:'a', k:tarea.k}); return; }
      if(ops.length === 1){ aplicarAccion(tarea.k, ops[0]); return; }
      G.espera = {k:tarea.k, de:tarea.de, ops:ops};
      p = jug(tarea.de);
      G.msg = (p ? p.nombre : '') + ' tiene ' + NOMBRE_ACCION[tarea.k] + '. ¿A quién se la juega?';
    }
  }
  function seguir(){
    clearTimeout(tmr); tmr = null;
    if(!G || G.fase === 'lobby' || G.fase === 'finRonda' || G.fase === 'fin' || G.espera){ guardar(); pintar(); return; }
    if(!G.cola.length){
      if(G.fase === 'reparto'){ G.fase = 'turno'; G.turno = siguienteActivo(G.mano); }
      else if(G.avanzar){ G.turno = siguienteActivo(G.turno); }
      G.avanzar = false;
      if(G.turno < 0) cerrarRonda();
      guardar(); pintar(); return;
    }
    hacer(G.cola.shift());
    guardar(); pintar();
    if(G.fase !== 'finRonda' && G.fase !== 'fin' && !G.espera) tmr = setTimeout(seguir, pausa());
  }
  function cerrarRonda(){
    /* las acciones que quedaban sin jugar vuelven al descarte, para no perder cartas del mazo */
    G.cola.forEach(function(x){ if(x.tipo === 'asignar') G.descarte.push({t:'a', k:x.k}); });
    if(G.espera) G.descarte.push({t:'a', k:G.espera.k});
    G.cola = []; G.espera = null; G.turno = -1;
    G.jugadores.forEach(function(p){ if(p.estado !== 'espera'){ p.pts = puntos(p); p.total += p.pts; } });
    var tope = Math.max.apply(null, G.jugadores.map(function(p){ return p.total; }));
    var lideres = G.jugadores.filter(function(p){ return p.total === tope; });
    G.fase = (tope >= META && lideres.length === 1) ? 'fin' : 'finRonda';
    if(G.fase === 'fin') bip(880,0.6);
  }
  function nuevaRonda(){
    var n = G.jugadores.length, i;
    G.jugadores.forEach(function(p){
      p.nums.forEach(function(v){ G.descarte.push({t:'n', v:v}); });
      p.mods.forEach(function(v){ G.descarte.push({t:'m', v:v}); });
      if(p.x2) G.descarte.push({t:'x2'});
      if(p.sc) G.descarte.push({t:'a', k:'sc'});
      p.nums = []; p.mods = []; p.x2 = false; p.sc = false; p.estado = 'activo'; p.pts = 0;
    });
    G.siete = -1; G.ultima = null; G.espera = null; G.ronda++; G.mano = (G.mano + 1) % n; G.fase = 'reparto'; G.cola = [];
    for(i=1;i<=n;i++) G.cola.push({tipo:'robar', pid:G.jugadores[(G.mano + i) % n].id});
    G.msg = 'Reparte ' + G.jugadores[G.mano].nombre + '. Una carta para cada uno.';
    seguir();
  }
  function empezar(reiniciar){
    if(G.jugadores.length < 2) return;
    if(reiniciar){ G.jugadores.forEach(function(p){ p.total = 0; p.nums = []; p.mods = []; p.x2 = false; p.sc = false; }); }
    G.mazo = nuevoMazo(); G.descarte = []; G.ronda = 0; G.mano = -1;
    nuevaRonda();
  }

  /* ---------- pantalla ---------- */
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function carta(c, grande){
    var cls = 'z-c' + (grande ? ' z-cg' : ''), txt;
    if(c.t === 'n'){ cls += ' z-num'; txt = c.v; }
    else if(c.t === 'm'){ cls += ' z-mod'; txt = '+' + c.v; }
    else if(c.t === 'x2'){ cls += ' z-mod'; txt = 'x2'; }
    else { cls += ' z-acc'; txt = c.k === 'freeze' ? '❄' : c.k === 'flip3' ? '3×' : '♥'; }
    return '<span class="'+cls+'"'+(c.t === 'n' ? ' style="--tono:'+(c.v*27)+'"' : '')+'>'+txt+'</span>';
  }
  function fila(p, i){
    var cs = '', est = '', cls = 'z-j';
    p.nums.forEach(function(v, k){ cs += carta({t:'n', v:v}).replace('z-num', 'z-num' + (p.estado === 'perdio' && k === p.nums.length-1 ? ' z-rep' : '')); });
    p.mods.forEach(function(v){ cs += carta({t:'m', v:v}); });
    if(p.x2) cs += carta({t:'x2'});
    if(p.sc) cs += carta({t:'a', k:'sc'});
    if(p.estado === 'activo') est = p.nums.length + ' de 7 · ' + puntos(p);
    else if(p.estado === 'plantado') est = 'Plantado · ' + puntos(p);
    else if(p.estado === 'congelado') est = 'Congelado · ' + puntos(p);
    else if(p.estado === 'perdio') est = 'Perdió la ronda';
    else est = 'Entra en la próxima';
    if(G.fase === 'finRonda' || G.fase === 'fin') est = (p.estado === 'espera' ? 'Entra en la próxima' : '+' + p.pts + (G.siete === p.id ? ' con bono' : ''));
    if(i === G.turno && G.fase === 'turno') cls += ' z-turno';
    if(p.estado !== 'activo') cls += ' z-' + p.estado;
    return '<div class="'+cls+'"><span class="z-n">'+(i+1)+'</span><span class="z-nom" style="color:'+p.color+'">'+p.emo+' '+esc(p.nombre)+(i === G.mano ? ' <small>reparte</small>' : '')+'</span>'+
      '<span class="z-cartas">'+cs+'</span><span class="z-est">'+est+'</span><span class="z-tot">'+p.total+'</span></div>';
  }
  function pintarLobby(){
    var g = leerGuardada(), hayGuardada = g && g.fase !== 'lobby' && g.fase !== 'fin', h = '';
    G.jugadores.forEach(function(p, i){
      h += '<div class="z-j"><span class="z-n">'+(i+1)+'</span><span class="z-nom" style="color:'+p.color+'">'+p.emo+'</span>'+
        '<input class="z-in" id="zn-'+p.id+'" data-id="'+p.id+'" maxlength="14" value="'+esc(p.nombre)+'" aria-label="Nombre del jugador '+(i+1)+'">'+
        '<button class="chico" data-act="z-quitar" data-id="'+p.id+'">Quitar</button></div>';
    });
    mostrar('<h2>Siete y me planto</h2><p class="nota">Por turnos, cada uno da vuelta una carta o se planta. Si repetís un número, perdés la ronda. Con siete números distintos cerrás la ronda con '+BONO+' de bono. Gana el que pasa los '+META+'.</p>'+
      '<div class="z-filas z-lobby">'+(h || '<p class="nota">Todavía no hay jugadores.</p>')+'</div>'+
      '<div class="fila">'+(G.jugadores.length < MAX ? '<button class="grande b-suave" data-act="z-sumar"'+(G.jugadores.length < 2 ? ' data-foco' : '')+'>Sumar jugador</button>' : '')+
      (G.jugadores.length >= 2 ? '<button class="grande b-oro" data-act="z-empezar" data-foco>Empezar la partida</button>' : '')+
      (hayGuardada ? '<button class="grande b-suave" data-act="z-seguir">Seguir la partida guardada</button>' : '')+'</div>');
  }
  function pintarMesa(){
    var filas = '', bot = '', ult = '', p, e, i;
    G.jugadores.forEach(function(x, k){ filas += fila(x, k); });
    if(G.ultima){ p = jug(G.ultima.pid); ult = carta(G.ultima.c, true) + '<span class="z-de">'+(p ? p.emo + ' ' + esc(p.nombre) : '')+'</span>'; }
    else ult = '<span class="z-c z-cg z-dorso">?</span>';
    if(G.fase === 'fin'){
      var orden = G.jugadores.slice().sort(function(a,b){ return b.total - a.total; });
      G.msg = '🏆 Ganó ' + orden[0].nombre + ' con ' + orden[0].total + ' puntos.';
      bot = '<button class="grande b-oro" data-act="z-otra" data-foco>Jugar otra con los mismos</button><button class="grande b-suave" data-act="z-lobby">Cambiar jugadores</button>';
    } else if(G.fase === 'finRonda'){
      bot = '<button class="grande b-oro" data-act="z-ronda" data-foco>Siguiente ronda</button>'+(G.jugadores.length < MAX ? '<button class="grande b-suave" data-act="z-sumar">Sumar jugador</button>' : '')+
        '<button class="grande b-suave" data-act="z-lobby">Terminar la partida</button>';
    } else if(G.espera){
      e = G.espera;
      for(i=0;i<e.ops.length;i++){ p = jug(e.ops[i]); bot += '<button class="grande '+(i===0?'b-oro':'b-suave')+'" data-act="z-dar" data-id="'+p.id+'"'+(i===0?' data-foco':'')+'>'+p.emo+' '+esc(p.nombre)+(p.id === e.de ? ' (a sí mismo)' : '')+'</button>'; }
    } else if(G.fase === 'turno' && !G.cola.length && !G.avanzar && G.turno >= 0 && G.jugadores[G.turno].estado === 'activo'){
      p = G.jugadores[G.turno];
      bot = '<button class="grande b-oro" data-act="z-pedir" data-foco>Dar vuelta una carta</button><button class="grande b-suave" data-act="z-plantar">Plantarse con '+puntos(p)+'</button>';
    }
    var quien = (G.fase === 'turno' && G.turno >= 0 && !G.espera && !G.avanzar) ? '<div class="z-quien" style="color:'+G.jugadores[G.turno].color+'">Turno de '+G.jugadores[G.turno].emo+' '+esc(G.jugadores[G.turno].nombre)+'</div>' : '';
    mostrar('<div class="z-mesa"><div class="z-filas">'+filas+'</div><div class="z-panel"><div class="z-ult">'+ult+'</div>'+quien+'<div class="z-msg" aria-live="polite">'+esc(G.msg || '')+'</div>'+
      '<div class="fila z-bot">'+bot+'</div><div class="z-pie">Ronda '+G.ronda+' · Quedan '+G.mazo.length+' cartas en el mazo · Se juega a '+META+'</div></div></div>');
  }
  function pintar(){ if(pantalla !== 'siete' || !G) return; if(G.fase === 'lobby') pintarLobby(); else pintarMesa(); }

  /* ---------- entradas ---------- */
  window.sieteAbrir = function(){
    clearTimeout(tmr);
    if(!G){ G = estadoNuevo(); sumarJugador(); sumarJugador(); }
    pintar();
    if(G.fase !== 'lobby' && G.cola.length && !G.espera) tmr = setTimeout(seguir, pausa());
  };
  window.sieteCerrar = function(){ clearTimeout(tmr); tmr = null; };
  window.sieteClick = function(a, b){
    var id = +b.getAttribute('data-id'), p;
    if(a === 'z-sumar'){ sumarJugador(); guardarSiJuego(); pintar(); }
    else if(a === 'z-quitar'){ G.jugadores = G.jugadores.filter(function(x){ return x.id !== id; }); pintar(); }
    else if(a === 'z-empezar'){ empezar(true); }
    else if(a === 'z-seguir'){ var g = leerGuardada(); if(g){ G = g; G.avanzar = !!G.avanzar; pintar(); if(G.cola.length && !G.espera) tmr = setTimeout(seguir, pausa()); } }
    else if(a === 'z-pedir'){ if(G.fase !== 'turno' || G.cola.length || G.espera || G.avanzar) return; G.cola.push({tipo:'robar', pid:G.jugadores[G.turno].id}); G.avanzar = true; seguir(); }
    else if(a === 'z-plantar'){
      if(G.fase !== 'turno' || G.cola.length || G.espera || G.avanzar) return;
      p = G.jugadores[G.turno]; if(p.estado !== 'activo') return; p.estado = 'plantado'; G.msg = p.nombre + ' se planta con ' + puntos(p) + '.'; bip(440,0.15);
      G.avanzar = true; seguir();
    }
    else if(a === 'z-dar'){
      if(!G.espera || G.espera.ops.indexOf(id) < 0) return;
      var k = G.espera.k; G.espera = null;
      if(k === 'sc') darSegunda(id); else aplicarAccion(k, id);
      guardar(); pintar(); tmr = setTimeout(seguir, pausa());
    }
    else if(a === 'z-ronda'){ nuevaRonda(); }
    else if(a === 'z-otra'){ empezar(true); }
    else if(a === 'z-lobby'){ clearTimeout(tmr); G.fase = 'lobby'; G.jugadores.forEach(function(x){ x.total = 0; x.estado = 'activo'; x.nums = []; x.mods = []; x.x2 = false; x.sc = false; }); try{ localStorage.removeItem(CLAVE); }catch(e){} pintar(); }
  };
  function guardarSiJuego(){ if(G.fase !== 'lobby') guardar(); }
  document.addEventListener('input', function(ev){
    var el = ev.target; if(!G || !el || !el.className || el.className.indexOf('z-in') < 0) return;
    var p = jug(+el.getAttribute('data-id')); if(p) p.nombre = el.value.trim() || ('Jugador ' + p.id);
  });
  /* para las pruebas automáticas */
  window.SIETE = { estado: function(){ return G; }, reiniciar: function(){ clearTimeout(tmr); G = null; } };
})();
