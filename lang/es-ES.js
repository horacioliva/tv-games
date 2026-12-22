/* Español (España). Parte del contenido de es-AR, cambia el vocabulario y trae lo propio:
   interfaz en "vosotros", canciones, títulos de películas y la categoría España de la trivia. */
window.LANG_PACKS = window.LANG_PACKS || {};
window.LANG_PACKS['es-ES'] = function (base) {
  var CAMBIOS = [['La banana','El plátano'],['Banana','Plátano'],['Frutilla','Fresa'],['La frutilla','La fresa'],['Ananá','Piña'],['Pochoclo','Palomitas'],['pochoclo','palomitas'],
    ['Colectivo','Autobús'],['Vaquita de San Antonio','Mariquita'],['Autobomba','Camión de bomberos'],['Torta','Tarta'],['torta','tarta'],['Dona','Dónut'],
    ['Vuelta al mundo','Noria'],['Hongo','Seta'],['Manejar','Conducir'],['Marcas de autos','Marcas de coches'],['el auto','el coche'],['celular','móvil'],
    ['pan dulce','turrón'],['quemar el asado','quemar la paella'],['estacionó','aparcó'],['Andar en bici','Montar en bici'],['Sacar una foto','Hacer una foto'],
    ['Sacarse una selfie','Hacerse un selfi'],['Armar el arbolito','Montar el árbol'],['plomero','fontanero'],['Mi pobre angelito','Solo en casa'],['el nene','el niño'],
    ['gaseosa','refresco'],['cancha','campo'],['Tomar mate','Tomar un chocolate caliente'],['Soplar las velitas','Soplar las velas'],['los chicos','los niños'],
    ['Para los más chicos','Para los más pequeños'],['Pasto y agua','Hierba y agua'],['esconder los turrones','esconder los polvorones'],['cucurucho','cucurucho'],['Pelota de fútbol','Balón de fútbol'],['Vive en la heladera','Vive en la nevera'],['afuera','fuera'],['Es más chica','Es más pequeña'],['Es chico','Es pequeño'],['Se va achicando','Se va haciendo pequeña'],['Tiene cierres','Tiene cremalleras'],['Hace tic tac','Hace tictac'],['Dicen que abrirlo adentro','Dicen que abrirlo dentro de casa'],['Adentro puede','Dentro puede']];
  var txt = JSON.stringify({ mimica: base.mimica, imagen: base.imagen, vf: base.vf, quien: base.quien, prefer: base.prefer, cats: base.cats, tabu: base.tabu, trivia: base.trivia, caja: base.caja });
  CAMBIOS.forEach(function (c) { txt = txt.split(c[0]).join(c[1]); });
  var d = JSON.parse(txt);

  d.vf = d.vf.map(function (x) {
    return x[0].indexOf('bandera argentina') >= 0 ? ['La Sagrada Familia está en Madrid.', false, 'está en Barcelona.'] : x;
  });
  var cine = d.trivia.cine;
  cine.q[cine.q.length - 1] = ['¿Qué grupo cantaba "Chica de ayer"?', 'Nacha Pop', 'Hombres G', 'Mecano', 'Los Secretos'];
  d.trivia = {
    navidad: d.trivia.navidad, chicos: d.trivia.chicos, mundo: d.trivia.mundo,
    local: { t: '🇪🇸 España', s: '', q: [
      ['¿Cuántas comunidades autónomas tiene España?','17','15','19','21'],
      ['¿En qué ciudad está la Sagrada Familia?','Barcelona','Madrid','Sevilla','Valencia'],
      ['¿Quién escribió "Don Quijote de la Mancha"?','Miguel de Cervantes','Lope de Vega','Federico García Lorca','Benito Pérez Galdós'],
      ['¿En qué año ganó España su primer Mundial de fútbol masculino?','2010','2008','2012','1982'],
      ['¿Cuál es la montaña más alta de España?','El Teide','El Mulhacén','El Aneto','El Naranjo de Bulnes'],
      ['¿Qué se come en Nochevieja al ritmo de las campanadas?','Doce uvas','Doce aceitunas','Siete lentejas','Tres polvorones'],
      ['¿En qué ciudad está la Alhambra?','Granada','Córdoba','Sevilla','Toledo'],
      ['¿Qué pintor malagueño pintó el "Guernica"?','Pablo Picasso','Salvador Dalí','Joan Miró','Diego Velázquez'],
      ['¿En qué ciudad se celebran los Sanfermines?','Pamplona','Bilbao','Zaragoza','Logroño'],
      ['¿Cuál es el río más largo de la península ibérica?','El Tajo','El Ebro','El Duero','El Guadalquivir'],
      ['¿Qué fiesta valenciana quema sus monumentos en marzo?','Las Fallas','La Tomatina','La Feria de Abril','Las Hogueras de San Juan'],
      ['¿En qué museo de Madrid están "Las Meninas"?','El Prado','El Reina Sofía','El Thyssen','El Guggenheim']] },
    cine: cine
  };

  d.nome = 'Español (España)';
  d.teams = ['Renos', 'Duendes'];
  d.pelis = ['El Rey León','Frozen','Buscando a Nemo','Toy Story','Spider-Man','Titanic','Parque Jurásico','Los Cazafantasmas','Harry Potter','Up','Ratatouille','WALL-E','Kung Fu Panda','Aladdín','La Sirenita','Charlie y la fábrica de chocolate','Piratas del Caribe','Batman','Coco','Cars','E.T.','King Kong','Happy Feet','Bob Esponja','Blancanieves','Dumbo','Pinocho','Shrek','Solo en casa','Tiburón','Del revés','Cómo entrenar a tu dragón','Polar Express','El Señor de los Anillos','La guerra de las galaxias','La telaraña de Carlota'];
  d.songs = ['Cumpleaños feliz','El patio de mi casa','La cucaracha','Los peces en el río','Campana sobre campana','Baby Shark','Despacito','Macarena','Aserejé','La bamba','Eres tú','Resistiré','Mediterráneo','La chica de ayer','Sufre mamón','Vivir así es morir de amor','Y viva España','Paquito el chocolatero','Un elefante se balanceaba','Susanita tiene un ratón','Noche de paz','Feliz Navidad','El tamborilero','Mi burrito sabanero','¡Suéltalo! (Frozen)','Hakuna Matata','We Will Rock You','Waka Waka','La marcha de Star Wars','La Pantera Rosa','Misión imposible','Los Simpson','Super Mario Bros','Harry Potter','Titanic','Bella ciao','Yellow Submarine','YMCA','Bohemian Rhapsody','Dancing Queen','Thriller','Eye of the Tiger','El himno de la Champions','La sintonía de Verano azul','Corazón partío','Entre dos aguas','Color esperanza','Sarandonga','La gallina Turuleta','Rocky'];

  var ui = JSON.parse(JSON.stringify(base.ui));
  ui.bajada = 'Dos equipos, un solo mando. Poned un niño en cada equipo y elegid un juego. Los puntos se suman solos y se pueden corregir arriba con + y −.';
  ui.aviso = 'Con el mando de la tele: apunta y pulsa OK.';
  ui.menu = 'Volver al menú';
  ui.nuevaConf = 'Se borran los puntos. Pulsa otra vez para confirmar';
  ui.n_back = 'Elegid quién adivina: se sienta de espaldas a la tele.';
  ui.n_ctrl = 'El otro equipo lleva el mando.';
  ui.n_cats = 'Sale una categoría. Decid todos los que podáis, de uno en uno y sin repetir. El otro equipo cuenta con el botón +1.';
  ui.got = '¡Acertó! +1';
  ui.tagExt = 'Con móviles';
  ui.qrNota = 'Escanea con el móvil para llevarte el resultado en una imagen lista para compartir.';
  ui.g.caja = ['La caja', 'Hay algo dentro. Arriesgad qué es; si nadie acierta, sale una pista cada vez. Con menos pistas, más puntos.'];
  ui.notaDesc = 'Suena un segundo de una canción. El primero que pulsa en su móvil, responde. Se abre en otra página.';
  ui.vale = 'Ahora vale {n}. ¡Gritad la respuesta!';
  ui.nadieSaco = 'Nadie la ha acertado';
  ui.senalen = '¡Señalad!';
  ui.voten = '¡Votad!';
  ui.g.tararea = ['Tararea la canción', 'Igual que la mímica, pero el equipo tararea la canción sin decir la letra.'];
  ui.g.trivia = ['Trivial por equipos', 'Cada equipo elige categoría y responde. Hay una categoría para los más pequeños.'];
  ui.g.cats = ['Categorías contrarreloj', 'Sale una categoría y el equipo dice todo lo que se le ocurra en 30 segundos.'];
  d.ui = ui;
  return d;
};
