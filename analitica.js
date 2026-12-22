/* Medición de visitas con Google Analytics 4.
   Pegá el ID de medición (empieza con G-) entre las comillas. Vacío = no se mide nada.
   No se carga al abrir el archivo desde el disco ni en localhost, para no ensuciar los datos. */
(function(){
  var ID = 'G-D35MHP3GJF';
  window.medir = function(){};
  if(!ID || !/^https?:$/.test(location.protocol) || /^(localhost|127\.)/.test(location.hostname)) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', ID);
  var s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
  window.medir = function(nombre, datos){ try{ window.gtag('event', nombre, datos || {}); }catch(e){} };
})();
