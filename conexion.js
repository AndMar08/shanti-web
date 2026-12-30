/* Conecta los formularios. Dentro de Claude guarda en la base del panel de prueba;
   en el sitio publicado usa Google (ver SHANTI.google en datos.js); sin conexión, arma el mensaje de WhatsApp. */
const CONEXION = (() => {
  const aMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const hora12 = m => { const h = Math.floor(m / 60), x = h % 12 || 12; return `${x}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'a. m.' : 'p. m.'}`; };
  /* Horas de inicio con cupo: caben antes del cierre y no se cruzan con más reservas que las permitidas */
  const libres = (ag, ocupados, fecha, dur) => {
    const [a, m, d] = fecha.split('-').map(Number);
    if (!ag.dias.includes(new Date(a, m - 1, d).getDay()) || (ag.cerrados || []).includes(fecha)) return [];
    const r = [];
    for (let t = aMin(ag.abre); t + dur <= aMin(ag.cierra); t += ag.cada) {
      const cruces = ocupados.filter(o => t < o.fin + ag.pausa && t + dur + ag.pausa > o.ini).length;
      if (cruces < ag.cupos) r.push(t);
    }
    return r;
  };
  const enClaude = /claude/i.test(location.hostname) || !!window.claude;
  const base = enClaude && window.claude?.use ? Promise.race([window.claude.use('db').catch(() => null), new Promise(r => setTimeout(() => r(null), 12000))]) : Promise.resolve(null);
  const agenda = async () => { const db = await base; if (!db) return SHANTI.agenda; const s = await db.doc('ajustes/agenda').get(); return { ...SHANTI.agenda, ...(s.exists ? s.data() : {}) }; };
  const deDia = async (db, fecha) => (await db.collection('ocupados').where('fecha', '==', fecha).get()).docs.map(x => x.data());
  const google = async cuerpo => { const r = await fetch(SHANTI.google, { method: 'POST', body: JSON.stringify(cuerpo) }); const j = await r.json(); if (!j.ok) throw new Error(j.error || 'fallo'); return j; };
  const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  return {
    aMin, hora12, libres, base, agenda, enClaude,
    modo: async () => enClaude ? (await base ? 'claude' : 'whatsapp') : SHANTI.google ? 'google' : 'whatsapp',
    async cupos(fecha, dur) {
      const db = await base;
      if (db) return libres(await agenda(), await deDia(db, fecha), fecha, dur);
      if (!enClaude && SHANTI.google) { const j = await (await fetch(`${SHANTI.google}?fecha=${fecha}&minutos=${dur}`)).json(); if (!j.ok) throw new Error(j.error); return j.horas; }
      return libres(SHANTI.agenda, [], fecha, dur);
    },
    async reservar(r) {
      const db = await base;
      if (!db) return google({ tipo: 'reserva', ...r });
      if (!libres(await agenda(), await deDia(db, r.fecha), r.fecha, r.duracion).includes(r.ini)) throw new Error('ocupado');
      const id = nuevoId();
      await db.doc('reservas/' + id).set({ ...r, estado: 'Por confirmar', creada: new Date().toISOString() });
      await db.doc('ocupados/' + id).set({ fecha: r.fecha, ini: r.ini, fin: r.ini + r.duracion });
    },
    async mensaje(m) {
      const db = await base;
      if (!db) return google({ tipo: 'mensaje', ...m });
      await db.doc('mensajes/' + nuevoId()).set({ ...m, estado: 'Nuevo', creado: new Date().toISOString() });
    }
  };
})();
