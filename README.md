# Sitio web de Shanti Spa

## Qué editar
Todo lo que cambia está en `datos.js`: precios, servicios, WhatsApp, bono y ubicación.

- Punto exacto del mapa: en Google Maps deja presionado el lugar, copia las coordenadas y pégalas en `puntoExacto`, entre comillas. Ejemplo de formato: `"latitud,longitud"`.
- Último tramo de la llegada (desvío, vereda, parqueadero): escríbelo entre comillas en `ultimoTramo`.
- Fotos: guárdalas en `img/` y agrégalas en `galeria`.

## Cómo publicarlo
1. En GitHub crea un repositorio, por ejemplo `shanti-web`. Puede ser privado.
2. Sube el contenido de esta carpeta, con `index.html` en la raíz.
3. En Cloudflare crea una cuenta gratis, entra a Pages y conecta ese repositorio.
4. Deja vacío el comando de compilación y publica. Te da una dirección para compartir.
5. Conecta el dominio propio desde la misma pantalla del proyecto.

Desde ahí, cada cambio que guardes en GitHub se publica solo.

## Mientras tanto, para probar en GitHub Pages
En el repositorio: Settings, Pages, rama `main`, carpeta raíz. Con cuenta gratis el repositorio tiene que ser público.
Úsalo solo para revisar: GitHub no permite usar Pages como hosting gratis de un negocio en línea.

## Conectar Google (Calendar, Drive y correo)
Para ensayar puede ser una cuenta personal. Para atender clientes, repite estos pasos con la cuenta de Shanti y cambia solo la dirección en `datos.js`.
1. Entra a script.google.com, crea un proyecto y pega `conexion-google/Codigo.gs`.
2. En la configuración del proyecto pon la zona horaria de Bogotá.
3. Ejecuta la función `instalar` una vez y acepta los permisos. Se crean la hoja "Shanti - Reservas y mensajes" en Drive y el calendario "Shanti - Reservas". Un evento de día completo en ese calendario cierra ese día.
4. En la pestaña Horario de esa hoja escribe los días y horas reales.
5. Implementa como aplicación web: que se ejecute como tú y con acceso para cualquier persona. Copia la dirección que termina en `/exec`.
6. Pega esa dirección entre comillas en `google`, dentro de `datos.js`.

Desde ahí las horas libres salen del calendario "Shanti - Reservas". Para confirmar o cancelar, cambia el Estado en la hoja: el calendario se actualiza y, si el cliente dejó correo, le llega la confirmación.
Los archivos `panel.js` y el enlace al panel solo funcionan en la versión de prueba de Claude.

## Códigos QR
En `qr/` están WhatsApp, Instagram y el bono. Usa los `.svg` para imprenta y los `.png` para redes.
Si cambia el número de WhatsApp hay que generar de nuevo los QR de WhatsApp y del bono.
