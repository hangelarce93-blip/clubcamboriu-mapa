# Mapa Club Camboriú (propuesta)

- `index.html`: el mapa. `?coord` abre directo el panel del coordinador.
- `qr.html`: QR para que los pasajeros abran el mapa.
- `lugares.json`: lugares. `"demo": true` muestra la etiqueta EJEMPLO.
- `coordinadores.json`: `[{"nombre":"…","whatsapp":"55…"}]`; el primero recibe los pedidos de entrada.

## Activar el punto de encuentro en vivo (unos 10 minutos)

1. Entrá a https://console.firebase.google.com y creá un proyecto (sin Analytics).
2. **Authentication** → Comenzar → habilitá **Correo/contraseña**. En **Usuarios**, agregá
   `coordinador@clubcamboriu.app` y poné la clave que van a usar los coordinadores (8 caracteres o más).
3. **Realtime Database** → Crear base → modo bloqueado. En **Reglas**, pegá `reglas-firebase.json` y publicá.
4. **Configuración del proyecto** → Tus apps → ícono web `</>`: copiá `apiKey` y `databaseURL`.
5. Completá `config.js` con esos dos datos y el correo. (La `apiKey` web puede ser pública; la clave de coordinador no va en ningún archivo.)

## Límites

- Los pasajeros ven el punto con el mapa abierto (o al volver a abrirlo). No llega una notificación con el celular bloqueado.
- Quien tenga el link puede ver los puntos de encuentro.
