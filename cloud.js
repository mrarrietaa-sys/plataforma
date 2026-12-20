/* =====================================================================
   NUBE (cliente) — conecta la plataforma con Google Apps Script
   · MRAC.call(action, data)  → POST JSON a la nube (sin CORS preflight)
   · Inicio de sesión con código guardado en la nube (plan, módulo, grupo)
   · Sincroniza el progreso completo (todas las claves mra_*) en la nube
     para que el estudiante continúe desde cualquier dispositivo.
   · Si CLOUD_URL está vacío, la plataforma funciona como antes (local).
   Adaptador único: si algún día la nube cambia (p. ej. Firebase), solo
   se reemplaza este archivo.
   ===================================================================== */
(function () {
  const C = window.M1CONFIG || {};
  const URL_ = String((function () { try { return localStorage.getItem('mra_cloud_dev'); } catch (e) { return ''; } })() || C.CLOUD_URL || '').trim();
  const SYNC_RX = /^mra_(profile_v1|m\d_progress_v1|m\d_exam_v1|placement_v1|final_progress_v1|final_exam_v1)$/;
  const OWNER = 'mra_owner', TS = 'mra_sync_ts', ME = 'mra_me_cache';
  const ls = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } }, del: (k) => { try { localStorage.removeItem(k); } catch (e) { } } };
  const J = (s, d) => { try { return s ? JSON.parse(s) : d; } catch (e) { return d; } };

  /* v675: modo lectura (papá o mamá viendo el perfil del hijo): nada se guarda ni se cambia */
  const OBS_OK = /^(me|login|who|notifs|vipOptions|myBuys|myCoupon|myBoards|myNotes|myReceipt|reviews|refInfo|rankAll|pubStats|plans|offerInfo|famData|upQuote|myEmail|notifRead)$/;
  const obsOn = () => { try { return sessionStorage.getItem('mra_obs') === '1'; } catch (e) { return false; } };
  async function call(action, data, opt) {
    if (obsOn() && !OBS_OK.test(String(action))) return { ok: false, err: 'obs' };
    if (!URL_) return { ok: false, err: 'offline' };
    const ctl = window.AbortController ? new AbortController() : null; const to = setTimeout(() => ctl && ctl.abort(), (opt && opt.timeout) || 30000);
    try {
      const r = await fetch(URL_, { method: 'POST', body: JSON.stringify(Object.assign({ action }, window.MRCUR ? { tz: MRCUR.tz, cur: MRCUR.code() === 'USD' ? 'USD' : MRCUR.picked() === 'COP' ? 'COP' : '' } : {}, data || {})), /* 💵🌎 v901: moneda y zona horaria */ headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow', signal: ctl ? ctl.signal : undefined });
      const d = await r.json(); return d || { ok: false, err: 'empty' };
    } catch (e) { return { ok: false, err: 'network' }; } finally { clearTimeout(to); }
  }
  const prof = () => J(ls.get('mra_profile_v1'), null);
  const code = () => { if (window.MRTEACH && MRTEACH.on()) return ''; const p = prof(); return p && p.cloud && p.code ? p.code : ''; };

  // ---------- perfil local a partir de los datos de la nube ----------
  function typeFor(st, state) { const eff = state ? (state.grace ? st.plan || 'free' : state.eff) : (st.plan || 'free'); /* ⏳ v815: días de gracia */ return eff === 'membership' || /^premium\d*$/.test(eff) ? 'student' : 'trial'; }
  function applyStudent(st, state, base) {
    const p = Object.assign({ created: Date.now() }, base || prof() || {});
    Object.assign(p, { cloud: true, code: st.code, plan: st.plan || 'free', planStart: st.planStart || '', planEnd: st.planEnd || '', paceStart: st.paceStart || '', paceMod: +st.paceMod || 0, type: typeFor(st, state), expired: !!(state && state.expired && !state.grace), groupId: st.groupId || '' });
    ['first', 'last', 'email', 'whatsapp', 'birth'].forEach(k => { if (st[k] && !p[k]) p[k] = st[k]; });
    p.cur = st.cur === 'USD' ? 'USD' : ''; if (st.tz) p.tz = st.tz; // 💵 v901: moneda de su cuenta
    try { if (window.MRPLANS && (p.cur === 'USD') !== !!MRPLANS.US && !/profesores|admin/.test(location.pathname) && sessionStorage.getItem('mra_cur_rl') !== st.code) { sessionStorage.setItem('mra_cur_rl', st.code); setTimeout(() => location.reload(), 400); } } catch (e) { } // la página se recarga una vez para mostrar su moneda
    p.tpr = st.tpr ? 1 : 0; // 🎓 v596: prueba del profe
    p.gc = st.gc ? 1 : 0; // 🎁 v623: Plataforma con clase de regalo
    p.fc = st.fc ? 1 : 0; // 🎁 v603: acceso gratis con clase gratis (vive la experiencia Premium)
    p.allOpen = !!st.all; // 🧪 v420: estudiante de prueba con TODA la plataforma habilitada
    if (st.birth) p.birth = st.birth; if (st.ag) p.ag = st.ag; p.age = st.age == null ? null : +st.age; p.np = st.np ? 1 : 0; // v668: edad y si falta el correo de los papás // 👧 grupo de edad (Kids / Teens / Adultos) según la nube
    if (Array.isArray(st.sr)) p.sr = Array.from(new Set([...(Array.isArray(p.sr) ? p.sr : []), ...st.sr])); // ⭐ opiniones de la escuela ya enviadas
    if (st.goal && st.goal.k) p.goal = st.goal; // 🎯 objetivo guardado en la nube
    if (p.first && !p.name) p.name = (p.first + ' ' + (p.last || '')).trim();
    if (!st.module && st.moduleSet && (+st.moduleSet || 0) > (+p.moduleSet || 0)) { p.module = null; p.placement = null; p.moduleSet = +st.moduleSet; p.assignedBy = null; } // administración reinició su progreso
    if (st.module && (+st.moduleSet || 0) >= (+p.moduleSet || 0)) { p.module = +st.module; p.moduleSet = +st.moduleSet || 0; p.assignedBy = st.moduleBy === 'admin' ? 'admin' : null; }
    try { localStorage.setItem('mra_profile_v1', JSON.stringify(p)); } catch (e) { }
    return p;
  }
  function collect() { const keys = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (SYNC_RX.test(k)) keys[k] = localStorage.getItem(k); } } catch (e) { } return keys; }
  function wipeLocal(block) { try { const ks = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (SYNC_RX.test(k) && k !== 'mra_profile_v1') ks.push(k); } ks.forEach(k => localStorage.removeItem(k)); } catch (e) { } ls.del(TS); if (block) { window.__mraWiped = true; ls.set('mra_wipe', String(Date.now())); } }
