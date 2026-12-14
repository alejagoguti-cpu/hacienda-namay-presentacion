# Tierra tejida · Aplicación para el pitch
[Versión privada](https://namay-tierra-tejida.buoyantglass129.chatgpt.site/)

Con Node 24 y esta rama completa, ejecuta `node reservas/local.mjs` desde la raíz y abre http://127.0.0.1:8787. Usa las imágenes y los catálogos existentes en docs. Pruebas con `node reservas/test.mjs`. El archivo namay-pruebas.sqlite se guarda en tu carpeta personal. El inventario local y el alojado son independientes.

En la versión alojada el servidor usa D1 con el esquema de drizzle. La compilación privada incrusta el contenido de web, las imágenes y los catálogos en la constante files del Worker. GitHub Pages conserva la presentación anterior.

Usa datos ficticios. Cada reserva bloquea las noches desde llegada hasta la víspera de salida. El código privado permite consultar y cancelar. El límite provisional de dos huéspedes por habitación requiere validación con la hacienda. No hay integración con el inventario comercial, cobros o correos.
