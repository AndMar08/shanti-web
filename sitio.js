{
const D = SHANTI, $ = id => document.getElementById(id);
const pesos = n => '$' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Servicios */
$('menu').innerHTML = D.grupos.map(g => `<div class="grupo"><figure><img src="${g.foto}" alt="${g.alt}" loading="lazy"><figcaption><h3>${g.nombre}</h3><p>${g.intro}</p></figcaption></figure><div class="lista">${
  D.servicios.map((s, i) => s.grupo !== g.id ? '' : `<details><summary><h3>${s.nombre}</h3><b>${pesos(s.precio)}</b><small>${s.minutos}${s.simultaneo ? ', los dos al mismo tiempo' : ''}</small><small>por ${s.por}</small></summary><div class="dentro"><p>${s.texto}</p><ul>${s.incluye.map(x => `<li>${x}</li>`).join('')}</ul><a class="boton" href="#reservar" data-serv="${i}">Reservar este servicio</a></div></details>`).join('')
}</div></div>`).join('');
$('serv').innerHTML = D.servicios.map((s, i) => `<option value="${i}">${s.nombre}, ${pesos(s.precio)} por ${s.por}</option>`).join('');
$('menu').addEventListener('click', e => { const b = e.target.closest('[data-serv]'); if (b) { $('serv').value = b.dataset.serv; $('listo').hidden = true; } });

/* Bono */
const hoy = new Date(), B = D.bono, vence = B && new Date(B.hasta + 'T23:59:59');
if (B && hoy <= vence) {
  $('bono').hidden = $('filaBono').hidden = false;
  $('bonoP').textContent = B.porcentaje + ' %'; $('bonoA').textContent = 'de descuento';
  $('bonoT').textContent = `${B.porcentaje} % en ${B.aplica}, hasta el ${vence.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}.`;
  $('usar').onclick = () => { $('tengo').checked = true; $('listo').hidden = true; };
}

/* Galería */
$('tira').innerHTML = D.galeria.map(([f, alt, pie], i) => `<figure><button type="button" data-foto="${i}" aria-label="Ampliar: ${pie}"><img src="${f}" alt="${alt}"></button><figcaption>${pie}</figcaption></figure>`).join('');
$('tira').addEventListener('click', e => { const b = e.target.closest('[data-foto]'); if (!b) return; const [f, alt, pie] = D.galeria[b.dataset.foto]; $('grande').src = f; $('grande').alt = alt; $('pieFoto').textContent = pie; $('visor').showModal(); });
$('cerrar').onclick = () => $('visor').close();
$('visor').addEventListener('click', e => { if (e.target === $('visor')) $('visor').close(); });

/* Espacios, técnicas y preguntas */
$('esp').innerHTML = D.espacios.map((x, i) => `<article><div class="video"><video id="e${i}" src="video/${x.video}.mp4" poster="img/v-${x.video}.jpg" muted loop playsinline preload="none" aria-label="Video: ${x.nombre}"></video><button type="button" data-video="e${i}">Reproducir</button></div><div><h3>${x.nombre}</h3><p>${x.texto}</p></div></article>`).join('');
$('tec').innerHTML = D.tecnicas.map(t => `<div><dt>${t.nombre}</dt><dd>${t.texto}<br>${t.en.map(n => `<button type="button" class="usa" data-ver="${n}">${n}</button>`).join('')}</dd></div>`).join('');
$('faq').innerHTML = D.preguntas.map(([p, r]) => `<details><summary>${p}</summary><p>${r}</p></details>`).join('');
document.addEventListener('click', e => { const b = e.target.closest('[data-ver]'); if (!b) return;
  const d = [...document.querySelectorAll('#menu details')].find(d => d.querySelector('h3').textContent === b.dataset.ver);
  if (d) { d.open = true; d.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'center' }); d.querySelector('summary').focus({ preventScroll: true }); } });

/* Buscador */
const mins = s => parseInt(s.minutos) * (s.minutos.includes('hora') ? 60 : 1);
const buscar = () => {
  const q = document.querySelector('[name=quien]:checked').value, t = +document.querySelector('[name=tiempo]:checked').value;
  const r = D.servicios.filter(s => mins(s) <= t && (q === 'pareja' ? s.por === 'pareja' : q === 'nino' ? s.nombre === 'Masaje infantil' : s.por === 'persona' && s.nombre !== 'Masaje infantil'));
  $('hallados').innerHTML = r.map(s => `<div class="hallado"><h3>${s.nombre}</h3><p>${s.texto}</p><b>${pesos(s.precio)}</b><small>${s.minutos}, por ${s.por}</small><button type="button" class="usa ver-serv" data-ver="${s.nombre}">Ver qué incluye</button></div>`).join('');
};
document.querySelector('.filtros').addEventListener('change', buscar); buscar();
$('domi').onclick = () => { $('donde').selectedIndex = 1; $('listo').hidden = true; };
const mover = d => $('tira').scrollBy({ left: d * $('tira').clientWidth * .7, behavior: quieto ? 'auto' : 'smooth' });
$('ant').onclick = () => mover(-1); $('sig').onclick = () => mover(1);
$('tira').addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); mover(d); } });