function mraMergeKey(k, aS, bS) { /* a = lo que ya había, b = lo nuevo · nunca se pierde una lección hecha */  if (aS == null || aS === '') return bS; if (bS == null || bS === '') return aS;  var a, b; try { a = JSON.parse(aS); b = JSON.parse(bS); } catch (e) { return bS; }  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return bS;  var o = {}, x; for (x in a) o[x] = a[x]; for (x in b) o[x] = b[x];  if (/_progress_v1$/.test(k)) {   o.xp = Math.max(+a.xp || 0, +b.xp || 0);   var sc = function (p) { return p ? (p.done ? 1e9 : 0) + (+p.stars || 0) * 1e6 + (+p.best || 0) * 1e3 + (+p.step || 0) : -1; };   var P = {}, pa = a.parts || {}, pb = b.parts || {};   for (x in pa) P[x] = pa[x]; for (x in pb) P[x] = sc(pb[x]) >= sc(pa[x]) ? pb[x] : pa[x]; o.parts = P;   var H = {}, ha = a.hw || {}, hb = b.hw || {}; for (x in ha) H[x] = ha[x];   for (x in hb) { var t1 = (ha[x] && ha[x].text) || '', t2 = (hb[x] && hb[x].text) || ''; H[x] = (ha[x] && ha[x].done && !(hb[x] && hb[x].done)) || t1.length > t2.length ? ha[x] : hb[x]; } o.hw = H;   ['badges', 'unlocked'].forEach(function (f) { var u = a[f], v = b[f]; if (Array.isArray(u) && Array.isArray(v)) { o[f] = u.concat(v.filter(function (z) { return u.indexOf(z) < 0; })); } else if (u && v && typeof u === 'object' && typeof v === 'object') { var m = {}, y; for (y in u) m[y] = u[y]; for (y in v) m[y] = v[y] || u[y]; o[f] = m; } });  } else if (/_exam_v1$/.test(k)) {   ['attempts', 'extra', 'cloudExtra', 'seenExtra', 'evalAt'].forEach(function (f) { if (a[f] != null || b[f] != null) o[f] = Math.max(+a[f] || 0, +b[f] || 0); });   if (Array.isArray(a.used) || Array.isArray(b.used)) { var U = (a.used || []).slice(); (b.used || []).forEach(function (z) { if (U.indexOf(z) < 0) U.push(z); }); o.used = U; }   if (a.evalDone || b.evalDone) o.evalDone = a.evalDone || b.evalDone;  } else return bS;  return JSON.stringify(o); } 
  function applyData(data, profileOnly) { if (!data || !data.keys) return; let up = false; /* v455: fusiona la nube con este dispositivo; nunca borra una lección hecha */ if (!profileOnly) Object.keys(data.keys).forEach(k => { if (SYNC_RX.test(k) && k !== 'mra_profile_v1') { const loc = ls.get(k), m = mraMergeKey(k, data.keys[k], loc); if (m !== data.keys[k]) up = true; ls.set(k, m); } }); if (up) setTimeout(() => { try { sync(true); } catch (e) { } }, 2500);
    const rp = J(data.keys.mra_profile_v1, null); const p = prof();
    if (rp && p) { ['look', 'tourDone', 'tour1', 'tour2', 'mtour', 'pol1', 'bdY', 'first', 'last', 'name', 'birth', 'email', 'placement', 'lastSeen', 'module', 'moduleSet', 'assignedBy'].forEach(k => { if (rp[k] !== undefined && (p[k] === undefined || p[k] === null || p[k] === '' || (k === 'module' && (+rp.moduleSet || 0) > (+p.moduleSet || 0)) || k === 'look' || k === 'tourDone' || k === 'tour1' || k === 'tour2' || k === 'pol1' || k === 'bdY')) p[k] = rp[k]; }); ls.set('mra_profile_v1', JSON.stringify(p)); }
    if (!profileOnly) ls.set(TS, String(data.ts || Date.now())); }

  // ---------- inicio de sesión ----------
  async function login(rawCode) {
    const c = String(rawCode || '').trim().toUpperCase(); if (!c) return { ok: false, err: 'empty' };
    const r = await call('login', { code: c }); if (!r.ok) return r;
    window.__mraWiped = false; // nueva sesión en esta página
    const owner = ls.get(OWNER), same = owner === r.student.code;
    // primer uso de la nube en este dispositivo y la nube aún no tiene progreso → se sube lo que ya había aquí
    const migrate = false; const hadProf = !!prof(); // nunca se sube a un estudiante el progreso que había en el dispositivo (podía ser de otra persona)
    if (!same && !migrate) { try { const p0 = prof(); if (owner && p0 && p0.cloud && p0.code === owner) await sync(true); } catch (e) { } /* v455: antes de cambiar de estudiante, guarda en la nube el progreso del anterior */ wipeLocal(); ls.del('mra_profile_v1'); }
    applyStudent(r.student, r.state, same || migrate ? prof() : {});
    const localTs = +ls.get(TS) || 0;
    if (r.data && (!same || (+r.data.ts || 0) > localTs)) applyData(r.data);
    else if (r.data && !hadProf) applyData(r.data, true); // tras cerrar sesión: recupera solo el perfil (foto, tour visto…), nunca pisa el progreso de este dispositivo
    ls.set(OWNER, r.student.code); cacheMe(r);
    if (migrate) setTimeout(() => sync(true), 1500);
    return r;
  }
  function cacheMe(r) { try { sessionStorage.setItem(ME, JSON.stringify({ t: Date.now(), r })); } catch (e) { } try { if (r && r.ok && r.student) localStorage.setItem('mra_me_last', JSON.stringify({ c: upC(r.student.code), t: Date.now(), r })); } catch (e) { } /* v529: última copia para mostrar las clases al instante */ applyExtras(r && r.extras); saveClubs(r && r.clubs); }
  // horarios de los clubs (los cambia administración) → los usa clubes.html
  function saveClubs(c) { if (!c || !c.list) return; const o = { start: c.start, band: c.band }; c.list.forEach(k => { o[k.key + '_' + c.band] = { day: k.day, time: k.time, link: k.link, teacher: k.teacher }; }); ls.set('mra_clubs', JSON.stringify(o)); }
  // intentos extra aprobados por administración → se suman al examen en este dispositivo (una sola vez por aprobación)
  function applyExtras(ex) { if (!ex) return; Object.keys(ex).forEach(k => { if (!/^mra_[a-z0-9_]+$/.test(k)) return; const st = J(ls.get(k), {}) || {}; const g = +ex[k] || 0, done = +st.cloudExtra || 0; if (g > done) { st.extra = (+st.extra || 0) + (g - done); st.cloudExtra = g; ls.set(k, JSON.stringify(st)); try { window.dispatchEvent(new CustomEvent('mra-extra', { detail: k })); } catch (e) { } } }); }
  const upC = (x) => String(x || '').trim().toUpperCase();
  function meLast() { try { const o = J(localStorage.getItem('mra_me_last'), null); if (!o || !o.r || o.c !== upC(code()) || Date.now() - o.t > 7 * 864e5) return null; return o.r; } catch (e) { return null; } }
  function cachedMe() { try { return J(sessionStorage.getItem(ME), null); } catch (e) { return null; } }
  // datos frescos del estudiante (plan, créditos, grupo, próximas clases)
  async function me(force) {
    const c = code(); if (!c) return null; const cm = cachedMe();
    if (!force && cm && Date.now() - cm.t < 60000) return cm.r;
    const r = await call('me', { code: c }, { timeout: 60000 }); if (!r.ok) { if (r.err === 'notfound' || r.err === 'inactive' || r.err === 'trial_over' || r.err === 'moved') { return r; } return cm ? cm.r : null; }
    applyStudent(r.student, r.state); cacheMe(r); return r;
  }
  // ---------- sincronización del progreso ----------
  function summary() {
    const P = window.MRAP; const p = prof() || {}; const mods = {}; let done = 0, xp = 0;
    if (P) P.MODS.forEach(m => { const pr = P.progress(m.id); done += pr.done; const s = P.modState(m.id); xp += +s.xp || 0; mods[m.id] = { done: pr.done, total: pr.total, pct: pr.pct, passed: P.passed(m.id) }; });
    let tp, cur = '', ch; try { if (window.MRKIDS && P) { tp = 0; P.MODS.forEach(m => { const T = MRKIDS.topics(m); tp += T.filter(t => t.done).length; }); const a = P.assigned && P.assigned(); if (a) { const T = MRKIDS.topics(a), c = T.find(t => !t.done); cur = c ? c.name : ''; } } } catch (e) { }
    try { const t = JSON.parse(localStorage.getItem('mra_teen_v1') || 'null'); if (t && t.ch) ch = +t.ch; } catch (e) { }
    let rl; try { const t = JSON.parse(localStorage.getItem('mra_trl_v1') || 'null'); if (t && t.m) rl = Object.keys(t.m).filter(k => t.m[k] >= 80).length; } catch (e) { } try { const t = JSON.parse(localStorage.getItem('mra_krl_v1') || 'null'); if (t && t.m) rl = (rl || 0) + Object.keys(t.m).filter(k => t.m[k] >= 80).length; } catch (e) { }
    let voz = ''; try { const v = JSON.parse(localStorage.getItem('mra_srstat_v1') || 'null'); if (v) voz = Object.keys(v).map(k => { const d = v[k]; return `${k} ok:${d.ok || 0} vacío:${d.em || 0} error:${d.er || 0} autoeval:${d.sf || 0}` + (d.e ? ' (' + Object.keys(d.e).map(x => x + ' ' + d.e[x]).join(', ') + ')' : ''); }).join(' | '); } catch (e) { } // 📱 v383: ¿funciona la voz en su celular?
    return { voz, tp, cur, ch, rl, mods, classesDone: done, xp, first: p.first, last: p.last, email: p.email, birth: p.birth, whatsapp: p.whatsapp, module: p.module, moduleSet: p.moduleSet || 0 };
  }
  let timer = null, busy = false, dirty = false;
  async function sync(now) {
    const c = code(); if (!c || window.__mraWiped || obsOn()) return false;
    if (!now) { dirty = true; clearTimeout(timer); timer = setTimeout(() => sync(true), 15000); return true; }
    if (busy) { for (let i = 0; i < 40 && busy; i++) await new Promise(r => setTimeout(r, 250)); if (busy) { dirty = true; return false; } } busy = true; dirty = false; const ts = Date.now();
    const r = await call('sync', { code: c, ts, base: +ls.get(TS) || 0, keys: collect(), summary: summary() });
    if (window.__mraWiped) { busy = false; return !!r.ok; } // v588: ya salió: no volver a escribir nada local
    if (!r.ok && r.err === 'reset') { busy = false; wipeLocal(true); const p0 = prof(); if (p0) { p0.module = null; p0.placement = null; ls.set('mra_profile_v1', JSON.stringify(p0)); } ls.set(TS, String(Date.now())); try { location.reload(); } catch (e) { } return false; }
    busy = false; if (r.ok) { ls.set(TS, String(ts)); if (r.student) applyStudent(r.student, r.state); }
    if (dirty) { clearTimeout(timer); timer = setTimeout(() => sync(true), 15000); }
    return r.ok;
  }
  function beacon(force) { const c = code(); if (window.__mraWiped || obsOn() || !c || !URL_ || (!dirty && force !== true)) return; try { const ts = Date.now(); const body = JSON.stringify({ action: 'sync', code: c, ts, base: +ls.get(TS) || 0, keys: collect(), summary: summary() }); if (navigator.sendBeacon && navigator.sendBeacon(URL_, new Blob([body], { type: 'text/plain;charset=utf-8' }))) { ls.set(TS, String(ts)); dirty = false; } } catch (e) { } }
  // detecta cambios en el progreso para sincronizar solo cuando hace falta (ahorra cuota con muchos usuarios)
  try { const orig = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (this === window.localStorage && window.__mraWiped && SYNC_RX.test(k) && k !== 'mra_profile_v1') return; /* tras borrar el dispositivo, esta página (con datos viejos en memoria) ya no puede volver a escribir progreso */ orig.apply(this, arguments); if (this === window.localStorage && SYNC_RX.test(k) && code()) sync(false); }; } catch (e) { }
  // si en otra pestaña se cerró sesión o administración reinició el progreso, esta pestaña se recarga (no puede reescribir datos viejos)
  window.addEventListener('storage', (e) => { if (e.key === 'mra_wipe' && e.newValue) { window.__mraWiped = true; try { location.reload(); } catch (x) { } } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) beacon(); });
  window.addEventListener('pagehide', beacon);

  // ---------- archivos (audios, CV) ----------
  const toB64 = (blob) => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(String(fr.result).split(',')[1] || ''); fr.onerror = rej; fr.readAsDataURL(blob); });
  async function upload(kind, id, blob, meta) {
    if (!blob || !URL_) return { ok: false };
    if (blob.size > 10 * 1024 * 1024) return { ok: false, err: 'size' };
    const b64 = await toB64(blob);
    return call('upload', Object.assign({ kind, id, b64, mime: (blob.type || 'application/octet-stream').split(';')[0] }, meta || {}), { timeout: 90000 });
  }
  // ---------- avisos a profes / administración ----------
  const premium = () => { const p = prof() || {}; return p.cloud && /^premium\d*$/.test(p.plan || '') && !(p.planEnd && p.planEnd < new Date().toISOString().slice(0, 10)); };
  // resultado de cualquier examen (módulos, final del curso, clasificación) → notificación al profe y a administración
  async function examResult(o) { const c = code(); if (!c) return { ok: false, err: 'offline' }; return call('examResult', Object.assign({ code: c }, o)); }
  // solicitud de intento extra (solo cuando agotó sus intentos)
  async function requestAttempt(exam, examKey, reason) { const c = code(); if (!c) return { ok: false, err: 'offline' }; return call('attemptReq', { code: c, exam, examKey, reason: reason || '' }); }
  // tarea → el profe la revisa y da feedback (solo Premium)
  async function homework(o) { const c = code(); if (!c || !premium()) return { ok: false, err: 'not_premium' }; return call('homework', Object.assign({ code: c }, o)); }
  // feedback recibido de una tarea (desde las notificaciones guardadas en caché)
  function feedbackFor(part) { const cm = cachedMe(); const ns = (cm && cm.r && cm.r.notifications) || []; return ns.filter(n => n.type === 'feedback' && n.data && n.data.part === part).map(n => ({ date: n.date, teacher: n.data.teacher, feedback: n.data.feedback })); }
  async function evalSave(o) { const c = code(); if (!c) return { ok: false, err: 'offline' }; return call('evalSave', Object.assign({ code: c }, o)); }
  function notifications() { const cm = cachedMe(); return (cm && cm.r && cm.r.notifications) || []; }
  async function markRead(ids, all) { const c = code(); if (!c) return; const r = await call('notifRead', { code: c, ids: ids || [], all: !!all }); const cm = cachedMe(); if (cm && cm.r && cm.r.notifications) { cm.r.notifications.forEach(n => { if (all || (ids || []).includes(n.id)) n.read = true; }); try { sessionStorage.setItem(ME, JSON.stringify(cm)); } catch (e) { } } return r; }
  // perfil: nombre, nacimiento, correo
  async function saveProfile(fields) { const c = code(); if (!c) return { ok: false }; return call('profile', Object.assign({ code: c }, fields)); }

  // al abrir cualquier página con sesión: refresca plan, avisos e intentos extra (máx. 1 vez por minuto)
  setTimeout(() => { if (code()) me().catch(() => { }); }, 800);
  // cerrar sesión: guarda en la nube y deja el dispositivo limpio (el siguiente que entre no ve el progreso de otro)
  async function signOut() { if (window.MRTEACH && MRTEACH.on()) { MRTEACH.exit(); return true; }
    /* v588: salir en 1–2 segundos. Si no hay cambios nuevos, sale al instante; si los hay, intenta guardar rápido y, si la nube tarda, los envía en segundo plano (sendBeacon) y sale igual. */
    if (code() && (dirty || !ls.get(TS))) { clearTimeout(timer); const r = await Promise.race([sync(true).catch(() => false), new Promise(res => setTimeout(() => res('slow'), 2000))]); if (r !== true) beacon(true); }
    wipeLocal(true); ls.del(OWNER); ls.del(ME); try { sessionStorage.removeItem(ME); localStorage.removeItem('mra_me_last'); } catch (e) { } return true; }
  function setCode(nc) { const p = prof(); if (p) { p.code = nc; ls.set('mra_profile_v1', JSON.stringify(p)); } ls.set(OWNER, nc); ls.del(ME); try { sessionStorage.removeItem(ME); } catch (e) { } } // 🔑 nuevo código de acceso
  window.MRAC = { setCode, signOut, flush: () => beacon(true), examResult, requestAttempt, homework, feedbackFor, evalSave, notifications, markRead, isPremium: premium, cachedMe: () => { const c = cachedMe(); return c && c.r; }, meLast, on: !!URL_, url: URL_, call, login, me, sync, upload, saveProfile, code, toB64, applyStudent, wipeLocal,
    planName: (p) => (/^premium\d*$/.test(p || '') ? 'Premium' : { free: 'Acceso gratuito', membership: 'Plataforma' }[p] || 'Acceso gratuito') };
})();
/* =====================================================================
   💵🌎 v901 · MONEDA Y HORA DEL ESTUDIANTE
   · En Colombia: pesos (COP) y Mercado Pago. En el exterior: dólares (USD) y PayPal.
   · Quien ya tiene cuenta usa la moneda guardada en su cuenta. Sin cuenta: lo que elija en «Ver en dólares / pesos»
     o, si no ha elegido, la zona horaria de su navegador (fuera de Colombia → dólares).
   · Hora: las clases se guardan en hora Colombia; el estudiante en el exterior las ve en su hora.
   ===================================================================== */
