# Activar el panel y el punto de encuentro en vivo (una sola vez, unos 5 minutos)

Conviene hacerlo desde una computadora, con la misma cuenta de Google dueña de la planilla.

1. Entrá a https://script.new
2. Borrá lo que aparece y pegá todo el contenido de [`google/Codigo.gs`](google/Codigo.gs).
3. En la línea `const CLAVE = "CAMBIAR";` poné tu clave (8 caracteres o más). Guardá con Ctrl+S.
4. Arriba elegí la función **autorizar** y tocá **Ejecutar**. Google pide permisos: elegí tu cuenta, **Configuración avanzada**, **Ir a… (no seguro)**, **Permitir**. Ese aviso sale porque el código es tuyo y Google no lo revisó.
5. **Implementar** → **Nueva implementación** → engranaje → **Aplicación web**. Ejecutar como: **Yo**. Quién tiene acceso: **Cualquier persona**. Tocá **Implementar**.
6. Copiá la URL que termina en `/exec` y pegala en la planilla: hoja **Ajustes**, fila **panel_url**, columna **valor**.

Listo: `panel.html` te pide la clave y guarda con un toque.

- La clave queda solo en tu proyecto de Google. No la escribas en la planilla ni en GitHub.
- Para cambiar la clave: editá el código y después **Implementar** → **Administrar implementaciones** → lápiz → Versión: **Nueva versión**. La URL no cambia.
- El código general de los coordinadores va en `CLAVE_COORDINADORES` (8 o más). Solo permite marcar el punto de encuentro.

## Ya lo tenías activado: pasar a la versión nueva ("Ya llegué" y pedidos de ayuda)

1. Entrá a https://script.google.com y abrí tu proyecto del mapa.
2. Borrá todo y pegá el contenido nuevo de [`google/Codigo.gs`](google/Codigo.gs).
3. Poné tu clave en `CLAVE` y el código general en `CLAVE_COORDINADORES`, siempre entre comillas. Guardá con Ctrl+S.
4. Elegí la función **autorizar** y tocá **Ejecutar**. Se crea sola la planilla privada "Mapa Club Camboriú · Registro (privado)" en tu Drive. No la compartas.
5. **Implementar** → **Administrar implementaciones** → lápiz → Versión: **Nueva versión** → **Implementar**. No hagas una implementación nueva: así la URL no cambia.

"Ya llegué" aparece solo en el mapa cuando hay un punto marcado. Los totales se ven en `panel.html`, con tu clave.
