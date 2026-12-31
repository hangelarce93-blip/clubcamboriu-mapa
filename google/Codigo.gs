/* Mapa Club Camboriú: guarda en la planilla lo que se carga desde el panel.
   1) Cambiá la CLAVE.  2) Implementar > Nueva implementación > Aplicación web
      (Ejecutar como: Yo · Quién tiene acceso: Cualquier persona).
   3) Pegá la URL que termina en /exec en la hoja Ajustes, fila panel_url. */
const CLAVE = "CAMBIAR";            // TU clave: 8 caracteres o más. No se la pases a nadie
const CLAVE_COORDINADORES = "";     // el código general de los coordinadores (8 o más): solo permite marcar el punto de encuentro

const PLANILLA = "17Hp-bz3O7dcwHQM5Huu56IZsSxCaHf9vVAIvOE6-RkE";
const CARPETA_FOTOS = "Mapa Club Camboriú · Fotos";

function doGet() { return salida({ok: true, listo: CLAVE.length >= 8, version: 2}); }

function doPost(e) {
  const candado = LockService.getScriptLock();
  try {
    const d = JSON.parse(e.postData.contents);
    if (CLAVE.length < 8) throw new Error("Falta poner la clave en el código (8 caracteres o más).");
    if (d.accion === "llegue") return salida(anotarLlegada(d, candado));      // estas dos las usa la gente, sin clave
    if (d.accion === "ayuda") return salida(anotarAyuda(d, candado));
    const total = d.clave === CLAVE;
    const coord = total || (CLAVE_COORDINADORES.length >= 8 && d.clave === CLAVE_COORDINADORES);
    if (!coord) { Utilities.sleep(1500); throw new Error("Clave incorrecta."); }
    candado.waitLock(15000);
    if (d.accion === "punto") return salida(guardarFila("Encuentro", d.datos, ["nombre", "nota", "lat", "lng", "ts", "vence"]));
    if (d.accion === "quitarPunto") return salida(borrarFila("Encuentro", d.id));
    if (!total) throw new Error("Esta clave solo permite marcar el punto de encuentro.");
    if (d.accion === "probar") return salida({ok: true});
    if (d.accion === "registro") return salida(leerRegistro());
    if (d.accion === "lugar") {
      if (d.foto) d.datos.foto = guardarFoto(d.foto, d.datos.nombre);
      return salida(guardarFila("Lugares", d.datos, ["nombre", "categoria", "icono", "ubicacion", "beneficio", "recomienda", "horario", "info", "pulsera", "visible", "ejemplo", "foto"]));
    }
    if (d.accion === "borrarLugar") return salida(borrarFila("Lugares", d.id));
    if (d.accion === "link") return salida({ok: true, link: abrirLink(d.link)});
    throw new Error("Acción desconocida.");
  } catch (err) {
    return salida({ok: false, error: String(err.message || err)});
  } finally {
    candado.releaseLock();
  }
}

/* ---- Quiénes llegaron y pedidos de ayuda: van a una planilla PRIVADA aparte, que se crea sola en tu Drive ---- */
const REGISTRO = "Mapa Club Camboriú · Registro (privado)";
const HOJAS_REGISTRO = {
  Llegadas: ["fecha", "punto", "salida", "grupo", "cuantos", "celular"],
  Ayuda: ["fecha", "nombre", "motivo", "ubicacion", "coordinador"]
};

function registro(hoja) {
  const p = PropertiesService.getScriptProperties();
  const id = p.getProperty("REGISTRO");
  let libro;
  if (id) libro = SpreadsheetApp.openById(id);
  else {
    libro = SpreadsheetApp.create(REGISTRO);
    p.setProperty("REGISTRO", libro.getId());
  }
  let h = libro.getSheetByName(hoja);
  if (!h) { h = libro.insertSheet(hoja); h.appendRow(HOJAS_REGISTRO[hoja]); }
  return h;
}

/* Para que nadie llene la planilla de basura: tope de pedidos por minuto */
function frenar(que, tope) {
  const c = CacheService.getScriptCache(), k = que + Math.floor(Date.now() / 60000), n = Number(c.get(k) || 0) + 1;
  c.put(k, String(n), 120);
  if (n > tope) throw new Error("Hay muchos pedidos juntos. Probá de nuevo en un minuto.");
}
function texto(v, largo) { return String(v === undefined || v === null ? "" : v).replace(/[\r\n\t]+/g, " ").trim().replace(/^[=+@-]+/, "").slice(0, largo); }
function ahora() { return Utilities.formatDate(new Date(), "America/Sao_Paulo", "yyyy-MM-dd HH:mm"); }
function agregar(h, fila, donde) {
  const n = donde || h.getLastRow() + 1;
  if (n > h.getMaxRows()) h.insertRowsAfter(h.getMaxRows(), 200);
  const r = h.getRange(n, 1, 1, fila.length);
  r.setNumberFormat("@"); r.setValues([fila]); SpreadsheetApp.flush();
}