(function () {
  const ls = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };
  const TZ = (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } })();
  const abroad = () => !!TZ && TZ !== 'America/Bogota' && /^[A-Za-z_]+\//.test(TZ);
  const prof = () => { try { return JSON.parse(ls.get('mra_profile_v1') || 'null'); } catch (e) { return null; } };
  const staff = () => /profesores|admin|reclutamiento|clase-en-vivo/i.test(location.pathname);
  function acct() { const p = prof(); return p && p.cloud && p.code ? (p.cur === 'USD' ? 'USD' : 'COP') : ''; }
  function code() { if (staff()) return 'COP'; const a = acct(); if (a) return a; const k = ls.get('mra_cur_pick'); if (k === 'USD' || k === 'COP') return k; return abroad() ? 'USD' : 'COP'; }
  const M = [[/^America\/(New_York|Detroit|Indiana|Kentucky|Toronto|Nassau)/, 'hora del Este de EE. UU.'], [/^America\/(Chicago|Menominee|North_Dakota|Winnipeg)/, 'hora del Centro de EE. UU.'], [/^America\/(Denver|Phoenix|Boise|Edmonton)/, 'hora de la Montaña de EE. UU.'], [/^America\/(Los_Angeles|Vancouver|Tijuana)/, 'hora del Pacífico de EE. UU.'],
    [/^America\/(Anchorage|Juneau)/, 'hora de Alaska'], [/^Pacific\/Honolulu/, 'hora de Hawái'], [/^America\/Puerto_Rico/, 'hora de Puerto Rico'], [/^America\/Panama/, 'hora de Panamá'], [/^America\/Guayaquil/, 'hora de Ecuador'], [/^America\/El_Salvador/, 'hora de El Salvador'],
    [/^America\/(Mexico_City|Monterrey|Merida|Cancun|Chihuahua|Hermosillo|Mazatlan|Bahia_Banderas|Matamoros|Ojinaga)/, 'hora de México'], [/^Europe\/Madrid|^Atlantic\/Canary/, 'hora de España'], [/^America\/Lima/, 'hora de Perú'], [/^America\/Caracas/, 'hora de Venezuela'], [/^America\/Santiago/, 'hora de Chile'],
    [/^America\/Argentina/, 'hora de Argentina'], [/^America\/Santo_Domingo/, 'hora de República Dominicana'], [/^America\/Costa_Rica/, 'hora de Costa Rica'], [/^America\/Guatemala/, 'hora de Guatemala'], [/^America\/Tegucigalpa/, 'hora de Honduras'], [/^America\/Managua/, 'hora de Nicaragua'], [/^America\/La_Paz/, 'hora de Bolivia'], [/^America\/Montevideo/, 'hora de Uruguay'], [/^America\/Asuncion/, 'hora de Paraguay'], [/^America\/Havana/, 'hora de Cuba'], [/^Europe\/London/, 'hora de Londres'], [/^Europe\//, 'hora de Europa']];
  const lbl = (z) => { z = z || TZ; const m = M.find(x => x[0].test(z)); return m ? m[1] : 'hora de tu ciudad'; };
  // minutos de diferencia entre su ciudad y Colombia en esa fecha (Colombia no cambia de hora)
  function off(iso) { if (!abroad()) return 0; try { const d0 = /^\d{4}-\d{2}-\d{2}/.test(String(iso || '')) ? String(iso).slice(0, 10) : new Date(Date.now() - 5 * 36e5).toISOString().slice(0, 10); const u = new Date(d0 + 'T12:00:00-05:00');
    const p = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(u).reduce((o, x) => (o[x.type] = x.value, o), {});
    const loc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute); return Math.round((loc - (u.getTime() - 5 * 36e5)) / 60000); } catch (e) { return 0; } }
  // «08:00» hora Colombia → { t: '07:00', d: -1|0|1 } en su ciudad · y al revés
  function loc(t, iso) { const [h, m] = String(t || '00:00').split(':').map(Number); let x = h * 60 + (m || 0) + off(iso); const d = x < 0 ? -1 : x >= 1440 ? 1 : 0; x = (x + 1440) % 1440; return { t: String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'), d }; }
  function col(t, iso) { const [h, m] = String(t || '00:00').split(':').map(Number); let x = h * 60 + (m || 0) - off(iso); x = (x + 1440) % 1440; return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); }
  const shift = (iso, d) => { if (!d) return String(iso).slice(0, 10); const x = new Date(String(iso).slice(0, 10) + 'T12:00:00'); x.setDate(x.getDate() + d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const usd = () => code() === 'USD';
  function pick(c) { ls.set('mra_cur_pick', c === 'USD' ? 'USD' : 'COP'); try { sessionStorage.removeItem('mra_me_cache'); } catch (e) { } location.reload(); }
  function chip(cls) { if (acct()) return ''; return usd() ? `<span class="cur-chip${cls ? ' ' + cls : ''}"><span>Precios en dólares (USD)</span><button type="button" data-curtg="COP">¿Vives en Colombia? Ver en pesos</button></span>` : `<span class="cur-chip${cls ? ' ' + cls : ''}"><span>Precios en pesos colombianos</span><button type="button" data-curtg="USD">¿Vives fuera de Colombia? Ver en dólares</button></span>`; }
  document.addEventListener('click', (e) => { const b = e.target && e.target.closest && e.target.closest('[data-curtg]'); if (b) { e.preventDefault(); e.stopPropagation(); pick(b.dataset.curtg); } }, true);
  // en dólares, los textos de pago dicen PayPal y USD (los valores ya salen en dólares)
  const RX = [[/Mercado Pago \(tarjeta, PSE, Nequi o Daviplata\)/g, 'PayPal (tarjeta o cuenta PayPal)'], [/ \(Mercado Pago\)/g, ''], [/Tarjeta,? débito o crédito,? PSE, Nequi o Daviplata/g, 'Tarjeta o cuenta PayPal'], [/tarjeta,? débito o crédito,? PSE, Nequi o Daviplata/g, 'tarjeta o cuenta PayPal'], [/Tarjeta, PSE, Nequi o Daviplata/g, 'Tarjeta o PayPal'], [/tarjeta, PSE, Nequi o Daviplata/g, 'tarjeta o PayPal'], [/PSE, Nequi o Daviplata/g, 'PayPal'], [/tarjeta, PSE, Nequi(?! o)/g, 'tarjeta o cuenta PayPal'], [/Mercado Pago/g, 'PayPal'], [/\bCOP\/mes\b/g, 'USD/mes'], [/\bCOP\b/g, 'USD']];
  function fix(n) { if (!n) return; if (n.nodeType === 3) { if (n.parentNode && n.parentNode.closest && n.parentNode.closest('.cur-chip,script,style,textarea,input')) return; let t = n.nodeValue, o = t; if (!/COP|Mercado Pago|PSE/.test(t)) return; RX.forEach(([a, b]) => t = t.replace(a, b)); if (t !== o) n.nodeValue = t; return; }
    if (n.nodeType === 1) { if (/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName)) return; const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let x; const L = []; while ((x = w.nextNode())) L.push(x); L.forEach(fix); } }
  function watch() { if (!usd() || staff() || !document.body) return; fix(document.body); new MutationObserver((ms) => ms.forEach(m => { if (m.type === 'characterData') fix(m.target); else m.addedNodes.forEach(fix); })).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
  window.MRCUR = { picked: () => ls.get('mra_cur_pick') || '', tz: TZ, abroad, usd, code, acct, pick, chip, lbl, off, loc, col, shift, hl: () => abroad() ? lbl() : 'hora Colombia' };
})();
