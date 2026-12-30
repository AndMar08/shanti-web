/* Panel de prueba. Solo se carga dentro de Claude: en el sitio publicado el control se lleva en Google Sheets y Calendar. */
{
const C = CONEXION, raiz = document.getElementById('panel');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const local = f => { const [a, m, d] = f.split('-').map(Number); return new Date(a, m - 1, d); };
const dia = (f, o = { weekday: 'long', day: 'numeric', month: 'long' }) => local(f).toLocaleDateString('es-CO', o);
const wa = (cel, t) => { const n = String(cel || '').replace(/\D/g, ''); return `https://wa.me/${n.length === 10 ? '57' + n : n}?text=${encodeURIComponent(t)}`; };
const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
let db, reservas = [], mensajes = [], ag = SHANTI.agenda, vista = 'reservas', filtro = 'Por confirmar', arrancado = false;
let lunes = new Date(); lunes.setDate(lunes.getDate() - (lunes.getDay() + 6) % 7);
raiz.innerHTML = `<div class="ancho"><div class="p-cab"><h2>Panel de Shanti</h2><a class="enlace" href="#inicio">Volver a la página</a></div>
<div class="p-tabs" role="tablist"><button role="tab" data-t="reservas"></button><button role="tab" data-t="agenda">Agenda</button><button role="tab" data-t="mensajes"></button><button role="tab" data-t="ajustes">Horario</button></div><p id="pAviso" role="status"></p><div id="pCont"><p>Cargando…</p></div></div>`;
const cont = raiz.querySelector('#pCont'), aviso = t => raiz.querySelector('#pAviso').textContent = t;

const tarjeta = r => `<article class="p-item"><div><h3>${esc(r.servicio)}</h3><p><b>${esc(dia(r.fecha))}, ${esc(C.hora12(r.ini))}</b><br>${esc(r.nombre)}, ${esc(r.celular)}${r.correo ? ', ' + esc(r.correo) : ''}<br>${esc(r.donde)}${r.zona ? ': ' + esc(r.zona) : ''}${r.bono ? '<br>Tiene el bono de descuento' : ''}${r.notas ? '<br>Nota: ' + esc(r.notas) : ''}</p></div>
<div class="p-acc"><span class="p-est">${esc(r.estado)}</span>${r.estado === 'Por confirmar' ? `<button data-e="Confirmada" data-id="${esc(r.id)}">Confirmar</button>` : ''}${r.estado === 'Confirmada' ? `<button data-e="Atendida" data-id="${esc(r.id)}">Marcar atendida</button>` : ''}${/Por|Conf/.test(r.estado) ? `<button class="p-sec" data-e="Cancelada" data-id="${esc(r.id)}">Cancelar</button>` : ''}
<a target="_blank" rel="noopener" href="${esc(wa(r.celular, r.estado === 'Confirmada' ? `Hola ${r.nombre}, tu reserva en Shanti quedó confirmada: ${r.servicio}, ${dia(r.fecha)}, ${C.hora12(r.ini)} Te esperamos 15 minutos antes.` : `Hola ${r.nombre}, te escribimos de Shanti por tu solicitud de ${r.servicio} para el ${dia(r.fecha)}.`))}">Escribirle por WhatsApp</a></div></article>`;

const V = {
  reservas() {
    const l = reservas.filter(r => filtro === 'Todas' || r.estado === filtro).sort((a, b) => (a.fecha + String(a.ini).padStart(4, '0')).localeCompare(b.fecha + String(b.ini).padStart(4, '0')));
    return `<div class="p-fil">${['Por confirmar', 'Confirmada', 'Atendida', 'Cancelada', 'Todas'].map(f => `<button data-f="${f}" aria-pressed="${f === filtro}">${f}</button>`).join('')}</div>${l.map(tarjeta).join('') || '<p class="p-vacio">No hay reservas aquí. Haz una desde la página para probar.</p>'}`;
  },
  agenda() {
    const ds = [...Array(7)].map((_, i) => { const d = new Date(lunes); d.setDate(d.getDate() + i); return iso(d); });
    return `<div class="p-fil"><button data-s="-7">Semana anterior</button><button data-s="7">Semana siguiente</button></div><div class="p-sem">${ds.map(f => { const l = reservas.filter(r => r.fecha === f && r.estado !== 'Cancelada').sort((a, b) => a.ini - b.ini), cerrado = !ag.dias.includes(local(f).getDay()) || (ag.cerrados || []).includes(f);
      return `<div class="${f === iso(new Date()) ? 'hoy' : ''}"><h3>${esc(dia(f, { weekday: 'short', day: 'numeric', month: 'short' }))}</h3>${l.map(r => `<p class="p-cita ${r.estado === 'Por confirmar' ? 'pend' : ''}"><b>${esc(C.hora12(r.ini))}</b><br>${esc(r.servicio)}<br>${esc(r.nombre)}${r.estado === 'Por confirmar' ? '<br>Por confirmar' : ''}</p>`).join('') || `<p>${cerrado ? 'Cerrado' : 'Libre'}</p>`}</div>`; }).join('')}</div>`;
  },
  mensajes() {
    return [...mensajes].sort((a, b) => b.creado.localeCompare(a.creado)).map(m => `<article class="p-item"><div><h3>${esc(m.clase)}</h3><p>${esc(m.texto)}</p><p>${esc(m.nombre)}, ${esc(m.contacto)}<br>${esc(new Date(m.creado).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' }))}</p></div><div class="p-acc"><span class="p-est">${esc(m.estado)}</span>${m.estado === 'Nuevo' ? `<button data-m="${esc(m.id)}">Marcar respondido</button>` : ''}</div></article>`).join('') || '<p class="p-vacio">No hay mensajes todavía.</p>';
  },
  ajustes() {
    return `<form id="pForm"><p>Este horario decide qué horas ve el cliente. Lo puse de ejemplo: cámbialo por el real.</p><fieldset><legend>Días que atienden</legend>${[1, 2, 3, 4, 5, 6, 0].map(n => `<label><input type="checkbox" name="d" value="${n}" ${ag.dias.includes(n) ? 'checked' : ''}><span>${DIAS[n]}</span></label>`).join('')}</fieldset>
    <div class="par"><div><label for="pA">Abren</label><input type="time" id="pA" value="${esc(ag.abre)}" required></div><div><label for="pC">Cierran</label><input type="time" id="pC" value="${esc(ag.cierra)}" required></div></div>
    <div class="par"><div><label for="pN">Reservas al mismo tiempo</label><input type="number" id="pN" min="1" max="10" value="${+ag.cupos}" required></div><div><label for="pP">Minutos entre citas</label><input type="number" id="pP" min="0" max="120" step="5" value="${+ag.pausa}" required></div></div>
    <label for="pX">Fechas cerradas, separadas por coma (2027-01-01)</label><input id="pX" value="${esc((ag.cerrados || []).join(', '))}"><button class="boton">Guardar horario</button></form>`;
  }
};
const pinta = () => {
  const n = reservas.filter(r => r.estado === 'Por confirmar').length, k = mensajes.filter(m => m.estado === 'Nuevo').length;
  raiz.querySelector('[data-t=reservas]').textContent = `Reservas${n ? ` (${n})` : ''}`; raiz.querySelector('[data-t=mensajes]').textContent = `Mensajes${k ? ` (${k})` : ''}`;
  raiz.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-selected', b.dataset.t === vista));
  if (vista === 'ajustes' && cont.querySelector('#pForm')) return;
  cont.innerHTML = V[vista]();
};
const guarda = async (f, ok) => { try { aviso('Guardando…'); await f(); aviso(ok); } catch { aviso('No se pudo guardar. Revisa la conexión e intenta otra vez.'); } };
raiz.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !db) return; const d = b.dataset;
  if (d.t) { vista = d.t; cont.innerHTML = ''; aviso(''); pinta(); }
  else if (d.f) { filtro = d.f; pinta(); }
  else if (d.s) { lunes.setDate(lunes.getDate() + +d.s); pinta(); }
  else if (d.m) guarda(() => db.doc('mensajes/' + d.m).update({ estado: 'Respondido' }), 'Mensaje marcado como respondido.');
  else if (d.e) guarda(async () => { await db.doc('reservas/' + d.id).update({ estado: d.e }); if (d.e === 'Cancelada') await db.doc('ocupados/' + d.id).delete(); }, d.e === 'Cancelada' ? 'Reserva cancelada. La hora quedó libre otra vez.' : `Reserva: ${d.e.toLowerCase()}. Avísale al cliente por WhatsApp.`);
});
raiz.addEventListener('submit', e => {
  e.preventDefault(); const v = i => raiz.querySelector('#' + i).value;
  const n = { dias: [...raiz.querySelectorAll('[name=d]:checked')].map(x => +x.value), abre: v('pA'), cierra: v('pC'), cupos: +v('pN'), pausa: +v('pP'), cerrados: v('pX').split(',').map(x => x.trim()).filter(x => /^\d{4}-\d\d-\d\d$/.test(x)) };
  if (C.aMin(n.abre) >= C.aMin(n.cierra)) return aviso('La hora de cierre tiene que ser después de abrir.');
  guarda(() => db.doc('ajustes/agenda').set(n), 'Horario guardado. La página ya lo está usando.');
});
const arranca = async () => {
  if (arrancado) return; arrancado = true; db = await C.base;
  if (!db) { cont.innerHTML = '<p>El panel no pudo conectarse. Recarga la página.</p>'; return; }
  const lee = (n, f) => db.collection(n).onSnapshot(s => { f(s.docs.map(d => ({ id: d.id, ...d.data() }))); pinta(); }, () => aviso('No se pudieron cargar los datos. Solo los ve el dueño del panel y a quien él dé permiso de editar.'));
  lee('reservas', x => reservas = x); lee('mensajes', x => mensajes = x);
  db.doc('ajustes/agenda').onSnapshot(s => { if (s.exists) ag = { ...SHANTI.agenda, ...s.data() }; pinta(); }, () => {});
};
const ruta = () => { const p = location.hash === '#panel'; document.body.classList.toggle('en-panel', p); raiz.hidden = !p; if (p) { arranca(); scrollTo(0, 0); } };
addEventListener('hashchange', ruta); ruta();
const abre = document.getElementById('abrePanel'); if (abre) abre.hidden = false;
}
