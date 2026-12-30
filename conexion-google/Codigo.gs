/* Conector de Shanti con Google. Se pega en script.google.com. Para ensayar sirve cualquier cuenta; la definitiva es la de Shanti. Pasos en README.md */
var ZONA = 'America/Bogota';
var DIAS_MINIMOS = 2;
// Servicio: [minutos, precio]. Si cambias precios o servicios en datos.js, cámbialos aquí también.
var SERVICIOS = {
  "Circuito Renacer": [80, 285000],
  "Circuito Termal": [80, 299000],
  "Chorros de Sensación": [60, 360000],
  "Terapia Zen": [60, 375000],
  "Ritual Ancestral": [120, 445000],
  "Ritual de la Montaña": [180, 539000],
  "Limpieza facial profunda": [60, 150000],
  "Limpieza facial": [40, 100000],
  "Terapia de percusión": [60, 160000],
  "Masaje infantil": [45, 100000]
};
var COL = ['Código', 'Recibida', 'Estado', 'Servicio', 'Fecha', 'Hora', 'Minutos', 'Precio', 'Nombre', 'Celular', 'Correo', 'Lugar', 'Bono', 'Notas', 'Evento'];

/* Ejecuta esta función UNA vez. Crea la hoja en Drive, el calendario "Shanti - Reservas" y activa los cambios de estado. */
function instalar() {
  var p = PropertiesService.getScriptProperties();
  if (p.getProperty('hoja')) { Logger.log('Ya estaba instalado: ' + libro().getUrl()); return; }
  var l = SpreadsheetApp.create('Shanti - Reservas y mensajes');
  l.setSpreadsheetTimeZone(ZONA);
  var r = l.getSheets()[0].setName('Reservas');
  r.getRange('A:O').setNumberFormat('@'); r.appendRow(COL); r.setFrozenRows(1);
  r.getRange('C2:C').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Por confirmar', 'Confirmada', 'Atendida', 'Cancelada'], true).build());
  var m = l.insertSheet('Mensajes'); m.getRange('A:F').setNumberFormat('@'); m.appendRow(['Recibido', 'Estado', 'Motivo', 'Nombre', 'Contacto', 'Mensaje']); m.setFrozenRows(1);
  var a = l.insertSheet('Horario'); a.getRange('A:B').setNumberFormat('@');
  a.getRange(1, 1, 7, 2).setValues([['Días que atienden (0 domingo a 6 sábado)', '0,1,2,3,4,5,6'], ['Abren', '09:00'], ['Cierran', '18:00'], ['Una hora de inicio cada (minutos)', '60'], ['Minutos entre citas', '30'], ['Reservas al mismo tiempo', '1'], ['Fechas cerradas (2027-01-01, separadas por coma)', '']]);
  p.setProperty('calendario', CalendarApp.createCalendar('Shanti - Reservas', { timeZone: ZONA }).getId());
  p.setProperty('hoja', l.getId());
  ScriptApp.newTrigger('alEditar').forSpreadsheet(l).onEdit().create();
  MailApp.getRemainingDailyQuota();
  Logger.log('Listo. Tu hoja: ' + l.getUrl());
}
/* Calendario propio del spa, separado de las citas personales */
function calendario() { return CalendarApp.getCalendarById(PropertiesService.getScriptProperties().getProperty('calendario')); }
function libro() { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('hoja')); }
function horario() {
  var v = libro().getSheetByName('Horario').getRange(1, 2, 7, 1).getDisplayValues().map(function (x) { return x[0].trim(); });
  return { dias: v[0].split(',').map(Number), abre: aMin(v[1]), cierra: aMin(v[2]), cada: +v[3] || 60, pausa: +v[4] || 0, cupos: +v[5] || 1, cerrados: v[6].split(',').map(function (x) { return x.trim(); }) };
}
function aMin(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }
function hhmm(m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + m % 60).slice(-2); }
function momento(fecha, m) { return Utilities.parseDate(fecha + ' ' + hhmm(m), ZONA, 'yyyy-MM-dd HH:mm'); }
function primerDia() { return Utilities.formatDate(new Date(Date.now() + DIAS_MINIMOS * 864e5), ZONA, 'yyyy-MM-dd'); }

