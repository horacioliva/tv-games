# Nochebuena en juego

Juegos familiares para jugar en la tele con un solo control. Dos equipos (Renos y Duendes) y marcador siempre visible.

- `index.html`: la página completa, con el motor de los juegos y todo el contenido de la versión argentina.
- `compartir.html`: la página que abre el celular al escanear el QR de la pantalla del ganador; arma la imagen del resultado para compartir.
- `lib/qrcode.js`: generador de códigos QR (qrcode-generator 1.4.4, licencia MIT), copiado tal cual.
- `analitica.js`: Google Analytics 4; el ID de medición se pega ahí. Vacío, no mide.
- `infragantoku.js` y `infragantoku-niveles.js`: "Infragantoku", lógica tipo sudoku para descubrir al culpable. Los 40 niveles se regeneran con `node herramientas/generar-infragantoku.js`.
- `grito.js`: "Gritá y saltá", el personaje que avanza y salta con el micrófono (o con el botón).
- `siete.js`: el juego de cartas individual "Siete y me planto" (mazo, turnos y pantalla).
- `lang/es-ES.js`, `lang/pt-BR.js`, `lang/en-US.js`: contenido de España, Brasil y Estados Unidos.

No tiene dependencias ni paso de build. Para probarlo, serví la carpeta con cualquier servidor estático (por ejemplo `npx serve .`) y abrí `index.html`.

Los seis juegos más nuevos (El número justo, Memotest, Completá el refrán, Encontrá al distinto, Ordenalo y Estatuas) existen solo en la versión argentina por ahora.
