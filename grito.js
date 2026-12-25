/* Gritá y saltá: un personaje avanza cuando hay ruido y salta cuando gritan. Se maneja con el micrófono.
   Juega un equipo y después el otro; el que llega más lejos se lleva el punto.
   Si el aparato no tiene micrófono (la mayoría de las teles), se puede jugar con el botón: camina solo y salta al apretar.
   Usa las utilidades globales de index.html (mostrar, sumar, equipo, EQ, S, bip, pantalla). Por ahora solo en español. */
(function(){
  var PJS = ['🐥','🐟','🐸','🐢','🦖','🐇','🐧','🦆'];
  var CLAVE = 'grita-y-salta-v1';
  var H = 560, PISO = 440, GRAV = 1800, VX = 270;
  var pj = 0, sens = 1, sinMic = false, flujo = null, actx = null, analizador = null, buf = null;
  var raf = 0, cv = null, cx = null, J = null, vol = 0, pedido = false, turno = 0, marcas = [], vuelta = 0, ultimo = 0;
  try{ var g = JSON.parse(localStorage.getItem(CLAVE)); if(g){ pj = g.pj || 0; sens = g.sens || 1; } }catch(e){}
  function guardar(){ try{ localStorage.setItem(CLAVE, JSON.stringify({pj:pj, sens:sens})); }catch(e){} }
  function u1(){ return 0.035 / sens; }   /* a partir de acá camina */
  function u2(){ return 0.15 / sens; }    /* a partir de acá salta */

  function intro(aviso){
    var h = '', i;
    for(i=0;i<PJS.length;i++) h += '<button class="y-pj'+(i===pj?' y-sel':'')+'" data-act="y-pj" data-i="'+i+'" aria-label="Personaje '+(i+1)+'">'+PJS[i]+'</button>';
    mostrar('<h2>Gritá y saltá</h2><p class="nota">Con ruido suave el personaje camina. Con un grito, salta: cuanto más fuerte, más alto. En silencio se queda quieto. Si cae a un pozo, termina el turno. Juega un equipo y después el otro: el que llega más lejos se lleva el punto.</p>'+
      '<div class="y-pjs">'+h+'</div>'+(aviso ? '<p class="nota y-aviso">'+aviso+'</p>' : '')+
      '<div class="fila"><button class="grande b-oro" data-act="y-mic" data-foco>Jugar con el micrófono</button><button class="grande b-suave" data-act="y-boton">Jugar con el botón</button></div>'+
      '<p class="nota">El micrófono es el del aparato donde está abierta la página. Casi ninguna tele tiene: ahí se juega con el botón, o abrilo en el celular o la notebook.</p>');
  }
  function pedirMic(){
    var md = navigator.mediaDevices;
    if(!md || !md.getUserMedia){ intro('Este aparato no deja usar el micrófono desde el navegador. Jugá con el botón.'); return; }
    md.getUserMedia({audio:{echoCancellation:false, noiseSuppression:false, autoGainControl:false}}).then(function(s){
      if(pantalla !== 'grito'){ s.getTracks().forEach(function(t){ t.stop(); }); return; }
      flujo = s;
      var AC = window.AudioContext || window.webkitAudioContext;
      actx = new AC(); if(actx.resume) actx.resume();
      analizador = actx.createAnalyser(); analizador.fftSize = 1024;
      actx.createMediaStreamSource(s).connect(analizador);
      buf = new Uint8Array(analizador.fftSize);
      sinMic = false; empezarVuelta();
    }).catch(function(){ intro('No se pudo usar el micrófono: no hay uno conectado o no se dio el permiso. Jugá con el botón.'); });
  }
  function medir(){
    if(!analizador) return 0;
    analizador.getByteTimeDomainData(buf);
    var s = 0, i, v;
    for(i=0;i<buf.length;i++){ v = (buf[i] - 128) / 128; s += v*v; }
    return Math.sqrt(s / buf.length);
  }

  function generar(){
    while(J.hasta < J.x + 2600){
      var d = Math.min(1, J.hasta / 9000), largo = 320 + Math.random()*380 - d*120;
      J.tramos.push({x:J.hasta, w:largo});
      if(largo > 380 && Math.random() < 0.45 + d*0.35) J.bloques.push({x:J.hasta + largo*(0.4 + Math.random()*0.25), w:48, h:40 + Math.random()*(30 + d*40)});
      J.hasta += largo + 90 + Math.random()*(50 + d*80);
    }
    while(J.tramos.length && J.tramos[0].x + J.tramos[0].w < J.x - 900) J.tramos.shift();
    while(J.bloques.length && J.bloques[0].x + J.bloques[0].w < J.x - 900) J.bloques.shift();
  }
  function empezarVuelta(){
    var eq = (S.turno + vuelta) % 2; turno = eq;
    mostrar('<div class="y-top"><span class="y-eq">'+EQ[eq].e+' Turno de '+equipo(eq)+'</span><span class="y-dist" id="yDist">0 m</span></div>'+
      '<canvas id="yCv" class="y-cv" data-act="y-salto" aria-label="Pista del juego"></canvas>'+
      '<div class="fila y-ctl">'+(sinMic ? '<button class="grande b-oro" data-act="y-salto" data-foco>Saltar</button>' :
        '<button class="chico" data-act="y-menos">Menos sensible</button><span class="nota" id="ySens"></span><button class="chico" data-act="y-mas">Más sensible</button>')+'</div>');
    cv = document.getElementById('yCv'); if(!cv) return;
    cv.width = Math.max(320, cv.clientWidth || 1280); cv.height = Math.max(180, cv.clientHeight || 560);
    cx = cv.getContext && cv.getContext('2d');
    J = {x:0, y:PISO, vy:0, suelo:true, tramos:[{x:-600, w:1500}], bloques:[], hasta:900 + 110, vivo:true, largada:false, t:0};
    generar(); vol = 0; pedido = false; ultimo = 0; pintarSens();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(cuadro);
  }
  function pintarSens(){ var el = document.getElementById('ySens'); if(el) el.textContent = 'Sensibilidad ' + Math.round(sens*100) + '%'; }
  function pisoEn(x){
    var i, t, b, y = null;
    for(i=0;i<J.tramos.length;i++){ t = J.tramos[i]; if(x + 16 > t.x && x - 16 < t.x + t.w){ y = PISO; break; } }
    for(i=0;i<J.bloques.length;i++){ b = J.bloques[i]; if(x + 20 > b.x && x - 20 < b.x + b.w){ if(y === null || PISO - b.h < y) y = PISO - b.h; } }
    return y;
  }
  function paso(dt){
    var m = medir(); vol = Math.max(m, vol * 0.86);
    var camina = sinMic ? true : vol > u1(), salta = sinMic ? pedido : vol > u2(), i, b;
    pedido = false;
    if(camina || salta) J.largada = true;
    if(J.suelo && salta){
      var f = sinMic ? 0.55 : Math.max(0, Math.min(1, (vol - u2()) / (u2()*1.5)));
      J.vy = -(580 + f*250); J.suelo = false; bip(520 + f*300, 0.08);
    }
    var vx = (J.y > PISO + 4) ? 0 : ((camina || !J.suelo) ? VX : 0), nx = J.x + vx*dt;
    for(i=0;i<J.bloques.length;i++){
      b = J.bloques[i];
      if(J.y > PISO - b.h + 2 && J.x + 22 <= b.x + 1 && nx + 22 > b.x) nx = b.x - 22;   /* choca de costado: hay que saltarlo */
    }
    var antes = J.y; J.x = nx;
    if(!J.suelo){ J.vy += GRAV*dt; J.y += J.vy*dt; }
    var p = pisoEn(J.x);
    if(J.suelo){ if(p === null || p > J.y + 1){ J.suelo = false; J.vy = 0; } else J.y = p; }
    else if(J.vy >= 0 && p !== null && antes <= p + 1 && J.y >= p){ J.y = p; J.vy = 0; J.suelo = true; }
    generar();
    if(J.y > H + 120) J.vivo = false;
  }
  function dibujar(){
    if(!cx) return;
    var e = cv.height / H, ancho = cv.width / e, cam = J.x - ancho*0.28, i, t, b, x;
    cx.setTransform(e,0,0,e,0,0);
    cx.fillStyle = '#0e1b3a'; cx.fillRect(0,0,ancho,H);
    cx.fillStyle = 'rgba(238,242,255,0.5)';
    for(i=0;i<40;i++){ x = ((i*397 - cam*0.15) % (ancho+40) + ancho + 40) % (ancho+40) - 20; cx.fillRect(x, (i*83) % 330 + 10, 3, 3); }
    for(i=0;i<J.tramos.length;i++){ t = J.tramos[i]; cx.fillStyle = '#17285a'; cx.fillRect(t.x - cam, PISO, t.w, H - PISO); cx.fillStyle = '#7fe0b0'; cx.fillRect(t.x - cam, PISO, t.w, 10); }
    for(i=0;i<J.bloques.length;i++){ b = J.bloques[i]; cx.fillStyle = '#c23b2e'; cx.fillRect(b.x - cam, PISO - b.h, b.w, b.h); cx.fillStyle = '#ffd166'; cx.fillRect(b.x - cam + b.w/2 - 4, PISO - b.h, 8, b.h); cx.fillRect(b.x - cam, PISO - b.h/2 - 4, b.w, 8); }
    cx.save(); cx.translate(J.x - cam, J.y - 6); cx.scale(-1, 1);   /* los emojis miran a la izquierda: se dan vuelta */
    cx.font = '60px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'bottom'; cx.fillStyle = '#fff'; cx.fillText(PJS[pj], 0, 0); cx.restore();
    if(!sinMic){   /* medidor de volumen con las dos marcas */
      var mx = ancho - 60, alto = 300, y0 = 60, tope = u2()*2.6, n = Math.min(1, vol / tope);
      cx.fillStyle = 'rgba(238,242,255,0.15)'; cx.fillRect(mx, y0, 26, alto);
      cx.fillStyle = vol > u2() ? '#ffd166' : (vol > u1() ? '#7fe0b0' : '#8a94b8'); cx.fillRect(mx, y0 + alto*(1-n), 26, alto*n);
      cx.fillStyle = '#eef2ff'; cx.font = '18px sans-serif'; cx.textAlign = 'right'; cx.textBaseline = 'middle';
      cx.fillRect(mx - 8, y0 + alto*(1 - u1()/tope), 42, 2); cx.fillText('camina', mx - 14, y0 + alto*(1 - u1()/tope));
      cx.fillRect(mx - 8, y0 + alto*(1 - u2()/tope), 42, 2); cx.fillText('salta', mx - 14, y0 + alto*(1 - u2()/tope));
    }
    if(!J.largada){ cx.fillStyle = '#ffd166'; cx.font = '600 40px sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(sinMic ? 'Apretá Saltar para arrancar' : '¡Hagan ruido para arrancar!', ancho/2, 150); }
  }
  function metros(){ return Math.max(0, Math.round(J.x / 50)); }
  function cuadro(ts){
    if(pantalla !== 'grito' || !J){ return; }
    var dt = ultimo ? Math.min(0.033, (ts - ultimo)/1000) : 0.016; ultimo = ts;
    if(sinMic && !J.largada && !pedido){ dibujar(); raf = requestAnimationFrame(cuadro); return; }
    paso(dt); dibujar();
    var el = document.getElementById('yDist'); if(el) el.textContent = metros() + ' m';
    if(J.vivo) raf = requestAnimationFrame(cuadro); else finVuelta();
  }
  function finVuelta(){
    var m = metros(); marcas[vuelta] = {eq:turno, m:m}; bip(180, 0.5);
    if(vuelta === 0){
      vuelta = 1;
      mostrar('<div class="emoG">'+PJS[pj]+'</div><h2>'+equipo(turno)+': '+m+' metros</h2><div class="fila"><button class="grande b-oro" data-act="y-sig" data-foco>Ahora juegan '+equipo(1 - turno)+'</button></div>');
    } else {
      var a = marcas[0], b = marcas[1], gana = a.m === b.m ? -1 : (a.m > b.m ? a.eq : b.eq);
      if(gana >= 0) sumar(gana, 1);
      vuelta = 0; pasarTurno();
      mostrar('<div class="emoG">'+(gana >= 0 ? '🏆' : '🤝')+'</div><h2>'+(gana >= 0 ? 'Punto para '+equipo(gana) : 'Empate, nadie suma')+'</h2>'+
        '<p class="nota">'+equipo(a.eq)+': '+a.m+' m · '+equipo(b.eq)+': '+b.m+' m</p><div class="fila"><button class="grande b-oro" data-act="y-sig" data-foco>Otra vuelta</button><button class="grande b-suave" data-act="y-cambiar">Cambiar personaje</button></div>');
    }
  }

  window.gritoAbrir = function(){ vuelta = 0; marcas = []; intro(''); };
  window.gritoCerrar = function(){
    cancelAnimationFrame(raf); J = null;
    if(flujo){ flujo.getTracks().forEach(function(t){ t.stop(); }); flujo = null; }
    if(actx && actx.close){ try{ actx.close(); }catch(e){} } actx = null; analizador = null;
  };
  window.gritoClick = function(a, b){
    if(a === 'y-pj'){ pj = +b.getAttribute('data-i') || 0; guardar(); intro(''); }
    else if(a === 'y-mic'){ if(analizador){ sinMic = false; empezarVuelta(); } else pedirMic(); }
    else if(a === 'y-boton'){ sinMic = true; empezarVuelta(); }
    else if(a === 'y-salto'){ if(sinMic) pedido = true; }
    else if(a === 'y-sig'){ empezarVuelta(); }
    else if(a === 'y-cambiar'){ intro(''); }
    else if(a === 'y-mas' || a === 'y-menos'){ sens = Math.max(0.3, Math.min(4, sens * (a === 'y-mas' ? 1.3 : 1/1.3))); guardar(); pintarSens(); }
  };
  document.addEventListener('keydown', function(ev){
    if(pantalla === 'grito' && J && sinMic && (ev.keyCode === 32 || ev.keyCode === 38)){ pedido = true; ev.preventDefault(); }
  });
  window.GRITO = { estado: function(){ return J; }, vol: function(){ return vol; } };
})();
