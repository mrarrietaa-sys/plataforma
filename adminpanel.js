/* =====================================================================
   PANEL DE ADMINISTRACIÓN — mrarrieta.com (datos en la nube)
   Estudiantes y progreso · planes · inscripciones · placement (audios)
   · reclutamiento (CV + audios) · profesores (disponibilidad y clases
   dictadas) · clases individuales · grupos (historial) · solicitudes · ajustes
   ===================================================================== */
(function () {
  const C = window.M1CONFIG || {}; const app = document.getElementById('app');
  const KK = 'mra_admin_key';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const J = (s, d) => { if (s && typeof s === 'object') return s; try { return s ? JSON.parse(s) : d; } catch (e) { return d; } };
  const key = () => { try { return sessionStorage.getItem(KK) || ''; } catch (e) { return ''; } };
  const PLAN = { free: ['🎁', 'ACCESO GRATUITO'], membership: ['🖥️', 'PLATAFORMA'], premium: ['👑', 'PREMIUM'], premium8: ['👑', 'PREMIUM'], premium12: ['👑', 'PREMIUM'], expired: ['⏰', 'Vencido'] };
  for (let n = 4; n <= 20; n++) PLAN[n === 4 ? 'premium' : 'premium' + n] = ['👑', 'PREMIUM']; // 👑 v626: Premium de 4 a 20 clases
  const PREMK = (n) => (+n === 4 ? 'premium' : 'premium' + n);
  const MODN = { 1: 'A1', 2: 'A2', 3: 'B1', 4: 'B2' };
  const PRICE = { membership: 64900, premium: 349000 };
  const money = (n) => '$' + Math.round(+n || 0).toLocaleString('es-CO');
  const moneyB = (b) => b && b.cur === 'USD' ? 'US$' + (Math.round((+b.amount || 0) * 100) / 100).toLocaleString('es-CO') : money(b && b.amount); // 💵 v901: pagos en dólares (PayPal)
  const fD = (iso, o) => { if (!iso) return '—'; try { return new Date(String(iso).slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CO', o || { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return iso; } };
  /* v917 · «Seguimiento» en Hoy: vencidos, sin practicar e interesados. Los mensajes automáticos ya salen solos; aquí ves en qué va cada uno, por si quieres escribirle tú */
  let SGT = 'venc', SGA = 0;
  async function segBox(td) {
    const el = document.getElementById('sg-box'); if (!el) return; const r = await api('aSeg').catch(() => null); if (!r || !r.ok || !document.body.contains(el)) return;
    const F = (n) => String(n || '').split(' ')[0], pl = (x) => String(x || '').replace(/^[^A-Za-zÁÉÍÓÚÑáéíóúñ]+/, '').toLowerCase().replace(/^./, c => c.toUpperCase()).replace(/ · (\d)/, ' · $1');
    const dL = (iso) => fD(iso, { day: 'numeric', month: 'short' }), dW = (iso) => fD(iso, { weekday: 'long', day: 'numeric', month: 'short' });
    const n = (v, a, b) => v + ' ' + (v === 1 ? a : b);
    const T = { venc: ['Vencidos', r.venc], idle: ['Sin practicar', r.idle], lead: ['Interesados', r.lead] }; const tot = r.venc.length + r.idle.length + r.lead.length;
    if (!tot) { el.innerHTML = ''; return; }
    const MSG = {
      venc: (x) => `Hola ${F(x.parent || x.name)}, te escribo de mrarrieta.com. ${x.parent ? 'El plan de ' + F(x.name) : 'Tu plan'} venció el ${dL(x.end)}. ¿Te ayudo a renovarlo para seguir justo donde ${x.parent ? 'iba' : 'ibas'}?`,
      idle: (x) => x.kid ? `Hola ${F(x.parent || x.name)}, te escribo de mrarrieta.com. ${F(x.name)} lleva ${x.days} días sin practicar. Con 15 minutos al día mantiene su ritmo. ¿Lo animas hoy?` : `Hola ${F(x.name)}, te escribo de mrarrieta.com. Llevas ${x.days} días sin practicar. Con 15 minutos hoy retomas tu ritmo. ¿Te puedo ayudar en algo?`,
      lead: (x) => `Hola ${F(x.parent || x.name)}, te escribo de mrarrieta.com. ¿Qué te pareció la plataforma? Si quieres, te ayudo a elegir el plan que más te sirve.`
    };
    const line = (k, x) => {
      if (k === 'venc') return [pl(x.plan) + ' · venció ' + (x.end === td ? 'hoy, ' : 'el ') + dL(x.end), 'Día ' + x.day + ' de 30 · ' + n(x.was, 'WhatsApp', 'WhatsApp') + ' · ' + n(x.mails, 'correo', 'correos') + (x.next ? ' · próximo: ' + dW(x.next) : '')];
      if (k === 'idle') return [pl(x.plan) + ' · activo hasta el ' + dL(x.end), x.days + ' días sin practicar · ' + (x.kid ? (x.fam ? 'alerta enviada a su papá o mamá el ' + dL(x.fam) : 'su papá o mamá recibe la alerta a los 7 días') : x.step ? 'último mensaje: ' + (x.step === 3 ? 'aviso del día 3' : 'correo del día ' + x.step) : 'su primer mensaje sale en el próximo día hábil')];
      if (x.code) return [x.tl > 0 ? 'Acceso gratis · ' + n(x.tl, 'día', 'días') + ' por usar' : 'Acceso gratis · terminó el ' + dL(x.end), n(x.was, 'WhatsApp', 'WhatsApp') + ' · ' + n(x.mails, 'correo', 'correos')];
      return ['Interesado desde el ' + dL(x.since) + (x.src ? ' · ' + ({ trial: 'acceso gratis', winback: 'plan vencido', web: 'página web' }[x.src] || x.src) : ''), n(x.mails, 'correo', 'correos') + ' · ' + (x.email || '')];
    };
    const row = (k, x, i) => { const L = line(k, x); return `<div class="td-row"><div class="td-tx"><b>${esc(x.name)}${x.parent ? ' (papá o mamá: ' + esc(x.parent) + ')' : ''}</b><span>${esc(L[0])}</span><span class="sg-l2">${esc(L[1])}</span></div><div class="td-ac">${x.wa ? `<a class="btn sm ad-wa" target="_blank" rel="noopener" href="${waLink(x.wa, MSG[k](x))}">📲 WhatsApp</a>` : '<span class="muted" style="font-size:12.5px">Sin WhatsApp</span>'}${x.code ? `<button class="btn w sm" data-sgf="${esc(x.code)}">Ver ficha</button>` : ''}</div></div>`; };
    const paint = () => { const L = T[SGT][1];
      el.innerHTML = `<div class="card td-g sg"><h3>🔁 Seguimiento <span class="td-n">${tot}</span></h3><p class="muted sg-s">Los mensajes automáticos ya salen solos. Aquí ves en qué va cada uno, por si quieres escribirle tú.</p>
        <div class="sg-tabs">${Object.keys(T).map(k => `<button type="button" class="${k === SGT ? 'on' : ''}" data-sgt="${k}">${T[k][0]} <i>${T[k][1].length}</i></button>`).join('')}</div>
        ${L.length ? (SGA ? L : L.slice(0, 5)).map((x, i) => row(SGT, x, i)).join('') + (!SGA && L.length > 5 ? `<button type="button" class="btn w sm sg-more" data-sgm>Ver todos (${L.length})</button>` : '') : '<p class="muted sg-e">No hay nadie aquí por ahora.</p>'}</div>`;
      const mo = el.querySelector('[data-sgm]'); if (mo) mo.onclick = () => { SGA = 1; paint(); };
      el.querySelectorAll('[data-sgt]').forEach(b => b.onclick = () => { SGT = b.dataset.sgt; SGA = 0; paint(); });
      el.querySelectorAll('[data-sgf]').forEach(b => b.onclick = () => studentDetail(b.dataset.sgf)); };
    paint();
  }
  const fDT = (iso) => iso ? fD(iso) + (String(iso).length > 10 ? ' · ' + String(iso).slice(11, 16) : '') : '—';
  const fT = (t) => { if (!t) return ''; const [hh, mm] = String(t).split(':').map(Number); return `${((hh + 11) % 12) + 1}:${String(mm || 0).padStart(2, '0')} ${hh >= 12 ? 'p. m.' : 'a. m.'}`; };
  const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const waLink = (raw, txt) => { let d = String(raw || '').replace(/\D/g, ''); if (!d) return ''; if (d.length === 10) d = '57' + d; return 'https://api.whatsapp.com/send?phone=' + d + (txt ? '&text=' + encodeURIComponent(txt) : ''); };
  const BASE = (C.PLATFORM_URL || location.href.replace(/[^/]*$/, ''));
  function toast(m) { let t = $('#ad-toast'); if (!t) { t = document.createElement('div'); t.id = 'ad-toast'; document.body.appendChild(t); } t.textContent = m; t.className = 'on'; clearTimeout(t._t); t._t = setTimeout(() => t.className = '', 2600); }
  function modal(html) { const m = document.createElement('div'); m.className = 'ad-modal'; m.innerHTML = `<div class="ad-mcard"><button class="ad-mx" aria-label="Cerrar">✕</button>${html}</div>`; document.body.appendChild(m); m.querySelector('.ad-mx').onclick = () => m.remove(); m.addEventListener('click', e => { if (e.target === m) m.remove(); }); return m; }
  async function copy(t) { try { await navigator.clipboard.writeText(t); } catch (e) { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); } toast('📋 Copiado'); }

  async function api(action, data) {
    const r = await MRAC.call(action, Object.assign({ key: key() }, data || {}), (action === 'aTesSave' || action === 'aTesFile' || action === 'aWaTemplates') ? { timeout: 300000 } : undefined);
    if (!r.ok && r.err === 'auth') { try { sessionStorage.removeItem(KK); } catch (e) { } toast('Tu sesión expiró. Vuelve a entrar.'); login(); }
    if (!r.ok && r.err === 'network') toast('Sin conexión con la nube 😕');
    return r;
  }
  let REF = { teachers: [], groups: [] };
  async function loadRef() { const r = await api('aTeachers'); if (r.ok) REF = { teachers: r.teachers || [], groups: r.groups || [] }; }
  const tName = (id) => (REF.teachers.find(t => t.id === id) || {}).name || '—';
  const gName = (id) => { const g = REF.groups.find(x => x.id === id); return g ? `${g.name} · ${g.days || ''} ${fT(g.time)}` : '—'; };
  const teacherOpts = (sel) => `<option value="">— Elegir profe —</option>` + REF.teachers.filter(t => t.active !== 'no').map(t => `<option value="${esc(t.id)}" ${t.id === sel ? 'selected' : ''}>${esc(t.name)}</option>`).join('');
  const groupOpts = (sel) => `<option value="">— Sin grupo —</option>` + REF.groups.filter(g => g.active !== 'no').map(g => `<option value="${esc(g.id)}" ${g.id === sel ? 'selected' : ''}>${esc(g.name)} · ${esc(g.level || '')} · ${esc(g.days || '')} ${fT(g.time)}</option>`).join('');

  /* ======================= LOGIN ======================= */
  function login() {
    $('#ad-out') && $('#ad-out').classList.add('hidden');
    if (!MRAC.on) {
      app.innerHTML = `<div class="card ad-login"><div style="font-size:44px">☁️</div><h2>Conecta la nube primero</h2><p>El panel de administración lee los datos desde tu Google Sheets. Sigue los pasos del archivo <b>LEEME-NUBE.md</b> y pega la URL de tu Apps Script en <b>config.js → CLOUD_URL</b>.</p><a class="btn w" href="admin.html">🔑 Generador de códigos (sin nube)</a></div>`;
      return;
    }
    try { location.replace('index.html'); return; } catch (e) { } // 🔑 se entra desde «Ingresa a tu perfil» en la página de entrada
    app.innerHTML = `<div class="card ad-login"><img src="mra-present.webp" alt="" class="ad-login-img"><span class="lbl">Solo para administración</span><h2>Panel de administración</h2>
      <p class="muted">Escribe la clave de administración.</p>
      <input class="inp" id="pw" type="password" autocomplete="current-password" placeholder="Clave"><button class="btn k block lg" id="go">Entrar</button><p id="err" class="ad-err"></p></div>`;
    const go = async () => { const v = $('#pw').value.trim(); if (!v) return; $('#go').disabled = true; $('#go').textContent = 'Verificando…';
      const r = await MRAC.call('aLogin', { key: v }); $('#go').disabled = false; $('#go').textContent = 'Entrar';
      if (r.ok) { try { sessionStorage.setItem(KK, v); localStorage.setItem('mra_last_role', JSON.stringify({ role: 'admin' })); } catch (e) { } boot(); }
      else $('#err').textContent = r.err === 'change_password' ? '⚠️ Primero cambia ADMIN_PASSWORD en Code.gs y vuelve a implementar (Implementar → Gestionar implementaciones → Editar → Nueva versión).' : r.err === 'auth' ? 'Clave incorrecta.' : 'No hay conexión con la nube. Revisa CLOUD_URL.'; };
    $('#go').onclick = go; $('#pw').onkeydown = e => { if (e.key === 'Enter') go(); }; setTimeout(() => $('#pw').focus(), 100);
  }

  /* ======================= ESTRUCTURA ======================= */
  const TABS = [['today', '✅', 'Tareas de hoy'], ['home', '📊', 'Resumen'], ['students', '🎓', 'Estudiantes'], ['families', '👨‍👩‍👧', 'Familias'], ['enroll', '📝', 'Inscripciones'], ['buys', '💳', 'Pagos'], ['acc', '📈', 'Contabilidad'], ['claims', '🚩', 'Reclamos'], ['reviews', '⭐', 'Opiniones'], ['leads', '📣', 'Interesados'], ['placement', '🧭', 'Placement'], ['recruit', '👩‍🏫', 'Reclutamiento'], ['teachers', '🧑‍🏫', 'Profesores'], ['contracts', '📄', 'Contratos'], ['tes', '🎬', 'Testimonios'], ['offers', '🎥', 'Videos'], ['brand', '🎨', 'Manual y membrete'], ['boards', '📝', 'Tableros'], ['classes', '📅', 'Clases'], ['chats', '💬', 'Chats'], ['settings', '⚙️', 'Ajustes']];
  let TAB = 'home', STATS = null;
  // "Atrás": dentro del panel vuelve al Resumen (nunca saca a otra página por error)
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('.tb-back'); if (!b || !key()) return; if (document.querySelector('.modal, .wa-wrap')) return; e.preventDefault(); e.stopImmediatePropagation(); if (TAB !== 'home') go('home'); else window.scrollTo(0, 0); }, true);
  async function boot() {
    if (window.MRBELL) MRBELL.mount({ every: 15000, active: () => !!key(), fetch: async () => { const r = await api('aNotifs'); return r.ok ? r.rows : null; }, markRead: (ids, all) => api('notifRead', all ? { all: true } : { ids }), go: (x) => { // v580: a dónde lleva cada aviso de administración
      const M2 = { camara: 'teachers', evaluacion: 'teachers', contrato: 'contracts', clave: 'students', datos: 'students', examen: 'students', mail: 'students', compra: 'buys', inscripcion: 'enroll', oferta: 'offers', opinion: 'reviews', reconocimiento: 'reviews', premio: 'prizes', reclamo: 'claims', referido: 'today', solicitud: 'today', clase: 'classes' };
      const k = M2[x.type]; if (k) { go(k); window.scrollTo({ top: 0, behavior: 'smooth' }); } } });
    const out = $('#ad-out'); if (out) { out.classList.remove('hidden'); out.onclick = () => { try { sessionStorage.removeItem(KK); } catch (e) { } login(); }; }
    app.innerHTML = `<nav class="ad-tabs" id="tabs">${TABS.map(([k, i, n]) => `<button data-t="${k}"><span>${i}</span>${n}<i class="ad-badge" data-b="${k}"></i></button>`).join('')}</nav><div id="view" class="ad-view"><div class="ad-loading">⏳ Cargando…</div></div>`;
    $$('#tabs button').forEach(b => b.onclick = () => go(b.dataset.t));
    mgBuild();
    await loadRef();
    const h = (location.hash || '').slice(1); go(TABS.some(t => t[0] === h) ? h : 'today');
  }
  function go(t) { if (t !== TAB) { const bb = document.getElementById('ad-bulk'); if (bb) bb.remove(); try { Object.keys(SEL).forEach(k => delete SEL[k]); } catch (e) { } } TAB = t; history.replaceState(null, '', '#' + t); $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t)); mgMark(t); window.scrollTo(0, 0); (VIEWS[t] || VIEWS.home)(); }
  const view = () => $('#view');
  function badges(s) { const set = (k, n) => { const e = $(`[data-b="${k}"]`); if (e) { e.textContent = n || ''; e.style.display = n ? '' : 'none'; } };
    set('enroll', s.enrollNew); set('recruit', s.recruitNew); set('buys', s.buysPending); set('claims', s.claimsPending); mgBadges(); }
  /* v856: menú agrupado (6 grupos desplegables + Ajustes); los botones originales quedan ocultos y siguen funcionando */
  const MG = [['Hoy', 'today', ['today', 'home']], ['Estudiantes', 'students', ['students', 'families', 'enroll', 'placement', 'boards']], ['Clases', 'classes', ['classes', 'chats', 'claims']], ['Profesores', 'teachers', ['teachers', 'contracts', 'recruit']], ['Finanzas', 'buys', ['buys', 'acc']], ['Marketing', 'leads', ['leads', 'reviews', 'tes', 'offers', 'brand']]];
  function mgBuild() { const tabs = $('#tabs'); if (!tabs || $('#mg')) return; const B = (k) => tabs.querySelector(`[data-t="${k}"]`); const ic = (k) => { const b = B(k); return b ? b.querySelector('span').innerHTML : ''; }; const nm = (k) => { const b = B(k); return b ? [...b.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join('').trim() : k; };
    const used = {}; MG.forEach((g) => g[2].forEach((k) => used[k] = 1)); const rest = [...tabs.querySelectorAll('button')].map((b) => b.dataset.t).filter((k) => !used[k] && k !== 'settings'); if (rest.length) MG[1][2] = MG[1][2].concat(rest);
    const cv = '<svg class="cv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
    tabs.insertAdjacentHTML('beforebegin', `<nav class="mg" id="mg">${MG.map((g, i) => { const L = g[2].filter(B); return `<div class="mg-w"><button type="button" class="mg-b" data-g="${i}">${ic(g[1])}<span>${g[0]}</span><i class="mg-n"></i>${L.length > 1 ? cv : ''}</button>${L.length > 1 ? `<div class="mg-dd" hidden>${L.map((k) => `<button type="button" data-mt="${k}">${ic(k)}${nm(k)}<i class="mg-n" data-mb="${k}"></i></button>`).join('')}</div>` : ''}</div>`; }).join('')}${B('settings') ? `<div class="mg-w"><button type="button" class="mg-b mg-g" data-mt="settings" aria-label="Ajustes">${ic('settings')}<span>Ajustes</span></button></div>` : ''}</nav>`);
    tabs.hidden = true; const mg = $('#mg'); const close = () => mg.querySelectorAll('.mg-dd').forEach((d) => { d.hidden = true; d.parentNode.classList.remove('open'); });
    mg.querySelectorAll('[data-g]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); const g = MG[+b.dataset.g], L = g[2].filter(B), dd = b.parentNode.querySelector('.mg-dd'); if (!dd) { close(); go(L[0] || g[1]); return; } const op = dd.hidden; close(); dd.hidden = !op; b.parentNode.classList.toggle('open', op); });
    mg.querySelectorAll('[data-mt]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); close(); go(b.dataset.mt); });
    document.addEventListener('click', (e) => { if (!e.target.closest('#mg')) close(); }); mgBadges(); }
  function mgMark(t) { const mg = $('#mg'); if (!mg) return; mg.querySelectorAll('.mg-b').forEach((b) => { const g = b.dataset.g != null ? MG[+b.dataset.g] : null; b.classList.toggle('on', g ? g[2].indexOf(t) >= 0 : b.dataset.mt === t); }); mg.querySelectorAll('.mg-dd [data-mt]').forEach((b) => b.classList.toggle('on', b.dataset.mt === t)); }
  function mgBadges() { const mg = $('#mg'); if (!mg) return; const v = (k) => { const e = $(`#tabs [data-b="${k}"]`); return e && e.style.display !== 'none' ? +e.textContent || 0 : 0; };
    mg.querySelectorAll('[data-mb]').forEach((e) => { const n = v(e.dataset.mb); e.textContent = n || ''; e.hidden = !n; });
    mg.querySelectorAll('[data-g]').forEach((b) => { const n = MG[+b.dataset.g][2].reduce((a, k) => a + v(k), 0), e = b.querySelector('.mg-n'); e.textContent = n || ''; e.hidden = !n; }); }

  /* ======================= ✅ TAREAS DE HOY ======================= */
  async function today() {
    view().innerHTML = '<div class="ad-loading">⏳ Revisando lo de hoy…</div>';
    const r = await api('aToday'); if (!r.ok) return view().innerHTML = '<p class="ad-err">No se pudieron cargar las tareas de hoy.</p>';
    const MP = 'https://link.mercadopago.com.co/mrarrieta', F = (n) => String(n || '').split(' ')[0];
    const DK = 'mra_today_' + r.today; let DONE = {}; try { DONE = JSON.parse(localStorage.getItem(DK) || '{}'); } catch (e) { }
    const mark = (id) => { DONE[id] = 1; try { localStorage.setItem(DK, JSON.stringify(DONE)); } catch (e) { } };
    const MSG = {
      exp0: (x) => `Hola ${F(x.name)}, hoy vence tu plan ${x.plan} en mrarrieta.com. Renuévalo hoy para no perder tu acceso ni tu progreso: ${MP}\n\nLas clases se reservan y se cancelan únicamente en la plataforma.`,
      exp3: (x) => `Hola ${F(x.name)}, tu plan ${x.plan} en mrarrieta.com vence en 3 días. Recuerda que las clases no son acumulables: resérvalas antes de esa fecha. Renueva aquí: ${MP}\n\nLas clases se reservan y se cancelan únicamente en la plataforma.`,
      trial1: (x) => `Hola ${F(x.name)}, hoy es tu último día de prueba gratis en mrarrieta.com. ¿Te gustó? Elige tu plan y sigue aprendiendo inglés HABLANDO: ${MP}`,
      trial0: (x) => `Hola ${F(x.name)}, tu prueba gratis en mrarrieta.com terminó. Si te inscribes hoy, te regalamos 1 clase de 50 minutos con profe en tu primer mes (en cualquier plan): ${MP}`,
      bday: (x) => `¡Feliz cumpleaños, ${F(x.name)}! Todo el equipo de mrarrieta.com te desea un día increíble. ¡Sigue aprendiendo inglés HABLANDO!`,
      prize: (x) => `Hola ${F(x.name)}, te recordamos que tu premio del 10% en el primer mes en mrarrieta.com (código ${x.pcode}) vence hoy. Inscríbete aquí y úsalo al pagar: ${location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, '')}adultos.html#ld-planes`,
      review: (x) => `Hola ${F(x.name)}, te escribimos de mrarrieta.com. Gracias por tu opinión sobre la plataforma: la leímos con atención y queremos ayudarte. ¿Nos cuentas un poco más para mejorar tu experiencia?`,
      week: (x) => `Hola ${F(x.name)}, te recordamos confirmar tu disponibilidad de la próxima semana en tu portal de mrarrieta.com. ¡Gracias!`
    };
    const G = [['buy', '💳 Pagos por confirmar'], ['claim', '🚩 Reclamos por revisar'], ['exc', '🩺 Permisos especiales de profes por revisar (cancelaron con menos de 12 h)'], ['review', '⭐ Opiniones bajas (1–3 ★) · contactar hoy'], ['enroll', '📝 Inscripciones nuevas'], ['exp0', '⏰ Planes que vencen hoy'], ['trial0', '🎁 Pruebas gratis terminadas (ofrecer la clase de regalo)'], ['trial1', '🎁 Último día de prueba gratis'], ['exp3', '📅 Planes que vencen en 3 días'], ['week', '🗓️ Profes sin confirmar disponibilidad'], ['bday', '🎂 Cumpleaños de hoy'], ['recruit', '👩‍🏫 Candidatos nuevos']];
    const T = r.tasks.map((x, i) => Object.assign(x, { uid: x.k + ':' + (x.id || x.code || i) })); const pend = T.filter(x => !DONE[x.uid]);
    const act = (x) => {
      if (x.k === 'buy') return `${x.proof ? `<a class="btn w sm" target="_blank" rel="noopener" href="${esc(x.proof)}">🧾 Comprobante</a>` : ''}<button class="btn k sm" data-a="buy-ok">✅ Aprobar</button><button class="btn w sm" data-a="buy-no">Rechazar</button>`;
      if (x.k === 'claim') return `<button class="btn k sm" data-a="claim-ok">✅ Aprobar</button><button class="btn w sm" data-a="claim-no">Rechazar</button>`;
      if (x.k === 'exc') return `<button class="btn k sm" data-a="exc-ok">Aprobar sin multa</button><button class="btn w sm" data-a="exc-no">Aplicar multa</button>`; // v789
      if (x.k === 'req') return `<button class="btn k sm" data-a="req-ok">✅ Aprobar</button><button class="btn w sm" data-a="req-no">Rechazar</button>`;
      if (x.k === 'enroll') return `<button class="btn k sm" data-a="open-enroll">Abrir</button>`;
      if (x.k === 'recruit') return `<button class="btn k sm" data-a="open-recruit">Ver candidato</button>`;
      if (x.k === 'review') return `${x.wa ? `<a class="btn sm ad-wa" target="_blank" rel="noopener" data-a="wa-only" href="${waLink(x.wa, MSG.review(x))}">📲 WhatsApp</a>` : '<span class="muted" style="font-size:12.5px">Sin WhatsApp</span>'}<button class="btn k sm" data-a="rv-done">✓ Atendida</button>`;
      if (MSG[x.k]) return `${x.wa ? `<a class="btn sm ad-wa" target="_blank" rel="noopener" data-a="wa" href="${waLink(x.wa, MSG[x.k](x))}">📲 WhatsApp</a>` : '<span class="muted" style="font-size:12.5px">Sin WhatsApp</span>'}${x.code ? `<button class="btn w sm" data-a="open-st">Ver ficha</button>` : ''}`;
      return '';
    };
    const card = (x) => `<div class="td-row${DONE[x.uid] ? ' done' : ''}" data-u="${esc(x.uid)}"><div class="td-tx"><b>${esc(x.name || '')}</b><span>${esc(x.txt || '')}</span>${x.note ? `<em>“${esc(x.note)}”</em>` : ''}</div><div class="td-ac">${DONE[x.uid] ? '<span class="td-ok">✓ Hecho</span>' : act(x)}</div></div>`;
    view().innerHTML = `<div class="ad-head"><h1>✅ Tareas de hoy</h1><p class="muted">${fD(r.today, { weekday: 'long', day: 'numeric', month: 'long' })} · ${pend.length ? `<b>${pend.length}</b> pendiente${pend.length > 1 ? 's' : ''}` : '¡Todo al día! 🎉'}</p></div>
      <div id="sg-box"></div>
      ${pend.length ? '' : '<div class="card td-empty">🎉 No tienes tareas pendientes hoy. ¡Buen trabajo!</div>'}
      ${G.map(([k, t]) => { const L = T.filter(x => x.k === k); return L.length ? `<div class="card td-g"><h3>${t} <span class="td-n">${L.filter(x => !DONE[x.uid]).length}</span></h3>${L.map(card).join('')}</div>` : ''; }).join('')}
      <div class="card td-g"><h3>🎥 Clases de hoy <span class="td-n">${r.classes.length}</span></h3>${r.classes.length ? r.classes.map(c => `<div class="td-row"><div class="td-tx"><b>${esc(fT(c.time))} · ${esc(c.teacher)}</b><span>${esc(c.students.join(', '))}${c.topic ? ' · ' + esc(c.topic) : ''}</span></div></div>`).join('') : '<p class="muted">No hay clases individuales hoy.</p>'}</div>`;
    segBox(r.today);
    const find = (el) => T.find(x => x.uid === el.closest('.td-row').dataset.u);
    const doneUI = (el) => { const row = el.closest('.td-row'); row.classList.add('done'); row.querySelector('.td-ac').innerHTML = '<span class="td-ok">✓ Hecho</span>'; };
    $$('[data-a]', view()).forEach(b => b.addEventListener('click', async (e) => { const x = find(b), a = b.dataset.a; if (!x) return;
      if (a === 'wa') { mark(x.uid); setTimeout(() => doneUI(b), 300); return; }
      if (a === 'wa-only') return;
      if (a === 'open-st') return studentDetail(x.code); if (a === 'open-enroll') return go('enroll'); if (a === 'open-recruit') return go('recruit');
      e.preventDefault(); b.disabled = true; let res = null;
      if (a === 'buy-ok' || a === 'buy-no') res = await api('aBuyDecide', { id: x.id, ok: a === 'buy-ok' });
      if (a === 'claim-ok' || a === 'claim-no') res = await api('aClaimDecide', { id: x.id, act: a === 'claim-ok' ? 'approve' : 'reject' });
      if (a === 'exc-ok' || a === 'exc-no') res = await api('aExcDecide', { id: x.id, ok: a === 'exc-ok' });
      if (a === 'rv-done') res = await api('aSchoolSet', { id: x.id, status: 'atendida' });
      if (a === 'req-ok' || a === 'req-no') res = await api('aReq', { id: x.id, status: a === 'req-ok' ? 'aprobada' : 'rechazada' });
      if (res && res.ok) { mark(x.uid); doneUI(b); toast('✅ Listo'); } else { b.disabled = false; toast((res && res.err) || 'No se pudo completar'); } }));
  }

  /* ======================= RESUMEN ======================= */
  async function home() {
    view().innerHTML = '<div class="ad-loading">⏳ Cargando resumen…</div>';
    const s = await api('aStats'); if (!s.ok) return view().innerHTML = '<p class="ad-err">No se pudo cargar el resumen.</p>';
    STATS = s; badges(s); const b = s.byPlan;
    setTimeout(() => api('aAzStats').then(z => { if (!z || !z.ok || !view().querySelector('.ad-kpis')) return; const pct = Math.min(100, Math.round(z.cop / z.cap * 100)), h = (z.sec / 3600).toFixed(1).replace('.', ','), cop = (v) => '$' + Math.round(v).toLocaleString('es-CO'); // 🎙️ v503: voz con Azure
      view().querySelector('.ad-kpis').insertAdjacentHTML('afterend', `<div class="card"><h3 style="margin-top:0">🎙️ Voz con Azure <small class="muted">(este mes)</small></h3>${z.key ? '' : '<p class="ad-err">Falta la clave AZURE_KEY en las propiedades del script.</p>'}<div class="ad-kpis sm"><div class="ad-kpi"><b>${z.n.toLocaleString('es-CO')}</b><span>Grabaciones con Azure</span></div><div class="ad-kpi"><b>${h} h</b><span>Audio enviado</span></div><div class="ad-kpi"><b>≈ ${cop(z.cop)}</b><span>Costo aproximado</span></div><div class="ad-kpi"><b>${z.today}</b><span>Estudiantes hoy</span><em>${z.todayN} grabaciones · cupo ${z.daily}/día</em></div></div><div style="height:10px;background:#e3e8f1;border-radius:9px;overflow:hidden;margin-top:12px"><i style="display:block;height:100%;width:${pct}%;background:${pct >= 80 ? '#E3242B' : '#1a9e55'}"></i></div><p class="muted" style="margin:6px 0 0;font-size:13px">Usado ${cop(z.cop)} de ${cop(z.cap)} (tope de seguridad). Al llegar al tope, la plataforma usa el reconocimiento del navegador hasta el próximo mes.</p></div>`); }).catch(() => { }), 900);
    setTimeout(() => api('aDemand').then(d => { if (!d || !d.ok || !view().querySelector('.ad-kpis')) return; const D = d.demand, BN = { '': '🕑 Cualquier horario', manana: '🌅 Mañana', tarde: '☀️ Tarde', noche: '🌙 Noche' };
      view().querySelector('.ad-kpis').insertAdjacentHTML('afterend', `<div class="card"><h3 style="margin-top:0">🔔 Demanda de horarios <small class="muted">(estudiantes que no encontraron horario)</small></h3>${D.total ? `<div class="ad-kpis sm">${Object.keys(BN).map(k => `<div class="ad-kpi${D.by[k] ? ' alert' : ''}"><b>${D.by[k] || 0}</b><span>${BN[k]}</span></div>`).join('')}</div><p class="muted" style="margin:8px 0">Pídeles a los profes que publiquen espacios en las franjas con más demanda. A los estudiantes les avisamos solos cuando se abre un espacio.</p><div class="ad-mini">${D.list.map(x => `<div class="ad-mrow"><b>${esc(x.name)}</b> <span class="muted">(${esc(x.code)})</span> · ${BN[x.band] || BN['']} · desde ${esc(x.date)}${x.notifies ? ' · avisado ' + x.notifies + ' vez/veces' : ''}</div>`).join('')}</div>` : '<p class="muted">Nadie está esperando horario. 👌</p>'}</div>`); }).catch(() => { }), 50);
    const kpi = (n, l, sub, cls, t) => `<button class="ad-kpi ${cls || ''}" ${t ? `data-go="${t}"` : ''}><b>${n}</b><span>${l}</span>${sub ? `<em>${sub}</em>` : ''}</button>`;
    view().innerHTML = `<div class="ad-head"><h1>Hola, administración</h1><p class="muted">${fD(s.today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
      <div class="ad-kpis">${kpi(s.students, 'Estudiantes', `${s.active7} activos esta semana`, '', 'students')}${kpi(b.premium + (b.premium8 || 0) + (b.premium12 || 0), '👑 Premium', `${b.premium} de 4 · ${b.premium8 || 0} de 8 · ${b.premium12 || 0} de 12`, 'prem', 'students:premium')}${kpi(b.membership, '🖥️ Plataforma', '', 'memb', 'students:membership')}${kpi(b.free, '🟢 Acceso gratuito', '', 'free', 'students:free')}${kpi(b.expired + s.expiring.length, '⏰ Vencidos y por vencer', `${b.expired} vencidos · ${s.expiring.length} vencen en 7 días`, 'exp', 'students:renew')}${kpi(money(s.revenue), 'Ingreso mensual', 'planes activos (estimado)', 'rev')}</div>
      <div class="ad-kpis sm">${kpi(s.enrollNew, 'Inscripciones nuevas', `${s.enrollTotal} en total`, s.enrollNew ? 'alert' : '', 'enroll')}${kpi(s.placementMonth, 'Placement este mes', `${s.placementTotal} en total`, '', 'placement')}${kpi(s.recruitNew, 'Candidatos nuevos', `${s.recruitTotal} en total`, s.recruitNew ? 'alert' : '', 'recruit')}${kpi(s.classesMonth, 'Clases dictadas', 'este mes', '', 'classes')}${kpi(s.classesUpcoming, 'Clases programadas', 'próximas', '', 'classes')}</div>
      <div class="ad-grid2">
        <div class="card"><h3>⏰ Planes por vencer (7 días)</h3>${s.expiring.length ? `<div class="ad-mini">${s.expiring.map(x => `<button class="ad-mrow" data-st="${esc(x.code)}"><b>${esc(x.name)}</b><span>${PLAN[x.plan] ? PLAN[x.plan].join(' ') : ''} · ${x.daysLeft === 0 ? 'vence hoy' : 'vence en ' + x.daysLeft + ' d'} (${fD(x.planEnd)})</span></button>`).join('')}</div>` : '<p class="muted">Ninguno 🎉</p>'}</div>
        <div class="card"><h3>🎂 Cumpleaños del mes</h3>${s.birthdays.length ? `<div class="ad-mini">${s.birthdays.map(x => `<button class="ad-mrow ${x.today ? 'hoy' : ''}" data-st="${esc(x.code)}"><b>${x.today ? '🎉 ' : ''}${esc(x.name)}</b><span>${fD(x.birth, { day: 'numeric', month: 'long' })}${x.today ? ' · ¡HOY! (correo automático enviado 8:00 a. m.)' : ''}</span></button>`).join('')}</div>` : '<p class="muted">Sin cumpleaños este mes.</p>'}</div>
      </div>
      <div class="card"><h3>🧑‍🏫 Profesores</h3>${s.teachers.length ? `<div class="ad-table"><div class="ad-tr th"><span>Profe</span><span>Dictadas (mes)</span><span>Dictadas (total)</span><span>Espacios disponibles</span></div>${s.teachers.map(t => `<button class="ad-tr" data-tc="${esc(t.id)}"><span><b>${esc(t.name)}</b>${t.active === 'no' ? ' <small>(inactivo)</small>' : ''}<small style="display:block;font-weight:700;color:${t.weekState === 'ok' ? '#15803d' : t.weekState === 'hidden' ? '#b91c1c' : '#b45309'}">${t.weekState === 'ok' ? '✅ Confirmó su disponibilidad' : t.weekState === 'hidden' ? '⚠️ Horas ocultas (no confirmó)' : '⏳ Pendiente de confirmar'}</small></span><span>${t.taughtMonth}</span><span>${t.taughtTotal}</span><span>${t.freeSlots}</span></button>`).join('')}</div>` : '<p class="muted">Aún no hay profesores. Créalos en la pestaña Profesores.</p>'}</div>`;
    $$('[data-go]').forEach(x => x.onclick = () => { const [t, f] = x.dataset.go.split(':'); if (f) LST.students.filter._plan = f; go(t); });
    $$('[data-st]').forEach(x => x.onclick = () => studentDetail(x.dataset.st));
    $$('[data-tc]').forEach(x => x.onclick = () => teacherDetail(x.dataset.tc));
  }

  /* ======================= LISTAS GENÉRICAS ======================= */
  const LST = {
    students: { table: 'Estudiantes', page: 0, q: '', filter: { _plan: '', _mail: '' } },
    enroll: { table: 'Inscripciones', page: 0, q: '', filter: { status: '' } },
    placement: { table: 'Placement', page: 0, q: '', filter: {} },
    recruit: { table: 'Reclutamiento', page: 0, q: '', filter: { status: '' } },
    teachers: { table: 'Profesores', page: 0, q: '', filter: {} },
    classes: { table: 'Clases', page: 0, q: '', filter: { type: '', status: 'scheduled' } },
    groups: { table: 'Grupos', page: 0, q: '', filter: {} },
    requests: { table: 'Solicitudes', page: 0, q: '', filter: { status: 'pendiente' } },
  };
  async function list(k, o) {
    const L = LST[k];
    view().innerHTML = `<div class="ad-lhead"><div><h1>${o.title}</h1>${o.sub ? `<p class="muted">${o.sub}</p>` : ''}</div><div style="display:flex;gap:8px;flex-wrap:wrap">${o.add2 ? `<button class="btn w" id="ad-add2">${o.add2}</button>` : ''}${o.add ? `<button class="btn k" id="ad-add">${o.add}</button>` : ''}</div></div>
      <div class="ad-filters"><input class="inp" id="ad-q" placeholder="🔎 Buscar por nombre, correo, código…" value="${esc(L.q)}">${(o.filters || []).map(f => `<select class="inp" data-f="${f.k}">${f.opts.map(([v, n]) => `<option value="${v}" ${String(L.filter[f.k] || '') === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`).join('')}</div>
      <div id="ad-rows" class="ad-rows"><div class="ad-loading">⏳ Cargando…</div></div><div class="ad-pager" id="ad-pg"></div>`;
    let t = null; $('#ad-q').oninput = e => { clearTimeout(t); t = setTimeout(() => { L.q = e.target.value.trim(); L.page = 0; load(); }, 350); };
    $$('[data-f]').forEach(s => s.onchange = () => { L.filter[s.dataset.f] = s.value; L.page = 0; load(); });
    if (o.add) $('#ad-add').onclick = o.onAdd;
    if (o.add2) $('#ad-add2').onclick = o.onAdd2;
    async function load() {
      const box = $('#ad-rows'); if (!box) return; box.innerHTML = '<div class="ad-loading">⏳ Cargando…</div>';
      const filter = {}; Object.keys(L.filter).forEach(f => { if (L.filter[f]) filter[f] = L.filter[f]; });
      const r = await api('aList', { table: L.table, q: L.q, page: L.page, size: o.size || 25, filter, desc: o.desc }); if (!$('#ad-rows')) return;
      if (!r.ok) { box.innerHTML = '<p class="ad-err">No se pudo cargar.</p>'; return; }
      box.innerHTML = r.rows.length ? r.rows.map(x => { const h = o.row(x); return o.ga ? h.replace(/<\/div>\s*$/, RA(o.ga.t, o.ga.id(x), o.ga.nm(x), o.ga.opt ? o.ga.opt(x) : {}) + '</div>') : h; }).join('') : `<div class="card ad-empty">${o.empty || 'No hay registros.'}</div>`;
      $$('[data-open]', box).forEach(x => x.onclick = (e) => { if (e.target.closest('a,[data-stop]')) return; o.open(x.dataset.open, r.rows.find(y => y.id === x.dataset.open || (!y.id && y.code === x.dataset.open))); });
      if (o.after) o.after(box, r.rows);
      if (o.ga) wireGA(box, o.ga.t, load, { edit: o.ga.edit });
      const pages = Math.ceil(r.total / r.size); $('#ad-pg').innerHTML = pages > 1 ? `<button class="btn w sm" id="pp" ${L.page ? '' : 'disabled'}>←</button><span>${L.page + 1} / ${pages} · ${r.total} registros</span><button class="btn w sm" id="pn" ${L.page + 1 < pages ? '' : 'disabled'}>→</button>` : `<span>${r.total} registro${r.total === 1 ? '' : 's'}</span>`;
      if ($('#pp')) { $('#pp').onclick = () => { L.page--; load(); }; $('#pn').onclick = () => { L.page++; load(); }; }
    }
    load(); return load;
  }
  const chip = (txt, cls) => `<i class="ad-chip ${cls || ''}">${txt}</i>`;
  const planChip = (s) => { const st = s._state || {}; const k = st.expired ? 'expired' : (st.pkg || st.eff || s.plan || 'free'); return chip((PLAN[k] || PLAN.free).join(' '), 'p-' + (/^premium/.test(k) ? 'premium' : k)); };
  /* ✉️ v877 · correos enviados y clics (estudiantes e interesados) */
  const mailStrip = (k, n, c, lc) => `<div class="ad-mailst" data-stop><span class="ad-nw">✉️ <b>${+n || 0} correo${+n === 1 ? '' : 's'}</b> enviado${+n === 1 ? '' : 's'}</span><span class="ad-nw ${c ? 'hot' : 'zero'}">👆 ${+c || 0} clic(s)</span>${c ? `<span class="ad-nw">último clic: ${fD(lc, { day: 'numeric', month: 'short' })}</span>` : `<span class="zero">no ha abierto ningún enlace</span>`}${n ? `<button class="ad-mlink" data-ml="${esc(k)}">Ver correos</button>` : ''}</div><div class="ad-mlist" data-mlb="${esc(k)}" data-stop hidden></div>`;
  function wireMails(root) {
    $$('[data-ml]', root).forEach(b => b.onclick = async (e) => { e.stopPropagation(); const k = b.dataset.ml, box = root.querySelector(`[data-mlb="${k}"]`); if (!box) return;
      if (!box.hidden) { box.hidden = true; box.innerHTML = ''; b.textContent = 'Ver correos'; return; }
      box.hidden = false; b.textContent = 'Ocultar'; box.innerHTML = '<div class="ad-mli muted">⏳ Cargando…</div>'; let off = 0, first = true;
      const q = k.slice(0, 3) === 'ld:' ? { lead: k.slice(3) } : { code: k.slice(3) };
      const more = async () => { const n = first ? 5 : 10; const r = await api('aMails', Object.assign({ off, n }, q)); if (box.hidden) return;
        if (first) box.innerHTML = ''; first = false; const mb = box.querySelector('.ad-mmore'); if (mb) mb.remove();
        if (!r || !r.ok) { box.insertAdjacentHTML('beforeend', '<div class="ad-mli ad-err">No se pudieron cargar los correos.</div>'); return; }
        if (!r.total) { box.innerHTML = '<div class="ad-mli muted">Todavía no hay correos enviados.</div>'; return; }
        box.insertAdjacentHTML('beforeend', r.rows.map(x => `<div class="ad-mli"><span class="d">${fD(x.date, { day: 'numeric', month: 'short' })}</span><span class="s">${x.m > 0 ? 'Correo ' + x.m + ' · ' : x.m === 0 ? 'Bienvenida · ' : ''}${esc(x.subject)}</span>${x.clicked ? '<span class="ok">👆 clic</span>' : '<span class="no">sin clic</span>'}</div>`).join(''));
        off += r.rows.length; const left = r.total - off;
        if (left > 0) { box.insertAdjacentHTML('beforeend', `<button class="ad-mmore">Ver ${Math.min(10, left)} más (quedan ${left})</button>`); box.querySelector('.ad-mmore').onclick = (ev) => { ev.stopPropagation(); ev.target.disabled = true; more(); }; } };
      more(); });
  }
  const bar = (pct) => `<span class="ad-bar"><i style="width:${Math.max(0, Math.min(100, +pct || 0))}%"></i></span>`;
  function back(fn, label) { return `<button class="btn w sm ad-back" id="ad-back">← ${label || 'Volver'}</button>`; }
  function wireBack(fn) { const b = $('#ad-back'); if (b) b.onclick = fn; }

  /* ======================= ESTUDIANTES ======================= */
  function waCard() { // 📲 v902 · WhatsApp automático (Telnyx)
    const st = $('#wa-st'), more = $('#wa-more'); if (!st || !more) return;
    const ok = (t) => `<b style="color:#15803d">${t}</b>`, wr = (t) => `<b style="color:#b45309">${t}</b>`;
    const ST = { enviada: 'En revisión de WhatsApp', PENDING: 'En revisión de WhatsApp', APPROVED: 'Aprobada', aprobada: 'Aprobada', REJECTED: 'Rechazada', error: 'No se pudo crear' };
    const paint = (x) => {
      if (!x || !x.ok) { st.innerHTML = wr('No se pudo leer el estado.'); return; }
      st.innerHTML = !x.key ? wr('Aún no está conectado.') : x.on ? ok('Conectado y enviando.') : wr('Conectado, envíos apagados.');
      if (!x.key) { more.innerHTML = ''; return; }
      const tp = (x.tpls || []).map(t => `<div class="ad-mrow" style="display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap"><div style="flex:1;min-width:220px"><b>${esc(t.h.replace('{{1}}', 'Laura'))}</b><div class="muted" style="font-size:13px;white-space:pre-line">${esc(t.b)}</div><div class="muted" style="font-size:12px">${esc(t.n)} · ${t.cat === 'UTILITY' ? 'Servicio' : 'Venta'} · botón «${esc(t.btn)}»</div></div><span class="bz ${/APPROVED|aprobada/i.test(t.st) ? 'bz-ok' : /REJECTED|error/.test(t.st) ? 'bz-no' : 'bz-p'}">${esc(ST[t.st] || (t.st ? t.st : 'Sin crear'))}</span>${t.err ? `<div class="muted" style="flex-basis:100%;font-size:12px;color:#b91c1c">${esc(t.err)}</div>` : ''}</div>`).join('');
      const lg = (x.log || []).map(r => `<tr><td>${esc(String(r.date).replace('T', ' ').slice(0, 16))}</td><td>${r.dir === 'in' ? 'Recibido' : 'Enviado'}</td><td>${esc(r.code || '')}</td><td>${esc(r.to)}</td><td>${esc(r.tpl)}</td><td>${esc(r.status)}${r.err ? ' · ' + esc(r.err) : ''}${r.text ? ' · «' + esc(r.text) + '»' : ''}</td></tr>`).join('');
      more.innerHTML = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px">${[[x.sent7, 'enviados (7 días)'], [x.fail7, 'no salieron'], [x.in7, 'recibidos'], [x.off, 'respondieron SALIR']].map(([n, t]) => `<div class="ad-mrow" style="display:block;text-align:center"><b style="font-size:20px">${n}</b><div class="muted">${t}</div></div>`).join('')}</div>
        <p style="margin:14px 0 6px;text-align:center"><b>1. Dirección para Telnyx</b> <span class="muted">(Messaging Profile → Inbound → Webhook URL)</span></p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><input class="inp" readonly value="${esc(x.hook)}" style="flex:1 1 260px"><button class="btn w" data-cp="${esc(x.hook)}">Copiar</button></div>
        <p style="margin:16px 0 6px;text-align:center"><b>2. Plantillas de mensajes</b> <span class="muted">(WhatsApp las revisa antes de usarlas; suele tardar de minutos a 1 día)</span></p>
        <div style="text-align:center"><button class="btn k" id="wa-tp">Enviar plantillas a revisión</button></div><div style="margin-top:8px;max-height:420px;overflow:auto">${tp}</div>
        <p style="margin:16px 0 6px;text-align:center"><b>3. Prueba</b> <span class="muted">(llega la bienvenida al número que escribas; funciona cuando esa plantilla esté aprobada)</span></p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><input class="inp" id="wa-to" placeholder="Tu número, ej. 301 781 0841" style="flex:1 1 200px" inputmode="tel"><button class="btn w" id="wa-ts">Enviar prueba</button></div>
        <p style="margin:16px 0 6px;text-align:center"><b>4. Envíos automáticos</b> <span class="muted">(enciéndelos cuando las plantillas estén aprobadas)</span></p>
        <div style="text-align:center"><button class="btn ${x.on ? 'w' : 'k'}" id="wa-on">${x.on ? 'Apagar envíos' : 'Encender envíos'}</button></div>
        ${lg ? `<details style="margin-top:16px;text-align:center"><summary><b>Últimos mensajes</b></summary><div style="overflow:auto"><table class="ad-pd-t" style="text-align:left;margin-top:8px"><thead><tr><th>Fecha</th><th>Tipo</th><th>Código</th><th>Número</th><th>Mensaje</th><th>Estado</th></tr></thead><tbody>${lg}</tbody></table></div></details>` : ''}`;
      $$('[data-cp]', more).forEach(b => b.onclick = () => { copy(b.dataset.cp); toast('Copiado'); });
      $('#wa-tp').onclick = async () => { $('#wa-tp').disabled = true; const r = await api('aWaTemplates', {}); $('#wa-tp').disabled = false; if (r && r.ok) { paint(r.state); toast(r.bad ? r.made + ' enviadas · ' + r.bad + ' con error (mira el detalle)' : 'Plantillas enviadas a revisión'); } else toast('No se pudo enviar'); };
      $('#wa-ts').onclick = async () => { const to = $('#wa-to').value.trim(); if (to.replace(/\D/g, '').length < 10) return toast('Escribe el número completo'); $('#wa-ts').disabled = true; const r = await api('aWaTest', { to }); $('#wa-ts').disabled = false; toast(r && r.ok ? 'Prueba enviada: revisa tu WhatsApp' : 'No salió: ' + ((r && r.err) || 'error')); };
      $('#wa-on').onclick = async () => { const r = await api('aWaToggle', { on: !x.on }); if (r && r.ok) { paint(r); toast(r.on ? 'Envíos encendidos' : 'Envíos apagados'); } else toast('Primero guarda la API Key'); };
    };
    api('aWaState', {}).then(paint).catch(() => { });
    $('#wa-sv').onclick = async () => { const k = $('#wa-key').value.trim(); if (k.length < 20) return toast('Pega la API Key completa'); $('#wa-sv').disabled = true; const r = await api('aWaKeys', { tk: k }); $('#wa-sv').disabled = false; if (r && r.ok) { $('#wa-key').value = ''; toast('Telnyx quedó conectado'); api('aWaState', {}).then(paint); } else toast(r && r.err === 'telnyx' ? 'Telnyx no aceptó esa clave. Revísala.' : 'No se pudo guardar'); };
  }
  function students() {
    list('students', { title: '🎓 Estudiantes', sub: 'Progreso, plan, grupo y clases asistidas', add: '＋ Nuevo estudiante', onAdd: newStudent, add2: '🧪 Estudiante de prueba', onAdd2: testStudent,
      filters: [{ k: '_plan', opts: [['', 'Todos los planes'], ['premium', '👑 Premium (todos)'], ['membership', '🖥️ Plataforma'], ['free', '🎁 Acceso gratuito'], ['renew', '⏰ Vencidos y por vencer'], ['expiring', '⏳ Por vencer (7 días)'], ['expired', '⏰ Vencidos']] }, { k: '_mail', opts: [['', '✉️ Correos: todos'], ['click', '👆 Con clic'], ['noclick', '😶 Sin ningún clic']] }],
      row: s => { const pr = J(s.progress, {}); const mod = s.module ? (+s.module + ' · ' + (MODN[s.module] || '')) : ''; /* v868: «Módulo 3 · B1» (antes «Módulo B2») */ const cur = mod && pr[mod] ? pr[mod].pct : 0;
        return `<div class="card ad-row" data-open="${esc(s.code)}"><div class="ad-av">${esc(((s.first || '?')[0] + (s.last || '')[0]).toUpperCase())}</div><div class="grow"><b>${esc(s.first)} ${esc(s.last)}</b> ${s.source === 'prueba' ? chip('🧪 PRUEBA', 'p-free') : ''}${planChip(s)}${s.mailBad ? chip('⚠️ correo', 'p-expired') : ''}${s._trial != null ? (() => { const ti = s._trialI || {}, n = ti.left != null ? ti.left : s._trial; const ed = ti.end ? new Date(ti.end + 'T12:00:00').toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/[.,]/g, '').replace(' de ', ' ') : ''; return s._trial > 0 ? chip('🎁 prueba: ' + n + ' día' + (n === 1 ? '' : 's') + (ed ? ' · hasta ' + ed : '')) + (ti.extra ? chip('➕ ' + ti.extra + ' días dados por administración') : '') : chip('🔒 prueba terminada', 'gray'); })() : ''}${s.status && s.status !== 'activo' ? chip(esc(s.status), 'gray') : ''}
          <small>${esc(s.code)} · ${mod ? 'Módulo ' + mod : 'Sin placement'}</small>
          <div class="ad-rowstats">${mod ? `${bar(cur)}<span>${cur}% de su módulo</span>` : ''}<span>✅ ${+s.classesDone || 0} lecciones de la plataforma</span><span>👩‍🏫 ${s._attended} clases con profe</span><span>🕒 ${s.lastSeen ? fDT(s.lastSeen) : 'nunca'}</span></div>${mailStrip('st:' + s.code, s._mails, s._clicks, s._lastClick)}</div>
          <div class="ad-ract" data-stop><label class="ad-rchk" title="Seleccionar"><input type="checkbox" data-sel="${esc(s.code)}" data-nm="${esc((s.first + ' ' + s.last).trim())}"${SEL[s.code] ? ' checked' : ''}><span></span></label><button class="ad-rbtn" data-ed="${esc(s.code)}" title="Editar" aria-label="Editar">${SVG.pen}</button><button class="ad-rbtn del" data-dl="${esc(s.code)}" data-nm="${esc((s.first + ' ' + s.last).trim())}" title="Borrar" aria-label="Borrar">${SVG.trash}</button></div></div>`; },
      after: (box) => { // v530: editar y borrar desde la lista (también varios a la vez)
        const reload = () => go('students');
        $$('[data-ed]', box).forEach(b => b.onclick = async () => { await studentDetail(b.dataset.ed); const c = $('#d-save'); if (c) setTimeout(() => c.closest('.card').scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); });
        $$('[data-dl]', box).forEach(b => b.onclick = () => delAsk('Estudiantes', b.dataset.dl, b.dataset.nm, 'Se borra su código y sus datos. Ya no podrá entrar a la plataforma.', () => { delete SEL[b.dataset.dl]; reload(); }));
        $$('[data-sel]', box).forEach(c => c.onchange = () => { if (c.checked) SEL[c.dataset.sel] = c.dataset.nm; else delete SEL[c.dataset.sel]; bulkBar(reload); });
        selAll(box, BK_ST, reload); bulkBar(reload); wireMails(box);
        if (!$('#ad-mkpi')) api('aStMailStats').then(m => { if (!m || !m.ok || $('#ad-mkpi') || !$('.ad-filters')) return; $('.ad-filters').insertAdjacentHTML('beforebegin', `<div class="ad-kpis sm" id="ad-mkpi"><div class="ad-kpi"><b>${m.sent}</b><span>✉️ Correos enviados</span><em>últimos 7 días</em></div><div class="ad-kpi prem"><b>${m.clicked}</b><span>👆 Dieron clic</span><em>de ${m.students} estudiantes</em></div><div class="ad-kpi memb"><b>${m.noclick}</b><span>😶 Sin ningún clic</span><em>en 7 días</em></div></div>`); });
      },
      open: (code) => studentDetail(code), empty: 'Aún no hay estudiantes. Crea el primero con “＋ Nuevo estudiante”.' });
  }
  const SEL = {}; // estudiantes seleccionados en la lista
  window.addEventListener('hashchange', () => { if (!/students/.test(location.hash)) { Object.keys(SEL).forEach(k => delete SEL[k]); const b = document.getElementById('ad-bulk'); if (b) b.remove(); } });
  const SVG = { pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>', trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>' };
  const BK_ST = { table: 'Estudiantes', one: 'estudiante', many: 'estudiantes', note: 'Se borran sus códigos y sus datos. Ya no podrán entrar a la plataforma.' };
  function ctSendAsk(ids, names, done) { // v571: enviar contrato (uno o varios)
    const m = modal(`<div class="center"><h2>¿Enviar el contrato?</h2><p class="muted">${names.slice(0, 8).map(esc).join(', ')}${names.length > 8 ? ' y ' + (names.length - 8) + ' más' : ''}.</p><p class="muted">Le llegará un aviso en su portal y un correo para que lo lea y lo acepte. Mientras no lo acepte, los estudiantes no podrán reservar clases con ${ids.length > 1 ? 'ellos' : 'este profe'}. Si ya lo había aceptado, deberá aceptarlo de nuevo.</p><div class="row" style="justify-content:center;margin-top:10px"><button class="btn w" id="cs-no">Cancelar</button><button class="btn k" id="cs-ok">Enviar contrato</button></div></div>`);
    $('#cs-no', m).onclick = () => m.remove();
    $('#cs-ok', m).onclick = async () => { $('#cs-ok', m).disabled = true; const r = await MRAC.call('aCtSend', { key: key(), ids }, { timeout: 120000 }); m.remove(); if (r && r.ok) { toast(r.sent ? `✅ Contrato enviado a ${r.sent} ${r.sent > 1 ? 'profes' : 'profe'}` : 'Ya habían aceptado su contrato'); done && done(); } else { toast(r && r.err === 'network' ? 'La nube tardó en responder. Revisa la lista: el contrato pudo haberse enviado.' : 'No se pudo enviar' + (r && r.err ? ' (' + r.err + ')' : '') + '. Inténtalo de nuevo.', true); done && done(); } }; }
  function accAsk(ids, names, done) { // 🔑 v904: reenviar el acceso (correo con la clave + WhatsApp sin la clave)
    const m = modal(`<div class="center"><h2>¿Enviar el acceso?</h2><p class="muted">${names.slice(0, 8).map(esc).join(', ')}${names.length > 8 ? ' y ' + (names.length - 8) + ' más' : ''}.</p><p class="muted">${ids.length > 1 ? 'Cada uno recibe' : 'Recibe'} un <b>correo con su clave</b> y los primeros pasos, y un <b>WhatsApp</b> que le avisa que su acceso está listo (la clave nunca va por WhatsApp).</p><div class="row" style="justify-content:center;margin-top:10px"><button class="btn w" id="ac-no">Cancelar</button><button class="btn k ad-acc" id="ac-ok">Enviar acceso</button></div></div>`);
    $('#ac-no', m).onclick = () => m.remove();
    $('#ac-ok', m).onclick = async () => { const b = $('#ac-ok', m); b.disabled = true; b.textContent = 'Enviando…'; const r = await MRAC.call('aTAccess', { key: key(), ids }, { timeout: 180000 }); m.remove();
      if (r && r.ok) { toast(r.mails ? `✅ Acceso enviado por correo a ${r.mails} ${r.mails === 1 ? 'profe' : 'profes'}` + (r.wa ? ` · WhatsApp: ${r.was}` : ' · WhatsApp apagado: solo correo') + ((r.bad || []).length ? ' · Sin enviar: ' + r.bad.join(', ') : '') : 'No se envió: ' + (r.bad || []).join(', ') + '. Revisa su clave y su correo en «Editar».', !r.mails); done && done(); }
      else toast(r && r.err === 'network' ? 'La nube tardó en responder. El acceso pudo haberse enviado.' : 'No se pudo enviar' + (r && r.err ? ' (' + r.err + ')' : '') + '. Inténtalo de nuevo.', true); }; }
  function bulkBar(reload, cfg) { cfg = cfg || BK_ST;
    let b = $('#ad-bulk'); const ks = Object.keys(SEL);
    if (!ks.length) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.id = 'ad-bulk'; b.className = 'ad-bulk'; document.body.appendChild(b); }
    b.innerHTML = `<span><b>${ks.length}</b> seleccionado${ks.length > 1 ? 's' : ''}</span><button class="btn w sm" id="bk-no">Quitar selección</button>${cfg.table === 'Profesores' ? `<button class="btn k sm" id="bk-ct">Enviar contrato a ${ks.length}</button><button class="btn k sm ad-acc" id="bk-acc">Enviar acceso a ${ks.length}</button>` : ''}<button class="btn k sm ad-del" id="bk-del">${SVG.trash} Borrar ${ks.length}</button>`;
    $('#bk-no', b).onclick = () => { ks.forEach(k => delete SEL[k]); $$('[data-sel]').forEach(c => c.checked = false); bulkBar(reload, cfg); };
    const bc = $('#bk-ct', b); if (bc) bc.onclick = () => ctSendAsk(ks, ks.map(k => SEL[k]), async () => { ks.forEach(k => delete SEL[k]); await loadRef(); reload(); bulkBar(reload, cfg); });
    const ba = $('#bk-acc', b); if (ba) ba.onclick = () => accAsk(ks, ks.map(k => SEL[k]), () => { ks.forEach(k => delete SEL[k]); $$('[data-sel]').forEach(c => c.checked = false); bulkBar(reload, cfg); }); // 🔑 v904
    $('#bk-del', b).onclick = () => {
      const names = ks.map(k => SEL[k]);
      const m = modal(`<div class="center"><h2>¿Borrar ${ks.length} ${ks.length > 1 ? cfg.many : cfg.one}?</h2><p class="muted">${names.slice(0, 8).map(esc).join(', ')}${names.length > 8 ? ' y ' + (names.length - 8) + ' más' : ''}.</p><p class="muted">${cfg.note}</p><p><b>Esto no se puede deshacer.</b></p><div class="row" style="justify-content:center;margin-top:10px"><button class="btn w" id="bd-no">Cancelar</button><button class="btn k ad-del" id="bd-ok">Sí, borrar ${ks.length}</button></div><p class="muted" id="bd-st"></p></div>`);
      $('#bd-no', m).onclick = () => m.remove();
      $('#bd-ok', m).onclick = async () => { $('#bd-ok', m).disabled = true; $('#bd-no', m).disabled = true; let ok = 0, bad = 0;
        for (let i = 0; i < ks.length; i++) { $('#bd-st', m).textContent = 'Borrando ' + (i + 1) + ' de ' + ks.length + '…'; const r = await api('aDelete', { table: cfg.table, id: ks[i] }).catch(() => null); if (r && r.ok) { ok++; delete SEL[ks[i]]; } else bad++; }
        m.remove(); toast(bad ? `Se borraron ${ok}. ${bad} no se pudieron borrar.` : `Se borraron ${ok} ${ok > 1 ? cfg.many : cfg.one}`); bulkBar(reload, cfg); if (cfg.after) await cfg.after(); reload(); };
    };
  }
  /* ======================= 🗂️ v617 · SELECCIONAR, EDITAR Y BORRAR EN TODAS LAS LISTAS ======================= */
  const GT = {
    Familias: { one: 'familia', many: 'familias', note: 'Se borra el acceso al panel de papás. Los hijos siguen como estudiantes con todo su progreso.' },
    Inscripciones: { one: 'inscripción', many: 'inscripciones', note: 'Se borra el registro de la inscripción. Si ya se convirtió en estudiante, el estudiante no se borra.' },
    Compras: { one: 'pago', many: 'pagos', note: 'Solo se borran pagos pendientes, cancelados o rechazados. Los aprobados tienen comprobante y no se borran.' },
    Reclamos: { one: 'reclamo', many: 'reclamos', note: 'Se borra el reclamo de la lista.' },
    Opiniones: { one: 'opinión', many: 'opiniones', note: 'Se borra la opinión sobre el profe.' },
    OpinionesEscuela: { one: 'opinión', many: 'opiniones', note: 'Se borra la opinión sobre la escuela (y de la página si estaba publicada).' },
    Premios: { one: 'premio', many: 'premios', note: 'Se borra el premio. Si no lo había usado, ya no podrá usarlo.' },
    Interesados: { one: 'interesado', many: 'interesados', note: 'Se borra de la lista y deja de recibir correos.' },
    Placement: { one: 'resultado', many: 'resultados', note: 'Se borra el resultado de la prueba de clasificación.' },
    Reclutamiento: { one: 'aspirante', many: 'aspirantes', note: 'Se borra el aspirante y sus respuestas.' },
    Testimonios: { one: 'testimonio', many: 'testimonios', note: 'Se borra el testimonio y su video de la página.' },
    Ofertas: { one: 'video', many: 'videos', note: 'Se borra la oferta de video.' },
    Tableros: { one: 'tablero', many: 'tableros', note: 'Se borra el tablero de la clase.' },
    Contratos: { one: 'versión del contrato', many: 'versiones del contrato', note: 'Se borra esta versión del texto. Las aceptaciones de los profes se conservan.' },
    Clases: { one: 'clase', many: 'clases', note: 'Si la clase ya se dictó, también sale del pago del profe y del historial del estudiante.' },
    ChatRoom: { one: 'conversación', many: 'conversaciones', note: 'Se borran todos los mensajes de la conversación.' }
  };
  // agrega las acciones a filas ya dibujadas (listas con diseño propio)
  function gaDom(rows, t, items, idf, nmf, reload, o) { o = o || {}; rows.forEach((el, i) => { const x = items[i]; if (!x || el.querySelector('.ad-gact')) return; el.insertAdjacentHTML('beforeend', RA(t, idf(x), nmf(x), o.opt ? o.opt(x) : {})); }); if (rows[0]) wireGA(rows[0].parentElement, t, reload, o); }
  const GFEM = /^(familia|inscripción|opinión|clase|conversación|versión del contrato)$/;
  // casilla + editar + borrar al lado de cada elemento (o.noDel: no se puede borrar · o.noEdit: sin editar)
  function RA(t, id, nm, o) { o = o || {}; id = String(id); return `<div class="ad-ract ad-gact" data-stop>${o.noDel ? '' : `<label class="ad-rchk" title="Seleccionar"><input type="checkbox" data-sel="${esc(id)}" data-nm="${esc(nm)}"${SEL[id] ? ' checked' : ''}><span></span></label>`}${o.noEdit ? '' : `<button class="ad-rbtn" data-ged="${esc(id)}" title="Editar" aria-label="Editar">${SVG.pen}</button>`}${o.noDel ? `<span class="ad-rlock" title="${esc(o.why || 'No se puede borrar')}">🔒</span>` : `<button class="ad-rbtn del" data-gdl="${esc(id)}" data-nm="${esc(nm)}" title="Borrar" aria-label="Borrar">${SVG.trash}</button>`}</div>`; }
  function wireGA(box, t, reload, o) { o = o || {}; if (!box) return; const cfg = Object.assign({ table: t }, GT[t] || { one: 'registro', many: 'registros', note: '' });
    $$('[data-ged]', box).forEach(b => b.onclick = (e) => { e.stopPropagation(); o.edit ? o.edit(b.dataset.ged) : genEdit(t, b.dataset.ged, reload); });
    $$('[data-gdl]', box).forEach(b => b.onclick = (e) => { e.stopPropagation(); gDel(cfg, b.dataset.gdl, b.dataset.nm, () => { delete SEL[b.dataset.gdl]; reload(); }); });
    $$('[data-sel]', box).forEach(c => { c.onclick = (e) => e.stopPropagation(); c.onchange = () => { if (c.checked) SEL[c.dataset.sel] = c.dataset.nm; else delete SEL[c.dataset.sel]; selSync(box); bulkBar(reload, cfg); }; });
    selAll(box, cfg, reload); bulkBar(reload, cfg);
  }
  // «Seleccionar todos» arriba de la lista
  function selAll(box, cfg, reload) { const old = $('.ad-selall', box.parentElement); if (old) old.remove(); const cs = $$('[data-sel]', box); if (!cs.length) return;
    const l = document.createElement('label'); l.className = 'ad-selall'; l.innerHTML = `<span class="ad-rchk"><input type="checkbox" id="ad-sa"><span></span></span><b>Seleccionar ${GFEM.test(cfg.one) ? 'todas' : 'todos'}</b><small>${cs.length} ${cs.length === 1 ? cfg.one : cfg.many}</small>`;
    box.parentElement.insertBefore(l, box); const sa = $('#ad-sa', l);
    sa.onchange = () => { $$('[data-sel]', box).forEach(c => { c.checked = sa.checked; if (sa.checked) SEL[c.dataset.sel] = c.dataset.nm; else delete SEL[c.dataset.sel]; }); bulkBar(reload, cfg); };
    selSync(box); }
  function selSync(box) { const sa = $('#ad-sa'); if (!sa) return; const cs = $$('[data-sel]', box); sa.checked = cs.length > 0 && cs.every(c => c.checked); }
  function gDel(cfg, id, nm, after) {
    const m = modal(`<div class="center"><div class="ad-dlic">${SVG.trash}</div><h2>¿Borrar ${GFEM.test(cfg.one) ? 'esta' : 'este'} ${esc(cfg.one)}?</h2><p><b>${esc(nm)}</b></p><p class="muted">${cfg.note}</p><p><b>Esto no se puede deshacer.</b></p><div class="row" style="justify-content:center;margin-top:10px"><button class="btn w" id="dl-no">Cancelar</button><button class="btn k ad-del" id="dl-ok">Sí, borrar</button></div></div>`);
    $('#dl-no', m).onclick = () => m.remove();
    $('#dl-ok', m).onclick = async () => { $('#dl-ok', m).disabled = true; const r = await api('aDelete', { table: cfg.table, id }); m.remove(); if (r.ok) { toast('Borrado'); after && after(); } else toast(r.err === 'paid' ? 'Los pagos aprobados no se borran (tienen comprobante)' : 'No se pudo borrar'); };
  }
  // ✏️ editor general: muestra los datos del registro y guarda los cambios
  const GLBL = { name: 'Nombre', first: 'Nombre', last: 'Apellido', guardian: 'Papá / mamá', email: 'Correo', email2: 'Segundo correo', whatsapp: 'WhatsApp', city: 'Ciudad', status: 'Estado', note: 'Nota', notes: 'Notas', adminNote: 'Nota de administración', comments: 'Comentarios', text: 'Texto', stars: 'Estrellas', date: 'Fecha', time: 'Hora', topic: 'Tema', plan: 'Plan', amount: 'Valor', code: 'Código', studentName: 'Estudiante', teacherName: 'Profe', info: 'Descripción', active: 'Activo', ord: 'Orden', source: 'Origen', alerts: 'Alerta 7 días', reports: 'Reporte de los lunes', level: 'Nivel', module: 'Módulo', final: 'Puntaje final', phrase: 'Frase', expires: 'Vence', receipt: 'Comprobante', kind: 'Tipo', version: 'Versión', aud: 'Para', pay: 'Pago', duration: 'Duración (min)', consent: 'Autorizó publicar', tags: 'Etiquetas', birth: 'Nacimiento', experience: 'Experiencia', about: 'Sobre mí', classDate: 'Fecha de la clase', classTime: 'Hora de la clase', teacher: 'Profe', student: 'Estudiante', mname: 'Módulo', stage: 'Momento', page: 'Página', score: 'Puntaje', until: 'Vence', listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking', attempt: 'Intento', passed: 'Aprobó', availability: 'Disponibilidad', levels: 'Niveles', schedule: 'Horario', days: 'Días', payment: 'Medio de pago', paid: 'Pagó', ref: 'Referencia', discount: 'Descuento', unit: 'Valor unitario', n: 'Cantidad', method: 'Medio de pago', mpRef: 'Referencia Mercado Pago', pts: 'Guion', st: 'Estado', byName: 'Lo tomó', dur: 'Duración (s)', lastReport: 'Último reporte', updated: 'Actualizado', created: 'Creado', type: 'Tipo', confirmed: 'Confirmada', flags: 'Marcas', meet: 'Enlace', createdBy: 'Creada por', room: 'Conversación', from: 'De', ts: 'Hora', read: 'Leído' };
  const GSKIP = /^(_r|id|fcode|classId|teacherId|groupId|by|usedBy|buyId|decided|decidedAt|auto|consentAt|token|progress|speakingAnswers|files|imgs|pz|parts|items|hw|mods|attendance|students|slotId|mime|proof|poster|video|clicks|lastClick|sent|lastSent|mailed|file|fmime|fname)$/;
  async function genEdit(t, id, reload) {
    const r = await api('aGet', { table: t, id }); if (!r.ok || !r.row) return toast('No se pudo abrir');
    const row = r.row, key = t === 'Familias' ? 'fcode' : 'id', lock = t === 'Compras' && row.status === 'aprobado';
    const ro = (k) => k === key || k === 'date' || k === 'created' || k === 'updated' || (lock && /^(amount|status|receipt|discount|extra|unit|n|plan|kind|code|method|mpRef)$/.test(k));
    const ks = Object.keys(row).filter(k => !GSKIP.test(k));
    const m = modal(`<h2 class="ad-geh">${SVG.pen} Editar ${esc((GT[t] || {}).one || 'registro')}</h2>${lock ? '<p class="muted" style="margin:0 0 8px">Pago aprobado: el valor, el estado y el comprobante no se pueden cambiar.</p>' : ''}<div class="ad-gef">${ks.map(k => { const v = row[k] == null ? '' : String(row[k]); const long = v.length > 70 || k === 'text' || k === 'note' || k === 'notes' || k === 'comments' || k === 'about';
      return `<label><span>${esc(GLBL[k] || k)}</span>${long ? `<textarea class="inp" data-k="${esc(k)}" rows="3"${ro(k) ? ' readonly' : ''}>${esc(v)}</textarea>` : `<input class="inp" data-k="${esc(k)}" value="${esc(v)}"${ro(k) ? ' readonly' : ''}>`}</label>`; }).join('')}</div>
      <div class="row ad-gebt"><button class="btn w" id="ge-no">Cancelar</button><button class="btn k" id="ge-ok">Guardar cambios</button></div>`);
    m.classList.add('ad-gem');
    $('#ge-no', m).onclick = () => m.remove();
    $('#ge-ok', m).onclick = async () => { const ch = {}; $$('[data-k]', m).forEach(i => { if (i.readOnly) return; const k = i.dataset.k; if (String(row[k] == null ? '' : row[k]) !== i.value) ch[k] = i.value; });
      if (!Object.keys(ch).length) { m.remove(); return; } ch[key] = id; $('#ge-ok', m).disabled = true;
      const x = await api('aSave', { table: t, row: ch, gen: true }); if (x.ok) { m.remove(); toast('✅ Cambios guardados'); reload && reload(); } else { $('#ge-ok', m).disabled = false; toast('No se pudo guardar'); } };
  }
  // 🧾 v619: ficha del estudiante · de dónde viene cada clase adicional y todas sus compras
  const PDFI = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>';
  document.addEventListener('click', async (e) => { const b = e.target.closest && e.target.closest('.hx-pdf'); if (!b) return; e.preventDefault(); b.disabled = true; const x = await api('aReceipt', { id: b.dataset.rcd }); b.disabled = false; if (!x.ok || !x.pdf) return toast('No se pudo generar el comprobante');
    const bin = atob(x.pdf), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); const url = URL.createObjectURL(new Blob([u8], { type: 'application/pdf' })), a = document.createElement('a'); a.href = url; a.download = x.name || 'Comprobante.pdf'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); });
  function stuMoney(r) {
    const B = r.bonos || [], all0 = r.buys || [], C = all0.filter(b => b.status === 'aprobado' || b.status === 'rechazado'), nInt = all0.filter(b => b.status === 'pendiente' || b.status === 'cancelado').length, tb = B.reduce((t, b) => t + (+b.n || 0), 0), okN = C.filter(b => b.status === 'aprobado').length;
    const KN = { buy: 'Compra con Mercado Pago', fam: 'Pago de familia', gift: 'Regalo de la escuela 🎁' };
    const why = (b) => b.kind === 'gift' ? String(b.reason || '').replace(/^Regalo de la escuela ?🎁? ?·? ?/, '') : '';
    const what = (b) => b.kind === 'extra' ? (+b.n === 1 ? '1 clase adicional' : b.n + ' clases adicionales') : b.kind === 'fam' ? 'Pago de familia · ' + esc(b.planName || '') : esc(b.planName || b.plan) + (+b.extra ? ' + ' + b.extra + ' extra' : '');
    const stt = (b) => b.status === 'aprobado' ? '<i class="bz bz-ok">✓ Pagado</i>' : b.status === 'rechazado' ? '<i class="bz bz-no">Rechazado</i>' : '<i class="bz bz-p">Intento sin pagar</i>';
    return `<details class="hx" ${tb || okN ? 'open' : ''}><summary><span class="hx-st"><b>Clases adicionales y compras</b><small>${tb} ${tb === 1 ? 'clase adicional' : 'clases adicionales'} en este ciclo · ${okN} ${okN === 1 ? 'pago' : 'pagos'}</small></span></summary>
      <div class="hx-h"><b>➕ Clases adicionales de este ciclo</b><span class="hx-tot">${tb} en total</span></div>
      ${B.length ? B.map(b => `<div class="hx-r"><span class="hx-n ${b.kind}">+${b.n}</span><div class="hx-g"><b>${KN[b.kind]}</b><small>${fDT(b.date)}${b.receipt ? ' · ' + esc(b.receipt) : ''}${why(b) ? ' · ' + esc(why(b)) : ''}</small></div></div>`).join('') : '<p class="hx-e">No tiene clases adicionales en este ciclo.</p>'}
      <div class="hx-h" style="margin-top:14px"><b>💳 Compras con Mercado Pago</b><span class="hx-tot">${C.length}</span></div>
      ${C.length ? C.map(b => `<div class="hx-r"><div class="hx-g"><b>${what(b)} · ${moneyB(b)}</b><small>${fDT(b.decidedAt || b.date)}</small></div>${stt(b)}${b.status === 'aprobado' ? `<button class="hx-pdf" data-rcd="${esc(b.id)}">${PDFI} ${esc(b.receipt || 'Comprobante')}</button>` : ''}</div>`).join('') : '<p class="hx-e">Aún no tiene compras.</p>'}${nInt ? `<p class="hx-e">+ ${nInt} ${nInt === 1 ? 'intento' : 'intentos'} sin pagar (abrió Mercado Pago y no terminó · no es dinero recibido). Los ves en Pagos.</p>` : ''}</details>`;
  }
  function _studentsEnd() {
  }
  function studentForm(s, isNew) {
    s = s || {};
    return `<div class="ad-form">
      <label>Nombre<input class="inp" name="first" value="${esc(s.first)}" required></label><label>Apellido<input class="inp" name="last" value="${esc(s.last)}"></label>
      <label>Correo<input class="inp" name="email" type="email" value="${esc(s.email)}"></label><label>WhatsApp<input class="inp" name="whatsapp" inputmode="tel" value="${esc(s.whatsapp)}"></label>
      <label>Papá / mamá <small>(solo si es menor de edad)</small><input class="inp" name="guardian" value="${esc(s.guardian)}" placeholder="Nombre del acudiente"></label><label>Segundo correo <small>(el otro padre o madre · recibe los mismos correos)</small><input class="inp" name="email2" type="email" value="${esc(s.email2)}"></label><label>Segundo WhatsApp <small>(el otro padre o madre · opcional)</small><input class="inp" name="whatsapp2" inputmode="tel" value="${esc(s.whatsapp2)}"></label>
      <label class="np-birth">Fecha de nacimiento <small>(define si es Kids, Teens o Adulto)</small><input class="inp" name="birth" type="date" max="${todayISO()}" value="${esc(s.birth)}"></label>
      <label>Módulo de su ruta<select class="inp" name="module"><option value="">Que haga la prueba de clasificación</option>${[1, 2, 3, 4].map(n => `<option value="${n}" ${String(s.module) === String(n) ? 'selected' : ''}>Módulo ${n} · ${MODN[n]}</option>`).join('')}</select></label>
      ${isNew ? `<label>Código <small>(vacío = automático)</small><input class="inp" name="code" placeholder="Ej: LAURA-2026" style="text-transform:uppercase"></label>` : `<label>Estado<select class="inp" name="status">${['activo', 'inactivo', 'archivado'].map(x => `<option ${s.status === x ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`}
      <label class="full">Notas internas<textarea class="inp" name="notes" rows="2">${esc(s.notes)}</textarea></label></div>`;
  }
  const formData = (root) => { const o = {}; $$('[name]', root).forEach(i => { o[i.name] = i.type === 'checkbox' ? (i.checked ? 'sí' : 'no') : i.value.trim(); }); return o; };
  function newStudent(prefill) {
    const m = modal(`<h2>＋ Nuevo estudiante</h2>${studentForm(prefill || {}, true)}
      <label class="ad-lab">Plan inicial</label><div class="ad-plans">${['free', 'membership', 'premium', 'premium8', 'premium12', 'premium16', 'premium20'].map((k, i) => `<label class="ad-pl"><input type="radio" name="_plan" value="${k}" ${i ? '' : 'checked'}><span>${PLAN[k].join(' ')}</span></label>`).join('')}</div>
      <div class="ad-form" id="np-m" style="display:none"><label>Meses<select class="inp" id="np-mo">${[1, 2, 3, 6, 12].map(n => `<option>${n}</option>`).join('')}</select></label><label>Valor pagado<input class="inp" id="np-amt" inputmode="numeric" placeholder="Automático"></label></div>
      <label class="ad-pl" style="margin:12px 0"><input type="checkbox" id="np-send" checked><span>📩 Enviarle sus datos de acceso (código y enlace) por <b>correo</b> y <b>WhatsApp</b></span></label>
      <button class="btn k block lg" id="np-ok">Crear estudiante</button>`);
    $$('[name=_plan]', m).forEach(r => r.onchange = () => { const pl = $('[name=_plan]:checked', m).value; $('#np-m', m).style.display = pl === 'free' ? 'none' : ''; });
    $('#np-ok', m).onclick = async () => {
      const d = formData($('.ad-form', m)); delete d._plan; if (!d.first) return toast('Escribe el nombre');
      const plan = $('[name=_plan]:checked', m).value; const send = $('#np-send', m).checked;
      if (send && !d.email && !d.whatsapp) return toast('Escribe el correo o el WhatsApp para enviarle sus datos');
      const w = send && d.whatsapp ? window.open('', '_blank') : null; // se abre ya (si no, el navegador lo bloquea) y luego carga WhatsApp
      if (w) w.document.write('<p style="font:18px sans-serif;text-align:center;margin-top:40px">⏳ Preparando el mensaje de WhatsApp…</p>');
      $('#np-ok', m).disabled = true; $('#np-ok', m).textContent = 'Creando…';
      const r = await api('aSave', { table: 'Estudiantes', row: Object.assign(d, { code: d.code ? d.code.toUpperCase() : '', source: 'admin' }) });
      if (!r.ok) { if (w) w.close(); $('#np-ok', m).disabled = false; $('#np-ok', m).textContent = 'Crear estudiante'; return toast(r.err === 'dup_student' ? `⚠️ Esa persona ya existe: ${r.name} (${r.code}). El acceso gratuito es una sola vez por persona.` : r.err === 'code_exists' ? '⚠️ Ese código ya está en uso por otro estudiante o profe. Escribe otro.' : 'No se pudo crear'); }
      if (plan !== 'free') await api('aPlan', { code: r.row.code, plan, months: +$('#np-mo', m).value, amount: $('#np-amt', m).value.replace(/\D/g, '') || undefined });
      m.remove(); if (TAB === 'students') students();
      if (!send) return shareCode(r.row);
      const s2 = r.row; let mailed = false;
      if (s2.email) { const rw = await api('aWelcome', { code: s2.code }); mailed = !!(rw && rw.ok && rw.mailed); }
      s2.plan = plan; if (w) w.location.href = waLink(s2.whatsapp, accessMsg(s2));
      modal(`<div class="center"><div style="font-size:44px">✅</div><h2>${esc(s2.first)} ya tiene su acceso</h2><div class="ad-code">${esc(s2.code)}</div>
        <p>${s2.email ? (mailed ? '📧 Se le envió el correo con su código y el enlace a <b>' + esc(s2.email) + '</b>.' : '⚠️ No se pudo enviar el correo. Revisa la dirección.') : '📧 Sin correo registrado.'}</p>
        <p>${s2.whatsapp ? '💬 Se abrió WhatsApp con el mensaje listo: solo dale <b>Enviar</b>.' + ` <a href="${waLink(s2.whatsapp, accessMsg(s2))}" target="_blank" rel="noopener">Abrir otra vez</a>` : '💬 Sin WhatsApp registrado.'}</p></div>`);
    };
  }
  // 🧪 estudiante de prueba: sin cobro, sin correos ni WhatsApp, sin el límite de "una vez por persona"; sirve para probar Kids, Teens y Adultos
  function testStudent() {
    const y = new Date().getFullYear(), bd = (age) => `${y - age}-01-15`;
    const m = modal(`<h2>🧪 Estudiante de prueba</h2><p class="muted">Para probar la plataforma como Kids, Teens o Adulto. No se cobra, no se envían correos ni WhatsApp y no cuenta como acceso gratuito.</p>
      <div class="ad-tpre">${[['Kids', 10], ['Teens', 14], ['Adulto', 30]].map(([n, a]) => `<button type="button" class="btn w sm" data-age="${a}">${n} · ${a} años</button>`).join('')}</div>
      <div class="ad-form"><label>Nombre<input class="inp" name="first" value="Prueba"></label><label>Apellido<input class="inp" name="last" value="Kids"></label>
      <label class="np-birth">Fecha de nacimiento <small>(define si es Kids, Teens o Adulto)</small><input class="inp" name="birth" type="date" max="${todayISO()}" value="${bd(10)}"></label>
      <label>Cómo empieza<select class="inp" name="module"><option value="todo" selected>🔓 Todo habilitado: todos los módulos y temas abiertos (para revisar)</option><option value="">📝 Desde la prueba de clasificación (experiencia completa)</option>${[1, 2, 3, 4].map(n => `<option value="${n}">Directo al Módulo ${n} · ${MODN[n]}</option>`).join('')}</select></label>
      <label>Plan de prueba<select class="inp" id="tp-plan"><option value="premium8" selected>💎 Premium · 8 clases (experiencia completa: reservas y clase en vivo)</option><option value="premium12">⭐ Premium · 12 clases</option><option value="premium">👑 Premium · 4 clases</option><option value="membership">🖥️ Plataforma (sin clases con profe)</option><option value="free">🎁 Acceso gratuito (3 días · 3 temas · 1 clase gratis)</option></select></label>
      <label>Código <small>(vacío = automático)</small><input class="inp" name="code" placeholder="Ej: PRUEBA-KIDS" style="text-transform:uppercase"></label></div>
      <button class="btn k block lg" id="tp-ok">Crear estudiante de prueba</button>`);
    const ln = $('[name=last]', m), b = $('[name=birth]', m);
    $('#tp-plan', m).onchange = (e) => { if (e.target.value === 'free') $('[name=module]', m).value = ''; }; // 🎁 v606: el acceso gratuito se prueba como un estudiante real (desde la clasificación)
    $$('[data-age]', m).forEach(x => x.onclick = () => { const a = +x.dataset.age; b.value = bd(a); b.dispatchEvent(new Event('input', { bubbles: true })); ln.value = a < 12 ? 'Kids' : a < 18 ? 'Teens' : 'Adulto'; });
    $('#tp-ok', m).onclick = async () => {
      const d = formData($('.ad-form', m)); if (!d.first) return toast('Escribe el nombre'); if (!d.birth) return toast('Escribe la fecha de nacimiento');
      const code = (d.code || ('PRUEBA-' + (d.last || d.first).normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase() + '-' + Math.floor(100 + Math.random() * 900))).toUpperCase();
      $('#tp-ok', m).disabled = true; $('#tp-ok', m).textContent = 'Creando…';
      const FREE = $('#tp-plan', m).value === 'free'; if (FREE && d.module === 'todo') d.module = '';
      const ALL = d.module === 'todo'; if (ALL) d.module = '1';
      const r = await api('aSave', { table: 'Estudiantes', force: true, row: Object.assign(d, { code, source: 'prueba', plan: $('#tp-plan', m).value, planStart: FREE ? '' : todayISO(), planEnd: FREE ? '' : addDays(todayISO(), 365), notes: '🧪 Estudiante de prueba creado por administración' + (ALL ? ' [TODO] · todos los módulos y temas habilitados' : '') }) });
      if (!r.ok) { $('#tp-ok', m).disabled = false; $('#tp-ok', m).textContent = 'Crear estudiante de prueba'; return toast(r.err === 'code_exists' ? '⚠️ Ese código ya existe. Escribe otro.' : 'No se pudo crear'); }
      m.remove(); if (TAB === 'students') students();
      modal(`<div class="center"><div style="font-size:44px">🧪</div><h2>Estudiante de prueba listo</h2><p>${esc(r.row.first)} ${esc(r.row.last)} · ${esc(AGEN(r.row.birth))}</p><div class="ad-code">${esc(r.row.code)}</div>
        <p class="muted">${FREE ? 'Tiene el <b>acceso gratuito real</b>: 3 días, los 3 primeros temas y su <b>clase gratis</b> con un profe (con la confirmación antes de la clase). ' : ''}${ALL ? 'Tiene <b>toda la plataforma habilitada</b>: los 4 módulos, todos los temas y los exámenes finales abiertos, sin esperar fechas ni porcentajes.' : r.row.module ? 'Empieza directo en el Módulo ' + esc(r.row.module) + '.' : 'Empieza como un estudiante nuevo: guía del primer día y prueba de clasificación.'} Entra con este código (mejor en una ventana de incógnito para no cerrar tu sesión de administración).</p>${/^premium/.test(r.row.plan) ? '<p class="muted" style="font-size:13px">Puede reservar clases con los profes reales como cualquier estudiante. El profe la verá marcada como 🧪 estudiante de prueba; avísale antes para que sepa que es una prueba.</p>' : ''}<p class="muted" style="font-size:13px">Para vivirlo otra vez desde cero después de una actualización: ábrelo en Estudiantes → ♻️ Reiniciar progreso.</p>
        <a class="btn k" href="${BASE}?ingresar=1" target="_blank" rel="noopener">Abrir la plataforma</a></div>`);
    };
  }
  const AGEN = (b) => { if (!/^\d{4}-\d{2}-\d{2}/.test(b || '')) return ''; const t = new Date(); let a = t.getFullYear() - +b.slice(0, 4); if (t.getMonth() + 1 < +b.slice(5, 7) || (t.getMonth() + 1 === +b.slice(5, 7) && t.getDate() < +b.slice(8, 10))) a--; return (a < 12 ? 'Kids' : a < 18 ? 'Teens' : 'Adulto') + ' · ' + a + ' años'; };
  // sin emojis: WhatsApp Web los muestra como signos negros (�) cuando llegan por enlace
  const gFirst = (s) => String(s.guardian || '').trim().split(/\s+/)[0]; // 👨‍👩‍👧 estudiante menor: el WhatsApp es del papá o la mamá
  const POLICY = '\n\n*Importante:* las clases individuales no son acumulables. Resérvalas durante el periodo mensual; las que no se usen antes del vencimiento se vencen y no se recuperan.\n\n*POLÍTICA DE RESERVAS Y CANCELACIONES*\nLas clases se reservan solo en la plataforma, desde el día siguiente y hasta con 5 días de anticipación. Cancelación sin penalización mínimo 12 horas antes. Cancelación tardía o inasistencia: la clase se descuenta del plan y no será repuesta.';
  const isFree = (s) => !s.plan || s.plan === 'free';
  const accessMsg = (s) => (s.guardian
    ? `¡Hola ${gFirst(s)}! ${s.first} ya tiene su acceso a la plataforma de mrarrieta.com.\n\n*Código de acceso de ${s.first}:* ${s.code}\n*Entra aquí:* ${BASE}\n\n${s.first} escribe su código en la plataforma y empieza a aprender. Ustedes pueden revisar su avance desde ahí mismo.${isFree(s) ? `\n\nDurante sus *${s.trial2 ? '2 días más' : '3 días'} de prueba gratis*, ${s.first} va a aprender inglés HABLANDO desde el primer día: la plataforma escucha su pronunciación y le ayuda a corregirla al instante.\n\n🎁 Si se inscriben en las 24 horas siguientes a que termine la prueba, le regalamos *1 clase con profe* en su primer mes. ¡Es el mejor momento para que ${s.first} siga avanzando!` : ''}`
    : `¡Hola ${s.first}! Bienvenido(a) a la plataforma de mrarrieta.com.\n\n*Tu código de acceso:* ${s.code}\n*Entra aquí:* ${BASE}\n\nEscribe tu código en la plataforma y empieza a aprender.${isFree(s) ? `\n\nDurante tus *${s.trial2 ? '2 días más' : '3 días'} de prueba gratis* vas a aprender inglés HABLANDO: la plataforma te escucha, te corrige y te pone a hablar desde el primer día.\n\n🎁 Si te inscribes en las 24 horas siguientes a que termine tu prueba, te regalamos *1 clase con profe* en tu primer mes. ¡Es el mejor momento para seguir avanzando!` : ''}`) + (/^premium/.test(s.plan) ? POLICY : '');
  const accessMsg2 = (s) => accessMsg(s).replace('¡Hola ' + gFirst(s) + '!', '¡Hola!'); // para el otro padre o madre
  const hiMsg2 = (s) => `Hola, te escribimos de mrarrieta.com sobre ${s.first}.`;
  const hiMsg = (s) => s.guardian ? `Hola ${gFirst(s)}, te escribimos de mrarrieta.com sobre ${s.first}.` : 'Hola ' + s.first + '.';
  function shareCode(s) {
    const msg = accessMsg(s);
    const m = modal(`<div class="center"><div style="font-size:44px">🔑</div><h2>Código de ${esc(s.first)}</h2><div class="ad-code">${esc(s.code)}</div><p class="muted">${s.guardian ? 'Se envía al WhatsApp de ' + esc(s.guardian) + ' (papá/mamá).' : 'Envíaselo por WhatsApp o cópialo.'}</p>
      <textarea class="inp" rows="6" readonly>${esc(msg)}</textarea><div class="row" style="justify-content:center;margin-top:10px"><button class="btn w" id="sc-c">📋 Copiar mensaje</button>${s.whatsapp ? `<a class="btn ad-wa" target="_blank" rel="noopener" href="${waLink(s.whatsapp, msg)}">💬 Enviar por WhatsApp${s.whatsapp2 ? ' · ' + esc(gFirst(s) || 'papá/mamá') : ''}</a>` : ''}${s.whatsapp2 ? `<a class="btn ad-wa" target="_blank" rel="noopener" href="${waLink(s.whatsapp2, accessMsg2(s))}">💬 Enviar al otro padre/madre</a>` : ''}</div></div>`);
    $('#sc-c', m).onclick = () => copy(msg);
  }
  async function studentDetail(code) {
    view().innerHTML = '<div class="ad-loading">⏳ Cargando estudiante…</div>'; window.scrollTo(0, 0);
    const r = await api('aGet', { table: 'Estudiantes', id: code }); if (!r.ok) return view().innerHTML = `${back()}<p class="ad-err">No se encontró.</p>`, wireBack(() => go('students'));
    const s = r.row, st = r.state, pr = J(s.progress, {}); const k = st.expired ? 'expired' : (st.pkg || st.eff);
    view().innerHTML = `${back()}
      <div class="card ad-dhead"><div class="ad-av lg">${esc(((s.first || '?')[0] + (s.last || '')[0]).toUpperCase())}</div><div class="grow"><h1>${esc(s.first)} ${esc(s.last)}</h1>
        <p>${chip((PLAN[k] || PLAN.free).join(' '), 'p-' + (/^premium/.test(k) ? 'premium' : k))} <button class="ad-codebtn" id="d-code" title="Copiar">${esc(s.code)} 📋</button></p>
        <p class="muted">${s.email ? '📧 ' + esc(s.email) + ' ' + (s.mailBad ? chip('⚠️ Correo con problemas', 'p-expired') : s.mailOk ? chip('✅ Correo confirmado', '') : chip('⏳ Sin confirmar', 'gray')) : ''} ${s.whatsapp ? ' · 📱 ' + esc(s.whatsapp) : ''} ${s.birth ? ' · 🎂 ' + fD(s.birth, { day: 'numeric', month: 'long', year: 'numeric' }) : ''}</p>${s.guardian ? `<p class="muted ad-par">Papá o mamá: <b>${esc(s.guardian)}</b>${s.fam ? ' · ' + esc(s.fam) : ''} ${s.pconf ? chip('✓ Confirmó la cuenta', '') : s.pself === 'si' ? chip('Sin confirmar', 'gray') : ''}</p>` : ''}</div>
        ${s.email && !s.mailOk ? `<p class="ad-mailbox">${s.mailBad ? 'Este correo <b>rebotó</b>: no recibe mensajes. Corrígelo en <b>Datos del estudiante</b> (abajo) y guarda.' : 'El estudiante aún no ha tocado «Confirmar mi correo».'} <button class="btn w sm" id="d-mc">✉️ Enviar confirmación</button><button class="btn w sm" id="d-mok">✅ Marcar como verificado</button></p>` : ''}
        <div class="ad-dact">${s.whatsapp ? `<a class="btn ad-wa sm" target="_blank" rel="noopener" href="${waLink(s.whatsapp, hiMsg(s))}">💬 WhatsApp${s.guardian ? ' (papá/mamá)' : ''}</a>` : ''}${s.whatsapp2 ? `<a class="btn ad-wa sm" target="_blank" rel="noopener" href="${waLink(s.whatsapp2, hiMsg2(s))}">💬 WhatsApp (otro padre/madre)</a>` : ''}<button class="btn w sm" id="d-share">🔑 Enviar código</button><button class="btn w sm" id="d-rst">♻️ Reiniciar progreso</button><button class="btn w sm ad-del" id="d-del">🗑️ Borrar</button></div></div>
      <div class="card ad-plan"><h3>💎 Plan</h3>
        <p>${st.eff === 'free' && !st.expired ? 'Acceso gratuito: prueba de clasificación + los 3 primeros temas.' : `${PLAN[s.plan] ? PLAN[s.plan].join(' ') : ''} · desde ${fD(s.planStart)} hasta <b>${fD(s.planEnd)}</b> ${st.expired ? chip('VENCIDO', 'p-expired') : st.daysLeft !== null ? chip(st.daysLeft + ' días restantes', st.daysLeft <= 5 ? 'p-expired' : 'gray') : ''}`}</p>
        ${r.trial != null ? `<p class="ad-t2">${r.trial > 0 ? '🎁 Acceso gratuito activo: ' + r.trial + ' día' + (r.trial > 1 ? 's' : '') + ' restante' + (r.trial > 1 ? 's' : '') + (s.trial2 ? ' (segundo acceso)' : '') : s.trial2 ? '🔒 Ya usó su segundo acceso gratuito (' + fD(s.trial2) + ').' : `🔒 Su acceso gratuito terminó. <button class="btn k sm" id="d-t2">🎁 Reactivar acceso gratuito · 2 días</button>`}</p>` : ''}
        <p class="ad-cpl">Cambiar a otro plan</p><div class="ad-planbtns"><button class="btn w" data-plan="membership">🖥️ Plataforma</button><span class="ad-pn"><select class="inp" id="d-pn">${Array.from({ length: 17 }, (_, i) => i + 4).map(n => `<option value="${n}"${n === 8 ? ' selected' : ''}>${n} clases</option>`).join('')}</select><button class="btn k" data-plan="premium" data-pn="1">👑 Premium</button></span>${s.plan !== 'free' ? `<button class="btn w" data-plan="${esc(s.plan)}" data-renew="1">🔁 Renovar ${esc(PLAN[s.plan][1])}</button><button class="btn w" data-plan="free">🟢 Pasar a gratuito</button>` : ''}</div>
        ${st.eff === 'premium' && r.credits ? `<div class="ad-cred"><span>🎯 Clases individuales: <b>${r.credits.vipUsed}/${r.credits.vipTotal}</b> usadas${r.credits.vipBonus ? ' (incluye ' + r.credits.vipBonus + ' adicionales)' : ''}</span><span>Ciclo: ${fD(r.credits.cycleStart)} → ${fD(r.credits.cycleEnd)}</span></div>` : ''}
        ${(r.plans || []).length ? `<details><summary>Historial de pagos/planes (${r.plans.length})</summary><div class="ad-mini">${r.plans.map(p => `<div class="ad-mrow"><b>${PLAN[p.plan] ? PLAN[p.plan].join(' ') : esc(p.plan)} · ${esc(p.months || 0)} mes(es) · ${money(p.amount)}</b><span>${fDT(p.date)} · ${fD(p.start)} → ${fD(p.end)}${p.note ? ' · ' + esc(p.note) : ''}</span></div>`).join('')}</div></details>` : ''}${stuMoney(r)}</div>
      <div class="card"><h3>🧭 Progreso en su ruta</h3><p class="muted">Módulo actual: <b>${s.module ? 'Módulo ' + s.module + ' · ' + MODN[s.module] : 'aún sin placement'}</b>${window.MRGOAL ? ' · 🧭 Objetivo: ' + MRGOAL.chip(J(s.goal, null)) : ''}${s.moduleBy ? ' (' + (s.moduleBy === 'admin' ? 'asignado por administración' : 'por prueba de clasificación') + ')' : ''} · ✅ ${+s.classesDone || 0} lecciones · ⚡ ${+s.xp || 0} puntos · 🕒 última conexión ${s.lastSeen ? fDT(s.lastSeen) : 'nunca'}</p>
        <div class="ad-mods">${['A1', 'A2', 'B2', 'B2+'].map(id => { const x = pr[id] || { done: 0, total: 0, pct: 0 }; return `<div class="ad-mod${x.passed ? ' ok' : ''}"><b>${id === 'B2' ? 'B1' : id === 'B2+' ? 'B2' : id}</b>${bar(x.pct)}<span>${x.done}/${x.total || '—'} lecciones · ${x.pct || 0}%${x.passed ? ' · 🎓 aprobado' : ''}</span></div>`; }).join('')}</div>
        <p class="muted" style="margin:8px 0 0">🔐 <b>Datos personales:</b> ${s.datosOk ? 'autorizó el ' + esc(fDT(s.datosOk)) : 'sin registro de autorización (creado antes de la nueva política)'} · <b>Promociones:</b> ${s.mkt === 'sí' ? 'sí' : s.mkt === 'no' ? 'no, no le envíes promociones' : '—'}</p>
        ${s.voz ? `<p class="muted" style="margin:8px 0 0">🎙️ <b>Voz por dispositivo:</b> ${esc(s.voz)}</p>` : ''}
        ${(r.placements || []).length ? `<h4>📝 Exámenes de clasificación</h4><div class="ad-mini">${r.placements.map(p => `<button class="ad-mrow" data-pl="${esc(p.id)}"><b>${esc(p.level || ('Módulo ' + p.module))} · nota ${esc(p.final)}</b><span>${fDT(p.date)} · ▶ ver y escuchar audios</span></button>`).join('')}</div>` : ''}</div>
      <div class="card"><h3>👩‍🏫 Clases con profesores · ${r.classes.filter(c => c.attended).length} asistidas</h3>${r.classes.length ? `<div class="ad-mini">${r.classes.map(c => `<div class="ad-mrow"><b>${c.type === 'vip' ? '🎯 Individual' : c.type === 'club' ? '🎙️ Club' : '👥 Grupal'} · ${fD(c.date)} ${fT(c.time)} · ${esc(c.teacher)}</b><span>${c.status === 'done' ? (c.attended ? '✅ asistió' : '❌ no asistió') : c.status === 'scheduled' ? '📅 programada' : c.status === 'cancelled' ? 'cancelada' : '❌ no asistió'}</span></div>`).join('')}</div>` : '<p class="muted">Sin clases todavía.</p>'}
        </div>
      <div class="card"><h3>✏️ Datos del estudiante</h3>${studentForm(s, false)}<button class="btn k" id="d-save">💾 Guardar cambios</button></div>`;
    wireBack(() => go('students'));
    $('#d-code').onclick = () => copy(s.code);
    if ($('#d-mc')) $('#d-mc').onclick = async () => { const x = await api('aMail', { code: s.code, op: 'send' }); toast(x.ok ? '✉️ Enviado a ' + s.email + '. Cuando toque el botón, aparecerá ✅ Correo confirmado.' : 'No se pudo enviar'); };
    if ($('#d-mok')) $('#d-mok').onclick = async () => { const x = await api('aMail', { code: s.code, op: 'ok' }); if (x.ok) { toast('✅ Correo marcado como verificado'); studentDetail(s.code); } }; $('#d-share').onclick = () => shareCode(s); $('#d-rst').onclick = () => { const m = modal(`<div class="center"><div style="font-size:44px">♻️</div><h2>¿Reiniciar el progreso de ${esc(s.first)}?</h2><p class="muted">Se borran sus clases completadas, puntos y resultado de la prueba de clasificación. Su código y su plan se conservan. Al volver a entrar empezará desde cero.</p><div class="row" style="justify-content:center"><button class="btn w" id="rs-n">Cancelar</button><button class="btn k" id="rs-y">♻️ Sí, reiniciar</button></div></div>`);
      $('#rs-n', m).onclick = () => m.remove(); $('#rs-y', m).onclick = async () => { $('#rs-y', m).disabled = true; const r = await api('aReset', { code: s.code }); m.remove(); if (r.ok) { toast('♻️ Progreso reiniciado'); studentDetail(s.code); } else toast('No se pudo reiniciar'); }; };
    $('#d-del').onclick = () => delAsk('Estudiantes', s.code, (s.first + ' ' + s.last).trim(), 'Se borra su código y sus datos. Ya no podrá entrar a la plataforma.', () => go('students'));
    $$('[data-pl]').forEach(x => x.onclick = () => placementDetail(x.dataset.pl, () => studentDetail(code)));
    $$('[data-plan]').forEach(b => b.onclick = () => planModal(s, b.dataset.pn ? PREMK($('#d-pn').value) : b.dataset.plan, !!b.dataset.renew));
    if ($('#d-t2')) $('#d-t2').onclick = () => { const m = modal(`<div class="center"><div style="font-size:44px">🎁</div><h2>¿Dar 2 días más gratis a ${esc(s.first)}?</h2><p class="muted">Entra con el mismo código (${esc(s.code)}). Le llega un correo con sus datos y la duración (2 días). Solo se puede dar una vez.</p><p class="muted" style="font-size:13px">Si no usó su clase gratis, la vuelve a tener. Si ya la tomó, no.</p><label style="display:flex;gap:8px;align-items:flex-start;justify-content:center;text-align:left;margin:4px auto 14px;max-width:420px;font-size:14px;cursor:pointer"><input type="checkbox" id="t2-fc" style="margin-top:3px"><span><b>Darle otra vez la clase gratis</b><br><small class="muted">Solo aplica si se le canceló porque no la confirmó a tiempo.</small></span></label><div class="row" style="justify-content:center"><button class="btn w" id="t2-n">Cancelar</button><button class="btn k" id="t2-y">✅ Sí, activar</button></div></div>`);
      $('#t2-n', m).onclick = () => m.remove(); $('#t2-y', m).onclick = async () => { $('#t2-y', m).disabled = true; const x = await api('aTrial2', { code: s.code, again: $('#t2-fc', m) && $('#t2-fc', m).checked ? 1 : 0 }); m.remove(); if (x.ok) { const s2 = Object.assign({}, s, { trial2: new Date().toISOString().slice(0, 10) }); studentDetail(s.code);
        const m2 = modal(`<div class="center"><div style="font-size:44px">✅</div><h2>Acceso gratuito reactivado</h2><p class="muted">${x.mailed ? '📧 Ya le llegó el correo con su código y la duración (2 días).' : '⚠️ No tiene correo registrado o no se pudo enviar.'}</p><p class="muted">${x.fc ? '🎁 Puede reservar su clase gratis hoy.' : '🎁 Sin clase gratis en estos 2 días.'}</p>${s.whatsapp ? `<a class="btn k" id="t2-wa" target="_blank" rel="noopener" href="${waLink(s.whatsapp, accessMsg(s2))}">📲 Enviar credenciales por WhatsApp</a>` : '<p class="muted">No tiene WhatsApp registrado.</p>'}<p><button class="btn w sm" id="t2-ok">Listo</button></p></div>`);
        $('#t2-ok', m2).onclick = () => m2.remove(); if ($('#t2-wa', m2)) $('#t2-wa', m2).addEventListener('click', () => setTimeout(() => m2.remove(), 400)); } else toast(x.err || 'No se pudo activar'); }; };
    $('#d-save').onclick = async () => { const d = formData($('.ad-form', view())); const b = $('#d-save'); b.disabled = true;
      const res = await api('aSave', { table: 'Estudiantes', row: Object.assign(d, { code: s.code }) }); b.disabled = false; if (res.ok) { toast('✅ Guardado'); studentDetail(code); } else toast('No se pudo guardar'); };
  }
  function planModal(s, plan, renew) {
    const free = plan === 'free';
    const m = modal(`<h2>${free ? '🟢 Pasar a acceso gratuito' : (renew ? '🔁 Renovar ' : 'Activar ') + PLAN[plan].join(' ')}</h2>
      <p class="muted">${esc(s.first)} ${esc(s.last)} · ${esc(s.code)}</p>
      ${free ? '<p>El estudiante conservará su progreso, pero solo tendrá abiertos los 3 primeros temas.</p>' : `<div class="ad-form"><label>Meses<select class="inp" id="pm-m">${[1, 2, 3, 6, 12].map(n => `<option>${n}</option>`).join('')}</select></label>
        <label>Valor pagado (COP)<input class="inp" id="pm-a" inputmode="numeric" value="${PRICE[plan]}"></label>
        <label>Fecha de vencimiento <small>(opcional, manual)</small><input class="inp" id="pm-e" type="date"></label><label>Nota<input class="inp" id="pm-n" placeholder="Ej: transferencia Bancolombia 11 oct"></label></div>
        <label class="ad-chk"><input type="checkbox" id="pm-mail" checked> Enviarle correo de confirmación</label>
        <p class="muted" id="pm-info"></p>`}
      <button class="btn k block lg" id="pm-ok">${free ? 'Confirmar' : '✅ Activar plan'}</button>`);
    if (!free) { const upd = () => { const mo = +$('#pm-m', m).value; $('#pm-a', m).value = PRICE[plan] * mo; $('#pm-info', m).textContent = renew || s.plan === plan ? 'Si el plan sigue activo, los meses se suman a la fecha actual de vencimiento.' : 'El plan empieza hoy.'; }; $('#pm-m', m).onchange = upd; upd(); }
    $('#pm-ok', m).onclick = async () => { $('#pm-ok', m).disabled = true;
      const r = await api('aPlan', free ? { code: s.code, plan: 'free' } : { code: s.code, plan, months: +$('#pm-m', m).value, amount: $('#pm-a', m).value.replace(/\D/g, ''), end: $('#pm-e', m).value || undefined, note: $('#pm-n', m).value, notify: $('#pm-mail', m).checked });
      m.remove(); if (r.ok) { toast(free ? 'Listo' : `✅ ${PLAN[plan][1]} activo hasta ${fD(r.row.planEnd)}`); studentDetail(s.code); } else toast('No se pudo actualizar el plan'); };
  }

  /* ======================= INSCRIPCIONES ======================= */
  const ENR_ST = [['nuevo', '🆕 Nuevo'], ['pagada', '💳 Pagada'], ['contactado', '📞 Contactado'], ['inscrito', '✅ Inscrito'], ['descartado', '🗑 Descartado']];
  const planName = (k) => (/^premium\d*$/.test(k || '') ? '👑 Premium' : { free: '🎁 Acceso gratuito', membership: '🖥️ Plataforma' }[k] || k || '—');
  function enroll() {
    list('enroll', { title: '📝 Inscripciones', sub: `Solo aparecen las inscripciones con el pago aprobado · Formulario: ${BASE}inscripcion.html`,
      filters: [{ k: 'status', opts: [['', 'Todos los estados']].concat(ENR_ST) }],
      row: x => `<div class="card ad-row" data-open="${esc(x.id)}"><div class="ad-av">${esc((x.first || '?')[0].toUpperCase())}</div><div class="grow"><b>${esc(x.first)} ${esc(x.last)}</b> ${chip((ENR_ST.find(s => s[0] === x.status) || ['', x.status])[1], 'st-' + x.status)}
        <small>${planName(x.plan)} · ${fDT(x.date)}</small><div class="ad-rowstats"><span>📧 ${esc(x.email)}</span><span>📱 ${esc(x.whatsapp)}</span>${x.code ? `<span>🔑 ${esc(x.code)}</span>` : ''}</div></div></div>`,
      ga: { t: 'Inscripciones', id: x => x.id, nm: x => (x.first + ' ' + x.last).trim() }, open: (id, x) => enrollDetail(x), empty: 'Aún no hay inscripciones. Comparte el formulario de inscripción.' });
  }
  function enrollDetail(x) {
    view().innerHTML = `${back()}<div class="card ad-dhead"><div class="ad-av lg">${esc((x.first || '?')[0].toUpperCase())}</div><div class="grow"><h1>${esc(x.first)} ${esc(x.last)}</h1><p>${planName(x.plan)} · ${fDT(x.date)}</p></div>
      <div class="ad-dact">${x.whatsapp ? `<a class="btn ad-wa sm" target="_blank" rel="noopener" href="${waLink(x.whatsapp, '¡Hola ' + x.first + '! Te escribimos de mrarrieta.com por tu inscripción.')}">💬 WhatsApp</a>` : ''}</div></div>
      <div class="card"><div class="ad-kv">${[['Correo', x.email], ['WhatsApp', x.whatsapp], ['Fecha de nacimiento', x.birth ? fD(x.birth, { day: 'numeric', month: 'long', year: 'numeric' }) : ''], ['Ciudad / país', x.city], ['Plan de interés', planName(x.plan)], ['Nivel aproximado', x.level], ['Horario preferido', [x.schedule, x.days].filter(Boolean).join(' · ')], ['Medio de pago', x.payment], ['¿Cómo nos conoció?', x.source], ['Comentarios', x.comments]].map(([k, v]) => `<span>${k}</span><b>${esc(v || '—')}</b>`).join('')}</div></div>
      <div class="card"><h3>Acceso a la plataforma</h3>${x.code ? `<p>✅ Ya tiene código: <button class="ad-codebtn" id="e-open">${esc(x.code)} → ver estudiante</button></p>` : `<p class="muted">Crea su estudiante con un clic: se genera su código, queda con <b>Acceso gratuito</b> y le llega un correo con el código. Si ya pagó, actívale el plan desde su ficha.</p><button class="btn k lg" id="e-conv">🔑 Crear acceso (código)</button>`}</div>
      <div class="card"><h3>Seguimiento</h3><div class="ad-form"><label>Estado<select class="inp" id="e-st">${ENR_ST.map(([v, n]) => `<option value="${v}" ${x.status === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="full">Notas<textarea class="inp" id="e-n" rows="2">${esc(x.notes)}</textarea></label></div><button class="btn w" id="e-sv">💾 Guardar</button></div>`;
    wireBack(() => go('enroll'));
    if ($('#e-open')) $('#e-open').onclick = () => studentDetail(x.code);
    if ($('#e-conv')) $('#e-conv').onclick = async () => { $('#e-conv').disabled = true; $('#e-conv').textContent = 'Creando…'; const r = await api('aConvert', { id: x.id }); if (r.ok) { x.code = r.code; x.status = 'inscrito'; toast('✅ Acceso creado: ' + r.code); shareCode({ code: r.code, first: x.first, whatsapp: x.whatsapp }); enrollDetail(x); } else { toast('No se pudo crear'); $('#e-conv').disabled = false; } };
    $('#e-sv').onclick = async () => { const r = await api('aStatus', { table: 'Inscripciones', id: x.id, status: $('#e-st').value, notes: $('#e-n').value }); if (r.ok) { x.status = $('#e-st').value; x.notes = $('#e-n').value; toast('✅ Guardado'); } };
  }

  /* ======================= ARCHIVOS / AUDIOS ======================= */
  async function fileBlobUrl(id) { const r = await api('aFile', { id }); if (!r.ok) return null; if (r.big || !r.b64) return { drive: r.url }; const bin = atob(r.b64); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return { url: URL.createObjectURL(new Blob([u8], { type: r.mime })), drive: r.url, name: r.name, mime: r.mime }; }
  function audioList(files, answers) {
    const ans = J(answers, []);
    const fl = J(files, []).filter(f => /audio|webm/.test(f.mime || ''));
    if (!fl.length && !ans.length) return '<p class="muted">Sin grabaciones.</p>';
    const rows = fl.length ? fl : ans;
    return `<div class="ad-audios">${rows.sort((a, b) => (+a.i || 0) - (+b.i || 0)).map(f => { const a = ans.find(x => +x.i === +f.i) || {}; return `<div class="ad-au"><div class="ad-au-h"><b>🎤 Pregunta ${esc(f.i || '')}</b><small>${esc(f.label || a.task || '')}</small></div>
      ${a.score !== undefined && a.score !== '' ? `<span class="ad-sc">Nota: ${esc(String(a.score).replace('.', ','))} / 10</span>` : ''}${(f.transcript || a.transcript) ? `<p class="ad-tr">“${esc(f.transcript || a.transcript)}”</p>` : ''}${f.fileId ? `<div class="ad-au-p" data-f="${esc(f.fileId)}"><button class="btn w sm">▶ Escuchar</button><a class="ad-drive" target="_blank" rel="noopener" href="https://drive.google.com/file/d/${esc(f.fileId)}/view">Abrir en Drive</a></div>` : '<small class="muted">(audio no subido)</small>'}</div>`; }).join('')}</div>`;
  }
  function wireAudios(root) {
    $$('.ad-au-p', root).forEach(p => { const b = $('button', p); b.onclick = async () => { b.disabled = true; b.textContent = '⏳ Cargando…'; const f = await fileBlobUrl(p.dataset.f);
      if (!f) { b.disabled = false; b.textContent = '▶ Reintentar'; return toast('No se pudo cargar el audio'); }
      if (!f.url) { window.open(f.drive, '_blank'); b.disabled = false; b.textContent = '▶ Escuchar'; return; }
      const au = document.createElement('audio'); au.controls = true; au.src = f.url; au.className = 'ad-player'; b.replaceWith(au); au.play().catch(() => { }); }; });
  }

  /* ======================= PLACEMENT ======================= */
  function placement() {
    list('placement', { title: '🧭 Prueba de clasificación', sub: 'Resultados y audios de Speaking',
      row: x => `<div class="card ad-row" data-open="${esc(x.id)}"><div class="ad-av">${esc((x.name || '?')[0].toUpperCase())}</div><div class="grow"><b>${esc(x.name)}</b> ${chip(esc(x.level || ('Módulo ' + x.module)), 'p-membership')}
        <small>${fDT(x.date)} · ${esc(x.attempt)} ${x.code ? '· 🔑 ' + esc(x.code) : ''}</small><div class="ad-rowstats"><span>🎧 ${esc(x.listening)}</span><span>👀 ${esc(x.reading)}</span><span>✍️ ${esc(x.writing)}</span><span>🎤 ${esc(x.speaking)}</span><span><b>Nota ${esc(x.final)}</b></span><span>🔊 ${J(x.files, []).length} audios</span></div></div></div>`,
      ga: { t: 'Placement', id: x => x.id, nm: x => x.name || x.email || 'Resultado' }, open: (id) => placementDetail(id, () => go('placement')), empty: 'Aún nadie ha tomado la prueba de clasificación con la nube activa.' });
  }
  async function placementDetail(id, onBack) {
    view().innerHTML = '<div class="ad-loading">⏳ Cargando…</div>'; window.scrollTo(0, 0);
    const r = await api('aGet', { table: 'Placement', id }); if (!r.ok) return; const x = r.row; const mods = J(x.mods, {});
    view().innerHTML = `${back()}<div class="card ad-dhead"><div class="ad-av lg">${esc((x.name || '?')[0].toUpperCase())}</div><div class="grow"><h1>${esc(x.name)}</h1><p>${chip(esc(x.level || ''), 'p-membership')} ${x.timedOut ? chip('⏱ se acabó el tiempo', 'gray') : ''}</p><p class="muted">${fDT(x.date)} · ${esc(x.attempt)} · ${esc(x.email)} ${x.whatsapp ? '· ' + esc(x.whatsapp) : ''}</p></div>
      <div class="ad-dact">${x.code ? `<button class="btn w sm" id="p-st">🎓 Ver estudiante</button>` : ''}${x.whatsapp ? `<a class="btn ad-wa sm" target="_blank" rel="noopener" href="${waLink(x.whatsapp, 'Hola ' + x.name + ' 👋')}">💬</a>` : ''}</div></div>
      <div class="card"><h3>Resultados</h3><div class="ad-scores">${[['🎧 Listening', x.listening], ['👀 Reading', x.reading], ['✍️ Writing', x.writing], ['🎤 Speaking', x.speaking], ['⭐ Nota final', x.final]].map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b>${bar(+v * 10)}</div>`).join('')}</div>
        <h4>Dominio por módulo</h4><div class="ad-mods">${[1, 2, 3, 4].map(n => `<div class="ad-mod${+x.module === n ? ' ok' : ''}"><b>${MODN[n]}</b>${bar(mods[n])}<span>${mods[n] != null ? mods[n] + '%' : '—'}${+x.module === n ? ' · 📍 empieza aquí' : ''}</span></div>`).join('')}</div></div>
      <div class="card"><h3>🎤 Grabaciones de Speaking</h3>${audioList(x.files, x.speakingAnswers)}</div>`;
    wireBack(onBack); wireAudios(view()); if ($('#p-st')) $('#p-st').onclick = () => studentDetail(x.code);
  }

  /* ======================= RECLUTAMIENTO ======================= */
  const REC_ST = [['nuevo', '🆕 Nuevo'], ['entrevista', '📞 Entrevista'], ['contratado', '✅ Contratado'], ['descartado', '🗑 Descartado']];
  function recruit() {
    list('recruit', { title: '👩‍🏫 Proceso de selección', sub: `Formulario para candidatos: ${BASE}reclutamiento.html`,
      filters: [{ k: 'status', opts: [['', 'Todos los estados']].concat(REC_ST) }, { k: 'passed', opts: [['', 'Aprobados y no aprobados'], ['sí', '✅ Aprobados'], ['no', '❌ No aprobados']] }],
      row: x => `<div class="card ad-row" data-open="${esc(x.id)}"><div class="ad-av">${esc((x.name || '?')[0].toUpperCase())}</div><div class="grow"><b>${esc(x.name)}</b> ${chip(x.passed === 'sí' ? '✅ Aprobó' : '❌ No aprobó', x.passed === 'sí' ? 'p-premium' : 'p-expired')} ${chip((REC_ST.find(s => s[0] === x.status) || ['', x.status])[1], 'st-' + x.status)}
        <small>${fDT(x.date)} · ${esc(x.city)} · ${esc(x.experience)}</small><div class="ad-rowstats"><span>🎧 ${esc(x.listening)}</span><span>👀 ${esc(x.reading)}</span><span>✍️ ${esc(x.writing)}</span><span>🎤 ${esc(x.speaking)}</span><span><b>Final ${esc(x.final)}</b></span><span>${J(x.cv, null) ? '📄 CV' : 'sin CV'}</span></div></div></div>`,
      ga: { t: 'Reclutamiento', id: x => x.id, nm: x => x.name || 'Aspirante' }, open: (id) => recruitDetail(id), empty: 'Aún no hay candidatos. Comparte el enlace del proceso de selección.' });
  }
  async function recruitDetail(id) {
    view().innerHTML = '<div class="ad-loading">⏳ Cargando…</div>'; window.scrollTo(0, 0);
    const r = await api('aGet', { table: 'Reclutamiento', id }); if (!r.ok) return; const x = r.row; const cv = J(x.cv, null);
    view().innerHTML = `${back()}<div class="card ad-dhead"><div class="ad-av lg">${esc((x.name || '?')[0].toUpperCase())}</div><div class="grow"><h1>${esc(x.name)}</h1><p>${chip(x.passed === 'sí' ? '✅ APROBÓ' : '❌ NO APROBÓ', x.passed === 'sí' ? 'p-premium' : 'p-expired')} · nota final <b>${esc(x.final)}</b></p><p class="muted">${fDT(x.date)} · 📧 ${esc(x.email)} · 📱 ${esc(x.whatsapp)}</p></div>
      <div class="ad-dact">${x.whatsapp ? `<a class="btn ad-wa sm" target="_blank" rel="noopener" href="${waLink(x.whatsapp, 'Hola ' + x.name + '. Te escribimos de mrarrieta.com por tu proceso de selección.')}">💬 WhatsApp</a>` : ''}</div></div>
      <div class="card"><div class="ad-kv">${[['Ciudad / país', x.city], ['Experiencia', x.experience], ['Disponibilidad', x.availability], ['Sobre el candidato', x.about]].map(([k, v]) => `<span>${k}</span><b>${esc(v || '—')}</b>`).join('')}</div>
        <h4>📄 Hoja de vida</h4>${cv ? `<div class="row"><button class="btn w" id="r-cv">⬇️ Descargar ${esc(cv.name)}</button><a class="btn w" target="_blank" rel="noopener" href="https://drive.google.com/file/d/${esc(cv.fileId)}/view">Abrir en Drive</a></div>` : '<p class="muted">No adjuntó hoja de vida.</p>'}</div>
      <div class="card"><h3>Resultados de la prueba</h3><div class="ad-scores">${[['🎧 Listening', x.listening], ['👀 Reading', x.reading], ['✍️ Writing', x.writing], ['🎤 Speaking', x.speaking], ['⭐ Final', x.final]].map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b>${bar(+v * 10)}</div>`).join('')}</div></div>
      <div class="card"><h3>🎤 Grabaciones de Speaking</h3>${audioList(x.files, x.speakingAnswers)}</div>
      <div class="card"><h3>Seguimiento</h3><div class="ad-form"><label>Estado<select class="inp" id="r-st">${REC_ST.map(([v, n]) => `<option value="${v}" ${x.status === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="full">Notas<textarea class="inp" id="r-n" rows="2">${esc(x.notes)}</textarea></label></div>
        <div class="row"><button class="btn w" id="r-sv">💾 Guardar</button><button class="btn k" id="r-hire">🧑‍🏫 Crear como profesor</button></div></div>`;
    wireBack(() => go('recruit')); wireAudios(view());
    if ($('#r-cv')) $('#r-cv').onclick = async () => { const f = await fileBlobUrl(cv.fileId); if (!f) return toast('No se pudo descargar'); if (!f.url) return window.open(f.drive, '_blank'); const a = document.createElement('a'); a.href = f.url; a.download = cv.name || 'hoja_de_vida'; a.click(); };
    $('#r-sv').onclick = async () => { const res = await api('aStatus', { table: 'Reclutamiento', id: x.id, status: $('#r-st').value, notes: $('#r-n').value }); if (res.ok) toast('✅ Guardado'); };
    $('#r-hire').onclick = () => teacherEdit({ name: x.name, email: x.email, whatsapp: x.whatsapp }, async () => { await api('aStatus', { table: 'Reclutamiento', id: x.id, status: 'contratado' }); });
  }

  /* ======================= PROFESORES ======================= */
  /* v789 · bloquear la disponibilidad de un profe (enfermedad, calamidad familiar, permiso o viaje) desde administración */
  const offOn = (t) => { const d = new Date(); const t0 = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); return !!t.offBack || (!!t.offUntil && String(t.offUntil) >= t0); }; /* v876: también mientras espera que el profe vuelva */
  function offAsk(tid, name, after) { let kind = 'enfermedad', days = 1;
    const K = [['enfermedad', 'Enfermedad'], ['calamidad', 'Calamidad familiar'], ['viaje', 'Permiso o viaje']];
    const m = modal(`<div class="ad-off"><h3>Bloquear disponibilidad</h3><p class="muted">${esc(name)}</p><div class="ad-offl">Motivo</div><div class="ad-offc">${K.map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join('')}</div>
      <div class="ad-offl">¿Cuántos días? (empiezan a contar desde hoy)</div><div class="ad-offs"><button type="button" data-d="-1">−</button><b id="of-n">1</b><button type="button" data-d="1">+</button></div>
      <div class="ad-offl">Mensaje para sus estudiantes *</div><textarea id="of-m" rows="3" maxlength="300" placeholder="Ej: El profe está incapacitado. Tu clase volvió a tu saldo."></textarea>
      <p class="muted" style="font-size:12.5px">Se cancelan sus clases de esos días (vuelven al saldo de cada estudiante), se ocultan sus horarios y, al terminar, el profe mismo los habilita cuando esté listo. Sin multa.</p><button class="btn k" id="of-ok">Bloquear</button></div>`);
    const paint = () => { m.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', b.dataset.k === kind)); m.querySelector('#of-n').textContent = days + (days === 1 ? ' día' : ' días'); };
    m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { kind = b.dataset.k; paint(); }); m.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { days = Math.max(1, Math.min(30, days + +b.dataset.d)); paint(); }); paint();
    m.querySelector('#of-ok').onclick = async () => { const msg = m.querySelector('#of-m').value.trim(); if (msg.length < 10) { toast('Escribe el mensaje para sus estudiantes (mínimo 10 caracteres).'); return; } const b = m.querySelector('#of-ok'); b.disabled = true; b.textContent = 'Bloqueando…';
      const r = await api('aTeacherOff', { tid, kind, days, msg }); if (r && r.ok) { m.remove(); toast('✅ Bloqueado · ' + (r.cancelled || 0) + ' clase(s) cancelada(s)'); await loadRef(); after && after(); } else { b.disabled = false; b.textContent = 'Bloquear'; toast((r && r.err) || 'No se pudo'); } }; }
  function teachers() {
    list('teachers', { title: '🧑‍🏫 Profesores', sub: `Portal de profes (disponibilidad y asistencia): ${BASE}profesores.html`, add: '＋ Nuevo profesor', onAdd: () => teacherEdit({}),
      row: t => { const s = REF.teachers.find(x => x.id === t.id) || {}; return `<div class="card ad-row tl-row" data-open="${esc(t.id)}" data-tk="${t.active === 'no' ? 'ina' : 'act'}${s.ctAccepted ? '' : ' ctp'}${offOn(t) ? ' blk' : ''}"><div class="ad-av${t.photo ? ' has' : ''}">${t.photo ? `<img src="${esc(t.photo)}" alt="">` : esc((t.name || '?')[0].toUpperCase())}</div><div class="grow"><b>${esc(t.name)}</b> ${t.active === 'no' ? chip('inactivo', 'gray') : chip('activo', 'p-premium')} ${s.ctAccepted ? chip('contrato aceptado', 'ct-ok') : s.ctSentYr ? chip('contrato enviado · pendiente', 'ct-pend') : chip('contrato sin enviar', 'gray')}${offOn(t) ? chip(t.offBack && !(t.offUntil) ? 'permiso terminado · esperando que vuelva' : 'bloqueado hasta ' + fD(t.offUntil, { day: 'numeric', month: 'short' }), 'off') : ''}
        <small>${esc(t.pin || t.code)}${t.pin && String(t.pin).trim().length < 6 ? ' <b style="color:#E84040">· muy corto: cámbialo (mínimo 6)</b>' : ''}</small><div class="tl-k"><b>${s.taughtTotal || 0}</b> clases dictadas · <b>${s.taughtMonth || 0}</b> este mes · <b>${s.upcoming || 0}</b> programadas</div></div>
        <div class="ad-ract" data-stop><label class="ad-rchk" title="Seleccionar"><input type="checkbox" data-sel="${esc(t.id)}" data-nm="${esc(t.name)}"${SEL[t.id] ? ' checked' : ''}><span></span></label>${s.ctAccepted ? '' : `<button class="btn sm ${s.ctSentYr ? 'w' : 'k'} ad-ctsend" data-ct="${esc(t.id)}" data-nm="${esc(t.name)}">${s.ctSentYr ? 'Reenviar contrato' : 'Enviar contrato'}</button>`}${offOn(t) ? `<button class="btn sm w" data-on="${esc(t.id)}">Desbloquear</button>` : `<button class="btn sm ad-offb" data-off="${esc(t.id)}" data-nm="${esc(t.name)}">Bloquear</button>`}<button class="ad-rbtn" data-ed="${esc(t.id)}" title="Editar" aria-label="Editar">${SVG.pen}</button><button class="ad-rbtn del" data-dl="${esc(t.id)}" data-nm="${esc(t.name)}" title="Borrar" aria-label="Borrar">${SVG.trash}</button></div></div>`; },
      size: 200,
      after: (box, rows) => { // v533: editar, borrar y seleccionar también en profesores
        try { /* v856: lupa + filtros (Todos · Activos · Contrato pendiente · Bloqueados) */
          const q = $('#ad-q'); if (q) { q.placeholder = 'Buscar profe por nombre o código'; q.closest('.ad-filters').classList.add('tl-s'); }
          const R0 = $$('.tl-row', box), n = (k) => R0.filter((r) => !k || r.dataset.tk.split(' ').indexOf(k) >= 0).length;
          let fb = $('#tl-f'); if (fb) fb.remove(); box.insertAdjacentHTML('beforebegin', `<div class="tl-f" id="tl-f">${[['', 'Todos'], ['act', 'Activos'], ['ctp', 'Contrato pendiente'], ['blk', 'Bloqueados']].map(([k, t]) => `<button type="button" data-tf="${k}"${k === (window.__TLF || '') ? ' class="on"' : ''}>${t} ${n(k)}</button>`).join('')}</div>`);
          const ap = () => { const k = window.__TLF || ''; R0.forEach((r) => r.hidden = !!k && r.dataset.tk.split(' ').indexOf(k) < 0); $$('#tl-f [data-tf]').forEach((b) => b.classList.toggle('on', b.dataset.tf === k)); };
          $$('#tl-f [data-tf]').forEach((b) => b.onclick = () => { window.__TLF = b.dataset.tf; ap(); }); ap();
        } catch (e) { }
        const reload = () => go('teachers'); const cfg = { table: 'Profesores', one: 'profesor', many: 'profesores', note: 'Se borran sus códigos y sus espacios libres. El historial de clases dictadas se conserva.', after: () => loadRef() };
        $$('[data-ed]', box).forEach(b => b.onclick = () => { const t = rows.find(x => x.id === b.dataset.ed); if (t) teacherEdit(t, () => go('teachers')); });
        $$('[data-off]', box).forEach(b => b.onclick = () => offAsk(b.dataset.off, b.dataset.nm, reload)); // v789
        $$('[data-on]', box).forEach(b => b.onclick = async () => { b.disabled = true; const r = await api('aTeacherOn', { tid: b.dataset.on }); if (r && r.ok) { toast('✅ Horario disponible otra vez'); await loadRef(); reload(); } else { b.disabled = false; toast((r && r.err) || 'No se pudo'); } });
        $$('[data-ct]', box).forEach(b => b.onclick = () => ctSendAsk([b.dataset.ct], [b.dataset.nm], async () => { await loadRef(); reload(); })); // v571
        $$('[data-dl]', box).forEach(b => b.onclick = () => delAsk('Profesores', b.dataset.dl, b.dataset.nm, cfg.note + ' Si tiene grupos o clubs asignados, asígnale otro profe.', async () => { delete SEL[b.dataset.dl]; await loadRef(); reload(); }));
        $$('[data-sel]', box).forEach(c => c.onchange = () => { if (c.checked) SEL[c.dataset.sel] = c.dataset.nm; else delete SEL[c.dataset.sel]; bulkBar(reload, cfg); });
        selAll(box, cfg, reload); bulkBar(reload, cfg);
        tprBox(); // 🎓 v596
      },
      open: (id) => teacherDetail(id), empty: 'Aún no hay profesores. Crea el primero.' });
    payCard();
  }
  /* 🎓 v596 · Prueba del profe: avance de cada profe en su experiencia como estudiante (30 días) */
  function tprBox() {
    const v = view(); if (!v || $('#tpr-adm', v)) return;
    const L = (REF.teachers || []).filter(t => t.tpr); if (!L.length) return;
    const ids = ['A1', 'A2', 'B2', 'B2+'];
    const ago = (iso) => { if (!iso) return 'Aún no entra'; const d = Math.round((new Date(todayISO() + 'T12:00:00') - new Date(String(iso).slice(0, 10) + 'T12:00:00')) / 864e5); return d <= 0 ? 'Hoy' : d === 1 ? 'Ayer' : 'Hace ' + d + ' días'; };
    const row = (t) => { const x = t.tpr, mid = ids[(+x.module || 1) - 1] || 'A1', m = (x.mods || {})[mid] || {}, tot = +m.total || 0, dn = +m.done || 0, pc = tot ? Math.round(dn / tot * 100) : 0;
      const pic = t.photo || (window.MRPROFPIC && MRPROFPIC(t.name)) || '';
      const st = t.stars ? `★ ${String(t.stars).replace('.', ',')}` : '★ Profe nuevo';
      return `<tr><td><div class="tpa-t">${pic ? `<img src="${esc(pic)}" alt="">` : `<span class="tpa-av">${esc((t.name || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase())}</span>`}<div><b>${esc(t.name)}</b><span class="tpa-st">${st}</span></div></div></td>
        <td><span class="tpa-mb"><i style="width:${pc}%"></i></span>Módulo ${+x.module || 1} · ${tot ? dn + ' de ' + tot + ' lecciones' : 'aún no empieza'}</td><td>${ago(x.lastSeen)}</td></tr>`; };
    const html = `<div class="card tpa" id="tpr-adm"><h3>Plataforma del estudiante</h3><p class="tpa-s">Avance de cada profe en la plataforma del estudiante</p>
      <div class="tpa-w"><table><thead><tr><th>PROFE</th><th>AVANCE</th><th>ÚLTIMA VEZ</th></tr></thead><tbody>${L.map(row).join('')}</tbody></table></div>
      <p class="tpa-n">Cada profe entra cuando quiera desde Herramientas → Entrar como estudiante. Siempre disponible.</p></div>`;
    const inp = $$('input', v).find(i => /Buscar/.test(i.placeholder || '')); let anchor = inp; while (anchor && anchor.parentElement && anchor.parentElement !== v) anchor = anchor.parentElement;
    if (anchor && anchor.parentElement === v) anchor.insertAdjacentHTML('beforebegin', html); else v.insertAdjacentHTML('afterbegin', html);
  }
  // 💰 pagos a profesores (dentro de la pestaña Profesores)
  async function payCard() {
    const v = view(); v.insertAdjacentHTML('beforeend', `<div class="card" id="py-card" style="margin-top:16px"><h3>💰 Pagos a profesores</h3><p class="muted">Los profes cobran solo las clases <b>dictadas</b>. Si el profe se conecta y el estudiante no asiste, se paga el valor de inasistencia. Las canceladas no se pagan. Marca cada mes como <b>pagado</b> cuando hagas la transferencia: el profe recibe un aviso y un correo.</p>
      <div class="ad-form"><label>Mes<input class="inp" type="month" id="py-m" value="${todayISO().slice(0, 7)}"></label></div><div id="py-out" class="ad-mini"><p class="muted">⏳ Calculando…</p></div>
      <details style="margin-top:12px"><summary><b>⚙️ Valores de pago</b> <small class="muted">(cámbialos cuando se actualicen cada año)</small></summary><div class="ad-form" style="margin-top:8px"><label>Valor por clase dictada (COP)<input class="inp" inputmode="numeric" id="py-rate"></label><label>Valor si el estudiante no asiste (COP)<input class="inp" inputmode="numeric" id="py-ns"></label></div><button class="btn k" id="py-sv">💾 Guardar valores</button></details></div>`);
    const COP = n => '$' + Math.round(+n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    /* v575 · detalle de lo que se le paga a cada profe: clases, inasistencias, penalizaciones y videos */
    const PST = { done: ['Clase dictada', 'ok'], noshow: ['El estudiante no asistió', 'ns'], tnoshow: ['El profe no se conectó · penalización', 'bad'], tlate: ['El profe llegó tarde · penalización', 'bad'], cancelled: ['Cancelada a tiempo · no se paga', 'off'], latecancel: ['Cancelada tarde · no se paga', 'off'], 'sin-asistentes': ['Sin asistentes · no se paga', 'off'] };
    const H12 = (x) => { const m = /^(\d{1,2}):(\d{2})/.exec(x || ''); if (!m) return x || ''; let hh = +m[1]; const ap = hh >= 12 ? 'p. m.' : 'a. m.'; hh = hh % 12 || 12; return hh + ':' + m[2] + ' ' + ap; };
    const DD = (d) => { try { return new Date(d + 'T12:00:00').toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return d; } };
    const payDetail = (t) => { const it = t.items || [], ct = t.content || [], bn = t.bonus || []; if (!it.length && !ct.length && !bn.length) return '<p class="muted">Sin movimientos este mes.</p>';
      const sum = (f) => it.filter(f).reduce((a, x) => a + (+x.amount || 0), 0);
      const rows = it.map(x => { const st = PST[x.status] || [x.status, 'off']; return `<tr><td>${esc(DD(x.date))}<small>${esc(H12(x.time))}</small></td><td>${esc(x.who || '—')}<small>${x.type === 'club' ? 'Clase grupal' : 'Clase individual'}</small></td><td><span class="ad-pd-st ${st[1]}">${st[0]}</span></td><td class="r">${(+x.amount || 0) < 0 ? '−' + COP(-x.amount) : COP(x.amount)}</td></tr>`; }).join('')
        + bn.map(x => `<tr><td>${esc(DD(x.date))}<small>inscripción</small></td><td>${esc(x.who)}<small>${esc(x.plan || 'Premium')} · prueba del ${esc(DD(x.classDate))}</small></td><td><span class="ad-pd-st ok">Bono por inscripción</span></td><td class="r">${COP(x.amount)}</td></tr>`).join('')
        + ct.map(x => `<tr><td>${esc(DD(x.date))}<small>aprobado</small></td><td>${esc(x.topic)}<small>Video para redes</small></td><td><span class="ad-pd-st vid">Video aprobado</span></td><td class="r">${COP(x.amount)}</td></tr>`).join('');
      const L = [['Clases dictadas', t.done, sum(x => x.status === 'done')], ['Inasistencias del estudiante', t.noshow, sum(x => x.status === 'noshow')], ['Penalizaciones', t.tnoshow, sum(x => x.status === 'tnoshow' || x.status === 'tlate')], ['Videos aprobados', ct.length, t.contentTotal || 0], ['Bonos por inscripción', bn.length, t.bonusTotal || 0]].filter(x => x[1]);
      return `<table class="ad-pd-t"><thead><tr><th>Fecha</th><th>Detalle</th><th>Estado</th><th class="r">Valor</th></tr></thead><tbody>${rows}</tbody></table><div class="ad-pd-s">${L.map(x => `<div><span>${x[0]} <b>(${x[1]})</b></span><b>${x[2] < 0 ? '−' + COP(-x[2]) : COP(x[2])}</b></div>`).join('')}<div class="tt"><span>Total a pagar</span><b>${COP(t.total)}</b></div></div>`; };
    const loadPay = async () => { const o = $('#py-out'); if (!o) return; o.innerHTML = '<p class="muted">⏳ Calculando…</p>'; const p = await api('aPayroll', { month: $('#py-m').value });
      if (!p.ok) { o.innerHTML = '<p class="muted">No se pudo calcular.</p>'; return; }
      const tot = p.teachers.reduce((a, t) => a + t.total, 0), pend = p.teachers.filter(t => !t.paid).reduce((a, t) => a + t.total, 0);
      o.innerHTML = p.teachers.length ? p.teachers.map(t => `<div class="ad-pay-row"><div><b>${esc(t.name)}</b><small class="muted" style="display:block">${t.done} dictada(s) · ${t.noshow} inasist.${t.content && t.content.length ? ' · ' + t.content.length + ' video(s)' : ''}${t.bonus && t.bonus.length ? ' · ' + t.bonus.length + ' bono(s)' : ''}${t.tnoshow ? ' · <span style="color:#b91c1c">' + t.tnoshow + ' penalización(es)</span>' : ''}</small></div><b>${COP(t.total)}</b><span class="tp-paid ${t.paid ? 'ok' : 'pend'}">${t.paid ? '✅ Pagado' : '⏳ Pendiente'}</span><button class="btn ${t.paid ? 'w' : 'k'} sm" data-pay="${esc(t.id)}" data-st="${t.paid ? '0' : '1'}">${t.paid ? 'Marcar pendiente' : '💰 Marcar pagado'}</button></div><div class="ad-pd-w"><button class="ad-pd-b" data-pd="${esc(t.id)}">Ver detalle ▾</button><div class="ad-pd" id="pd-${esc(t.id)}" hidden>${payDetail(t)}</div></div>`).join('') + `<div class="ad-pay-row"><b>Total del mes</b><b>${COP(tot)}</b><span class="muted">Pendiente: <b>${COP(pend)}</b></span><span></span></div>` : '<p class="muted">No hay clases registradas en este mes.</p>';
      $$('[data-pd]', o).forEach(b => b.onclick = () => { const d = $('#pd-' + b.dataset.pd); d.hidden = !d.hidden; b.textContent = d.hidden ? 'Ver detalle ▾' : 'Ocultar detalle ▴'; });
      $$('[data-pay]', o).forEach(b => b.onclick = async () => { const paid = b.dataset.st === '1'; if (paid && !confirm('¿Confirmas que ya se realizó este pago? El profe recibirá un aviso.')) return; b.disabled = true; const r = await api('aPaySet', { teacherId: b.dataset.pay, month: $('#py-m').value, paid }); if (r.ok) { toast(paid ? '✅ Pago registrado. El profe ya fue notificado.' : 'Marcado como pendiente'); loadPay(); } else { b.disabled = false; toast('No se pudo guardar'); } }); };
    $('#py-m').onchange = loadPay; loadPay();
    const cf = await api('aList', { table: 'Config', size: 200 }); const conf = {}; (cf.rows || []).forEach(x => conf[x.key] = x.value);
    if (!$('#py-rate')) return; $('#py-rate').value = conf.pay_rate || '21800'; $('#py-ns').value = conf.pay_noshow || '10000';
    $('#py-sv').onclick = async () => { const b = $('#py-sv'); b.disabled = true; const rate = $('#py-rate').value.replace(/\D/g, ''), ns = $('#py-ns').value.replace(/\D/g, ''); if (!rate || !ns) { b.disabled = false; return toast('Escribe los dos valores'); }
      await api('aSave', { table: 'Config', row: { key: 'pay_rate', value: rate } }); await api('aSave', { table: 'Config', row: { key: 'pay_noshow', value: ns } }); b.disabled = false; toast('✅ Valores guardados'); loadPay(); };
  }
  /* ======================= TABLEROS DE CLASE ======================= */
  async function boards() {
    view().innerHTML = '<div class="ad-loading">⏳ Cargando tableros…</div>';
    const r = await api('aBoards'); if (TAB !== 'boards') return; if (!r.ok) return view().innerHTML = '<p class="ad-err">No se pudieron cargar los tableros.</p>';
    const L = (r.boards || []).filter(b => b.text);
    view().innerHTML = `<div class="ad-head"><h2>📝 Tableros de clase <small class="muted">(${L.length})</small></h2><input class="inp" id="bd-q" placeholder="Buscar estudiante o profe" style="max-width:260px"></div>
      <p class="muted" style="margin:-4px 0 14px">Lo que cada profe escribió en sus clases individuales.</p><div id="bd-l"></div>`;
    const draw = (q) => { q = (q || '').toLowerCase(); const F = L.filter(b => !q || (b.student + ' ' + b.teacher + ' ' + b.code).toLowerCase().indexOf(q) >= 0);
      $('#bd-l').innerHTML = F.map(b => `<div class="card" style="margin-bottom:10px;padding:12px 14px"><b>${esc(b.student || b.code)}</b> <small class="muted">· ${esc(b.date)} ${esc(b.time)} · ${esc(b.teacher)}</small><div class="tb-board ro" style="margin-top:8px">${esc(b.text)}</div></div>`).join('') || '<p class="muted">Aún no hay tableros.</p>'; };
    const draw0 = draw; const drawG = (q) => { draw0(q); q = (q || '').toLowerCase(); const F = L.filter(b => !q || (b.student + ' ' + b.teacher + ' ' + b.code).toLowerCase().indexOf(q) >= 0); gaDom($$('#bd-l > .card'), 'Tableros', F, b => b.id, b => (b.student || b.code) + ' · ' + b.date, () => boards()); };
    drawG(''); $('#bd-q').oninput = (e) => drawG(e.target.value);
  }
  /* ======================= TESTIMONIOS ======================= */
  /* v647 · 🎬 los videos de testimonios se optimizan solos antes de guardarse (más livianos = cargan rápido en la página)
     Se reproduce el video por dentro (sin sonido para ti) y se graba de nuevo en 540 px y calidad web. Tarda lo mismo que dura el video. */
  const VZ = {
    mime: () => { const L = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1,opus', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']; return window.MediaRecorder ? L.find(x => { try { return MediaRecorder.isTypeSupported(x); } catch (e) { return false; } }) || '' : ''; },
    can: () => !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && (window.AudioContext || window.webkitAudioContext) && VZ.mime()),
    run: (src, onP) => new Promise((ok, ko) => {
      const v = document.createElement('video'); v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous'; v.src = src; let done = false, rec = null, raf = 0, ac = null;
      const fail = (e) => { if (done) return; done = true; try { rec && rec.state !== 'inactive' && rec.stop(); } catch (er) { } clearTimeout(raf); try { ac && ac.close(); } catch (er) { } ko(e || new Error('vz')); };
      v.onerror = () => fail(new Error('video')); setTimeout(() => { if (!rec) fail(new Error('timeout')); }, 30000);
      v.onloadedmetadata = async () => { try {
        const W0 = v.videoWidth || 540, H0 = v.videoHeight || 960, sc = Math.min(1, 540 / Math.min(W0, H0)); const W = Math.round(W0 * sc / 2) * 2, H = Math.round(H0 * sc / 2) * 2;
        const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const vs = c.captureStream(30);
        ac = new (window.AudioContext || window.webkitAudioContext)(); const sn = ac.createMediaElementSource(v), dst = ac.createMediaStreamDestination(); sn.connect(dst); // el sonido va al archivo, no a tus parlantes
        const st = new MediaStream([...vs.getVideoTracks(), ...dst.stream.getAudioTracks()]); const mt = VZ.mime(); const ch = [];
        rec = new MediaRecorder(st, { mimeType: mt, videoBitsPerSecond: 900000, audioBitsPerSecond: 64000 }); rec.ondataavailable = (e) => { if (e.data && e.data.size) ch.push(e.data); };
        rec.onstop = () => { if (done) return; done = true; clearTimeout(raf); try { ac.close(); } catch (er) { } ok({ blob: new Blob(ch, { type: mt.split(';')[0] }), mime: mt.split(';')[0] }); };
        const paint = () => { try { g.drawImage(v, 0, 0, W, H); } catch (er) { } if (v.duration) onP && onP(Math.min(99, Math.round(v.currentTime / v.duration * 100))); };
        const vis = () => { if (document.hidden) fail(new Error('hidden')); }; document.addEventListener('visibilitychange', vis); // v657: si la pestaña queda atrás, se cancela (antes la imagen se congelaba)
        const draw = () => { if (done) { document.removeEventListener('visibilitychange', vis); return; } paint(); if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(draw); else raf = setTimeout(draw, 33); };
        v.onended = () => { try { g.drawImage(v, 0, 0, W, H); } catch (er) { } setTimeout(() => { try { rec.stop(); } catch (er) { } }, 250); };
        if (document.hidden) return fail(new Error('hidden')); await ac.resume(); rec.start(1000); await v.play(); draw();
      } catch (e) { fail(e); } };
    }),
    // devuelve el archivo optimizado; si no se puede (navegador viejo) o no ahorra, devuelve el original
    opt: async (blobOrFile, onP) => { if (!VZ.can() || document.hidden) return null; const u = URL.createObjectURL(blobOrFile); try { const d0 = (await VZ.probe(blobOrFile)).dur; const r = await VZ.run(u, onP); if (!r.blob.size || r.blob.size > blobOrFile.size * .9) return null;
      const q = await VZ.probe(r.blob, true); if (!q.moves || (d0 && Math.abs(q.dur - d0) > 1.5)) return null; return r; } catch (e) { return null; } finally { URL.revokeObjectURL(u); } }, // v657: solo se guarda si la imagen se mueve y dura lo mismo
    /* revisa un video: duración y si la imagen realmente se mueve (cuenta cuadros reales mientras suena) */
    probe: (blob, frames) => new Promise((ok) => { const u = URL.createObjectURL(blob); const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none'; document.body.appendChild(v);
      let end = false; const fin = (o) => { if (end) return; end = true; try { v.pause(); v.remove(); } catch (e) { } URL.revokeObjectURL(u); ok(o); };
      setTimeout(() => fin({ dur: v.duration || 0, moves: null }), 15000); v.onerror = () => fin({ dur: 0, moves: false });
      v.onloadedmetadata = async () => { const dur = isFinite(v.duration) ? v.duration : 0; if (!frames) return fin({ dur, moves: null }); if (!v.videoWidth) return fin({ dur, moves: false });
        try { v.currentTime = Math.max(0, dur * .35); await new Promise(r => { v.onseeked = r; setTimeout(r, 3000); }); let n = 0; if (v.requestVideoFrameCallback) { const cb = () => { n++; v.requestVideoFrameCallback(cb); }; v.requestVideoFrameCallback(cb); }
          await v.play(); await new Promise(r => setTimeout(r, 1600)); const q = v.getVideoPlaybackQuality ? v.getVideoPlaybackQuality().totalVideoFrames : n; fin({ dur, moves: Math.max(n, q) >= 8 }); } catch (e) { fin({ dur, moves: null }); } }; v.src = u; }),
  };
  async function tes() {
    view().innerHTML = '<div class="ad-loading">⏳ Cargando testimonios…</div>';
    const r = await api('aTesList'); if (TAB !== 'tes') return; if (!r.ok) return view().innerHTML = '<p class="ad-err">No se pudieron cargar los testimonios.</p>';
    const L = r.tes || []; const pv = (t) => MRTES.v(t.poster) || (MRTES.drive(t.video) ? 'https://drive.google.com/thumbnail?id=' + MRTES.drive(t.video) + '&sz=w400' : '');
    view().innerHTML = `<div class="ad-head"><h2>🎬 Testimonios <small class="muted">(${L.length})</small></h2><button class="btn k" id="ts-new">＋ Nuevo testimonio</button></div>
      <p class="muted" style="margin:-4px 0 14px">Aparecen en la página de inicio, en el orden que indiques. Video vertical (de celular): se optimiza solo para que cargue rápido.</p>
      <div class="ad-tes">${L.map((t, i) => `<div class="ad-tc${String(t.active).charAt(0) === 'n' ? ' off' : ''}"><div class="ad-tp">${pv(t) ? `<img src="${esc(pv(t))}" alt="">` : ''}<span>${esc(t.ord)}</span></div><b>${esc(t.name)}</b><small>${esc(t.info || '')}</small>${String(t.active).charAt(0) === 'n' ? '<em>Oculto</em>' : ''}${RA('Testimonios', t.id, t.name)}</div>`).join('') || '<p class="muted">Aún no hay testimonios.</p>'}</div>`;
    $('#ts-new').onclick = () => tesEdit(null, L.length + 1);
    tesRepair(L).then(fx => { if (fx) { try { localStorage.removeItem('mra_tes'); } catch (e) { } if (TAB === 'tes') tes(); } else tesAutoOpt(L); }); // v657: primero recupera los videos dañados; luego optimiza los pesados //: los videos pesados que ya estaban se optimizan solos
    wireGA($('.ad-tes', view()), 'Testimonios', () => { try { localStorage.removeItem('mra_tes'); } catch (e) { } tes(); }, { edit: (id) => tesEdit(L.find(x => String(x.id) === String(id))) });
    $$('[data-te]').forEach(b => b.onclick = () => tesEdit(L[+b.dataset.te]));
    $$('[data-td]').forEach(b => b.onclick = () => { const t = L[+b.dataset.td]; const m = modal(`<div class="center"><h2>¿Borrar el testimonio de ${esc(t.name)}?</h2><p class="muted">Dejará de aparecer en la página de inicio.</p><div class="row" style="justify-content:center;margin-top:10px"><button class="btn w" id="dl-no">Cancelar</button><button class="btn k ad-del" id="dl-ok">🗑️ Sí, borrar</button></div></div>`);
      $('#dl-no', m).onclick = () => m.remove(); $('#dl-ok', m).onclick = async () => { $('#dl-ok', m).disabled = true; const x = await api('aTesDel', { id: t.id }); m.remove(); if (x.ok) { try { localStorage.removeItem('mra_tes'); } catch (e) { } toast('🗑️ Borrado'); tes(); } else toast('No se pudo borrar'); }; });
  }
  /* v657 · recupera los videos dañados (suenan pero la imagen queda quieta): busca en la carpeta de Drive el original que dura lo mismo y lo vuelve a poner */
  let tesFixRun = false;
  async function tesRepair(L) {
    if (tesFixRun || document.hidden || !window.MediaRecorder) return 0; tesFixRun = true; let fixed = 0, bar = null; const say = (t) => { if (!bar) { bar = document.createElement('div'); bar.className = 'ad-vz'; bar.style.cssText = 'margin:0 0 14px;padding:10px 14px;border-radius:12px;background:#eef6ff;color:#0B2A5B;font-weight:700;font-size:14px'; const h = view().querySelector('.ad-head'); if (h) h.after(bar); } bar.textContent = t; };
    const toBlob = (r) => { const bin = atob(r.b64), u8 = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k); return new Blob([u8], { type: r.mime || 'video/mp4' }); };
    try { const bad = [];
      let OK = {}; try { OK = JSON.parse(localStorage.getItem('mra_vzok') || '{}'); } catch (e) { }
      for (const t of L) { const d = MRTES.drive(t.video); if (!d || OK[d] || TAB !== 'tes' || document.hidden) continue; say(`🔎 Revisando el video de ${t.name}…`);
        const r = await MRAC.call('tesVideo', { id: d }, { timeout: 300000 }).catch(() => null); if (!r || !r.ok) continue; const q = await VZ.probe(toBlob(r), true); if (q.moves === false) bad.push(Object.assign({ dur: q.dur }, t)); else if (q.moves) { OK[d] = 1; try { localStorage.setItem('mra_vzok', JSON.stringify(OK)); } catch (e) { } } }
      if (bad.length) { const o = await api('aTesOrigs').catch(() => null); const F = (o && o.files) || []; const used = {};
        for (const t of bad) { if (TAB !== 'tes' || document.hidden) break; say(`🛠️ Recuperando el video original de ${t.name}…`);
          for (const f of F) { if (used[f.id]) continue; const r = await api('aTesFile', { id: f.id }).catch(() => null); if (!r || !r.ok) continue; const q = await VZ.probe(toBlob(r), true); f.dur = q.dur; f.moves = q.moves;
            if (q.moves !== false && q.dur && Math.abs(q.dur - t.dur) <= 1.2) { used[f.id] = 1; const s = await api('aTesSave', { id: t.id, vid: f.id }).catch(() => null); if (s && s.ok) fixed++; break; } } }
        say(fixed ? `✅ Recuperé ${fixed} de ${bad.length} video(s): ya se ven y se escuchan bien.` : `⚠️ Hay ${bad.length} video(s) que suenan pero no se ven (${bad.map(x => x.name).join(', ')}). Vuelve a subirlos desde Editar.`); }
      else if (bar) bar.remove();
    } catch (e) { } tesFixRun = false; return fixed;
  }
  let tesOptRun = false;
  async function tesAutoOpt(L) {
    if (tesOptRun || !VZ.can()) return; const heavy = L.filter(t => MRTES.drive(t.video) && +t.vsize > 6 * 1048576); if (!heavy.length) return; tesOptRun = true;
    const bar = document.createElement('div'); bar.className = 'ad-vz'; bar.style.cssText = 'margin:0 0 14px;padding:10px 14px;border-radius:12px;background:#eef6ff;color:#0B2A5B;font-weight:700;font-size:14px';
    const head = view().querySelector('.ad-head'); if (head) head.after(bar);
    for (let i = 0; i < heavy.length; i++) { const t = heavy[i]; if (TAB !== 'tes') break;
      bar.textContent = `⏳ Optimizando el video de ${t.name} para que cargue rápido (${i + 1} de ${heavy.length})… no cierres esta pestaña`;
      try { const r = await MRAC.call('tesVideo', { id: MRTES.drive(t.video) }, { timeout: 300000 }); if (!r || !r.ok) continue;
        const bin = atob(r.b64), u8 = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k); const src = new Blob([u8], { type: r.mime || 'video/mp4' });
        const o = await VZ.opt(src, (p) => { bar.textContent = `⏳ Optimizando el video de ${t.name} (${i + 1} de ${heavy.length})… ${p} % · no cierres esta pestaña`; }); if (!o) continue;
        const b64 = await new Promise((ok, ko) => { const rd = new FileReader(); rd.onload = () => ok(String(rd.result).split(',')[1]); rd.onerror = ko; rd.readAsDataURL(o.blob); });
        await api('aTesSave', { id: t.id, video: b64, vmime: o.mime }).catch(() => null);
      } catch (e) { } }
    tesOptRun = false; try { localStorage.removeItem('mra_tes'); } catch (e) { } bar.textContent = '✅ Videos optimizados: ya cargan rápido en la página.'; setTimeout(() => { if (TAB === 'tes') tes(); }, 2500);
  }
  function tesEdit(t, ord) {
    t = t || {}; const fileTo64 = (f) => new Promise((ok, ko) => { const rd = new FileReader(); rd.onload = () => ok(String(rd.result).split(',')[1]); rd.onerror = ko; rd.readAsDataURL(f); });
    const m = modal(`<h2>${t.id ? '✏️ Editar testimonio' : '＋ Nuevo testimonio'}</h2><div class="ad-form">
      <label>Nombre del estudiante<input class="inp" name="name" maxlength="60" value="${esc(t.name)}" placeholder="Ej: Laura Gómez"></label>
      <label>Detalle <small>(opcional)</small><input class="inp" name="info" maxlength="80" value="${esc(t.info)}" placeholder="Ej: 4 meses en la plataforma"></label>
      <label>Orden<input class="inp" name="ord" inputmode="numeric" value="${esc(t.ord || ord || 1)}"></label>
      <label>Visible<select class="inp" name="active"><option value="sí" ${String(t.active || 'sí').charAt(0) !== 'n' ? 'selected' : ''}>Sí, mostrar</option><option value="no" ${String(t.active).charAt(0) === 'n' ? 'selected' : ''}>No, ocultar</option></select></label>
      <div class="full ad-photo"><span class="ad-tp sm" id="ts-pv">${t.poster ? `<img src="${esc(MRTES.v(t.poster))}" alt="">` : ''}</span><div><b>Video ${t.id ? '' : '<small class="muted">(obligatorio)</small>'}</b><br><small class="muted">Vertical, de celular · se optimiza solo para que cargue rápido · la portada se crea sola</small><br><label class="btn w sm" style="margin-top:6px;cursor:pointer">🎥 ${t.id ? 'Cambiar video' : 'Elegir video'}<input type="file" id="ts-v" accept="video/*" hidden></label> <span class="muted" id="ts-vn" style="font-size:13px"></span></div></div></div>
      <button class="btn k block lg" id="ts-ok">💾 Guardar</button><p class="muted center hidden" id="ts-st" style="margin-top:8px"></p>`);
    let VF = null, POS = null;
    $('#ts-v', m).onchange = (e) => { const f = e.target.files[0]; if (!f) return; if (f.size > (VZ.can() ? 300 : 25) * 1024 * 1024) { e.target.value = ''; return toast('⚠️ El video es demasiado pesado. Usa uno más corto (máximo 2 minutos).'); }
      VF = f; $('#ts-vn', m).textContent = f.name + ' · ' + (f.size / 1048576).toFixed(1) + ' MB';
      const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(f);
      v.onloadeddata = () => { try { v.currentTime = Math.min(1.2, (v.duration || 2) / 3); } catch (er) { } };
      v.onseeked = () => { try { const w = 540, h = Math.round(w * v.videoHeight / v.videoWidth) || 960, c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(v, 0, 0, w, h); POS = c.toDataURL('image/jpeg', .82); $('#ts-pv', m).innerHTML = `<img src="${POS}" alt="">`; } catch (er) { } URL.revokeObjectURL(v.src); }; };
    $('#ts-ok', m).onclick = async () => { const d = formData(m); if (!d.name) return toast('Escribe el nombre'); if (!t.id && !VF) return toast('Elige el video');
      const b = $('#ts-ok', m), st = $('#ts-st', m); b.disabled = true; st.classList.remove('hidden'); st.textContent = VF ? '⏳ Subiendo video… no cierres esta ventana' : '⏳ Guardando…';
      const req = { name: d.name, info: d.info, ord: d.ord, active: d.active }; if (t.id) req.id = t.id;
      if (VF) { let up = VF, um = VF.type || 'video/mp4'; st.textContent = '⏳ Optimizando el video para que cargue rápido… 0 %'; const o = await VZ.opt(VF, (p) => { st.textContent = `⏳ Optimizando el video para que cargue rápido… ${p} %`; }); if (o) { up = o.blob; um = o.mime; } st.textContent = '⏳ Subiendo video… no cierres esta ventana';
        req.video = await fileTo64(up); req.vmime = um; if (POS) req.poster = POS.split(',')[1]; }
      const r = await api('aTesSave', req).catch(() => null);
      if (!r || !r.ok) { b.disabled = false; st.textContent = ''; return toast('No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.'); }
      try { localStorage.removeItem('mra_tes'); } catch (e) { } m.remove(); toast('✅ Testimonio guardado'); tes(); };
  }
  function delAsk(table, id, name, note, after) {
    const m = modal(`<div class="center"><div style="font-size:44px">🗑️</div><h2>¿Borrar a ${esc(name)}?</h2><p class="muted">${note}</p><p><b>Esto no se puede deshacer.</b></p><div class="row" style="justify-content:center;margin-top:10px"><button class="btn w" id="dl-no">Cancelar</button><button class="btn k ad-del" id="dl-ok">🗑️ Sí, borrar</button></div></div>`);
    $('#dl-no', m).onclick = () => m.remove();
    $('#dl-ok', m).onclick = async () => { $('#dl-ok', m).disabled = true; const r = await api('aDelete', { table, id }); m.remove(); if (r.ok) { toast('🗑️ Borrado'); after && after(); } else toast('No se pudo borrar'); };
  }
  function teacherEdit(t, after) {
    t = t || {};
    const m = modal(`<h2>${t.id ? '✏️ Editar profesor' : '＋ Nuevo profesor'}</h2><div class="ad-form">
      <label>Nombre<input class="inp" name="name" value="${esc(t.name)}"></label><label>Correo<input class="inp" name="email" type="email" value="${esc(t.email)}"></label>
      <label>WhatsApp<input class="inp" name="whatsapp" value="${esc(t.whatsapp)}"></label>${t.id ? `<label>Código para entrar a su portal <small>(si el profe lo cambia desde su portal, aquí ves el nuevo · al cambiarlo le llega un correo)</small><input class="inp" name="pin" value="${esc(t.pin || '')}" style="text-transform:uppercase"></label>` : `<label>Código para entrar a su portal <small>(mínimo 6 letras o números · vacío = automático)</small><input class="inp" name="code" value="" style="text-transform:uppercase"></label>`}
      <div class="full ad-photo"><span class="ad-av lg" id="te-pv">${t.photo ? `<img src="${esc(t.photo)}" alt="">` : esc((t.name || '?')[0].toUpperCase())}</span><div><b>Foto del profe</b> <small class="muted">(opcional · aparece en toda la plataforma)</small><br><label class="btn w sm" style="margin-top:6px;cursor:pointer">📷 ${t.photo ? 'Cambiar foto' : 'Subir foto'}<input type="file" id="te-ph" accept="image/*" hidden></label>${t.photo ? ' <label class="muted" style="font-size:13px"><input type="checkbox" id="te-rm"> Quitar foto</label>' : ''}</div></div><label class="full">Presentación (aparece en “Conoce a tus profes” y al reservar) <small>— una idea por línea</small><textarea class="inp" name="bio" rows="3" maxlength="300">${esc(t.bio)}</textarea></label>
      <label>Cédula <small>(para el contrato)</small><input class="inp" name="doc" inputmode="numeric" value="${esc(t.doc)}" placeholder="Ej: 1.127.573.975"></label><label>Lugar de expedición<input class="inp" name="docCity" value="${esc(t.docCity)}" placeholder="Ej: Cartagena, Bolívar"></label><label>Saludo<select class="inp" name="gender"><option value="" ${!t.gender ? 'selected' : ''}>Automático (por el nombre)</option><option value="f" ${t.gender === 'f' ? 'selected' : ''}>Mrs. (mujer)</option><option value="m" ${t.gender === 'm' ? 'selected' : ''}>Mr. (hombre)</option></select></label><label>Activo<select class="inp" name="active"><option value="sí" ${t.active !== 'no' ? 'selected' : ''}>sí</option><option value="no" ${t.active === 'no' ? 'selected' : ''}>no</option></select></label><label>Tipo de profe <small>(en las reservas, «Profe nuevo» solo sale si es nuevo y aún no tiene calificaciones)</small><select class="inp" name="tipo"><option value="antiguo" ${t.tipo !== 'nuevo' ? 'selected' : ''}>Antiguo (ya trabaja con la escuela)</option><option value="nuevo" ${t.tipo === 'nuevo' ? 'selected' : ''}>Nuevo</option></select></label></div>
      <button class="btn k block lg" id="te-ok">💾 Guardar</button>`);
    let PH = null; // 📸 foto recortada en cuadrado (400 px) antes de subirla
    $('#te-ph', m).onchange = (e) => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { const im = new Image(); im.onload = () => { const z = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = 400; c.getContext('2d').drawImage(im, (im.width - z) / 2, Math.max(0, (im.height - z) * 0.3), z, z, 0, 0, 400, 400); PH = c.toDataURL('image/jpeg', 0.88); $('#te-pv', m).innerHTML = `<img src="${PH}" alt="">`; }; im.src = rd.result; }; rd.readAsDataURL(f); };
      if ($('#te-gen', m)) $('#te-gen', m).onclick = () => { const nm = (m.querySelector('[name=name]') || {}).value || 'PROFE'; const b = String(nm).split(' ')[0].normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 6) || 'PROFE'; m.querySelector('[name=pin]').value = b + Math.floor(1000 + Math.random() * 9000); };
    $('#te-ok', m).onclick = async () => { const d = formData(m); if (!d.name) return toast('Escribe el nombre'); if (t.id) { d.id = t.id; delete d.code; d.pin = String(d.pin || '').trim().toUpperCase(); if (!d.pin || d.pin === String(t.pin || '').trim().toUpperCase()) delete d.pin; } else { d.code = (d.code || '').toUpperCase(); if (/^[A-Z0-9]{6,16}$/.test(d.code)) d.pin = d.code; } /* v908: un solo código = el que el profe usa para entrar */ /* v856: sin «Clave de acceso»: el código que eliges es su clave para entrar */
      $('#te-ok', m).disabled = true; const r = await api('aSave', { table: 'Profesores', row: d });
      if (!r.ok) { $('#te-ok', m).disabled = false; return toast(r.err === 'pin_taken' ? '⚠️ Ese código ya lo usa otra persona. Escribe otro.' : r.err === 'pin_format' ? '⚠️ La clave debe tener mínimo 6 letras o números, sin espacios.' : r.err === 'code_exists' ? '⚠️ Ese código ya está en uso por otro profe o estudiante. Escribe otro (o déjalo vacío para crearlo automático).' : 'No se pudo guardar'); }
      if (PH || ($('#te-rm', m) && $('#te-rm', m).checked)) { const ph = await api('aTeacherPhoto', { id: r.row.id || t.id, data: PH ? PH.split(',')[1] : '', mime: 'image/jpeg' }).catch(() => null); if (!ph || !ph.ok) toast('⚠️ Se guardó el profe pero no la foto. Inténtalo de nuevo.'); }
      try { localStorage.removeItem('mra_profes'); } catch (e) { }
      m.remove(); await loadRef(); after && after(r.row);
      if (t.id && r.row.mailed) toast('📧 Se le envió su nueva clave a ' + (r.row.email || 'su correo'));
      if (!t.id) modal(`<div class="center"><h2>✅ Profesor creado</h2><div class="ad-code">Clave de acceso: ${esc(r.row.pin)}</div><p>${r.row.mailed ? '📧 Se le envió un correo automático de bienvenida a <b>' + esc(r.row.email) + '</b> con su código, clave de acceso y cómo entrar.' : (r.row.email ? '⚠️ No se pudo enviar el correo de bienvenida. Revisa el correo del profe.' : '⚠️ Agrega el correo del profe para enviarle la bienvenida automática.')}</p></div>`);
      else toast('✅ Guardado');
      if (TAB === 'teachers') { if (t.id) teacherDetail(t.id); else teachers(); } };
  }
  /* v856: clases del profe en calendario por mes (toca un día y ves solo esas clases) */
  function tCal(L, SN) {
    const ST = (c) => ({ done: 'Dictada', scheduled: 'Programada', cancelled: 'Cancelada', latecancel: 'Cancelación tardía', noshow: 'No asistió', tnoshow: 'Profe no se conectó', tlate: 'Profe canceló tarde', 'sin-asistentes': 'Sin asistentes' })[c.status] || String(c.status || '');
    const rows = L.filter((c) => /^\d{4}-\d{2}-\d{2}/.test(String(c.date || ''))).slice().sort((a, b) => (String(a.date) + a.time < String(b.date) + b.time ? -1 : 1)).map((c) => { const k = String(J(c.students, [])[0] || '').trim().toUpperCase(), x = SN[k] || {}; return `<div class="hc-r" data-d="${esc(String(c.date).slice(0, 10))}" hidden><span class="hc-t">${fT(c.time)}</span><span class="hc-n">${esc(x.n || k || '—')}${x.a ? ' · ' + x.a + ' años' : ''}</span><span class="hc-s">${esc(ST(c))}</span></div>`; }).join('');
    return `<div class="hc" id="tcal"><div class="mk-mh"><button type="button" class="mk-ar" data-hm="-1" aria-label="Mes anterior">‹</button><b class="hc-mt"></b><button type="button" class="mk-ar" data-hm="1" aria-label="Mes siguiente">›</button></div><p class="mk-sum hc-sum"></p><div class="mk-g hc-g"></div><p class="mk-dl hc-dl"></p><div class="hc-l">${rows}</div></div>`;
  }
  function tCalBind(root) { const hc = root.querySelector('#tcal'); if (!hc) return; const R = [...hc.querySelectorAll('.hc-r')]; if (!R.length) return;
    const MN = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'], DL = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const t0 = todayISO(), first = R[0].dataset.d.slice(0, 7), last = R[R.length - 1].dataset.d.slice(0, 7); const nx = R.find((r) => r.dataset.d >= t0); let sel = nx ? nx.dataset.d : R[R.length - 1].dataset.d, ym = sel.slice(0, 7);
    const draw = () => { const y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1, nd = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), off = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7, cnt = {};
      R.forEach((r) => { if (r.dataset.d.slice(0, 7) === ym) cnt[+r.dataset.d.slice(8)] = (cnt[+r.dataset.d.slice(8)] || 0) + 1; });
      const tot = Object.values(cnt).reduce((a, b) => a + b, 0); if (sel.slice(0, 7) !== ym) { const ds = Object.keys(cnt).map(Number).sort((a, b) => a - b); sel = ds.length ? ym + '-' + String(ds[0]).padStart(2, '0') : ''; }
      let g = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'].map((w) => `<div class="mk-wd">${w}</div>`).join('') + '<div></div>'.repeat(off);
      for (let d = 1; d <= nd; d++) { const k = ym + '-' + String(d).padStart(2, '0'), n = cnt[d] || 0; g += n ? `<button type="button" class="mk-d has${k === sel ? ' on' : ''}${k === t0 && k !== sel ? ' hoy' : ''}" data-hd="${k}">${d}<em>${n} ${n > 1 ? 'clases' : 'clase'}</em></button>` : `<div class="mk-d">${d}</div>`; }
      hc.querySelector('.hc-mt').textContent = MN[m] + ' ' + y; hc.querySelector('.hc-sum').textContent = tot ? `${tot} ${tot === 1 ? 'clase' : 'clases'} en ${MN[m].toLowerCase()} · toca un día para verlas` : 'Sin clases este mes';
      hc.querySelector('.hc-g').innerHTML = g; let k = 0; R.forEach((r) => { const on = r.dataset.d === sel; r.hidden = !on; if (on) k++; });
      const dl = hc.querySelector('.hc-dl'); if (sel) { const x = new Date(sel + 'T12:00:00Z'); dl.textContent = `${DL[x.getUTCDay()]} ${x.getUTCDate()} de ${MN[x.getUTCMonth()].toLowerCase()} · ${k} ${k === 1 ? 'clase' : 'clases'}`; dl.hidden = false; } else dl.hidden = true;
      hc.querySelectorAll('[data-hd]').forEach((b) => b.onclick = () => { sel = b.dataset.hd; draw(); }); };
    hc.querySelectorAll('[data-hm]').forEach((b) => b.onclick = () => { const y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1 + +b.dataset.hm, n = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7); if (n < first || n > last) return; ym = n; draw(); });
    draw(); }
  async function teacherDetail(id) {
    view().innerHTML = '<div class="ad-loading">⏳ Cargando…</div>'; window.scrollTo(0, 0);
    const r = await api('aGet', { table: 'Profesores', id }); if (!r.ok) return; const t = r.row, s = r.stats || {};
    const slots = (r.slots || []).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const byDate = {}; slots.forEach(x => (byDate[x.date] = byDate[x.date] || []).push(x));
    view().innerHTML = `${back()}<div class="card ad-dhead"><div class="ad-av lg${t.photo ? ' has' : ''}">${t.photo ? `<img src="${esc(t.photo)}" alt="">` : esc((t.name || '?')[0].toUpperCase())}</div><div class="grow"><h1>${esc(t.name)}</h1><p>🔑 Clave de acceso: <b>${esc(t.pin)}</b>${String(t.pin || '').length < 6 ? ' <span style="color:#b91c1c">· muy corta: el profe puede cambiarla en su portal</span>' : ''}</p><p class="muted">${esc(t.email)} ${t.whatsapp ? '· ' + esc(t.whatsapp) : ''}</p></div><div class="ad-dact"><button class="btn k sm ad-acc" id="t-acc">Reenviar acceso</button><button class="btn w sm" id="t-ed">✏️ Editar</button><button class="btn w sm ad-del" id="t-del">🗑️ Borrar</button></div></div>
      <div class="ad-kpis sm"><div class="ad-kpi"><b>${s.taughtMonth || 0}</b><span>Dictadas este mes</span></div><div class="ad-kpi"><b>${s.taughtTotal || 0}</b><span>Dictadas en total</span></div><div class="ad-kpi"><b>${s.upcoming || 0}</b><span>Programadas</span></div><div class="ad-kpi"><b>${s.freeSlots || 0}</b><span>Espacios libres</span></div></div>
      <div class="card"><h3 style="text-align:center">Clases</h3>${(r.classes || []).length ? tCal(r.classes, r.snames || {}) : '<p class="muted" style="text-align:center">Sin clases.</p>'}</div>`;
    wireBack(() => go('teachers')); $('#t-acc').onclick = () => accAsk([t.id], [t.name]); $('#t-ed').onclick = () => teacherEdit(t); $('#t-del').onclick = () => delAsk('Profesores', t.id, t.name, 'Se borra su código y sus espacios libres. El historial de clases dictadas se conserva. Si tiene grupos o clubs asignados, asígnale otro profe.', async () => { await loadRef(); go('teachers'); });
    tCalBind(view());
  }

  /* ======================= 📒 v858 · CONTABILIDAD ======================= */
  let ACC_YM = '', ACC_MODE = 'mes'; const ACC_OPEN = {};
  async function acc() {
    if (!ACC_YM) ACC_YM = todayISO().slice(0, 7);
    view().innerHTML = '<div class="ad-loading">⏳ Cargando la contabilidad…</div>';
    const r = await api('aAcc', { ym: ACC_YM, mode: ACC_MODE }); if (TAB !== 'acc') return; if (!r.ok) return view().innerHTML = '<p class="ad-err">No se pudo cargar la contabilidad.</p>';
    const M = (n) => '$' + Math.round(+n || 0).toLocaleString('es-CO'), MN = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'], MS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const yr = ACC_MODE === 'año', c = r.cur, Y = r.year.months, ym = r.ym, mi = +ym.slice(5, 7) - 1;
    const ti = yr ? Y.reduce((a, x) => a + x.ti, 0) : c.ti, to = yr ? Y.reduce((a, x) => a + x.to, 0) : c.to, res = ti - to, mg = ti ? Math.round(res / ti * 100) : 0;
    const dlt = (!yr && r.prev.ti) ? Math.round((c.ti - r.prev.ti) / r.prev.ti * 100) : null;
    const bars = (lab, a, b) => { const sm = innerWidth < 600, W = sm ? 400 : 760, H = sm ? 200 : 240, P = 40, mx = Math.max(1, ...a, ...b) * 1.15, bw = (W - P * 2) / lab.length; let s = `<svg viewBox="0 0 ${W} ${H + 30}" style="width:100%;height:auto" role="img" aria-label="Ingresos y egresos">`;
      for (let i = 0; i <= 4; i++) { const y = H - (H - 20) * i / 4; s += `<line x1="${P}" x2="${W - 6}" y1="${y}" y2="${y}" stroke="#EEF2F7"/><text x="${P - 6}" y="${y + 4}" font-size="11" text-anchor="end" fill="#94A3B8" font-family="Inter">${mx * i / 4 >= 1e6 ? (Math.round(mx * i / 4 / 1e5) / 10) + 'M' : Math.round(mx * i / 4 / 1e3) + 'k'}</text>`; }
      lab.forEach((l, i) => { const x = P + i * bw + bw * .18, w = bw * .3, h1 = (H - 20) * a[i] / mx, h2 = (H - 20) * b[i] / mx; s += `<rect x="${x}" y="${H - h1}" width="${w}" height="${h1}" rx="4" fill="#0B2A5B"><title>Ingresos ${M(a[i])}</title></rect><rect x="${x + w + 3}" y="${H - h2}" width="${w}" height="${h2}" rx="4" fill="#E3242B"><title>Egresos ${M(b[i])}</title></rect><text x="${x + w}" y="${H + 18}" font-size="12" text-anchor="middle" fill="#5B6B85" font-family="Poppins" font-weight="600">${l}</text>`; }); return s + '</svg>'; };
    const chart = yr ? bars(MS, Y.map((x) => x.ti), Y.map((x) => x.to)) : bars(r.six.map((x) => MS[+x.ym.slice(5, 7) - 1]), r.six.map((x) => x.ti), r.six.map((x) => x.to));
    const fd = (k, cls, t, cnt, sum, rows) => `<div class="fd ${cls}${ACC_OPEN[k] ? ' open' : ''}" data-fd="${k}"><button type="button" class="fd-h"><span class="t">${t}</span><span class="c">${cnt} ${cnt === 1 ? 'movimiento' : 'movimientos'}${k === 'cap' ? ' · no cambian tu ganancia' : ''}</span><span class="s">${sum}</span><span class="ch"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span></button><div class="fd-b"${ACC_OPEN[k] ? '' : ' hidden'}>${rows || '<p class="muted" style="text-align:center;margin:12px 0 4px">Sin movimientos este mes.</p>'}</div></div>`;
    const dd = (d) => { const x = new Date(String(d).slice(0, 10) + 'T12:00:00'); return x.getDate() + ' ' + MS[x.getMonth()].toLowerCase(); };
    const row = (x, sg, cl) => `<div class="ac-r"><div class="n"><b>${esc(x.concept)}<span class="tg${x.auto ? ' a' : ''}">${x.auto ? 'Automático' : x.repeat ? 'Fijo mensual' : 'Manual'}</span></b><small>${esc([x.note || x.cat || '', dd(x.date)].filter(Boolean).join(' · '))}</small></div><div class="v${cl ? ' ' + cl : ''}">${sg}${M(x.amount)}</div>${x.auto ? '' : `<button type="button" class="ac-del ac-ed" data-aced="${esc(x.id)}" title="Editar" aria-label="Editar"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button><button type="button" class="ac-del" data-acdel=""${esc(x.id)}" data-rep="${x.repeat ? 1 : ''}" title="Borrar" aria-label="Borrar">✕</button>`}</div>`;
    const plat = c.outs.filter((x) => /plataforma|claude|azure|whatsapp|emailjs|correo|dominio|daily/i.test(x.cat + ' ' + x.concept)).reduce((a, x) => a + x.amount, 0);
    const recs = []; if (yr) { const best = Y.slice().sort((a, b) => (b.ti - b.to) - (a.ti - a.to))[0], act = Y.filter((x) => x.ti || x.to); recs.push(res >= 0 ? `<b>Año en positivo:</b> la escuela ganó ${M(res)} (${mg} %).` : `<b>Año en negativo:</b> los egresos superaron los ingresos por ${M(-res)}.`); if (act.length && best && (best.ti || best.to)) recs.push(`Tu mejor mes fue <b>${MN[+best.ym.slice(5, 7) - 1].toLowerCase()}</b>.`); const cats = {}; Y.forEach((m) => Object.keys(m.cats || {}).forEach((k) => cats[k] = (cats[k] || 0) + m.cats[k])); const top = Object.keys(cats).sort((a, b) => cats[b] - cats[a])[0]; if (top && to) recs.push(`El mayor gasto del año fue <b>${esc(top)}</b>: el ${Math.round(cats[top] / to * 100)} % de los egresos.`); recs.push('Reserva cada mes el <b>10 %</b> de los ingresos para impuestos y meses flojos.'); }
    else { if (!c.ti && !c.to) recs.push('Aún no hay movimientos este mes. Los pagos por Mercado Pago aparecen solos; los gastos fijos agrégalos con «Agregar movimiento».'); else { recs.push(res >= 0 ? `<b>Vas bien:</b> los ingresos cubren los egresos. Te quedan ${M(res)} este mes.` : `<b>Ojo:</b> este mes los egresos superan los ingresos por ${M(-res)}. Revisa los gastos fijos y empuja las ventas.`); if (dlt !== null) recs.push(dlt >= 0 ? `Los ingresos subieron <b>${dlt} %</b> frente al mes anterior.` : `Los ingresos bajaron <b>${-dlt} %</b> frente al mes anterior: activa promociones o recordatorios a Interesados.`); if (plat && c.ti) recs.push(`La plataforma (Claude, Azure, WhatsApp, correos) se lleva el <b>${Math.round(plat / c.ti * 100)} %</b> de los ingresos. Con más estudiantes ese porcentaje baja.`); recs.push(`Guarda el <b>10 %</b> de lo que entra (${M(c.ti * 0.1)}) para impuestos y para los meses flojos.`); } }
    /* v860 · estrategias: solo cuando los números no van bien (pérdida, ingresos bajando o margen muy bajo) */
    const I = r.info || {}, bad = (ti || to) && (res < 0 || (dlt !== null && dlt <= -10) || (ti && mg < 15)), strat = [];
    if (bad) {
      if (I.leads) strat.push([`<b>Recupera a los que probaron y no se inscribieron.</b> Tienes <b>${I.leads} ${I.leads === 1 ? 'persona' : 'personas'} en Interesados</b>. Escríbeles con la oferta de <b>1 clase de regalo si se inscriben en 24 horas</b> (ya existe en la plataforma).`, 'leads', 'Ir a Interesados']);
      if (I.expired) strat.push([`<b>Haz volver a los que no renovaron.</b> <b>${I.expired} ${I.expired === 1 ? 'estudiante tiene' : 'estudiantes tienen'} el plan vencido</b>. Escríbeles personalmente: su progreso sigue guardado y renuevan en un clic.`, 'expired', 'Ver vencidos']);
      if (I.plat) strat.push([`<b>Sube a Premium a los de Plataforma.</b> <b>${I.plat} ${I.plat === 1 ? 'estudiante está' : 'estudiantes están'} solo en Plataforma</b>. Recuérdales que lo que no han usado se descuenta al pasarse a Premium.`, 'membership', 'Ver estudiantes de Plataforma']);
      strat.push(['<b>Activa los referidos.</b> Pide a tus estudiantes activos que compartan su código de recomendación: cada amigo que se inscribe les da 1 clase gratis.', '', '']);
      const cats = {}; (yr ? Y : [{ cats: c.outs.reduce((o, x) => (o[x.cat || 'Otros'] = (o[x.cat || 'Otros'] || 0) + x.amount, o), {}) }]).forEach((m) => Object.keys(m.cats || {}).forEach((k) => cats[k] = (cats[k] || 0) + m.cats[k])); const top = Object.keys(cats).sort((a, b) => cats[b] - cats[a])[0];
      if (top) strat.push([`<b>Revisa tu mayor gasto.</b> «${esc(top)}» es tu mayor gasto (<b>${M(cats[top])}</b>). Mira si algo se puede bajar de plan mientras crecen los ingresos.`, '', '']);
      if (!ti) strat.push(['<b>Publica en redes con un llamado claro:</b> «Prueba gratis 3 días, con 1 clase con profe y sin tarjeta». Cada acceso gratis entra solo a tu embudo de correos.', '', '']);
    }
    const fdx = (k, cls, t, cnt, body) => `<div class="fd ${cls}${ACC_OPEN[k] ? ' open' : ''}" data-fd="${k}"><button type="button" class="fd-h"><span class="t">${t}</span><span class="c">${cnt}</span><span class="ch"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span></button><div class="fd-b"${ACC_OPEN[k] ? '' : ' hidden'}>${body}</div></div>`;
    view().innerHTML = `<div class="ac"><h1>Contabilidad</h1><p class="sub">Ingresos y egresos de la escuela, mes a mes</p>
      <div class="ac-top"><div class="ac-seg"><button type="button" data-am="mes" class="${yr ? '' : 'on'}">Mes</button><button type="button" data-am="año" class="${yr ? 'on' : ''}">Año</button></div><div class="ac-mh"><button type="button" class="ac-ar" data-av="-1" aria-label="Anterior">‹</button><b>${yr ? 'Año ' + ym.slice(0, 4) : MN[mi] + ' ' + ym.slice(0, 4)}</b><button type="button" class="ac-ar" data-av="1" aria-label="Siguiente">›</button></div><button type="button" class="ac-add" id="ac-add">＋ Agregar movimiento</button><button type="button" class="ac-add ac-pdf" id="ac-pdf">⬇ Descargar PDF</button></div>
      <div class="ac-k"><div class="in"><small>Ingresos</small><b>${M(ti)}</b><em>${yr ? 'Todo el año' : dlt === null ? 'Este mes' : (dlt >= 0 ? '↑ ' : '↓ ') + Math.abs(dlt) + ' % vs. mes anterior'}</em></div><div class="out"><small>Egresos</small><b>${M(to)}</b><em>Profes, plataforma y otros</em></div><div class="res${res < 0 ? ' neg' : ''}"><small>Resultado</small><b>${res < 0 ? '−' : ''}${M(Math.abs(res))}</b><em>${res < 0 ? (yr ? 'Lo que perdió la escuela' : 'Lo que perdiste este mes') : (yr ? 'Lo que ganó la escuela' : 'Lo que ganaste este mes')}</em></div><div><small>Margen</small><b>${mg} %</b><em>${!ti ? 'Sin ingresos aún' : mg >= 0 ? `de cada $100, te quedan $${mg}` : 'Gastaste más de lo que entró'}</em></div></div>
      <div class="ac-c"><h3>${yr ? 'Cómo te fue en el año' : 'Últimos 6 meses'}</h3><p class="cs">Comparación de ingresos y egresos</p><div class="ac-lg"><span><i style="background:#0B2A5B"></i>Ingresos</span><span><i style="background:#E3242B"></i>Egresos</span></div>${chart}</div>
      ${yr ? '' : fd('in', 'fd-in', 'Ingresos', c.ins.length, M(c.ti), c.ins.map((x) => row(x, '')).join('')) + fd('out', 'fd-out', 'Egresos', c.outs.length, '−' + M(c.to), c.outs.map((x) => row(x, '−')).join('')) + fd('cap', 'fd-cap', 'Capital y préstamos', c.caps.length, (c.capNet < 0 ? '−' : '') + M(Math.abs(c.capNet)), c.caps.map((x) => row(Object.assign({}, x, { note: x.note || ({ loan_in: 'Préstamo recibido', loan_pay: 'Pago de préstamo', cap_in: 'Aporte de capital', cap_out: 'Inversión' })[x.kind] || '' }), /out|pay/.test(x.kind) ? '−' : '', /out|pay/.test(x.kind) ? 'neg' : '')).join(''))}
      ${fdx('rec', 'fd-rec', yr ? 'Resultado del año' : 'Recomendaciones', recs.length + (recs.length === 1 ? ' recomendación' : ' recomendaciones'), `<ul class="ac-rl">${recs.map((x) => `<li>${x}</li>`).join('')}</ul>`)}
      ${strat.length ? fdx('st', 'fd-st', yr ? 'Estrategias para el próximo año' : 'Estrategias para este mes', `${strat.length} estrategias · los números no van bien`, `<ol class="ac-sl">${strat.map((x) => `<li>${x[0]}${x[1] ? `<button type="button" class="st-go" data-sgo="${x[1]}">${x[2]} →</button>` : ''}</li>`).join('')}</ol>`) : ''}</div>`;
    $$('[data-am]').forEach((b) => b.onclick = () => { ACC_MODE = b.dataset.am; acc(); });
    $$('[data-av]').forEach((b) => b.onclick = () => { let a = +ACC_YM.slice(0, 4), m = +ACC_YM.slice(5, 7) - 1; if (ACC_MODE === 'año') a += +b.dataset.av; else { m += +b.dataset.av; a += Math.floor(m / 12); m = ((m % 12) + 12) % 12; } ACC_YM = a + '-' + String(m + 1).padStart(2, '0'); acc(); });
    $$('[data-sgo]').forEach((b) => b.onclick = () => { const k = b.dataset.sgo; if (k === 'leads') return go('leads'); LST.students.filter._plan = k; LST.students.page = 0; LST.students.q = ''; go('students'); });
    $('#ac-pdf').onclick = () => accPdf(r, yr, strat.map((x) => x[0]));
    $$('[data-fd] .fd-h').forEach((h) => h.onclick = () => { const w = h.parentNode, k = w.dataset.fd, op = !w.classList.contains('open'); ACC_OPEN[k] = op; w.classList.toggle('open', op); w.querySelector('.fd-b').hidden = !op; });
    $$('[data-acdel]').forEach((b) => b.onclick = async () => { const rep = !!b.dataset.rep; if (!confirm(rep ? '¿Dejar de contar este gasto fijo desde este mes? Los meses anteriores no cambian.' : '¿Borrar este movimiento?')) return; const x = await api('aAccDel', { id: b.dataset.acdel, ym: ACC_YM }); if (x.ok) { toast(x.stopped ? '✅ Ya no se cuenta desde este mes' : '✅ Movimiento borrado'); acc(); } else toast('No se pudo borrar'); });
    const ALL = c.ins.concat(c.outs, c.caps);
    $$('[data-aced]').forEach((b) => b.onclick = () => { const x = ALL.find((z) => z.id === b.dataset.aced); if (x) addEdit(x); });
    $('#ac-add').onclick = () => addEdit(null);
    function addEdit(E) { const m = modal(`<h3 style="text-align:center">${E ? '✏️ Editar movimiento' : '＋ Agregar movimiento'}</h3><div class="ad-form"><label>Tipo<select class="inp" name="kind"><option value="out">Egreso (gasto)</option><option value="in">Ingreso</option><option value="loan_in">Préstamo recibido</option><option value="loan_pay">Pago de préstamo</option><option value="cap_in">Aporte de capital (dinero tuyo)</option><option value="cap_out">Inversión (equipos u otros)</option><option value="open">Saldo inicial de la escuela (una sola vez)</option></select></label><label>Concepto<input class="inp" name="concept" maxlength="80" placeholder="Ej: Claude (plan Max)"></label><label>Valor (COP)<input class="inp" name="amount" inputmode="numeric" placeholder="Ej: 410000"></label><label>Fecha<input class="inp" type="date" name="date" value="${ACC_YM === todayISO().slice(0, 7) ? todayISO() : ACC_YM + '-01'}"></label><label>Categoría <small>(opcional)</small><select class="inp" name="cat"><option value="">—</option><option>Plataforma</option><option>Publicidad</option><option>Profesores</option><option>Impuestos</option><option>Equipos</option><option>Otros</option></select></label><label class="full ac-rep"><input type="checkbox" name="repeat"> Se repite cada mes (gasto o ingreso fijo)</label></div><button class="btn k block" id="ac-ok" style="margin-top:12px">${E ? 'Guardar cambios' : 'Guardar'}</button>`);
      if (E) { const set = (n, v) => { const i = m.querySelector(`[name=${n}]`); if (i) i.value = v; }; set('kind', E.kind || (c.ins.indexOf(E) >= 0 ? 'in' : 'out')); set('concept', E.concept); set('amount', String(E.amount)); set('date', E.d0 || String(E.date).slice(0, 10)); set('cat', E.cat || ''); m.querySelector('[name=repeat]').checked = !!E.repeat; }
      const sel = m.querySelector('[name=kind]'), rp = m.querySelector('.ac-rep'); sel.onchange = () => rp.hidden = !/^(in|out)$/.test(sel.value); sel.onchange();
      m.querySelector('#ac-ok').onclick = async () => { const d = formData(m); d.repeat = m.querySelector('[name=repeat]').checked && /^(in|out)$/.test(d.kind); if (!d.concept || !String(d.amount || '').replace(/\D/g, '')) return toast('Escribe el concepto y el valor'); if (E) d.id = E.id; const x = await api(E ? 'aAccEdit' : 'aAccSave', d); if (!x.ok) return toast('No se pudo guardar'); m.remove(); toast(E ? '✅ Cambios guardados' : '✅ Movimiento guardado'); if (!E) ACC_YM = String(d.date || ACC_YM).slice(0, 7); acc(); }; }
  }
  /* v860 · PDF del estado financiero (mes o año): se abre listo para «Guardar como PDF» */
  async function accPdf(r0, yr, strat) {
    toast('⏳ Preparando el PDF…'); const r = await api('aAcc', { ym: ACC_YM, mode: yr ? 'año' : 'mes', full: true }); if (!r.ok) return toast('No se pudo preparar el PDF');
    const M = (n) => (n < 0 ? '−' : '') + '$' + Math.round(Math.abs(+n || 0)).toLocaleString('es-CO'), MN = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'], MS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    let LOGO = ''; try { const bl = await (await fetch('mra-brand.png')).blob(); LOGO = await new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = () => ok(''); fr.readAsDataURL(bl); }); } catch (e) { } /* el logo va dentro del PDF */
    const F = r.full || [r.cur], ins = [].concat(...F.map((m) => m.ins)), outs = [].concat(...F.map((m) => m.outs)), caps = [].concat(...F.map((m) => m.caps));
    const ti = ins.reduce((a, x) => a + x.amount, 0), to = outs.reduce((a, x) => a + x.amount, 0), res = ti - to, mg = ti ? Math.round(res / ti * 100) : 0, b = r.bal || {};
    const grp = (L, key) => { const o = {}; L.forEach((x) => { const k = key(x); o[k] = (o[k] || 0) + x.amount; }); return Object.keys(o).sort((a, c) => o[c] - o[a]).map((k) => [k, o[k]]); };
    const gi = grp(ins, (x) => x.auto ? (/Premium/.test(x.concept) ? 'Planes Premium' : /Plataforma/.test(x.concept) ? 'Planes Plataforma' : /extra/.test(x.concept) ? 'Clases extra' : 'Otras ventas') : (x.cat || 'Otros ingresos'));
    const go2 = grp(outs, (x) => x.cat || 'Otros');
    const tr = (a, v, cl) => `<tr><td>${a}</td><td${cl ? ` class="${cl}"` : ''}>${v}</td></tr>`, tt = (a, v, cl) => `<tr class="t"><td>${a}</td><td${cl ? ` class="${cl}"` : ''}>${v}</td></tr>`;
    const dd = (d) => { const x = String(d).slice(0, 10).split('-'); return +x[2] + ' ' + MS[+x[1] - 1]; };
    const per = yr ? 'Año ' + r.ym.slice(0, 4) : MN[+r.ym.slice(5, 7) - 1] + ' ' + r.ym.slice(0, 4), now = new Date();
    const mv = ins.map((x) => [x.date, x.concept, x.amount, '']).concat(outs.map((x) => [x.date, x.concept, -x.amount, 'neg']), caps.map((x) => [x.date, x.concept + ' · ' + ({ loan_in: 'préstamo recibido', loan_pay: 'pago de préstamo', cap_in: 'aporte de capital', cap_out: 'inversión' })[x.kind], /out|pay/.test(x.kind) ? -x.amount : x.amount, /out|pay/.test(x.kind) ? 'neg' : ''])).sort((a, c) => String(c[0]).localeCompare(String(a[0])));
    const yrT = yr ? `<h2>Mes a mes</h2><table><tr class="h"><td>Mes</td><td>Ingresos</td><td>Egresos</td><td>Resultado</td></tr>${(r.year.months || []).map((m, i) => `<tr><td>${MN[i]}</td><td>${M(m.ti)}</td><td class="${m.to ? 'neg' : ''}">${M(m.to)}</td><td class="${m.ti - m.to < 0 ? 'neg' : m.ti - m.to > 0 ? 'pos' : ''}">${M(m.ti - m.to)}</td></tr>`).join('')}</table>` : '';
    const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Estado financiero ${per} · mrarrieta.com</title><style>
@page{size:A4;margin:14mm}body{font-family:Inter,Arial,sans-serif;color:#0B2A5B;margin:0;font-size:12px}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}
.hd{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #E3242B;padding-bottom:10px}.hd img{height:46px}.hd .r{text-align:right}.hd h1{font:800 20px Poppins,Arial,sans-serif;margin:0}.hd small{color:#5B6B85}
h2{font:800 14px Poppins,Arial,sans-serif;margin:18px 0 6px;padding-bottom:4px;border-bottom:1px solid #E2E8F0;break-after:avoid}
.k{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:14px}.k div{border:1px solid #E2E8F0;border-radius:10px;padding:8px;text-align:center}.k small{display:block;font-size:9px;letter-spacing:.06em;color:#5B6B85;text-transform:uppercase}.k b{font:800 15px Poppins,Arial,sans-serif}
table{width:100%;border-collapse:collapse}td{padding:5px 4px;border-bottom:1px solid #F1F5F9;vertical-align:top}td:not(:first-child){text-align:right;font-weight:700;white-space:nowrap}tr.h td{font-weight:800;color:#5B6B85;font-size:10.5px;text-transform:uppercase}
tr.t td{border-top:1.5px solid #0B2A5B;border-bottom:0;font-weight:800}.neg{color:#E3242B}.pos{color:#16A34A}.two{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.note{font-size:10px;color:#5B6B85;margin-top:14px;border-top:1px solid #E2E8F0;padding-top:8px}ol{margin:4px 0 0;padding-left:18px}li{margin:0 0 5px;line-height:1.4}
.bar{position:sticky;top:0;background:#0B2A5B;color:#fff;padding:10px;text-align:center;font:600 13px Arial}.bar button{margin-left:10px;background:#fff;color:#0B2A5B;border:0;border-radius:8px;padding:7px 14px;font:700 13px Arial;cursor:pointer}.pg{max-width:780px;margin:0 auto;padding:16px}@media print{.bar{display:none}.pg{padding:0}}
</style></head><body><div class="bar">Elige «Guardar como PDF» en la ventana de impresión<button onclick="print()">⬇ Guardar PDF</button></div><div class="pg">
<div class="hd">${LOGO ? `<img src="${LOGO}" alt="mrarrieta.com">` : '<b style="font:800 22px Poppins,Arial">mrarrieta.com</b>'}<div class="r"><h1>Estado financiero</h1><small>${per} · generado el ${now.getDate()} ${MS[now.getMonth()]} ${now.getFullYear()}</small></div></div>
<div class="k"><div><small>Ingresos</small><b>${M(ti)}</b></div><div><small>Egresos</small><b class="neg">${M(to)}</b></div><div><small>Resultado</small><b class="${res < 0 ? 'neg' : 'pos'}">${M(res)}</b></div><div><small>Margen</small><b>${mg} %</b></div></div>
<h2>1. Estado de resultados (lo que entró y salió ${yr ? 'en el año' : 'en el mes'})</h2><div class="two"><table>${tr('<b>Ingresos</b>', '')}${gi.map((x) => tr(esc(x[0]), M(x[1]))).join('') || tr('Sin ingresos', M(0))}${tt('Total ingresos', M(ti))}</table><table>${tr('<b>Egresos</b>', '')}${go2.map((x) => tr(esc(x[0]), M(x[1]), 'neg')).join('') || tr('Sin egresos', M(0))}${tt('Total egresos', M(to), 'neg')}</table></div>
${yrT}
<h2>2. Balance (lo que la escuela tiene y lo que debe) · al cierre de ${per.toLowerCase()}</h2><div class="two"><table>${tr('<b>Activos</b>', '')}${tr('Dinero disponible (acumulado)', M(b.cash))}${tr('Equipos e inversiones', M(b.equip))}${tt('Total activos', M(b.assets))}</table><table>${tr('<b>Pasivos y patrimonio</b>', '')}${tr('Préstamos por pagar', M(b.loans), 'neg')}${tr('Pago a profes pendiente', M(b.tpend), 'neg')}${tr('Patrimonio (lo que es tuyo)', M(b.equity))}${tt('Total', M(b.assets))}</table></div>
${b.opened ? '' : '<p class="note" style="margin-top:6px">Para que el dinero disponible sea exacto, registra una vez el «Saldo inicial de la escuela» en Contabilidad → Agregar movimiento.</p>'}
<h2>3. Capital y préstamos</h2><table>${caps.length ? caps.map((x) => tr(`${dd(x.date)} · ${esc(x.concept)} · ${({ loan_in: 'préstamo recibido', loan_pay: 'pago de préstamo', cap_in: 'aporte de capital', cap_out: 'inversión' })[x.kind]}`, (/out|pay/.test(x.kind) ? '−' : '') + M(x.amount), /out|pay/.test(x.kind) ? 'neg' : '')).join('') : tr('Sin movimientos', '')}</table>
<h2>4. Detalle de movimientos</h2><table>${mv.length ? mv.map((x) => tr(`${dd(x[0])} · ${esc(x[1])}`, M(x[2]), x[3])).join('') : tr('Sin movimientos', '')}</table>
${strat.length ? `<h2>5. Estrategias recomendadas</h2><ol>${strat.map((x) => `<li>${x}</li>`).join('')}</ol>` : ''}
<div class="note">Informe generado por la plataforma mrarrieta.com con los pagos de Mercado Pago, las clases dictadas y los movimientos que registraste. Es una guía para decidir; para impuestos y declaraciones, valídalo con tu contador.</div></div></body></html>`;
    const w = window.open('', '_blank'); if (!w) return toast('Permite las ventanas emergentes para descargar el PDF'); w.document.open(); w.document.write(html.replace('<body>', '<body onload="setTimeout(function(){try{focus();print()}catch(e){}},400)">')); w.document.close(); /* v860: imprime cuando ya cargó el logo */
  }
  /* ======================= CLASES ======================= */
  function classes() {
    list('classes', { title: '📅 Clases', sub: 'Clases individuales (las reservan los estudiantes Premium). Los clubs y grupos antiguos quedan en el historial.', desc: false, add: '🎁 Clase adicional de regalo', onAdd: bonusModal, add2: '＋ Programar clase', onAdd2: classNew,
      filters: [{ k: 'status', opts: [['scheduled', '📅 Programadas'], ['done', '✅ Dictadas'], ['noshow', '❌ No asistió'], ['cancelled', 'Canceladas'], ['', 'Todas']] }, { k: 'type', opts: [['', 'Todas'], ['vip', '🎯 Individuales'], ['club', '🎙️ Clubs (historial)']] }],
      row: c => { const st = J(c.students, []); const att = J(c.attendance, {}); return `<div class="card ad-row ad-cl ${c.type}" data-open="${esc(c.id)}"><div class="ad-cdate"><b>${fD(c.date, { day: 'numeric' })}</b><small>${fD(c.date, { month: 'short' })}</small></div><div class="grow"><b>${c.type === 'vip' ? '🎯 Individual' : c.type === 'club' ? '🎙️ Club' : '👥 Grupal'} · ${fT(c.time)} · ${esc(tName(c.teacherId))}</b> ${chip({ scheduled: '📅 programada', done: '✅ dictada', noshow: '❌ no asistió', cancelled: 'cancelada' }[c.status] || esc(c.status), 'st-' + c.status)}
        <small>${st.length} estudiante(s)${c.status === 'done' ? ' · asistieron ' + Object.values(att).filter(Boolean).length : ''}${c.topic ? ' · ' + esc(c.topic) : ''}</small></div></div>`; },
      ga: { t: 'Clases', id: c => c.id, nm: c => fD(c.date, { day: 'numeric', month: 'short' }) + ' · ' + fT(c.time) + ' · ' + tName(c.teacherId) }, open: (id, c) => classMark(c), empty: 'No hay clases con este filtro.' });
  }
  // 🎁 regalar clases individuales adicionales (por un inconveniente o como regalo); valen solo para el ciclo actual del plan
  async function bonusModal() {
    // 🎁 v895: clases para CUALQUIER estudiante (gratis, Plataforma o Premium) y válidas hasta la fecha que escoja administración
    const plus = (iso, n) => { const p = iso.split('-').map(Number); const d = new Date(p[0], p[1] - 1, p[2] + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const t0 = todayISO();
    const m = modal(`<h2 class="bo-h">🎁 Agregar clases a un estudiante</h2><p class="muted" style="text-align:center">Para cualquier estudiante (Acceso gratuito, Plataforma o Premium). Tú escoges hasta qué fecha valen. Le llega un aviso y un correo.</p>
      <div class="ad-form"><label class="full">Estudiante<input class="inp" id="bo-s" list="bo-list" placeholder="⏳ Cargando estudiantes…" autocomplete="off"><datalist id="bo-list"></datalist></label>
      <label>Cantidad<select class="inp" id="bo-n">${[1, 2, 3, 4, 5, 6, 7, 8].map(n => `<option value="${n}">${n} clase${n > 1 ? 's' : ''}</option>`).join('')}</select></label>
      <label>Motivo<select class="inp" id="bo-r"><option>Regalo de la escuela 🎁</option><option>Clases pagadas de la escuela anterior</option><option>Compensación por un inconveniente</option><option>Otro</option></select></label>
      <label class="full">Detalle <small>(opcional, lo ve el estudiante)</small><input class="inp" id="bo-d" maxlength="120" placeholder="Ej: por tu cumpleaños"></label>
      <label class="full">Válidas hasta <small>(después de esta fecha ya no se pueden reservar)</small><input class="inp" type="date" id="bo-u" min="${plus(t0, 1)}" value="${plus(t0, 30)}"></label></div>
      <button class="btn k block lg" id="bo-ok">🎁 Agregar</button>`);
    const r = await api('aList', { table: 'Estudiantes', size: 500 }); const list = (r.rows || []).filter(x => x.code && x.status !== 'archivado' && x.status !== 'inactivo');
    const PN = (x) => { const k = String(x.plan || ''); const act = !x.planEnd || x.planEnd >= t0; return /^premium/.test(k) && act ? 'Premium' : k === 'membership' && act ? 'Plataforma' : k === 'free' && act ? 'Acceso gratuito' : 'Sin plan activo'; };
    $('#bo-list', m).innerHTML = list.map(x => `<option value="${esc(x.code)} · ${esc((x.first + ' ' + x.last).trim())} · ${PN(x)}">`).join(''); $('#bo-s', m).placeholder = list.length ? 'Escribe el nombre o el código' : 'No hay estudiantes';
    $('#bo-s', m).onchange = () => { const c = $('#bo-s', m).value.split('·')[0].trim().toUpperCase(); const x = list.find(y => String(y.code).toUpperCase() === c); if (x && /^premium/.test(x.plan || '') && x.planEnd && x.planEnd > t0) $('#bo-u', m).value = String(x.planEnd).slice(0, 10); };
    $('#bo-ok', m).onclick = async () => { const code = $('#bo-s', m).value.split('·')[0].trim().toUpperCase(); if (!code) return toast('Elige un estudiante');
      const until = $('#bo-u', m).value; if (!until || until <= t0) return toast('Escoge hasta qué fecha valen (desde mañana)');
      const why = $('#bo-r', m).value + ($('#bo-d', m).value.trim() ? ': ' + $('#bo-d', m).value.trim() : '');
      const b = $('#bo-ok', m); b.disabled = true; const res = await api('aBonus', { code, n: +$('#bo-n', m).value, reason: why, until });
      if (res.ok) { m.remove(); toast(`✅ Listo: ${res.n || +$('#bo-n', m).value} clase(s) válidas hasta el ${fD(res.until || until, { weekday: 'long', day: 'numeric', month: 'long' })}. Ya le avisamos.`); }
      else { b.disabled = false; toast(res.err === 'notfound' ? 'No encontramos ese código' : res.err === 'bad_until' ? 'La fecha debe ser desde mañana' : 'No se pudo agregar'); } };
  }
  function classMark(c) {
    const st = J(c.students, []); const att = J(c.attendance, {});
    const m = modal(`<h2>${c.type === 'vip' ? '🎯 Clase individual' : '👥 Clase grupal'}</h2><p class="muted">${fD(c.date, { weekday: 'long', day: 'numeric', month: 'long' })} · ${fT(c.time)} · ${esc(tName(c.teacherId))}</p>
      <h4>Asistencia</h4>${st.length ? st.map(s => `<label class="ad-chk"><input type="checkbox" data-a="${esc(s)}" ${att[s] !== false && (c.status === 'done' ? att[s] : true) ? 'checked' : ''}> ${esc(s)}</label>`).join('') : '<p class="muted">Sin estudiantes.</p>'}
      <label class="ad-lab">Notas</label><textarea class="inp" id="cm-n" rows="2">${esc(c.notes)}</textarea>
      <div class="ad-planbtns"><button class="btn k" data-s="done">✅ Dictada</button><button class="btn w" data-s="noshow">❌ No asistió</button><button class="btn w" data-s="cancelled">Cancelar clase</button>${c.status !== 'scheduled' ? '<button class="btn w" data-s="scheduled">↩ Volver a programada</button>' : ''}</div>`);
    $$('[data-s]', m).forEach(b => b.onclick = async () => { const a = {}; $$('[data-a]', m).forEach(i => a[i.dataset.a] = i.checked); const r = await api('aMark', { classId: c.id, status: b.dataset.s, attendance: a, notes: $('#cm-n', m).value }); m.remove(); if (r.ok) { toast('✅ Actualizada'); classes(); } });
  }
  function classNew() {
    if (!window.CLASE_TOPICS && !classNew._l) { classNew._l = 1; const sc = document.createElement('script'); sc.src = 'js/clase-topics.js'; sc.onload = classNew; sc.onerror = () => { const s2 = document.createElement('script'); s2.src = 'clase-topics.js'; s2.onload = classNew; s2.onerror = classNew; document.head.appendChild(s2); }; document.head.appendChild(sc); return; }
    const m = modal(`<h2>＋ Programar clase individual</h2><p class="muted" style="margin:0 0 8px">Útil para clases de prueba o para programar una clase a mano. El profe y el estudiante entran desde «Mis clases → Entrar a la clase» (5 min antes).</p><div class="ad-form"><input type="hidden" name="type" value="vip">
      <label>Profe<select class="inp" name="teacherId">${teacherOpts()}</select></label><label>Fecha<input class="inp" type="date" name="date" value="${todayISO()}"></label><label>Hora (Colombia)<input class="inp" type="time" name="time" step="300" value="18:00"></label>
      <label>Código del estudiante<input class="inp" name="students" placeholder="LAURA-4062" style="text-transform:uppercase"></label>
      <label class="full">Tema<select class="inp" name="topic"><option value="">— Sin tema —</option>${[1, 2, 3, 4].map((md) => `<optgroup label="Módulo ${md} · ${({ 1: 'A1', 2: 'A2', 3: 'B1', 4: 'B2' })[md]}">${((window.CLASE_TOPICS || {})[md] || []).map((t, k) => `<option value="Módulo ${md} · Tema ${k + 1}: ${esc(t[0])}">Tema ${k + 1}: ${esc(t[0])}</option>`).join('')}</optgroup>`).join('')}</select></label></div><button class="btn k block lg" id="cn-ok">Programar</button>`);
    $('#cn-ok', m).onclick = async () => { const d = formData(m); if (!d.teacherId || !d.date || !d.time) return toast('Completa profe, fecha y hora');
      d.students = d.students.toUpperCase().split(/[,\s]+/).filter(Boolean); if (!d.students.length) return toast('Escribe el código del estudiante'); d.duration = '50'; d.status = 'scheduled'; d.type = 'vip'; d.created = todayISO();
      const r = await api('aSave', { table: 'Clases', row: d }); m.remove(); if (r.ok) { toast('✅ Clase programada'); classes(); } };
  }

  /* ======================= SOLICITUDES ======================= */
  function requests() {
    list('requests', { title: '🔁 Solicitudes', sub: 'Intentos extra de exámenes que piden los estudiantes',
      filters: [{ k: 'status', opts: [['pendiente', '⏳ Pendientes'], ['aprobada', '✅ Aprobadas'], ['rechazada', '❌ Rechazadas'], ['', 'Todas']] }],
      row: q => `<div class="card ad-row" data-open="${esc(q.id)}"><div class="ad-av">🔁</div><div class="grow"><b>${esc(q.name)}</b> ${chip(esc(q.status), 'st-' + q.status)}<small>${fDT(q.date)} · actual: ${esc(q.currentGroup || 'sin grupo')}</small><div class="ad-rowstats"><span>Prefiere: <b>${esc(q.preferred)}</b></span>${q.reason ? `<span>Motivo: ${esc(q.reason)}</span>` : ''}</div></div></div>`,
      open: (id, q) => reqModal(q), empty: 'No hay solicitudes. 🎉' });
  }
  function reqModal(q) {
    const m = modal(`<h2>🔁 ${esc(q.name)}</h2><p class="muted">${esc(q.code)} · ${fDT(q.date)}</p><div class="ad-kv"><span>Grupo actual</span><b>${esc(q.currentGroup || '—')}</b><span>Horario preferido</span><b>${esc(q.preferred)}</b><span>Motivo</span><b>${esc(q.reason || '—')}</b></div>
      ${q.status === 'pendiente' ? `<label class="ad-lab">Mensaje para el estudiante</label><textarea class="inp" id="rq-n" rows="2"></textarea>
      <div class="ad-planbtns"><button class="btn k" id="rq-y">✅ Aprobar</button><button class="btn w" id="rq-n2">❌ Rechazar</button></div>` : `<p>Estado: <b>${esc(q.status)}</b> ${q.note ? '· ' + esc(q.note) : ''}</p>`}`);
    const res = async (status) => { const r = await api('aReq', { id: q.id, status, note: $('#rq-n', m).value }); m.remove(); if (r.ok) { toast(status === 'aprobada' ? '✅ Aprobada · se le avisó por correo' : 'Solicitud rechazada'); requests(); } };
    if ($('#rq-y', m)) { $('#rq-y', m).onclick = () => res('aprobada'); $('#rq-n2', m).onclick = () => res('rechazada'); }
  }

  /* ======================= AJUSTES ======================= */
  async function settings() {
    view().innerHTML = '<div class="ad-loading">⏳ Cargando…</div>';
    const r = await api('aList', { table: 'Config', size: 200 }); const conf = {}; (r.rows || []).forEach(x => conf[x.key] = x.value);
    const links = [['🌐 Plataforma (estudiantes)', BASE], ['📝 Formulario de inscripción', BASE + 'inscripcion.html'], ['👩‍🏫 Proceso de selección de profes', BASE + 'reclutamiento.html'], ['🧑‍🏫 Portal de profesores', BASE + 'profesores.html']];
    view().innerHTML = `<div class="ad-head"><h1>⚙️ Ajustes</h1></div>
      <div class="card"><h3>🔗 Enlaces para compartir</h3><div class="ad-mini">${links.map(([n, u]) => `<div class="ad-mrow ad-link"><b>${n}</b><span>${esc(u)}</span><button class="btn w sm" data-cp="${esc(u)}">📋</button></div>`).join('')}</div></div>
      <div class="card"><h3>📣 Anuncio para todos los estudiantes</h3><p class="muted">Aparece en el perfil de cada estudiante. Déjalo vacío para ocultarlo.</p><textarea class="inp" data-k="announcement" rows="2">${esc(conf.announcement)}</textarea></div>
      <div class="card"><h3>💲 Precios de las membresías</h3><p class="muted">Valores en pesos (COP), sin puntos. Se actualizan en toda la plataforma y en la compra. <b>Premium = valor base + (valor por clase × clases)</b>: con 43.900 y 29.000 → 4 clases $159.900 · 8 clases $275.900 · 20 clases $623.900.</p><div class="ad-form">
        ${[['price_membership', '🖥️ Plataforma (mes)', 64900], ['price_pbase', '👑 Premium · valor base (mes)', 43900, [49900]], ['price_pclass', '👑 Premium · valor por cada clase', 29000, [25000]], ['price_extra', '➕ Clase adicional', 35900, [42900, 32900]], ['pay_conv', '🏅 Bono al profe por inscripción', 10000]].map(([k, n, d, old]) => `<label>${n}<input class="inp" type="number" min="0" step="100" data-k="${k}" value="${esc(conf[k] && !(old || []).includes(+conf[k]) ? conf[k] : d)}"></label>`).join('')}</div></div>
      <button class="btn k lg" id="cf-sv">💾 Guardar ajustes</button>
      <div class="card" style="margin-top:16px"><h3>💳 Mercado Pago (pagos con tarjeta)</h3><p class="muted">Pega aquí tu <b>Access Token de producción</b> (empieza por <code>APP_USR-</code>). Con él, los pagos con tarjeta se confirman solos y el plan se habilita de inmediato. No se muestra después de guardarlo.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><input class="inp" id="mp-tk" type="password" placeholder="APP_USR-…" style="flex:1 1 260px" autocomplete="off"><button class="btn k" id="mp-sv">💾 Guardar token</button></div></div>
      <div class="card" style="margin-top:16px"><h3>💵 PayPal (estudiantes en el exterior · dólares)</h3><p class="muted">Pega la <b>Client ID</b> y la <b>Secret</b> de tu app de PayPal (modo <b>Live</b>). Con ellas, los estudiantes fuera de Colombia pagan en dólares y su plan se habilita solo. No se muestran después de guardarlas. <span id="pp-st"></span></p><div style="display:flex;gap:8px;flex-wrap:wrap"><input class="inp" id="pp-id" type="password" placeholder="Client ID" style="flex:1 1 240px" autocomplete="off"><input class="inp" id="pp-sc" type="password" placeholder="Secret" style="flex:1 1 240px" autocomplete="off"><button class="btn k" id="pp-sv">Guardar</button></div></div>
      <div class="card" style="margin-top:16px" id="wa-card"><h3>WhatsApp automático · 301 044 6226</h3><p class="muted">Envía solos los avisos a estudiantes, papás y profes (bienvenida, recordatorios, pagos y vencimientos). Pega aquí la <b>API Key de Telnyx</b>: no se muestra después de guardarla. <span id="wa-st"></span></p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><input class="inp" id="wa-key" type="password" placeholder="API Key de Telnyx (KEY…)" style="flex:1 1 260px" autocomplete="off"><button class="btn k" id="wa-sv">Guardar</button></div>
        <div id="wa-more" style="margin-top:12px"></div></div>
      <div class="card" style="margin-top:16px"><h3>🎙️ Diagnóstico de voz (iPhone)</h3><p class="muted">Cuando alguien practica con su voz desde un iPhone, la plataforma guarda aquí los datos técnicos de la grabación (no guarda el audio). Cópialos y envíaselos a Claude para revisar.</p><button class="btn k" id="dv-go">Ver y copiar para Claude</button><div id="dv-out" style="margin-top:10px"></div></div>
      <div class="card" style="margin-top:16px"><h3>🔐 Cambiar clave de administración</h3><p class="muted">Mínimo 8 caracteres. No la compartas con nadie.</p><div class="ad-form"><label>Clave actual<input class="inp" type="password" id="pw-old" autocomplete="current-password"></label><label>Nueva clave<input class="inp" type="password" id="pw-new" autocomplete="new-password"></label><label>Repite la nueva clave<input class="inp" type="password" id="pw-new2" autocomplete="new-password"></label></div><button class="btn k" id="pw-sv">🔐 Cambiar clave</button></div>`;
    $$('[data-cp]').forEach(b => b.onclick = () => copy(b.dataset.cp));
    { const ps = $('#pp-st'); api('aPpState', {}).then(x => { if (ps) ps.innerHTML = x && x.on ? '<b style="color:#15803d">✓ PayPal está activo.</b>' : '<b style="color:#b45309">PayPal aún no está conectado.</b>'; }).catch(() => { });
      $('#pp-sv').onclick = async () => { const id = $('#pp-id').value.trim(), sc = $('#pp-sc').value.trim(); if (id.length < 20 || sc.length < 20) return toast('Pega la Client ID y la Secret completas'); $('#pp-sv').disabled = true; const r = await api('aPpKeys', { id, secret: sc }); $('#pp-sv').disabled = false; if (r && r.ok) { $('#pp-id').value = ''; $('#pp-sc').value = ''; if (ps) ps.innerHTML = '<b style="color:#15803d">✓ PayPal está activo.</b>'; toast('✅ PayPal quedó conectado.'); } else toast(r && r.err === 'paypal' ? 'PayPal no aceptó esas claves. Revisa que sean de modo Live.' : 'No se pudo guardar'); }; }
    waCard(); // 📲 v902
    $('#mp-sv').onclick = async () => { const t = $('#mp-tk').value.trim(); if (!/^(APP_USR|TEST)-/.test(t)) return toast('El token debe empezar por APP_USR-'); const r = await api('aMpToken', { token: t }); if (r.ok) { $('#mp-tk').value = ''; toast('✅ Token guardado. Mercado Pago quedó activo.'); } else toast('No se pudo guardar'); };
    $('#pw-sv').onclick = async () => { const o = $('#pw-old').value, n = $('#pw-new').value, n2 = $('#pw-new2').value;
      if (o !== key()) return toast('La clave actual no es correcta'); if (n.length < 8) return toast('La nueva clave debe tener mínimo 8 caracteres'); if (n !== n2) return toast('Las dos claves nuevas no coinciden');
      $('#pw-sv').disabled = true; const r = await api('aPass', { newKey: n }); $('#pw-sv').disabled = false;
      if (r.ok) { try { sessionStorage.setItem(KK, n); } catch (e) { } $('#pw-old').value = $('#pw-new').value = $('#pw-new2').value = ''; toast('✅ Clave cambiada. Úsala la próxima vez que entres.'); } else toast('No se pudo cambiar la clave'); };
    $('#dv-go').onclick = async () => { const o = $('#dv-out'); o.innerHTML = '<p class="muted">Cargando…</p>'; const r = await api('aVoiceDiag'); const L = (r && r.rows) || []; if (!L.length) { o.innerHTML = '<p class="muted">Aún no hay grabaciones desde iPhone.</p>'; return; }
      const txt = L.map(x => [String(x.date).slice(0, 16), x.code, x.res, x.d].join(' | ')).join('\n'); o.innerHTML = `<p><b>${L.length}</b> grabaciones (las más recientes primero).</p><textarea class="inp" rows="6" readonly style="width:100%;font:12px ui-monospace,monospace">${esc(txt)}</textarea><button class="btn w sm" id="dv-cp" style="margin-top:6px">📋 Copiar todo</button>`; $('#dv-cp').onclick = () => copy(txt); }; // v625
    $('#cf-sv').onclick = async () => {
      // 🕒 los clubs deben quedar dentro del horario laboral (L–V 7 a. m.–9 p. m., sábado 7 a. m.–5 p. m.; clase de 50 min)
      for (const k of ['conv_a', 'conv_b', 'fon_a', 'fon_b']) { const dEl = $(`[data-k="club_${k}_day"]`), tEl = $(`[data-k="club_${k}_time"]`); if (!dEl || !tEl || !tEl.value) continue; const [hh, mm] = tEl.value.split(':').map(Number); const st = hh * 60 + (mm || 0), sat = /s[áa]bado/i.test(dEl.value); if (st < 420 || st + 50 > (sat ? 1020 : 1260)) return toast(`⚠️ El horario del club (${dEl.value} ${tEl.value}) está fuera del horario laboral: lunes a viernes 7:00 a. m.–9:00 p. m. y sábados 7:00 a. m.–5:00 p. m. La clase dura 50 min.`); }
      const b = $('#cf-sv'); b.disabled = true; let clubCh = false; for (const i of $$('[data-k]')) { if ((conf[i.dataset.k] || '') !== i.value.trim()) { await api('aSave', { table: 'Config', row: { key: i.dataset.k, value: i.value.trim() } }); if (/^club_/.test(i.dataset.k)) clubCh = true; } } if (clubCh) await api('aClubSync'); b.disabled = false; toast(clubCh ? '✅ Guardado · se actualizaron las sesiones de los clubs y se avisó a los estudiantes que ya habían confirmado' : '✅ Ajustes guardados'); settings(); };
  }

  /* ======================= 💳 PAGOS (comprobantes y Mercado Pago) ======================= */
  let BUYF = ''; // v619: Pagos abre en «Todos»
  async function buys() {
    view().innerHTML = '<div class="ad-loading">⏳ Cargando pagos…</div>';
    const r = await api('aBuys'); if (!r.ok) return view().innerHTML = '<p class="ad-err">No se pudieron cargar los pagos.</p>';
    const ST = { pendiente: '<i class="bz bz-p">Intento sin pagar</i>', aprobado: '<i class="bz bz-ok">✓ Pagado</i>', rechazado: '<i class="bz bz-no">Rechazado</i>', cancelado: '<i class="bz bz-p">Intento sin pagar</i>' };
    const pend = r.buys.filter(b => b.status === 'pendiente' && b.method !== 'mercadopago' && b.method !== 'paypal').length; const set = $('[data-b="buys"]'); if (set) { set.textContent = pend || ''; set.style.display = pend ? '' : 'none'; }
    const L = r.buys.filter(b => !BUYF || (BUYF === 'pendiente' ? b.status === 'pendiente' || b.status === 'cancelado' : b.status === BUYF));
    const mo = new Date().toISOString().slice(0, 7), okM = r.buys.filter(b => b.status === 'aprobado' && String(b.decidedAt || b.date).slice(0, 7) === mo), totM = okM.filter(b => b.cur !== 'USD').reduce((t, b) => t + (+b.amount || 0), 0), totU = okM.filter(b => b.cur === 'USD').reduce((t, b) => t + (+b.amount || 0), 0), okAll = r.buys.filter(b => b.status === 'aprobado').length;
    view().innerHTML = `<div class="ad-head"><h1>💳 Pagos</h1><p class="muted">Los pagos con Mercado Pago (tarjeta, PSE, Nequi o Daviplata) y con PayPal (estudiantes en el exterior, en dólares) <b>se aprueban solos</b> y el plan o las clases se habilitan de inmediato. Un <b>intento sin pagar</b> es alguien que abrió Mercado Pago y no terminó: no es dinero recibido y se cierra solo a las 6 horas.</p></div>
      <div class="bz-kpis"><div class="ok"><small>Pagado este mes</small><b>${money(totM)}${totU ? ' + US$' + totU.toLocaleString('es-CO') : ''}</b><span>${okM.length} ${okM.length === 1 ? 'pago' : 'pagos'}</span></div><div><small>Pagos aprobados</small><b>${okAll}</b><span>en total</span></div><div><small>Intentos sin pagar</small><b>${r.buys.filter(b => b.status === 'pendiente').length}</b><span>se cierran solos</span></div></div>
      <div class="ad-filters"><select class="inp" id="bf">${[['', 'Todos'], ['aprobado', '✓ Pagados'], ['pendiente', 'Intentos sin pagar'], ['rechazado', 'Rechazados']].map(([v, n]) => `<option value="${v}" ${BUYF === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="card">${L.length ? `<div class="ad-mini">${L.map(b => `<div class="ad-mrow bz-row bz-${b.status}" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:220px"><b>${esc(b.name)}</b> <span class="muted">(${esc(b.code)})</span><br><small class="muted">${b.kind === 'extra' ? '➕ ' + b.n + ' clase(s) adicional(es)' : esc(b.planName || b.plan)} · <b>${moneyB(b)}</b>${b.ref ? ' (' + (b.ref === 'OFERTA' ? '⏱️ oferta 24 h' : b.ref === 'CUPON' ? '🤝 premio por recomendar' : '🎁 referido ' + esc(b.ref)) + ' · −' + money(b.discount) + ')' : ''} · ${b.method === 'mercadopago' ? '💳 Mercado Pago' : b.method === 'paypal' ? '💵 PayPal (dólares)' : '🏦 Transferencia'} · ${esc(String(b.date).slice(0, 16).replace('T', ' '))} · ${ST[b.status] || esc(b.status)}${b.note ? ' · ' + esc(b.note) : ''}</small></div>
        ${b.proof ? `<a class="btn w sm" target="_blank" rel="noopener" href="https://drive.google.com/file/d/${encodeURIComponent(b.proof)}/view">🧾 Ver comprobante</a>` : ''}${b.status === 'aprobado' ? `<button class="btn w sm" data-rcd="${esc(b.id)}">📄 ${esc(b.receipt || 'Comprobante de pago')} · PDF</button><button class="btn w sm" data-rcs="${esc(b.id)}">✉️ Reenviar comprobante</button>` : ''}${b.status === 'pendiente' && (b.method === 'mercadopago' || b.method === 'paypal') ? `<button class="btn w sm" data-mp="${esc(b.id)}" title="Preguntarle a Mercado Pago si ya se pagó">🔄 Verificar</button>` : b.status === 'pendiente' ? `<button class="btn k sm" data-ok="${esc(b.id)}">✅ Aprobar</button><button class="btn w sm" data-no="${esc(b.id)}">❌ Rechazar</button>` : ''}${RA('Compras', b.id, (b.name || '') + ' · ' + money(b.amount), b.status === 'aprobado' ? { noDel: 1, why: 'Pago aprobado: tiene comprobante y no se borra' } : {})}</div>`).join('')}</div>` : '<p class="muted">No hay pagos en esta lista.</p>'}</div>`;
    wireGA($('.ad-mini', view()), 'Compras', () => buys());
    $('#bf').onchange = (e) => { BUYF = e.target.value; buys(); };
    // 🧾 v615: comprobante de pago (descargar el PDF o reenviarlo al correo del estudiante)
    $$('[data-rcd]').forEach(b => b.onclick = async () => { b.disabled = true; const x = await api('aReceipt', { id: b.dataset.rcd }); b.disabled = false; if (!x.ok || !x.pdf) return toast('No se pudo generar el comprobante');
      const bin = atob(x.pdf), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); const url = URL.createObjectURL(new Blob([u8], { type: 'application/pdf' })), a = document.createElement('a'); a.href = url; a.download = x.name || 'Comprobante.pdf'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
      if (!/MRA-/.test(b.textContent)) buys(); });
    $$('[data-rcs]').forEach(b => b.onclick = async () => { if (!confirm('¿Reenviar el comprobante de pago al correo del estudiante?')) return; b.disabled = true; const x = await api('aReceipt', { id: b.dataset.rcs, send: true }); b.disabled = false; toast(x.ok ? '✅ Comprobante ' + (x.receipt || '') + ' reenviado a ' + (x.to || 'su correo') : 'No se pudo reenviar (revisa que tenga correo)'); });
    api('aRefs').then(x => { if (!x.ok || !x.refs.length || !view().querySelector('#bf')) return; view().insertAdjacentHTML('beforeend', `<div class="card"><h3 style="margin-top:0">🎁 Referidos confirmados (${x.refs.length})</h3><div class="ad-mini">${x.refs.map(f => `<div class="ad-mrow"><b>${esc(f.referrerName)}</b> refirió a <b>${esc(f.friendName)}</b><br><small class="muted">${esc(String(f.date).slice(0, 10))} · Código ${esc(f.refCode)} · Recompensa: ${esc(f.reward)}${f.milestone === 'mes-gratis' ? ' · 🏆 llegó a 3 (mes gratis)' : f.milestone === 'embajador' ? ' · 🏅 llegó a 5 (Embajador)' : ''}</small></div>`).join('')}</div></div>`); });
    $$('[data-mp]').forEach(b => b.onclick = async () => { b.disabled = true; b.textContent = '⏳ Consultando…'; const x = await api('aBuyMp', { id: b.dataset.mp }); toast(!x.ok ? 'No se pudo consultar' : x.status === 'aprobado' ? '✅ Mercado Pago lo confirmó: plan habilitado' : x.status === 'pendiente' ? '⏳ Mercado Pago aún no registra el pago' : 'Mercado Pago: ' + x.status); buys(); });
    $$('[data-ok]').forEach(b => b.onclick = async () => { if (!confirm('¿Confirmas que el pago llegó? Se habilitará de inmediato.')) return; b.disabled = true; const x = await api('aBuyDecide', { id: b.dataset.ok, ok: true }); toast(x.ok ? '✅ Aprobado y habilitado' : 'No se pudo aprobar'); buys(); });
    $$('[data-no]').forEach(b => b.onclick = async () => { const note = prompt('Motivo del rechazo (lo verá el estudiante):', 'No encontramos el pago con ese comprobante.'); if (note === null) return; b.disabled = true; const x = await api('aBuyDecide', { id: b.dataset.no, ok: false, note }); toast(x.ok ? 'Pago rechazado · le avisamos al estudiante' : 'No se pudo rechazar'); buys(); });
  }

  /* ======================= ⭐ OPINIONES: de la escuela y de los profes ======================= */
  let RVT = 's'; // pestaña de opiniones: 's' escuela · 't' profes
  const rvSeg = (k) => `<div class="sr-seg"><button data-rvt="s" class="${k === 's' ? 'on' : ''}">La escuela</button><button data-rvt="t" class="${k === 't' ? 'on' : ''}">Los profes</button></div>`;
  const rvSegWire = () => $$('[data-rvt]', view()).forEach(b => b.onclick = () => { RVT = b.dataset.rvt; reviews(); });
  async function reviews() { if (RVT === 't') { await teacherReviews(); return rvSegWire(); } return schoolReviews(); }
  let SRF = 'all';
  async function schoolReviews() {
    view().innerHTML = '<div class="ad-loading">⏳ Cargando opiniones…</div>';
    const r = await api('aSchoolReviews'); if (!r.ok) return view().innerHTML = '<p class="ad-err">No se pudieron cargar las opiniones.</p>';
    const S5 = (n) => `<span class="sr-st">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= n ? 'on' : ''}">★</i>`).join('')}</span>`;
    const F = (n) => String(n || '').split(' ')[0];
    const FL = { all: ['Todas', () => true], pend: ['Por atender', (x) => x.stars <= 3 && x.status === 'nueva'], pub: ['Para publicar', (x) => x.stars >= 4 && x.consent && x.status === 'nueva'], live: ['Publicadas', (x) => x.status === 'publicada'] };
    const L = r.rows.filter(FL[SRF][1]);
    const ST = { nueva: '', atendida: '<span class="sr-pill ok">✓ Atendida</span>', publicada: '<span class="sr-pill pub">● Publicada</span>', oculta: '<span class="sr-pill hid">Oculta</span>' };
    const tagTop = Object.entries(r.tags || {}).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const row = (x) => { const low = x.stars <= 3;
      const acts = low ? `${x.wa ? `<a class="btn sm ad-wa" target="_blank" rel="noopener" href="${waLink(x.wa, `Hola ${F(x.name)}, te escribimos de mrarrieta.com. Gracias por tu opinión sobre la plataforma: la leímos con atención y queremos ayudarte. ¿Nos cuentas un poco más para mejorar tu experiencia?`)}">📲 WhatsApp</a>` : ''}${x.status === 'nueva' ? `<button class="btn k sm" data-sr="${esc(x.id)}" data-s="atendida">✓ Marcar atendida</button>` : ''}`
        : `${x.consent ? (x.status === 'publicada' ? `<button class="btn w sm" data-sr="${esc(x.id)}" data-s="oculta">Quitar de la página</button>` : `<button class="btn k sm" data-sr="${esc(x.id)}" data-s="publicada">Publicar en la página</button>`) : '<span class="muted" style="font-size:12px">No autorizó publicarla</span>'}${x.status !== 'oculta' && x.status !== 'publicada' ? `<button class="btn w sm" data-sr="${esc(x.id)}" data-s="oculta">Ocultar</button>` : ''}`;
      return `<div class="sr-row${low && x.status === 'nueva' ? ' low' : ''}"><div class="sr-rh"><b>${esc(x.name)}</b><small>${esc(x.mname)} · ${x.stage === 'end' ? 'final' : 'mitad'} · ${fD(x.date, { day: 'numeric', month: 'short' })}</small>${S5(x.stars)}</div>
        ${x.text ? `<p>“${esc(x.text)}”</p>` : ''}${x.tags ? `<div class="sr-tags">${x.tags.split(', ').map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
        <div class="sr-ac">${low && x.status === 'nueva' ? '<span class="sr-pill alert">Por atender</span>' : ''}${!low && x.consent && x.status === 'nueva' ? '<span class="sr-pill pub">Permite publicar</span>' : ''}${ST[x.status] || ''}${acts}</div></div>`; };
    view().innerHTML = `<div class="ad-head"><h1>⭐ Opiniones</h1>${rvSeg('s')}<p class="muted">Las dan los estudiantes de planes pagos a la mitad y al final de cada módulo.</p></div>
      <div class="sr-kpis"><div><b class="g">${r.n ? r.avg.toFixed(1) : '—'}</b><span>Promedio · ${r.n} ${r.n === 1 ? 'opinión' : 'opiniones'}</span></div><div><b>${r.good}%</b><span>Dan 4 o 5 estrellas</span></div><div class="${r.pending ? 'al' : ''}"><b>${r.pending}</b><span>Por atender (1–3 ★)</span></div></div>
      <div class="ad-grid2"><div class="card sr-mods"><h3>Promedio por módulo</h3>${r.byMod.map(m => `<div class="sr-br"><span>${esc(m.name)}</span><i><em style="width:${m.avg / 5 * 100}%"></em></i><b>${m.n ? m.avg.toFixed(1) : '—'}</b><small>${m.n}</small></div>`).join('')}</div>
        <div class="card sr-mods"><h3>Lo que más mencionan</h3>${tagTop.length ? tagTop.map(([t, n]) => `<div class="sr-br"><span>${esc(t)}</span><i><em class="b" style="width:${n / tagTop[0][1] * 100}%"></em></i><b>${n}</b></div>`).join('') : '<p class="muted">Aún no hay datos.</p>'}</div></div>
      <div class="card"><div class="sr-fil">${Object.keys(FL).map(k => `<button data-f="${k}" class="${SRF === k ? 'on' : ''}">${FL[k][0]} <small>${r.rows.filter(FL[k][1]).length}</small></button>`).join('')}</div>
        ${L.length ? L.map(row).join('') : '<p class="muted" style="margin:14px 0 4px">No hay opiniones en esta lista.</p>'}</div>`;
    rvSegWire();
    $$('[data-f]', view()).forEach(b => b.onclick = () => { SRF = b.dataset.f; schoolReviews(); });
    $$('[data-sr]', view()).forEach(b => b.onclick = async () => { b.disabled = true; const res = await api('aSchoolSet', { id: b.dataset.sr, status: b.dataset.s }); toast(res && res.ok ? '✅ Listo' : 'No se pudo completar'); schoolReviews(); });
    gaDom($$('.sr-row', view()), 'OpinionesEscuela', L, x => x.id, x => (x.name || 'Estudiante') + ' · ' + x.stars + '★', () => schoolReviews());
  }
  async function teacherReviews() {
    view().innerHTML = '<div class="ad-loading">⏳ Cargando opiniones…</div>';
    const r = await api('aReviews'); if (!r.ok) return view().innerHTML = '<p class="ad-err">No se pudieron cargar las opiniones.</p>';
    const st = (n) => '★'.repeat(+n || 0) + '☆'.repeat(5 - (+n || 0));
    view().innerHTML = `<div class="ad-head"><h1>⭐ Opiniones</h1>${rvSeg('t')}<h2 class="sr-h2">Opiniones de los profes</h2><p class="muted">Las escriben los estudiantes al terminar una clase individual. Son públicas en la página de entrada. Puedes ocultar una si es inapropiada.</p></div>
      <div class="card">${r.reviews.length ? `<div class="ad-mini">${r.reviews.map(x => `<div class="ad-mrow" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:220px"><b style="color:#f5a623">${st(x.stars)}</b> · profe <b>${esc(x.teacherName)}</b><br>${x.text ? '“' + esc(x.text) + '”<br>' : ''}<small class="muted">${esc(x.studentName)} (${esc(x.code)}) · ${esc(String(x.date).slice(0, 10))}${x.status === 'oculta' ? ' · 🙈 Oculta' : ''}</small></div><button class="btn w sm" data-rv="${esc(x.id)}" data-h="${x.status === 'oculta' ? '' : '1'}">${x.status === 'oculta' ? 'Mostrar' : 'Ocultar'}</button></div>`).join('')}</div>` : '<p class="muted">Aún no hay opiniones.</p>'}</div>`;
    $$('[data-rv]').forEach(b => b.onclick = async () => { b.disabled = true; await api('aReviewSet', { id: b.dataset.rv, hide: !!b.dataset.h }); teacherReviews(); });
    gaDom($$('.ad-mini > .ad-mrow', view()), 'Opiniones', r.reviews, x => x.id, x => (x.studentName || 'Estudiante') + ' → ' + (x.teacherName || 'profe'), () => teacherReviews());
  }



  /* ======================= 🎁 PREMIOS DEL RETO DE PRONUNCIACIÓN ======================= */
  /* ======================= 👨‍👩‍👧 FAMILIAS (papás con hijos Kids/Teens) ======================= */
  async function families() {
    view().innerHTML = '<div class="ad-loading">⏳ Cargando familias…</div>';
    const r = await api('aFamilies'); if (!r.ok) return view().innerHTML = '<p class="ad-err">No se pudieron cargar las familias.</p>';
    const AGN = { kids: ['fm-tag k', 'KIDS'], teens: ['fm-tag t', 'TEENS'], adult: ['fm-tag a', '18+'] };
    let q = '', onlyAl = false;
    const draw = () => {
      const rows = r.families.filter(f => (!onlyAl || f.kids.some(k => k.alert && k.idle >= 7)) && (!q || (f.fcode + ' ' + f.guardian + ' ' + f.email + ' ' + f.kids.map(k => k.name + ' ' + k.code).join(' ')).toLowerCase().indexOf(q) >= 0));
      $('#fmL', view()).innerHTML = rows.length ? rows.map(f => `<div class="sr-row"><div class="sr-rh"><b>${esc(f.guardian || '—')}</b><small>${esc(f.fcode)} · ${esc(f.email)}${f.email2 ? ' · ' + esc(f.email2) : ''}${f.whatsapp ? ' · ' + esc(f.whatsapp) : ''}</small><span class="sr-pill ${f.alerts ? 'pub' : 'hid'}" style="margin-left:auto">${f.alerts ? 'Alerta 7 días: activa' : 'Alerta apagada'}</span></div>
        <div class="fm-adk">${f.kids.map(k => { const g = AGN[k.ag] || AGN.adult; return `<div><b>${esc(k.name)}</b> <i class="${g[0]}">${g[1]}${k.age != null ? ' ' + k.age : ''}</i> <small>${esc(k.planName)} · ${esc(k.code)} · ${k.idle <= 0 ? 'activo hoy' : k.idle === 1 ? 'activo ayer' : 'hace ' + k.idle + ' días'}</small>${k.alert ? ` <span class="sr-pill alert">Alerta enviada ${fD(k.alert, { day: 'numeric', month: 'short' })}</span>` : ''}</div>`; }).join('') || '<small class="muted">Sin hijos vinculados</small>'}</div>
        <div class="sr-ac">${f.whatsapp ? `<a class="btn sm ad-wa" target="_blank" rel="noopener" href="${waLink(f.whatsapp, 'Hola ' + String(f.guardian || '').split(' ')[0] + ', te escribimos de mrarrieta.com.')}">📲 WhatsApp</a>` : ''}${f.kids.length ? `<button class="btn w sm" data-ft="${esc(f.fcode)}">✉️ Enviar alerta de prueba</button>` : ''}${f.kids.length ? `<button class="btn w sm" data-fr="${esc(f.fcode)}">📊 Reporte de prueba</button>` : ''}<button class="btn w sm" data-fa="${esc(f.fcode)}" data-on="${f.alerts ? 0 : 1}">${f.alerts ? 'Apagar alerta' : 'Activar alerta'}</button></div>${RA('Familias', f.fcode, f.guardian || f.fcode)}</div>`).join('') : '<p class="muted">No hay familias con ese filtro.</p>';
      $$('[data-fr]', view()).forEach(b => b.onclick = async () => { b.disabled = true; const x = await api('aFamReportTest', { fcode: b.dataset.fr }); b.disabled = false; toast(x && x.ok ? '✅ Reporte de prueba enviado a ' + x.to : 'No se pudo enviar'); });
      $$('[data-ft]', view()).forEach(b => b.onclick = async () => { b.disabled = true; const x = await api('aFamTest', { fcode: b.dataset.ft }); b.disabled = false; toast(x && x.ok ? '✅ Alerta de prueba enviada a ' + x.to : 'No se pudo enviar'); });
      $$('[data-fa]', view()).forEach(b => b.onclick = async () => { b.disabled = true; const x = await api('aFamSet', { fcode: b.dataset.fa, alerts: b.dataset.on === '1' }); toast(x && x.ok ? '✅ Listo' : 'No se pudo'); families(); });
      wireGA($('#fmL', view()), 'Familias', () => families());
    };
    view().innerHTML = `<div class="ad-head"><h1>👨‍👩‍👧 Familias</h1><p class="muted">Papás y mamás con hijos en Kids (9–11) o Teens (12–17). El grupo de edad cambia solo con el cumpleaños. La alerta de 7 días se envía si un hijo no reserva clase (Premium) o no practica (Plataforma) en una semana.</p></div>
      <div class="sr-kpis fm-k4"><div><b>${r.kpi.families}</b><span>Familias</span></div><div><b>${r.kpi.kids}</b><span>Kids (9–11)</span></div><div><b>${r.kpi.teens}</b><span>Teens (12–17)</span></div><div><b class="r">${r.kpi.alerts}</b><span>Alertas esta semana</span></div></div>
      <div class="card"><div class="fm-adf"><input class="inp" id="fmQ" placeholder="Buscar papá, hijo o código…"><button class="btn w sm" id="fmA">Solo con alerta</button></div><div id="fmL"></div></div>`;
    $('#fmQ', view()).oninput = (e) => { q = e.target.value.trim().toLowerCase(); draw(); };
    $('#fmA', view()).onclick = (e) => { onlyAl = !onlyAl; e.target.classList.toggle('k', onlyAl); e.target.classList.toggle('w', !onlyAl); draw(); };
    draw();
  }
  async function prizes() {
    view().innerHTML = '<div class="ad-loading">⏳ Cargando premios…</div>';
    const r = await api('aPrizes'); if (!r.ok) return view().innerHTML = '<p class="ad-err">No se pudieron cargar los premios.</p>';
    const SN = { activo: ['sr-pill pub', 'Activo'], usado: ['sr-pill ok', '✓ Usado'], vencido: ['sr-pill hid', 'Vencido'], anulado: ['sr-pill hid', 'Anulado'] };
    const pct = r.n ? Math.round(r.used / r.n * 100) : 0;
    view().innerHTML = `<div class="ad-head"><h1>🎁 Premios del reto</h1><p class="muted">Quienes pronunciaron bien la frase en la página de Adultos o de Niños y jóvenes. 10% en el primer mes · válido 3 días · uno por WhatsApp.</p></div>
      <div class="sr-kpis"><div><b>${r.n}</b><span>Ganaron el reto</span></div><div><b class="g">${r.active}</b><span>Premios activos</span></div><div><b>${r.used}</b><span>Compraron · ${pct}%</span></div></div>
      <div class="card">${r.rows.length ? r.rows.map(x => { const s = SN[x.state] || ['sr-pill', x.state]; return `<div class="sr-row${x.state === 'activo' ? '' : ''}"><div class="sr-rh"><b>${esc(x.name)}</b><small>${esc(x.code)} · ${x.page === 'ninos' ? 'Niños y jóvenes' : 'Adultos'} · ${fD(x.date, { day: 'numeric', month: 'short' })}</small><span class="${s[0]}" style="margin-left:auto">${s[1]}</span></div>
        <p style="font-size:13px;color:#475569">Vence: <b>${esc(x.until)}</b>${x.usedBy ? ` · lo usó <b>${esc(x.usedBy)}</b>` : ''}</p>
        <div class="sr-ac">${x.whatsapp ? `<a class="btn sm ad-wa" target="_blank" rel="noopener" href="${waLink(x.whatsapp, `Hola ${String(x.name).split(' ')[0]}, ¡felicitaciones por tu pronunciación! Tu código ${x.code} te da 10% en tu primer mes en mrarrieta.com, válido hasta el ${x.until}. Elige tu plan aquí: ${location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, '')}adultos.html#ld-planes`)}">📲 WhatsApp</a>` : ''}${x.state === 'activo' || x.state === 'vencido' ? `<button class="btn w sm" data-pz="${esc(x.id)}" data-a="extender">+1 día</button>` : ''}${x.state === 'activo' ? `<button class="btn w sm" data-pz="${esc(x.id)}" data-a="anular">Anular</button>` : ''}</div>${RA('Premios', x.id, x.name + ' · ' + x.code)}</div>`; }).join('') : '<p class="muted">Aún nadie ha ganado el reto.</p>'}</div>`;
    wireGA($('.ad-head', view()).nextElementSibling.nextElementSibling, 'Premios', () => prizes());
    $$('[data-pz]', view()).forEach(b => b.onclick = async () => { b.disabled = true; const res = await api('aPrizeSet', { id: b.dataset.pz, act: b.dataset.a }); toast(res && res.ok ? '✅ Listo' : 'No se pudo'); prizes(); });
  }
  /* ======================= 🚩 RECLAMOS (profe no se conectó) ======================= */
  async function claims() {
    view().innerHTML = '<div class="ad-loading">⏳ Cargando reclamos…</div>';
    const r = await api('aClaims'); if (!r.ok) return view().innerHTML = '<p class="ad-err">No se pudieron cargar los reclamos.</p>';
    const ST = { pendiente: '⏳ Pendiente', aprobado: '✅ Aplicado (penalización al profe)', rechazado: '❌ Rechazado', revertido: '↩️ Revertido (fuerza mayor, sin penalización)' };
    const pend = r.claims.filter(x => x.status === 'pendiente').length; const bd = $('[data-b="claims"]'); if (bd) { bd.textContent = pend || ''; bd.style.display = pend ? '' : 'none'; }
    view().innerHTML = `<div class="ad-head"><h1>🚩 Reclamos</h1><p class="muted">El estudiante reporta que su profe no se conectó (de 15 min a 24 h después de la clase). Si el profe <b>no había marcado</b> la clase, se aplica de una: la clase vuelve al estudiante y se descuenta la penalización al profe. Si el profe <b>ya la había marcado</b>, queda pendiente: resuélvelo en máximo 24 horas.</p></div>
      <div class="card">${r.claims.length ? `<div class="ad-mini">${r.claims.map(x => `<div class="ad-mrow" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:220px"><b>${esc(x.studentName)}</b> <span class="muted">(${esc(x.code)})</span> → profe <b>${esc(x.teacherName)}</b><br><small class="muted">Clase: ${esc(fD(x.classDate))} · ${esc(fT(x.classTime))} · ${ST[x.status] || esc(x.status)}${x.auto ? ' · automático' : ''}${x.note ? '<br>💬 ' + esc(x.note) : ''}${x.adminNote ? '<br>📝 ' + esc(x.adminNote) : ''}</small></div>
        ${x.status === 'pendiente' ? `<button class="btn k sm" data-ca="approve" data-id="${esc(x.id)}">✅ Aprobar</button><button class="btn w sm" data-ca="reject" data-id="${esc(x.id)}">❌ Rechazar</button>` : x.status === 'aprobado' ? `<button class="btn w sm" data-ca="revert" data-id="${esc(x.id)}">↩️ Revertir (fuerza mayor)</button>` : ''}${RA('Reclamos', x.id, x.studentName + ' → ' + x.teacherName)}</div>`).join('')}</div>` : '<p class="muted">No hay reclamos. 🙌</p>'}</div>`;
    wireGA($('.ad-mini', view()), 'Reclamos', () => claims());
    $$('[data-ca]').forEach(b => b.onclick = async () => { const act = b.dataset.ca; const Q = { approve: ['¿Aprobar? La clase vuelve al estudiante y se descuenta la penalización al profe.', ''], reject: ['Motivo del rechazo (lo verá el estudiante):', 'Según el registro, la clase sí se dictó.'], revert: ['Motivo (fuerza mayor). Se quita la penalización al profe; la clase sigue devuelta al estudiante:', 'Fuerza mayor'] }[act];
      let note = ''; if (act === 'approve') { if (!confirm(Q[0])) return; } else { note = prompt(Q[0], Q[1]); if (note === null) return; }
      b.disabled = true; const x = await api('aClaimDecide', { id: b.dataset.id, act, note }); toast(x.ok ? '✅ Listo' : 'No se pudo'); claims(); });
  }

  /* ======================= 📣 INTERESADOS ======================= */
  async function leads() {
    view().innerHTML = '<div class="ad-loading">⏳ Cargando interesados…</div>';
    const r = await api('aLeads'); if (!r.ok) return view().innerHTML = '<p class="ad-err">No se pudieron cargar los interesados.</p>';
    const S = r.stats, ST = { activo: ['🟢', 'Recibiendo correos'], pausado: ['⏸️', 'Pausado'], baja: ['🚫', 'Se dio de baja'], estudiante: ['🎓', 'Ya es estudiante'] };
    const kpi = (n, l, sub, cls) => `<div class="ad-kpi ${cls || ''}"><b>${n}</b><span>${l}</span>${sub ? `<em>${sub}</em>` : ''}</div>`;
    view().innerHTML = `<div class="ad-head"><h1>📣 Interesados</h1></div>
      <div class="card"><p class="muted" style="margin-top:0">Cada interesado recibe un correo con los beneficios de la escuela a las 8 a. m.: <b>el primer mes los lunes y jueves</b> (8 correos) y <b>después uno cada lunes</b>, sin copia a administración, con el botón <b>"Pedir mi acceso gratuito"</b>. Los estudiantes gratuitos que terminan su acceso sin inscribirse se agregan aquí automáticamente. Los correos se detienen solos cuando la persona se inscribe (plan pago) o se da de baja. Los lunes recibes el resumen semanal con estadísticas.</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px"><input class="inp" id="ld-n" placeholder="Nombre" style="flex:1 1 180px"><input class="inp" id="ld-e" type="email" placeholder="Correo" style="flex:1 1 220px"><button class="btn k" id="ld-add">➕ Agregar</button></div></div>
      <div class="ad-kpis">${kpi(S.active, '🟢 Recibiendo correos')}${kpi(S.newWeek, '🆕 Nuevos', 'últimos 7 días')}${kpi(S.clickersWeek, '🔥 Dieron clic', S.clicksWeek + ' clics esta semana', 'prem')}${kpi(S.students, '🎓 Ya son estudiantes', '', 'free')}${kpi(S.unsub, '🚫 Se dieron de baja', '', 'exp')}${kpi(S.total, 'Total registrados')}</div>
      <div class="card"><h3 style="margin-top:0">Lista (${r.leads.length})</h3>${r.leads.length ? `<div class="ad-mini">${r.leads.map(l => `<div class="ad-mrow" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:200px"><b>${esc(l.name)}</b> <span class="muted">${esc(l.email)}</span><br><small class="muted">${(ST[l.status] || ['', l.status]).join(' ')} · ${l.source === 'popup' ? 'Se registró en la plataforma' : l.source === 'trial' ? 'Terminó su acceso gratuito' : 'Agregado por administración'} · ${esc(String(l.date).slice(0, 10))} · <span class="ad-nw">✉️ ${l.sent} enviados</span> · <span class="ad-nw">👆 ${l.clicks} clic(s)</span> <button class="ad-mlink" data-ml="ld:${l.id}">Ver correos</button></small></div>
        ${l.status === 'activo' ? `<button class="btn w sm" data-ls="${l.id}" data-st="pausado">⏸️ Pausar</button>` : l.status === 'pausado' || l.status === 'baja' ? `<button class="btn w sm" data-ls="${l.id}" data-st="activo">▶️ Activar</button>` : ''}${RA('Interesados', l.id, l.name + ' · ' + l.email)}<div class="ad-mlist" data-mlb="ld:${l.id}" hidden></div></div>`).join('')}</div>` : '<p class="muted">Todavía no hay interesados. Agrega el primero arriba 👆</p>'}</div>`;
    $('#ld-add').onclick = async () => { const name = $('#ld-n').value.trim(), email = $('#ld-e').value.trim(); if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return toast('Escribe un nombre y un correo válido');
      $('#ld-add').disabled = true; const x = await api('aLeadAdd', { name, email }); $('#ld-add').disabled = false;
      if (!x.ok) return toast('No se pudo agregar'); toast(x.student ? '🎓 Ese correo ya es de un estudiante' : x.exists ? 'Ese correo ya estaba en la lista' : '✅ Agregado · le enviamos el correo de bienvenida'); leads(); };
    $$('[data-ls]').forEach(b => b.onclick = async () => { await api('aLeadSet', { id: b.dataset.ls, status: b.dataset.st }); leads(); });
    const leEdit = (id) => { const l = r.leads.find(x => x.id === id); if (!l) return;
      const m = modal(`<h3>✏️ Corregir interesado</h3><label class="ad-lab">Nombre</label><input class="inp" id="le-n" value="${esc(l.name)}"><label class="ad-lab">Correo</label><input class="inp" id="le-e" type="email" value="${esc(l.email)}"><button class="btn k block" id="le-sv" style="margin-top:12px">💾 Guardar</button>`) || document.querySelector('.ad-modal:last-child');
      m.querySelector('#le-sv').onclick = async () => { const name = m.querySelector('#le-n').value.trim(), email = m.querySelector('#le-e').value.trim();
        if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return toast('Escribe un nombre y un correo válido');
        const x = await api('aLeadSet', { id: l.id, name, email }); if (!x.ok) return toast(x.err === 'dup' ? 'Ese correo ya está en la lista' : 'No se pudo guardar');
        m.remove(); toast('✅ Datos corregidos'); leads(); }; };
    wireGA($('.ad-mini', view()), 'Interesados', () => leads(), { edit: leEdit }); wireMails(view());
  }

  window.MRADMAPI = (a, d) => api(a, d); /* v708 · reportes de errores */
  window.MRADMCHAT = (room) => window.MRLIVE && MRLIVE.open({ room, title: 'Chats (solo lectura)', roomsAction: 'aChats', getAction: 'aChatGet', readOnly: true, empty: 'Todavía no hay conversaciones.', call: (a, d) => api(a, d) }); /* v704 */
  function chats() {
    const CB = (bg, dot) => `<svg class="ch-ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="${bg}" d="M12 3.2c-5 0-9 3.5-9 7.9 0 2.3 1.1 4.4 2.9 5.8l-.7 3.4c-.1.5.4.8.8.6l3.6-1.9c.8.2 1.6.3 2.4.3 5 0 9-3.5 9-8.2S17 3.2 12 3.2z"/><circle cx="8" cy="11.3" r="1.35" fill="${dot}"/><circle cx="12" cy="11.3" r="1.35" fill="${dot}"/><circle cx="16" cy="11.3" r="1.35" fill="${dot}"/></svg>`; /* v858: el ícono de chat de la escuela */
    view().innerHTML = `<div class="ad-head"><h1 class="ch-h1">${CB('#0B2A5B', '#fff')} Chats profe ↔ estudiante</h1></div><div class="card"><p class="muted">Aquí puedes leer todas las conversaciones entre profes y estudiantes (solo lectura). En el chat se les informa que administración puede revisar las conversaciones.</p><button class="btn k lg ch-ob" id="ch-open">${CB('#fff', '#0B2A5B')} Abrir conversaciones</button></div>`;
    const go = (room) => window.MRLIVE && MRLIVE.open({ title: 'Chats (solo lectura)', roomsAction: 'aChats', getAction: 'aChatGet', readOnly: true, room: typeof room === 'string' ? room : undefined, empty: 'Todavía no hay conversaciones.', call: (a, d) => api(a, d) });
    $('#ch-open').onclick = go;
    // 🗂️ v617: lista de conversaciones para seleccionar o borrar
    view().insertAdjacentHTML('beforeend', '<div class="card"><h3 style="margin-top:0">Conversaciones</h3><div class="ad-mini" id="chL"><div class="ad-loading">⏳ Cargando…</div></div></div>');
    api('aChats').then(r => { const L = $('#chL'); if (!L) return; const rooms = (r && r.ok && r.rooms) || [];
      L.innerHTML = rooms.length ? rooms.map(x => `<div class="ad-mrow ch-row" data-chr="${esc(x.room)}" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:200px"><b>${esc(x.title)}</b><br><small class="muted">${esc(x.sub)} · ${esc(String((x.last && x.last.text) || '').slice(0, 70))}</small></div>${RA('ChatRoom', x.room, x.title, { noEdit: 1 })}</div>`).join('') : '<p class="muted">Todavía no hay conversaciones.</p>';
      wireGA(L, 'ChatRoom', () => chats());
      $$('[data-chr]', L).forEach((row) => row.onclick = (e) => { if (e.target.closest('button,input,label,a')) return; go(row.dataset.chr); }); /* v858: toca una conversación y se abre el chat en modo lectura */ });
  }
  // 📄 contratos de los profes: editar el texto, publicar nueva versión y ver quién aceptó
  let CTK = 'teacher';
  async function contracts(kind) {
    if (typeof kind === 'string') CTK = kind; const K = CTK; const TT = { teacher: ['🧑‍🏫', 'Contrato de profesores', 'contrato'], premium: ['👑', 'Acuerdo Premium', 'acuerdo'], membership: ['🖥️', 'Acuerdo Plataforma', 'acuerdo'] };
    view().innerHTML = '<div class="ad-loading">⏳ Cargando…</div>';
    const r = await api('aContract', { kind: K }); if (!r.ok) return view().innerHTML = '<p class="ad-err">No se pudo cargar.</p>';
    const fD2 = (d) => d ? fDT(d) : '—';
    view().innerHTML = `<div class="ad-head"><h1>📄 Contratos y acuerdos</h1><div class="ad-cttabs">${Object.keys(TT).map(k => `<button class="btn ${k === K ? 'k' : 'w'} sm" data-ctk="${k}">${TT[k][0]} ${TT[k][1]}</button>`).join('')}</div><p class="muted">Versión vigente: <b>${esc(r.version)}</b>${r.date ? ' · publicada ' + fD2(r.date) : ' · texto inicial'}. ${K === 'teacher' ? 'Cada profe acepta la versión que tú le envías. Cada enero se le vuelve a enviar.' : 'Cada estudiante con este plan lo acepta una vez por versión (y otra vez si cambia de plan).'}</p></div>
      ${K === 'teacher' ? `<div class="card ad-bon"><div class="grow"><h3>🏅 Bonos para profes</h3><p class="muted" style="font-size:13.5px;margin:0">Bono por inscripción (cuando un estudiante de su clase de prueba se inscribe en Premium en 30 días) y prioridad por calificación. Ya están en la política y en la cláusula «Bonos» del contrato. Avísales una vez: les llega a su portal y a su correo.</p></div><button class="btn k" id="ct-bon">📣 Avisar a los profes sobre los bonos</button></div>` : ''}
      ${K !== 'teacher' ? '' : r.pending.length ? `<div class="card ad-ctpend">⏳ <b>Pendientes por aceptar (${r.pending.length}):</b> ${r.pending.map(esc).join(', ')}</div>` : '<div class="card ad-ctpend ok">✅ No hay contratos enviados pendientes por aceptar.</div>'}
      <div class="card"><h3>✏️ Texto del ${TT[K][2]}</h3><p class="muted" style="font-size:13px">Datos automáticos: ${K === 'teacher' ? '<code>{NOMBRE}</code> <code>{CEDULA}</code> <code>{EXPEDICION}</code> <code>{SENORA}</code> (la señora / el señor) <code>{INICIO}</code> <code>{FIN}</code> <code>{TARIFA}</code> <code>{INASISTENCIA}</code> <code>{MULTA}</code> <code>{BONO}</code> <code>{CODIGO}</code>' : '<code>{NOMBRE}</code> <code>{CODIGO}</code> <code>{CORREO}</code> <code>{PLAN}</code> <code>{CLASES}</code>'}. Formato: <code># Título</code>, <code>## Cláusula</code>, <code>- viñeta</code>, <code>**negrita**</code>. Las tarifas salen de Ajustes.</p>
        <textarea class="inp" id="ct-tx" rows="22" style="width:100%;text-align:left;font:13px/1.5 ui-monospace,Consolas,monospace">${esc(r.text)}</textarea>
        <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">${K === 'teacher' ? `<button class="btn k" id="ct-pub">💾 Guardar texto</button><small class="muted">Guardar no le envía nada a nadie. Para que un profe reciba esta versión, elígelo abajo en «Enviar el contrato».</small>` : `<button class="btn k" id="ct-pub">📢 Publicar nueva versión</button><small class="muted">Al publicar, todos los estudiantes con este plan deberán aceptarla de nuevo la próxima vez que entren.</small>`}</div></div>
      ${K === 'teacher' ? `<div class="card ad-ctsel"><h3>📨 Enviar el contrato</h3><p class="muted" style="font-size:13px">Elige a qué profes enviarlo: a uno, a varios o a todos. Les llega un aviso en su portal y un correo con la versión vigente. Puedes reenviarlo también a quien ya lo aceptó (por ejemplo, con una actualización): tendrá que aceptarlo de nuevo.</p><div id="cts-list"><p class="muted">Cargando profes…</p></div>
        <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center"><button class="btn w sm" id="cts-all">Seleccionar todos los pendientes</button><button class="btn w sm" id="cts-every">Seleccionar todos</button><button class="btn k" id="cts-go" disabled>Enviar contrato</button></div></div>` : ''}
      <div class="card"><h3>✅ Aceptaciones</h3>${r.accepts.length ? `<div class="ad-mini">${r.accepts.map(a => `<div class="ad-mrow"><b>${esc(a.name)} · ${K === 'teacher' ? 'C.C. ' : ''}${esc(a.doc)}</b><span>${fD2(a.date)} · versión ${esc(a.version)}${a.year ? ' · año ' + esc(a.year) : ''}</span></div>`).join('')}</div>` : '<p class="muted">Aún nadie ha aceptado.</p>'}</div>`;
    $$('[data-ctk]').forEach(b => b.onclick = () => contracts(b.dataset.ctk));
    { const bb = $('#ct-bon'); if (bb) bb.onclick = async (e, again) => { if (!again && !confirm('¿Enviar a todos los profes activos el aviso de los bonos (portal y correo)?')) return; bb.disabled = true; const x = await api('aBonusNotice', again ? { again: 1 } : {}); bb.disabled = false;
      if (x.ok) toast('✅ Aviso enviado a ' + x.n + ' profes'); else if (x.err === 'sent') { if (confirm('Ya lo enviaste el ' + fDT(x.at) + '. ¿Enviarlo otra vez?')) bb.onclick(null, true); } else toast('No se pudo enviar'); }; } // 🏅 v623
    if (K === 'teacher') { /* v575: enviar el contrato solo a los profes elegidos (p. ej. un profe nuevo) o a todos los pendientes */
      await loadRef(); const box = $('#cts-list'); if (!box) return; const TS = REF.teachers.filter(t => t.active !== 'no');
      box.innerHTML = TS.length ? `<div class="ad-ctl">${TS.map(t => `<label class="ad-ctl-r"><input type="checkbox" data-cts="${esc(t.id)}" data-nm="${esc(t.name)}" data-ok="${t.ctAccCur ? 1 : 0}"><span class="grow"><b>${esc(t.name)}</b><small>${esc(t.pin || t.code || '')}</small></span>${t.ctAccCur ? chip('aceptó la versión vigente', 'ct-ok') : t.ctAccepted ? chip('aceptó una versión anterior', 'ct-ok') : t.ctSentYr ? chip('enviado · pendiente', 'ct-pend') : chip('sin enviar', 'gray')}</label>`).join('')}</div>` : '<p class="muted">No hay profes activos.</p>';
      const sel = () => $$('[data-cts]:checked', box); const upd = () => { const n = sel().length; const g = $('#cts-go'); g.disabled = !n; g.textContent = n ? `Enviar contrato a ${n} ${n > 1 ? 'profes' : 'profe'}` : 'Enviar contrato'; };
      $$('[data-cts]', box).forEach(c => c.onchange = upd);
      $('#cts-every').onclick = () => { const L = $$('[data-cts]', box); const on = L.length && L.every(c => c.checked); L.forEach(c => c.checked = !on); upd(); };
      $('#cts-all').onclick = () => { const pend = $$('[data-cts][data-ok="0"]', box); const allOn = pend.length && pend.every(c => c.checked); pend.forEach(c => c.checked = !allOn); upd(); };
      $('#cts-go').onclick = () => { const L = sel(); if (!L.length) return; ctSendAsk(L.map(c => c.dataset.cts), L.map(c => c.dataset.nm), () => contracts()); };
    }
    $('#ct-pub').onclick = () => { const tx = $('#ct-tx').value; if (tx.trim() === String(r.text).trim()) return toast('No hay cambios para publicar');
      if (K === 'teacher') { const b = $('#ct-pub'); b.disabled = true; api('aContractSave', { text: tx, kind: K }).then(x => { b.disabled = false; if (x.ok) { toast('💾 Texto guardado (versión ' + x.version + '). Ahora elige a qué profes enviarlo.'); contracts(); } else toast(x.err === 'corto' ? 'El texto es muy corto' : 'No se pudo guardar'); }); return; } // v576
      const m = modal(`<div class="center"><div style="font-size:44px">📢</div><h2>¿Publicar nueva versión?</h2><p class="muted">${K === 'teacher' ? 'Todos los profes' : 'Todos los estudiantes con este plan'} deberán leerla y aceptarla otra vez al entrar.</p><div class="row" style="justify-content:center"><button class="btn w" id="cp-n">Cancelar</button><button class="btn k" id="cp-y">Sí, publicar</button></div></div>`);
      $('#cp-n', m).onclick = () => m.remove(); $('#cp-y', m).onclick = async () => { $('#cp-y', m).disabled = true; const x = await api('aContractSave', { text: tx, kind: K }); m.remove(); if (x.ok) { toast('📢 Publicada la versión ' + x.version); contracts(); } else toast(x.err === 'corto' ? 'El texto es muy corto' : 'No se pudo publicar'); }; };
  }
  /* ======================= 🎥 VIDEOS (ofertas de video para profes y testimonios de estudiantes) · v573 ======================= */
  async function offers() {
    view().innerHTML = '<div class="ad-loading">⏳ Cargando videos…</div>';
    const r = await api('aOffers'); if (TAB !== 'offers') return; if (!r.ok) return view().innerHTML = '<p class="ad-err">No se pudieron cargar los videos.</p>';
    const ST = { open: ['Publicada · esperando', 'gold'], taken: ['Tomada · grabando', 'gold'], sent: ['Por revisar', 'p-expired'], ok: ['Aprobado', 'ct-ok'], closed: ['Cerrada', 'gray'] };
    const L = r.offers || []; const fmt = (n) => '$' + Number(n || 0).toLocaleString('es-CO');
    view().innerHTML = `<div class="ad-ofw"><h2 class="ad-h">🎥 Videos para redes</h2><p class="muted" style="margin-top:-6px">Publica una oferta: les aparece a los profes (pago por video aprobado) o a los estudiantes adultos Premium (1 clase gratis). El primero que acepta la graba desde su celular y la plataforma la edita sola, lista para Reels y TikTok.</p>
      <div class="card"><h3 style="margin-top:0">Nueva oferta</h3>
        <label class="ad-l">Para</label><select class="inp" id="of-aud"><option value="profe">Profesores (pago en dinero)</option><option value="est">Estudiantes adultos Premium (1 clase gratis)</option></select>
        <label class="ad-l">Tema</label><input class="inp" id="of-topic" value="Error común: “I have 25 years”">
        <label class="ad-l">Qué debe decir (una idea por línea · sale como guion en pantalla)</label><textarea class="inp" id="of-pts" rows="4">“I have 25 years” está mal
Se dice “I am 25 years old”
Da 2 ejemplos más
Invita a practicar en mrarrieta.com</textarea>
        <div id="of-payw"><label class="ad-l">Pago por video aprobado</label><input class="inp" id="of-pay" inputmode="numeric" value="${r.rate || 21800}"><small class="muted" style="display:block;margin-top:4px">Por defecto, el valor de una hora de clase.</small></div>
        <p class="muted" style="font-size:13px">1 cupo · plazo de 24 horas para enviarlo; si no lo envía, la oferta se abre otra vez. Si nadie la acepta en 24 horas, se cierra sola.</p>
        <button class="btn k" id="of-pub">Publicar oferta</button></div>
      <div class="card"><h3 style="margin-top:0">Ofertas</h3>${L.length ? L.map(o => `<div class="ad-orow"><div class="grow"><b>${esc(o.topic)}</b> ${chip(ST[o.st] ? ST[o.st][0] : o.st, ST[o.st] ? ST[o.st][1] : 'gray')} ${chip(o.aud === 'est' ? 'Estudiantes' : 'Profes', '')}<small>${o.byName ? 'Tomada por <b>' + esc(o.byName) + '</b>' : 'Nadie la ha tomado'} · ${o.aud === 'est' ? '1 clase gratis' : fmt(o.pay)}${o.note && o.st === 'taken' ? ' · Pediste un cambio: ' + esc(o.note) : ''}</small></div>
        <div class="ad-oact">${o.st === 'sent' || o.st === 'ok' ? `<button class="btn k sm" data-ov="${esc(o.id)}">Ver video</button>` : ''}${o.st === 'open' ? `<button class="btn w sm" data-oc="${esc(o.id)}">Cerrar oferta</button>` : ''}</div></div>`).join('') : '<p class="muted">Aún no has publicado ofertas.</p>'}</div></div>`;
    const sync = () => { const e = $('#of-aud').value === 'est'; $('#of-payw').style.display = e ? 'none' : ''; $('#of-topic').value = e ? 'Mi experiencia en mrarrieta.com' : 'Error común: “I have 25 years”'; $('#of-pts').value = e ? 'Di tu nombre y de dónde eres\n¿Por qué elegiste mrarrieta.com?\n¿Qué has mejorado?\n¿Se lo recomendarías a alguien?' : '“I have 25 years” está mal\nSe dice “I am 25 years old”\nDa 2 ejemplos más\nInvita a practicar en mrarrieta.com'; };
    $('#of-aud').onchange = sync;
    $('#of-pub').onclick = async () => { const b = $('#of-pub'); b.disabled = true; const x = await api('aOfferNew', { aud: $('#of-aud').value, topic: $('#of-topic').value, pts: $('#of-pts').value.split('\n').map(t => t.trim()).filter(Boolean), pay: $('#of-pay').value }); b.disabled = false; if (x.ok) { toast('✅ Oferta publicada'); offers(); } else toast('Escribe el tema de la oferta', true); };
    $$('[data-oc]').forEach(b => b.onclick = async () => { const x = await api('aOfferClose', { id: b.dataset.oc }); if (x.ok) { toast('Oferta cerrada'); offers(); } else toast('Ya la tomaron: no se puede cerrar.', true); });
    $$('[data-ov]').forEach(b => b.onclick = () => offerVideo(L.find(o => o.id === b.dataset.ov)));
    gaDom($$('.ad-orow', view()), 'Ofertas', L, o => o.id, o => o.topic, () => offers());
  }
  async function offerVideo(o) {
    const m = modal(`<h3 style="margin-top:0">${esc(o.byName || '')}</h3><p class="muted" style="margin:0 0 10px">${esc(o.topic)}${o.dur ? ' · 0:' + String(o.dur).padStart(2, '0') : ''}</p><div class="ad-ovw"><div class="ad-ovv" id="ov-v"><div class="ad-loading" id="ov-l">⏳ Descargando el video…</div></div>
      <div class="ad-ovb">${o.st === 'sent' ? `<button class="btn ok" id="ov-ok">✓ Aprobar · ${o.aud === 'est' ? '1 clase gratis' : '$' + Number(o.pay || 0).toLocaleString('es-CO')}</button>` : `<span class="muted">Aprobado</span>`}<a class="btn w" id="ov-dl" style="pointer-events:none;opacity:.5">⬇ Descargar video</a>${o.st === 'sent' ? '<button class="btn w" id="ov-no" style="color:#DC2626">✕ Pedir un cambio</button>' : ''}</div></div>`);
    const parts = []; let n = 1;
    for (let i = 0; i < n; i++) { const x = await api('aOfferPart', { id: o.id, i }); if (!x.ok) { $('#ov-l', m) && ($('#ov-l', m).textContent = 'No se pudo descargar el video.'); return; } n = x.n; const bin = atob(x.b64); const u = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k); parts.push(u); if ($('#ov-l', m)) $('#ov-l', m).textContent = `⏳ Descargando el video… ${Math.round((i + 1) / n * 100)}%`; o.mime = x.mime; }
    if (!document.body.contains(m)) return;
    const blob = new Blob(parts, { type: o.mime || 'video/mp4' }), url = URL.createObjectURL(blob);
    $('#ov-v', m).innerHTML = `<video src="${url}" controls playsinline></video>`;
    const dl = $('#ov-dl', m); dl.href = url; dl.download = 'mrarrieta-reel-' + o.id + (/mp4/.test(o.mime || '') ? '.mp4' : '.webm'); dl.style.pointerEvents = ''; dl.style.opacity = '';
    const ok = $('#ov-ok', m); if (ok) ok.onclick = async () => { ok.disabled = true; const x = await api('aOfferDecide', { id: o.id, ok: true }); if (x.ok) { toast(o.aud === 'est' ? '✅ Aprobado: le llegó su clase gratis' : '✅ Aprobado: se sumó a su pago del mes'); m.remove(); offers(); } else { ok.disabled = false; toast('No se pudo aprobar.', true); } };
    const no = $('#ov-no', m); if (no) no.onclick = async () => { const note = prompt('¿Qué debe cambiar? (le llega este mensaje)', 'Graba de nuevo con más luz, por favor.'); if (note == null) return; const x = await api('aOfferDecide', { id: o.id, ok: false, note }); if (x.ok) { toast('Le pediste un cambio'); m.remove(); offers(); } };
  }
  /* v871 · 🎨 Manual de identidad y hoja membreteada: siempre a mano para descargar */
  function brand() {
    const V = '?v=871', F = [
      { img: 'marca/manual-portada.webp', t: 'Manual de identidad corporativa', d: 'Logo, colores, tipografía, personajes, merchandising y ficha técnica para proveedores.', f: 'marca/Manual-identidad-mrarrieta.pdf', b: 'Descargar PDF' },
      { img: 'marca/membrete-portada.webp', t: 'Hoja membreteada · tamaño carta', d: 'Plantilla en Word para constancias, certificados, contratos, cartas y propuestas.', f: 'marca/Hoja-membreteada-mrarrieta.docx', b: 'Descargar Word' }];
    view().innerHTML = `<div class="ad-head" style="justify-content:center;text-align:center"><h2>🎨 Manual y hoja membreteada</h2></div>
      <p class="muted" style="text-align:center;margin:-4px auto 16px;max-width:560px">Los archivos oficiales de la marca. Descárgalos cuando los necesites o envíaselos al bordador o al impresor.</p>
      <div class="ad-brand">${F.map((x) => `<div class="card ad-bc"><img src="${x.img + V}" alt=""><h3>${x.t}</h3><p class="muted">${x.d}</p><a class="btn k" href="${x.f + V}" download>${x.b}</a></div>`).join('')}</div>`;
  }

  const VIEWS = { offers, brand, acc, families, prizes, today, contracts, boards, tes, buys, claims, reviews, home, students, enroll, leads, placement, recruit, teachers, classes, requests, chats, settings };
  key() && MRAC.on ? boot() : login();
})();