/* Videos: arrancan al verse, y el botón los pausa */
document.querySelectorAll('[data-video]').forEach(b => {
  const v = $(b.dataset.video); let pausado = quieto;
  v.onplay = () => b.textContent = 'Pausar'; v.onpause = () => b.textContent = 'Reproducir';
  b.onclick = () => { pausado = !v.paused; pausado ? v.pause() : v.play().catch(() => {}); };
  new IntersectionObserver(([x]) => { if (!x.isIntersecting) v.pause(); else if (!pausado) v.play().catch(() => {}); }, { threshold: .35 }).observe(v);
});

/* Mapa y rutas */
const U = D.ubicacion, destino = encodeURIComponent(U.puntoExacto || U.municipio + ', Colombia');
$('muni').textContent = U.municipio;
$('tramo').textContent = U.ultimoTramo || (U.puntoExacto ? '' : 'Por ahora el mapa te lleva hasta el pueblo. Pídenos el punto exacto por WhatsApp.');
$('rutas').innerHTML = `<a class="boton" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${destino}">Abrir ruta en Google Maps</a><a class="enlace" target="_blank" rel="noopener" href="https://waze.com/ul?q=${destino}&navigate=yes">Abrir en Waze</a>`;
const satelital = `https://maps.google.com/maps?q=${destino}&t=k&z=${U.puntoExacto ? 18 : 14}&hl=es&output=embed`;
/* En la vista previa de Claude los mapas externos están bloqueados; en el sitio publicado sí carga. */
const previa = /claude/i.test(location.hostname) || !!window.claude;
$('mapa').innerHTML = previa
  ? '<img src="img/exterior.jpg" alt="Vista del spa hacia el valle"><p>Aquí va el mapa satelital. Se activa cuando el sitio esté publicado.</p>'
  : `<iframe title="Mapa satelital" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen src="${satelital}"></iframe>`;

$('waDirecto').href = `https://wa.me/${D.whatsapp}?text=${encodeURIComponent('Hola, quiero información de Shanti Spa.')}`;
if (U.llegada.length) { $('pasos').hidden = false; $('pasosL').innerHTML = U.llegada.map(p => `<li><img src="${p.foto}" alt="${p.texto}" loading="lazy"><p>${p.texto}</p></li>`).join(''); }

/* Reservas */
const min = new Date(); min.setDate(min.getDate() + D.diasMinimos);
const iso = d => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
const largo = f => { const [a, m, d] = f.split('-'); return new Date(a, m - 1, d).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }); };
const porWa = t => `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(t)}`;
$('fecha').min = iso(min); $('tel').textContent = D.telefonoVisible;
let turno = 0;
const horas = async () => {
  const f = $('fecha').value, h = $('hora'), antes = h.value, yo = ++turno, di = t => h.innerHTML = `<option value="">${t}</option>`;
  if (!f) return di('Elige la fecha');
  if (f < iso(min)) return di('Fecha muy próxima');
  di('Buscando…');
  try {
    const l = await CONEXION.cupos(f, mins(D.servicios[$('serv').value])); if (yo !== turno) return;
    if (!l.length) return di('Sin horas ese día');
    h.innerHTML = '<option value="">Elige la hora</option>' + l.map(m => `<option value="${+m}">${CONEXION.hora12(+m)}</option>`).join('');
    if (l.includes(+antes) && antes) h.value = antes;
  } catch { if (yo === turno) di('No se pudo consultar'); }
};
const zona = () => { $('filaZona').hidden = $('donde').selectedIndex === 0; };
$('fecha').addEventListener('change', horas); $('serv').addEventListener('change', horas); $('donde').addEventListener('change', zona);
$('menu').addEventListener('click', e => { if (e.target.closest('[data-serv]')) horas(); }); $('domi').addEventListener('click', zona);
$('form').addEventListener('input', () => { $('listo').hidden = true; $('error').textContent = ''; });
const revisa = (l, err) => { const x = l.find(x => x[0]); if (x) { $(err).textContent = x[2]; $(x[1]).focus(); } return !!x; };
const muestra = (n, titulo, texto, link, boton) => { $('listo' + n + 'T').textContent = titulo; $('msj' + n).textContent = texto; $('wa' + n).href = link; $('wa' + n).textContent = boton; $('listo' + n).hidden = false; $('listo' + n).focus(); };
$('form').addEventListener('submit', async e => {
  e.preventDefault(); const v = i => $(i).value.trim(), f = v('fecha'), domicilio = $('donde').selectedIndex === 1;
  if (revisa([[!f, 'fecha', 'Elige una fecha.'], [f < iso(min), 'fecha', `Elige una fecha con ${D.diasMinimos} días o más de anticipación.`], [!v('hora'), 'hora', 'Elige una hora disponible.'], [domicilio && !v('zona'), 'zona', 'Escribe a dónde vamos.'], [!v('nombre'), 'nombre', 'Escribe tu nombre.'], [v('celular').replace(/\D/g, '').length < 10, 'celular', 'Escribe un celular de 10 dígitos.'], [v('correo') && !$('correo').checkValidity(), 'correo', 'Revisa el correo.'], [!$('acepta').checked, 'acepta', 'Autoriza el uso de tus datos para poder reservar.']], 'error')) return;
  const s = D.servicios[$('serv').value], ini = +v('hora');
  const r = { servicio: s.nombre, precio: s.precio, duracion: mins(s), fecha: f, ini, donde: v('donde'), zona: domicilio ? v('zona') : '', nombre: v('nombre'), celular: v('celular'), correo: v('correo'), notas: v('notas'), bono: $('tengo').checked };
  const t = `Hola, soy ${r.nombre}. Quiero reservar en Shanti:\n${s.nombre} (${s.minutos}, ${pesos(s.precio)} por ${s.por})\n${largo(f)}, ${CONEXION.hora12(ini)}\n${r.donde}${r.zona ? ': ' + r.zona : ''}${r.bono ? `\nTengo el bono del ${B.porcentaje} %` : ''}${r.notas ? '\nNota: ' + r.notas : ''}`;
  const b = $('envia'); b.disabled = true; b.textContent = 'Enviando…';
  try {
    if (await CONEXION.modo() === 'whatsapp') muestra('', 'Falta un paso', t, porWa(t), 'Enviar por WhatsApp');
    else { await CONEXION.reservar(r); muestra('', 'Recibimos tu solicitud', `${s.nombre}, ${largo(f)}, ${CONEXION.hora12(ini)}\nTe apartamos la hora mientras la confirmamos por WhatsApp.`, porWa(t), 'Escribir también por WhatsApp'); await horas(); }
  } catch (x) {
    if (x.message === 'ocupado') { $('error').textContent = 'Esa hora se acaba de ocupar. Elige otra.'; await horas(); }
    else muestra('', 'No pudimos guardar tu solicitud', t, porWa(t), 'Enviarla por WhatsApp');
  } finally { b.disabled = false; b.textContent = 'Solicitar reserva'; }
});

