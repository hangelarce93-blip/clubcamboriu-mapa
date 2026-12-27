# Mapa Club Camboriú

| Página | Para qué |
|---|---|
| `index.html` | El mapa que ven los pasajeros |
| `panel.html` | Cargar, editar y borrar lugares desde el celular |
| `index.html?coord` | Marcar el punto de encuentro |
| `qr.html` | QR para imprimir, descargar o compartir. No cambia nunca |

Los datos están en la planilla de Google (el ID está en `config.js`). Sus hojas: Lugares, Anuncios (eventos con fecha), Categorias, Agenda, Encuentro, Coordinadores, Ajustes, Iconos y Ayuda.
Si Google no responde, el mapa usa la última copia guardada en el celular o `respaldo.json`.

- Activar el guardado con un toque: [ACTIVAR.md](ACTIVAR.md)
- El punto de encuentro se ve con el mapa abierto. No llega una notificación con el celular bloqueado.
- Datos de calles: OpenStreetMap y Overture Maps. Satélite: Esri.