/* Horas libres: mira el calendario. Un evento de día completo cierra el día entero. */
function horasLibres(fecha, minutos) {
  if (!/^\d{4}-\d\d-\d\d$/.test(fecha) || fecha < primerDia() || !(minutos > 0 && minutos <= 600)) return [];
  var h = horario(), p = fecha.split('-').map(Number), dia = new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay();
  if (h.dias.indexOf(dia) < 0 || h.cerrados.indexOf(fecha) >= 0) return [];
  var ev = calendario().getEvents(momento(fecha, 0), momento(fecha, 1439));
  if (ev.some(function (e) { return e.isAllDayEvent(); })) return [];
  var r = [];
  for (var t = h.abre; t + minutos <= h.cierra; t += h.cada) {
    var a = momento(fecha, t).getTime() - h.pausa * 6e4, b = momento(fecha, t + minutos).getTime() + h.pausa * 6e4;
    var n = ev.filter(function (e) { return e.getStartTime().getTime() < b && e.getEndTime().getTime() > a; }).length;
    if (n < h.cupos) r.push(t);
  }
  return r;
}
function responde(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet(e) {
  try { return responde({ ok: true, horas: horasLibres(String(e.parameter.fecha || ''), +e.parameter.minutos) }); }
  catch (x) { return responde({ ok: false, error: 'fallo' }); }
}
/* Texto seguro: recorta y evita que la hoja lo tome como fórmula */
function txt(v, n) { v = String(v == null ? '' : v).slice(0, n || 200); return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }

function doPost(e) {
  var candado = LockService.getScriptLock();
  try {
    candado.waitLock(20000);
    var d = JSON.parse(e.postData.contents), ahora = Utilities.formatDate(new Date(), ZONA, 'yyyy-MM-dd HH:mm'), yo = Session.getEffectiveUser().getEmail();
    if (d.tipo === 'mensaje') {
      if (!d.texto || !d.nombre || !d.contacto) return responde({ ok: false, error: 'datos' });
      libro().getSheetByName('Mensajes').appendRow([ahora, 'Nuevo', txt(d.clase, 40), txt(d.nombre, 80), txt(d.contacto, 120), txt(d.texto, 1000)]);
      avisa(yo, 'Shanti: ' + txt(d.clase, 40), d.nombre + ' (' + d.contacto + ')\n\n' + txt(d.texto, 1000));
      return responde({ ok: true });
    }
    var s = SERVICIOS[d.servicio];
    if (d.tipo !== 'reserva' || !s || !d.nombre || String(d.celular || '').replace(/\D/g, '').length < 10) return responde({ ok: false, error: 'datos' });
    if (horasLibres(String(d.fecha), s[0]).indexOf(d.ini) < 0) return responde({ ok: false, error: 'ocupado' });
    var cod = 'S' + Utilities.getUuid().slice(0, 6).toUpperCase(), lugar = txt(d.donde, 60) + (d.zona ? ': ' + txt(d.zona, 140) : '');
    var ev = calendario().createEvent('POR CONFIRMAR: ' + d.servicio + ', ' + txt(d.nombre, 80), momento(d.fecha, d.ini), momento(d.fecha, d.ini + s[0]),
      { location: lugar, description: 'Código ' + cod + '\nCelular: ' + txt(d.celular, 20) + '\nNotas: ' + txt(d.notas, 400) + (d.bono ? '\nTiene bono' : '') });
    libro().getSheetByName('Reservas').appendRow([cod, ahora, 'Por confirmar', d.servicio, d.fecha, hhmm(d.ini), String(s[0]), String(s[1]), txt(d.nombre, 80), txt(d.celular, 20), txt(d.correo, 120), lugar, d.bono ? 'Sí' : 'No', txt(d.notas, 400), ev.getId()]);
    avisa(yo, 'Shanti: nueva reserva ' + d.fecha + ' ' + hhmm(d.ini), d.servicio + '\n' + d.nombre + ', ' + d.celular + '\n' + lugar + '\n\nConfírmala en la hoja: ' + libro().getUrl());
    return responde({ ok: true, codigo: cod });
  } catch (x) { console.error(x); return responde({ ok: false, error: 'fallo' }); }
  finally { candado.releaseLock(); }
}
/* Si el correo falla (por ejemplo, por el límite diario), la reserva igual queda guardada */
function avisa(para, asunto, cuerpo) { try { MailApp.sendEmail(para, asunto, cuerpo); } catch (x) { console.error(x); } }

/* Al cambiar el Estado en la hoja: Confirmada actualiza el calendario y escribe al cliente; Cancelada libera la hora. */
function alEditar(e) {
  var h = e.range.getSheet(); if (h.getName() !== 'Reservas' || e.range.getColumn() !== 3 || e.range.getRow() < 2 || e.range.getNumRows() > 1) return;
  var f = h.getRange(e.range.getRow(), 1, 1, COL.length).getDisplayValues()[0], ev = f[14] ? calendario().getEventById(f[14]) : null;
  if (f[2] === 'Confirmada') {
    if (ev) ev.setTitle(f[3] + ', ' + f[8]);
    if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f[10])) avisa(f[10], 'Tu reserva en Shanti está confirmada', 'Hola ' + f[8] + ',\n\nTe esperamos para tu ' + f[3] + ' el ' + f[4] + ' a las ' + f[5] + '.\nLugar: ' + f[11] + '\n\nLlega 15 minutos antes. Para cambios, avísanos mínimo 8 horas antes al WhatsApp 311 865 7230.\n\nShanti Spa');
  } else if (f[2] === 'Cancelada' && ev) { ev.deleteEvent(); h.getRange(e.range.getRow(), 15).setValue(''); }
}