/* Consultas y peticiones */
$('form2').addEventListener('input', () => { $('listo2').hidden = true; $('error2').textContent = ''; });
$('form2').addEventListener('submit', async e => {
  e.preventDefault(); const v = i => $(i).value.trim();
  if (revisa([[!v('texto'), 'texto', 'Escribe tu mensaje.'], [!v('nombre2'), 'nombre2', 'Escribe tu nombre.'], [!/@.+\./.test(v('contacto')) && v('contacto').replace(/\D/g, '').length < 10, 'contacto', 'Déjanos un celular o un correo para responderte.'], [!$('acepta2').checked, 'acepta2', 'Autoriza el uso de tus datos para poder responderte.']], 'error2')) return;
  const m = { clase: v('clase'), texto: v('texto'), nombre: v('nombre2'), contacto: v('contacto') }, t = `Hola, soy ${m.nombre}. ${m.clase}:\n${m.texto}`;
  const b = $('envia2'); b.disabled = true; b.textContent = 'Enviando…';
  try {
    if (await CONEXION.modo() === 'whatsapp') muestra('2', 'Falta un paso', t, porWa(t), 'Enviar por WhatsApp');
    else { await CONEXION.mensaje(m); $('texto').value = ''; muestra('2', 'Recibimos tu mensaje', 'Te respondemos al contacto que nos dejaste.', porWa(t), 'Escribir también por WhatsApp'); }
  } catch { muestra('2', 'No pudimos guardar tu mensaje', t, porWa(t), 'Enviarlo por WhatsApp'); }
  finally { b.disabled = false; b.textContent = 'Enviar mensaje'; }
});
$('pie').innerHTML = `${U.municipio}<br><a href="https://wa.me/${D.whatsapp}" target="_blank" rel="noopener">WhatsApp ${D.telefonoVisible}</a><br><a href="https://www.instagram.com/${D.instagram}/" target="_blank" rel="noopener">Instagram @${D.instagram}</a>`;

/* Botón fijo en celular: aparece después de la portada y se esconde en la reserva */
let paso = false, enForm = false; const fijo = document.querySelector('.fijo'), pinta = () => fijo.classList.toggle('ver', paso && !enForm);
new IntersectionObserver(([x]) => { paso = !x.isIntersecting; pinta(); }).observe(document.querySelector('.hero'));
new IntersectionObserver(([x]) => { enForm = x.isIntersecting; pinta(); }).observe($('reservar'));

/* Conserva lo escrito si el sitio se actualiza */
const campos = ['serv', 'fecha', 'donde', 'zona', 'nombre', 'celular', 'correo', 'notas', 'clase', 'texto', 'nombre2', 'contacto'], h = window.claude?.hot;
h?.snapshot?.(() => campos.map(c => $(c).value));
const pon = d => { if (!Array.isArray(d) || d.length !== campos.length) return; d.forEach((v, i) => { if (v) $(campos[i]).value = v; }); zona(); horas(); };
h?.ready ? h.ready(pon) : pon(h?.data);
}