function anotarLlegada(d, candado) {
  const grupo = texto(d.grupo, 40), cuantos = Math.round(Number(d.cuantos)), celular = texto(d.celular, 40);
  if (!grupo) throw new Error("Escribí el nombre del grupo.");
  if (!(cuantos >= 1 && cuantos <= 60)) throw new Error("Poné cuántos son, de 1 a 60.");
  if (!celular) throw new Error("No se pudo guardar. Recargá el mapa.");
  candado.waitLock(20000);
  frenar("llegue", 120);
  const t = abrir("Encuentro"), col = function (k) { return t.cab.indexOf(k); };
  const p = t.v.slice(1).filter(function (f) { return f[t.id] && f[t.id] === String(d.punto) && Number(f[col("vence")]) > Date.now(); })[0];
  if (!p) throw new Error("Ese punto de encuentro ya no está activo.");
  const punto = p[t.id] + "-" + p[col("ts")], h = registro("Llegadas"), v = h.getDataRange().getDisplayValues();
  let fila = 0;                                     // si el mismo celular corrige, se reemplaza y no se cuenta dos veces
  for (let i = 1; i < v.length; i++) if (v[i][1] === punto && v[i][5] === celular) fila = i + 1;
  agregar(h, [ahora(), punto, texto(p[col("nombre")] + (p[col("nota")] ? ": " + p[col("nota")] : ""), 120), grupo, String(cuantos), celular], fila);
  return {ok: true};
}

function anotarAyuda(d, candado) {
  const lat = Number(d.lat), lng = Number(d.lng), hay = d.lat !== undefined && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  candado.waitLock(20000);
  frenar("ayuda", 40);
  agregar(registro("Ayuda"), [ahora(), texto(d.nombre, 40) || "Sin nombre", texto(d.motivo, 60), hay ? lat.toFixed(6) + ", " + lng.toFixed(6) : "", texto(d.coordinador, 40)]);
  return {ok: true};
}

function leerRegistro() {
  const leer = function (n) {
    const v = registro(n).getDataRange().getDisplayValues();
    return v.slice(1).slice(-600).map(function (f) { const o = {}; v[0].forEach(function (k, i) { if (k !== "celular") o[k] = f[i]; }); return o; });
  };
  const r = {ok: true, llegadas: leer("Llegadas"), ayuda: leer("Ayuda")};
  r.planilla = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty("REGISTRO")).getUrl();
  return r;
}

function salida(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function abrir(nombre) {
  const h = SpreadsheetApp.openById(PLANILLA).getSheetByName(nombre);
  const v = h.getDataRange().getDisplayValues();
  const cab = v[0].map(function (x) { return x.trim().toLowerCase(); });
  return {h: h, v: v, cab: cab, id: cab.indexOf("id")};
}

function guardarFila(nombre, datos, permitidos) {
  const t = abrir(nombre);
  const id = String(datos.id || "L" + Date.now().toString(36));
  let fila = -1;
  for (let i = 1; i < t.v.length; i++) if (t.v[i][t.id] === id) fila = i;
  if (fila < 0) {                                   // primera fila vacía
    fila = 1;
    while (fila < t.v.length && t.v[fila].some(function (x) { return x !== ""; })) fila++;
    if (fila >= t.h.getMaxRows()) t.h.insertRowsAfter(t.h.getMaxRows(), 20);
  }
  const vieja = t.v[fila] || [];
  const nueva = t.cab.map(function (k, i) {
    if (k === "id") return id;
    if (permitidos.indexOf(k) < 0 || datos[k] === undefined) return vieja[i] || "";
    return String(datos[k]).slice(0, 1000).replace(/^[=+]+/, "");   // nunca se guarda como fórmula
  });
  const r = t.h.getRange(fila + 1, 1, 1, nueva.length);
  r.setNumberFormat("@");
  r.setValues([nueva]);
  SpreadsheetApp.flush();
  return {ok: true, id: id};
}

function borrarFila(nombre, id) {
  const t = abrir(nombre);
  for (let i = t.v.length - 1; i > 0; i--) if (id && t.v[i][t.id] === String(id)) t.h.getRange(i + 1, 1, 1, t.cab.length).clearContent();
  SpreadsheetApp.flush();
  return {ok: true};
}

function guardarFoto(dato, nombre) {
  const m = String(dato).match(/^data:image\/jpeg;base64,([A-Za-z0-9+\/=]+)$/);
  if (!m || m[1].length > 1500000) throw new Error("La foto no es válida.");
  const c = DriveApp.getFoldersByName(CARPETA_FOTOS);
  const carpeta = c.hasNext() ? c.next() : DriveApp.createFolder(CARPETA_FOTOS);
  const f = carpeta.createFile(Utilities.newBlob(Utilities.base64Decode(m[1]), "image/jpeg", (nombre || "foto") + ".jpg"));
  f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return "https://lh3.googleusercontent.com/d/" + f.getId() + "=w800";
}

/* Links cortos de "Compartir" de Google Maps */
function abrirLink(link) {
  let u = String(link);
  for (let i = 0; i < 4; i++) {
    if (!/^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.|maps\.)?google\.com\/maps)/.test(u)) break;
    if (/!3d-?\d|@-?\d/.test(u)) return u;
    const r = UrlFetchApp.fetch(u, {followRedirects: false, muteHttpExceptions: true}), h = r.getHeaders();
    const sig = h.Location || h.location;
    if (!sig) break;
    u = sig;
  }
  return u;
}

/* Ejecutala una vez desde el editor para dar los permisos */
function autorizar() { abrir("Lugares"); registro("Llegadas"); registro("Ayuda"); DriveApp.getRootFolder(); UrlFetchApp.fetch("https://www.google.com", {muteHttpExceptions: true}); }
