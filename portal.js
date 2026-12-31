/* =====================================================================
   PORTAL — Perfil del estudiante (inicio de toda la plataforma)
   Ingreso con código → (nombre) → prueba de clasificación → módulos
   ===================================================================== */
(function () {
  const M = window.M1, P = window.MRAP, C = window.M1CONFIG;
  window.MRWELCOME = true; /* v714: en el portal, la bienvenida en pasos decide primero (acuerdo, política, objetivo, papá o mamá) */
  const { $, $$, h, esc, sfx } = M;
  const app = $('#app');
  const WA = (t) => `https://wa.me/${C.WHATSAPP}?text=${encodeURIComponent((window.MRNE || String)(t))}`;
  const PAGE = (document.body && document.body.dataset.page) || 'home';
  /* v646: las páginas públicas (Adultos · Niños y jóvenes) son de visitantes: si quedó una sesión de estudiante abierta, se cierra (se guarda el progreso)
     y para volver a su perfil el estudiante debe escribir su código otra vez. Nunca hay "Atrás" hacia un perfil. */
  if (PAGE !== 'home') { try { const pp = P.get(); if (pp && pp.type !== 'staff' && !(window.MRTEACH && MRTEACH.on && MRTEACH.on())) { if (window.MRAC && MRAC.signOut) MRAC.signOut().catch(() => { }); P.clear(); try { sessionStorage.removeItem('mra_me_cache'); } catch (e) { } const kill = () => document.querySelectorAll('.mr-bell,.mr-bp').forEach(x => x.remove()); kill(); setTimeout(kill, 300); setTimeout(kill, 1500); } } catch (e) { } }
  try { const fq = new URLSearchParams(location.search).get('famin') || ''; window.__famCode = /^[A-Z0-9-]{6,30}$/i.test(fq) ? fq.toUpperCase() : ''; } catch (e) { window.__famCode = ''; } /* v899 · «Renovar su plan» del correo al papá: abre el Portal familiar con el código ya escrito, aunque haya una sesión de estudiante abierta en ese celular */
  window.__goIn = /[?&]ingresar=1/.test(location.search) && !(() => { try { return performance.getEntriesByType('navigation')[0].type !== 'navigate'; } catch (e) { return false; } })(); // abrir «Ingresar» solo si llegó por el botón (no al recargar ni al volver) // 🏠 entrada · 'adultos' · 'ninos'
  const U = (id, w = 800, hh = 450) => `https://images.unsplash.com/${id}?w=${w}&h=${hh}&fit=crop&crop=faces,entropy&q=80&auto=format`;

  function topbar() {
    const p = PAGE !== 'home' || window.__famCode ? null : P.get(); /* v899: en el ingreso del papá la barra se ve como en la entrada */
    $('#topbar').innerHTML = `<div class="brand" id="go-home"><span class="logo-pill"><img class="logo" src="mra-brand.png" alt="mrarrieta.com"></span></div><div class="sp"></div><button class="tb-back" type="button" id="tb-back" title="Regresar">← Atrás</button><span class="tb-tag">MI PERFIL</span>
      ${p ? `<span class="pill hide-s tb-plan">${window.MRPLANS ? MRPLANS.badge() : p.type === 'staff' ? '👨‍🏫 Profe' : p.type === 'trial' ? '🟢 Acceso gratis' : '🎓 Estudiante'}</span>${p.first ? `<button class="tb-avbtn" id="me-b" title="Personaliza tu perfil">${P.avHTML('tb-av')}</button>` : ''}<button class="iconbtn" id="snd-b" title="Activar / quitar la voz de bienvenida">${voiceOn() ? '🔊' : '🔇'}</button><button class="iconbtn" id="out" title="Salir" aria-label="Salir"><svg class="pw-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 3v8"/><path d="M6.3 6.8a8 8 0 1 0 11.4 0"/></svg></button>` : ''}`;
    $('#go-home').onclick = () => route('home');
    if ((!P.get() || PAGE !== 'home' || window.__famCode) && $('#tb-back')) $('#tb-back').remove(); // en la pantalla de ingreso y en las páginas públicas no hay a dónde regresar
    if ($('#tb-back')) $('#tb-back').onclick = () => { if (curRoute && curRoute !== 'home') return route('home'); if ((() => { try { return sessionStorage.getItem('mra_from_fam') === '1'; } catch (e) { return false; } })()) { location.href = 'familia.html'; return; } /* 👨‍👩‍👧 el papá entró desde su portal: regresa a su portal */ const r = document.referrer; if (r && r.indexOf(location.origin) === 0 && !/\/(index\.html)?(\?|#|$)/.test(r.replace(location.origin, '').replace(/^\/[^/]*\//, '/')) && history.length > 1) history.back(); else { route('home'); window.scrollTo(0, 0); } };
    if ($('#me-b')) $('#me-b').onclick = () => route('me');
    if ($('#ann-b')) $('#ann-b').onclick = () => { MRANN.show(); topbar(); };
    if (window.MRANN) MRANN.sync();
    if ($('#out')) $('#out').onclick = logout;
    if ($('#snd-b')) $('#snd-b').onclick = () => { const on = !voiceOn(); try { localStorage.setItem(VKEY, on ? '0' : '1'); } catch (e) { } if (!on) M.stop(); $('#snd-b').textContent = on ? '🔊' : '🔇'; M.toast(on ? '🔊 Voz de bienvenida activada' : '🔇 Voz de bienvenida desactivada'); };
  }
  let curRoute = 'home';
  /* v668 · aviso «¿Te gustaría practicar con un profe?» (solo plan Plataforma) · al cerrarlo vuelve el lunes siguiente */
  const upMon = () => { const d = new Date(); const k = (d.getDay() + 6) % 7; d.setDate(d.getDate() - k); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const upKey = () => 'mra_upx_' + (((P.get() || {}).code) || '');
  /* ⏳ v815 · días de gracia: 3 días después del vencimiento practica como siempre; las clases con profe se habilitan al renovar */
  const grMinor = () => { try { const q = P.get() || {}; return q.age != null && q.age < 18; } catch (e) { return false; } };
  function graceBan() {
    const g = P.plan(); if (!g.grace) return '';
    const f = (d) => new Date(d + 'T00:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }); /* v891: siempre con el año */
    const left = g.graceLeft === 1 ? '<b>Hoy es tu último día</b> para renovar sin perder nada.' : `Te quedan <b>${g.graceLeft} días</b> para renovar sin perder nada.`;
    const dots = [1, 2, 3].map(i => `<i${i <= g.graceDay ? ' class="on"' : ''}></i>`).join('');
    const prem = /^premium/.test(g.plan || '');
    return `<div class="gr-ban"><span class="gr-t">DÍAS DE GRACIA</span><h3>Tu plan venció el ${f(g.end)}</h3><div class="gr-dots">${dots}</div><p>${left} Hasta el <b>${f(g.graceEnd)}</b> sigues practicando en la plataforma.</p><a class="btn k gr-bt" href="#" data-plans>${grMinor() ? 'Pedirle a mi acudiente que renueve' : 'Renovar mi plan'}</a>
      <small class="gr-ln">${MRI('check')} Sigues practicando: módulos, lecciones y juegos${prem ? ' · Clases con profe: se habilitan apenas renueves' : ''}</small></div>${prem ? `<div class="card ad-book gr-lk"><span class="ad-bki">${MRI('calendar')}</span><div class="ad-bkt"><b>Clases con profe</b><small>Se habilitan apenas renueves</small></div><button class="btn w" type="button" data-grlock>${MRI('lock')} Bloqueado</button></div>` : ''}`;
  }
  function graceLock() { const g = P.plan(); const mm = M.modal(`<div class="center"><span class="gr-t">DÍAS DE GRACIA</span><h3>Clases con profe en pausa</h3><p>Tu plan venció. Mientras renuevas, sigues practicando en la plataforma; las clases con profe se habilitan apenas renueves${g.graceEnd ? ' (tienes hasta el <b>' + new Date(g.graceEnd + 'T00:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }) + '</b>)' : ''}.</p><a class="btn k block" href="#" data-plans>${grMinor() ? 'Pedirle a mi acudiente que renueve' : 'Renovar mi plan'}</a></div>`, { x: true }); }
  function upReady() { try { const p = P.get() || {}; const k = 'mra_first_in_' + (p.code || ''); let f = +localStorage.getItem(k) || 0; if (!f) { f = Date.now(); localStorage.setItem(k, String(f)); } if (Date.now() - f >= 36e5) return true;
    return (P.MODS || []).some(m => { try { const st = P.modState(m.id) || {}; return Object.values(st.parts || {}).some(x => x && x.done); } catch (e) { return false; } }); } catch (e) { return true; } }
  function upBanner() { try { const p = P.get(); if (!p || p.type === 'staff' || p.tpr || P.plan().eff !== 'membership' || P.plan().grace || P.isExpired()) return ''; let hid = ''; try { hid = localStorage.getItem(upKey()) || ''; } catch (e) { } if (hid === upMon()) return '';
    if (!upReady()) return ''; // v868: el primer día no abruma: aparece al terminar la primera lección o 1 hora después del primer ingreso (lo que pase primero)
    const ag = document.body.classList.contains('ag-kids') ? 'kids' : document.body.classList.contains('ag-teens') ? 'teens' : 'adult';
    return `<div class="up-c up-${ag}" id="up-c" role="button" tabindex="0"><b><span class="up-ic">${MRI('crown')}</span>${ag === 'kids' ? '¿Te gustaría clases con un profe?' : '¿Te gustaría practicar con un profe?'}</b>${fx3()}<span class="up-go">Ver Premium</span><button type="button" class="up-x" id="up-x" aria-label="Cerrar">✕</button></div>`; } catch (e) { return ''; } }
  document.addEventListener('click', (e) => { const c = e.target.closest && e.target.closest('#up-c'); if (!c) return; e.preventDefault();
    if (e.target.closest('#up-x')) { try { localStorage.setItem(upKey(), upMon()); } catch (er) { } c.classList.add('up-out'); setTimeout(() => c.remove(), 220); return; }
    if (window.MRBUY && MRBUY.minorNow && MRBUY.minorNow()) return MRBUY.askParent('premium8');
    if (window.MRPLANS && MRPLANS.modal) MRPLANS.modal(M, 'Clases individuales de 50 minutos con un profe, cuando quieras.'); else if (window.MRBUY) MRBUY.plan('premium8'); });
  /* v668: al abrir un perfil se quita todo lo de la portada (barra inferior, bloqueo de scroll, ventana de ingreso) */
  try { addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); }); } catch (e) { } // v673: al volver con «Atrás» del navegador se recarga (nunca una portada a medias)
  if (PAGE === 'home' && !window.__ldGuard2) window.__ldGuard2 = setInterval(() => { try { if (document.querySelector('#app .db, #app .db-side')) return; if (!document.querySelector('.ld-foot, #ld-wa')) return; if (document.body.classList.contains('home-app')) return; document.querySelectorAll('.lp-dock').forEach(x => x.remove()); homeDock(); } catch (e) { } }, 600); // v674: la portada nunca queda en la versión larga (pie azul y WhatsApp)
  if (PAGE === 'home' && !window.__ldGuard3) window.__ldGuard3 = setInterval(() => { try { if (P.get() || document.body.classList.contains('home-app') || !document.querySelector('#app .ld') || document.querySelector('#app .db, #app .db-side')) return; document.querySelectorAll('.lp-dock').forEach(x => x.remove()); homeDock(); } catch (e) { } }, 800); // v685: sin perfil abierto, la entrada siempre queda como app (nunca la versión larga ni la campanita)
  /* v675: MODO LECTURA · el papá o la mamá ve el perfil de su hijo(a) desde su portal: puede mirar, no puede cambiar nada */
  const OBS = () => { try { return sessionStorage.getItem('mra_obs') === '1' && !!P.get(); } catch (e) { return false; } };
  const obsExit = () => { try { window.__mraWiped = true; sessionStorage.removeItem('mra_obs'); sessionStorage.removeItem('mra_from_fam'); sessionStorage.removeItem('mra_me_cache'); P.clear(); } catch (e) { } location.href = 'familia.html'; };
  const obsTick = () => { if (!OBS()) { document.body.classList.remove('obs-on'); const b0 = document.getElementById('obs-bar'); if (b0) b0.remove(); return; }
    document.body.classList.add('obs-on');
    if (!document.getElementById('obs-bar')) { const tb = document.getElementById('topbar'); if (tb) { tb.insertAdjacentHTML('afterend', `<div class="obs-bar" id="obs-bar"><span class="obs-l"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>Modo lectura</span><button type="button" class="obs-back" id="obs-back">Volver a mi portal</button></div>`); document.getElementById('obs-back').onclick = obsExit; } }
    document.querySelectorAll('.modal.gl-modal, .modal.pol-modal, #np-m, .tour-ov, .tour, #tour, .wb').forEach(x => { const m = x.closest('.modal') || x; m.remove(); }); document.querySelectorAll('.modal').forEach(m => { if (m.querySelector('[data-plans], .by-paybtn, .up-go, .wb')) m.remove(); }); };
  setInterval(obsTick, 500);
  window.addEventListener('click', (e) => { if (!OBS()) return; const t = e.target; if (!t.closest) return;
    if (t.closest('#obs-bar, .db-pgnav, .sd-tab, .pt-bnav, .bnav, button[data-pg], [data-rank], .mr-bell, .mr-bp, .mx, [data-x], .lp-shx, #tb-snd, .tb-snd, .wb-x, #wbx')) return;
    if (t.closest('[data-logout], .pt-out, [title*="Salir"], #tb-back')) { e.preventDefault(); e.stopImmediatePropagation(); obsExit(); return; }
    const a = t.closest('button, a, [role="button"], .pt-mod, .md3-c, .md3-hero, input, select, textarea, label'); if (!a) return;
    if (a.closest('.modal') && /^(Entendido|Cerrar|Ok|✕)$/i.test((a.textContent || '').trim())) return;
    e.preventDefault(); e.stopImmediatePropagation(); let tt = document.getElementById('obs-t'); if (!tt) { tt = document.createElement('div'); tt.id = 'obs-t'; tt.className = 'obs-t'; document.body.appendChild(tt); } tt.textContent = 'Modo lectura: solo el estudiante puede hacer lecciones, reservar o cambiar algo.'; tt.classList.add('on'); clearTimeout(tt._h); tt._h = setTimeout(() => tt.classList.remove('on'), 2600); }, true);
  function landingOff() { document.querySelectorAll('.lp-dock.home').forEach(x => x.remove()); document.body.classList.remove('home-app', 'sheet-open'); document.documentElement.classList.remove('home-lock'); }
  try { new MutationObserver(() => { if (P.get() && !window.__famCode && document.querySelector('.lp-dock.home') && document.querySelector('#app .db, #app .pt-wrap:not(.pt-login-w), #app .db-side')) landingOff(); }).observe(document.body, { childList: true, subtree: false }); } catch (e) { }
  function route(r) { try { if (r !== 'placement') document.documentElement.classList.remove('in-place'); } catch (e) { } try { document.body.classList.toggle('rt-home', !r || r === 'home'); } catch (e) { } /* v609 */ curRoute = r || 'home'; M.stop && M.stop(); window.scrollTo(0, 0); topbar(); const p = PAGE !== 'home' ? null : P.get();
    if (PAGE === 'home' && window.__famCode && !window.__famShown) { window.__famShown = 1; return login(); } /* v899 */
    if (p) { landingOff(); }
    if (!p) return login();
    if (!p.first && !(p.cloud && p.type === 'student')) return nameStep(); // v410: los datos (nombre, fecha de nacimiento, correo) ya se piden al inscribirse; solo se preguntan si de verdad faltan en un acceso sin nube
    if (r === 'placement') return placement();
    if (r === 'me' || r === 'me-photo' || r === 'me-av' || r === 'me-plat') return personalize(r === 'me' ? 'av' : r.slice(3));
    return home();
  }

  /* ---------- bienvenida en voz: "Welcome / Welcome back, Nombre!" ---------- */
  function sayHi(text) {
    try {
      if (!window.speechSynthesis) return; sessionStorage.setItem('mra_said', '1');
      const go = () => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.95; u.pitch = 1.05;
        const vs = speechSynthesis.getVoices().filter(v => /^en(-|_)US/i.test(v.lang)); const pref = vs.find(v => /Google US English|Samantha|Aria|Jenny|Natural/i.test(v.name)) || vs[0]; if (pref) u.voice = pref;
        window.__mraGreet = true; u.onend = u.onerror = () => { window.__mraGreet = false; }; setTimeout(() => { window.__mraGreet = false; }, 6000);
        speechSynthesis.speak(u); } catch (e) { } };
      // si aún no hubo ningún toque en la página, habla con el primer toque
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) { const once = () => { removeEventListener('pointerdown', once, true); go(); }; addEventListener('pointerdown', once, true); return; }
      go(); // de inmediato, dentro del mismo toque de "Entrar" (necesario en iPhone)
    } catch (e) { }
  }
  // 👋 nombre de quien visita: estudiante que ya entró en este equipo, formulario que llenó aquí, o enlace de nuestros correos (?hi=)
  const vName = () => { try { return localStorage.getItem('mra_vname') || ''; } catch (e) { return ''; } };
  const setVName = (full) => { const f = String(full || '').trim().split(/\s+/)[0].replace(/[^A-Za-zÀ-ÿ'-]/g, '').slice(0, 20); if (f) try { localStorage.setItem('mra_vname', f.charAt(0).toUpperCase() + f.slice(1).toLowerCase()); } catch (e) { } };
  (function () { try { const q = new URLSearchParams(location.search), hi = q.get('hi'); if (!hi) return;
    const b = atob(hi.replace(/-/g, '+').replace(/_/g, '/')); setVName(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0))));
    q.delete('hi'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash); } catch (e) { } })();
  (function () { try { const q = new URLSearchParams(location.search), mc = q.get('mc'); if (!mc) return; // ✉️ v877: clic en un correo de la escuela
    q.delete('mc'); history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
    if (/^ml_[a-z0-9]{4,20}$/i.test(mc)) { let n = 0; const go = () => { if (window.MRAC && MRAC.call) MRAC.call('mailClick', { mc }).catch(() => { }); else if (n++ < 40) setTimeout(go, 250); }; go(); } } catch (e) { } })();
  const hiGreet = (nm) => { const hr = new Date().getHours(), w = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening', e = hr < 12 ? '<svg class="hg-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></svg>' : hr < 18 ? '<svg class="hg-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M7 16a5 5 0 0 1 10 0"/><path d="M12 5v3M4.9 8.9l1.4 1.4M19.1 8.9l-1.4 1.4M2.5 16h2M19.5 16h2M3 20h18"/></svg>' : '<svg class="hg-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'; /* íconos de línea de la marca (sol · atardecer · luna) */ return nm ? `<span class="hg">${w},</span> <span class="hg">${esc(nm)}! ${e}</span>` : `<span class="hg">${w}! ${e}</span>`; };
  const hiName = () => { const p = P.get() || {}; const lu = P.lastUser() || {}; return (p.look && p.look.nick) || p.first || lu.first || ''; };
  // saludo en voz natural (voz masculina americana pregrabada): "Good morning / afternoon / evening, Nombre!"
  const VKEY = 'mra_voice_off';
  const voiceOn = () => { try { return localStorage.getItem(VKEY) !== '1'; } catch (e) { return true; } };
  const slugN = (n) => String(n || '').split(/\s+/)[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
  // voz al ingresar el código (voz masculina americana pregrabada): "Welcome back, Nombre!" o "Welcome! Nice to meet you!"
  const greetVoice = () => {
    if (!voiceOn()) return; try { sessionStorage.setItem('mra_said', '1'); } catch (e) { }
    const p = P.get() || {}, lu = P.lastUser() || {}; const nm = (p.look && p.look.nick) || p.first || lu.first || '';
    const sl = slugN(nm); const known = !!p.first; // si aún no tiene nombre verá "Nice to meet you!" → la voz dice lo mismo
    const W = M.ageGroup && M.ageGroup() !== 'adult' ? 'wf_' : 'wb_'; // 👧 Kids y Teens: voz de mujer
    const go = () => M.loadAudio([W + (sl[0] || 'x')]).then(() => { if (!voiceOn()) return; const k = known && window.AUD && window.AUD[W + sl] ? W + sl : W; M.play(k); }); // siempre: "Welcome, Nombre!" (o "Welcome!")
    go();
  };
  /* ---------- ingreso con código ---------- */
  function codeType(code) {
    const hh = M.codeHash(code);
    if ((C.REVIEW_CODES || []).includes(hh)) return { type: 'staff' };
    const st = (C.STUDENT_CODES || []).find(x => x.hash === hh); if (st) return { type: 'student', module: st.module || null, demo: !!st.all };
    const tr = (C.TRIAL_CODES || []).find(x => x.hash === hh); if (tr) return { type: 'trial', module: tr.module || null };
    const old = (C.ACCESS_CODES || []).find(x => x.hash === hh); if (old) return { type: 'student', module: null };
    return null;
  }
  // 📣 visitante nuevo: "¿Vienes por primera vez?" → guarda nombre y correo en Interesados (una sola vez)
  function leadPop() {
    let seen = null; try { seen = localStorage.getItem('mra_lead'); } catch (e) { }
    if (seen || P.lastUser() || (() => { try { return localStorage.getItem('mra_last_role'); } catch (e) { return null; } })() || !(window.MRAC && MRAC.on)) return;
    setTimeout(() => {
      if (document.querySelector('.modal') || P.get()) return;
      const m = M.modal(`<div class="center"><img class="mascot bounce mra" src="mra-x-wave.webp" alt="Mr. Arrieta" draggable="false" style="height:170px;width:auto"></div><h3 class="center">¿Vienes por primera vez? 👋</h3>
        <p class="center" style="font-size:16px">Déjanos tu nombre y tu correo y conoce cómo aprender inglés <b>HABLANDO</b> con mrarrieta.com.</p>
        <input class="inp" id="ld-n" placeholder="Tu nombre" autocomplete="name" style="margin:6px 0 8px"><input class="inp" id="ld-e" type="email" placeholder="Tu correo" autocomplete="email">
        <label style="display:flex;gap:8px;align-items:flex-start;font-size:13px;margin:10px 0;color:#4A5B78"><input type="checkbox" id="ld-c" checked style="margin-top:3px">Acepto recibir correos de mrarrieta.com con información de la escuela. Puedo darme de baja cuando quiera.</label>
        <button class="btn k block lg" id="ld-ok">Quiero conocerlos →</button><button class="btn w block" id="ld-no" style="margin-top:8px">Ahora no</button>`, { x: true });
      const mark = (v) => { try { localStorage.setItem('mra_lead', v); } catch (e) { } };
      const no = () => { mark('no'); m.remove(); };
      $('#ld-no', m).onclick = no; const mx = $('.mx', m); if (mx) mx.addEventListener('click', () => mark('no'));
      $('#ld-ok', m).onclick = async () => {
        const name = $('#ld-n', m).value.trim(), email = $('#ld-e', m).value.trim();
        if (!name) return M.toast('Escribe tu nombre 🙂'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return M.toast('Revisa tu correo 🙂');
        if (!$('#ld-c', m).checked) return M.toast('Marca la casilla para poder enviarte la información');
        const b = $('#ld-ok', m); b.disabled = true; b.textContent = 'Guardando…';
        setVName(name); const r = await MRAC.call('leadAdd', { name, email, consent: true }).catch(() => ({ ok: false }));
        if (!r || !r.ok) { b.disabled = false; b.textContent = 'Quiero conocerlos →'; return M.toast('No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.'); }
        mark('ok'); m.querySelector('.card').innerHTML = `<div class="center">${M.mascot('mascot', 'celebrate')}</div><h3 class="center">¡Gracias, ${esc(name.split(' ')[0])}! 🎉</h3><p class="center" style="font-size:16px">Revisa tu correo: te enviamos la bienvenida. Si quieres empezar ya, pide tu acceso gratuito.</p><a class="btn block lg pt-wa" href="#" data-trial>Pedir mi acceso gratuito</a><button class="btn w block" style="margin-top:8px" id="ld-x">Cerrar</button>`;
        $('#ld-x', m).onclick = () => m.remove();
      };
    }, 1500);
  }
  /* =====================================================================
     🏠 ENTRADA + 🧑 ADULTOS + 👧 NIÑOS Y JÓVENES (v329)
     · La entrada solo tiene el inicio (cohete + ingreso) y dos caminos
     · Cada página tiene su Mr. Arrieta en globo, su cielo y el reto de pronunciación con premio
     ===================================================================== */
  const LPI = { // v575 · Opción B sin fondo: figuras de línea fina que se dibujan solas al abrir la página
    adult: '<svg class="trz" aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="16" cy="11" r="5" fill="currentColor" fill-opacity=".22"/><path d="M6.5 27c.6-5.4 4.6-8.6 9.5-8.6s8.9 3.2 9.5 8.6" fill="currentColor" fill-opacity=".22"/><path d="M13.2 18.9 16 22.6l2.8-3.7"/></svg>',
    kids: '<svg class="trz" aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="11.5" r="4.2" fill="currentColor" fill-opacity=".22"/><path d="M4.5 27c.5-4.6 3.4-7.4 7.5-7.4s7 2.8 7.5 7.4" fill="currentColor" fill-opacity=".22"/><circle cx="22" cy="10" r="3.4"/><path d="M22.2 17.6c3.3.2 5.5 2.7 5.8 6.4"/><path d="M26.4 2.8l.6 1.3 1.4.2-1 1 .2 1.4-1.2-.7-1.2.7.2-1.4-1-1 1.4-.2z" fill="currentColor" stroke="none"/></svg>' };
  const LI = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mri">${d}</svg>`;
  const LP = { mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>', vol: '<path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>', brief: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
    grad: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>', ok: '<path d="m5 12 5 5L20 7"/>', star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8 5.8 21.1 7 14.2 2 9.3l6.9-1z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', medal: '<circle cx="12" cy="15" r="5"/><path d="M8 3h8l-2 7h-4z"/>', pad: '<path d="M6 12h4M8 10v4M15 13h.01M18 11h.01"/><rect width="20" height="12" x="2" y="6" rx="3"/>', user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
    nocard: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20M3 3l18 18"/>', users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>', repeat: '<path d="m17 2 4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3"/>', chart: '<path d="M3 3v18h18"/><path d="m7 14 4-4 4 4 5-6"/>', check: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>', mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-10 5L2 7"/>', cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>' };
  function pathCards() {
    return `<div class="ld-path"><a class="ld-pc2" href="adultos.html"><span class="ic a">${LPI.adult}</span><span class="tx"><b>Adultos</b><small>Desde 18 años</small></span><span class="ar">›</span></a>
      <a class="ld-pc2" href="ninos.html"><span class="ic k">${LPI.kids}</span><span class="tx"><b>Niños y jóvenes</b><small>De 9 a 17 años</small></span><span class="ar">›</span></a></div>`;
  }
  const LP_GOALS = { v: ['plane', 'Viajar', 'Tus lecciones y misiones: aeropuerto, hotel y restaurantes.'], t: ['brief', 'Trabajo', 'Tus lecciones y misiones: entrevistas, reuniones y correos.'], e: ['grad', 'Estudios', 'Tus lecciones y misiones: universidad, becas y exámenes.'] };
  const LP_PH = { home: { t: 'How are you?', es: '¿Cómo estás?', au: 'prhowareyou' }, adultos: { t: 'Nice to meet you', es: 'Mucho gusto en conocerte', au: 'prnicetomeet' }, ninos: { t: 'I love English', es: '¡Me encanta el inglés!', au: 'priloveeng' } };
  const lpSky = (n) => { let h = ''; for (let k = 0; k < n; k++) h += `<span class="lp-star" style="left:${(k * 37) % 100}%;top:${(k * 53) % 62}%;opacity:${(.3 + (k % 5) / 8).toFixed(2)}"></span>`; return h; };
  const lpClouds = () => [[-8, 78, 260, 90], [52, 84, 320, 110], [18, 92, 380, 120], [72, 30, 160, 50]].map(([l, t, w, h], i) => `<span class="lp-cloud${i === 3 ? ' big' : ''}" style="left:${l}%;top:${t}%;width:${w}px;height:${h}px"></span>`).join('');
  function lpChallenge(page) {
    const ph = LP_PH[page];
    return `<div class="lp-demo" id="lp-demo"><div class="lp-demo-in"><button class="lp-mic" id="lp-mic" aria-label="Toca y habla">${LI(LP.mic)}</button>
      <div class="lp-demo-tx"><small id="lp-dl">RETO · TOCA EL MICRÓFONO Y DI</small><b>“${ph.t}${page === 'ninos' ? '!' : ''}”</b><span class="lp-es">${ph.es}</span><div class="lp-wave" id="lp-wave">${[8, 14, 20, 12, 18, 10, 16, 22, 12, 8, 15, 19, 11, 7].map(x => `<i style="height:${x}px"></i>`).join('')}</div></div>
      <button class="lp-ex" id="lp-ex" aria-label="Escuchar el ejemplo" title="Escuchar el ejemplo">${LI(LP.vol)}</button></div>
      <div class="lp-gift">${MRI('mic')} Práctica gratis: pronúncialo y mira tu resultado al instante</div><div class="lp-res" id="lp-res" hidden></div></div>`;
  }
  function lpGoalBar() {
    return `<div class="lp-gbar" id="lp-gbar"><div class="lp-ghd"><b>${LI(LP.star)} Personaliza tus lecciones</b><small>¿Para qué quieres el inglés?</small></div><div class="lp-gtabs">${Object.keys(LP_GOALS).map((k, i) => `<button type="button" data-goal="${k}" class="${i ? '' : 'on'}"><span class="lp-gfill"></span><span class="lp-gl">${LI(LP[LP_GOALS[k][0]])} ${LP_GOALS[k][1]}</span></button>`).join('')}</div>
      <p class="lp-gtx" id="lp-ans">${LI(LP.ok)} <span>${LP_GOALS.v[2]}</span></p></div>`;
  }
  function heroAdult() {
    return `<section class="lp-hero lp-a">${lpSky(40)}${lpClouds()}<span class="lp-badge b1"><i class="r">${LI(LP.user)}</i>Clases individuales</span><span class="lp-badge b2"><i class="g">${LI(LP.mic)}</i>Te corrige al hablar</span>
      <div class="lp-in"><div class="lp-copy"><span class="lp-ey"><i class="lp-eyi a">${LPI.adult}</i>ADULTOS · DESDE 18 AÑOS</span>
      <div class="lp-hrow"><h1>Tu inglés, cada día <em>más alto</em></h1><img class="lp-bal lp-avn" src="mra-x-plane-red.webp" alt="Mr. Arrieta" draggable="false"></div>
      ${lpChallenge('adultos')}
      <div class="lp-cta"><button class="btn r lg" data-trial>${MRI('gift')} Prueba gratis 3 días</button><span class="lp-inc">+ 1 clase gratis con profe · sin tarjeta</span></div><div class="lp-trust lp-pft" hidden><span class="lp-pfx" data-tab="profes" role="button" tabindex="0"><span class="fc"></span><span class="tx"><b>Profes reales</b> · elige el tuyo<span class="ar">›</span></span></span></div></div></div></section>`;
  }
  const LP_AGE = (a) => a < 12 ? ['k', 'Experiencia Kids', 'Camino de aventuras y lecciones con juegos. Reserva sus clases y tú ves todo su progreso.'] : ['t', 'Experiencia Teens', 'Temas de su mundo y clases con su profe. Reserva sus clases y tú ves todo.'];
  function heroKids() { // v632: selector Niños / Jóvenes (cada edad con su color)
    return `<section class="lp-hero lp-k"><span class="lp-sun"></span>${lpClouds()}<span class="lp-badge b1"><i class="r">${LI(LP.medal)}</i><span class="lp-b1t">Aprende jugando</span></span><span class="lp-badge b2"><i class="n">${LI(LP.pad)}</i>Juegos con voces reales</span>
      <div class="lp-in"><div class="lp-copy"><span class="tc-sw" role="tablist" aria-label="Edad"><button type="button" role="tab" data-ag="k" class="on">Niños 9–11</button><button type="button" role="tab" data-ag="t">Jóvenes 12–17</button></span>
      <div class="lp-hrow"><h1><span class="lp-h1k">El inglés que los niños y jóvenes <em>sí quieren</em> practicar</span><span class="lp-h1t">Aprenden inglés <em>HABLANDO</em> <span style="white-space:nowrap">desde el día 1</span></span></h1><img class="lp-bal" src="mra-x-balloon2.webp" alt="Mr. Arrieta" draggable="false"></div>
      <p class="lp-lead">Hablan y juegan en clases solo con su profe. Tú ves todo su progreso.</p>
      ${lpChallenge('ninos')}
      <div class="lp-cta"><button class="btn k lg" data-trial data-kid>${MRI('gift')} <span class="lp-ctxt">Prueba gratis 3 días</span></button><span class="lp-inc">+ 1 clase gratis con profe · sin tarjeta</span></div><div class="lp-trust lp-pft" hidden><span class="lp-pfx" data-tab="profes" role="button" tabindex="0"><span class="fc"></span><span class="tx"><b>Profes reales</b> · elige el suyo<span class="ar">›</span></span></span></div></div></div></section>`;
  }
  // v632: cambia la portada entre Niños (naranja) y Jóvenes (azul y verde)
  /* v786 · PC: aterrizaje sobrio del globo (niños) y del cohete (jóvenes): llega suave, destello y sombra al llegar, luego flota */
  function lpLand(bal) { try {
    const run = () => { const teen = bal.classList.contains('lp-rk'); bal.getAnimations().forEach(a => { if (!(window.CSSAnimation && a instanceof CSSAnimation)) a.cancel(); });
      let sh = bal._sh; if (!sh || !sh.isConnected) { sh = document.createElement('span'); sh.className = 'lp-lsh'; bal.after(sh); bal._sh = sh; }
      const place = () => { const r0 = bal.getBoundingClientRect(), op = bal.offsetParent; if (!op) return; const o0 = op.getBoundingClientRect(), q = mraZi(bal), d = q.old ? 1 : q.Z, r = { left: r0.left / d, top: r0.top / d, width: r0.width / d, height: r0.height / d, bottom: r0.bottom / d }, o = { left: o0.left / d, top: o0.top / d }; const w = r.width * (teen ? .5 : .42); sh.style.width = w + 'px'; sh.style.left = (r.left - o.left + r.width * (teen ? .44 : .5) - w / 2) + 'px'; sh.style.top = (r.bottom - o.top + (teen ? -r.height * .06 : 6)) + 'px'; };
      sh.getAnimations().forEach(a => { if (!(window.CSSAnimation && a instanceof CSSAnimation)) a.cancel(); }); sh.style.opacity = '0'; bal.style.opacity = '0';
      const mob = innerWidth < 900; const K = mob ? (teen ? [{ transform: 'translate(-55vw, 60vh) rotate(-22deg) scale(.55)', opacity: 0, offset: 0 }, { opacity: 1, offset: .1 }, { transform: 'translate(-16vw, 14vh) rotate(-8deg) scale(.85)', offset: .55 }, { transform: 'none', opacity: 1, offset: 1 }] : [{ transform: 'translateY(70vh) rotate(5deg) scale(.8)', opacity: 0, offset: 0 }, { opacity: 1, offset: .12 }, { transform: 'translateY(12vh) rotate(-3deg) scale(.96)', offset: .6 }, { transform: 'none', opacity: 1, offset: 1 }]) : teen ? [{ transform: 'translate(-34vw, calc(-50% + 46vh)) rotate(-22deg) scale(.55)', opacity: 0, offset: 0 }, { opacity: 1, offset: .1 }, { transform: 'translate(-10vw, calc(-50% + 10vh)) rotate(-8deg) scale(.85)', offset: .55 }, { transform: 'translateY(-50%) rotate(0deg) scale(1)', opacity: 1, offset: 1 }]
        : [{ transform: 'translateY(calc(-50% + 62vh)) rotate(5deg) scale(.8)', opacity: 0, offset: 0 }, { opacity: 1, offset: .12 }, { transform: 'translateY(calc(-50% + 12vh)) rotate(-3deg) scale(.96)', offset: .6 }, { transform: 'translateY(-50%) rotate(0deg) scale(1)', opacity: 1, offset: 1 }];
      bal.style.opacity = ''; const D = teen ? 2600 : 2800; const css = bal.getAnimations().filter(a => window.CSSAnimation && a instanceof CSSAnimation); css.forEach(a => { a.pause(); a.currentTime = 0; }); /* v786: el flotado arranca justo donde termina la llegada (sin salto) */ bal.animate(K, { duration: D, easing: 'cubic-bezier(.25,.6,.3,1)' }).onfinish = () => css.forEach(a => { a.currentTime = 0; a.play(); });
      setTimeout(() => { place(); sh.animate([{ opacity: 0, transform: 'scaleX(.3)' }, { opacity: 1, transform: 'scaleX(1)' }], { duration: 500, easing: 'ease-out', fill: 'forwards' });
        try { const r = mraRect(bal), x = r.left + r.width * (teen ? .45 : .5), y = r.top + r.height * (teen ? .62 : .7);
          const g = document.createElement('span'); g.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;pointer-events:none;z-index:60;background:radial-gradient(circle,rgba(255,255,255,.95) 0%,rgba(255,214,102,.65) 40%,rgba(255,214,102,0) 70%)`; document.body.appendChild(g); g.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(10)', opacity: 0 }], { duration: 750, easing: 'ease-out' }).onfinish = () => g.remove();
          for (let i = 0; i < 12; i++) { const q = document.createElement('i'), an = i / 12 * 6.283, d = 50 + Math.random() * 28; q.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:#FFC83D;box-shadow:0 0 8px #FFC83D;pointer-events:none;z-index:61`; document.body.appendChild(q); q.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${(Math.cos(an) * d).toFixed(1)}px,${(Math.sin(an) * d).toFixed(1)}px) scale(.3)`, opacity: 0 }], { duration: 800, easing: 'ease-out' }).onfinish = () => q.remove(); } } catch (e) { } }, Math.round(D * .92));
    };
    if (bal.complete && bal.naturalWidth) setTimeout(run, 60); else bal.addEventListener('load', () => setTimeout(run, 60), { once: true });
  } catch (e) { } }
  /* v786 · PC: destello dorado cuando la avioneta de adultos termina de llegar (no cambia su vuelo) */
  function lpPlaneFlash() { try { const pl = $('.lp-hrow .lp-bal.lp-avn'); if (!pl) return;
    const fx = () => { try { const r = mraRect(pl); if (!r.width) return; const x = r.left + r.width * .5, y = r.top + r.height * .6;
      const g = document.createElement('span'); g.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;pointer-events:none;z-index:60;background:radial-gradient(circle,rgba(255,255,255,.95) 0%,rgba(255,214,102,.65) 40%,rgba(255,214,102,0) 70%)`; document.body.appendChild(g); g.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(10)', opacity: 0 }], { duration: 750, easing: 'ease-out' }).onfinish = () => g.remove();
      for (let i = 0; i < 12; i++) { const q = document.createElement('i'), an = i / 12 * 6.283, d = 50 + Math.random() * 28; q.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:#FFC83D;box-shadow:0 0 8px #FFC83D;pointer-events:none;z-index:61`; document.body.appendChild(q); q.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${(Math.cos(an) * d).toFixed(1)}px,${(Math.sin(an) * d).toFixed(1)}px) scale(.3)`, opacity: 0 }], { duration: 800, easing: 'ease-out' }).onfinish = () => q.remove(); } } catch (e) { } };
    const go = () => { const a = pl.getAnimations().find(x => x.animationName === 'lpPlIn2' || x.animationName === 'lpPlIn'); const t = a ? Math.max(0, 2480 - (a.currentTime || 0)) : 0; if (!a || a.playState === 'finished') return; setTimeout(fx, t); };
    if (pl.complete && pl.naturalWidth) setTimeout(go, 30); else pl.addEventListener('load', () => setTimeout(go, 30), { once: true });
  } catch (e) { } }
  /* v793 · el destello cae siempre sobre el personaje, también cuando la portada va reducida para caber en pantallas pequeñas (algunas versiones de Chrome miden distinto con zoom) */
  function mraZi(el) { let Z = 1; try { for (let n = el; n && n.nodeType === 1; n = n.parentElement) Z *= parseFloat(getComputedStyle(n).zoom) || 1; } catch (e) { } if (Math.abs(Z - 1) < .01) return { Z: 1, old: false };
    let old = false; try { const pr = document.createElement('div'); pr.style.cssText = 'position:absolute;left:0;top:0;width:100px;height:1px;visibility:hidden;pointer-events:none'; el.parentElement.appendChild(pr); const w = pr.getBoundingClientRect().width; pr.remove(); old = Math.abs(w - 100 * Z) > 2 && Math.abs(w - 100) < 2; } catch (e) { } return { Z, old }; }
  function mraRect(el) { /* coordenadas para un elemento fijo dentro de <body> (que también puede ir con zoom en pantallas grandes) */ const r = el.getBoundingClientRect(), q = mraZi(el); let zb = 1; try { zb = mraZi(document.body).Z; } catch (e) { } const k = (q.old ? q.Z : 1) / zb; if (Math.abs(k - 1) < .001) return r; return { left: r.left * k, top: r.top * k, width: r.width * k, height: r.height * k, right: r.right * k, bottom: r.bottom * k }; }
  /* v794 · portadas de adultos, niños y jóvenes: «Profes reales» con los profes de Administración (máx. 5; si hay más, rotan como en la entrada) */
  function lpFaces() { try {
    const go = () => { const box = $('.lp-hero .lp-pft'), fc = box && box.querySelector('.fc'); if (!fc) return; const L = (window.MRPROFES || []).filter(p => p && p.img && !/^data:/.test(p.img)); if (!L.length) { box.hidden = true; return; } box.hidden = false;
      const N = Math.min(5, L.length), sig = L.map(p => p.img).join('|'); if (fc._sig === sig) return; fc._sig = sig; clearInterval(fc._iv); fc.innerHTML = L.slice(0, N).map(p => `<img src="${esc(p.img)}" alt="${esc(p.name || '')}" loading="lazy" draggable="false">`).join('');
      if (L.length > N) { let k = N, slot = 0; fc._iv = setInterval(() => { if (document.hidden || !fc.isConnected) return; const im = fc.children[slot]; if (!im) return; im.classList.add('out'); setTimeout(() => { im.src = L[k % L.length].img; im.alt = L[k % L.length].name || ''; k++; im.classList.remove('out'); im.classList.add('in'); setTimeout(() => im.classList.remove('in'), 500); }, 300); slot = (slot + 1) % N; }, 1800); } };
    go(); if (window.MRPROFREADY && MRPROFREADY.then) MRPROFREADY.then(go);
  } catch (e) { } }
  /* v787 · perfiles (PC y celular): destello dorado cuando el personaje termina de llegar */
  function mraFlashAt(x, y) { try { const g = document.createElement('span'); g.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;pointer-events:none;z-index:60;background:radial-gradient(circle,rgba(255,255,255,.95) 0%,rgba(255,214,102,.65) 40%,rgba(255,214,102,0) 70%)`; document.body.appendChild(g); g.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(10)', opacity: 0 }], { duration: 750, easing: 'ease-out' }).onfinish = () => g.remove();
    for (let i = 0; i < 12; i++) { const q = document.createElement('i'), an = i / 12 * 6.283, d = 50 + Math.random() * 28; q.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:#FFC83D;box-shadow:0 0 8px #FFC83D;pointer-events:none;z-index:61`; document.body.appendChild(q); q.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${(Math.cos(an) * d).toFixed(1)}px,${(Math.sin(an) * d).toFixed(1)}px) scale(.3)`, opacity: 0 }], { duration: 800, easing: 'ease-out' }).onfinish = () => q.remove(); } } catch (e) { } }
  /* v807 · el destello sale cada vez que el personaje termina de llegar (también al volver a Inicio) */
  if (!window.__pfFx) { window.__pfFx = 1; document.addEventListener('animationend', e => { try { const el = e.target; if (!/^(pfBalIn[34]|pfRkIn[34]|pfPlIn)$/.test(e.animationName) || !el.matches('.kd-mra,.tn-mra,body.ag-adult .ad-plane img,.zd-chr')) return; const r = mraRect(el); if (!r.width || r.bottom < 0 || r.top > innerHeight) return; mraFlashAt(r.left + r.width * .5, r.top + r.height * (/^pfBalIn/.test(e.animationName) ? .7 : .6)); } catch (x) { } }, true); }
  function kidsAgeSwitch() {
    const sw = $('.tc-sw'); if (!sw || sw.dataset.on) return; sw.dataset.on = '1';
    const K = { t: 'I love English', es: '¡Me encanta el inglés!', au: 'priloveeng' }, Tn = { t: 'See you tomorrow', es: '¡Nos vemos mañana!', au: 'prseeyou' };
    const set = (a, first) => { const teen = a === 't'; document.body.classList.toggle('lp-teen', teen); sw.querySelectorAll('button').forEach(b => { const on = b.dataset.ag === a; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      Object.assign(LP_PH.ninos, teen ? Tn : K); const d = $('#lp-demo'); if (d) { const bq = d.querySelector('.lp-demo-tx b'), es2 = d.querySelector('.lp-es'), rs = $('#lp-res'); if (bq) bq.textContent = '“' + LP_PH.ninos.t + '!”'; if (es2) es2.textContent = LP_PH.ninos.es; if (rs && !first) { rs.hidden = true; rs.innerHTML = ''; d.classList.remove('has-res'); } }
      const b1 = $('.lp-b1t'); if (b1) b1.textContent = teen ? 'Habla desde el día 1' : 'Aprende jugando'; const bal = $('.lp-hero.lp-k .lp-bal'); if (bal) { const src = teen ? 'mra-x-rocket.webp' : 'mra-x-balloon2.webp'; if (!bal.src.endsWith(src)) bal.src = src; bal.classList.toggle('lp-rk', teen); lpLand(bal); /* v787: celular igual que PC */ } /* v779: jóvenes con su cohete (el del perfil), niños con el globo */ const ct = $('.lp-hero .lp-ctxt'); if (ct) ct.textContent = 'Prueba gratis 3 días';
      try { localStorage.setItem('mra_lp_ag', a); } catch (e) { } };
    sw.addEventListener('click', e => { const b = e.target.closest('[data-ag]'); if (b) set(b.dataset.ag); });
    let a0 = 'k'; try { a0 = localStorage.getItem('mra_lp_ag') === 't' ? 't' : 'k'; } catch (e) { } set(a0, true);
  }
  /* v799 · íconos para «Cómo funciona» */
  Object.assign(LP, { book: '<path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>', user1: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', vid: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3"/>', cert: '<circle cx="12" cy="9" r="6"/><path d="m9 14-2 8 5-3 5 3-2-8"/>', rep: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>' });
  function adultComo() { // v799 · Adultos · «Cómo funciona»
    const it = (ic, t) => `<li><i>${LI(LP[ic])}</i><span>${t}</span></li>`;
    const ct = (ic, t, d) => `<div><i>${LI(LP[ic])}</i><span><b>${t}</b><small>${d}</small></span></div>`;
    return `<section class="lp-papas pzs lp-como lp-como-a"><div class="pz"><div class="pz-h"><h2>Así aprendes inglés</h2><p>Escuela 100% virtual · niveles A1 a B2</p></div>
      <div class="pz-g"><article class="pz-c k"><div class="im" style="background-image:url('https://images.unsplash.com/photo-1758611971587-ddc6656822d9?w=1200&q=80&auto=format&fit=crop');background-position:50% 22%"></div><span class="ag">En la plataforma</span><div class="tx"><b class="n">Aprende a tu ritmo</b><ul>${it('book', 'Lecciones cortas, 15 minutos al día')}${it('mic', 'La plataforma te corrige al hablar')}${it('pad', 'Juegos, canciones y retos')}</ul></div></article>
        <article class="pz-c t"><div class="im" data-nofull style="background-image:url('https://images.unsplash.com/photo-1752650733337-cb0189176fb9?w=1800&q=80&auto=format')"></div><span class="ag">Con tu profe</span><div class="tx"><b class="n">Clases individuales</b><ul>${it('user1', 'Solo tú y tu profe, en vivo')}${it('cal', 'Tú eliges profe, día y hora')}${it('vid', '50 minutos por videollamada')}</ul></div></article></div>
      <div class="pz-k"><div class="hd"><b>Tus beneficios</b><small>Incluidos en todos los planes</small></div><div class="it">${ct('mic', 'Hablas desde el día 1', 'Método RealTalk®')}${ct('cal', 'Horarios flexibles', 'Lunes a sábado')}${ct('cert', 'Certificado', 'Al terminar cada módulo')}${ct('rep', 'Mes a mes', 'Sin permanencia')}</div></div></div></section>`;
  }
  function kidsSections() { // v799 · Niños y jóvenes · «Cómo funciona» (pensado para el papá)
    const it = (ic, t) => `<li><i>${LI(LP[ic])}</i><span>${t}</span></li>`;
    const ct = (ic, t, d) => `<div><i>${LI(LP[ic])}</i><span><b>${t}</b><small>${d}</small></span></div>`;
    return `<section class="lp-papas pzs lp-como"><div class="pz"><div class="pz-h"><h2>Así aprenden inglés con nosotros</h2><p>Escuela 100% virtual · 9 a 17 años · niveles A1 a B2</p></div>
      <div class="pz-g"><article class="pz-c k"><div class="im" style="background-image:url('https://images.unsplash.com/photo-1758612898788-38a249839c1d?w=900&q=80&auto=format')"></div><span class="ag">En la plataforma</span><div class="tx"><b class="n">Aprende jugando</b><ul>${it('book', 'Lecciones cortas, 15 minutos al día')}${it('mic', 'La plataforma lo corrige al hablar')}${it('pad', 'Juegos, canciones y medallas')}</ul></div></article>
        <article class="pz-c t"><div class="im" style="background-image:url('https://images.unsplash.com/photo-1758273239194-034091896501?w=900&q=80&auto=format')"></div><span class="ag">Con su profe</span><div class="tx"><b class="n">Clases individuales</b><ul>${it('user1', 'Solo su profe y él/ella, en vivo')}${it('cal', 'Reserva sus clases solo(a)')}${it('vid', '50 minutos por videollamada')}</ul></div></article></div>
      <div class="pz-k" id="lp-control"><div class="hd"><b>Tú tienes el control</b><small>Portal familiar incluido en todos los planes</small></div><div class="it">${ct('chart', 'Progreso en vivo', 'Temas, práctica y notas')}${ct('mail', 'Alerta de 7 días', 'Si no reserva o no practica')}${ct('cal', 'Reservas', 'Él/ella solo(a) o tú por él')}${ct('shield', 'Seguro', 'Sin grabación')}</div></div></div></section>`;
  }
  // v632: la sección de papás ocupa justo la pantalla (sin bajar ni subir)
  window.__ctaFit = () => { const pn = document.querySelector('.lp-panel.on'); if (!pn) return; const c = pn.querySelector('.lp-cta9'); if (!c) return; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in'); /* v691: todo a la vista: si no cabe, la sección se achica un poco (nunca menos del 85 %) */
    const sec = [...pn.children].find(x => x !== c); if (!sec || sec.querySelector('.pz') || sec.id === 'ld-profes') return; sec.style.zoom = ''; const d = document.querySelector('.lp-dock'); const lim = (d && d.getClientRects().length ? d.getBoundingClientRect().top : innerHeight) - 8; const over = c.getBoundingClientRect().bottom - lim; if (over > 0) { const h = sec.getBoundingClientRect().height; sec.style.zoom = Math.max(.85, (h - over) / h); } };
  window.__pzFit = () => { const z = document.querySelector('.lp-panel.on .pz'); if (!z) return; const zz = parseFloat(document.documentElement.style.zoom) || 1, d = document.querySelector('.lp-dock'); const lim = (d && d.getClientRects().length ? d.getBoundingClientRect().top : innerHeight) - 10; const cta = z.closest('.lp-panel') && z.closest('.lp-panel').querySelector('.lp-cta9'); const h = (lim - z.getBoundingClientRect().top - (cta ? cta.getBoundingClientRect().height + 12 : 0)) / zz; z.style.height = Math.max(cta ? 360 : 420, Math.min(760, h)) + 'px'; };
  addEventListener('resize', () => { clearTimeout(window.__pzT); window.__pzT = setTimeout(() => window.__pzFit && window.__pzFit(), 120); });





  // 📱 entrada como app: barra inferior (sin pie de página largo)
  function homeDock() {
    try { document.body.classList.remove('ag-kids', 'ag-teens'); if (document.querySelector('#app .db, #app .db-side')) return; } catch (e) { } // v673: solo se omite si de verdad hay un perfil en pantalla // v668: con una sesión abierta no se pone la barra de la portada
    if (document.querySelector('.lp-dock')) return; document.body.classList.add('home-app');
    const LW = () => document.querySelector('.ld-login'); // 📱 celular: el ingreso se abre como ventana (el cliente no baja) · se busca cada vez (la página se vuelve a dibujar al salir de un perfil)
    const prep = (lw) => { if (lw && !lw.querySelector('.lp-shx')) { (lw.querySelector('.pt-login') || lw).insertAdjacentHTML('afterbegin', '<button type="button" class="lp-shx" aria-label="Cerrar">✕</button>'); lw.querySelector('.lp-shx').onclick = () => sheet(false); lw.addEventListener('click', e => { if (e.target === lw) sheet(false); }); } };
    const sheet = (on) => { const lw = LW(); if (innerWidth >= 900 || !lw) return; prep(lw); lw.classList.toggle('sheet-on', on); document.body.classList.toggle('sheet-open', on); if (on) { const inp = lw.querySelector('input'); setTimeout(() => inp && inp.focus(), 250); } };
    prep(LW());
    if (/[?&]out=\d/.test(location.search)) { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { } } // v685: al salir se carga la entrada nueva (nunca una copia vieja guardada)
    if (/[?&]ingresar=1/.test(location.search)) { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { } } // solo se abre por el clic en «Ingresar»; al volver o recargar se ve la página de entrada
    if (window.__goIn) setTimeout(() => { if (innerWidth < 900) sheet(true); else { const inp = document.querySelector('.ld-login input'); if (inp) inp.focus(); } }, 600);
    document.addEventListener('click', e => { if (e.target.closest('[data-goin]') && innerWidth < 900) { e.preventDefault(); e.stopImmediatePropagation(); sheet(true); } }, true);
    const ic = (d) => LI(d), wa = (C.WHATSAPP || '573017810841');
    const d = document.createElement('nav'); d.className = 'lp-dock home'; d.setAttribute('aria-label', 'Menú');
    d.innerHTML = `<a href="adultos.html">${ic('<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>')}<span>Adultos</span></a><a href="ninos.html">${ic('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>')}<span>Niños y jóvenes</span></a>
      <a class="ld-work" href="reclutamiento.html">${ic('<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2 13h20"/>')}<span>Trabaja con nosotros</span></a>
      <a class="lp-dwa" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${encodeURIComponent('¡Hola! Quiero información sobre las clases de inglés de mrarrieta.com')}"><svg viewBox="0 0 32 32" class="mri"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.9 5.2 2.2.9 3 1 4.1.8.7-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5l-.6-.4z"/></svg><span>WhatsApp</span></a>`;
    document.body.appendChild(d);
    /* v726 · PC: menú discreto arriba, junto al logo (Planes · Google · Testimonios · WhatsApp) con íconos finos; en celular no se muestra */
    { const hd = document.querySelector('header.topbar'); if (hd && !hd.querySelector('.ld-tmenu')) { const tm = document.createElement('nav'); tm.className = 'ld-tmenu'; tm.setAttribute('aria-label', 'Información');
      const sv = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
      tm.innerHTML = `<button type="button" data-hplans>${sv('<path d="m2 7 4 10h12l4-10-5 3-5-6-5 6z"/>')}<span>Planes <b>desde <span data-minp>$64.900</span></b></span></button>`
        + `<a href="https://g.page/r/CSz_ib_w-ctREAE" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" class="st" aria-hidden="true"><path fill="currentColor" d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg><span>4,9 en Google</span></a>`
        + `<a href="adultos.html#opin" data-opin9>${sv('<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>')}<span>Opiniones</span></a>`
        + `<a class="wa-l" target="_blank" rel="noopener" href="https://wa.me/${wa}?text=${encodeURIComponent('¡Hola! Quiero información sobre las clases de inglés de mrarrieta.com')}"><svg viewBox="0 0 32 32" class="wl" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.9 5.2 2.2.9 3 1 4.1.8.7-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5l-.6-.4z"/></svg><span>WhatsApp</span></a>`;
      tm.insertAdjacentHTML('beforeend', `<a class="ld-work" href="reclutamiento.html">${sv('<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2M2 13h20"/>')}<span>Trabaja con nosotros</span></a>`); /* v799 */
      hd.appendChild(tm); } }
    /* v727 · PC: un solo globo de Mr. Arrieta. Al aterrizar saluda; a los 2-3 s el mismo globo invita a hablar («Dime “How are you?” y te corrijo»);
       si vuelve a volar, regresa al saludo y al aterrizar vuelve a invitar. Al tocarlo abre el reto de voz. El celular no cambia */
    { const INV = `<i>${MRI('mic')}</i><span>Dime <b>“How are you?”</b><br>y te corrijo</span>`;
      const wire = () => { if (innerWidth < 900) return; const m = document.querySelector('.ld-login .pt-rkt'), bb = document.querySelector('.ld-login .pt-hello .bubble'); if (!m || !bb || m._sw) return; m._sw = 1;
        let tm = 0, greet = bb.innerHTML; /* v784: cohete y globo con lugar fijo (el globo nunca empuja al cohete) */
        let fix = null; const lay = (re) => { try { if (innerWidth < 900) return; const h = m.parentElement, b0 = cur(); if (!h || !b0 || !m.offsetWidth) return; if (fix && !re) { const b = cur(); b.style.setProperty('position', 'absolute', 'important'); b.style.setProperty('left', fix.l + 'px', 'important'); b.style.setProperty('min-width', fix.bw + 'px', 'important'); b.style.setProperty('max-width', fix.bw + 'px', 'important'); b.style.setProperty('white-space', 'normal', 'important'); b.style.setProperty('top', (m.offsetTop + m.offsetHeight / 2 - b.offsetHeight / 2) + 'px', 'important'); return; } const b1 = cur(), sv = [b1.innerHTML, b1.className, b1.getAttribute('style') || '']; ['position','left','min-width','max-width','white-space','top','margin','right'].forEach(k => b1.style.removeProperty(k)); const ws = [greet, INV].map(html => { b1.innerHTML = html; b1.className = 'bubble' + (html === INV ? ' inv' : ''); return b1.offsetWidth; }); b1.innerHTML = sv[0]; b1.className = sv[1]; const gap = 18, cw = h.clientWidth, W = m.offsetWidth, bw = Math.min(Math.max(...ws) + 4, cw - W - gap - 12), x0 = Math.max(0, (cw - (W + gap + bw)) / 2);
          h.style.setProperty('justify-content', 'flex-start', 'important'); h.style.position = 'relative'; m.style.setProperty('margin-left', x0 + 'px', 'important'); m.style.setProperty('margin-right', '0px', 'important');
          const b = cur(); b.style.setProperty('position', 'absolute', 'important'); b.style.setProperty('left', (x0 + W + gap) + 'px', 'important'); b.style.setProperty('right', 'auto', 'important'); b.style.setProperty('margin', '0', 'important'); b.style.setProperty('min-width', bw + 'px', 'important'); b.style.setProperty('max-width', bw + 'px', 'important'); b.style.setProperty('white-space', 'normal', 'important'); b.style.setProperty('box-sizing', 'border-box', 'important'); b.style.setProperty('top', (m.offsetTop + m.offsetHeight / 2 - b.offsetHeight / 2) + 'px', 'important'); fix = { l: x0 + W + gap, bw }; } catch (e) { } };
        lay(true); setTimeout(() => lay(true), 400); addEventListener('resize', () => lay(true)); m._lay = () => lay(false);
        const cur = () => document.querySelector('.ld-login .pt-hello .bubble');
        const swap = (inv) => { const b = cur(); if (!b) return; if (inv === b.classList.contains('inv')) return; if (!inv) { } else greet = b.innerHTML; b.classList.add('sw'); setTimeout(() => { const c = cur(); if (!c) return; c.innerHTML = inv ? INV : greet; c.classList.toggle('inv', inv); if (m._lay) m._lay(); if (inv) { c.setAttribute('data-hdemo', ''); c.setAttribute('role', 'button'); c.tabIndex = 0; } else { c.removeAttribute('data-hdemo'); c.removeAttribute('role'); c.removeAttribute('tabindex'); } c.classList.remove('sw'); }, 260); };
        const toInv = () => { clearTimeout(tm); tm = setTimeout(() => { if (innerWidth >= 900 && !document.querySelector('.modal,.hdm-bg,.hpl-bg')) swap(true); }, 2600); };
        const toGreet = () => { clearTimeout(tm); swap(false); };
        const fly = (on) => { const x = cur(); if (x) x.classList.toggle('fly', on); }; /* v741 · PC: mientras vuela, el globo se esconde; al aterrizar saluda y luego invita (como en el celular) */
           const orig = m.animate.bind(m); m.animate = function (k, o) { toGreet(); const big = k && k.length > 3; if (big) fly(true); const a = orig(k, o); if (big) { const land = () => { const go = () => { toGreet(); fly(false); toInv(); }; if (m.classList.contains('mk-hide')) { clearTimeout(tm); const iv = setInterval(() => { if (!m.classList.contains('mk-hide')) { clearInterval(iv); go(); } }, 100); } else go(); }; a.addEventListener('finish', land); a.addEventListener('cancel', land); } return a; }; /* v751: si la bienvenida corta el vuelo, el globo también vuelve */
        setTimeout(() => { if (!(m.getAnimations && m.getAnimations().some(a => a.playState === 'running'))) toInv(); }, 6500);
        /* v782: el cohete ya no vuela cada 5 s → el globo alterna solo: invitación ↔ saludo */
        setInterval(() => { if (innerWidth < 900 || document.hidden || document.querySelector('.modal,.hdm-bg,.hpl-bg')) return; const c = cur(); if (!c || c.classList.contains('fly') || (m.getAnimations && m.getAnimations().some(a => a.playState === 'running' && !(window.CSSAnimation && a instanceof CSSAnimation)))) return; swap(!c.classList.contains('inv')); }, 5000); };
      wire(); [400, 1200, 3000].forEach(t => setTimeout(wire, t)); }
    // 📱 celular: la entrada no se desplaza, todo queda a la vista
    const lock = () => { const on = document.body.classList.contains('home-app'); const mob = innerWidth < 900; document.documentElement.classList.toggle('home-lock', on);
      const h = document.querySelector('.ld-hero'), tb = document.getElementById('topbar'); if (!h) return;
      if (!on || !mob) { h.style.height = ''; if (on) scrollTo(0, 0); return; } const top = h.getBoundingClientRect().top + scrollY; h.style.height = Math.max(360, (innerHeight - top) / (parseFloat(document.documentElement.style.zoom) || 1) - d.offsetHeight - 22) + 'px'; scrollTo(0, 0); };
    lock(); setTimeout(lock, 300); setTimeout(lock, 1200); addEventListener('resize', lock);
  }
  // 💳 planes compactos y de venta (caben en una pantalla)
  function lpPlans() {
    const P = (window.MRPLANS && MRPLANS.PL) || {}, n = (k, d) => (P[k] && P[k].n) || d, f = (v) => (window.MRPLANS && MRPLANS.fmt ? MRPLANS.fmt(v) : '$' + String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'));
    const kid = PAGE === 'ninos';
    const C = [
      { k: 'free', ic: 'gift', c: 'g', name: 'Acceso gratuito', price: (window.MRPLANS && MRPLANS.US ? 'US$0' : '$0'), per: '· 3 días', hook: kid ? 'Descubre su nivel y prueba la plataforma sin pagar nada.' : 'Descubre tu nivel y prueba la plataforma sin pagar nada.', b: ['Prueba de nivel en 10 minutos', 'Habla y la plataforma lo corrige', kid ? 'Su ruta personalizada' : 'Tu ruta personalizada'], note: 'Incluye 1 clase gratis con profe.', btn: 'Empezar gratis' },
      { k: 'membership', ic: 'monitor', c: 'b', name: 'Plataforma', price: f(n('membership', 64900)), per: ((window.MRPLANS && MRPLANS.CUR) || 'COP') + '/mes', hook: kid ? 'Aprende a su ritmo, cuando quiera, desde el celular.' : 'Aprende a tu ritmo, cuando quieras, desde el celular.', b: ['Habla desde el día 1: te escucha y te corrige', 'Ruta completa del A1 al B2', 'Certificado por cada módulo'], note: 'No incluye clases con profe.', btn: 'Empezar con Plataforma' },
      { k: 'premium', ic: 'crown', c: 'y', name: 'Premium', price: f(n('premium', 159900)), per: ((window.MRPLANS && MRPLANS.CUR) || 'COP') + '/mes', hook: kid ? 'Pierde el miedo a hablar con un profe que lo corrige en vivo.' : 'Pierde el miedo a hablar con un profe que te corrige en vivo.', b: ['4 clases 1 a 1 de 50 min al mes', 'Eliges profe, día y hora', 'Todo lo de Plataforma'], note: 'Clases no acumulables.', tag: 'Más elegido', pc: f(Math.round(n('premium', 159900) / 400) * 100), btn: 'Empezar con Premium 4' },
      { k: 'premium8', ic: 'gem', c: 'v', name: 'Premium', price: f(n('premium8', 275900)), per: ((window.MRPLANS && MRPLANS.CUR) || 'COP') + '/mes', hook: 'Gana fluidez real hablando inglés con tu profe.', b: ['8 clases 1 a 1 de 50 min al mes', 'El mejor precio por clase', 'Todo lo de Plataforma'], note: 'Clases no acumulables.', tag: 'Mejor precio por clase', pc: f(Math.round(n('premium8', 275900) / 800) * 100), btn: 'Empezar con Premium 8' }];
    return `<section class="lp-plans" id="ld-planes"><div class="lp-ph">${lpSeg()}<h2>${kid ? 'Elige su plan' : 'Elige tu plan'}</h2><p>Mes a mes · sin permanencia · tarjeta, PSE, Nequi o Daviplata</p>${window.MRCUR ? MRCUR.chip() : ''}</div>
      <div class="lp-pg n3">${C.filter(p => !/^premium/.test(p.k)).map(p => `<a class="lp-pl c-${p.c}${p.tag ? ' hot' : ''}" ${p.k === 'free' ? `href="#" data-trial${kid ? ' data-kid' : ''}` : `href="inscripcion.html?plan=${p.k}"`}>${p.tag ? `<span class="lp-tag">${p.tag}</span>` : ''}
        <div class="lp-plh"><span class="ic">${MRI(p.ic)}</span><b>${p.name}</b></div><div class="lp-pr"><strong>${p.price}</strong><small>${p.per}</small></div>${p.pc ? `<span class="lp-ppc">Solo ${p.pc} por clase</span>` : '<span class="lp-ppc gh">COP</span>'}
        <p class="lp-hook">${p.hook}</p><ul>${p.b.map(x => `<li>${MRI('check')}<span>${x}</span></li>`).join('')}</ul><small class="lp-pn">${p.note}</small><span class="lp-pb"><span class="lg">${p.btn}</span><span class="sh">${p.k === 'free' ? 'Empezar gratis' : 'Lo quiero'}</span></span></a>`).join('')}${window.MRPLANS && MRPLANS.pbCard ? MRPLANS.pbCard({ mode: 'link', kid }) : ''}</div>
      <p class="lp-swipe">Desliza para ver todos los planes →</p><p class="lp-pnote"><a href="politica.html" data-cond>Ver condiciones</a></p></section>`;
  }

  // 🏷️ etiqueta de sección: el cliente siempre sabe si está en Adultos o en Niños y jóvenes
  const lpSeg = () => PAGE === 'ninos' ? `<span class="lp-seg k">${MRI('users')} Niños y jóvenes · 9 a 17 años</span>` : PAGE === 'adultos' ? `<span class="lp-seg a">${MRI('user')} Adultos · desde 18 años</span>` : '';
  // 👩‍🏫 profes en carrusel horizontal (desliza con el dedo o con las flechas)
  function lpProfes(panel) {
    const c = panel && panel.querySelector('.ld-cyl'); if (!c || c.dataset.lp) return; c.dataset.lp = '1'; clearInterval(cylWire.t);
    c.classList.add('lp-car'); [...c.children].forEach(d => { d.style.transform = ''; d.style.height = ''; d.classList.add('f'); }); c.style.transform = ''; c.style.height = '';
    const w = panel.querySelector('.ld-cylw'); if (w) w.style.height = '';
    const nav = panel.querySelector('.ld-cyln'); if (nav) nav.innerHTML = `<button class="ld-cyb" data-lc="-1" aria-label="Anterior">‹</button><div class="ld-cyd">${[...c.children].map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div><button class="ld-cyb" data-lc="1" aria-label="Siguiente">›</button>`;
    const step = () => { const f = c.children[0]; return f ? f.getBoundingClientRect().width + 16 : 280; };
    const dots = () => { const i = Math.round(c.scrollLeft / step()); panel.querySelectorAll('.ld-cyd i').forEach((x, k) => x.classList.toggle('on', k === i)); };
    c.addEventListener('scroll', () => requestAnimationFrame(dots), { passive: true });
    let hold = 0; const go = (d) => { const max = c.scrollWidth - c.clientWidth - 4; c.scrollTo({ left: d > 0 && c.scrollLeft >= max ? 0 : c.scrollLeft + d * step(), behavior: 'smooth' }); };
    panel.querySelectorAll('[data-lc]').forEach(b => b.onclick = () => { hold = 1; go(+b.dataset.lc); setTimeout(() => hold = 0, 6000); });
    c.addEventListener('touchstart', () => { hold = 1; setTimeout(() => hold = 0, 7000); }, { passive: true });
    c.addEventListener('click', (e) => { const card = e.target.closest('[data-pfc]'); if (!card || e.target.closest('[data-pfr]')) return; e.stopImmediatePropagation(); const b = card.querySelector('[data-pfr]'); if (b && b.onclick) b.onclick(); }, true);
    clearInterval(lpProfes.t); lpProfes.t = setInterval(() => { if (!hold && !document.hidden && panel.classList.contains('on')) go(1); }, 3800);
  }
  // 📱 todo en una sola pantalla: cada sección es una pestaña (sin bajar)
  const LPT = { home: ['Inicio', '<path d="M3 10.5 12 3l9 7.5V21H3z"/>'], planes: ['Planes', '<path d="m2 7 4 10h12l4-10-5 3-5-6-5 6z"/>'], opin: ['Opiniones', '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>'], profes: ['Profes', '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>'], papas: ['Cómo funciona', '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V18h6v-1.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/>'], como: ['Cómo funciona', '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V18h6v-1.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/>'] };
  if (PAGE === 'ninos') LPT.home = ['Niños y jóvenes', '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>']; else if (PAGE === 'adultos') LPT.home = ['Adultos', '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>']; /* v799: el primer botón lleva el nombre de la sección */
  function lpPanels() {
    const wrap = $('.lp-page'); if (!wrap || wrap.dataset.pn) return; wrap.dataset.pn = '1';
    const map = PAGE === 'ninos' ? { home: ['.lp-hero'], papas: ['.lp-papas'], planes: ['.lp-plans'], opin: ['#ld-testimonios'], profes: ['#ld-profes'] } : { home: ['.lp-hero'], como: ['.lp-como-a'], planes: ['.lp-plans'], opin: ['#ld-testimonios'], profes: ['#ld-profes'] }; /* v799 */
    { const op = wrap.querySelector('section#ld-planes'); if (op) op.remove(); } wrap.insertAdjacentHTML('beforeend', lpPlans());
    const box = document.createElement('div'); box.className = 'lp-panels';
    Object.keys(map).forEach(k => { const p = document.createElement('section'); p.className = 'lp-panel' + (k === 'home' ? ' on' : ''); p.dataset.p = k; map[k].forEach(sel => { const el = wrap.querySelector(sel); if (el) p.appendChild(el); }); if (k === 'opin' || k === 'profes' || k === 'papas' || k === 'como') p.insertAdjacentHTML('beforeend', `<div class="lp-cta9${PAGE === 'ninos' ? ' k' : ''}"><button type="button" class="lp-cta9-b" data-trial${PAGE === 'ninos' ? ' data-kid' : ''}>${MRI('gift')} Crea tu acceso gratis · 3 días</button><small>+ 1 clase gratis con profe · sin tarjeta</small></div>`); /* v691: cada sección termina en «Crea tu acceso gratis» */
      if (false) p.querySelector('.lp-plans').insertAdjacentHTML('beforeend', `<p class="lp-legal"><a href="politica.html">Política de reservas</a> · <a href="privacidad.html">Privacidad</a> · <a href="recomienda.html">Recomienda y gana</a> · <a href="reclutamiento.html">Trabaja con nosotros</a></p>`);
      if (p.children.length) box.appendChild(p); });
    [...wrap.children].forEach(c => { if (!c.classList.contains('lp-hid')) c.remove(); });
    wrap.appendChild(box);
    const dock = document.createElement('nav'); dock.className = 'lp-dock'; dock.setAttribute('aria-label', 'Secciones');
    dock.innerHTML = [...box.children].map(p => `<button type="button" data-tab="${p.dataset.p}" class="${p.dataset.p === 'home' ? 'on' : ''}">${LI(LPT[p.dataset.p][1])}<span>${LPT[p.dataset.p][0]}</span></button>`).join('');
    const other = PAGE === 'ninos' ? ['adultos.html', 'Adultos', '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>'] : ['ninos.html', 'Niños y <br>jóvenes', '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'];
    dock.insertAdjacentHTML('beforeend', `<a class="lp-back" href="index.html">${LI('<path d="M19 12H5M12 19l-7-7 7-7"/>')}<span>Atrás</span></a>`); /* v799: Atrás → página de entrada (WhatsApp y el cambio de sección quedan en la entrada) */
    document.body.appendChild(dock); document.body.classList.add('lp-app'); document.documentElement.classList.add('lp-html');
    // v629: los planes siempre caben completos en la pantalla (PC y celular), sin subir ni bajar
    const plFit = () => { const pn = box.querySelector('.lp-panel.on'); if (!pn) return; const pf = pn.querySelector('#ld-profes'); if (pf) { const cy = pf.querySelector('.ld-cyl'); if (cy && !cy.classList.contains('lp-car')) { pf.style.zoom = ''; pf.style.setProperty('--pfh', '0px'); const H = Math.max(0, ...[...cy.children].map(d => d.scrollHeight)); if (H) pf.style.setProperty('--pfh', (H + 10) + 'px'); } const ct9 = pn.querySelector('.lp-cta9'); const av = pn.clientHeight - 6 - (ct9 ? ct9.offsetHeight + 14 : 0), need = pf.offsetHeight + 4; if (need > av) pf.style.zoom = Math.max(.6, av / need).toFixed(3); /* v629: la info de los profes nunca se corta y todo cabe en pantalla */ } const sc = pn.querySelector('#ld-planes'); if (!sc) return; sc.style.zoom = ''; const av = pn.clientHeight - 6, need = sc.offsetHeight + 4; if (need > av) sc.style.zoom = Math.max(.6, av / need).toFixed(3); };
    window.__plFit = plFit; /* v656: los profes se reajustan cuando llegan sus opiniones */
    addEventListener('resize', () => { clearTimeout(plFit.t); plFit.t = setTimeout(plFit, 120); });
    const go = (k) => { if (!box.querySelector(`[data-p="${k}"]`)) return; const prev = go._k; go._k = k; setTimeout(() => window.__ctaFit && __ctaFit(), 60); setTimeout(() => window.__ctaFit && __ctaFit(), 450); $$('.lp-panel', box).forEach(p => p.classList.toggle('on', p.dataset.p === k)); requestAnimationFrame(plFit); setTimeout(plFit, 400); requestAnimationFrame(() => window.__pzFit && window.__pzFit()); $$('.lp-dock [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === k)); /* v799 */ const cur = box.querySelector(`[data-p="${k}"]`); cur.scrollTop = 0;
      if (k === 'profes') { const fx = () => { try { cylWire.fit && cylWire.fit(); } catch (e) { } }; fx(); setTimeout(fx, 60); setTimeout(fx, 400); } if (k === 'opin') { const t = $('#ld-testimonios'); if (t) t.hidden = false; }
      if (k === 'home' && prev && prev !== 'home') { try { const bal = $('.lp-hero.lp-k .lp-bal'); if (bal) lpLand(bal); else lpPlaneFlash(); } catch (e) { } } /* v810: al volver a Inicio el personaje hace otra vez su llegada con destello (globo, cohete y avioneta) */ };
    window.__lpTab = go;
    if (location.hash === '#opin') setTimeout(() => go('opin'), 50); /* v656: «+500 estudiantes» abre los testimonios */ if (location.hash === '#profes') { setTimeout(() => go('profes'), 50); [900, 1800, 3500].forEach(t => setTimeout(() => { try { cylWire.fit && cylWire.fit(); } catch (e) { } }, t)); } // v652: «Profes reales» de la entrada abre los profes
    dock.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; go(b.dataset.tab); }); // v799: el primer botón muestra la portada de la sección; «Atrás» lleva a la entrada
    document.addEventListener('click', e => { const a = e.target.closest('[data-tab],a[href^="#ld-"],a[href="#lp-control"]'); if (!a || dock.contains(a)) return; const h = a.dataset.tab || ({ '#ld-planes': 'planes', '#ld-testimonios': 'opin', '#ld-profes': 'profes', '#lp-control': 'papas' })[a.getAttribute('href')]; if (!h) return; e.preventDefault(); e.stopImmediatePropagation(); go(h); }, true);
    const fit = () => { const tb = document.getElementById('topbar'); const top = box.getBoundingClientRect().top + scrollY; const dh = dock.offsetHeight + 18; box.style.height = Math.max(360, (innerHeight - top) / (parseFloat(document.documentElement.style.zoom) || 1) - dh) + 'px'; };
    const gh = document.getElementById('go-home'); if (gh) gh.onclick = () => { location.href = 'index.html'; };
    const padTop = () => { const tb = document.getElementById('topbar'), ap = document.getElementById('app'); if (tb && ap) ap.style.paddingTop = innerWidth < 900 ? (tb.offsetHeight + 10) + 'px' : ''; };
    padTop(); fit(); addEventListener('resize', () => { padTop(); fit(); }); setTimeout(() => { padTop(); fit(); }, 300);
  }
  // ---------- comportamiento de las páginas de Adultos y de Niños y jóvenes ----------
  const PZK = 'mra_prize_v1';
  try { localStorage.removeItem(PZK); if (/^HABLA-/i.test(localStorage.getItem('mra_ref') || '')) localStorage.removeItem('mra_ref'); } catch (e) { } // v623: ya no hay premios del reto
  function lpWire() {
    { const gb = $('#lp-gbar'); if (gb) { const K = Object.keys(LP_GOALS); let gi = 0, auto = true, tm = null;
      const pick = (k) => { gi = K.indexOf(k); $$('[data-goal]', gb).forEach(x => { x.classList.toggle('on', x.dataset.goal === k); x.classList.remove('run'); }); const a = $('#lp-ans'); a.querySelector('span').textContent = LP_GOALS[k][2]; a.classList.remove('pop'); void a.offsetWidth; a.classList.add('pop');
        if (auto) { const b = gb.querySelector(`[data-goal="${k}"]`); void b.offsetWidth; b.classList.add('run'); clearTimeout(tm); tm = setTimeout(() => { if (auto) pick(K[(gi + 1) % K.length]); }, 3600); } };
      $$('[data-goal]', gb).forEach(b => b.onclick = () => { auto = false; clearTimeout(tm); gb.classList.add('man'); pick(b.dataset.goal); });
      pick(K[0]); } }
    const ar = $('#lp-ar'); if (ar) { const paint = () => { const v = +ar.value, A = LP_AGE(v); $('#lp-av').textContent = v + ' años'; $('#lp-pt').textContent = A[1]; $('#lp-pd').textContent = A[2]; $('#lp-pi').className = 'pi ' + A[0]; const cb = $('.lp-k [data-kid] .lp-ctxt'); if (cb) cb.textContent = 'Prueba gratis 3 días · ' + v + ' años'; try { sessionStorage.setItem('mra_kid_age', v); } catch (e) { } ar.style.setProperty('--p', ((v - 9) / 8 * 100) + '%'); }; ar.oninput = paint; paint(); }
    // 📱 en celular el globo va al lado del título
    if (PAGE === 'ninos') kidsAgeSwitch(); lpFaces();
    if (PAGE === 'adultos') lpPlaneFlash();
    lpChallengeWire();
    lpPanels();
  }
  function lpChallengeWire() {
    const box = $('#lp-demo'); if (!box) return; const ph = LP_PH[PAGE]; const res = $('#lp-res'), mic = $('#lp-mic'); const again = () => { if (res.hidden || !res.innerHTML) { box.classList.remove('has-res'); res._pz = 0; return; } box.classList.add('has-res'); if (!res._pz && res.querySelector('.lp-almost')) { res._pz = 1; setTimeout(() => { const hb = box.closest('.hdm2'); const bt = (hb && hb.querySelector('.hdm-go')) || [...document.querySelectorAll('[data-trial]')].find(x => x.offsetParent && !x.closest('#lp-res') && !x.closest('.lp-dock') && !x.closest('.lp-hdr,header')); if (bt) { bt.classList.remove('mk-pulse'); void bt.offsetWidth; bt.classList.add('mk-pulse'); setTimeout(() => bt.classList.remove('mk-pulse'), 3000); } }, 700); } /* v689: al terminar el reto, el botón de prueba gratis palpita 3 veces */ if (!res.querySelector('.lp-again')) { res.insertAdjacentHTML('beforeend', '<button type="button" class="lp-again">↻ Intentar otra vez</button>'); res.querySelector('.lp-again').onclick = () => { res.hidden = true; res.innerHTML = ''; box.classList.remove('has-res'); }; } }; new MutationObserver(again).observe(res, { childList: true, attributes: true, attributeFilter: ['hidden'] }); /* v629: el resultado flota sin mover nada; si no cabe arriba del menú, sube y tapa la franja de abajo (nunca el micrófono) */ const resPlace = () => { if (res.hidden || !res.innerHTML) return; res.style.top = ''; const op = res.offsetParent; if (!op) return; const z = parseFloat(document.documentElement.style.zoom) || 1, dk = $('.lp-dock'), lim = (dk && dk.getClientRects().length ? dk.getBoundingClientRect().top : innerHeight) - 8, r = res.getBoundingClientRect(), hb = res.closest('.lp-hero'), lm = Math.min(lim, hb ? hb.getBoundingClientRect().bottom - 8 : lim); if (r.bottom > lm) { const nt = Math.max(mic.getBoundingClientRect().bottom + 6, lm - r.height); res.style.top = ((nt - op.getBoundingClientRect().top) / z) + 'px'; } }; new MutationObserver(() => requestAnimationFrame(resPlace)).observe(res, { childList: true, attributes: true, attributeFilter: ['hidden'] }); addEventListener('resize', resPlace);
    M.loadAudio(['promo']);
    $('#lp-ex').onclick = () => M.play(ph.au);
    let busy = false, tries = 0; // v623: el reto es solo práctica (sin premio) y termina invitando a la prueba gratis
    const cta = () => `<div class="lp-cta"><span>${MRI('gift')} <b>¿Te gustó?</b> Pruébalo gratis 3 días, con una clase con profe incluida.</span><button type="button" class="btn r sm" data-trial${PAGE === 'ninos' ? ' data-kid' : ''}>Probar gratis</button></div>`;
    mic.onclick = async () => {
      if (busy) return;
      if (!M.canSR) { res.hidden = false; res.innerHTML = `<p class="lp-rmsg">Para el reto, abre esta página en <b>Google Chrome</b> y permite el micrófono.</p>`; return; }
      busy = true; tries++; box.classList.add('rec'); $('#lp-dl').textContent = 'TE ESTAMOS ESCUCHANDO…'; res.hidden = true;
      let r, melS = null; if (window.MRMEL && MRMEL.can() && ph.au) { let hb = box.querySelector('.lp-mel'); const wv = box.querySelector('#lp-wave'); if (!hb) { hb = document.createElement('div'); hb.className = 'lp-mel'; (wv || box).insertAdjacentElement(wv ? 'afterend' : 'beforeend', hb); } if (wv) wv.style.display = 'none'; hb.style.display = ''; /* v520: la melodía va dentro de la tarjeta (compacta): nada empuja el botón de la prueba gratis */ window.__azDemo = true; /* v642: el reto de la entrada también revisa las palabras con Azure (igual que en la plataforma) */ const ms = await MRMEL.score(ph.au, hb, ph.t); hb.style.display = 'none'; if (wv) wv.style.display = ''; r = ms.score != null ? { alts: [ph.t] } : { alts: [], error: ms.err ? 'not-allowed' : 'no-speech' }; melS = ms.score; window.__lpMel = ms.r || null; } else r = await M.listen(9000, { quick: true, target: ph.t }); /* v517 */ busy = false; box.classList.remove('rec'); $('#lp-dl').textContent = 'RETO · TOCA EL MICRÓFONO Y DI';
      if (!r.alts || !r.alts.length) { res.hidden = false; res.innerHTML = `<p class="lp-rmsg">${r.error === 'not-allowed' || r.error === 'service-not-allowed' ? 'Permite el micrófono para jugar el reto.' : 'No te escuchamos. Toca el micrófono y habla un poco más fuerte.'}</p>`; return; }
      const sc = melS != null ? { score: melS, hit: ph.t.split(' ').map(() => melS >= 80), heard: '' } : M.speechScore(ph.t, r.alts); const W = ph.t.split(' ');
      if (sc.score >= 100) { try { M.confetti && M.confetti(1800); } catch (e) { } sfx('win'); setTimeout(() => { try { M.play('prcongrats'); } catch (e) { } }, 450); res.hidden = false; res.innerHTML = `<div class="lp-almost ok"><b>${LI(LP.ok)} ¡Excelente! ${sc.score}%</b><p>Lo dijiste muy bien. Imagina lo que logras practicando todos los días.</p></div>`; return; }
      res.hidden = false; const mr = melS != null && window.__lpMel; res.innerHTML = (mr ? `<div class="lp-almost cmp"><b>¡Casi! ${sc.score}%</b><span class="lp-st">Ritmo ${MRMEL.stars(mr.r)} · Entonación ${MRMEL.stars(mr.it)}</span><p>${esc(mr.tip || '')} Escucha el ejemplo ${LI(LP.vol)} y vuelve a intentarlo.</p></div>` : `<div class="lp-almost"><b>¡Casi! ${sc.score}%</b><div class="lp-wd">${W.map((w, k) => `<span class="${sc.hit[k] ? 'ok' : 'bad'}">${esc(w)}</span>`).join('')}</div><p>Escucha el ejemplo ${LI(LP.vol)} y vuelve a intentarlo. ${tries >= 3 ? '¡Tú puedes!' : ''}</p></div>`); 
    };
  }
  // 🌟 página de entrada: hero con el ingreso, planes, testimonios, beneficios y cómo funciona
  function landing() {
    const card = $('.pt-login'); if (!card || !window.MRI) return;
    const LOGIN_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="mri"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/></svg>';
    const tb = $('#topbar .tb-tag'); if (tb) tb.outerHTML = PAGE === 'home' ? `<nav class="ld-nav ld-nav-h"><button class="btn k sm ld-in" data-goin>${LOGIN_IC} Ingresar</button></nav>`
      : /[?&]fam=1/.test(location.search) ? `<nav class="ld-nav lp-tnav"><a href="familia.html" class="btn k sm ld-in">← Mi portal familiar</a></nav>` : `<nav class="ld-nav lp-tnav"><a href="index.html?ingresar=1" class="btn k sm ld-in">${LOGIN_IC} Ingresar</a></nav>`;
    if (!window.__ldNav) { window.__ldNav = 1; document.addEventListener('click', (e) => {
      const gi = e.target.closest('[data-goin]'); if (gi) { const lg = document.querySelector('.ld-login .pt-login') || document.querySelector('.ld-login'); if (lg) { const bar = (document.getElementById('topbar') || { offsetHeight: 0 }).offsetHeight; scrollTo({ top: Math.max(0, scrollY + lg.getBoundingClientRect().top - bar - 12), behavior: 'smooth' }); const inp = lg.querySelector('input'); if (inp) setTimeout(() => inp.focus({ preventScroll: true }), 450); } return; } // 🔑 estudiante reconocido: directo a escribir su código // 🧭 el menú muestra la sección completa (sin quedar tapada por la barra de arriba)
      const a = e.target.closest('a[href^="#ld-"]'); if (!a) return; const sec = document.querySelector(a.getAttribute('href')); if (!sec) return; e.preventDefault();
      const bar = (document.getElementById('topbar') || { offsetHeight: 0 }).offsetHeight, vh = innerHeight - bar, r = sec.getBoundingClientRect();
      const y = scrollY + r.top - bar - (r.height < vh ? Math.max(12, (vh - r.height) / 2) : 12);
      scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      setTimeout(() => { const r2 = sec.getBoundingClientRect(), b2 = (document.getElementById('topbar') || { offsetHeight: 0 }).offsetHeight; if (r2.top < b2 + 4 || (r2.height < innerHeight - b2 && r2.bottom > innerHeight)) scrollTo({ top: Math.max(0, scrollY + r2.top - b2 - 12), behavior: 'smooth' }); }, 900); }); } // ✅ corrige si algo cambió de tamaño mientras bajaba
    const XP = () => { const n = (window.MRPLANS && MRPLANS.extra) ? MRPLANS.extra() : 35900; return (window.MRPLANS && MRPLANS.fmt ? MRPLANS.fmt(n) : '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')); };
    const PL = window.MRPLANS || {}; const T = window.MRTESTIMONIOS || []; const pp = (k) => (PL.PL || {})[k] || {};
    const CARDS = [
      { id: 'free', icon: '🎁', name: 'ACCESO GRATUITO', price: (window.MRPLANS && MRPLANS.US ? 'US$0' : '$0'), per: 'COP · sin costo', tag: 'Pruébalo gratis · 3 días', perks: ['Descubre tu nivel en 10 minutos', 'Tu ruta personalizada', 'Habla y la plataforma te corrige'], note: 'Incluye 1 clase gratis con profe.', btn: 'Empezar gratis' },
      { id: 'membership', icon: '🖥️', name: 'PLATAFORMA', price: pp('membership').price || '$64.900', per: ((window.MRPLANS && MRPLANS.CUR) || 'COP') + '/mes', tag: 'Aprende a tu ritmo', perks: (PL.BEN || {}).membership ? PL.BEN.membership.filter(b => !/^No incluye/.test(b)) : [], note: 'No incluye clases individuales.' },
      { id: 'premium', icon: '👑', name: 'PREMIUM', price: pp('premium').price || '$159.900', per: ((window.MRPLANS && MRPLANS.CUR) || 'COP') + '/mes', tag: '+ 4 clases con profe', perks: (PL.BEN || {}).premium || [] },
      { id: 'premium8', icon: '💎', name: 'PREMIUM', price: pp('premium8').price || '$275.900', per: ((window.MRPLANS && MRPLANS.CUR) || 'COP') + '/mes', tag: '+ 8 clases con profe', perks: (PL.BEN || {}).premium8 || [], best: true }];
    const GAN = [['check', 'r', 'Hablas desde el día 1', 'La plataforma te escucha y te corrige'], ['user', 'b', 'Clases 1 a 1 con profes reales', 'Tú eliges profe, día y hora'], ['award', 'g', 'Del A1 al B2 con certificado', 'Una ruta clara para cada nivel'], ['clock', 'y', '100% online, a tu ritmo', 'Desde tu celular, cuando quieras']];
    const wrap = document.createElement('div'); wrap.className = 'ld';
    const PROF_ON = (window.MRPROFES || []).length;
    const SEC_PLANES = `<section class="ld-sec" id="ld-planes"><h2>Elige tu plan</h2><p class="ld-sub">Pagos mes a mes · tarjeta, PSE, Nequi o Daviplata</p>${window.MRCUR ? MRCUR.chip('ld-cur') : ''}<div class="pv-grid n4">${['free', 'membership', 'premium', 'premium8'].map(k => `<a class="pv${PL.hot ? PL.hot(k) : ''}" ${k === 'free' ? 'href="#" data-trial' : `href="inscripcion.html?plan=${k}"`}>${PL.v2 ? PL.v2(k) : ''}</a>`).join('')}</div>${PL.p12 ? PL.p12({ href: 'inscripcion.html?plan=premium12' }) : ''}${PL.trust ? PL.trust() : ''}</section>`, SEC_PROFES = PROF_ON ? `<section class="ld-sec" id="ld-profes">${lpSeg()}<h2>${PAGE === 'ninos' ? 'Conoce a sus profes' : 'Conoce a tus profes'}</h2><p class="ld-sub">${PAGE === 'ninos' ? 'Profesionales bilingües que también enseñan a niños y jóvenes · formación en la enseñan' : 'Profesionales bilingües con formación en la enseñan'}za del inglés</p><div class="ld-cylw"><div class="ld-pf ld-cyl">${pfGrid()}</div></div><div class="ld-cyln"><button class="ld-cyb" data-cy="-1" aria-label="Anterior">‹</button><div class="ld-cyd"></div><button class="ld-cyb" data-cy="1" aria-label="Siguiente">›</button></div></section>` : '';
    wrap.innerHTML = PAGE === 'home' ? `<section class="ld-hero"><div class="ld-copy"><h1>Aprende inglés <em>HABLANDO</em></h1>${pathCards()}<p class="ld-lead">Escuela <b>100% virtual</b>: <b>reservas con tu profe</b> cuando quieras, <b>clases individuales</b> y practicas <b>a tu ritmo</b> con una plataforma que <b>te corrige</b>.</p>
        <div class="ld-cta ld-cta2"><div class="ld-cr"><button class="btn k lg" data-trial>${MRI('gift')} Prueba gratis 3 días</button><button type="button" class="ld-try" data-hdemo><i>${MRI('mic')}</i>Pruébalo: habla y te corrige</button></div><span class="ld-inc">+ 1 clase gratis con profe · sin tarjeta</span></div><a class="ld-faces" id="ld-faces" href="adultos.html#profes" hidden><span class="ld-fc"></span><span class="ld-ft"><b>Profes reales</b> · elige el tuyo<i class="ld-fa">›</i></span></a><p class="ld-count-st ld-trust2"><a class="ld-g" href="https://g.page/r/CSz_ib_w-ctREAE" target="_blank" rel="noopener" aria-label="Ver las opiniones en Google"><span class="ld-st">★★★★★</span>4,9 en Google ›</a><span class="ld-dot">·</span><a class="ld-stu" href="adultos.html#opin" style="color:inherit;text-decoration:none"><b data-stc>+500</b> estudiantes ›</a><span class="ld-dot ld-dp">·</span><button type="button" class="ld-price" data-hplans><span class="ld-pl1">Planes desde </span><span class="ld-pl2">Desde </span><b data-minp>$64.900</b><b>/mes</b></button></p>
        <img class="ld-hero-mra" src="mra-x-rocket2.webp?v=2" alt="Mr. Arrieta"><button type="button" class="ld-bub" data-hdemo hidden><i>${MRI('mic')}</i><span>Dime<br><b>“How are you?”</b><br>y te corrijo</span></button></div><div class="ld-login"></div></section>`
      : PAGE === 'ninos' ? heroKids() + kidsSections() + `<section class="ld-sec ld-tesbox card" id="ld-testimonios"${T.length ? '' : ' hidden'}>${lpSeg()}<h2>Lo que dicen nuestros estudiantes</h2><p class="ld-sub">Testimonios reales en video</p><div class="ld-tes">${tesGrid()}</div></section>` + SEC_PROFES + `<section class="ld-final card lp-final-k"><div><h2>Que lo pruebe gratis</h2><p>3 días · sin tarjeta · sin compromiso.</p></div><button class="btn r lg" data-trial data-kid>${MRI('gift')} Crear su acceso gratis</button></section>`
      : heroAdult() + adultComo() + `
      <section class="ld-sec" id="ld-planes"><h2>Elige tu plan</h2><p class="ld-sub">Pagos mes a mes · tarjeta, PSE, Nequi o Daviplata</p>${window.MRCUR ? MRCUR.chip('ld-cur') : ''}<div class="pv-grid n4">${['free', 'membership', 'premium', 'premium8'].map(k => `<a class="pv${PL.hot ? PL.hot(k) : ''}" ${k === 'free' ? 'href="#" data-trial' : `href="inscripcion.html?plan=${k}"`}>${PL.v2 ? PL.v2(k) : ''}</a>`).join('')}</div>${PL.p12 ? PL.p12({ href: 'inscripcion.html?plan=premium12' }) : ''}${PL.trust ? PL.trust() : ''}</section>
      <section class="ld-sec ld-tesbox card" id="ld-testimonios"${T.length ? '' : ' hidden'}>${lpSeg()}<h2>Lo que dicen nuestros estudiantes</h2><p class="ld-sub">Testimonios reales en video</p><div class="ld-tes">${tesGrid()}</div></section>
      ${(window.MRPROFES || []).length ? `<section class="ld-ref" id="ld-ref"><div class="grow"><span><b class="ld-ref-k">Recomiéndanos:</b> tu amigo recibe <b>1 clase con profe de regalo</b> y tú también ganas una cuando se inscriba.</span></div><a class="btn r" href="recomienda.html">Quiero recomendar →</a></section>
      <section class="ld-sec" id="ld-profes">${lpSeg()}<h2>Conoce a tus profes</h2><p class="ld-sub">Profesionales bilingües con formación en la enseñanza del inglés</p><div class="ld-cylw"><div class="ld-pf ld-cyl">${pfGrid()}</div></div><div class="ld-cyln"><button class="ld-cyb" data-cy="-1" aria-label="Anterior">‹</button><div class="ld-cyd"></div><button class="ld-cyb" data-cy="1" aria-label="Siguiente">›</button></div></section>` : ''}
      <section class="ld-sec" id="ld-ganas"><h2>¿Qué ganas con nosotros?</h2><p class="ld-sub">Todo lo que necesitas para hablar inglés con confianza</p><div class="card ld-glist">${GAN.map(([i, c, t, d]) => `<div class="ld-gi"><span class="ld-ic ${c}">${MRI(i)}</span><div><b>${t}</b><small>${d}</small></div></div>`).join('')}</div><div class="ld-note3">${MRI('calendar')}<p><b>Tú eliges cuándo tomar tus clases.</b> Reservas profe, día y hora desde tu perfil. Sin horarios fijos.</p></div></section>
      
      <section class="card ld-news" id="ld-news"><div><h2>Recibe tips y novedades</h2><p>Déjanos tu nombre y correo y te enviamos consejos para aprender inglés, novedades y promociones.</p></div>
        <form class="ld-newsf" id="ld-newsf"><input class="inp" id="nw-n" placeholder="Tu nombre" autocomplete="name"><input class="inp" id="nw-e" type="email" placeholder="Tu correo" autocomplete="email"><button class="btn k" type="submit">Quiero recibirlos</button>
        <label class="tf-ok"><input type="checkbox" id="nw-c"> Acepto recibir correos de mrarrieta.com. Puedo darme de baja cuando quiera.</label><p class="muted" id="nw-m" style="margin:0;font-size:13.5px"></p></form></section>
      <section class="ld-final card"><div><h2>¿Listo para hablar inglés?</h2><p>Empieza hoy tu prueba gratis de 3 días. Sin tarjeta, sin compromiso.</p></div><button class="btn r lg" data-trial>${MRI('gift')} Empezar gratis</button></section>`;
    if (PAGE !== 'home') wrap.classList.add('lp-page', 'lp-' + PAGE);
    const pw = card.closest('.pt-wrap'); if (pw) pw.classList.add('ld-on');
    card.parentNode.insertBefore(wrap, card); { const ll = wrap.querySelector('.ld-login'); if (ll) ll.appendChild(card); else { const hid = document.createElement('div'); hid.hidden = true; hid.className = 'lp-hid'; wrap.appendChild(hid); hid.appendChild(card); } }
    if (PAGE !== 'home') lpWire();
    { const tb = (location.search.match(/[?&]tab=(\w+)/) || [])[1]; if (tb && PAGE !== 'home') setTimeout(() => window.__lpTab && __lpTab(tb), 400); } // 👨‍👩‍👧 «Agregar otro hijo(a)» desde el panel de papás → planes
    if (/[?&]prueba=hijo/.test(location.search)) setTimeout(() => { // 👨‍👩‍👧 "Agregar otro hijo(a)" desde el panel de papás: formulario con los datos de los padres ya escritos
      trialForm(true); let pf = {}; try { pf = JSON.parse(localStorage.getItem('mra_fam_prefill') || '{}'); } catch (e) { }
      const set = (id, v) => { const i = document.getElementById(id); if (i && v) i.value = v; }; set('tf-g', pf.guardian); set('tf-w', pf.whatsapp); set('tf-e', pf.email); set('tf-e2', pf.email2);
    }, 500);
    else { homeDock(); if (!window.__ldGuard) window.__ldGuard = setInterval(() => { try { if (PAGE === 'home' && document.querySelector('#app .ld') && !document.querySelector('#app .db, #app .db-side') && !document.body.classList.contains('home-app')) { document.querySelectorAll('.lp-dock').forEach(x => x.remove()); homeDock(); } } catch (e) { } }, 700); } // v673: la portada siempre queda como app (nunca la versión larga)
    const free = $('.pt-free'); if (free) free.remove();
    const or = $('.pt-or'); if (or) or.innerHTML = `<a href="#" data-trial class="pt-trialk">🎁 Prueba gratis 3 días</a>`;
    const links = $('.pt-links'); if (links) links.remove();
    const WAN = (C.WHATSAPP || '573017810841');
    wrap.insertAdjacentHTML('afterend', `<footer class="ld-foot"><div class="ld-foot-in"><div><h4>mrarrieta.com</h4><p>Aprende inglés HABLANDO con la metodología RealTalk®. Clases 100% online.</p></div>
      <div><h4>Escuela</h4><a href="${PAGE === 'home' ? 'adultos.html#ld-planes' : '#ld-planes'}">Planes</a><a href="adultos.html">Inglés para adultos</a><a href="ninos.html">Niños y jóvenes</a><a href="recomienda.html">Recomienda y gana</a><a href="politica.html">Política de reservas</a><a href="privacidad.html">Política de privacidad</a></div>
      <div><h4>Equipo</h4><a href="reclutamiento.html">Trabaja con nosotros</a></div>
      <div><h4>Contacto</h4><a target="_blank" rel="noopener" href="https://wa.me/${WAN}">WhatsApp ${esc(WAN.replace(/^57/, '').replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3'))}</a><span>Lun–vie 7 a. m.–9 p. m. · Sáb 7 a. m.–5 p. m.</span><span>Avisos automáticos: WhatsApp 301 044 6226 (solo envía avisos)</span><span>Pagos: tarjeta (Mercado Pago), Nequi y Llave (Breve-B)</span></div></div>
      <p class="ld-copy-r">© ${new Date().getFullYear()} mrarrieta.com · Todos los derechos reservados</p></footer>
      <div class="ld-wawrap" id="ld-wa"><button class="ld-wax" aria-label="Ocultar">✕</button><a class="ld-wa" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp" href="${WA('¡Hola! Quiero información sobre las clases de inglés de mrarrieta.com')}"><svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="#fff" d="M16 3C8.8 3 3 8.6 3 15.6c0 2.5.8 4.9 2.1 6.9L3.6 28l5.7-1.5c2 1.1 4.3 1.7 6.7 1.7 7.2 0 13-5.6 13-12.6S23.2 3 16 3zm6.3 17.6c-.3.8-1.6 1.5-2.2 1.6-.6.1-1.3.1-2.1-.1-.5-.2-1.1-.4-1.9-.7-3.3-1.4-5.5-4.7-5.6-4.9-.2-.2-1.3-1.8-1.3-3.4s.8-2.4 1.1-2.7c.3-.3.6-.4.8-.4h.6c.2 0 .5-.1.7.6.3.7.9 2.3 1 2.5.1.2.1.4 0 .6-.1.2-.2.4-.3.6l-.5.6c-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.8.4.2.6.1.8-.1.2-.2.9-1 1.1-1.4.2-.4.5-.3.8-.2.3.1 2 .9 2.3 1.1.3.2.6.3.7.4.1.3.1 1-.2 1.8z"/></svg></a></div>`);
    waDrag();
    const nf = $('#ld-newsf'); if (nf) nf.onsubmit = async (e) => { e.preventDefault(); const n = $('#nw-n').value.trim(), em = $('#nw-e').value.trim(), msg = (t) => { $('#nw-m').textContent = t; };
      if (n.length < 2) return msg('Escribe tu nombre.'); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) return msg('Revisa tu correo.'); if (!$('#nw-c').checked) return msg('Marca la casilla para continuar.');
      const b = nf.querySelector('button'); b.disabled = true; b.textContent = 'Guardando…';
      setVName(n); const r = await MRAC.call('leadAdd', { name: n, email: em, consent: true }).catch(() => null);
      if (r && r.ok) { nf.innerHTML = `<p class="ld-newsok">${MRI('check')} ¡Listo, ${esc(n.split(' ')[0])}! Revisa tu correo: te enviamos la bienvenida.</p>`; try { localStorage.setItem('mra_lead', 'ok'); } catch (er) { } }
      else { b.disabled = false; b.textContent = 'Quiero recibirlos'; msg('No se pudo guardar. Inténtalo de nuevo.'); } };
    profReviews();
    { // 🧮 calculadora de clases extra + 👥 contador de estudiantes
      const xc = $('#ld-xcalc'); if (xc) { let n = 1; const pr = () => (window.MRPLANS && MRPLANS.extra) ? MRPLANS.extra() : 35900; const f = (v) => (window.MRPLANS && MRPLANS.fmt ? MRPLANS.fmt(v) : '$' + String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')) + ' ' + ((window.MRPLANS && MRPLANS.CUR) || 'COP');
        const draw = () => { $('[data-xn]', xc).textContent = n; $('[data-xl]', xc).textContent = n + (n === 1 ? ' clase extra' : ' clases extra'); $('[data-xt]', xc).textContent = f(pr() * n); };
        $$('[data-x]', xc).forEach(b => b.onclick = () => { n = Math.max(1, Math.min(10, n + +b.dataset.x)); draw(); }); draw(); }
      countUp(); if (PAGE === 'home') homeX();
    }
    if (!window.__trialWired) { window.__trialWired = true; document.addEventListener('click', trialClick); }
  }
  // 💬 botón flotante de WhatsApp: se puede arrastrar a cualquier lado y ocultar con la X
  function waDrag() {
    const w = $('#ld-wa'); if (!w) return; const K = 'mra_wa_pos';
    try { if (sessionStorage.getItem('mra_wa_off')) { w.remove(); return; } const p = JSON.parse(localStorage.getItem(K) || 'null'); if (p) { w.style.left = Math.min(p.x, innerWidth - 70) + 'px'; w.style.top = Math.min(p.y, innerHeight - 70) + 'px'; w.style.right = 'auto'; w.style.bottom = 'auto'; } } catch (e) { }
    w.querySelector('.ld-wax').onclick = (e) => { e.preventDefault(); e.stopPropagation(); w.remove(); try { sessionStorage.setItem('mra_wa_off', '1'); } catch (er) { } };
    let sx, sy, ox, oy, moved = false;
    const down = (e) => { if (e.target.closest('.ld-wax')) return; const t = e.touches ? e.touches[0] : e; const r = w.getBoundingClientRect(); sx = t.clientX; sy = t.clientY; ox = r.left; oy = r.top; moved = false;
      const mv = (ev) => { const q = ev.touches ? ev.touches[0] : ev; const dx = q.clientX - sx, dy = q.clientY - sy; if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return; moved = true; ev.preventDefault();
        w.style.left = Math.max(4, Math.min(innerWidth - 68, ox + dx)) + 'px'; w.style.top = Math.max(60, Math.min(innerHeight - 68, oy + dy)) + 'px'; w.style.right = 'auto'; w.style.bottom = 'auto'; };
      const up = () => { removeEventListener('mousemove', mv); removeEventListener('touchmove', mv); removeEventListener('mouseup', up); removeEventListener('touchend', up); if (moved) { try { localStorage.setItem(K, JSON.stringify({ x: parseInt(w.style.left), y: parseInt(w.style.top) })); } catch (er) { } } };
      addEventListener('mousemove', mv); addEventListener('touchmove', mv, { passive: false }); addEventListener('mouseup', up); addEventListener('touchend', up); };
    w.addEventListener('mousedown', down); w.addEventListener('touchstart', down, { passive: true });
    w.querySelector('.ld-wa').addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } });
  }
  // 🔑 cambiar el código de acceso desde el perfil
  if (!window.__passWired) { window.__passWired = 1; document.addEventListener('click', (e) => { if (!e.target.closest || !e.target.closest('#pt-pass')) return;
    const m = M.modal(`<h3 class="cc-h">🔑 Cambiar mi código de acceso</h3><p class="muted cc-s">Tu código es tu contraseña para entrar. Usa de 4 a 20 letras o números (puedes usar guion).</p>
      <input class="inp" id="cp-old" type="password" placeholder="Tu código actual" autocomplete="off" style="margin-bottom:8px"><input class="inp" id="cp-new" type="password" placeholder="Nuevo código" autocomplete="off" style="margin-bottom:8px"><input class="inp" id="cp-new2" type="password" placeholder="Repite el nuevo código" autocomplete="off">
      <p id="cp-msg" class="center" style="color:#b91c1c;font-weight:700;min-height:20px;margin:8px 0"></p><button class="btn k block lg" id="cp-go">Guardar nuevo código</button>`, { x: true });
    $('#cp-go', m).onclick = async () => { const o = $('#cp-old', m).value.trim().toUpperCase(), n = $('#cp-new', m).value.trim().toUpperCase(), n2 = $('#cp-new2', m).value.trim().toUpperCase(), msg = $('#cp-msg', m);
      if (o !== String(MRAC.code() || '').toUpperCase()) return msg.textContent = 'El código actual no es correcto.';
      if (!/^[A-Z0-9-]{4,20}$/.test(n)) return msg.textContent = 'Usa de 4 a 20 letras o números (sin espacios).';
      if (n !== n2) return msg.textContent = 'Los dos códigos nuevos no coinciden.';
      const b = $('#cp-go', m); b.disabled = true; b.textContent = 'Guardando…';
      const r = await MRAC.call('myCodeChange', { code: o, newCode: n }).catch(() => null);
      if (r && r.ok) { MRAC.setCode(r.code); m.querySelector('.card').innerHTML = `<div class="center"><div class="to-ic">${MRI('check')}</div><h3>¡Listo! Tu código cambió</h3><p>Desde ahora entra con tu nuevo código. Te enviamos una confirmación a tu correo.</p><button class="btn k block lg" onclick="location.reload()">Entendido</button></div>`; return; }
      b.disabled = false; b.textContent = 'Guardar nuevo código'; msg.textContent = !r ? 'No hay conexión. Inténtalo de nuevo.' : r.err === 'taken' ? 'Ese código ya está en uso. Elige otro.' : r.err === 'same' ? 'El nuevo código es igual al actual.' : r.err === 'format' ? 'Usa de 4 a 20 letras o números.' : 'No se pudo cambiar. Inténtalo de nuevo.'; }; }); }

  // v639 · entrada: profes rotando (máx. 5, desde Administración), precio más bajo automático → planes, reto "How are you?"
  function homeX() {
    const hero = $('.ld-hero'); if (!hero || hero._hx) return; hero._hx = 1;
    // 👩‍🏫 profes: los que tienen foto en Administración; si hay más de 5, rotan uno por uno
    const faces = () => { const box = $('#ld-faces'); if (!box) return; const fc = box.querySelector('.ld-fc'); const L = (window.MRPROFES || []).filter(p => p && p.img && !/^data:/.test(p.img)); if (!L.length) { box.hidden = true; return; } box.hidden = false;
      const N = Math.min(5, L.length); const sig = L.map(p => p.img).join('|'); if (fc._sig === sig) return; fc._sig = sig; clearInterval(fc._iv); fc.innerHTML = L.slice(0, N).map(p => `<img src="${esc(p.img)}" alt="${esc(p.name || '')}" loading="lazy">`).join('');
      if (L.length > N) { let k = N, slot = 0; fc._iv = setInterval(() => { if (document.hidden || !fc.isConnected) return; const im = fc.children[slot]; if (!im) return; im.classList.add('out'); setTimeout(() => { im.src = L[k % L.length].img; im.alt = L[k % L.length].name || ''; k++; im.classList.remove('out'); im.classList.add('in'); setTimeout(() => im.classList.remove('in'), 500); }, 300); slot = (slot + 1) % N; }, 1800); } };
    faces(); if (window.MRPROFREADY && MRPROFREADY.then) MRPROFREADY.then(faces);
    // 💲 "Desde $…": el plan pagado más económico configurado en Administración
    const minP = () => { const P = (window.MRPLANS && MRPLANS.PL) || {}; let m = 0; Object.keys(P).forEach(k => { const v = +(P[k] && P[k].n) || 0; if (v > 0 && (!m || v < m)) m = v; }); if (!m) return; const t = (window.MRPLANS && MRPLANS.fmt ? MRPLANS.fmt(m) : '$' + String(Math.round(m)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')); $$('[data-minp]').forEach(e => { e.textContent = t; }); };
    minP(); let tk = 0; const iv = setInterval(() => { minP(); if (++tk > 12) clearInterval(iv); }, 1000);
    // 📋 planes en ventana (se abren al tocar el precio)
    document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-hplans]'); if (!b) return; e.preventDefault(); hPlans(); });
    // 🎙️ reto "How are you?" (botón en PC · globo de Mr. Arrieta en celular)
    document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-hdemo]'); if (!b) return; e.preventDefault(); hDemo(); });
    // 🚀 celular: el cohete se acomoda al espacio libre y el globo aparece cuando aterriza
    const m = $('.ld-hero-mra'), bub = $('.ld-bub');
    const fit = () => { if (!m || !m.isConnected || !hero.isConnected || innerWidth > 899) return; const tr = $('.ld-virt') && $('.ld-virt').offsetParent ? $('.ld-virt') : $('.ld-trust2'); if (!tr) return; const hb = hero.getBoundingClientRect(); const nb = [...document.querySelectorAll('.ld-dock,.mb-nav,nav')].map(x => x.getBoundingClientRect()).filter(r => r.top > innerHeight * .6 && r.height > 20 && r.height < 120)[0];
      const lim = Math.min(hb.bottom, nb ? nb.top : innerHeight) - 18, top = tr.getBoundingClientRect().bottom + 2; const w = Math.max(150, Math.min(262, (lim - top - 22) * 1.04, hb.width * .64)); /* v740: personaje un poco más grande */ m.style.setProperty('width', w + 'px', 'important'); m.style.setProperty('height', 'auto', 'important'); mPos(w); };
    /* v749 · celular: el personaje queda en un solo lugar desde que aterriza (centrado junto con el globo más ancho); solo los globos aparecen y desaparecen */
    const mPos = (w) => { if (!m || !bub || innerWidth > 899) return; const pe = m.parentElement, cs = getComputedStyle(pe), inW = pe.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0); if (!inW) return;
      const sv = [bub.hidden, bub.innerHTML, bub.className, bub.style.visibility, bub.style.maxWidth]; bub.hidden = false; bub.style.visibility = 'hidden'; bub.className = 'ld-bub'; bub.style.maxWidth = Math.max(118, inW * .55) + 'px';
      let bw = 0; try { bub.innerHTML = BINV; bw = bub.offsetWidth; } catch (e) { } /* se centra con el globo «Dime…» (el saludo usa el mismo lugar) */
      bub.hidden = sv[0]; bub.innerHTML = sv[1]; bub.className = sv[2]; bub.style.visibility = sv[3]; bub.style.maxWidth = sv[4];
      const gw = bw + 30 + w * .66, gl = Math.max(0, (inW - gw) / 2), ml = Math.max(0, Math.min(inW - w, gl + bw + 30 - w * .34));
      m.style.setProperty('margin-left', ml + 'px', 'important'); m.style.setProperty('margin-right', '0px', 'important'); m.style.setProperty('align-self', 'flex-start', 'important'); };
    const place = () => { if (!bub || !m || !bub.isConnected || innerWidth > 899) return; const r = m.getBoundingClientRect(), op = bub.offsetParent; if (!op) return; const o = op.getBoundingClientRect(); const face = r.left + r.width * .34; bub.style.left = '0px'; bub.style.maxWidth = Math.max(118, face - o.left - 22) + 'px'; bub.style.top = (r.top - o.top + (r.width / 1.04) * .14) + 'px'; { const bw = bub.offsetWidth; if (bw) bub.style.left = Math.max(0, face - o.left - bw - 30) + 'px'; } /* v749: solo el globo se acomoda; el personaje no se mueve */ };
    const BINV = bub ? bub.innerHTML : ''; let btm = 0; /* v737 · celular: al aterrizar saluda (Good morning/afternoon/evening, sin nombre) y a los 2-3 s el mismo globo invita a hablar */
    const bset = (inv) => { if (!bub) return; bub.classList.toggle('greet', !inv); if (inv) { bub.innerHTML = BINV; bub.setAttribute('data-hdemo', ''); } else { bub.innerHTML = `<span class="bg-t">${hiGreet('')}</span>`; bub.removeAttribute('data-hdemo'); } place(); };
    const show = () => { if (!bub || innerWidth > 899 || document.querySelector('.modal')) return; clearTimeout(btm); bset(false); bub.hidden = false; place(); bub.classList.remove('hide'); void bub.offsetWidth; bub.classList.add('show');
      btm = setTimeout(() => { if (bub.hidden || bub.classList.contains('hide') || document.querySelector('.modal')) return; bub.classList.add('sw'); setTimeout(() => { bset(true); bub.classList.remove('sw'); }, 260); }, 2600); };
    const hide = () => { clearTimeout(btm); if (!bub || bub.hidden) return; bub.classList.remove('show'); bub.classList.add('hide'); };
    /* v782 · celular igual que el PC: el globo alterna solo cada 5 s (invitación ↔ saludo) */
    if (bub && !window.__mbAlt) { window.__mbAlt = setInterval(() => { if (!bub.isConnected || innerWidth > 899 || bub.hidden || document.hidden || bub.classList.contains('hide') || bub.classList.contains('sw') || document.querySelector('.modal,.hdm-bg,.hpl-bg')) return; if (m && m.getAnimations && m.getAnimations().some(a => a.playState === 'running' && !(window.CSSAnimation && a instanceof CSSAnimation))) return; const toInv = bub.classList.contains('greet'); bub.classList.add('sw'); setTimeout(() => { bset(toInv); bub.classList.remove('sw'); }, 260); }, 5000); }
    if (m && bub) { const orig = m.animate.bind(m); m.animate = function (k, o) { hide(); const a = orig(k, o); a.addEventListener('finish', () => setTimeout(() => { if (window.rkShadow) { } show(); }, 150)); return a; }; setTimeout(() => { if (bub.hidden && !(m.getAnimations && m.getAnimations().some(a => a.playState === 'running' && a.effect && a.effect.getKeyframes().length > 3))) show(); }, 6500); }
    const pay = () => { const lc = $('.ld-login .pt-login'); if (lc && !lc.querySelector('.ld-pay')) lc.insertAdjacentHTML('beforeend', '<p class="ld-pay"><svg class="mri" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> Pagos seguros con <b>Mercado Pago</b> · tarjeta, PSE, Nequi</p>'); };
    pay(); setTimeout(pay, 800); setTimeout(pay, 2500);
    // 🖥️ PC: si la pantalla es baja (portátil con zoom), la portada se escala para que TODO quepa sin bajar
    const pcFit = () => { if (!hero.isConnected || innerWidth <= 899) { if (hero.style.zoom) hero.style.zoom = ''; return; } hero.style.zoom = ''; hero.classList.remove('ld-zm'); const top = hero.getBoundingClientRect().top; const els = [...hero.querySelectorAll('.ld-copy>*,.ld-login .pt-login')].filter(e => e.offsetHeight && getComputedStyle(e).position !== 'absolute'); if (!els.length) return; const bot = Math.max(...els.map(e => e.getBoundingClientRect().bottom)); const room = innerHeight - 26; if (bot <= room) return; const z = Math.max(.82, (room - top) / (bot - top)); hero.style.zoom = z.toFixed(3); hero.classList.add('ld-zm'); }; /* v644: último recurso (los espacios ya se compactaron por CSS); la sombra se recoloca bajo el cohete */
    pcFit(); [200, 800, 2000, 4000].forEach(t => setTimeout(pcFit, t)); addEventListener('resize', pcFit); if (window.MRPROFREADY && MRPROFREADY.then) MRPROFREADY.then(() => setTimeout(pcFit, 50));
    fit(); setTimeout(fit, 300); setTimeout(fit, 1200); addEventListener('resize', () => { fit(); if (bub && !bub.hidden) place(); });
  }
  function hPlans() {
    const old = $('.hpl-bg'); if (old) old.remove();
    const bg = document.createElement('div'); bg.className = 'hpl-bg'; bg.innerHTML = `<div class="hpl" role="dialog" aria-label="Nuestros planes"><button type="button" class="hpl-x" aria-label="Cerrar">✕</button><h3>Nuestros planes</h3><p class="hpl-sb"><b>Mismo precio para adultos, niños y jóvenes</b> · mes a mes, sin permanencia</p><div class="lp-panel on">${lpPlans()}</div><p class="hpl-ft"><svg class="mri" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> Pagos seguros con <b>Mercado Pago</b> · tarjeta, PSE, Nequi</p></div>`;
    document.body.appendChild(bg); const close = () => bg.remove(); bg.querySelector('.hpl-x').onclick = close; bg.addEventListener('click', (e) => { if (e.target === bg) close(); });
    try { if (window.MRPLANS && MRPLANS.pbInit) MRPLANS.pbInit(bg); } catch (e) { }
    const g = bg.querySelector('.lp-pg'); if (g) { g.scrollLeft = 0; setTimeout(() => g.dispatchEvent(new Event('scroll')), 60); }
  }
  function hDemo() { // v641: el mismo reto (y el mismo reconocimiento de voz) de las páginas de Adultos y Niños y jóvenes
    const old = $('.hdm-bg'); if (old) old.remove(); if (M.loadAudio) M.loadAudio(['promo']);
    const bg = document.createElement('div'); bg.className = 'hdm-bg'; bg.innerHTML = `<div class="hdm2" role="dialog" aria-label="Reto de pronunciación"><button type="button" class="hdm-x" aria-label="Cerrar">✕</button><div class="lp-hero lp-a hdm-lp">${lpChallenge('home')}<button type="button" class="btn r lg block hdm-go" data-trial>${MRI('gift')} Prueba gratis 3 días</button><p class="hdm-inc">+ 1 clase gratis con profe · sin tarjeta</p></div></div>`;
    document.body.appendChild(bg); const close = () => bg.remove(); bg.querySelector('.hdm-x').onclick = close; bg.addEventListener('click', (e) => { if (e.target === bg) close(); });
    bg.querySelector('.hdm-go').addEventListener('click', () => setTimeout(close, 0));
    lpChallengeWire();
  }

  // v648 · 🎯 elegir / cambiar el nivel (prueba gratis): 3 temas en total aunque cambie
  const LVL = [{ n: 1, lv: 'A1', c: '#0B2A5B', b: 'Nada o casi nada', s: ['Empiezo desde cero', 'Empieza desde cero'] }, { n: 2, lv: 'A2', c: '#2563eb', b: 'Lo básico', s: ['Me presento y entiendo frases simples', 'Se presenta y entiende frases simples'] }, { n: 3, lv: 'B1', c: '#1D4A9A', b: ['Me defiendo', 'Se defiende'], s: ['Hablo, pero me cuesta', 'Habla, pero le cuesta'] }, { n: 4, lv: 'B2', c: '#e63946', b: 'Bastante', s: ['Quiero hablar con fluidez', 'Quiere hablar con fluidez'] }];
  function lvlPick(o) { // o: { mode: 'start'|'change', kid, cur, onPick(n|'test') }
    o = o || {}; const K = o.kid ? 1 : 0, ch = o.mode === 'change', tx = (v) => Array.isArray(v) ? v[K] : v;
    const left = ch && P.trialLeft ? P.trialLeft() : 3;
    const CMP = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"/></svg>';
    const bg = document.createElement('div'); bg.className = 'nv-bg'; bg.innerHTML = `<div class="nv${o.kid || o.ks ? ' k' : ''}" role="dialog"><div class="nv-hd"><small>${ch ? 'Cambiar mi nivel' : 'Último paso · 5 segundos'}</small><h3>${ch ? (K ? '¿En qué nivel quiere seguir?' : '¿En qué nivel quieres seguir?') : (K ? '¿Cuánto inglés sabe?' : '¿Cuánto inglés sabes?')}</h3></div>
      ${ch ? `<p class="nv-sb">Hoy ${K ? 'está' : 'estás'} en <b>${esc((P.mod(o.cur) || {}).name || '')} · ${esc((P.mod(o.cur) || {}).lv || '')}</b>.</p>${o.paid ? '' : `<div class="nv-ctr"><span>Temas gratis: ${K ? 'le' : 'te'} quedan <b>${left} de 3</b></span><span class="nv-dots">${[0, 1, 2].map(i => `<i class="${i < 3 - left ? 'u' : ''}"></i>`).join('')}</span></div>`}` : `<p class="nv-sb">Así ${K ? 'empieza' : 'empiezas'} en el nivel justo. ${K ? 'Puede' : 'Puedes'} cambiarlo cuando ${K ? 'quiera' : 'quieras'}.</p>`}
      <div class="nv-op">${LVL.map(x => `<button type="button" class="nv-o${ch && x.n === o.cur ? ' cur' : ''}" data-n="${x.n}"><i style="background:${x.c}">${x.lv}</i><div><b>${tx(x.b)}</b><span>${tx(x.s)}</span></div><em${ch && o.paid && x.n < o.cur && P.passed((P.mod(x.n) || {}).id) ? ' class="nv-rep"' : ''}>${ch && o.paid && x.n < o.cur && P.passed((P.mod(x.n) || {}).id) ? '✓ Aprobado · Repasar' : o.paid && x.n > o.cur ? 'Con prueba' : (P.mod(x.n) || {}).name || 'Módulo ' + x.n}</em></button>`).join('')}
      ${ch ? '' : `<button type="button" class="nv-o nv-t" data-n="test"><i style="background:#0B2A5B">${CMP}</i><div><b>No sé · ${K ? 'que haga' : 'hago'} la prueba de nivel</b><span>10 minutos y ${K ? 'queda ubicado(a)' : 'quedas ubicado'} solo</span></div><em>Recomendado</em></button>`}</div>
      <button type="button" class="nv-go" disabled>Elige una opción</button><p class="nv-ft">${ch && o.paid ? 'Bajar de nivel es inmediato y no borra tu progreso. Para subir, presenta la prueba de nivel.' : ch ? 'Cambiar de nivel no reinicia tus 3 temas ni tus 3 días' : (K ? 'Sus' : 'Tus') + ' 3 temas gratis y ' + (K ? 'su' : 'tu') + ' clase con profe serán de este nivel'}</p>${ch ? '<button type="button" class="nv-x" aria-label="Cerrar">✕</button>' : ''}</div>`;
    document.body.appendChild(bg); let sel = null; const go = bg.querySelector('.nv-go');
    bg.querySelectorAll('.nv-o').forEach(b => b.onclick = () => { bg.querySelectorAll('.nv-o').forEach(x => x.classList.remove('on')); b.classList.add('on'); sel = b.dataset.n === 'test' ? 'test' : +b.dataset.n; go.disabled = false;
      go.textContent = sel === 'test' ? 'Hacer la prueba de nivel →' : o.paid && sel > o.cur ? 'Hacer la prueba para subir →' : ch && sel === o.cur ? 'Seguir en el ' + ((P.mod(sel) || {}).name || '') : ch && o.paid && sel < o.cur && P.passed((P.mod(sel) || {}).id) ? 'Repasar el ' + ((P.mod(sel) || {}).name || '') + ' →' : (ch ? 'Cambiar al ' : 'Empezar en el ') + ((P.mod(sel) || {}).name || '') + ' →'; });
    const x = bg.querySelector('.nv-x'); if (x) x.onclick = () => bg.remove();
    go.onclick = () => { if (!sel) return; bg.remove(); o.onPick && o.onPick(sel); };
  }
  window.MRLVL = { pick: lvlPick };
  function lvlChange() {
    const p = P.get(); if (!p || !p.module) return; const kid = document.body.classList.contains('ag-kids');
    const paid = !P.isTrial(); const cur = paid && P.assigned() ? P.assigned().n : p.module; /* v773: el nivel actual es el módulo en el que va (no el de inicio) */ lvlPick({ mode: 'change', kid: false, ks: kid, cur, paid, onPick: (n) => { if (n === cur) return; if (n !== 'test' && paid && n < cur && P.passed((P.mod(n) || {}).id)) return openMod(P.mod(n).id); /* v773: módulo aprobado = repasar, sin cambiar el nivel */ if (n === 'test' || (paid && n > cur)) return route('placement'); /* v657: con plan, subir de nivel se hace con la prueba */ P.setPlacement(n, { by: 'self' }); try { window.MRAC && MRAC.sync && MRAC.sync(true); } catch (e) { }
      const m = P.mod(n) || {}; M.toast('Listo: ahora estás en el ' + m.name + ' · ' + m.lv); home(); } });
  }
  document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-chlvl]'); if (!b) return; e.preventDefault(); lvlChange(); });
  function countUp() { const els = $$('[data-stc]'); if (!els.length) return; const run = (N) => els.forEach(el => { const t0 = performance.now(); const fr = (t) => { const k = Math.min(1, (t - t0) / 1400); el.textContent = '+' + Math.round(N * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(fr); }; requestAnimationFrame(fr); });
    if (window.MRAC && MRAC.on) MRAC.call('pubStats', {}).then(r => run(Math.max(500, r && r.students ? r.students : 0))).catch(() => run(500)); else run(500); }
  window.MRCOUNTUP = countUp;
  function plansClick(e) { const b = e.target.closest && e.target.closest('[data-plans]'); if (!b) return; e.preventDefault(); const mo = b.closest('.modal'); if (mo) mo.remove(); if (window.MRPLANS) MRPLANS.modal(M); }
  if (!window.__plansWired) { window.__plansWired = true; document.addEventListener('click', plansClick); }
  if (!window.__grWired) { window.__grWired = true; document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-grlock]')) graceLock(); }); } // ⏳ v815
  // 💳 si ya tiene cuenta (sesión iniciada) y toca un plan en la página, paga ahí mismo con su cuenta: así se aplican solos sus descuentos (oferta de fin de prueba, referidos, cupones)
  document.addEventListener('click', (e) => { try { const a = e.target.closest && e.target.closest('a[href^="inscripcion.html?plan="]'); if (!a) return; const code = window.MRAC && MRAC.code && MRAC.code(), pr = P.get();
    if (!code || !pr || pr.type === 'staff' || !window.MRBUY) return; const k = new URLSearchParams(a.getAttribute('href').split('?')[1]).get('plan'); if (!/^(membership|premium\d*)$/.test(k)) return;
    e.preventDefault(); e.stopPropagation(); MRBUY.plan(k); } catch (er) { } }, true);
  // enlaces de los correos: ?pagar=CÓDIGO abre los planes y pagos · ?gratis=1 abre la prueba gratis
  /* v668: el papá o la mamá confirma la cuenta de su hijo(a) desde el correo */
  try { const q0 = new URLSearchParams(location.search); if (q0.get('pc') && q0.get('t')) { location.replace('familia.html' + location.search); } } catch (e) { } // v674: enlaces viejos del correo → portal de papás
  setTimeout(async () => { try { const q = new URLSearchParams(location.search); const pc = q.get('pc'), t = q.get('t'); if (!pc || !t) return; history.replaceState(null, '', location.pathname);
    const r = await MRAC.call('parentConfirm', { code: pc, t }).catch(() => null);
    M.modal(`<div class="center"><div class="to-ic">${MRI(r && r.ok ? 'check' : 'alert')}</div><h3>${r && r.ok ? '¡Gracias' + (r.guardian ? ', ' + esc(r.guardian) : '') + '!' : 'No pudimos confirmar'}</h3><p>${r && r.ok ? 'Confirmaste la cuenta de <b>' + esc(r.first || '') + '</b>. Te contaremos de su avance y cualquier pago pasará por ti.' : 'El enlace no es válido o ya venció. Escríbenos por WhatsApp al 301 781 0841.'}</p><button class="btn k block" onclick="this.closest('.modal').remove()">Entendido</button></div>`, { x: true });
  } catch (e) { } }, 500);
  // ✉️ botón "Confirmar mi correo" de los correos de bienvenida
  setTimeout(async () => { try { const q = new URLSearchParams(location.search); const vm = q.get('vm'), t = q.get('t'); if (!vm || !t) return; history.replaceState(null, '', location.pathname);
    const r = await MRAC.call('verifyMail', { code: vm, t }).catch(() => null);
    M.modal(`<div class="center"><div class="to-ic">${MRI(r && r.ok ? 'check' : 'alert')}</div><h3>${r && r.ok ? '¡Correo confirmado' + (r.first ? ', ' + esc(r.first) : '') + '!' : 'No pudimos confirmar tu correo'}</h3><p>${r && r.ok ? 'Gracias. Aquí te llegarán los avisos de tus clases y de tu plan.' : 'El enlace no es válido o tu correo cambió. Revisa el correo más reciente que te enviamos.'}</p></div>`, { x: true }); } catch (e) { } }, 500);
  setTimeout(() => { try { const q = new URLSearchParams(location.search); const pc = (q.get('pagar') || '').trim().toUpperCase(); const gr = q.get('gratis');
    if (pc || gr) history.replaceState(null, '', location.pathname);
    const pk = q.get('plan');
    if (pc && /^PG-/.test(pc) && !pk) offerPage(pc);
    else if (pc) { if (window.MRAC && MRAC.code && MRAC.code() && MRAC.code().toUpperCase() === pc) { if (window.MRPLANS) planCompact(MRPLANS.modal(M)); } else { trialOver(pc, true); if (pk && window.MRBUY && /^(membership|premium\d*)$/.test(pk)) setTimeout(() => { document.querySelectorAll('.modal').forEach(m => m.remove()); MRBUY.plan(pk, { extra: +q.get('extra') || 0 }); }, 300); } }
    else if (gr && $('.ld')) trialForm(); } catch (er) { } }, 1600);
  // ⭐ opiniones públicas de los profes en la página de entrada
  const nrm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^(mr|mrs|ms|teacher)\.?\s+/, '').trim();
  const starsHTML = (n) => '<span class="st5">' + [1, 2, 3, 4, 5].map(k => `<i class="${k <= Math.round(n) ? 'on' : ''}">★</i>`).join('') + '</span>';
  function tesGrid() { const PL = '<button class="ld-play" aria-label="Ver testimonio"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></button>';
    return (window.MRTESTIMONIOS || []).map((t, i) => `<figure class="ld-t" data-tes="${i}"><div class="ld-tv">${MRTES.poster(t) ? `<img src="${esc(MRTES.poster(t))}" alt="${esc(t.name)}" loading="lazy">` : ''}${PL}</div><figcaption><span class="ld-st">★★★★★</span><b>${esc(t.name)}</b>${t.info ? `<small>${esc(t.info)}</small>` : ''}</figcaption></figure>`).join(''); }
  /* v800 · PC: «Opiniones» de la página de entrada abre una ventana con las mismas opiniones de Adultos y Niños y jóvenes (no cambia de página) */
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('[data-opin9]'); if (!a || !(window.MRTESTIMONIOS || []).length || !window.MRTES) return; e.preventDefault();
    const ov = document.createElement('div'); ov.className = 'op9'; ov.innerHTML = `<div class="op9-c" role="dialog" aria-label="Opiniones"><button type="button" class="op9-x" aria-label="Cerrar">✕</button><section class="ld-sec ld-tesbox card" id="ld-testimonios"><h2>Lo que dicen nuestros estudiantes</h2><p class="ld-sub">Testimonios reales en video</p><div class="ld-tes">${tesGrid()}</div></section></div>`;
    const close = () => { ov.querySelectorAll('video').forEach(v => { try { v.pause(); } catch (er) { } }); ov.remove(); };
    ov.addEventListener('click', (ev) => { if (ev.target === ov || ev.target.closest('.op9-x')) close(); }); document.body.appendChild(ov); try { tesWire(); } catch (er) { } }, true);
  function tesWire() {
    const box = $('#ld-testimonios'); if (!box) return; const T = window.MRTESTIMONIOS || [];
    box.hidden = !T.length && !box.querySelector('.ld-srv-c'); const g = $('.ld-tes', box); if (g) g.innerHTML = tesGrid();
    if (window.MRTES && MRTES.pre && T.length) { const go = () => MRTES.pre(T); if ('IntersectionObserver' in window) { const io = new IntersectionObserver((en) => { if (en.some(x => x.isIntersecting)) { io.disconnect(); go(); } }); io.observe(box); } setTimeout(go, 6000); } // v645: los videos se descargan antes de tocar ▶
    box.onclick = (e) => { const f = e.target.closest('.ld-t'); if (!f || f.classList.contains('on')) return; const t = T[+f.dataset.tes]; if (!t) return; // ▶️ se reproduce en su propio lugar
      box.querySelectorAll('.ld-t.on').forEach(o => { o.classList.remove('on'); const v = o.querySelector('video'); if (v) v.pause(); const x = T[+o.dataset.tes]; o.querySelector('.ld-tv').innerHTML = (MRTES.poster(x) ? `<img src="${esc(MRTES.poster(x))}" alt="">` : '') + '<button class="ld-play"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></button>'; });
      f.classList.add('on'); f.querySelector('.ld-tv').innerHTML = MRTES.player(t); };
  }
  function cylWire() { // 🎡 profes en cilindro 3D: gira solo, con flechas o deslizando
    const c = $('#ld-profes .ld-cyl'); if (!c) return; const cards = [...c.children]; const n = cards.length; if (!n) return;
    const w = innerWidth < 600 ? 180 : 210, R = n < 3 ? 0 : Math.round(w / 2 / Math.tan(Math.PI / n)) + 24, st = n ? 360 / n : 0;
    cards.forEach((d, i) => { d.style.transform = `rotateY(${i * st}deg) translateZ(${R}px)`; });
    const dots = $('#ld-profes .ld-cyd'); if (dots) dots.innerHTML = cards.map((_, i) => `<i data-i="${i}"></i>`).join('');
    let k = 0; const go = (to) => { k = to; const a = ((k % n) + n) % n; c.style.transform = `translateZ(-${R}px) rotateY(${-k * st}deg)`; cards.forEach((d, i) => d.classList.toggle('f', i === a)); if (dots) [...dots.children].forEach((x, i) => x.classList.toggle('on', i === a)); };
    let fit = () => { c.style.height = 'auto'; cards.forEach(d => d.style.height = 'auto'); const H = Math.max(200, ...cards.map(d => d.scrollHeight)) + 4; c.style.height = H + 'px'; cards.forEach(d => d.style.height = H + 'px'); const w8 = $('#ld-profes .ld-cylw'); if (w8) w8.style.height = (H + 60) + 'px'; };
    const fit0 = fit; fit = () => { fit0(); try { window.__plFit && window.__plFit(); } catch (e) { } }; cylWire.fit = fit; fit(); setTimeout(fit, 400); try { document.fonts && document.fonts.ready.then(fit); addEventListener('load', fit, { once: true }); const pn = $('#ld-profes'); if (pn && window.ResizeObserver && !cylWire.ro) { let lw = 0; cylWire.ro = new ResizeObserver(() => { const w0 = pn.offsetWidth; if (w0 && w0 !== lw) { lw = w0; try { cylWire.fit(); } catch (e) { } } }); cylWire.ro.observe(pn); } if (window.MutationObserver) { if (cylWire.mo) cylWire.mo.disconnect(); let tm = 0; cylWire.mo = new MutationObserver(() => { clearTimeout(tm); tm = setTimeout(() => { try { cylWire.mo.disconnect(); fit(); cylWire.mo.observe(c, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'style'] }); } catch (e) { } }, 60); }); cylWire.mo.observe(c, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'style'] }); } } catch (e) { } /* v656: se reajusta cuando el panel se hace visible (entrada por #profes) */ cards.forEach(d => { const im = d.querySelector('img'); if (im && !im.complete) im.addEventListener('load', fit, { once: true }); });
    go(0); clearInterval(cylWire.t); let hold = 0; cylWire.t = setInterval(() => { if (!hold && !document.hidden) go(k + 1); }, 3000);
    const w8 = $('#ld-profes .ld-cylw'); w8.onmouseenter = () => hold = 1; w8.onmouseleave = () => hold = 0;
    $$('#ld-profes [data-cy]').forEach(b => b.onclick = () => { go(k + (+b.dataset.cy)); hold = 1; setTimeout(() => hold = 0, 6000); });
    if (dots) dots.onclick = e => { const i = e.target.dataset && e.target.dataset.i; if (i == null) return; const a = ((k % n) + n) % n; go(k + (+i - a)); };
    cards.forEach((d, i) => d.addEventListener('click', () => { if (!d.classList.contains('f')) { const a = ((k % n) + n) % n; let df = i - a; if (df > n / 2) df -= n; if (df < -n / 2) df += n; go(k + df); } }));
    let x0 = null; w8.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; hold = 1; }, { passive: true });
    w8.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 35) go(k + (dx < 0 ? 1 : -1)); x0 = null; setTimeout(() => hold = 0, 5000); });
  }
  function pfGrid() { return MRPROFES.map((p, i) => `<div class="card ld-pc" data-pfc="${i}"><img src="${esc(p.img)}" alt="${esc(p.name)}"><b>${p.title === 'Director' ? 'Director' : esc(p.title)} ${esc(p.name)}</b><div class="ld-stars" data-pf="${i}"></div><ul>${p.info.map(x => `<li>${MRI('check')}<span>${esc(x)}</span></li>`).join('')}</ul><button class="btn w sm" data-pfr="${i}" hidden>Ver opiniones</button></div>`).join(''); }
  async function profReviews() {
    tesWire(); (window.MRTESREADY || Promise.resolve()).then(tesWire).catch(() => { }); // 🎬 testimonios subidos en administración
    if (!window.MRPROFES || !$('#ld-profes')) return;
    try { await (window.MRPROFREADY || Promise.resolve()); const g = $('#ld-profes .ld-pf'); if (g) g.innerHTML = pfGrid(); } catch (e) { } cylWire(); // 👩‍🏫 profes creados en administración
    const r = await MRAC.call('reviews', {}).catch(() => null); const all = (r && r.reviews) || [];
    try { const SV = ((r && r.school) || []).filter(x => x.text).slice(0, 6), box = $('#ld-testimonios'); // ⭐ opiniones de la escuela publicadas desde administración
      if (SV.length && box) { box.hidden = false; const sub = $('.ld-sub', box); if (sub) sub.textContent = (window.MRTESTIMONIOS || []).length ? 'Testimonios en video y opiniones verificadas' : 'Opiniones verificadas de nuestros estudiantes';
        let g = $('.ld-srv', box); if (!g) { g = document.createElement('div'); g.className = 'ld-srv'; box.appendChild(g); }
        g.innerHTML = SV.map(x => `<div class="ld-srv-c">${starsHTML(x.stars)}<p>“${esc(x.text)}”</p><small><b>${esc(x.name)}</b> · ${esc(x.module)}</small><span class="ld-srv-v">${MRI('check')} Estudiante verificado</span></div>`).join(''); } } catch (e) { }
    const by = MRPROFES.map(p => { const k = nrm(p.name), f = k.split(' ')[0], l = k.split(' ').slice(-1)[0]; return all.filter(x => { const t = nrm(x.teacher); return t === k || (t.indexOf(f) >= 0 && t.indexOf(l) >= 0); }); });
    $$('[data-pf]').forEach(el => { const L = by[+el.dataset.pf]; if (!L.length) { el.innerHTML = ''; el.style.display = 'none'; return; } /* sin opiniones: solo su formación y experiencia */ const avg = L.reduce((a, x) => a + x.stars, 0) / L.length; el.innerHTML = starsHTML(avg) + ` <small><b>${avg.toFixed(1)}</b> · ${L.length} ${L.length === 1 ? 'opinión' : 'opiniones'}</small>`; const bt = $(`[data-pfr="${el.dataset.pf}"]`); if (bt) { bt.hidden = false; bt.textContent = `Ver opiniones (${L.length})`; } }); // el botón solo aparece si el profe tiene opiniones
    try { cylWire.fit && cylWire.fit(); } catch (e) { }
    $$('[data-pfc]').forEach(c => c.addEventListener('click', e => { if (e.target.closest('[data-pfr]')) return; if (!c.classList.contains('f')) return; const b = c.querySelector('[data-pfr]'); if (b && b.onclick) b.onclick(); }));
    $$('[data-pfr]').forEach(b => b.onclick = () => { const p = MRPROFES[+b.dataset.pfr], L = by[+b.dataset.pfr];
      M.modal(`<div class="center"><img src="${esc(p.img)}" alt="" style="width:84px;height:84px;border-radius:50%;object-fit:cover"><h3 style="margin:8px 0 2px">${p.title === 'Director' ? 'Director' : esc(p.title)} ${esc(p.name)}</h3>${L.length ? starsHTML(L.reduce((a, x) => a + x.stars, 0) / L.length) + ` <small>${L.length} ${L.length === 1 ? 'opinión' : 'opiniones'}</small>` : ''}</div>
        <ul class="ld-pfinfo">${p.info.map(x => `<li>${MRI('check')}<span>${esc(x)}</span></li>`).join('')}</ul>
        ${L.length ? `<h4 class="ld-pfrh">Opiniones de estudiantes</h4><div class="ld-revs">${L.slice(0, 40).map(x => `<div class="ld-rev">${starsHTML(x.stars)}${x.text ? `<p>“${esc(x.text)}”</p>` : ''}<small>${esc(x.student)} · ${esc(x.date)}</small></div>`).join('')}</div>` : ''}`, { x: true }); });
  }
  function trialClick(e) { const b = e.target.closest && e.target.closest('[data-trial]'); if (!b) return; e.preventDefault(); trialForm(b.hasAttribute('data-kid') || PAGE === 'ninos'); }
  // 🔑 v743 · ¿Olvidaste tu código? → escribe su correo y el código le llega solo a ese correo (nunca se muestra aquí)
  function forgotCode() {
    const IC = (d) => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
    const m = M.modal(`<div class="fgm-c center"><div class="fgm-ic">${IC('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>')}</div><h3>¿Olvidaste tu código?</h3><p class="fgm-p">Escribe el correo con el que te inscribiste y te lo enviamos al instante.</p>
      <input class="inp" id="fg-e" type="email" placeholder="Tu correo" autocomplete="email" inputmode="email"><button class="btn k block lg" id="fg-go">Enviarme mi código →</button><p class="fgm-msg" id="fg-msg"></p></div>`, { x: true });
    const e = $('#fg-e', m), b = $('#fg-go', m), msg = (t) => { $('#fg-msg', m).textContent = t; };
    setTimeout(() => { try { e.focus(); } catch (x) { } }, 200);
    const done = (em, lim) => { const c = $('.fgm-c', m); c.innerHTML = `<div class="fgm-ic ok">${IC('<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.6 2.6L16 9.5"/>')}</div><h3>${lim ? 'Ya te enviamos tu código' : '¡Revisa tu correo!'}</h3>
      <p class="fgm-p">${lim ? 'Revisa tu correo o vuelve a intentarlo en una hora.' : `Si <b>${esc(em)}</b> está registrado, te acabamos de enviar tu código de acceso.`}</p>
      <div class="fgm-ok">Solo llega al correo con el que te inscribiste, así nadie más puede entrar a tu cuenta.<br>¿No lo ves? Revisa «Spam» o «Promociones».</div><button class="btn k block lg" id="fg-x">Entendido</button>`; $('#fg-x', m).onclick = () => m.remove(); };
    const send = async () => {
      const em = e.value.trim().toLowerCase(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { msg('Escribe un correo válido 🙂'); e.focus(); return; }
      let L = []; try { L = JSON.parse(localStorage.getItem('mra_fg') || '[]').filter(t => Date.now() - t < 3600e3); } catch (x) { }
      if (L.length >= 10) return done(em, true); // máximo 10 pedidos por hora desde este equipo
      if (!(window.MRAC && MRAC.call)) { msg('No hay conexión con la nube. Inténtalo de nuevo.'); return; }
      b.disabled = true; b.textContent = 'Enviando…'; msg('');
      const r = await MRAC.call('forgotCode', { email: em }).catch(() => null); b.disabled = false; b.textContent = 'Enviarme mi código →';
      if (!r) return msg('No hay conexión con la nube. Revisa tu internet e inténtalo de nuevo.');
      if (r.err === 'email') { msg('Escribe un correo válido 🙂'); return; }
      try { L.push(Date.now()); localStorage.setItem('mra_fg', JSON.stringify(L)); } catch (x) { }
      done(em, !!r.limited);
    };
    b.onclick = send; e.onkeydown = (x) => { if (x.key === 'Enter') send(); };
  }
  // 🎁 acceso gratuito automático: nombre, WhatsApp y correo → se crea el código y entra de una
  function trialForm(kidFirst) {
    const TPH = { me: ['https://images.unsplash.com/photo-1752650733337-cb0189176fb9?w=2000&q=85&auto=format', 'Tu clase en vivo con un profe real', 'center 12%'], kid: ['https://images.unsplash.com/photo-1752652011800-0ad176c823ca?w=2000&q=85&auto=format', 'Aprende jugando, con profes reales', 'center 30%'] }; /* v738 · foto real en la prueba gratis (cambia con «Para mí» / «Para mi hijo(a)») */
    const m = M.modal(`<div class="center to-new"><h3>Prueba gratis 3 días</h3><p class="to-off">Plataforma completa <b>+ 1 clase gratis con profe</b></p><div class="to-pills"><span>✓ <i class="to-tu">Tu</i> nivel en 10 min</span><span>✓ Te corrige</span><span class="g">✓ Clase 1 a 1</span></div><p class="to-sm2">Sin tarjeta · sin compromiso</p></div>
      <div class="tf"><div class="tf-who" role="tablist"><button type="button" class="on" data-who="me">Para mí</button><button type="button" data-who="kid">Para un niño o joven</button></div>
      <b class="tf-h tf-k hidden">Datos del estudiante</b><input class="inp" id="tf-n" placeholder="Nombre y apellido" autocomplete="name"><label class="tf-bd tf-me"><span>Tu fecha de nacimiento</span><input class="inp" id="tf-mb" type="date" max="${new Date().toISOString().slice(0, 10)}"></label><div class="tf-pm hidden" id="tf-pm"><b>Eres menor de edad: necesitamos a tu papá o mamá</b><small>Le avisaremos de tu cuenta y de tus pagos. Tú puedes empezar ya.</small><input class="inp" id="tf-pg" placeholder="Nombre y apellido (papá o mamá)" autocomplete="off"><input class="inp" id="tf-pe" type="email" placeholder="Correo de tu papá o mamá" autocomplete="off"><input class="inp" id="tf-pw" type="tel" placeholder="WhatsApp de tu papá o mamá" autocomplete="off" inputmode="tel"></div><label class="tf-bd tf-k hidden"><span class="tf-sm">Fecha de nacimiento del estudiante</span><input class="inp" id="tf-b" type="date" max="${new Date().toISOString().slice(0, 10)}"><small>Con su edad lo llevamos a su experiencia: <b>Kids</b> (9 a 11) o <b>Teens</b> (12 a 17).</small></label><b class="tf-h tf-k hidden">Datos del acudiente</b><input class="inp tf-k hidden" id="tf-g" placeholder="Nombre y apellido" autocomplete="name"><input class="inp" id="tf-w" type="tel" placeholder="WhatsApp" autocomplete="tel"><input class="inp" id="tf-e" type="email" placeholder="Correo" autocomplete="email"><input class="inp tf-k hidden" id="tf-e2" type="email" placeholder="Otro correo de la familia (opcional)">
      <label class="tf-ok tf-req"><input type="checkbox" id="tf-c"> <span><span id="tf-ct">Autorizo el tratamiento de mis datos personales según la <a href="privacidad.html" target="_blank" rel="noopener">política de privacidad</a>.</span><em class="tf-em r">OBLIGATORIA</em></span></label>
      <label class="tf-ok"><input type="checkbox" id="tf-m"> <span><span id="tf-mt">Quiero recibir novedades y promociones por WhatsApp y correo. Puedo cancelarlas cuando quiera.</span><em class="tf-em">OPCIONAL</em></span></label>
      <button class="btn r block lg" id="tf-go">Crear mi acceso gratis →</button><p class="muted center" id="tf-msg" style="font-size:13.5px;margin:0"></p></div>`, { x: true });
    tfFit(m);
    const msg = (t) => { $('#tf-msg', m).textContent = t; }; let kid = false;
    const ageOfB = (bv) => { if (!bv) return null; const t = new Date(), bd = new Date(bv + 'T12:00:00'); let a = t.getFullYear() - bd.getFullYear(); if (t.getMonth() < bd.getMonth() || (t.getMonth() === bd.getMonth() && t.getDate() < bd.getDate())) a--; return a; };
    const meMinor = () => { const a = ageOfB($('#tf-mb', m).value); return !kid && a !== null && a < 18; }; // v668: menor que se inscribe solo
    const pmSync = () => { const on = meMinor(); $('#tf-pm', m).classList.toggle('hidden', !on); m.querySelector('.card').classList.toggle('tf-minor', on); };
    $('#tf-mb', m).addEventListener('change', pmSync); $('#tf-mb', m).addEventListener('input', pmSync);
    m.querySelectorAll('[data-who]').forEach(b => b.onclick = () => { kid = b.dataset.who === 'kid'; m.querySelectorAll('[data-who]').forEach(x => x.classList.toggle('on', x === b)); m.querySelectorAll('.tf-k').forEach(x => x.classList.toggle('hidden', !kid)); m.querySelectorAll('.tf-me').forEach(x => x.classList.toggle('hidden', kid)); pmSync(); msg(''); m.querySelector('.card').classList.toggle('tf-kidm', kid); { const ph = m.querySelector('.to-ph'); if (ph) { const t = TPH[kid ? 'kid' : 'me']; ph.style.backgroundImage = `url('${t[0]}')`; ph.classList.toggle('me', !kid); ph.classList.toggle('kid', kid); } } const ld = m.querySelector('.to-lead'); if (ld) { ld._o = ld._o || ld.innerHTML; ld.innerHTML = kid ? 'Acceso completo a <b>la plataforma</b> por 3 días para tu hijo(a).' : ld._o; }
      $('#tf-n', m).placeholder = 'Nombre y apellido'; $('#tf-w', m).placeholder = 'WhatsApp'; $('#tf-e', m).placeholder = 'Correo';
      const POL = '<a href="privacidad.html" target="_blank" rel="noopener">política de privacidad</a>'; $('#tf-ct', m).innerHTML = (kid ? 'Soy su <b>acudiente</b> (representante legal o con autorización de sus padres) y autorizo el tratamiento de los datos del estudiante y los míos según la ' : 'Autorizo el tratamiento de mis datos personales según la ') + POL + '.'; $('#tf-mt', m).textContent = kid ? 'Quiero recibir novedades y promociones por WhatsApp y correo (solo a mí, nunca al estudiante).' : 'Quiero recibir novedades y promociones por WhatsApp y correo. Puedo cancelarlas cuando quiera.'; });
    if (kidFirst) { const kb = m.querySelector('[data-who="kid"]'); if (kb) kb.click(); }
    $('#tf-go', m).onclick = async () => {
      const name = $('#tf-n', m).value.trim(), whatsapp = $('#tf-w', m).value.trim(), email = $('#tf-e', m).value.trim(), guardian = $('#tf-g', m).value.trim(), email2 = $('#tf-e2', m).value.trim();
      if (name.split(/\s+/).length < 2) return msg(kid ? 'Escribe el nombre y apellido del estudiante.' : 'Escribe tu nombre y apellido.');
      if (kid && guardian.split(/\s+/).length < 2) return msg('Escribe el nombre y apellido del papá o la mamá.');
      const birth = kid ? ($('#tf-b', m).value || '') : ''; if (kid) { if (!birth) return msg('Escribe la fecha de nacimiento del estudiante.'); const t = new Date(), bd = new Date(birth + 'T12:00:00'); let age = t.getFullYear() - bd.getFullYear(); if (t.getMonth() < bd.getMonth() || (t.getMonth() === bd.getMonth() && t.getDate() < bd.getDate())) age--; if (age < 9 || age > 17) return msg(age < 9 ? 'La escuela recibe niños desde los 9 años.' : 'Para mayores de 18 años elige «Para mí».'); }
      const mb = !kid ? ($('#tf-mb', m).value || '') : '', ma = ageOfB(mb), pg = $('#tf-pg', m).value.trim(), pe = $('#tf-pe', m).value.trim(), pw = ($('#tf-pw', m) || { value: '' }).value.trim(); // v668 · v861: WhatsApp del papá o la mamá
      if (!kid) { if (!mb) return msg('Escribe tu fecha de nacimiento.'); if (ma < 9) return msg('La escuela recibe estudiantes desde los 9 años.');
        if (ma < 18) { if (pg.split(/\s+/).length < 2) return msg('Escribe el nombre y apellido de tu papá o mamá.'); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(pe)) return msg('Revisa el correo de tu papá o mamá.'); if (pe.toLowerCase() === email.toLowerCase()) return msg('El correo de tu papá o mamá debe ser diferente al tuyo.'); if (pw.replace(/\D/g, '').length < 7) return msg('Escribe el WhatsApp de tu papá o mamá.'); if (pw.replace(/\D/g, '').slice(-10) === whatsapp.replace(/\D/g, '').slice(-10)) return msg('El WhatsApp de tu papá o mamá debe ser diferente al tuyo.'); } }
      if (whatsapp.replace(/\D/g, '').length < 7) return msg('Revisa el número de WhatsApp.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return msg('Revisa el correo.');
      if (kid && email2 && (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email2) || email2.toLowerCase() === email.toLowerCase())) return msg('Revisa el segundo correo (debe ser diferente al primero).');
      if (!$('#tf-c', m).checked) return msg('Para continuar, autoriza el tratamiento de datos (casilla obligatoria).'); const mkt = $('#tf-m', m).checked;
      const b = $('#tf-go', m); b.disabled = true; b.textContent = '⏳ Creando tu acceso…';
      setVName(name); const r = await MRAC.call('trialSignup', kid ? { name, whatsapp, email, kid: true, guardian, email2, birth, datos: true, mkt } : Object.assign({ name, whatsapp, email, datos: true, mkt, birth: mb }, ma < 18 ? { guardian: pg, pemail: pe, pwa: pw } : {})).catch(() => null);
      if (!r || !r.ok) { b.disabled = false; b.textContent = 'Crear mi acceso gratis →'; return msg(r && r.err === 'parent' ? 'Revisa los datos de tu papá o mamá.' : r && r.err === 'family' ? 'Esta familia ya tiene 3 pruebas gratis. Para otro estudiante, escríbenos por WhatsApp o elige un plan.' : r && r.err === 'busy' ? 'Hay muchas solicitudes en este momento. Inténtalo en unos minutos.' : 'No se pudo crear tu acceso. Revisa tus datos e inténtalo de nuevo.'); }
      if (r.exists) { m.querySelector('.card').innerHTML = `<div class="center"><div class="to-ic">${MRI('clock')}</div><h3>Estos datos ya están registrados</h3><p>El acceso gratuito de 3 días es <b>solo una vez por persona</b>. Si ya eres estudiante, entra con tu código en "Ingresa a tu perfil". Si quieres continuar, elige tu plan.</p><a class="btn k block lg" href="#ld-planes" id="tf-pl">Ver planes →</a></div>`; $('#tf-pl', m).onclick = () => m.remove(); return; }
      m.querySelector('.card').innerHTML = `<div class="center">${M.mascot('mascot bounce', 'celebrate')}<h3>¡Listo, ${esc(r.first)}! 🎉</h3><p>Tu código de acceso es</p><div class="rc-code" style="font:800 28px Poppins,sans-serif;color:#0B2A5B;letter-spacing:.06em;background:#EEF3FB;border:2px dashed #9fb3d6;border-radius:14px;padding:8px 18px;display:inline-block;margin:6px 0">${esc(r.code)}</div><p class="muted">${kid ? 'También lo enviamos ' + (email2 ? 'a los dos correos' : 'al correo') + ' de los padres.' : 'También te lo enviamos al correo.'} Guárdalo para entrar después.</p>${kid && r.fcode ? `<div class="tf-fam">${MRI('users')}<span>Código de familia: <b>${esc(r.fcode)}</b><small>Con él, su familia ve cómo va en el portal familiar. Llegó a su correo.</small></span></div>` : ''}<button class="btn r block lg" id="tf-in">Entrar a mi prueba gratis →</button></div>`;
      $('#tf-in', m).onclick = () => { m.remove(); lvlPick({ mode: 'start', kid, onPick: (n) => { try { sessionStorage.setItem('mra_lvl_pick', String(n)); } catch (e) { } tfEnter(); } }); };
      const tfEnter = () => { if (PAGE !== 'home') { try { sessionStorage.setItem('mra_autocode', r.code); } catch (e) { } location.href = 'index.html'; return; } const i = $('#cd'); if (i) { i.value = r.code; $('#ok').click(); } };
    };
  }
  // ✨ bienvenida en la página de entrada: lluvia de estrellas doradas y destellos (1 vez por visita) → luego vuela Mr. Arrieta
  function welcomeFx() { if (document.getElementById('mkR') || document.getElementById('mkI')) return; /* la primera visita la hace la bienvenida «Welcome!» */ const mob = innerWidth <= 600, el = mob ? $('.ld-hero-mra') : $('.ld-login .pt-rkt'); if (el) { el.style.opacity = '0'; setTimeout(() => { if (el.style.opacity === '0' && !el._fly) el.style.opacity = ''; }, 5000); } setTimeout(() => rocketTour(false, true), 500); } /* v781: entrada épica al llegar (sin repetir cada 5 s) */ // v541: sin lluvia de estrellas; solo el vuelo de Mr. Arrieta
  // 🚀 recorrido volando de Mr. Arrieta en la página de entrada (1 vez por visita; al tocarlo se repite)
  function rkShadow(el) { try { const p = el.offsetParent; if (!p) return null; let sh = el._sh; if (!sh || !sh.isConnected) { sh = document.createElement('span'); sh.className = 'rk-sh'; el.after(sh); el._sh = sh; } const hero = el.classList.contains('ld-hero-mra'); const w = el.offsetWidth * .58; sh.style.width = w + 'px'; const er = el.getBoundingClientRect(), pr = p.getBoundingClientRect(), zf = el.offsetWidth ? (er.width / el.offsetWidth) || 1 : 1, bl = parseFloat(getComputedStyle(p).borderLeftWidth) || 0, bt = parseFloat(getComputedStyle(p).borderTopWidth) || 0; /* v644: con zoom en la portada, la sombra se calcula con la posición real del cohete */ sh.style.left = ((er.left - pr.left) / zf - bl + el.offsetWidth * (hero ? .21 : .22)) + 'px'; sh.style.top = ((er.top - pr.top) / zf - bt + el.offsetHeight - (hero ? 16 : 6)) + 'px'; /* celular: ocupa el lugar de la sombra fija que había */ return sh; } catch (e) { return null; } }
  function rocketTour(force, entry) {
    const mob = innerWidth <= 600; const el = mob ? $('.ld-hero-mra') : $('.ld-login .pt-rkt'); if (!el || el.offsetParent === null) return;
    if (!el._tw) { el._tw = 1; el.style.cursor = 'pointer'; el.addEventListener('click', () => rocketTour(true)); }
    const sh = rkShadow(el);
    if (el._fly) return; el._fly = 1;
    const r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight;
    let K;
    if (entry) { // v781b: entrada sobria — sube desde «Profes reales» (PC) o desde abajo (celular) y se acomoda en su lugar
      let sx, sy; const src = mob ? [...document.querySelectorAll('.lp-dock button,.lp-dock a,nav button,nav a')].find(e => /^Adultos/.test((e.textContent || '').trim()) && e.getBoundingClientRect().width > 0) : [...document.querySelectorAll('a,div,span')].find(e => /^Profes reales/.test((e.textContent || '').trim()) && e.children.length < 8 && e.getBoundingClientRect().width > 0);
      if (src) { const s2 = src.getBoundingClientRect(); sx = s2.left + s2.width / 2 - (r.left + r.width / 2); sy = s2.top + s2.height / 2 - (r.top + r.height / 2); } else { sx = 0; sy = Math.min(H - r.top, 260); }
      K = mob ? [{ t: `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) rotate(-18deg) scale(.5)`, o: 0, f: 0 }, { t: `translate(${(sx * .85).toFixed(1)}px,${(sy * .85).toFixed(1)}px) rotate(-16deg) scale(.58)`, o: 1, f: .12 }, { t: 'translate(6px,-10px) rotate(3deg) scale(1.04)', o: 1, f: .75 }, { t: 'translate(0px,0px) rotate(0deg) scale(1)', o: 1, f: 1 }] : [{ t: `translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) scale(.55)`, o: 0, f: 0 }, { t: `translate(${(sx * .8).toFixed(1)}px,${(sy * .8).toFixed(1)}px) scale(.65)`, o: 1, f: .18 }, { t: 'translate(0px,0px) scale(1)', o: 1, f: 1 }];
      el.style.opacity = ''; el._entry = 1;
    } else if (true) { // 🎢 opción 2: rizo (loop) completo en el aire + regreso con onda de aterrizaje
      const Rx = mob ? Math.min(W * 0.3, 120) : Math.min(230, (r.left - 60) / 2), Ry = Math.max(40, Math.min(mob ? 120 : 140, r.top - 90)), cx0 = -Rx; K = [{ t: 'translate(0px,0px) rotate(0deg) scale(1)', o: 1, f: 0 }];
      for (let k = 1; k <= 16; k++) { const th = k / 16 * 2 * Math.PI, x = mob ? W * 0.12 * Math.sin(th) : cx0 + Rx * Math.cos(th), y = mob ? -Ry * (1 - Math.cos(th)) : -Ry * Math.sin(th) - 20 * Math.sin(th / 2); K.push({ t: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(-k * 22.5).toFixed(1)}deg) scale(${(1 - (mob ? 0.45 : 0.25) * Math.sin(th / 2)).toFixed(2)})`, o: 1, f: +(.05 + k / 16 * .72).toFixed(3) }); }
      K.push({ t: 'translate(0px,-14px) rotate(-366deg) scale(1.08)', o: 1, f: .84 }, { t: 'translate(0px,10px) rotate(-360deg) scale(.96)', o: 1, f: .91 }, { t: 'translate(0px,-5px) rotate(-360deg) scale(1.02)', o: 1, f: .96 }, { t: 'translate(0px,0px) rotate(-360deg) scale(1)', o: 1, f: 1 });
    } else {
    // 🌌 se aleja hacia el fondo (se hace pequeño), da la vuelta allá lejos y regresa hacia el frente hasta su lugar
    const cx = W / 2 - (r.left + r.width / 2), cy = Math.max(-r.top + 40, -H * 0.3);
    const fx = mob ? cx * 0.6 : cx * 0.55, fy = mob ? cy * 0.9 : cy;
    K = [
      { t: 'translate(0px,0px) rotate(0deg) scale(1)', o: 1, f: 0 },
      { t: `translate(${fx * 0.25}px,${fy * 0.3 + 10}px) rotate(-8deg) scale(1.08)`, o: 1, f: .1 },
      { t: `translate(${fx * 0.7}px,${fy * 0.85}px) rotate(-16deg) scale(.55)`, o: 1, f: .28 },
      { t: `translate(${fx}px,${fy}px) rotate(-22deg) scale(.14)`, o: .85, f: .42 },
      { t: `translate(${fx * 1.25}px,${fy * 0.9}px) rotate(160deg) scale(.1)`, o: .7, f: .52 },
      { t: `translate(${fx * 0.8}px,${fy * 0.6}px) rotate(350deg) scale(.4)`, o: 1, f: .64 },
      { t: `translate(${fx * 0.25}px,${fy * 0.2}px) rotate(360deg) scale(1.18)`, o: 1, f: .8 },
      { t: 'translate(0px,10px) rotate(360deg) scale(.97)', o: 1, f: .9 },
      { t: 'translate(0px,-5px) rotate(360deg) scale(1.02)', o: 1, f: .96 },
      { t: 'translate(0px,0px) rotate(360deg) scale(1)', o: 1, f: 1 }];
    }
    el.style.position = el.style.position || 'relative'; el.style.zIndex = 50;
    const S = mob ? (parseFloat(getComputedStyle(el).scale) || 1) : 1; if (S !== 1) K.forEach(k => { k.t = k.t.replace(/translate\(([-\d.]+)px,([-\d.]+)px\)/, (m, a, b) => `translate(${(a / S).toFixed(1)}px,${(b / S).toFixed(1)}px)`); }); // v628: cohete al 85 % → mismo recorrido de vuelo que antes
    const DUR = entry ? 2800 : (mob ? 3600 : 4000); /* v788: en celular la entrada va a la misma velocidad que en PC y que los demás personajes */ const a = el.animate(K.map(k => ({ transform: k.t, opacity: k.o, offset: k.f })), { duration: DUR, easing: entry ? 'cubic-bezier(.25,.6,.3,1)' : 'cubic-bezier(.4,0,.3,1)' });
    if (sh) sh.animate(entry ? [{ opacity: 0, transform: 'scaleX(.3)', offset: 0 }, { opacity: 0, transform: 'scaleX(.3)', offset: .82 }, { opacity: 1, transform: 'scaleX(1.1)', offset: .92 }, { opacity: 1, transform: 'scaleX(1)', offset: 1 }] : [{ opacity: 1, transform: 'scaleX(1)', offset: 0 }, { opacity: 0, transform: 'scaleX(.3)', offset: .06 }, { opacity: 0, transform: 'scaleX(.3)', offset: .8 }, { opacity: 1, transform: 'scaleX(1.12)', offset: .91 }, { opacity: .75, transform: 'scaleX(.94)', offset: .96 }, { opacity: 1, transform: 'scaleX(1)', offset: 1 }], { duration: DUR, easing: 'cubic-bezier(.4,0,.3,1)' }); // v541: sombra real (se va cuando vuela y vuelve al aterrizar)
    const tr = entry ? 0 : setInterval(() => { const b = mraRect(el); const st = document.createElement('span'); st.className = 'rk-star'; st.textContent = Math.random() < .5 ? '✦' : '★'; const z = parseFloat(document.documentElement.style.zoom) || 1; st.style.left = (b.left + b.width * (mob ? .18 : .2) + window.scrollX / z) + 'px'; st.style.top = (b.top + b.height * .72 + window.scrollY / z) + 'px'; /* v553: bien ubicado también en pantallas grandes (zoom) */ document.body.appendChild(st); setTimeout(() => st.remove(), 900); }, 70);
    if (entry) setTimeout(() => { try { if (!el.isConnected || !el.getBoundingClientRect().width || !document.querySelector('.ld-login, .ld-hero-mra')) return; const b = mraRect(el), x = b.left + b.width / 2, y = b.top + b.height * .6; /* v781: destello al llegar */
      const g = document.createElement('span'); g.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;pointer-events:none;z-index:60;background:radial-gradient(circle,rgba(255,255,255,.95) 0%,rgba(255,214,102,.65) 40%,rgba(255,214,102,0) 70%)`; document.body.appendChild(g); g.animate([{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(9)', opacity: 0 }], { duration: 700, easing: 'ease-out' }).onfinish = () => g.remove();
      for (let i = 0; i < 12; i++) { const q = document.createElement('i'), an = i / 12 * 6.283, d = 46 + Math.random() * 26; q.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:#FFC83D;box-shadow:0 0 8px #FFC83D;pointer-events:none;z-index:61`; document.body.appendChild(q); q.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${(Math.cos(an) * d).toFixed(1)}px,${(Math.sin(an) * d).toFixed(1)}px) scale(.3)`, opacity: 0 }], { duration: 750, easing: 'ease-out' }).onfinish = () => q.remove(); } } catch (e) { } }, Math.round(DUR * .82));
    a.onfinish = () => { clearTimeout(rocketTour.rep); /* v781: después de la entrada se queda flotando (ya no repite el vuelo cada 5 s) */ clearInterval(tr); el._fly = 0; el.style.zIndex = ''; /* v735: sin anillo al aterrizar */ };
  }
  function login() {
    try { document.body.classList.remove('ag-kids', 'ag-teens'); } catch (e) { } // v668: la página de entrada siempre en blanco (sin colores de un perfil anterior)
    app.innerHTML = `<div class="wrap pt-wrap"><div class="card pt-login">
      
      ${(() => { const lu = P.lastUser(); const vn = (lu && lu.first) || vName(); return lu && lu.first ? `<div class="pt-hello"><img class="pt-mra pt-rkt" src="mra-x-rocket2.webp?v=2" alt="Mr. Arrieta" draggable="false" data-noguide><div class="bubble">${hiGreet(vn)}</div></div>`
        : `<div class="pt-hello"><img class="pt-mra pt-rkt" src="mra-x-rocket2.webp?v=2" alt="Mr. Arrieta" draggable="false"><div class="bubble">${hiGreet(vn)}</div></div>`; })()}
      <h1>Ingresa a tu <span class="mk-pill">perfil</span></h1><p class="muted">Escribe el código que te llegó a tu correo o WhatsApp.</p>
      <input class="inp" id="cd" type="password" placeholder="Ej: ABC-123" autocapitalize="characters" autocomplete="off">
      <button class="btn k block lg" id="ok">Entrar →</button><button type="button" class="pt-fg" id="pt-fg">¿Olvidaste tu código?</button>
      <div class="pt-or"><span>¿Aún no eres estudiante?</span></div>
      <div class="pt-free"><h2>🟢 EMPIEZA GRATIS</h2>
        <p><b>Crea tu acceso gratuito y descubre tu ruta de aprendizaje.</b></p>
        <p class="muted">Realiza nuestra prueba de clasificación y explora los primeros temas de tu módulo.</p>
        <a class="btn block lg pt-wa" target="_blank" rel="noopener" href="${WA('¡Hola! 👋 Quiero EMPEZAR GRATIS en la plataforma de mrarrieta.com y descubrir mi ruta de aprendizaje. ¿Me envían mi código de acceso gratuito? 🟢')}">EMPEZAR GRATIS →</a>
        <a class="btn w block pt-insc" href="inscripcion.html">📝 Formulario de inscripción</a></div></div>
      <p class="center pt-links"><a href="recomienda.html"><b>🤝 Recomienda y gana</b></a> · <a href="reclutamiento.html">👩‍🏫 Trabaja con nosotros</a> · <a href="profesores.html">🧑‍🏫 Soy profesor</a> · <a href="administracion.html">🔐 Administración</a></p></div>`;
    landing();
    if (PAGE === 'home') { welcomeFx(); if (!window.__wfxPS) { window.__wfxPS = 1; addEventListener('pageshow', (e) => { if (e.persisted && !P.get() && $('.ld-hero')) { const el = $('.ld-hero-mra') || $('.ld-login .pt-rkt'); if (el) el._fly = 0; welcomeFx(); } }); } } // ✨ cada vez que vuelve a la entrada: estrellas + vuelo // ✨ lluvia de estrellas de bienvenida y después el vuelo de Mr. Arrieta
    const i = $('#cd'); setTimeout(() => { if (window.innerWidth > 900) i.focus(); }, 200);
    if (PAGE === 'home') { let ac = ''; try { ac = sessionStorage.getItem('mra_autocode') || ''; sessionStorage.removeItem('mra_autocode'); } catch (e) { } if (ac) { window.__famIn = (() => { try { return sessionStorage.getItem('mra_from_fam') === '1'; } catch (e) { return false; } })(); setTimeout(() => { i.value = ac; $('#ok').click(); }, 400); } }
    const bad = (msg) => { i.classList.add('wrong'); sfx('bad'); setTimeout(() => i.classList.remove('wrong'), 500); M.toast(msg || 'Código no válido 😕'); };
    const go = async () => { try { if (window.speechSynthesis) { const w = new SpeechSynthesisUtterance(' '); w.volume = 0; speechSynthesis.speak(w); } } catch (e) { } // desbloquea la voz en iPhone
      const v = i.value.trim(); if (!v) return bad('Escribe tu código 🙂');
      if (/^FAM-/i.test(v) && window.MRAC && MRAC.on) { // 👨‍👩‍👧 código de familia → panel de papás
        const b = $('#ok'); b.disabled = true; b.textContent = 'Entrando…'; const fr = await MRAC.call('famData', { fcode: v.toUpperCase() }).catch(() => null); b.disabled = false; b.textContent = 'Entrar →';
        if (fr && fr.ok) { try { sessionStorage.setItem('mra_fam_hi', '1'); localStorage.setItem('mra_fam', v.toUpperCase()); localStorage.setItem('mra_last_role', JSON.stringify({ role: 'family' })); } catch (e) { } location.href = 'familia.html'; return; }
        return bad(fr && fr.err === 'notfound' ? 'No encontramos ese código de familia. Revísalo 🙏' : 'No hay conexión con la nube. Inténtalo de nuevo.'); }
      // 1) códigos de la nube (planes Acceso gratuito / Membership / Premium)
      if (window.MRAC && MRAC.on && !codeType(v)) {
        const b = $('#ok'); b.disabled = true; b.textContent = 'Entrando…';
        const r = await MRAC.login(v); b.disabled = false; b.textContent = 'Entrar →';
        if (r.ok) { try { if (!window.__famIn) sessionStorage.removeItem('mra_from_fam'); localStorage.setItem('mra_last_role', JSON.stringify({ role: 'student' })); } catch (e) { } sfx('win'); M.confetti(1500); try { sessionStorage.removeItem('mra_back'); sessionStorage.removeItem('mra_pg'); sessionStorage.removeItem('mra_rank_open'); } catch (e) { } PG = 'top'; /* v821: al entrar siempre abre Inicio */ greetVoice(); return route('home'); }
        if (r.err === 'inactive') return bad('Tu acceso está inactivo. Escríbenos por WhatsApp 🙏');
        if (r.err === 'moved') return bad('Este código gratuito ya no funciona: al activar tu plan te enviamos un código nuevo a tu correo. Entra con ese.');
        if (r.err === 'trial_over') { b.disabled = false; return trialOver(v); }
        if (r.err === 'network' || r.err === 'offline') return bad('No hay conexión con la nube. Revisa tu internet e inténtalo de nuevo.');
        // 🔑 una sola entrada: clave de administración o código de profe
        b.disabled = true; b.textContent = 'Entrando…'; const w = await MRAC.call('who', { k: v }).catch(() => null); b.disabled = false; b.textContent = 'Entrar →';
        if (w && w.role === 'admin') { try { sessionStorage.setItem('mra_admin_key', v); localStorage.setItem('mra_last_role', JSON.stringify({ role: 'admin' })); } catch (e) { } location.href = 'administracion.html'; return; }
        if (w && w.role === 'family' && w.fcode) { try { sessionStorage.setItem('mra_fam_hi', '1'); localStorage.setItem('mra_fam', w.fcode); localStorage.setItem('mra_last_role', JSON.stringify({ role: 'family' })); } catch (e) { } location.href = 'familia.html'; return; } // 👨‍👩‍👧 código de familia → panel de papás
        if (w && w.role === 'teacher' && w.tcode) { try { sessionStorage.setItem('mra_tp_session', JSON.stringify({ tcode: w.tcode, pin: w.pin })); localStorage.setItem('mra_last_role', JSON.stringify({ role: 'teacher' })); } catch (e) { } location.href = 'profesores.html'; return; }
        return bad();
      }
      // 2) códigos guardados en config.js (modo sin nube / profes)
      const r = codeType(v); if (!r) return bad();
      const old = P.get() || {};
      P.save(Object.assign({ created: Date.now() }, old, { type: r.type, demo: !!r.demo, codeHash: M.codeHash(i.value), module: r.module || old.module || null, assignedBy: r.module ? 'admin' : (old.assignedBy || null) }));
      sfx('win'); M.confetti(1500); greetVoice(); route('home'); };
    { const go0 = go; const goX = () => { try { if (!window.__famIn) sessionStorage.removeItem('mra_obs'); } catch (e) { } return go0(); }; $('#ok').onclick = goX; i.onkeydown = e => { if (e.key === 'Enter') goX(); }; } { const fg = $('#pt-fg'); if (fg) fg.onclick = forgotCode; } // v743
    if (window.__famCode && PAGE === 'home') { /* v899 · ingreso del papá o la mamá con el código de familia ya escrito */
      const fc = window.__famCode, st = P.get(), nm = st && st.type === 'student' && st.first ? String(st.first).split(' ')[0] : '';
      const lg = i.closest('.pt-login') || document; const h = lg.querySelector('h1'), pp = h && h.nextElementSibling;
      if (h) h.innerHTML = 'Entra a tu <span class="mk-pill">Portal familiar</span>';
      if (pp) pp.innerHTML = nm ? `Renueva el plan de <b>${esc(nm)}</b> con tu código.` : 'Renueva el plan con tu código de familia.';
      i.value = fc; setTimeout(() => { i.type = 'text'; }, 700); /* el ojito se arma primero; luego el código queda visible */ $('#ok').textContent = 'Entrar al Portal familiar →';
      const fg = $('#pt-fg'); if (fg && st) { fg.textContent = nm ? `Soy ${nm} · volver a mi cuenta` : 'Volver a mi cuenta'; fg.onclick = () => { window.__famCode = ''; route('home'); }; }
      window.__goIn = true; } // v675: si el estudiante entra con su código, no hay modo lectura
  }
  function nameStep() {
    const s1 = (M.S && M.S.name) || ''; const p = P.get();
    app.innerHTML = `<div class="wrap pt-wrap"><div class="card pt-login"><div class="pt-hello">${M.mascot('pt-mra', 'smile')}<div class="bubble">Nice to meet you! 😊<small>¡Mucho gusto!</small></div></div>
      <h1>${p.first ? 'Completa tu perfil' : '¿Cómo te llamas?'}</h1><p class="muted">Así aparecerá tu nombre en tu perfil, tus reportes y tus certificados.</p>
      <label class="pt-lab">Nombre</label><input class="inp" id="f" value="${esc(s1.split(' ')[0] || '')}" autocomplete="given-name">
      <label class="pt-lab">Apellido</label><input class="inp" id="l" value="${esc(s1.split(' ').slice(1).join(' ') || p.last || '')}" autocomplete="family-name">
      ${p.type === 'staff' ? '' : `${p.type === 'student' && !p.demo ? `<label class="pt-lab">🎂 Fecha de nacimiento</label><input class="inp" id="bd" type="date" max="${P.todayISO()}" min="1930-01-01" value="${esc(p.birth || '')}">
      <small class="pt-hint">¡Queremos celebrar tu cumpleaños contigo! 🎉</small>` : ''}
      <label class="pt-lab">Correo electrónico</label><input class="inp" id="em" type="email" inputmode="email" autocomplete="email" placeholder="tucorreo@gmail.com" value="${esc(p.email || '')}">
      <small class="pt-hint">Aquí te llegan tus resultados, avisos de tus clases y tu saludo de cumpleaños.</small>`}
      <button class="btn k block lg" id="ok" style="margin-top:14px">Continuar →</button></div></div>`;
    if ($('#f').value === '' && p.first) $('#f').value = p.first;
    $('#ok').onclick = () => { const f = $('#f').value.trim(), l = $('#l').value.trim(); if (!f) return $('#f').classList.add('wrong'); if (!l) return $('#l').classList.add('wrong');
      const extra = {};
      if (p.type !== 'staff') { const bd = $('#bd') ? $('#bd').value : '', em = $('#em').value.trim();
        if ($('#bd') && (!bd || bd > P.todayISO() || bd < '1930-01-01')) { $('#bd').classList.add('wrong'); return M.toast('Escribe tu fecha de nacimiento 🎂'); }
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { $('#em').classList.add('wrong'); return M.toast('Escribe un correo válido 📧'); }
        if (bd) extra.birth = bd; extra.email = em; }
      P.save(Object.assign(p, { first: f, last: l, name: f + ' ' + l }, extra));
      if (window.MRAC && MRAC.code()) { MRAC.saveProfile(Object.assign({ first: f, last: l }, extra)); MRAC.sync(true); }
      // el nombre también se usa dentro de los módulos
      P.MODS.forEach(m => { try { const s = JSON.parse(localStorage.getItem(m.key) || 'null'); if (s) { s.name = f + ' ' + l; localStorage.setItem(m.key, JSON.stringify(s)); } } catch (e) { } });
      route('home'); };
  }
  // el acceso gratuito (3 días) terminó → invitación a inscribirse
  // 🎁 v623: botón «Inscribirme y recibir mi clase» del correo → página de la oferta con su nombre, cuenta regresiva y 1 clase de regalo (sin descuentos)
  async function offerPage(tok) {
    const r = window.MRAC ? await MRAC.call('offerInfo', { code: tok }).catch(() => null) : null;
    if (!r || !r.ok || !r.gift) return trialOver(tok, !r || !r.ok);
    window.__buyCode = tok; const PLx = (window.MRPLANS && MRPLANS.PL) || {}, fmt = (window.MRPLANS && MRPLANS.fmt) || String, nm = esc(r.first || '');
    const rows = [['membership', 'Plataforma', 'Toda la plataforma + 1 clase de regalo', 'monitor'], ['pb', 'Premium · Crea tu plan', 'Tú eliges de 4 a 20 clases al mes + 1 de regalo', 'crown']].filter(x => x[0] === 'pb' || PLx[x[0]]); // v626
    const m = M.modal(`<div class="of-c"><span class="of-bd">${MRI('gift')}1 CLASE DE REGALO · SOLO HOY</span><h3>${nm ? nm + ', sigue' : 'Sigue'} aprendiendo</h3><p>Tu progreso está guardado. Inscríbete hoy en cualquier plan y te regalamos <b>1 clase de 50 minutos con profe</b>. Se agrega sola.</p><div class="of-tm" id="of-tm"></div></div>
      <div class="of-pl">${rows.map(([k, t, d, ic], i) => { const n = k === 'pb' ? (PLx.premium || {}).n : PLx[k].n; return `<button type="button" class="of-r${i === 1 ? ' best' : ''}" data-k="${k}"><span class="of-ic">${MRI(ic)}</span><span class="of-t"><b>${t}</b><small>${d}</small></span><span class="of-p"><b>${k === 'pb' ? 'desde ' : ''}${fmt(n)} COP</b><small>al mes</small></span></button>`; }).join('')}</div>
      <p class="of-f">Un toque → Mercado Pago (tarjeta, PSE, Nequi o Daviplata) → tu plan se activa al instante.</p>`, { x: true }); m.classList.add('of-m');
    const off = (r.now || Date.now()) - Date.now(), tm = m.querySelector('#of-tm');
    const tick = () => { if (!tm.isConnected) return clearInterval(iv); const left = Math.max(0, r.end - (Date.now() + off)); const H = Math.floor(left / 36e5), Mi = Math.floor(left % 36e5 / 6e4), Se = Math.floor(left % 6e4 / 1e3); tm.innerHTML = [[H, 'horas'], [Mi, 'min'], [Se, 'seg']].map(([v, l]) => `<div><b>${String(v).padStart(2, '0')}</b><small>${l}</small></div>`).join(''); if (!left) { clearInterval(iv); m.remove(); trialOver(tok, true); } };
    const iv = setInterval(tick, 1000); tick();
    m.querySelectorAll('.of-r').forEach(b => b.onclick = () => { m.remove(); if (b.dataset.k === 'pb') { const mm = M.modal(`<h3 class="center">${MRI('crown')} Crea tu plan Premium</h3><div class="lp-pg pl-in n1">${MRPLANS.pbCard({ mode: 'buy', n0: 8 })}</div>`, { x: true }); return; } window.MRBUY && MRBUY.plan(b.dataset.k); }); // v626
  }
  /* v791 · resumen corto debajo de los planes (ventana de renovar / acceso gratuito terminado y «Mi plan»). La de «Ver planes» de la página de entrada no cambia. */
  function planCompact(m) { try { if (!m || m.querySelector('.pl-cmp')) return; const tr = m.querySelector('.pv-tr'); if (!tr) return;
    const wa = [...m.querySelectorAll('a')].find((a) => /Dudas/.test(a.textContent)); const href = wa ? wa.getAttribute('href') : 'https://wa.me/573017810841';
    tr.insertAdjacentHTML('beforebegin', `<div class="pl-cmp"><div class="pl-cmp-r"><span><i></i>Sin permanencia</span><span><i></i>Progreso guardado</span><span><i></i>Profes licenciados</span></div><p>Pagas con tarjeta, PSE, Nequi o Daviplata · se activa solo</p><p class="pl-cmp-l"><a href="politica.html" target="_blank" rel="noopener">Política de reservas</a> · <a class="pl-cmp-wa" href="${href}" target="_blank" rel="noopener">¿Dudas? WhatsApp</a></p></div>`);
    m.querySelectorAll('.pv-tr,.pl-note').forEach((e) => e.remove()); if (wa) { const pp = wa.closest('p'); (pp && !pp.closest('.pl-cmp') ? pp : wa).remove(); } } catch (e) { } }
  function trialOver(code, generic) {
    window.__buyCode = code || ''; // permite pagar desde aquí aunque el acceso gratuito haya terminado
    const PL = window.MRPLANS;
    M.modal(`<div class="center"><div class="to-ic">${MRI('gift')}</div><h3>${generic ? 'Elige tu plan' : 'Tu acceso gratuito terminó'}</h3><p>${generic ? 'Paga con tarjeta, PSE, Nequi o Daviplata y tu plan se activa solo en tu perfil.' : 'Gracias por conocer <b>mrarrieta.com</b>. Tu progreso está guardado: <b>elige tu plan</b> y continúa justo donde lo dejaste.'}</p></div>
      ${PL ? PL.cards('free') : ''}
      ${PL && PL.payInfo ? PL.payInfo() : ''}`, { x: true });
    planCompact([...document.querySelectorAll('.modal')].pop());
    toFit();
    if (code && window.MRAC) MRAC.call('myCoupon', { code }).then(r => { if (!r || !r.gift) return; const m = [...document.querySelectorAll('.modal')].pop(); const h3 = m && m.querySelector('h3'); if (h3) h3.insertAdjacentHTML('afterend', `<p class="to-offer">${MRI('gift')} <span><b>${esc(r.why || 'Tienes 1 clase de regalo')}</b>. Es una clase de 50 minutos con profe y se agrega sola al pagar.</span></p>`); }).catch(() => { }); // 🎁 v623: clase de regalo
  }
  // v716 · En PC la ventana de planes cabe completa en la pantalla (cualquier alto o zoom del navegador): si no cabe, se reduce un poco entera
  function toFit() {
    const go = () => { const c = [...document.querySelectorAll('.modal .card')].find(x => x.querySelector('.to-pay')); if (!c) { removeEventListener('resize', go); return; }
      c.style.zoom = ''; c.style.removeProperty('max-height'); c.style.removeProperty('overflow');
      if (innerWidth < 900) { // v717 · celular: si aún no cabe, se reduce un poco entera (sin tocar los bordes)
        for (let i = 0; i < 3; i++) { const z = parseFloat(c.style.zoom) || 1, need = c.offsetHeight * z, av = innerHeight - 40; if (need <= av + 1) break; c.style.zoom = Math.max(0.6, z * av / need).toFixed(3); }
        return; }
      c.style.zoom = '0.85'; c.style.setProperty('max-height', 'none', 'important'); c.style.setProperty('overflow', 'visible', 'important'); // en PC la ventana va más pequeña y entera
      for (let i = 0; i < 3; i++) { const z = parseFloat(c.style.zoom) || 1, need = c.scrollHeight * z, av = innerHeight - 48; if (need <= av + 1) break; c.style.zoom = Math.max(0.55, z * av / need).toFixed(3); } };
    go(); setTimeout(go, 400); setTimeout(go, 1500); addEventListener('resize', go);
  }
  // v720 · celular: el formulario «Prueba gratis 3 días» cabe completo en pantallas pequeñas (se reduce un poco entero, nunca bajo la barra de abajo)
  function tfFit(m) {
    const go = () => { const c = m && m.querySelector('.card'); if (!c || !c.isConnected) { removeEventListener('resize', go); return; } c.style.zoom = ''; if (innerWidth >= 900) return;
      for (let i = 0; i < 3; i++) { const z = parseFloat(c.style.zoom) || 1, need = c.offsetHeight * z, av = innerHeight - 32; if (need <= av + 1) break; c.style.zoom = Math.max(0.6, z * av / need).toFixed(3); } };
    go(); setTimeout(go, 300); addEventListener('resize', go); if (m) m.addEventListener('click', () => setTimeout(go, 60));
  }
  function logout() {
    const m = M.modal(`<h3>¿Salir de tu perfil?</h3><p class="muted">Tu progreso queda guardado${window.MRAC && MRAC.code() ? ' en la nube: puedes continuar desde cualquier dispositivo' : ' en este dispositivo'}. Para volver a entrar necesitarás tu código.</p><div class="row"><button class="btn k" id="y">Sí, salir</button><button class="btn w" id="n">Cancelar</button></div>`, { x: true });
    $('#n', m).onclick = () => m.remove(); $('#y', m).onclick = async () => { const cur = P.get(); if (window.MRAC && MRAC.code()) { $('#y', m).disabled = true; $('#y', m).textContent = 'Guardando…'; const ok = await (MRAC.signOut ? MRAC.signOut() : MRAC.sync(true)); if (!ok) { $('#y', m).disabled = false; $('#y', m).textContent = 'Sí, salir'; M.toast('No se pudo guardar en la nube. Revisa tu internet e inténtalo de nuevo.'); return; } } m.remove(); if (cur && cur.first) P.save(cur); P.clear(); try { sessionStorage.removeItem('mra_me_cache'); sessionStorage.removeItem('mra_pg'); sessionStorage.removeItem('mra_rank_open'); } catch (e) { } try { window.__mraWiped = true; location.replace('index.html?out=' + Date.now()); } catch (e) { route('home'); } };
  }

  /* ---------- perfil ---------- */
  /* ---------- 🧭 v383: guía del primer día (todas las edades) — en el perfil, hasta terminar la lección 1 ---------- */
  const gK = (k) => k + '_' + (((window.MRAC && MRAC.code && MRAC.code()) || (P.get() || {}).code || '') + '').toUpperCase(); // marcas de la guía por estudiante (no por dispositivo)
  let PG = (() => { try { return sessionStorage.getItem('mra_pg') || 'top'; } catch (e) { return 'top'; } })(); // 📄 página del perfil abierta
  const G1K = 'mra_g1done_v1';
  const g1Today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const g1Total = () => { try { return P.MODS.reduce((t, m) => t + (P.progress(m.id).done || 0), 0); } catch (e) { return 0; } };
  const GSV = { target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>', pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/>', play: '<path d="M8 5v14l11-7z"/>', ck: '<path d="M5 12.5 10 17l9-10"/>', cal: '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', vol: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/>' };
  const gi = (k) => `<svg class="g1-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GSV[k]}</svg>`;
  function firstDay(p, a, ag) { // ag: 'kids' | 'teens' | 'adult' · pasos: objetivo → nivel → lección 1 → (Premium) clase en vivo
    const placed = !!p.module, url = a && a.ready ? a.url : (P.isTrial() && P.trialMod() ? P.trialMod().url : '');
    if (placed && !url) return '';
    const prem = !!P.plan().premium, nv = P.plan().eff === 'premium' ? ((window.MRPLANS && MRPLANS.pnum(P.plan().plan)) || 4) : 4;
    const nm = esc(P.look().nick || p.first || ''), lvl = a ? esc(a.name + (a.lv ? ' · ' + a.lv : '')) : '';
    const GL = window.MRGOAL, gk = GL ? GL.get() : null, hasG = !GL || !!gk, gname = gk && GL.G[gk.k] ? esc(GL.G[gk.k].short) : '';
    const S0 = GL ? { st: gk ? 'ok' : 'on', b: 'Elige tu objetivo', s: gk ? 'Listo · ' + gname : ag === 'kids' ? 'Un toque · ¡muy rápido!' : 'Un toque · menos de 20 segundos', btn: gk ? '' : `<button class="g1-go" data-goal>${gi('target')}${ag === 'kids' ? '¡Elegir!' : 'Elegir'}</button>` } : null;
    const S1 = { st: placed ? 'ok' : hasG ? 'on' : 'off', b: 'Descubre tu nivel', s: placed ? 'Listo · ' + lvl + (P.isTrial() ? ' · <a href="#" class="g1-chl" data-chlvl>Cambiar</a>' : '') : ag === 'kids' ? 'Un juego de preguntas · 10 min' : 'Prueba corta · unos 10 minutos', btn: !placed && hasG ? `<button class="g1-go" id="pt">${gi(ag === 'kids' ? 'play' : 'pen')}${ag === 'kids' ? '¡Vamos!' : 'Empezar'}</button>` : '' };
    const S2 = { st: placed ? 'on' : 'off', b: ag === 'kids' ? 'Tu primera lección' : 'Empieza tu ruta', s: 'Lección 1 · 15 min', btn: placed ? `<a class="g1-go" href="${url}">${gi('play')}${ag === 'kids' ? '¡Empezar!' : ag === 'teens' ? 'Empezar' : 'Empezar lección 1'}</a>` : '' };
    let bk = false, bkTxt = 'Listo · clase reservada'; try { const bv = localStorage.getItem(gK('mra_g1book_v1')); bk = !!bv; const bj = bv && bv.charAt(0) === '{' ? JSON.parse(bv) : null; if (bj && bj.d) bkTxt = 'Reservada · ' + new Date(bj.d + 'T12:00:00').toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '').replace(',', '') + ' · ' + fmtT(bj.t) + (bj.n ? ' · ' + (bj.ti ? bj.ti + ' ' : '') + bj.n : ''); } catch (e) { } /* v872: el paso 4 muestra día, hora y profe */
    const fcg = !prem && !!P.plan().fc; // 🎁 v603: clase gratis
    const S3 = fcg ? (bk ? { st: 'ok', b: 'Reserva tu clase gratis con un profe', tag: 'EN VIVO', s: bkTxt, btn: '' } : { st: placed ? 'alt' : 'off', b: 'Reserva tu clase gratis con un profe', tag: 'EN VIVO', s: '50 minutos · uno a uno con un profe real', btn: placed ? `<button class="g1-go g1-go2" data-g1act="book">${gi('cal')}Reservar</button>` : '' }) : prem && bk ? { st: 'ok', b: 'Reserva tu clase con un profe', tag: 'EN VIVO', s: bkTxt, btn: '' } : prem ? { st: placed ? 'alt' : 'off', b: 'Reserva tu clase con un profe', tag: 'EN VIVO', s: `Tienes ${nv} este mes · desde mañana`, btn: placed ? `<button class="g1-go g1-go2" data-g1act="book">${gi('cal')}Reservar</button>` : '' } : null;
    const steps = [S0, S1, S2, S3].filter(Boolean); steps.forEach((x, i) => x.k = i + 1);
    try { localStorage.setItem(gK('mra_g1seen_v1'), '1'); } catch (e) { }
    const n = steps.length, done = steps.filter(x => x.st === 'ok').length, base = steps.filter(x => !x.tag).length; // estrellas Kids: pasos sin la clase en vivo
    const stage = placed ? 2 : GL && gk ? 1 : 0; // 0: nada · 1: objetivo listo · 2: nivel listo
    const AS = [`Solo ${n} pasos para empezar`, `Objetivo: <b>${gname}</b>`, `Tu nivel: <b>${lvl}</b>${P.isTrial() ? '<a href="#" class="g1-chlb" data-chlvl><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>Cambiar mi nivel</a>' : ''}`][stage];
    /* v820 · primer día igual en las 3 edades: cuadro azul con el personaje del perfil (llega suave + destello + flota), textos a la derecha, pasos compactos y todo a la vista */
    const ZC = { adult: 'mra-x-plane-red.webp', teens: 'mra-x-rocket.webp', kids: 'mra-x-balloon1.webp' }[ag], ZK = { adult: 'Tu primer día', teens: 'Misión de inicio', kids: 'Tu aventura de inicio' }[ag], ZH = { adult: `Hola, ${nm}`, teens: `Hey, ${nm}`, kids: `¡Hola, ${nm}!` }[ag];
    const zst = ag === 'kids' ? `<span class="zd-stars">${[0, 1, 2].map(i => `<i class="${i < Math.min(done, base) ? 'on' : ''}">★</i>`).join('')}</span>` : '';
    const zrow = (x) => `<div class="zd-r ${x.st === 'ok' ? 'ok' : x.st === 'on' ? 'on' : 'off'}"><span class="zd-n">${x.st === 'ok' ? gi('ck') : x.k}</span><div class="zd-t"><b>${x.b}${x.tag ? `<em>${x.tag}</em>` : ''}</b><small>${x.s}</small></div>${x.btn ? '<span class="zd-b">' + x.btn + '</span>' : ''}</div>`;
    return `<div class="card g1 zd-card"><div class="zd zd-${ag}"><img class="zd-chr" src="${ZC}" alt="Mr. Arrieta" onload="this.classList.add('go')"><div class="zd-tx"><span class="zd-k">${ZK}</span><h2>${ZH}</h2><p>${AS}</p></div></div>
      <div class="zd-pg"><span>${done} de ${n} listos</span><i><u style="width:${Math.round(done / n * 100)}%"></u></i>${zst}</div><div class="zd-list">${steps.map(zrow).join('')}</div></div>`;
  }
  // 👩‍🏫 v839: 3 fotos reales de profes, al azar (de la lista de profes de la página de entrada)
  function fx3() { try { const L = (window.MRPROFES || []).filter(x => x && x.img && !/^data:/.test(x.img)).slice().sort(() => Math.random() - .5).slice(0, 3); return L.length ? `<span class="fx3" aria-hidden="true">${L.map(x => `<img src="${esc(x.img)}" alt="" loading="lazy">`).join('')}</span>` : ''; } catch (e) { return ''; } }
  function firstDayDone(ag) { // el día que termina la lección 1: mensaje de cierre (luego desaparece)
    if (g1Total() !== 1) return ''; { let mx = 0; ['mra_m1_progress_v1', 'mra_m2_progress_v1', 'mra_m3_progress_v1', 'mra_m4_progress_v1'].forEach(k => { try { const s = JSON.parse(localStorage.getItem(k) || 'null'); const pt = (s && s.parts) || {}; Object.keys(pt).forEach(i => { const a = +((pt[i] || {}).at) || 0; if (a > mx) mx = a; }); } catch (e) { } }); if (mx && new Date(mx).toDateString() !== new Date().toDateString()) return ''; } // v891: solo con 1 lección terminada (nunca al entrar desde otro celular con más lecciones)
    let d = null; try { if (!localStorage.getItem(gK('mra_g1seen_v1'))) return ''; d = localStorage.getItem(gK(G1K)); if (!d) { d = g1Today(); localStorage.setItem(gK(G1K), d); } } catch (e) { return ''; }
    if (d !== g1Today()) return '';
    const t = ag === 'teens' ? 'Misión de inicio completa' : ag === 'kids' ? '¡Empezaste tu aventura!' : '¡Ya empezaste tu ruta!';
    return `<div class="g1-done g1-done-${ag}">${gi('ck')}<div><b>${t}</b><small>${ag === 'kids' ? 'Ganaste tus estrellas de inicio. ¡Sigue con la próxima lección!' : 'Tu siguiente lección te espera abajo. Puedes seguir hoy mismo, sin límite por día.'}</small></div>${ag === 'kids' ? '<button class="g1-spk" data-kg="kg3">' + gi('vol') + 'Escuchar</button>' : ''}</div>`;
  }
  function home() {
    { let pk = null; try { pk = sessionStorage.getItem('mra_lvl_pick'); } catch (e) { } const p0 = P.get(); // v648: nivel elegido al crear la prueba gratis
      if (pk && p0 && p0.type !== 'staff') { try { sessionStorage.removeItem('mra_lvl_pick'); } catch (e) { } if (pk === 'test') { if (!p0.module) return route('placement'); } else if (!p0.module && +pk) { P.setPlacement(+pk, { by: 'self' }); try { window.MRAC && MRAC.sync && MRAC.sync(true); } catch (e) { } } } }
    const p = P.get(); const a = P.assigned(); const staff = p.type === 'staff', trial = P.isTrial();
    const ini = ((p.first || '?')[0] + (p.last || '')[0]).toUpperCase();
    const pst = window.MRAPLACE ? MRAPLACE.status() : { attempts: 0, max: 2 };
    const pl = p.placement;
    const hr = new Date().getHours(); const back = P.isBack(); const greet = back ? 'Welcome back' : 'Welcome'; /* v820: la primera vez «Welcome», al volver «Welcome back» */
    const newbie = !p.module && !staff; // estudiante nuevo: solo la prueba de clasificación
    /* v893 · estudiante gratis: su clase gratis arriba en «Clases» y su ruta A1 → B2 en «Módulos» */
    const fcHero = () => { try { const pl0 = P.plan(); if (staff || pl0.premium || !pl0.fc) return ''; let bk = false, bt = ''; try { const bv = localStorage.getItem(gK('mra_g1book_v1')); bk = !!bv; const bj = bv && bv.charAt(0) === '{' ? JSON.parse(bv) : null; if (bj && bj.d) bt = new Date(bj.d + 'T12:00:00').toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '') + ' · ' + fmtT(bj.t) + (bj.n ? ' · ' + (bj.ti ? bj.ti + ' ' : '') + bj.n : ''); } catch (e) { }
      const placed = !!p.module;
      return `<div class="fch"><div class="fch-ic">${MRI('gift')}</div><h3>Tu clase gratis con un profe</h3>${bk ? `<p>Ya la reservaste${bt ? ': <b>' + esc(bt) + '</b>' : ''}. Entras desde «Mis próximas clases».</p>` : `<p>50 minutos, uno a uno y en vivo. Hablas inglés desde el primer minuto.</p><div class="fch-s"><div><b>1</b>Reservas día y hora</div><div><b>2</b>La confirmas con un toque</div><div><b>3</b>Entras desde aquí</div></div>${placed ? `<button class="fch-b" data-g1act="book">Reservar mi clase gratis</button>` : `<p class="fch-w">Primero haz tu prueba de clasificación en «Inicio» (10 minutos) y luego reservas aquí.</p>`}<p class="fch-n" hidden></p>`}</div>`; } catch (e) { return ''; } };
    const freeRoute = () => { if (!newbie || !P.isTrial()) return ''; const L = [['A1', 'Módulo 1', '3 temas gratis', 1], ['A2', 'Módulo 2', 'Con tu plan'], ['B1', 'Módulo 3', 'Con tu plan'], ['B2', 'Módulo 4', 'Con tu plan']];
      return `<div class="frt"><h3>Tu ruta de inglés</h3><p>De principiante a conversar con seguridad.</p><div class="frt-g">${L.map(x => `<div class="${x[3] ? 'on' : ''}">${MRI(x[3] ? 'unlock' : 'lock')}<b>${x[1]} · ${x[0]}</b><span>${x[2]}</span></div>`).join('')}</div><button class="frt-b" data-plans>Ver planes</button></div>`; };
    let main = '';
    if (!p.module && !staff) {
      main = `<div class="card pt-step"><div class="pt-stepn">1</div><div><span class="lbl">Primer paso</span><h2>Toma tu prueba de clasificación</h2>
        <p>Solo <b>10 minutos</b>. Se adapta a tu nivel y al terminar empiezas de una vez tu ruta de aprendizaje.</p>
        <p class="muted">⏱ Unos 10 minutos · puedes repetirla de inmediato una vez; después, cada 12 horas${pst.inProgress ? ' · <b>Tienes una prueba en progreso</b>' : ''}</p>
        <button class="btn k lg" id="pt">📝 ${pst.inProgress ? 'Continuar' : 'Tomar'} mi prueba de clasificación</button></div><img class="pt-step-plane" src="mra-x-plane-red.webp" alt="Mr. Arrieta"></div>`;
    } else if (a && P.isExpired()) {
      const minorX = () => { try { const q = P.get() || {}; return q.age != null && q.age < 18; } catch (e) { return false; } };
      main = `<div class="card pt-mymod pt-exp"><div class="pt-mymod-img" style="background-image:url('${U(a.img)}')"><span>🔒</span></div><div><span class="lbl">⏰ Plan vencido</span>
        <h2>Tu contenido está bloqueado</h2><p>Tu plan venció el <b>${esc(new Date(P.plan().end + 'T00:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' }))}</b>. Tus módulos, juegos y lecciones quedan bloqueados hasta que renueves.</p>
        ${minorX() ? `<p class="muted">Tranquilo: tu progreso está guardado. Pídele a tu acudiente que renueve tu plan: le llega un correo y lo paga desde su <b>Portal familiar</b>. Sigues justo donde ibas.</p>
        <a class="btn k block pt-exb" href="#" data-plans>Pedirle a mi acudiente que renueve</a>` : `<p class="muted">Tranquilo: tu progreso está guardado. Paga con <b>tarjeta, PSE, Nequi o Daviplata</b> y se desbloquea al instante. Sigues justo donde ibas.</p>
        <a class="btn k block pt-exb" href="#" data-plans>Renovar mi plan</a>`}</div></div>`; /* v811: botón con los colores de la escuela · menores: se lo piden a su acudiente */
    } else if (a && a.ready && !staff) {
      const pr = P.progress(a.id), tot = trial ? 6 : a.classes; // 🎁 v603: 3 temas gratis
      main = `<div class="card pt-mymod db-hero ad-hero"><div class="db-hero-tx"><span class="ad-k">${pr.done ? 'Tu siguiente paso' : 'Empieza tu ruta'}</span>
        <h2>${esc(a.name)} · ${esc(a.lv || a.id)}</h2>
        <p class="db-sub">${esc(String(a.es || '').replace(/\s*\([^)]*\)\s*$/, ''))} · ${pr.done} de ${trial ? ((P.trialFreeIn ? P.trialFreeIn(a.id) : 3) * 2) + ' lecciones gratis' : tot + ' lecciones'}${a.n > (p.module || 1) ? '<span class="ad-sub2">¡Avanzaste de módulo!</span>' : ''}</p>
        <div class="db-bar"><i style="width:${pr.pct}%"></i></div><small class="ad-pct">${pr.pct} % de tu módulo</small>
        <div class="db-hero-b"><a class="btn db-wbtn" href="${a.url}">${pr.done ? 'Continuar mi ruta' : 'Empezar mi ruta'} →</a><button class="ad-lnk" id="pt3"${trial ? ' data-chlvl' : ''}>¿Cambiar de nivel?</button></div></div>
        <div class="ad-plane"><img src="mra-x-plane-red.webp" alt="Mr. Arrieta"><i></i></div></div>`; // v609: banner de adultos sobrio con la avioneta flotando
      /* v775: sin «Inglés de la vida real» en Inicio (pedido de John) */
    } else if (a) {
      const ready = a && a.ready;
      main = `<div class="card pt-mymod">${a ? `<div class="pt-mymod-img" style="background-image:url('${U(a.img)}')"><span>${a.n}</span></div>` : ''}<div><span class="lbl">${staff ? 'Modo profe' : '🧭 Tu ruta de aprendizaje'}</span>
        <h2>${staff ? 'Todos los módulos abiertos para revisión' : `<small class="pt-here">📍 Estás aquí</small>${esc(a.name)} · ${esc(a.es)}`}</h2>
        ${a ? `<p class="muted">${pl && p.assignedBy !== 'admin' ? `Tu ruta se creó con tu prueba de clasificación (${new Date(pl.date).toLocaleDateString('es-CO')}).` : 'Tu ruta fue asignada por administración.'}${a.n > (p.module || 1) ? ' ¡Avanzaste en tu ruta al aprobar el módulo anterior! 🎉' : ''}</p>` : ''}
        ${a && ready ? `<div class="pt-bar"><i style="width:${P.progress(a.id).pct}%"></i></div><p class="muted" style="margin:4px 0 10px">${P.progress(a.id).done} de ${trial ? '6 lecciones de tu acceso gratuito' : a.classes + ' lecciones'} completadas</p><a class="btn k lg" href="${a.url}">▶ ${P.progress(a.id).done ? 'Continuar' : 'Empezar'} mi ruta</a>` : ''}
        ${a && !ready && trial && P.trialMod() ? `<p class="pt-soon">🚧 Tu ${esc(a.name)} se está terminando de construir. Mientras tanto, usa tu acceso gratuito con los 3 primeros temas del <b>${esc(P.trialMod().name)}</b>.</p><a class="btn k lg" href="${P.trialMod().url}">▶ Entrar con mi acceso gratuito</a>` : ''}
        ${a && !staff ? `<p style="margin:12px 0 0"><button class="btn w sm" id="pt3">🔁 ¿No estás a gusto con tu nivel?</button></p>` : ''}
        ${a && !ready && !trial ? `<p class="pt-soon">🚧 Tu ${esc(a.name)} se está terminando de construir. ¡Muy pronto estará listo! Mientras tanto puedes repasar los módulos anteriores.</p>` : ''}</div></div>`;
    }
    try { window.MRAGEIMG_apply && MRAGEIMG_apply(); } catch (e) { }
    const kids = !staff && window.MRKIDS && MRKIDS.on(); document.body.classList.toggle('ag-kids', !!kids); // 🎈 perfil Kids (9 a 11 años)
    let kidsX = '';
    if (kids && a && a.ready && !P.isExpired()) { main = MRKIDS.hero(p, a, P.look().nick || p.first || ''); /* v775: sin «Mis 3 palabras de la semana» */ kidsX = MRKIDS.medals(a); } // v711: sin «Camino de aventura» (pedido de John)
    else if (kids && newbie) main = main.replace('mra-x-plane-red.webp', 'mra-x-balloon1.webp');
    const teens = !staff && !kids && window.MRTEENS && MRTEENS.on(); document.body.classList.toggle('ag-teens', !!teens); // 🚀 perfil Teens (12 a 17 años)
    const adult = !staff && !kids && !teens; document.body.classList.toggle('ag-adult', adult); // v609: perfil de adultos sobrio y premium
    if (teens && a && a.ready && !P.isExpired()) { main = MRTEENS.hero(p, a, P.look().nick || p.first || ''); /* v775: sin «Inglés de la vida real» */ }
    else if (teens && newbie) main = main.replace('mra-x-plane-red.webp', 'mra-x-rocket.webp');
    const g1ag = kids ? 'kids' : teens ? 'teens' : 'adult'; let g1on = false;
    if (!staff && !P.isExpired()) { const tdn = g1Total(); // 🧭 v383: guía del primer día
      if (!tdn) { const g = firstDay(p, a, g1ag); if (g) { main = g; g1on = true; } }
      else main = firstDayDone(g1ag) + main; }
    const curMod = a && a.ready && !staff ? P.progress(a.id) : null;
    const plNow = P.plan(); const plName = staff ? 'Profesor' : P.isExpired() ? 'Plan vencido' : plNow.grace ? 'Días de gracia' : ({ free: 'Acceso gratuito', membership: 'Plataforma', premium: 'Premium' }[plNow.eff] || 'Acceso gratuito');
    const plIc = staff ? 'user' : P.isExpired() || plNow.grace ? 'clock' : plNow.eff === 'premium' ? 'crown' : ({ free: 'gift', membership: 'monitor', premium: 'crown' }[plNow.eff] || 'gift');
    const pct = curMod ? curMod.pct : 0;
    const side = `<aside class="db-side card">
        <div class="db-me"><button class="pt-avwrap" id="me-av" title="Personaliza tu foto">${P.avHTML('pt-av')}<i class="pt-pen">✏️</i></button>
          <div class="db-me-tx"><span class="db-greet">${greet}!</span><h2>${esc(P.look().nick || p.first)} ${esc(p.last || '')}</h2><span class="db-chip ${plNow.eff}">${MRI(plIc)} ${plName}</span>${!staff && window.MRGOAL ? MRGOAL.lineHTML() : ''}${plNow.grace ? `<small class="muted">Venció el ${fmtD(plNow.end, { day: 'numeric', month: 'long', year: 'numeric' })}</small>` : plNow.end && plNow.paid && !P.isExpired() ? `<small class="muted">Activo hasta el ${fmtD(plNow.end, { day: 'numeric', month: 'long', year: 'numeric' })}</small>` : ''}</div></div>
        ${curMod ? `<div class="db-ring" style="--p:${pct}"><div><b>${pct}%</b><small>de tu módulo</small></div></div><small class="muted db-modtx">${esc(a.name)} · ${esc(a.lv || a.id)} · ${curMod.done} de ${trial ? 6 : a.classes} lecciones</small>${!staff && window.MRGOAL ? MRGOAL.cardHTML(pct) : ''}` : staff ? '' : `<div class="db-ring" style="--p:0"><div><b>0%</b><small>tu progreso</small></div></div><small class="muted db-modtx">Empieza con tu prueba de clasificación</small>`}
        <nav class="db-qa">${staff ? '' : `<button class="btn w" id="pt-plans">${MRI('crown')} Cambiar de plan</button>`}${!staff && P.plan().cls ? `<button class="btn w" data-go="#pt-live">${MRI('calendar')} Mi plan</button>` : ''}${!staff && P.plan().premium ? `<button class="btn w pt-polb">${MRI('file')} Política de reservas</button>` : ''}<button class="btn w" id="me-go2">${MRI('user')} Personalizar perfil</button>${staff ? '' : `<button class="btn w" id="pt-pass">${MRI('unlock')} Cambiar mi código</button>`}</nav><nav class="db-pgnav">${['top', 'learn', 'cls', 'me'].filter(k => k === 'top' || k === 'learn' || k === 'me' || (k === 'cls' && !staff && P.plan().cls)).map(k => `<button data-pg="${k}">${MRI({ top: 'compass', learn: 'book', cls: 'video', me: 'user' }[k])}<span>${{ top: 'Inicio', learn: 'Mis clases', cls: 'Mi plan', me: 'Mi cuenta' }[k]}</span></button>`).join('')}${staff ? '' : `<button data-pg="av"><svg class="mri" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg><span>Avisos</span></button>`}</nav></aside>`; /* 🔔 v891 */
    const prem = !staff && P.plan().cls; // 🎁 v603: la clase gratis también ve «Clases»
    const MENU = { // 📂 todo el perfil organizado en 3 grupos
      learn: ['💻', 'Mis clases', [['route', 'ib', '🧭', 'Mi ruta de aprendizaje', 'Módulos, lecciones y progreso']].concat(p && p.module && !staff ? [] : [['place', 'ib2', '📝', 'Prueba de clasificación', 'Ubica tu nivel']])] /* v917: «Mis apuntes» y «Cambiar mi nivel» ya están en Inicio */,
      cls: ['🧑‍🏫', 'Mi plan', [['extra', 'ib5', '➕', 'Comprar más clases', 'Se suman a tu saldo'], ['pays', 'ib4', '🧾', 'Mis pagos', 'Lo que pagaste y tus comprobantes'], ['chat', 'ib4', '💬', 'Chat con mi profe', 'Escríbele en vivo']]], /* v914: «Mi plan» · se reserva desde cada tema en «Mis clases» */
      me: ['👤', 'Mi cuenta', [].concat(staff ? [] : [['plan', 'ib', '👑', 'Cambiar de plan', 'Planes y renovación'], ['pays', 'ib4', '🧾', 'Mis pagos', 'Tus comprobantes de pago']], [['perso', 'ib5', '🎨', 'Personalizar perfil', 'Tu foto o tu Mr. Arrieta']], staff ? [] : [['mail', 'ib4', '✉️', 'Mi correo', 'Donde te llegan los avisos']], staff ? [] : [['pass', 'ib3', '🔑', 'Cambiar mi código', 'Tu clave de acceso'], ['ref', 'ib4', '🎁', 'Invitar a un amigo', 'Gana clases o días']], [['polac', 'ib6', '📌', 'Políticas y acuerdos', staff ? 'Reservas y cancelaciones' : P.plan().paid ? 'Reservas, mi acuerdo y privacidad' : 'Reservas y privacidad'], ['tuts', 'ib', '🎬', 'Videos tutoriales', 'Aprende a usar la plataforma']])],
    };
    if (!prem) delete MENU.cls;
    if (prem && !P.plan().premium && MENU.cls) MENU.cls[2] = MENU.cls[2].filter(x => x[0] !== 'extra'); // 🎁 v603: clase gratis: sin «Comprar más clases»
    if (newbie) MENU.learn[2] = MENU.learn[2].filter(x => x[0] === 'place' || x[0] === 'games').reverse(); // recién llegado: primero la prueba de clasificación
    // 📄 v390: el perfil se divide en páginas (Inicio · Módulos · Clases · Cuenta)
    const PGI = { top: 'compass', learn: 'book', cls: 'video', me: 'user' };
    const RIC = { games: 'game', notes: 'pen', place: 'file', book: 'calendar', next: 'clock', extra: 'plus', hist: 'book', claim: 'flag', chat: 'chat', plan: 'crown', pays: 'receipt', perso: 'user', mail: 'mail', pass: 'unlock', ref: 'gift', agree: 'file', pol: 'clip', polac: 'clip', tour: 'compass', priv: 'shield', tuts: 'video' };
    const pgRows = (k) => { if (!MENU[k]) return ''; const it = MENU[k][2].filter(x => x[0] !== 'route'); return it.length ? `<div class="card pg-rows">${it.map(([id, , , b, sm]) => `<button class="pg-row" data-act="${id}"><i>${MRI(RIC[id] || 'chev')}</i><span><b>${b}</b><small>${sm}</small></span>${MRI('chev', 'pg-ar')}</button>`).join('')}</div>` : ''; };
    const PGN = { top: 'Inicio', learn: 'Mis clases', cls: 'Mi plan', me: 'Mi cuenta' };
    const ddHTML = (k) => { const [ic, t, items] = MENU[k]; return `<div class="sd-dd" data-k="${k}"><button class="sd-ddb">${ic} ${t} <span class="car">▾</span></button><div class="sd-ddm">${items.map(([id, cl, i2, b, sm]) => `<button class="sd-mi" data-act="${id}"><i class="${cl}">${i2}</i><span><b>${b}</b><small>${sm}</small></span></button>`).join('')}</div></div>`; };
    app.innerHTML = `<div class="wrap db">${side}<div class="db-main">
      <section class="pg" data-pgk="top">
      ${upBanner()}

      ${birthdayBanner()}
      ${adult && !newbie ? `<div class="ad-hi"><div><small>${(s0 => s0[0].toUpperCase() + s0.slice(1))(new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }))}</small><h1>${esc(greet)}, <span class="mk-pill">${esc(P.look().nick || p.first || '')}</span></h1></div><span class="ad-plan">${MRI(plIc)} ${esc(plName.replace(' clases', ''))}</span></div>` : !staff && !newbie ? `<div class="kt-hi"><small>${(s0 => s0[0].toUpperCase() + s0.slice(1))(new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }))}</small><span class="kt-plan">${MRI(plIc)} ${esc(plName.replace(' clases', ''))}</span></div>` : ''}
      <div id="pt-ann">${staff ? '' : graceBan()}</div><div id="pt-ofr"></div>
      ${(P.isExpired() && !(a && main && /pt-exp/.test(main))) || (trial && !(window.MRAC && MRAC.code())) ? `<div class="pt-trialbar">${P.isExpired() ? `⏰ <div><b>Tu plan venció.</b> Todo tu contenido está bloqueado, pero tu progreso sigue guardado. Apenas renueves, se desbloquea todo. <a href="#" class="tb-up">Ver planes →</a></div>` : `🟢 <div><b>Acceso gratuito:</b> la prueba de clasificación y los <b>3 primeros temas</b> de tu módulo. <a href="#" class="tb-up">Ver planes →</a></div>`}</div>` : ''}
      ${main}
      ${newbie ? '' : routeBar()}
      ${g1on || !curMod || staff || !window.MRGOAL ? '' : `<div class="pg-mob">${MRGOAL.cardHTML(pct)}</div>`}
      ${newbie ? '' : birthAsk()}
      </section>
      <section class="pg" data-pgk="learn">${newbie ? `<div class="sect-title"><h2>${MRI('book')} Mis clases</h2></div>` : md3Head()}
      ${kidsX}
      ${newbie ? '' : `
      ${md3Hero()}<div class="md3-sec"><h2>De A1 a B2</h2></div><div class="md3-lad">${P.MODS.map(m => md3Card(m)).join('')}</div>
      ${md3Final()}
      ${pl ? `<div class="sect-title"><h2>📝 Mi prueba de clasificación</h2></div><div class="card pt-plres"><div><b>Resultado:</b> ${esc(P.mod(pl.module).name)} · ${esc(P.mod(pl.module).es)}<br><span class="muted">${new Date(pl.date).toLocaleDateString('es-CO')}${pl.mods ? ' · ' + [1, 2, 3, 4].map(k => `${P.mod(k).lv || P.mod(k).id}: ${pl.mods[k]}%`).join(' · ') : ''}</span></div>${!P.isExpired() && (pst.attempts < pst.max || (pst.round || 1) < (pst.rounds || 1)) ? '<button class="btn w sm" id="pt2">🔁 Repetir prueba</button>' : ''}</div>` : ''}
      ${staff ? `<div class="sect-title"><h2>📝 Prueba de clasificación</h2></div><div class="card pt-plres"><div>Puedes presentar o revisar la prueba de clasificación como lo verá el estudiante.</div><button class="btn w sm" id="pt2">📝 Abrir prueba</button></div>` : ''}
      <div id="pt-notes"></div>`}
      ${pgRows('learn')}${freeRoute()}</section>
      ${MENU.cls ? `<section class="pg" data-pgk="cls">${fcHero()}${newbie ? '' : '<div id="pt-live"></div>'}${pgRows('cls')}</section>` : ''}
      <section class="pg" data-pgk="me"><div class="sect-title"><h2>${MRI('user')} Mi cuenta</h2></div>
      
      ${newbie ? '' : '<div id="pt-ref"></div>'}${pgRows('me')}</section>
      ${staff ? '' : '<section class="pg" data-pgk="av"><div id="pt-av"></div></section>'}
      </div>
      <p class="center fx-foot db-foot" style="margin-top:22px;font-size:13.5px;font-weight:600">¡Aprende inglés HABLANDO!<br><a class="foot-wa" href="https://wa.me/${esc(C.WHATSAPP)}?text=${encodeURIComponent((window.MRNE || String)('¡Hola, mrarrieta.com! Soy ' + ((p.first || '') + ' ' + (p.last || '')).trim() + '. Tengo una pregunta.'))}" target="_blank" rel="noopener">WhatsApp ${esc(C.WHATSAPP.replace(/^57/, '').replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3'))}</a></p></div>
      <nav class="db-tabbar sd-tab"><button class="on" data-st="top">${MRI('compass')}<span>Inicio</span></button>${Object.keys(MENU).map((k) => `<button data-st="${k}">${MRI(PGI[k])}<span>${k === 'cls' ? 'Mi plan' : k === 'me' ? 'Cuenta' : 'Mis clases'}</span></button>`).join('')}${staff ? '' : `<button data-st="av"><svg class="mri" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg><span>Avisos</span></button>`}</nav>`; /* 🔔 v891: botón «Avisos» */
    const setPg = (k, quiet) => { const w = $('.wrap.db'); if (!w) return; if (!w.querySelector(`[data-pgk="${k}"]`)) k = 'top'; PG = k; w.dataset.pg = k; try { sessionStorage.setItem('mra_pg', k); } catch (e) { }
      $$('.sd-tab button').forEach(x => x.classList.toggle('on', x.dataset.st === k)); $$('.db-pgnav button').forEach(x => x.classList.toggle('on', x.dataset.pg === k));
      if (k === 'av' && window.MRAV && MRAV.page) MRAV.page($('#pt-av')); // 🔔 v891
      if (!quiet) window.scrollTo({ top: 0, behavior: 'smooth' }); };
    if (kids) MRKIDS.wire(app);
    if (teens) MRTEENS.wire(app);
    else if (!kids && window.MRTEENS && MRTEENS.rlWire && app.querySelector('.rl')) MRTEENS.rlWire(app);
    agChange();
    if ($('#pt')) $('#pt').onclick = () => route('placement');
    if (!staff && window.MRGOAL) { // 🎯 objetivo personal: elegir o cambiar
      const gw = () => $$('[data-goal]').forEach(b => b.onclick = () => MRGOAL.ask({ noSkip: true }).then(g => { if (g) home(); }));
      $$('.db-side .gl-card.gl-empty').forEach(x => { if ($('.g1')) x.remove(); }); gw(); try { const gd = $('.g1-done'), tx = $('.pt-mymod .db-hero-tx, .tn-hero .tn-htx, .kd-hero .kd-htx'); if (gd && tx) { /* v839: «¡Ya empezaste tu ruta!» como etiqueta verde dentro del cuadro: la ruta se ve completa */ const ch = document.createElement('span'); ch.className = 'g1-chip'; ch.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${esc((gd.querySelector('b') || {}).textContent || '')}`; const sp = gd.querySelector('.g1-spk'); if (sp) ch.appendChild(sp); const lb = tx.firstElementChild; if (lb && lb.matches('.ad-k, .kd-k, .tn-badge, span')) lb.style.display = 'none'; tx.prepend(ch); gd.remove(); } } catch (e) { } if (MRGOAL.must()) setTimeout(() => MRGOAL.require().then(g => { if (g) home(); }), 600); /* v515: objetivo obligatorio */
    }
    const plans = (e) => { if (e) e.preventDefault(); planCompact(M.modal(`<div class="pt-plmodal">${planSection()}</div>`, { x: true })); };
    $$('.tb-up').forEach(x => x.onclick = plans); if ($('#pt-tour')) $('#pt-tour').onclick = () => { window.scrollTo(0, 0); portalTour(true); }; if ($('#pt-plans')) $('#pt-plans').onclick = plans;
    wireBirth(); live(); birthdayParty();
    const pgOf = (el) => { const sct = el && el.closest('[data-pgk]'); return sct ? sct.dataset.pgk : null; };
    const goTo = (sel) => { const el = $(sel); if (!el) return; const k = pgOf(el); if (k && k !== PG) setPg(k, true); setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30); };
    $$('[data-go]').forEach(b => b.onclick = () => goTo(b.dataset.go));
    if ($('#me-go2')) $('#me-go2').onclick = () => route('me');
    // 📂 acciones de los menús (PC: desplegables · celular: panel que sube desde abajo)
    const TGL = new Set(['next', 'hist', 'claim', 'notes', 'ref']); // v852: opciones que se abren y se recogen
    const act = (id) => { closeAll();
      const open = (sel, click) => { const el = $(sel); if (!el) return M.toast('Esta sección aún no está disponible.'); if (TGL.has(id) && el.classList.contains('sd-open') && (el.tagName !== 'DETAILS' || el.open)) { /* v852: tocar otra vez la misma opción la recoge */ el.classList.remove('sd-open'); const d0 = el.closest('.lv-duo'); if (d0 && !d0.querySelector('.sd-open')) d0.classList.remove('sd-open'); if (el.tagName === 'DETAILS') el.open = false; $$('.pg-row.on').forEach(x => x.classList.remove('on')); const rw = $(`.pg-row[data-act="${id}"]`); if (rw) rw.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; } $$('.pg-row.on').forEach(x => x.classList.remove('on')); { const rw = $(`.pg-row[data-act="${id}"]`); if (rw && TGL.has(id)) rw.classList.add('on'); } const pk = pgOf(el); if (pk && pk !== PG) setPg(pk, true); sdShow(el); if (el.tagName === 'DETAILS') el.open = true; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); if (click) setTimeout(() => { const c = $(click); c && c.click(); }, 450); };
      ({ route: () => setPg('learn'), games: () => { location.href = 'juegos.html'; }, notes: () => open('#pt-notes'), place: () => (p && p.module && !staff ? lvlChange() : route('placement')),
        book: () => { if (P.plan().grace) return graceLock(); const c = $('#lv-book'); if (c && !c.disabled) c.click(); else if (c && c.disabled) open('.lv-vip'); else if (P.plan().cls) bookStart(); else plans(); }, next: () => { const u = window.__mcxUrl || (((P.assigned && P.assigned()) || {}).url) || ''; if (u) location.href = u + '#reservadas'; else setPg('learn'); }, /* v932: sin «Mis próximas clases»: va a los temas reservados */ extra: () => { const x = $('#lv-extra'); if (x) x.click(); else if (window.MRBUY) { const q = (MRAC.meLast && MRAC.meLast()) || (MRAC.cachedMe && MRAC.cachedMe()) || {}; MRBUY.extra(q.premium && q.premium.credits ? q.premium.credits.cycleEnd : undefined); } else open('.lv-vip'); }, hist: () => open('.lv-hist'), claim: () => open('.lv-claim'), chat: () => { const c = $('#lv-msg'); if (c) c.click(); else if (window.MRLIVE) MRLIVE.openStudent(); else open('#pt-live'); },
        plan: () => plans(), pays: () => payList(), perso: () => route('me'), pass: () => { const b = $('#pt-pass'); b ? b.click() : null; }, ref: () => open('#pt-ref'), pol: () => window.MRPOLICY && MRPOLICY.show(), polac: () => polAcc(), agree: () => window.MRAGREE && MRAGREE.open(), mail: () => mailEdit(), priv: () => privModal(), tour: () => { window.scrollTo(0, 0); portalTour(true); }, tuts: () => { if (window.MRTUT) return MRTUT.open('est'); const sc = document.createElement('script'); sc.src = 'tutoriales.js?v=904'; sc.onload = () => MRTUT.open('est'); document.head.appendChild(sc); } }[id] || (() => { }))(); };
    const closeAll = () => { $$('.sd-dd').forEach(d => d.classList.remove('open')); const sh = $('.sd-sheet'); if (sh) sh.remove(); };
    window.MRSTGO = (id) => { // v580: las notificaciones de la campana llevan directo a su lugar
      if (id === 'book') return act('book'); if (id === 'mail') return act('mail'); if (id === 'next') return act('next'); if (id === 'extra') return act('extra'); if (id === 'chat') return act('chat');
      if (id === 'bookt') { try { const q = JSON.parse(sessionStorage.getItem('mra_bk_tp') || 'null'); sessionStorage.removeItem('mra_bk_tp'); if (q && q.m && q.t) { window.__mrBookTopic = { m: +q.m, t: +q.t, back: q.back || '' }; if (P.plan().grace) return graceLock(); return bookStart(); } } catch (e) { } return act('book'); } /* v914 */
      if (id === 'oferta') { setPg('top'); setTimeout(() => window.MROFR && MROFR.show && MROFR.show(), 300); return; }
      if (id === 'cls' || id === 'learn' || id === 'me') return setPg(id); };
    try { const g0 = sessionStorage.getItem('mra_go'); if (g0) { sessionStorage.removeItem('mra_go'); setTimeout(() => window.MRSTGO(g0), 900); } } catch (e) { }
    $$('.sd-dd').forEach(d => { d.querySelector('.sd-ddb').onclick = (e) => { e.stopPropagation(); const o = d.classList.contains('open'); closeAll(); if (!o) d.classList.add('open'); }; });
    $$('.sd-mi').forEach(b => b.onclick = () => act(b.dataset.act));
    $$('[data-g1act]').forEach(b => b.onclick = () => act(b.dataset.g1act)); // 🧭 guía: reservar clase con profe
    $$('[data-kg]').forEach(b => b.onclick = () => M.loadAudio(['kg']).then(() => M.play(b.dataset.kg, { btn: b })));
    if (!window.__sddd) { window.__sddd = 1; document.addEventListener('click', (e) => { if (!e.target.closest('.sd-dd')) $$('.sd-dd').forEach(d => d.classList.remove('open')); }); }
    $$('.sd-tab button').forEach(b => b.onclick = () => { closeAll(); setPg(b.dataset.st); });
    $$('[data-rank]').forEach(b => b.onclick = (e) => { e.preventDefault(); closeAll(); rankModal(); }); // 🏆 v538
    try { if (sessionStorage.getItem('mra_rank_open')) { sessionStorage.removeItem('mra_rank_open'); setTimeout(() => { try { rankModal(); } catch (e) { } }, 700); } } catch (e) { } // v818: «Ranking» desde la barra de abajo del módulo
    $$('.db-pgnav button:not([data-rank])').forEach(b => b.onclick = () => setPg(b.dataset.pg));
    $$('.pg-row').forEach(b => b.onclick = () => act(b.dataset.act));
    setPg(PG, true);
    $$('.pt-polb').forEach(x => x.onclick = () => window.MRPOLICY && MRPOLICY.show());
    { const q0 = P.get(); if (q0 && q0.type !== 'staff' && !window.__mrWelDone) window.__mrWel = true; } setTimeout(welcomeFlow, 400); /* v714: bienvenida en pasos (antes: ventanas sueltas) */
    const npAsk = window.MRNP = (after) => { try { if (document.getElementById('np-m') || (P.get() || {}).tpr) return; // v668: menor ya inscrito sin correo de los papás
      const m = M.modal(`<div class="center" id="np-m"><div class="to-ic">${MRI('users')}</div><h3>Un dato de tu papá o mamá</h3><p>Como eres menor de edad, necesitamos el correo de tu papá o mamá. Les avisaremos de tu avance y de tus pagos. Solo lo pedimos una vez.</p></div><div class="tf-pm np-f"><input class="inp" id="np-g" placeholder="Nombre y apellido (papá o mamá)" autocomplete="off"><input class="inp" id="np-e" type="email" placeholder="Correo de tu papá o mamá" autocomplete="off"></div><button class="btn k block lg" id="np-go">Guardar</button><p class="muted center" id="np-msg" style="font-size:13.5px;margin:6px 0 0"></p>`, { x: false });
      const msg = (t) => { m.querySelector('#np-msg').textContent = t; };
      m.querySelector('#np-go').onclick = async (e) => { const g = m.querySelector('#np-g').value.trim(), pe = m.querySelector('#np-e').value.trim();
        if (g.split(/\s+/).length < 2) return msg('Escribe el nombre y apellido de tu papá o mamá.'); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(pe)) return msg('Revisa el correo de tu papá o mamá.');
        const b = e.currentTarget; b.disabled = true; b.textContent = 'Guardando…'; const r = await MRAC.call('parentSet', { code: MRAC.code(), guardian: g, pemail: pe }).catch(() => null);
        if (!r || !r.ok) { b.disabled = false; b.textContent = 'Guardar'; return msg(r && r.err === 'parent' ? 'Revisa los datos: el correo debe ser de tu papá o mamá (diferente al tuyo).' : 'No se pudo guardar. Inténtalo de nuevo.'); }
        try { const pp = P.get(); pp.np = 0; P.save(pp); } catch (er) { } m.remove(); if (after) after(); else M.toast('¡Listo! Le escribimos a tu papá o mamá' + (r.to ? ' (' + r.to + ')' : '') + '.'); };
    } catch (e) { } };
    const npWait = () => { try { const q = P.get(); if (!q || !q.np) return; if (window.__mrWel || document.querySelector('.modal')) return setTimeout(npWait, 1500); npAsk(); } catch (e) { } }; setTimeout(npWait, 1600); // espera a que no haya otra ventana abierta
    // bienvenida de regreso (una vez por sesión)
    try { if (P.isBirthday()) sessionStorage.setItem('mra_wb', '1'); // en su cumpleaños el saludo es la fiesta 🎂
      if (back && !sessionStorage.getItem('mra_wb') && !window.__mrWel && !window.__mrWelShown) { /* v714: nunca encima de la bienvenida en pasos */ sessionStorage.setItem('mra_wb', '1'); const pr = a && a.ready ? P.progress(a.id) : null;
      const wm = M.modal(`<div class="center wb">${P.pic() ? P.avHTML('pt-av big') : M.mascot('mascot bounce', 'wink')}<h2>Welcome, ${esc(P.look().nick || p.first)}! 👋</h2><p style="font-size:17px">¡Qué bueno verte de nuevo! ${P.isExpired() ? '' : pr && pr.done ? `Llevas <b>${pr.done} lección(es)</b> en tu ruta. ¡Sigamos!` : 'Hoy es un gran día para avanzar en tu ruta de aprendizaje.'}</p>
        ${P.isExpired() ? `<p style="font-size:16px">⏰ Tu plan venció y tu contenido está bloqueado. Renuévalo para seguir justo donde ibas.</p><a class="btn block lg pt-wa" href="#" data-plans>Renovar mi plan</a>` : a && a.ready && !staff ? `<a class="btn k block lg" style="text-decoration:none" href="${a.url}">▶ Continuar mi ruta</a>` : ''}<button class="btn w block" id="wbx" style="margin-top:8px">Ir a mi perfil</button></div>`, { x: true });
      $('#wbx', wm).onclick = () => wm.remove(); M.confetti && M.confetti(900); } } catch (e) { }
    if (!tourSeenK(tourKind())) setTimeout(() => { if (!window.__mrWelShown) portalTour(); }, 900); /* v714 · v838: si hubo bienvenida, el tour sale al cerrarla */
    $('#me-av').onclick = () => route('me'); if ($('#me-go')) $('#me-go').onclick = () => route('me');
    const retake = () => { if (staff) return route('placement'); const m = M.modal(`<h3>¿No estás a gusto con tu nivel?</h3><p>Si gustas, puedes <b>volver a tomar la prueba de clasificación</b>. Tu ruta de aprendizaje se actualizará con el nuevo resultado.</p><p class="muted">Puedes repetirla de inmediato una vez; después hay 12 horas entre intentos. Tu módulo se basa en tu resultado más reciente.</p><div class="row"><button class="btn k" id="y">Sí, repetir</button><button class="btn w" id="n">Cancelar</button></div>`, { x: true }); $('#n', m).onclick = () => m.remove(); $('#y', m).onclick = () => { m.remove(); route('placement'); }; };
    ['#pt2', '#pt3'].forEach(id => { const b = $(id); if (b && !b.hasAttribute('data-chlvl')) b.onclick = !staff ? (e) => { e.preventDefault(); lvlChange(); } : retake; /* v657: con plan también se cambia de nivel aquí */ }); // v648: en la prueba gratis cambia de nivel con el contador de 3 temas
    $$('.pt-mod,.md3-c,.md3-hero').forEach(el => el.onclick = () => openMod(el.dataset.id));
  }
  function routeBar() {
    const fin = courseOpen(), fdone = !!(courseState().final && courseState().final.passed);
    return `<div class="pt-routebar">${P.MODS.map((m, i) => { const r = P.role(m.id); return `${i ? `<i class="ln ${r === 'locked' || r === 'soon' ? '' : 'on'}"></i>` : ''}<div class="st ${r}${P.passed(m.id) ? ' ok' : ''}"><b>${P.passed(m.id) ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17l9-10"/></svg>' : r === 'current' ? '📍' : m.n}</b><small>${esc(m.lv || m.id)}</small></div>`; }).join('')}<i class="ln ${fin ? 'on' : ''}"></i><div class="st fin ${fdone ? 'ok' : fin ? 'current' : 'locked'}"><b>${fdone ? '🎓' : '🏆'}</b><small>Final</small></div></div>`;
  }
  /* v478 · Mis módulos · diseño C (banner «Continúa donde quedaste» + 4 tarjetas con foto) */
  const LKI = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  const CKI = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';
  function md3Tot(m) { return P.get() && P.isTrial() && P.role(m.id) === 'current' ? 6 : m.classes; } // 🎁 v603: 3 temas gratis × 2 lecciones
  function md3Cur() { const a = P.assigned && P.assigned(); if (a && P.role(a.id) === 'current' && a.ready) return a.id; const m = P.MODS.find(x => P.role(x.id) === 'current' && x.ready && !P.passed(x.id)) || P.MODS.find(x => P.role(x.id) === 'current' && x.ready); return m ? m.id : null; }
  function md3Head() {
    const ok = P.MODS.filter(m => P.passed(m.id)).length; let done = 0; P.MODS.forEach(m => { try { if (m.ready) done += (P.progress(m.id).done || 0); } catch (e) { } });
    return `<div class="md3-hx"><div><span class="md3-k">Tu ruta de inglés</span><h1>Mis clases</h1></div><div class="md3-stats"><div><b>${ok} / ${P.MODS.length}</b><small>aprobados</small></div><div><b>${done}</b><small>lecciones hechas</small></div></div></div>`;
  }
  function md3Hero() {
    const ci = md3Cur(), m = ci && P.mod(ci); if (!m || P.isExpired()) return '';
    const pr = P.progress(m.id), tot = md3Tot(m), pct = Math.min(100, Math.round((pr.done || 0) / Math.max(1, tot) * 100));
    return `<button type="button" class="md3-hero" data-id="${m.id}"><span class="md3-hi" style="background-image:url('${U(m.img, 900, 600)}')"></span><span class="md3-hx2"><span class="md3-k">${pr.done ? 'Continúa donde quedaste' : 'Empieza tu módulo'}</span><b class="md3-ht">${esc(m.name)} · ${esc(m.lv || m.id)}</b><span class="md3-hs">${esc(m.es.replace(/\s*\(.*\)/, ""))}</span><span class="md3-hb"><i style="width:${pct}%"></i></span><span class="md3-hm">${pr.done || 0} de ${tot} lecciones · ${pct}%</span><span class="md3-go">${pr.done ? 'Continuar' : 'Empezar'} <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></span></button>`;
  }
  function md3Card(m) {
    const r0 = P.role(m.id), r = r0 === 'current' && m.id !== md3Cur() ? 'review' : r0, ok = P.passed(m.id), on = (r === 'current' || r === 'review') && m.ready, pr = on ? P.progress(m.id) : null, tot = md3Tot(m), pct = pr ? Math.min(100, Math.round((pr.done || 0) / Math.max(1, tot) * 100)) : 0;
    const prev = P.MODS.find(x => x.n === m.n - 1), trial = P.get() && P.isTrial();
    const ring = ok ? `<span class="md3-ring ok"><b>${CKI}</b></span>` : on ? `<span class="md3-ring" style="--p:${pct}"><b>${pct}%</b></span>` : `<span class="md3-ring lk"><b>${LKI}</b></span>`;
    const tag = ok ? '<span class="md3-tag ok">APROBADO</span>' : r === 'current' ? '<span class="md3-tag now">ESTÁS AQUÍ</span>' : r === 'review' ? `<span class="md3-tag ok">${r0 === 'review' ? 'REPASO' : 'ABIERTO'}</span>` : r === 'soon' ? '<span class="md3-tag lk">PRÓXIMAMENTE</span>' : '<span class="md3-tag lk">BLOQUEADO</span>';
    const txt = ok && !(pr && pr.done) ? `${m.classes} lecciones` : on ? `${pr.done || 0} de ${tot} lecciones` : r === 'soon' ? 'En construcción' : P.isExpired() ? 'Se abre al renovar tu plan' : trial ? 'Con Plataforma o Premium' : prev ? `Al aprobar el ${esc(prev.name)}` : 'Toma tu prueba de clasificación';
    return `<button type="button" class="md3-c ${on ? '' : 'md3-lk'} ${r === 'current' ? 'cur' : ''}" data-id="${m.id}"><span class="md3-pic" style="background-image:url('${U(m.img, 640, 360)}')"><span class="md3-lv">${esc(m.lv || m.id)}</span>${ring}<span class="md3-pt"><b>${esc(m.name)}</b><small>${esc(m.es.replace(/\s*\(.*\)/, ""))}</small></span></span><span class="md3-bd"><span>${txt}</span>${tag}</span></button>`;
  }
  function md3Final() {
    const p = P.get(); if (!p || P.isTrial()) return '';
    const open = courseOpen(), st = courseState(), passed = !!(st.final && st.final.passed), n = P.MODS.filter(m => P.passed(m.id)).length;
    return `<a class="md3-fin ${open ? 'open' : ''}" href="examen-final.html${passed ? '#cert' : ''}"><span class="md3-fi"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg></span><span><b>Examen final del curso</b><small>${passed ? 'Aprobado · Ver mi certificado de ruta completa' : open ? 'Ya puedes presentarlo · certificado de toda tu ruta' : `Se habilita al aprobar los 4 módulos (${n} de 4 aprobados)`}</small></span></a>`; /* v931: sin las 4 rayitas */
  }
  function modCard(m) {
    const r = P.role(m.id); const pr = P.progress(m.id); const trial = P.isTrial();
    const chip = { current: '📍 ESTÁS AQUÍ', review: P.passed(m.id) ? '✅ SUPERADO' : '🔁 REPASO', locked: P.isExpired() ? '🔒 BLOQUEADO' : '🔒 PRÓXIMA ETAPA', soon: '🚧 PRÓXIMAMENTE' }[r];
    const showBar = (r === 'current' || r === 'review') && m.ready;
    return `<button class="pt-mod ${r}" data-id="${m.id}"><div class="pt-mod-img" style="background-image:url('${U(m.img, 640, 360)}')"><span class="pt-mod-n">${m.n}</span><span class="pt-chip ${r}">${chip}</span></div>
      <div class="pt-mod-bd"><h3>${esc(m.name)} · ${esc(m.lv || m.id)}</h3><div class="es">${esc(m.es)}</div><p>${esc(m.desc)}</p>
      ${showBar ? `<div class="pt-bar"><i style="width:${pr.pct}%"></i></div><small class="muted">${pr.done} de ${r === 'current' && trial ? 6 : m.classes} lecciones${P.passed(m.id) ? ' · 🎓 Aprobado' : ''}</small>` : ''}
      ${r === 'locked' ? `<small class="muted">${P.isExpired() ? '🔒 Se abre al renovar tu plan' : trial ? 'Disponible con Plataforma o Premium' : 'Se abre cuando avances en tu ruta'}</small>` : ''}</div></button>`;
  }
  function openMod(id) {
    const m = P.mod(id), r = P.role(id), a = P.assigned();
    if (r === 'current' || r === 'review') { location.href = m.url; return; }
    if (P.isExpired()) { const mm = M.modal(`<div class="center">${M.mascot('mascot', 'pointside')}</div><h3 class="center">⏰ Tu plan venció</h3><p class="center" style="font-size:17px">Todo tu contenido está bloqueado hasta que renueves. Tu progreso está guardado y se desbloquea apenas administración confirme tu renovación.</p><a class="btn block pt-wa" href="#" data-plans>Renovar mi plan</a>`, { x: true }); return; }
    if (r === 'soon') return M.modal(`<div class="center">${M.mascot('mascot', 'think')}</div><h3 class="center">🚧 ${esc(m.name)} · ${esc(m.es)}</h3><p class="center">Este módulo está en construcción. ¡Muy pronto estará disponible en tu perfil!</p>`, { x: true });
    if (P.isTrial() && window.MRPLANS && a) return MRPLANS.modal(M);
    const msg = P.isTrial() ? `Tu acceso gratuito incluye solo el inicio de tu ruta. ¡Inscríbete para estudiar todos los módulos!`
      : !a ? 'Primero toma tu prueba de clasificación para saber en qué módulo empiezas.'
      : `Para abrir el ${m.name} primero debes <b>terminar y aprobar el examen final del ${esc(a.name)}</b>. ¡Paso a paso! 💪`;
    const mm = M.modal(`<div class="center">${M.mascot('mascot', 'pointside')}</div><h3 class="center">🔒 ${esc(m.name)} bloqueado</h3><p class="center" style="font-size:17px">${msg}</p>
      ${P.isTrial() ? `<a class="btn block pt-wa" href="#" data-plans>Quiero inscribirme</a>` : '<button class="btn k block" id="cl">Entendido</button>'}`, { x: true });
    if ($('#cl', mm)) $('#cl', mm).onclick = () => mm.remove();
  }
  const courseState = () => { try { return JSON.parse(localStorage.getItem('mra_final_progress_v1') || '{}'); } catch (e) { return {}; } };
  const courseOpen = () => { const p = P.get(); return !!p && !P.isExpired() && (p.type === 'staff' || p.demo || ['A1', 'A2', 'B2', 'B2+'].every(id => P.passed(id))); };
  function courseCard() {
    const p = P.get(); if (!p || P.isTrial()) return '';
    const open = courseOpen(), st = courseState(), passed = !!(st.final && st.final.passed);
    const n = ['A1', 'A2', 'B2', 'B2+'].filter(id => P.passed(id)).length;
    return `<a class="card pt-course ${open ? 'open' : ''} ${passed ? 'done' : ''}" href="examen-final.html${passed ? '#cert' : ''}"><div class="pt-course-ic">🏆</div><div><span class="lbl">Meta final de tu ruta</span><h3>Examen final del curso</h3>
      <p class="muted">${passed ? '🎓 ¡Aprobado! Ver mi certificado de ruta completa' : open ? '32 preguntas · 4 habilidades · 40 minutos · 2 intentos · certificado de toda tu ruta' : `🔒 Se habilita al aprobar los 4 módulos (${n} de 4 aprobados)`}</p></div><b class="pt-course-go">${passed ? '🎓' : open ? '▶' : '🔒'}</b></a>`;
  }
  function certs() {
    const cs = courseState(); const course = cs.final && cs.final.passed ? `<a class="card pt-cert gold" href="examen-final.html#cert">🏆 <div><b>Ruta completa A1 → B2</b><small>Examen final del curso · ${Number(cs.final.score || 0).toFixed(1)}/10 · Ver y descargar</small></div></a>` : '';
    const done = P.MODS.filter(m => m.ready && P.passed(m.id)); if (!done.length && !course) return '';
    return `<div class="sect-title"><h2>🎓 Mis certificados</h2></div><div class="pt-certs">${course}${done.map(m => `<a class="card pt-cert" href="${m.url}#cert">🎓 <div><b>${esc(m.name)} · ${esc(m.level)}</b><small>Nota: ${(P.modState(m.id).final.score || 0).toFixed ? Number(P.modState(m.id).final.score).toFixed(1) : ''}/10 · Ver y descargar</small></div></a>`).join('')}</div>`;
  }
  /* ---------- tour guiado del perfil (primera vez de cualquier estudiante) ---------- */
  // el tour sale solo UNA vez por código (queda marcado en este dispositivo y en la nube)
  const TOURK = () => { const p = P.get() || {}; return 'mra_tourseen_' + ((window.MRAC && MRAC.code && MRAC.code()) || p.codeHash || p.first || 'x'); };
  function tourSeen() { try { return !!localStorage.getItem(TOURK()); } catch (e) { return false; } }
  // 2 tours, cada uno UNA sola vez: 'start' (recién llega: prueba, acceso gratuito, planes) y 'profile' (ya tiene su ruta)
  const tourKind = () => { const p = P.get() || {}; return !p.module && p.type !== 'staff' ? 'start' : 'profile'; };
  function tourSeenK(kind) { const p = P.get() || {}; if (p.tourDone) return true; /* tour antiguo: ya lo vio */ if (kind === 'start' ? p.tour1 : p.tour2) return true; try { return !!localStorage.getItem(TOURK() + '_' + kind); } catch (e) { return false; } }
  // 📌 política: emergente la PRIMERA vez que un estudiante pago entra (una sola vez, guardada en la nube)
  const polK = () => 'mra_polok_' + (((window.MRAC && MRAC.code && MRAC.code()) || (P.get() || {}).code || '') + '').toUpperCase();
  function polPending() { const p = P.get() || {}; if (!window.MRPOLICY || p.type === 'staff' || !P.plan().paid || p.pol1) return false; /* v688: inscritos (Plataforma o Premium), nunca en acceso gratis */ try { if (localStorage.getItem(polK())) { p.pol1 = +localStorage.getItem(polK()) || Date.now(); P.save(p); return false; } } catch (e) { } return true; } // v685: una sola vez (también guardada en este dispositivo)
  const cloudReady = () => { try { return !(window.MRAC && MRAC.code && MRAC.code()) || !!localStorage.getItem('mra_sync_ts'); } catch (e) { return true; } };
  function policyFirst() {
    if (!cloudReady()) return setTimeout(policyFirst, 900); if (!polPending() || $('.pol-modal')) return; if ($('.modal')) return setTimeout(policyFirst, 800);
    MRPOLICY.show({ first: true, onClose: () => { try { localStorage.setItem(polK(), String(Date.now())); } catch (e) { } const p = P.get(); if (p && !p.pol1) { p.pol1 = Date.now(); P.save(p); try { window.MRAC && MRAC.code() && MRAC.sync(true); } catch (e) { } } } });
  }
  /* 👋 v714 · BIENVENIDA EN PASOS (3 edades): objetivo → reglas + acuerdo → (menores) papá o mamá. Una sola ventana, «paso X de N».
     Usa los mismos registros de antes: objetivo (goalSet), acuerdo (myAgreeAccept + PDF + correo), política (pol1) y papá o mamá (parentSet). */
  async function welcomeFlow() {
    const done = () => { window.__mrWel = false; window.__mrWelDone = true; if (window.__mrWelShown && !window.__mrWelTour) { window.__mrWelTour = true; setTimeout(() => portalTour(), 700); } }; /* v838: después de los avisos de bienvenida, el tour una sola vez */
    try {
      const p = P.get(); if (!p || p.type === 'staff' || p.tpr || P.isExpired()) return done(); /* v910: el profe en la plataforma del estudiante no llena datos de papás, metas ni acuerdos */
      if (!cloudReady() && (welcomeFlow.n = (welcomeFlow.n || 0) + 1) < 6) return setTimeout(welcomeFlow, 900);
      const ag = document.body.classList.contains('ag-kids') ? 'kids' : document.body.classList.contains('ag-teens') ? 'teens' : 'adult';
      const needGoal = !!(window.MRGOAL && MRGOAL.must());
      const agree = P.plan().paid && window.MRAGREE && MRAGREE.pending ? await MRAGREE.pending() : null;
      const needPol = polPending(), needPar = !!(P.get() || {}).np && ag !== 'adult';
      const steps = [needGoal && 'goal', (agree || needPol) && 'terms', needPar && 'parent'].filter(Boolean);
      if (!steps.length) { done(); setTimeout(policyFirst, 400); return; }
      if ($('.wel-modal')) return;
      window.__mrWelShown = true; try { $$('.modal').forEach(x => { if ($('.wb', x)) x.remove(); }); } catch (e) { }
      const m = document.createElement('div'); m.className = 'modal wel-modal wel-' + ag; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
      m.innerHTML = '<div class="modal-card card wel-c"></div>'; document.body.appendChild(m); const c = m.querySelector('.wel-c');
      const S = (d) => window.MRI ? MRI(d) : '';
      let goalSet = false;
      const head = (i) => `<div class="wel-st"><small>Bienvenido · paso ${i + 1} de ${steps.length}</small><span class="wel-dots">${steps.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</span></div>`;
      const show = (i) => {
        if (i >= steps.length) { m.remove(); done(); if (!agree && P.plan().paid && window.MRAGREE) MRAGREE.check(); if (goalSet) home(); return; }
        const k = steps[i], last = i === steps.length - 1; c.scrollTop = 0;
        if (k === 'goal') {
          const G = MRGOAL.G, opts = Object.entries(G).filter(([, d]) => (d.age || 'adult') === ag); let sel = '';
          c.innerHTML = head(i) + `<h3>${ag === 'kids' ? '¿Qué te gustaría hacer con el inglés?' : '¿Para qué quieres aprender inglés?'}</h3><p class="wel-s">Así adaptamos tus frases y misiones. Puedes cambiarlo cuando quieras.</p>
            <div class="wel-ops">${opts.map(([key, d]) => `<button type="button" class="wel-op" data-k="${key}"><span class="gl-ic ${d.col}">${S(d.mi)}</span><span class="wel-ot"><b>${esc(d.name)}</b><small>${esc(d.desc)}</small></span></button>`).join('')}</div>
            <button class="btn k block wel-go" disabled>Continuar</button>`;
          const go = $('.wel-go', c);
          $$('.wel-op', c).forEach(b => b.onclick = () => { sel = b.dataset.k; $$('.wel-op', c).forEach(x => x.classList.toggle('on', x === b)); go.disabled = false; });
          go.onclick = () => { if (!sel) return; const prev = MRGOAL.get(); MRGOAL.save({ k: sel, months: prev ? prev.months : null, min: prev ? prev.min : 20, set: new Date().toISOString().slice(0, 10) }); goalSet = true; show(i + 1); };
        } else if (k === 'terms') {
          c.innerHTML = head(i) + `<h3>Antes de empezar, lo importante</h3><p class="wel-s">Las reglas de tus clases con profe, en 30 segundos.</p>
            <ul class="wel-rl"><li><span>${S('calendar')}</span><div><b>Reservas</b> desde mañana y hasta 6 días adelante, solo en la plataforma.</div></li>
            <li><span>${S('alert')}</span><div><b>Cancelas gratis</b> hasta 12 horas antes. Después, la clase se descuenta.</div></li>
            <li><span>${S('clock')}</span><div><b>Puntualidad:</b> si no te conectas en 15 minutos, la clase se descuenta.</div></li>
            <li><span>${S('repeat')}</span><div><b>Clases no acumulables:</b> úsalas dentro de tu mes.</div></li></ul>
            <div class="wel-lk">${agree ? '<button type="button" id="wel-ag">Leer el acuerdo completo</button>' : ''}<button type="button" id="wel-pol">Ver la política completa</button></div>
            ${agree ? '<div class="wel-doc ag-doc" hidden></div>' : ''}
            <label class="wel-ck"><input type="checkbox" id="wel-cb"><span>Acepto ${agree ? 'el acuerdo de servicio y ' : ''}la política de reservas.${agree ? ' Te enviamos una copia en PDF a tu correo.' : ''}</span></label>
            <p class="wel-msg" id="wel-msg"></p><button class="btn k block wel-go" disabled>${ag === 'adult' && last ? 'Acepto y empiezo' : 'Acepto y sigo'}</button>`;
          const go = $('.wel-go', c), cb = $('#wel-cb', c);
          cb.onchange = () => { go.disabled = !cb.checked; };
          $('#wel-pol', c).onclick = () => window.MRPOLICY && MRPOLICY.show();
          const ab = $('#wel-ag', c); if (ab) ab.onclick = () => { const d = $('.wel-doc', c); if (d.hidden) { d.innerHTML = MRAGREE.md ? MRAGREE.md(agree.text) : esc(agree.text); d.hidden = false; ab.textContent = 'Ocultar el acuerdo'; } else { d.hidden = true; ab.textContent = 'Leer el acuerdo completo'; } };
          go.onclick = async () => {
            if (!cb.checked) return; go.disabled = true; const t0 = go.textContent; go.textContent = 'Guardando…';
            if (agree) { const x = await MRAGREE.accept(agree); if (!x || !x.ok) { go.disabled = false; go.textContent = t0; $('#wel-msg', c).textContent = x && x.err === 'version' ? 'El acuerdo se actualizó: recarga la página.' : 'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.'; return; } }
            if (needPol) { try { localStorage.setItem(polK(), String(Date.now())); } catch (e) { } const q = P.get(); if (q && !q.pol1) { q.pol1 = Date.now(); P.save(q); try { window.MRAC && MRAC.code() && MRAC.sync(true); } catch (e) { } } }
            show(i + 1); };
        } else {
          c.innerHTML = head(i) + `<h3>Un dato de tu papá o mamá</h3><p class="wel-s">Le avisaremos de tu avance y de tus pagos. Solo lo pedimos una vez.</p>
            <input class="inp" id="wel-g" placeholder="Nombre y apellido (papá o mamá)" autocomplete="off"><input class="inp" id="wel-e" type="email" placeholder="Correo de tu papá o mamá" autocomplete="off">
            <p class="wel-msg" id="wel-msg"></p><button class="btn k block wel-go">Listo, ¡a mi primera lección!</button>`;
          const go = $('.wel-go', c), msg = (t) => { $('#wel-msg', c).textContent = t; };
          go.onclick = async () => { const g = $('#wel-g', c).value.trim(), pe = $('#wel-e', c).value.trim();
            if (g.split(/\s+/).length < 2) return msg('Escribe el nombre y apellido de tu papá o mamá.'); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(pe)) return msg('Revisa el correo de tu papá o mamá.');
            go.disabled = true; go.textContent = 'Guardando…'; const r = await MRAC.call('parentSet', { code: MRAC.code(), guardian: g, pemail: pe }).catch(() => null);
            if (!r || !r.ok) { go.disabled = false; go.textContent = 'Listo, ¡a mi primera lección!'; return msg(r && r.err === 'parent' ? 'Revisa los datos: el correo debe ser de tu papá o mamá (diferente al tuyo).' : 'No se pudo guardar. Inténtalo de nuevo.'); }
            try { const pp = P.get(); pp.np = 0; P.save(pp); } catch (er) { } show(i + 1); };
        }
      };
      show(0);
    } catch (e) { done(); }
  }
  // ✉️ el estudiante corrige su correo (si rebotó o si se equivocó al escribirlo)
  // 🧾 v615: Mis pagos — comprobantes de pago para descargar en PDF
  async function payList() {
    const m = M.modal(`<div class="rc-m"><h3>${MRI('receipt')} Mis pagos</h3><p class="muted">Aquí ves todo lo que ya pagaste. Toca uno para descargar su comprobante en PDF.</p><div class="rc-l"><p class="muted">Cargando…</p></div></div>`, { x: true });
    const r = await MRAC.call('myBuys', { code: MRAC.code() }).catch(() => null); const L = $('.rc-l', m); if (!L) return;
    const list = r && r.ok ? (r.buys || []).filter(b => b.status === 'aprobado' && b.receipt) : null;
    if (!list) { L.innerHTML = '<p class="muted">No se pudieron cargar tus pagos. Intenta de nuevo.</p>'; return; }
    if (!list.length) { L.innerHTML = `<div class="rc-e">${MRI('receipt')}<p>Aún no tienes pagos. Cuando pagues, aquí verás cada pago con su comprobante.</p></div>`; return; }
    const what = (b) => b.kind === 'extra' ? b.n + (b.n == 1 ? ' clase adicional' : ' clases adicionales') : b.kind === 'fam' ? 'Pago de tu familia' : ((window.MRPLANS && MRPLANS.PL[b.plan] || {}).name || b.plan) + (+b.extra ? ' + ' + b.extra + (+b.extra === 1 ? ' clase extra' : ' clases extra') : '');
    L.innerHTML = list.map(b => `<button type="button" class="rc-i" data-id="${esc(b.id)}"><span class="rc-ic">${MRI('receipt')}</span><span class="grow"><b>${esc(what(b))}</b><small>${esc(b.receipt)} · ${fmtD(String(b.decidedAt || b.date).slice(0, 10))}</small></span><span class="sp-r"><i class="sp-ok">✓ Pagado</i><b>${window.MRPLANS ? MRPLANS.fmt(b.amount) : b.amount}</b><small>PDF</small></span></button>`).join('');
    $$('.rc-i', m).forEach(bt => bt.onclick = () => rcDown(bt));
  }
  async function rcDown(bt) {
    if (bt.disabled) return; bt.disabled = true; bt.classList.add('ld');
    const x = await MRAC.call('myReceipt', { code: MRAC.code(), id: bt.dataset.id }).catch(() => null); bt.disabled = false; bt.classList.remove('ld');
    if (!x || !x.ok || !x.pdf) return M.toast('No se pudo descargar. Intenta de nuevo.');
    try { const bin = atob(x.pdf), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([u8], { type: 'application/pdf' })), a = document.createElement('a'); a.href = url; a.download = x.name || 'Comprobante.pdf'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
      M.toast('✅ Comprobante descargado'); } catch (e) { M.toast('No se pudo descargar. Intenta de nuevo.'); }
  }
  async function mailEdit(cur) {
    if (cur === undefined) { const me = await MRAC.me().catch(() => null); cur = (me && me.mail && me.mail.email) || (P.get() || {}).email || ''; }
    const m = M.modal(`<h3>✉️ Mi correo</h3><p class="muted">Aquí te enviamos los avisos de tus clases, pagos y tu acuerdo.</p><input class="inp" id="me-mail" type="email" value="${esc(cur || '')}" placeholder="tucorreo@ejemplo.com" style="width:100%;box-sizing:border-box"><button class="btn k block" id="me-ms" style="margin-top:12px">Guardar mi correo</button>`, { x: true });
    $('#me-ms', m).onclick = async () => { const v = $('#me-mail', m).value.trim(); const sg = window.MRMAILFIX && MRMAILFIX.suggest(v); if (sg) { $('#me-mail', m).dispatchEvent(new Event('blur')); M.toast('Revisa tu correo: ¿quisiste decir ' + sg + '?'); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return M.toast('Escribe un correo válido');
      const b = $('#me-ms', m); b.disabled = true; const x = await MRAC.call('myEmail', { code: MRAC.code(), email: v }).catch(() => null);
      if (x && x.ok) { m.remove(); const p = P.get(); if (p) { p.email = x.email; P.save(p); } const bn = $('.pt-mailbad'); if (bn) bn.remove(); M.toast('✅ Correo actualizado. Te enviamos un mensaje de confirmación.'); } else { b.disabled = false; M.toast('No se pudo guardar. Revisa el correo.'); } };
  }
  function portalTour(force) {
    if (document.querySelector(".ag-modal.need")) { setTimeout(() => portalTour(force), 1000); return; } // primero el acuerdo, después el tour
    const kind = tourKind();
    if ($('#tour')) return; const p = P.get(); if (!p || (tourSeenK(kind) && !force)) return;
    if (!force && window.__mrWelShown && !window.__mrWelTour) return;
    if (!force && P.isExpired()) return; // v811: con el plan vencido no sale el recorrido (solo ve su perfil y renueva)
    if ($('.modal') || window.__mrWel || (!force && polPending())) return setTimeout(() => portalTour(force), 800); // espera a que cierre el saludo y la política
    try { localStorage.setItem(TOURK() + '_' + kind, '1'); } catch (e) { } const fk = kind === 'start' ? 'tour1' : 'tour2';
    if (!p[fk]) { p[fk] = true; P.save(p); try { window.MRAC && MRAC.code() && MRAC.sync(true); } catch (e) { } } // marcado desde que empieza
    const fn = esc(P.look().nick || p.first || ''); const a = P.assigned(); const pl = P.plan();
    const all = kind === 'start' ? [
      { mood: 'welcome', t: `¡Welcome, ${fn}! 👋`, d: 'Soy Mr. Arrieta, tu profe. Te muestro en 30 segundos cómo empezar en <b>mrarrieta.com</b>.' },
      { sel: '.pt-step, .g1', mood: 'idea', t: '1️⃣ Tu guía de inicio', d: 'Aquí ves tus primeros pasos. Empieza eligiendo <b>tu objetivo</b> (un toque), luego tu <b>prueba de clasificación</b> (unos 10 minutos) y tu <b>primera lección</b>. Cada paso se marca en verde y la guía te dice qué sigue.' },
      { sel: '.pt-trial, .pt-trialbar', mood: 'present', t: '🎁 Tu acceso gratuito', d: 'Tienes la prueba de clasificación y los <b>3 primeros temas</b> de tu módulo para que conozcas la plataforma.' },
      { sel: '#pt-plans', mood: 'pointside', t: '💳 Los planes', d: '<b>Plataforma</b>: toda la plataforma y tu ruta completa A1 → B2.<br><b>Premium</b>: además, <b>4 u 8 clases individuales</b> al mes con profes. Toca aquí cuando quieras verlos.' },
      { sel: '.pt-avwrap', mood: 'point', t: '😎 Tu perfil', d: 'Toca tu foto para personalizarlo: tómate una foto o crea <b>tu propio Mr. Arrieta</b>.' },
      { sel: '#pt-tour', mood: 'wink', t: '🧭 ¿Lo quieres ver otra vez?', d: 'Con este botón puedes repetir este recorrido cuando quieras.' },
      { mood: 'thumbs', t: '¡Vamos! 🚀', d: 'Empieza ahora con tu prueba de clasificación.', last: true },
    ] : [
      { mood: 'welcome', t: `¡Muy bien, ${fn}! 🎉`, d: 'Ya tienes tu ruta de aprendizaje. Te muestro tu perfil en 1 minuto.' },
      { sel: '.pt-mymod, .g1', mood: 'pointside', t: '📍 Tu ruta', d: 'Aquí ves <b>en qué módulo estás</b>, tu avance y el botón para <b>continuar tu lección</b>.' },
      { sel: '.lv-wrap', mood: 'present', t: '👩‍🏫 Clases con profes', d: 'Reserva tus <b>clases individuales</b> desde mañana y durante los próximos 6 días de clase, nunca para el mismo día. Cancela sin penalización hasta 12 horas antes.' },
      { sel: '.pt-routebar', mood: 'present', t: '🧭 Tu camino', d: 'Tu ruta va de A1 a B2. Cada módulo se abre cuando <b>apruebas el examen final</b> del anterior.' },
      { sel: '#pt-plans', mood: 'idea', t: '💳 Tu plan', d: pl.premium ? 'Tienes <b>Premium</b>: toda la plataforma + clases individuales con profes.' : pl.paid ? 'Tienes <b>Plataforma</b>: toda la plataforma. Si quieres clases con profes, pásate a Premium.' : 'Aquí ves los planes para <b>desbloquear toda tu ruta</b>.' },
      { sel: '#out', mood: 'watch', t: '⏻ Salir', d: 'Con este botón cierras tu sesión. Tu progreso queda guardado en la nube.' },
      { mood: 'thumbs', t: '¡Listo! 🚀', d: '¡Vamos a tu ruta de aprendizaje!', last: true },
    ];
    const steps = all.filter(x => !x.sel || ($(x.sel) && $(x.sel).offsetParent));
    const ov = h(`<div id="tour"><div class="tour-hole"></div><div class="tour-card"></div></div>`); document.body.appendChild(ov);
    const hole = $('.tour-hole', ov), card = $('.tour-card', ov); let i = 0;
    const end = (go) => { ov.remove(); window.removeEventListener('resize', place); window.removeEventListener('scroll', place); const q = P.get();
      if (go) { M.confetti && M.confetti(1500); if (!q.module && q.type !== 'staff') route('placement'); else if (a && a.ready) location.href = a.url; } };
    function place() {
      const st = steps[i]; const el = st.sel && $(st.sel);
      if (!el) { hole.style.cssText = 'left:50%;top:40%;width:0;height:0'; card.classList.add('center'); card.style.cssText = ''; return; }
      card.classList.remove('center'); const r = el.getBoundingClientRect(), pad = 8;
      hole.style.cssText = `left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px`;
      const cw = Math.min(380, innerWidth - 24); const ch = card.offsetHeight || 220;
      let top = r.bottom + 16; if (top + ch > innerHeight - 10) top = Math.max(10, r.top - ch - 16);
      const left = Math.min(Math.max(12, r.left + r.width / 2 - cw / 2), innerWidth - cw - 12);
      card.style.cssText = `left:${left}px;top:${top}px;width:${cw}px`;
    }
    function show() {
      const st = steps[i]; const el = st.sel && $(st.sel);
      card.innerHTML = `<div class="tour-in">${M.mascot('tour-mra', st.mood)}<div><div class="tour-n">${i + 1} / ${steps.length}</div><h3>${st.t}</h3><p>${st.d}</p></div></div>
        <div class="tour-bar"><button class="btn w sm" id="tskip">${st.last ? 'Cerrar' : 'Saltar tour'}</button><div class="grow"></div>${i ? '<button class="btn w sm" id="tprev">←</button>' : ''}<button class="btn k" id="tnext">${st.last ? (p.module || p.type === 'staff' ? '¡Vamos! →' : '📝 Tomar mi examen →') : 'Siguiente →'}</button></div>`;
      $('#tskip', card).onclick = () => end(false);
      if (i) $('#tprev', card).onclick = () => { i--; show(); };
      $('#tnext', card).onclick = () => { if (st.last) end(true); else { i++; show(); } };
      if (el) { el.scrollIntoView({ block: 'center' }); setTimeout(place, 80); } else place();
      sfx('tap');
    }
    window.addEventListener('resize', place); window.addEventListener('scroll', place, { passive: true });
    show();
  }
  /* ---------- personalización del perfil ---------- */
  const EN = { '': 'Original', '#E3242B': 'Red', '#0B2A5B': 'Navy blue', '#f2f2f2': 'White', '#E3242B': 'Yellow', '#0B2A5B': 'Green', '#3AA0E8': 'Light blue', '#1D4A9A': 'Purple', '#1D4A9A': 'Pink', '#8A8F98': 'Gray', '#8a8f98': 'Gray', '#E3242B': 'Orange',
    '#2a2a2a': 'Black', '#222222': 'Black', '#E3242B': 'Khaki', '#ececec': 'White', '#E3242B': 'Brown' };
  const POSE_EN = { welcome: 'Welcome!', smile: 'Smile', thumbs: 'Thumbs up', celebrate: 'Celebrate', wink: 'Wink', wow: 'Wow!', idea: 'Idea', point: 'Number one', pointside: 'Look!', present: 'Present', shrug: 'I don\'t know', think: 'Think', watch: 'Time!' };
  const HAT_EN = { none: ['🚫', 'No hat'], cap: ['🧢', 'Cap'], grad: ['🎓', 'Graduation cap'], beanie: ['🧶', 'Beanie'], cowboy: ['🤠', 'Cowboy hat'], crown: ['👑', 'Crown'], party: ['🥳', 'Party hat'], tophat: ['🎩', 'Top hat'], chef: ['👨‍🍳', 'Chef\'s hat'], helmet: ['⛑️', 'Hard hat'] };
  const BG_EN = { red: 'Red', navy: 'Navy', yellow: 'Yellow', sky: 'Sky blue', green: 'Green', purple: 'Purple', pink: 'Pink', white: 'White', usa: 'USA' };
  const BANNERS = [['w', 'White', '#fff'], ['red', 'Red', '#E3242B'], ['navy', 'Navy', '#0B2A5B'], ['yellow', 'Yellow', '#E3242B'], ['green', 'Green', '#0B2A5B'], ['sky', 'Sky blue', '#3AA0E8'], ['purple', 'Purple', '#1D4A9A']];
  function squareJPEG(src, size = 320) {
    const cv = document.createElement('canvas'); cv.width = cv.height = size; const ctx = cv.getContext('2d');
    const w = src.videoWidth || src.naturalWidth || src.width, hh = src.videoHeight || src.naturalHeight || src.height, m = Math.min(w, hh);
    ctx.drawImage(src, (w - m) / 2, (hh - m) / 2, m, m, 0, 0, size, size); return cv.toDataURL('image/jpeg', .85);
  }
  /* ---------- 🔐 v393: privacidad y mis datos (Ley 1581): autorización, promociones y solicitudes ---------- */
  // 🏆 v538 · Ranking de su nivel (misma edad y mismo módulo): Racha y Esta semana
  async function rankModal() {
    if (!window.MRAC || !MRAC.code()) return M.toast('Entra con tu código para ver el ranking.');
    const m = M.modal(`<div class="r6"><div class="r6hd"><span class="r6ic">${MRI('trophy')}</span><div><h3>Ranking</h3><p class="r6p">Practica cada día y sube de puesto en tu nivel.</p></div></div><div class="r6bd"><div class="r6t"><button class="on" data-rt="streak">Racha</button><button data-rt="week">Esta semana</button></div><div class="r6b"><p class="r6l">Cargando…</p></div><p class="r6f">Racha: días seguidos practicando · Esta semana: lecciones hechas</p></div></div>`, { x: true }); m.classList.add('r6m'); // 🏆 v617: con el color de cada edad
    try { const prevOn = $$('.db-pgnav button.on, .sd-tab button.on').filter(x => !x.hasAttribute('data-rank')); prevOn.forEach(x => x.classList.remove('on')); $$('[data-rank]').forEach(x => x.classList.add('on'));
      const mo = new MutationObserver(() => { if (document.body.contains(m)) return; mo.disconnect(); $$('[data-rank]').forEach(x => x.classList.remove('on')); prevOn.forEach(x => x.classList.add('on')); }); mo.observe(document.body, { childList: true, subtree: true }); } catch (e) { } // v870: mientras el ranking está abierto, «Ranking» queda seleccionado en el menú
    const box = $('.r6b', m); const r = await MRAC.call('rankAll', { code: MRAC.code() }).catch(() => null);
    if (!r || !r.ok) { box.innerHTML = '<p class="r6l">No pudimos cargar el ranking. Inténtalo de nuevo en un momento.</p>'; return; }
    try { const sp = $('.r6p', m); if (sp) sp.textContent = 'Compárate con ' + ({ kids: 'los niños', teens: 'los jóvenes' }[r.age] || 'los adultos') + ' de toda la escuela.'; } catch (e) { } // v873: misma edad, todos los módulos
    const ini = (n) => esc(String(n || '?').trim().charAt(0).toUpperCase());
    const val = (k, v) => k === 'streak' ? (v === 1 ? '1 día' : v + ' días') : (v === 1 ? '1 lección' : v + ' lecciones');
    const draw = (k) => { const B = r[k] || { top: [] }; const meIn = B.top.some(x => x.me && x.n === B.pos);
      const tip = B.pos === 1 ? (B.v ? 'Vas de primero. ¡Sigue así!' : 'Haz una lección y toma el primer puesto') : B.next ? `Una lección hoy te sube al puesto ${B.next}` : 'Practica hoy y mantén tu puesto';
      box.innerHTML = B.top.map(x => `<div class="r6r${x.me ? ' me' : ''}"><span class="r6n${x.n <= 3 ? ' top' : ''}">${x.n}</span><span class="r6a">${ini(x.name)}</span><span class="r6m"><span class="r6nm">${x.me ? 'Tú' : esc(x.name)}</span>${x.lv ? `<i class="r6lv">${esc(x.lv)}</i>` : ''}</span><span class="r6v">${val(k, x.v)}</span></div>`).join('')
        + (meIn ? `<p class="r6tip">${tip}</p>` : `<div class="r6me"><span class="r6n">${B.pos}</span><span class="r6a">${ini((P.get() || {}).first || 'T')}</span><span class="r6m">Tú<small>${tip}</small></span><span class="r6v">${val(k, B.v)}</span></div>`)
        + (r.hidden ? '<p class="r6h">No apareces para los demás. Puedes cambiarlo en Mi cuenta → Privacidad.</p>' : '');
      $$('[data-rt]', m).forEach(b => b.classList.toggle('on', b.dataset.rt === k)); };
    $$('[data-rt]', m).forEach(b => b.onclick = () => draw(b.dataset.rt)); draw('streak');
  }
  /* v914 · «Políticas y acuerdos»: una ventana pequeña con reservas, mi acuerdo y privacidad */
  function polAcc() {
    const q = P.get() || {}, staff = q.type === 'staff';
    const m = M.modal(`<div class="pa-m"><h3>Políticas y acuerdos</h3><p class="pa-s">Todo lo que aceptaste, en un solo lugar.</p><div class="pa-b"><button type="button" class="btn w" data-pa="pol">${MRI('clip')} Reservas y cancelaciones</button>${!staff && P.plan().paid ? `<button type="button" class="btn w" data-pa="agree">${MRI('file')} Mi acuerdo · copia PDF</button>` : ''}${staff ? '' : `<button type="button" class="btn w" data-pa="priv">${MRI('unlock')} Privacidad y mis datos</button>`}</div></div>`, { x: true });
    m.classList.add('pa-mo');
    $$('[data-pa]', m).forEach(b => b.onclick = () => { const k = b.dataset.pa; m.remove(); if (k === 'pol') { if (window.MRPOLICY) MRPOLICY.show(); } else if (k === 'agree') { if (window.MRAGREE) MRAGREE.open(); } else privModal(); });
  }
  async function privModal() {
    const m = M.modal(`<div class="pvm"><div class="pd-hd"><span class="pd-ic">${MRI('shield')}</span><div><h3>Privacidad y mis datos</h3><small>Tus datos son tuyos. Aquí manejas tu autorización y tus derechos.</small></div></div><div class="pd-body"><p class="muted center">Cargando…</p></div></div>`, { x: true });
    const body = $('.pd-body', m); const r = await (window.MRAC && MRAC.me ? MRAC.me(true).catch(() => null) : null); const st = (r && r.student) || {};
    const when = st.datosOk ? new Date(String(st.datosOk).replace(' ', 'T') + (/[zZ+-]\d*$/.test(st.datosOk) ? '' : '-05:00')) : null;
    const whenTx = when && !isNaN(when) ? when.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' + when.toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit', hour12: true }) : 'Al crear tu acceso';
    let mk = st.mkt !== 'no';
    const row = (ic, b, sm, right, act) => `<${act ? 'button' : 'div'} class="pd-row"${act ? ` data-pv="${act}"` : ''}><i>${MRI(ic)}</i><span><b>${b}</b><small>${sm}</small></span>${right || ''}</${act ? 'button' : 'div'}>`;
    body.innerHTML = row('check', 'Autorizaste el tratamiento de tus datos', whenTx).replace('<i>', '<i class="ok">')
      + `<label class="pd-row pd-sw"><i>${MRI('mail')}</i><span><b>Novedades y promociones</b><small>Por WhatsApp y correo</small></span><input type="checkbox" id="pv-mk" ${mk ? 'checked' : ''}><em></em></label>`
      + row('file', 'Ver la política de privacidad', 'Completa y actualizada', MRI('chev', 'pd-ar'), 'pol')
      + row('pen', 'Consultar mis datos', 'Te respondemos en máximo 10 días hábiles', MRI('chev', 'pd-ar'), 'consulta')
      + row('pen', 'Corregir mis datos', 'Te respondemos en máximo 15 días hábiles', MRI('chev', 'pd-ar'), 'corregir')
      + row('trash', 'Pedir que borren mis datos', 'Te respondemos en máximo 15 días hábiles', MRI('chev', 'pd-ar'), 'borrar');
    if ($('#pv-rk', m)) $('#pv-rk', m).onchange = async (e) => { const v = e.target.checked; const x = await MRAC.call('privSet', { code: MRAC.code(), op: 'rank', v }).catch(() => null); if (x && x.ok) M.toast(v ? 'Listo: apareces en el ranking' : 'Listo: ya no apareces en el ranking'); else { e.target.checked = !v; M.toast('No se pudo guardar. Inténtalo de nuevo.'); } };
    $('#pv-mk', m).onchange = async (e) => { const v = e.target.checked; const x = await MRAC.call('privSet', { code: MRAC.code(), op: 'mkt', v }).catch(() => null); if (x && x.ok) M.toast(v ? 'Listo: recibirás novedades y promociones' : 'Listo: ya no te enviaremos promociones'); else { e.target.checked = !v; M.toast('No se pudo guardar. Intenta de nuevo.'); } };
    const ASK = { consulta: ['Consultar mis datos', 'Te enviaremos qué datos tenemos tuyos y para qué los usamos.', '¿Algo en especial que quieras saber? (opcional)'], corregir: ['Corregir mis datos', 'Cuéntanos qué dato está mal y cuál es el correcto.', 'Ej: mi correo correcto es…'], borrar: ['Pedir que borren mis datos', 'Borraremos tus datos, salvo los que la ley nos obliga a conservar (por ejemplo, los de pagos). Si tienes un plan activo, perderás el acceso.', '¿Quieres contarnos el motivo? (opcional)'] };
    $$('[data-pv]', m).forEach(b => b.onclick = () => { const k = b.dataset.pv; if (k === 'pol') { window.open('privacidad.html', '_blank'); return; }
      const [t, d, ph] = ASK[k]; body.innerHTML = `<h4 class="pd-t">${t}</h4><p class="muted">${d}</p><textarea class="inp" id="pv-msg" rows="3" maxlength="600" placeholder="${ph}"></textarea><div class="row" style="margin-top:10px"><button class="btn w" id="pv-no">Volver</button><button class="btn ${k === 'borrar' ? 'r' : 'k'}" id="pv-ok">Enviar solicitud</button></div>`;
      $('#pv-no', m).onclick = () => { m.remove(); privModal(); };
      $('#pv-ok', m).onclick = async () => { if (k === 'corregir' && !$('#pv-msg', m).value.trim()) return M.toast('Cuéntanos qué dato quieres corregir'); const ok = $('#pv-ok', m); ok.disabled = true; ok.textContent = 'Enviando…';
        const x = await MRAC.call('privSet', { code: MRAC.code(), op: 'req', type: k, msg: $('#pv-msg', m).value }).catch(() => null);
        if (!x || !x.ok) { ok.disabled = false; ok.textContent = 'Enviar solicitud'; return M.toast('No se pudo enviar. Intenta de nuevo.'); }
        body.innerHTML = `<div class="center"><span class="pd-ic ok" style="margin:6px auto">${MRI('check')}</span><h4 class="pd-t">Recibimos tu solicitud</h4><p class="muted">Te responderemos a más tardar el <b>${esc(fmtD(x.due, { day: 'numeric', month: 'long' }))}</b>. También te llegó un correo de confirmación.</p><button class="btn k" id="pv-x">Listo</button></div>`; $('#pv-x', m).onclick = () => m.remove(); }; });
  }
  function personalize(tab) {
    const p = P.get(); const L = P.look(); let av = Object.assign(MRAV.def(), L.av || {});
    app.innerHTML = `<div class="wrap me-wrap">
      <div class="me-top"><button class="btn w sm" id="back">← Mi perfil</button><div><h1>🎨 Personaliza tu perfil</h1><p class="muted">Customize your profile · Haz tu plataforma más tuya</p></div></div>
      <div class="me-tabs"><button data-t="av">🧑‍🏫 Mi Mr. Arrieta</button><button data-t="photo">📸 Mi foto</button><button data-t="plat">✨ Mi plataforma</button></div>
      <div id="me-body"></div></div>`;
    $('#back').onclick = () => route('home');
    $$('.me-tabs button').forEach(b => b.onclick = () => show(b.dataset.t));
    const done = (msg) => { sfx('win'); M.toast(msg); topbar(); };
    function show(t) {
      $$('.me-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
      const body = $('#me-body'); const L = P.look();
      if (t === 'photo') {
        body.innerHTML = `<div class="card me-photo"><div class="me-ph">${L.photo ? `<img src="${L.photo}" alt="">` : `<span>${esc(P.initials())}</span>`}</div>
          <h2>My photo · Mi foto</h2><p class="muted">Tómate una selfie o sube una foto. Se recorta en círculo y se guarda solo en tu perfil.</p>
          <div class="me-btns"><button class="btn k" id="cam">📸 Tomar foto</button><button class="btn w" id="up">🖼️ Subir foto</button>${L.photo ? '<button class="btn w" id="rm">🗑️ Quitar</button>' : ''}</div>
          ${L.photo ? `<label class="me-chk"><input type="checkbox" id="usep" ${L.pic === 'photo' ? 'checked' : ''}><span>Usar mi foto como foto de perfil</span></label>` : ''}
          <input type="file" id="fi" accept="image/*" hidden><input type="file" id="fc" accept="image/*" capture="user" hidden></div>`;
        const setPhoto = (u) => { P.setLook({ photo: u, pic: 'photo' }); done('¡Foto guardada! 📸'); show('photo'); };
        const fromFile = (f) => { if (!f) return; const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => setPhoto(squareJPEG(im)); im.src = r.result; }; r.readAsDataURL(f); };
        $('#fi').onchange = e => fromFile(e.target.files[0]); $('#fc').onchange = e => fromFile(e.target.files[0]);
        $('#up').onclick = () => $('#fi').click();
        $('#cam').onclick = async () => {
          if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) return $('#fc').click();
          let st; try { st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 640 }, audio: false }); } catch (e) { return $('#fc').click(); }
          const m = M.modal(`<h3 class="center">📸 Say cheese! · ¡Sonríe!</h3><div class="me-cam"><video autoplay playsinline muted></video><i class="me-ring"></i></div><div class="row"><button class="btn k" id="snap">📸 Tomar foto</button><button class="btn w" id="cx">Cancelar</button></div>`, { x: true });
          const v = $('video', m); v.srcObject = st; const stop = () => st.getTracks().forEach(t => t.stop());
          const close = () => { stop(); m.remove(); }; $('#cx', m).onclick = close; const mx = $('.mx', m); if (mx) mx.addEventListener('click', stop);
          $('#snap', m).onclick = () => { const cv = document.createElement('canvas'); cv.width = v.videoWidth; cv.height = v.videoHeight; const c = cv.getContext('2d'); c.translate(cv.width, 0); c.scale(-1, 1); c.drawImage(v, 0, 0); close(); setPhoto(squareJPEG(cv)); };
        };
        if ($('#rm')) $('#rm').onclick = () => { P.setLook({ photo: '', pic: L.pic === 'photo' ? (L.head ? 'avatar' : '') : L.pic }); done('Foto eliminada'); show('photo'); };
        if ($('#usep')) $('#usep').onchange = e => { P.setLook({ pic: e.target.checked ? 'photo' : (L.head ? 'avatar' : '') }); done(e.target.checked ? 'Tu foto es tu foto de perfil ✅' : 'Listo'); };
      } else if (t === 'av') {
        const cur = (k) => { const v = av[k]; if (k === 'pose') return POSE_EN[v]; if (k === 'hat') return HAT_EN[v].join(' '); if (k === 'bg') return BG_EN[v]; if (k === 'sticker') return v || '—'; const L2 = { shirt: MRAV.SHIRTS, pants: MRAV.PANTS, shoes: MRAV.SHOES }[k]; const it = L2.find(x => x[0] === v) || L2[0]; return `<i class="me-dot" style="background:${it[2]}"></i>${EN[v] || it[1]}`; };
        const acc = (k, t, inner, open) => `<details class="card me-acc" data-sec="${k}" ${open ? 'open' : ''}><summary><span>${t}</span><em class="me-cur" data-cur="${k}">${cur(k)}</em><b class="me-chev">▾</b></summary><div class="me-accb">${inner}</div></details>`;
        const sw = (k, list) => list.map(([hx, es, col]) => `<button class="me-sw${av[k] === hx ? ' on' : ''}" data-k="${k}" data-v="${hx}" title="${es}"><i style="background:${col}"></i><small>${EN[hx] || es}</small></button>`).join('');
        body.innerHTML = `<div class="me-av">
          <div class="me-prev card"><div class="me-stage" id="stage"><img id="pv" alt="Mi Mr. Arrieta"><b class="me-stk" id="stk"></b></div>
            <button class="btn w block" id="rnd">🎲 Surprise me!<span class="me-lg"> · Sorpréndeme</span></button>
            <button class="btn k block lg" id="sv">✅ Guardar<span class="me-lg"> mi Mr. Arrieta</span></button>
            <label class="me-chk"><input type="checkbox" id="guide" ${L.guide ? 'checked' : ''}><span>Que <b>mi Mr. Arrieta</b> me acompañe en todas mis lecciones</span></label></div>
          <div class="me-opts">
            ${acc('pose', '👤 Pose · Postura', `<div class="me-poses" data-noguide>${MRAV.POSES.map(x => `<button class="me-pose${av.pose === x ? ' on' : ''}" data-k="pose" data-v="${x}"><img src="mra-${x}.webp" alt="" loading="lazy"><small>${POSE_EN[x]}</small></button>`).join('')}</div>`, true)}
            ${acc('shirt', '👕 Shirt · Camiseta', `<div class="me-sws">${sw('shirt', MRAV.SHIRTS)}</div>`)}
            ${acc('pants', '👖 Pants · Pantalón', `<div class="me-sws">${sw('pants', MRAV.PANTS)}</div>`)}
            ${acc('shoes', '👟 Shoes · Zapatos', `<div class="me-sws">${sw('shoes', MRAV.SHOES)}</div>`)}
            ${acc('hat', '🎩 Hat · Sombrero', `<div class="me-hats">${Object.keys(MRAV.HATS).map(x => `<button class="me-hat${av.hat === x ? ' on' : ''}" data-k="hat" data-v="${x}"><b>${HAT_EN[x][0]}</b><small>${HAT_EN[x][1]}</small></button>`).join('')}</div>`)}
            ${acc('bg', '🖼️ Background · Fondo', `<div class="me-sws">${Object.keys(MRAV.BGS).map(x => `<button class="me-sw${av.bg === x ? ' on' : ''}" data-k="bg" data-v="${x}"><i style="background:linear-gradient(135deg,${MRAV.BGS[x][0]},${MRAV.BGS[x][1]})"></i><small>${BG_EN[x]}</small></button>`).join('')}</div>`)}
            ${acc('sticker', '⭐ Sticker', `<div class="me-hats">${MRAV.STICKERS.map(x => `<button class="me-hat stk${av.sticker === x ? ' on' : ''}" data-k="sticker" data-v="${x}"><b>${x || '🚫'}</b></button>`).join('')}</div>`)}
          </div></div>`;
        let tok = 0;
        const paint = () => { const bg = MRAV.BGS[av.bg] || MRAV.BGS.red; $('#stage').style.background = `linear-gradient(135deg,${bg[0]},${bg[1]})`; $('#stk').textContent = av.sticker || '';
          const my = ++tok; $('#stage').classList.add('busy'); MRAV.full(av).then(u => { if (my !== tok) return; $('#pv').src = u; $('#stage').classList.remove('busy'); }); };
        const mark = () => { $$('[data-k]', body).forEach(b => b.classList.toggle('on', av[b.dataset.k] === b.dataset.v)); $$('[data-cur]', body).forEach(e => e.innerHTML = cur(e.dataset.cur)); };
        $$('.me-acc', body).forEach(d => d.addEventListener('toggle', () => { if (d.open) { $$('.me-acc', body).forEach(o => { if (o !== d) o.open = false; }); const op = $('.me-opts', body); setTimeout(() => { if (op) op.scrollTo({ top: Math.max(0, d.offsetTop - 4), behavior: 'smooth' }); }, 40); } })); // 🧍 la pantalla queda quieta: solo se desplaza la lista de opciones, Mr. Arrieta siempre a la vista
        $$('[data-k]', body).forEach(b => b.onclick = () => { av[b.dataset.k] = b.dataset.v; sfx('tap'); mark(); paint(); });
        $('#rnd').onclick = () => { const pick = (a) => a[Math.floor(Math.random() * a.length)]; av = { pose: pick(MRAV.POSES), shirt: pick(MRAV.SHIRTS)[0], pants: pick(MRAV.PANTS)[0], shoes: pick(MRAV.SHOES)[0], hat: pick(Object.keys(MRAV.HATS)), bg: pick(Object.keys(MRAV.BGS)), sticker: pick(MRAV.STICKERS) }; mark(); paint(); };
        $('#sv').onclick = async () => { const b = $('#sv'); b.disabled = true; b.textContent = 'Guardando…'; let head = ''; try { head = await MRAV.head(av); } catch (e) { }
          const guide = $('#guide').checked; P.setLook({ av: Object.assign({}, av), head, pic: head ? 'avatar' : (L.pic || ''), guide });
          MRAV.applyGuide(guide ? av : null); M.confetti(1200); done('¡Tu Mr. Arrieta quedó genial! 🎉'); b.disabled = false; b.textContent = '✅ Guardar mi Mr. Arrieta';
          const m = M.modal(`<div class="center">${P.avHTML('pt-av big')}<h3>Looking good! 😎</h3><p>Tu Mr. Arrieta ahora es tu <b>foto de perfil</b>${guide ? ' y te acompañará en tus lecciones' : ''}.</p><button class="btn k block" id="ok">Ver mi perfil</button><button class="btn w block" id="st" style="margin-top:8px">Seguir personalizando</button></div>`, { x: true });
          $('#ok', m).onclick = () => { m.remove(); route('home'); }; $('#st', m).onclick = () => m.remove(); };
        $('#guide').onchange = e => { if (L.av || P.look().av) { P.setLook({ guide: e.target.checked }); MRAV.applyGuide(e.target.checked ? (P.look().av || av) : null); M.toast(e.target.checked ? 'Tu Mr. Arrieta te acompañará en las lecciones 🙌' : 'Volverá el Mr. Arrieta original'); } };
        paint();
      } else {
        const opt = (v, lbl, dis) => `<label class="me-radio${dis ? ' dis' : ''}"><input type="radio" name="pic" value="${v}" ${(L.pic || '') === v ? 'checked' : ''} ${dis ? 'disabled' : ''}> ${lbl}</label>`;
        body.innerHTML = `<div class="card me-plat">
          <h3>🖼️ Profile picture · Foto de perfil</h3>
          <div class="me-radios">${opt('', `<span class="pt-av sm">${esc(P.initials())}</span> Mis iniciales`)}${opt('photo', `${L.photo ? `<span class="pt-av sm has"><img src="${L.photo}"></span>` : '📸'} Mi foto`, !L.photo)}${opt('avatar', `${L.head ? `<span class="pt-av sm has"><img src="${L.head}"></span>` : '🧑‍🏫'} Mi Mr. Arrieta`, !L.head)}</div>
          <h3>👋 Nickname · ¿Cómo quieres que te salude?</h3><input class="inp" id="nick" maxlength="20" placeholder="${esc(p.first)}" value="${esc(L.nick || '')}">
          <p class="muted pt-small">Tu nombre completo se sigue usando en certificados y reportes.</p>
          <label class="me-chk"><input type="checkbox" id="guide2" ${L.guide ? 'checked' : ''} ${L.av ? '' : 'disabled'}><span>Que <b>mi Mr. Arrieta personalizado</b> me acompañe en todas mis lecciones${L.av ? '' : ' <small class="muted">(primero crea tu Mr. Arrieta)</small>'}</span></label>
          <button class="btn k block lg" id="svp">✅ Guardar</button></div>`;
        let ban = L.banner || 'w';
        $('#svp').onclick = () => { const r = $('input[name=pic]:checked', body); const guide = $('#guide2').checked;
          P.setLook({ pic: r ? r.value : '', nick: $('#nick').value.trim(), banner: ban, guide: !!(guide && L.av) }); MRAV.applyGuide(guide && L.av ? L.av : null); done('¡Cambios guardados! ✅'); route('home'); };
      }
    }
    show(tab || 'av');
  }

  /* ---------- planes y clases con profes (nube) ---------- */
  const fmtD = (iso, o) => { try { return new Date(String(iso).slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CO', o || { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return iso; } };
  const fmtT = (t, iso) => { let ds = ''; if (window.MRCUR && MRCUR.abroad()) { const L = MRCUR.loc(t, iso); t = L.t; ds = L.d > 0 ? ' (+1 día)' : L.d < 0 ? ' (−1 día)' : ''; } const [hh, mm] = String(t || '00:00').split(':').map(Number); const ap = hh >= 12 ? 'p.\u00a0m.' : 'a.\u00a0m.'; return `${((hh + 11) % 12) + 1}:${String(mm || 0).padStart(2, '0')}\u00a0${ap}` + ds; }; const HLB = () => window.MRCUR ? MRCUR.hl() : 'hora Colombia'; // 🌎 v901: en el exterior, la hora de su ciudad // v593: la hora nunca se parte en dos líneas
  // ➕ v617: comprar clases extra desde «Mi plan» (Premium activo)
  document.addEventListener('click', (e) => { const q = e.target.closest && e.target.closest('[data-xq]'), b = e.target.closest && e.target.closest('#pl-xb'); if (!q && !b) return; const c = e.target.closest('.pl-xc'); if (!c) return;
    const nEl = c.querySelector('#pl-xn'); let n = +nEl.textContent || 1; const u = window.MRPLANS && MRPLANS.extra ? MRPLANS.extra() : 35900;
    if (q) { n = Math.max(1, Math.min(10, n + +q.dataset.xq)); nEl.textContent = n; c.querySelector('#pl-xt').textContent = MRPLANS.fmt(u * n); c.querySelector('#pl-xb').textContent = 'Comprar ' + n + (n === 1 ? ' clase extra' : ' clases extra'); c.querySelectorAll('[data-xq]').forEach(x => x.disabled = (+x.dataset.xq < 0 && n <= 1) || (+x.dataset.xq > 0 && n >= 10)); return; }
    const mo = c.closest('.modal'); if (mo) mo.remove(); if (window.MRBUY) MRBUY.extra(b.dataset.xend, n); });
  function planSection() {
    const p = P.get(); if (!p || p.type === 'staff' || !window.MRPLANS) return '';
    const pl = P.plan(); if (pl.legacy && !P.isTrial()) return '';
    const name = ({ free: 'Acceso gratuito', membership: 'Plataforma', premium: 'Premium' }[pl.eff]) || 'Acceso gratuito';
    const ic = MRI(pl.eff === 'premium' ? 'crown' : ({ free: 'gift', membership: 'monitor', premium: 'crown' }[pl.eff] || 'gift'));
    const end = pl.end ? fmtD(pl.end, { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    const sub = pl.grace ? `Tu plan ${esc(MRPLANS.PL[pl.plan] ? MRPLANS.PL[pl.plan].name : '')} venció el ${end}. <b class="pl-warn">Días de gracia: ${pl.graceLeft === 1 ? 'hoy es el último' : 'te quedan ' + pl.graceLeft}</b>` : pl.expired ? `Tu plan ${esc(MRPLANS.PL[pl.plan] ? MRPLANS.PL[pl.plan].name : '')} venció el ${end}. Tu progreso sigue guardado.`
      : pl.eff === 'free' ? 'Prueba de clasificación, tu ruta de aprendizaje y los 3 primeros temas.'
      : `Activo hasta el <b>${end}</b>${pl.daysLeft !== null && pl.daysLeft <= 5 ? ` · <b class="pl-warn">vence en ${pl.daysLeft} día${pl.daysLeft === 1 ? '' : 's'}</b>` : ''}`;
    const renew = pl.expired || (pl.paid && pl.daysLeft !== null && pl.daysLeft <= 5);
    const mine = `<div class="card pl-mine ${pl.eff}${pl.expired ? ' exp' : ''}"><div class="pl-mine-ic">${pl.expired || pl.grace ? MRI('clock') : ic}</div><div class="grow"><span class="lbl">Tu plan actual</span><h2>${pl.expired ? 'Plan vencido' : pl.grace ? 'Días de gracia' : name}</h2><p class="muted">${sub}</p></div></div>`;
    let cardsH = pl.premium && !pl.expired ? '' : MRPLANS.cards(pl.expired || pl.grace ? pl.plan : (pl.eff === 'premium' ? pl.plan : pl.eff), renew);
    /* v899 · plan vencido o en días de gracia: «Tu plan actual» va como primera tarjeta en la misma línea que los planes (se desliza a los lados, sin bajar) */
    const inRow = (pl.expired || pl.grace) && /class="lp-pg pl-in n(\d)"/.test(cardsH);
    if (inRow) cardsH = cardsH.replace(/class="lp-pg pl-in n(\d)">/, (m0, k) => `class="lp-pg pl-in pl-row n${+k + 1}">${mine.replace('class="card pl-mine', 'class="card pl-mine pl-slide')}`);
    return `<div class="sect-title" id="pt-plan"><h2>${MRI('crown')} Mi plan</h2></div>
      ${inRow ? '' : mine}
      ${pl.premium && !pl.expired ? `<div class="card pl-xc"><div class="pl-xh"><span class="pl-xi">${MRI('plus')}</span><div><b>¿Quieres más clases este mes?</b><small>Clases individuales de 50 min · ${MRPLANS.fmt(MRPLANS.extra ? MRPLANS.extra() : 35900)} c/u${end ? ' · valen hasta el ' + fmtD(pl.end, { day: 'numeric', month: 'long' }) : ''}</small></div></div>
        <div class="pl-xr"><span class="pl-xs"><button type="button" data-xq="-1" aria-label="Quitar una clase" disabled>−</button><b id="pl-xn">1</b><button type="button" data-xq="1" aria-label="Agregar una clase">+</button></span><b id="pl-xt">${MRPLANS.fmt(MRPLANS.extra ? MRPLANS.extra() : 35900)}</b></div>
        <button class="btn k block" id="pl-xb" data-xend="${esc(pl.end)}">Comprar 1 clase extra</button><p class="pl-xp">Pagas con Mercado Pago y se suman solas a tu saldo</p></div>` : ''}
      ${cardsH}`; /* v713: con Premium activo solo se compran clases extra (no «Crea tu plan») */
  }
  // sección Premium: grupo, créditos VIP, próximas clases, club — se llena con datos de la nube
  function bookStart() { if (!P.plan().premium && P.plan().fc && !window.__mrBonusOnly) { const mm = M.modal(`<h3>Antes de reservar tu clase gratis</h3><ul class="lv-rules">
        <li><span>📅</span><div><b>¿Para qué día?</b> Elige cualquier día de tu acceso gratis <b>a partir de mañana</b>. Las clases no se reservan para el mismo día.</div></li>
        <li><span>📌</span><div><b>Confírmala:</b> <b>4 horas antes</b> de tu clase te pediremos confirmarla con un toque (si tu clase es en la mañana, <b>la noche anterior</b>). Si no la confirmas a tiempo, se cancela sola.</div></li>
        <li><span>✅</span><div><b>¿Puedo cancelar?</b> Sí, gratis hasta <b>12 horas antes</b>. Así otro estudiante aprovecha el espacio.</div></li>
        <li><span>⏱️</span><div>Es <b>una sola clase</b> de <b>50 minutos</b> con un profe real.</div></li></ul><button class="btn k block lg" id="vb-go">Entendido, reservar →</button>`, { x: true }); $('#vb-go', mm).onclick = () => { mm.remove(); vipBooking(); }; return; } // 🎁 v603
    const mm = M.modal(`<h3>Antes de reservar tu clase individual</h3><ul class="lv-rules">
        <li><span>📅</span><div><b>¿Cuándo puedes reservar?</b> Desde <b>mañana</b> y durante los <b>próximos 6 días de clase</b> (sin domingos ni festivos). Para hoy no se puede reservar.</div></li>
        <li><span>✅</span><div><b>¿Puedo cancelar?</b> Sí, gratis hasta <b>12 horas antes</b> de la clase. La clase vuelve a tu saldo.</div></li>
        <li><span>⚠️</span><div><b>Si cancelas con menos de 12 horas o no te conectas,</b> la clase se descuenta de tu plan.</div></li>
        <li><span>⏱️</span><div>Cada clase dura <b>50 minutos</b>.</div></li></ul><button class="btn k block lg" id="vb-go">Entendido, reservar →</button>`, { x: true }); $('#vb-go', mm).onclick = () => { mm.remove(); vipBooking(); }; } // v531: reservar funciona aunque la sección de clases no haya cargado
  async function live(force, fresh) {
    if (!window.MRAC || !MRAC.code()) return;
    const last = !force && !fresh ? ((MRAC.meLast && MRAC.meLast()) || (MRAC.cachedMe && MRAC.cachedMe())) : null; const T0 = Date.now(); const D = window.__lvd = { s: 'inicio' }; const stp = (x) => { D.s = x + ' ' + Math.round((Date.now() - T0) / 1000) + 's'; }; /* v529: se muestran al instante con la última copia y se actualizan solas */
    if (fresh) document.querySelectorAll('#pt-ann .pt-trial, #pt-ann .pt-mailbad').forEach(e => e.remove());
    const box = $('#pt-live'); const sig = () => { const q = P.get() || {}; return [q.plan, q.planEnd, q.type, q.module, q.expired].map(x => String(x == null ? '' : x)).join('|'); }; const before = sig();
    if (box && P.plan().cls && !last && !fresh) box.innerHTML = '<div class="sect-title"><h2>' + MRI('video') + ' Mi plan</h2></div><div class="card lv-load">⏳ Cargando tus clases…</div>'; if (box && !last && !fresh) setTimeout(() => { try { if (document.body.contains(box) && box.querySelector('.lv-load')) { box.innerHTML = `<div class="sect-title"><h2>${MRI('video')} Mi plan</h2></div><div class="card lv-off"><h3>No pudimos cargar tus clases</h3><p class="muted">La conexión está lenta. Inténtalo de nuevo. <small>(detalle: ${esc((window.__lvd || {}).s || '')})</small></p><button class="btn k" id="lv-retry">Reintentar</button></div>`; const rt = $('#lv-retry'); if (rt) rt.onclick = () => live(true); } } catch (e) { } }, 75000); /* v527: nunca se queda en 'Cargando' */
    if (last) { const pick = (x) => JSON.stringify([x.premium, x.state, x.student && x.student.plan, (x.notifications || []).map(n => n.id + (n.read ? 1 : 0))]); const s0 = sig(); MRAC.me(true).then(x => { if (x && x.ok && sig() !== s0) { topbar(); return home(); } if (x && x.ok && box && document.body.contains(box) && pick(x) !== pick(last)) live(false, x); }).catch(() => { }); }
    stp('esperando datos'); let r = fresh || last || await MRAC.me(force === true); stp(r ? 'datos ok' : 'sin datos'); if (!r && box && document.body.contains(box)) r = await MRAC.me(true); /* v525: un reintento */
    let why = ''; if (!r) { try { const raw = await MRAC.call('me', { code: MRAC.code() }, { timeout: 30000 }); why = raw && raw.err ? String(raw.err) : ''; if (raw && raw.ok) { r = raw; } } catch (e) { } }
    if (!r) { if (box && document.body.contains(box) && P.plan().cls) { box.innerHTML = `<div class="sect-title"><h2>${MRI('video')} Mi plan</h2></div><div class="card lv-off"><h3>No pudimos cargar tus clases</h3><p class="muted">Revisa tu conexión a internet e inténtalo de nuevo.${why ? ' <small>(código: ' + esc(why) + ')</small>' : ''}</p><button class="btn k" id="lv-retry">Reintentar</button></div>`; const rt = $('#lv-retry'); if (rt) rt.onclick = () => live(true); } return; }
    if ((box && !document.body.contains(box)) || !$('#pt-ann')) { stp('pantalla cambió'); return; }
    if (r.ok === false && r.err === 'trial_over') { const c = MRAC.code(); P.clear(); try { sessionStorage.removeItem('mra_me_cache'); } catch (e) { } route('home'); return trialOver(c); }
    if (r.ok === false && r.err === 'moved') { P.clear(); try { sessionStorage.removeItem('mra_me_cache'); } catch (e) { } M.modal(`<div class="center"><div class="to-ic">${MRI('check')}</div><h3>¡Tu plan ya está activo!</h3><p>Te enviamos un <b>código de acceso nuevo</b> a tu correo. El código gratuito ya no funciona: entra con el nuevo.</p><button class="btn k block lg" onclick="location.reload()">Entendido</button></div>`, { x: false }); return; }
    if (r.ok === false && (r.err === 'notfound' || r.err === 'inactive')) { M.toast('Tu acceso ya no está activo. Escríbenos por WhatsApp.'); return; }
    if (before !== sig()) { stp('perfil actualizado'); topbar(); return home(); } // el plan cambió en la nube → actualizar perfil
    const ann = r.conf && r.conf.announcement; if (ann && $('#pt-ann')) $('#pt-ann').innerHTML = `<div class="pt-ann">📣 ${esc(ann)}</div>`;
    try { if (window.MROFR && $('#pt-ofr') && !$('#pt-ofr').dataset.on && (!M.ageGroup || M.ageGroup() === 'adult') && P.plan().premium) { $('#pt-ofr').dataset.on = '1'; const q = P.get() || {}; MROFR.init({ kind: 'est', mount: '#pt-ofr', name: ((q.first || '') + ' ' + (q.last || '')).trim(), call: (a, d) => MRAC.call(a, Object.assign({ code: MRAC.code() }, d || {})) }); } } catch (e) { } // v573: testimonios
    if (r.trialLeft != null && r.trialLeft > 0 && $('#pt-ann')) { const ti = r.trial || {}, n = ti.left != null ? ti.left : r.trialLeft, end = ti.end ? new Date(ti.end + 'T12:00:00') : null; const fd = end ? end.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '') : ''; const last = n <= 1; const gift = ti.extra ? `🎁 Te regalamos <b>${ti.extra} días más</b> · ` : ''; $('#pt-ann').querySelectorAll('.ad-trial').forEach((e) => e.remove()); document.querySelectorAll('.fch-n').forEach((e) => { if (fd) { e.textContent = 'Disponible hasta el ' + fd; e.hidden = false; } }); /* v893 */ /* v872: el aviso nunca sale repetido al refrescar */ $('#pt-ann').insertAdjacentHTML('afterbegin', `<div class="pt-ann ad-trial"><span>${gift || 'Acceso gratuito · '}${last ? '<b>hoy es tu último día</b>' + (fd ? ' (' + fd + ')' : '') : 'te quedan <b>' + n + ' días</b>' + (fd ? ' (hasta el ' + fd + ')' : '')}</span><a href="#" data-plans>Ver planes</a></div>`); } /* v868: días de clase (sin domingos ni festivos) + fecha del último día · mismo aviso sobrio en adultos, jóvenes y niños · días extra de administración */
    refCard(); notesCard();
    if (r.mail && r.mail.bad && $('#pt-ann')) { $('#pt-ann').insertAdjacentHTML('afterbegin', `<div class="pt-ann pt-mailbad"><span>✉️ No hemos podido enviarte correos a <b>${esc(r.mail.email)}</b>. Corrígelo para recibir los avisos de tus clases.</span><button class="btn w sm" id="pt-mailfix">✏️ Corregir mi correo</button></div>`); $('#pt-mailfix').onclick = () => mailEdit(r.mail.email); }
    stp('acuerdo'); if (window.MRAGREE && (P.get() || {}).type !== 'staff' && P.plan().paid) await MRAGREE.check(); stp('mostrando'); // 📄 acuerdo de servicio (una sola vez)
    if (r.premiumErr && !r.premium && box && P.plan().cls) { box.innerHTML = `<div class="sect-title"><h2>${MRI('video')} Mi plan</h2></div><div class="card lv-off"><h3>No pudimos cargar tus clases</h3><p class="muted">Inténtalo de nuevo en un momento. <small>(código: ${esc(String(r.premiumErr).slice(0, 80))})</small></p><button class="btn k" id="lv-retry">Reintentar</button></div>`; const rt = $('#lv-retry'); if (rt) rt.onclick = () => live(true); return; } // v527
    try { const cr0 = r.premium && r.premium.credits, fh = document.querySelector('.fch'); window.__mrBonusOnly = !!(cr0 && cr0.bonusOnly); if (cr0 && cr0.bonusOnly && fh) { /* 🎁 v895: clases agregadas por administración (sin Premium): tarjeta propia en lugar de la clase gratis */ const fd0 = new Date(String(cr0.cycleEnd).slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', ''); const nl = +cr0.vipLeft || 0;
      fh.innerHTML = `<div class="fch-ic">${MRI('gift')}</div><h3>${nl ? `Tienes ${nl} clase${nl === 1 ? '' : 's'} con profe` : 'Ya reservaste tus clases'}</h3><p>${nl ? `Uno a uno y en vivo, 50 minutos. Resérvala${nl === 1 ? '' : 's'} antes del <b>${esc(fd0)}</b>.` : 'Entras desde «Mis próximas clases».'}</p>${nl ? '<button class="fch-b" data-bo-book>Reservar clase</button>' : ''}`;
      const bb = fh.querySelector('[data-bo-book]'); if (bb) bb.onclick = () => { const rw = document.querySelector('.pg-row[data-act="book"]'); if (rw) rw.click(); }; } } catch (e) { }
    if (!r.premium) { if (box) { const q0 = P.get() || {}, st0 = r.state || {}; const wasP = P.plan().premium || /premium/.test(String(st0.plan || q0.plan || ''));
        box.innerHTML = P.plan().grace ? '' : wasP ? `<div class="sect-title"><h2>${MRI('video')} Mi plan</h2></div><div class="card lv-off"><h3>Tu plan Premium no está activo</h3><p class="muted">${st0.planEnd || q0.planEnd ? 'Venció el <b>' + esc(String(st0.planEnd || q0.planEnd).slice(0, 10)) + '</b>. ' : ''}Para reservar clases con profes, renueva tu plan. Si ya pagaste o administración te habilitó clases, pide que actualicen la fecha de tu plan.</p><button class="btn k" id="lv-renew">${MRI('crown')} Renovar mi plan</button></div>` : '';
        const rn = $('#lv-renew'); if (rn) rn.onclick = () => plans(); } return; } /* v525: aviso claro en vez de dejar la sección vacía */
    try { const q = new URLSearchParams(location.search).get('fc'); if (q && !window.__fcLink) { window.__fcLink = 1; try { history.replaceState(null, '', location.pathname); } catch (e) { } setTimeout(() => fcConfirm(q), 600); } } catch (e) { } // 🎁 v603: botón «Sí, voy a asistir» del correo
    try { nextClassCard(r); if (box) { renderLive(box, r); boardsHook(); sdTidy(); } stp('listo'); } catch (e) { stp('error: ' + String(e && e.message || e).slice(0, 90)); try { console.error(e); } catch (er) { } if (box) { box.innerHTML = `<div class="sect-title"><h2>${MRI('video')} Mi plan</h2></div><div class="card lv-off"><h3>No pudimos mostrar tus clases</h3><p class="muted">Inténtalo de nuevo. <small>(detalle: ${esc(D.s)})</small></p><button class="btn k" id="lv-retry">Reintentar</button></div>`; const rt = $('#lv-retry'); if (rt) rt.onclick = () => live(true); } }
    askReview(r.premium && r.premium.reviewDue);
  }
  const ICO = { cam: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4 6h11a2 2 0 0 1 2 2v1.6l3.4-2.3A1 1 0 0 1 22 8.1v7.8a1 1 0 0 1-1.6.8L17 14.4V16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/></svg>', mic: '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z"/></svg>' };
  const TOPICS = {"1":[["The Greetings","Los saludos"],["The Alphabet","El abecedario"],["The Nationalities","Países y nacionalidades"],["Numbers and Colors","Números y colores"],["Verb To Be and A / An","Verbo To Be y A / An"],["Jobs and Occupations","Profesiones y ocupaciones"],["Family and Animals","La familia y los animales"],["The Food vs. The Fruit and Vegetables","Comida, frutas y verduras"],["Weekdays and Months of the Year","Días de la semana y meses"],["The Weather Forecast and the Clothes","El clima y la ropa"],["School Supplies and Parts of the House","Útiles escolares y partes de la casa"],["Singular and Plural Nouns","Singular y plural"],["Demonstrative Pronouns","This, that, these, those"],["There is and There are","Hay (singular vs. plural)"]],"2":[["Telling the Time","Decir la hora"],["The Simple Present","El presente simple"],["The Human Body","El cuerpo humano"],["Physical Appearance Vocabulary","La apariencia física"],["Personalities Adjectives","Adjetivos de personalidad"],["The Simple Past Tense (She was... I went...)","El pasado simple"],["Present/Past Continuous","Presente y pasado continuo"],["Adverbs of Frequency","Adverbios de frecuencia"],["Modal Verbs","Verbos modales"],["Reflexive Pronouns","Pronombres reflexivos"],["Phrasal Verbs","Verbos frasales"]],"3":[["Will and Going To","Will y going to"],["Possessive Adjectives","Adjetivos posesivos"],["Possessive Pronouns","Pronombres posesivos"],["The Present Perfect","El presente perfecto"],["The Past Perfect","El pasado perfecto"],["Prepositions of Time","Preposiciones de tiempo"],["Prepositions of Place","Preposiciones de lugar"],["Comparatives and Superlatives","Comparativos y superlativos"],["Used To and Be/Get Used To","Used to y be/get used to"],["Enough and Wish","Enough y wish"],["Un/Countable Nouns","Sustantivos contables e incontables"],["A Few / Few / Little / A Little","A few, few, little, a little"],["Linking Words","Conectores"]],"4":[["First Conditionals","Primer condicional"],["Second Conditionals","Segundo condicional"],["Third Conditionals","Tercer condicional"],["Verbs + Infinitive or Gerund","Verbos + infinitivo o gerundio"],["So, Neither, Either","So, neither, either"],["Present/Past Perfect Continuous","Presente y pasado perfecto continuo"],["Relative Clauses","Cláusulas relativas"],["Tag Questions","Preguntas coletilla"],["Reported Speech","Estilo indirecto"],["Direct and Indirect Questions","Preguntas directas e indirectas"],["Passive and Active Voice","Voz pasiva y activa"],["Have Something Done","Have/get something done"],["Future Perfect and Continuous","Futuro perfecto y futuro continuo"],["The Future Perfect Continuous","El futuro perfecto continuo"],["Artificial Intelligence and Employment","La inteligencia artificial y el empleo"],["Globalization: Benefits vs. Drawbacks","Globalización: beneficios y desventajas"],["The Impact of Social Media on Mental Health","El impacto de las redes sociales en la salud mental"],["Justice and Fairness (Are we in a fair society?)","Justicia y equidad: ¿vivimos en una sociedad justa?"],["Traditional Education vs. Online Learning","Educación tradicional vs. aprendizaje en línea"],["The Future of Democracy","El futuro de la democracia"],["Space Exploration: Progress or Vanity?","Exploración espacial: ¿progreso o vanidad?"]]};
  // 🎁 Invita a un amigo (referidos) — solo planes pagos activos
  // 📂 secciones que viven en los menús: ocultas hasta que el estudiante las abre (el aviso "no acumulables" queda visible)
  function sdShow(el) { $$('.sd-open').forEach(x => x.classList.remove('sd-open')); const d = el.closest('.lv-duo'); (d || el).classList.add('sd-open'); el.classList.add('sd-open'); }
  function sdTidy() { const n = $('.lv-noacum'), st = $('.lv-stats2'); if (n && st && !n.classList.contains('sd-moved')) { n.classList.add('sd-moved'); st.after(n); } }
  // 📝 tablero de cada clase (lo escribe el profe que dio esa clase) → botón "Ver tablero" en el historial
  async function boardsHook() {
    const r = await MRAC.call('myBoards', { code: MRAC.code() }).catch(() => null); if (!r || !r.ok) return;
    (r.boards || []).filter(b => b.text || (b.imgs || []).length).forEach(b => { const row = document.querySelector(`.lv-hist [data-cid="${b.classId}"]`); if (!row || row.querySelector('.tb-see')) return;
      const bt = document.createElement('button'); bt.className = 'btn w sm tb-see'; bt.innerHTML = MRI('file') + ' Ver tablero'; row.appendChild(bt);
      bt.onclick = (e) => { e.preventDefault(); const m = M.modal(`<h3>📝 Resumen de tu clase</h3><p class="muted">${esc(fmtD(b.date, { weekday: 'short', day: 'numeric', month: 'short' }))} · ${esc(b.teacher || '')}</p>${b.text ? `<div class="tb-board ro">${esc(b.text)}</div>` : ''}${(b.imgs || []).map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener"><img class="tb-pzimg" src="${esc(u)}" alt="Pizarra ${i + 1}" loading="lazy"></a>`).join('')}<button class="btn k block" id="tb-cl" style="margin-top:12px">Cerrar</button>`, { x: true }); $('#tb-cl', m).onclick = () => m.remove(); }; });
    try { window.HCAL && HCAL.redraw && HCAL.redraw(); } catch (e) { } /* v856 */
  }
  // ✏️ Mis apuntes — editor moderno: varias notas, negrita/lista/resaltar, dictado por voz, guardado automático (privados)
  async function notesCard() {
    const el = $('#pt-notes'); if (!el || el.dataset.on) return; el.dataset.on = '1';
    const OK = { B: 1, STRONG: 1, I: 1, EM: 1, U: 1, MARK: 1, UL: 1, OL: 1, LI: 1, BR: 1, DIV: 1, P: 1, SPAN: 1 };
    const clean = (html) => { const d = new DOMParser().parseFromString('<div>' + String(html || '') + '</div>', 'text/html').body.firstChild; const walk = (n) => { [...n.childNodes].forEach(c => { if (c.nodeType === 1) { if (!OK[c.tagName]) { if (/^(SCRIPT|STYLE|IFRAME|OBJECT)$/.test(c.tagName)) c.remove(); else { walk(c); c.replaceWith(...c.childNodes); } return; } const hl = c.tagName === 'SPAN' && /background/.test(c.getAttribute('style') || ''); [...c.attributes].forEach(a => c.removeAttribute(a.name)); if (hl) { const m = document.createElement('mark'); m.append(...c.childNodes); c.replaceWith(m); walk(m); return; } walk(c); } else if (c.nodeType !== 3) c.remove(); }); }; walk(d); return d.innerHTML; };
    let N = { v: 2, notes: [] }, cur = 0, tmr = null;
    el.innerHTML = `<div class="card nt"><div class="nt-h"><div class="nt-hi">${MRI('file')}</div><div class="grow"><h3>Mis apuntes</h3><p>Tu cuaderno personal · solo tú lo ves</p></div><span class="nt-st" id="nt-st">Cargando…</span></div>
      <div class="nt-tabs" id="nt-tabs"></div>
      <input class="nt-ti" id="nt-ti" maxlength="60" placeholder="Título de la nota (ej: Topic 1 · Greetings)">
      <div class="nt-bar"><button type="button" data-cmd="bold" title="Negrita"><b>B</b></button><button type="button" data-cmd="insertUnorderedList" title="Lista">• Lista</button><button type="button" data-cmd="hl" title="Resaltar">🖍 Resaltar</button>${(window.SpeechRecognition || window.webkitSpeechRecognition) ? '<button type="button" id="nt-mic" title="Dictar">🎙️ Dictar</button>' : ''}<span class="grow"></span><button type="button" id="nt-dl" title="Descargar">⬇</button><button type="button" id="nt-del" title="Borrar nota">🗑</button></div>
      <div class="nt-ed" id="nt-ed" contenteditable="true" data-ph="Escribe aquí lo que quieras recordar…"></div>
      <div class="nt-f"><button class="btn k sm" id="nt-sv">💾 Guardar</button><small class="muted" id="nt-ct"></small></div></div>`;
    const ed = $('#nt-ed'), ti = $('#nt-ti'), stt = $('#nt-st');
    const status = (t, ok) => { stt.textContent = t; stt.classList.toggle('ok', !!ok); };
    const r = await MRAC.call('myNotes', { code: MRAC.code() }).catch(() => null); const raw = (r && r.ok && r.text) || '';
    try { const j = JSON.parse(raw); if (j && j.notes) N = j; } catch (e) { if (raw) N.notes = [{ id: 'n1', title: 'Mis apuntes', html: esc(raw).replace(/\n/g, '<br>') }]; }
    if (!N.notes.length) N.notes = [{ id: 'n1', title: '', html: '' }];
    const sync = () => { const n = N.notes[cur]; n.html = clean(ed.innerHTML); n.title = ti.value.trim(); n.upd = new Date().toISOString().slice(0, 10); };
    const words = () => { const w = (ed.innerText || '').trim().split(/\s+/).filter(Boolean).length; $('#nt-ct').textContent = w ? w + ' palabra' + (w === 1 ? '' : 's') : ''; };
    const tabs = () => { $('#nt-tabs').innerHTML = N.notes.map((n, i) => `<button class="nt-tab${i === cur ? ' on' : ''}" data-i="${i}">${esc(n.title || 'Nota ' + (i + 1))}</button>`).join('') + '<button class="nt-tab nt-add" id="nt-add">+ Nueva</button>';
      $$('#nt-tabs [data-i]').forEach(b => b.onclick = () => { sync(); cur = +b.dataset.i; load(); }); $('#nt-add').onclick = () => { sync(); N.notes.push({ id: 'n' + Date.now(), title: '', html: '' }); cur = N.notes.length - 1; load(); ti.focus(); }; };
    const load = () => { const n = N.notes[cur]; ed.innerHTML = clean(n.html); ti.value = n.title || ''; tabs(); words(); };
    const save = async () => { clearTimeout(tmr); sync(); status('Guardando…'); const x = await MRAC.call('myNotesSave', { code: MRAC.code(), text: JSON.stringify(N) }).catch(() => null); if (x && x.ok) status('✓ Guardado', true); else status('⚠️ Sin guardar'); };
    const later = () => { status('Cambios sin guardar'); clearTimeout(tmr); tmr = setTimeout(save, 1500); words(); };
    ed.addEventListener('input', later); ti.addEventListener('input', () => { later(); const b = $(`#nt-tabs [data-i="${cur}"]`); if (b) b.textContent = ti.value || 'Nota ' + (cur + 1); });
    $$('.nt-bar [data-cmd]').forEach(b => b.onmousedown = (e) => { e.preventDefault(); const c = b.dataset.cmd; if (c === 'hl') { try { document.execCommand('styleWithCSS', false, true); } catch (er) { } document.execCommand('hiliteColor', false, '#E3242B'); } else document.execCommand(c); later(); });
    $('#nt-sv').onclick = save;
    $('#nt-dl').onclick = () => { sync(); const txt = N.notes.map(n => (n.title || 'Nota') + '\n' + new DOMParser().parseFromString(n.html.replace(/<br>|<\/(div|p|li)>/g, '\n'), 'text/html').body.textContent).join('\n\n———\n\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/plain' })); a.download = 'mis-apuntes-mrarrieta.txt'; a.click(); };
    $('#nt-del').onclick = () => { if (!confirm('¿Borrar esta nota?')) return; N.notes.splice(cur, 1); if (!N.notes.length) N.notes = [{ id: 'n1', title: '', html: '' }]; cur = Math.max(0, cur - 1); load(); save(); };
    const mic = $('#nt-mic'); if (mic) { let rec = null; mic.onclick = () => { if (rec) { rec.stop(); return; } const SR = window.SpeechRecognition || window.webkitSpeechRecognition; rec = new SR(); rec.lang = 'en-US'; rec.interimResults = false; rec.continuous = true;
      rec.onresult = (e) => { const t = [...e.results].slice(e.resultIndex).map(x => x[0].transcript).join(' '); ed.focus(); document.execCommand('insertText', false, (ed.innerText.trim() ? ' ' : '') + t); later(); };
      rec.onend = () => { rec = null; mic.classList.remove('on'); mic.textContent = '🎙️ Dictar'; }; rec.start(); mic.classList.add('on'); mic.textContent = '⏹ Detener'; }; }
    load(); status(raw ? '✓ Guardado' : 'Nuevo', !!raw);
  }
  async function refCard() {
    const el = $('#pt-ref'); if (!el) return;
    const r = await MRAC.call('refInfo', { code: MRAC.code() }).catch(() => null); if (!r || !r.ok || !r.eligible || !document.body.contains(el)) return;
    const link = location.href.replace(/[^/]*$/, '') + 'inscripcion.html?ref=' + encodeURIComponent(r.code);
    const prem = P.plan().premium; const n = r.count || 0;
    const msg = `¡Hola! Estoy aprendiendo inglés HABLANDO en mrarrieta.com y me encanta. Inscríbete con mi código *${r.code}* y te regalan 1 clase con profe en tu primer mes: ${link}`;
    el.innerHTML = `<div class="pt-refline"><span class="grow">${MRI('gift')} <b>Invita a un amigo:</b> recibe 1 clase con profe de regalo y tú ganas otra cuando se inscriba.${n ? ` <small>· ${n} confirmado${n === 1 ? '' : 's'}</small>` : ''}</span><button class="btn w sm" id="rf-cp">${MRI('copy')} Copiar enlace</button>${n >= 5 ? `<button class="btn k sm" id="rf-cert">${MRI('award')} Certificado</button>` : ''}</div>`;
    $('#rf-cp').onclick = () => { try { navigator.clipboard.writeText(link); M.toast('✅ Enlace copiado'); } catch (e) { prompt('Copia tu enlace:', link); } };
    if ($('#rf-cert')) $('#rf-cert').onclick = () => ambassador();
  }
  function ambassador() {
    const p = P.get() || {}; const name = ((p.first || '') + ' ' + (p.last || '')).trim(); const w = window.open('', '_blank'); if (!w) return M.toast('Permite las ventanas emergentes para ver tu certificado');
    const base = location.href.replace(/[^/]*$/, ''); const d = new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
    w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Certificado de Embajador · ${esc(name)}</title><style>@page{size:landscape;margin:0}body{margin:0;font-family:Arial,Helvetica,sans-serif;background:#fff}.c{box-sizing:border-box;width:100vw;height:100vh;padding:40px;display:flex;align-items:center;justify-content:center}.in{border:10px solid #0B2A5B;outline:4px solid #E3242B;outline-offset:-22px;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px;box-sizing:border-box}img{height:80px}h1{color:#0B2A5B;font-size:40px;margin:18px 0 6px;letter-spacing:.04em}h2{color:#E3242B;font-size:20px;margin:0 0 20px;letter-spacing:.2em}.n{font-size:38px;font-weight:800;color:#0B2A5B;border-bottom:3px solid #E3242B;padding:0 30px 6px;margin:6px 0 16px}p{font-size:17px;color:#333;max-width:640px;line-height:1.5}.f{margin-top:26px;font-size:14px;color:#333}.f b{display:block;font-size:16px;color:#0B2A5B}</style></head><body><div class="c"><div class="in"><img src="${base}mra-brand.png" alt="mrarrieta.com"><h1>CERTIFICADO</h1><h2>EMBAJADOR MRARRIETA.COM</h2><p>Se otorga a</p><div class="n">${esc(name)}</div><p>por recomendar mrarrieta.com y ayudar a otras personas a aprender inglés HABLANDO. ¡Gracias por ser parte de nuestra comunidad! 🏅</p><div class="f"><b>John Jairo Arrieta Jaramillo</b>Director de mrarrieta.com · ${esc(d)}</div></div></div><script>setTimeout(()=>print(),600)<\/script></body></html>`); w.document.close();
  }
  // 🧾 estado de mis compras (pendiente / aprobado / rechazado / cancelado)
  // 🧾 v619: «Mis pagos» en Clases: solo lo que el estudiante SÍ pagó, con su comprobante (los intentos sin pagar no se muestran)
  async function myBuys() {
    const el = $('#lv-buys'); if (!el) return;
    const r = await MRAC.call('myBuys', { code: MRAC.code() }).catch(() => null); if (!r || !r.ok || !document.body.contains(el)) return;
    const L = (r.buys || []).filter(b => b.status === 'aprobado'); if (!L.length) { el.innerHTML = ''; return; }
    const what = (b) => b.kind === 'extra' ? (+b.n === 1 ? '1 clase adicional' : b.n + ' clases adicionales') : b.kind === 'fam' ? 'Pago de tu familia' : ((window.MRPLANS && MRPLANS.PL[b.plan] || {}).name || b.plan) + (+b.extra ? ' + ' + b.extra + (+b.extra === 1 ? ' clase extra' : ' clases extra') : '');
    el.innerHTML = `<details class="sp-pay"><summary><span class="sp-ic">${MRI('receipt')}</span><span class="sp-st"><b>Mis pagos</b><small>${L.length} ${L.length === 1 ? 'pago confirmado' : 'pagos confirmados'} · toca para ver tus comprobantes</small></span></summary>
      <div class="sp-l">${L.slice(0, 12).map(b => `<button type="button" class="rc-i sp-i" data-id="${esc(b.id)}"><span class="grow"><b>${esc(what(b))}</b><small>${fmtD(String(b.decidedAt || b.date).slice(0, 10))}${b.receipt ? ' · ' + esc(b.receipt) : ''}</small></span><span class="sp-r"><i class="sp-ok">✓ Pagado</i><b>${window.MRPLANS ? MRPLANS.fmt(b.amount) : b.amount}</b><small>PDF</small></span></button>`).join('')}</div></details>`;
    $$('.sp-i', el).forEach(bt => bt.onclick = () => rcDown(bt));
  }
  // ⭐ al terminar una clase individual: pedirle su opinión del profe (pública)
  function askReview(list) {
    if (!list || !list.length || document.querySelector('.modal')) return; const c = list[list.length - 1];
    try { if (sessionStorage.getItem('mra_rv_' + c.id)) return; sessionStorage.setItem('mra_rv_' + c.id, '1'); } catch (e) { }
    let st = 0;
    const m = M.modal(`<div class="center">${(window.MRPROFPIC && MRPROFPIC(c.teacher)) ? `<img class="rv-pic" src="${MRPROFPIC(c.teacher)}" alt="${esc(c.teacher || '')}">` : `<div class="to-ic">${MRI('award')}</div>`}<h3>${c.tc ? '¿Cómo calificas esta experiencia?' : '¿Cómo te fue en tu clase?'}</h3><p>${c.tc ? `<b>${esc(c.teacher || 'Tu profe')}</b> canceló tu clase del ${fmtD(c.date, { day: 'numeric', month: 'long' })} (ya volvió a tu saldo). Si quieres, califica esta experiencia.` : `Califica tu clase con <b>${esc(c.teacher || 'tu profe')}</b> del ${fmtD(c.date, { day: 'numeric', month: 'long' })}.`} Tu opinión es pública y ayuda a otros estudiantes.</p>
      <div class="rv-st">${[1, 2, 3, 4, 5].map(k => `<button type="button" data-s="${k}" aria-label="${k} estrellas">★</button>`).join('')}</div>
      <textarea class="inp" id="rv-t" rows="3" maxlength="600" placeholder="${c.tc ? 'Cuéntanos cómo te sentiste (opcional)' : 'Cuéntanos qué te gustó de la clase (opcional)'}"></textarea>
      <button class="btn k block lg" id="rv-go" style="margin-top:10px">Enviar mi opinión</button><button class="btn w block" id="rv-no" style="margin-top:8px">Más tarde</button></div>`, { x: true });
    $$('.rv-st button', m).forEach(b => b.onclick = () => { st = +b.dataset.s; $$('.rv-st button', m).forEach(x => x.classList.toggle('on', +x.dataset.s <= st)); });
    $('#rv-no', m).onclick = () => m.remove();
    $('#rv-go', m).onclick = async (e) => { if (!st) return M.toast('Elige de 1 a 5 estrellas'); e.currentTarget.disabled = true;
      const r = await MRAC.call('reviewAdd', { code: MRAC.code(), classId: c.id, stars: st, text: $('#rv-t', m).value }).catch(() => null); m.remove();
      M.toast(r && r.ok ? '⭐ ¡Gracias por tu opinión!' : 'No se pudo enviar. Inténtalo más tarde.'); };
  }
  // 📌 «Tu próxima clase»: siempre visible arriba del perfil mientras tenga una clase reservada
  let ncTimer = null;
  // 🎁 v603: clase gratis — hora límite para confirmar y confirmación de un toque
  function fcDl(ms) { const d = new Date(+ms - 5 * 36e5).toISOString(); return fmtD(d.slice(0, 10), { weekday: 'long' }) + ', ' + fmtT(d.slice(11, 16)); }
  async function fcConfirm(id, btn) { if (btn) { btn.disabled = true; btn.innerHTML = '⏳ Confirmando…'; }
    const res = await MRAC.call('fcConfirm', { code: MRAC.code(), classId: id }).catch(() => ({ ok: false }));
    if (res.ok) { const mm = M.modal(`<div class="fc-okm"><span class="fc-okc">${MRI('check')}</span><h3>¡Listo, te esperamos!</h3><p>Tu clase gratis quedó confirmada y tu profe ya sabe que vas. Entra 5 minutos antes desde tu perfil.</p><button class="btn k block" data-x>Entendido</button></div>`, { x: true }); const x = mm.querySelector('[data-x]'); if (x) x.onclick = () => mm.remove(); live(true); }
    else { if (btn) { btn.disabled = false; btn.innerHTML = 'Sí, voy'; } M.toast(res.err === 'fc_early' ? 'Todavía no: te pediremos confirmarla el ' + fcDl(res.at) + '.' : res.err === 'noconf' ? 'Esta clase gratis ya se canceló porque no se confirmó a tiempo.' : res.err === 'state' ? 'Esta clase ya no está activa.' : 'No se pudo confirmar. Inténtalo de nuevo.'); } }
  function nextClassCard(r) {
    const old = $('#pt-nc'); if (old) old.remove(); clearInterval(ncTimer);
    const host = $('#pt-ann'); if (!host || !r || !r.premium) return;
    const startMs = (c) => new Date(c.date + 'T' + String(c.time).slice(0, 5) + ':00-05:00').getTime();
    const up = (r.premium.upcoming || []).filter((c) => c.type === 'vip' && Date.now() < startMs(c) + 50 * 60000).sort((a, b) => startMs(a) - startMs(b));
    const left0 = ((r.premium.credits || {}).vipLeft) || 0, book = () => { const a0 = (P.assigned && P.assigned()) || (P.MODS || [])[0] || {}; const u = a0.url || (P.isTrial && P.isTrial() && P.trialMod && P.trialMod() ? P.trialMod().url : ''); if (u) { location.href = String(u).split('#')[0] + '#temas'; return; } /* v917: «+ Reservar otra» lleva a «Temas del Módulo» donde va, para reservar por tema */ const b = $('#lv-book'); if (b && !b.disabled) b.click(); else { const t = $('#pt-live'); if (t) t.scrollIntoView({ behavior: 'smooth' }); } };
    try { const cr0 = r.premium.credits || {}; if ((up.length || +cr0.vipUsed > 0) && !localStorage.getItem(gK('mra_g1book_v1'))) { localStorage.setItem(gK('mra_g1book_v1'), '1'); if ($('.g1')) { setTimeout(home, 0); return; } } } catch (e) { } // 🧭 guía: ya reservó → paso 4 en verde
    const crF = r.premium.credits || {}, isF = !!crF.free; // 🎁 v603
    if (!up.length && isF) { if (!left0 || !crF.canBook || $('.g1')) return; const e0 = document.createElement('div'); e0.id = 'pt-nc'; e0.className = 'card pt-nc empty';
      e0.innerHTML = `<div class="pt-nc-d"><b>1</b><small>clase</small></div><div class="pt-nc-t"><span class="pt-nc-l">🎁 Tu clase gratis</span><h3>Habla 50 minutos con un profe</h3><p>Elige tu profe, tu día, tu hora y tu tema. Resérvala para un día de tu acceso gratis.</p></div><div class="pt-nc-b"><button class="btn k" data-bk>${MRI('calendar')} Reservar mi clase gratis</button></div>`;
      e0.querySelector('[data-bk]').onclick = book; host.after(e0); return; }
    if (!up.length && left0 && !$('.g1') && document.body.classList.contains('ag-adult') && !isF) { const e1 = document.createElement('div'); e1.id = 'pt-nc'; e1.className = 'card ad-book'; // v609: adultos — tarjeta compacta
      e1.innerHTML = `${fx3() || `<span class="ad-bki">${MRI('calendar')}</span>`}<div class="ad-bkt"><b>Clases con profe</b><small>Te ${left0 === 1 ? 'queda <b>1 clase</b>' : 'quedan <b>' + left0 + ' clases</b>'}<span class="em"> este mes</span></small></div><button class="btn k" data-bk>Reservar</button>`;
      e1.querySelector('[data-bk]').onclick = book; host.after(e1); return; }
    if (!up.length) { if (!left0 || $('.g1')) return; /* 🧭 durante la guía del primer día no se muestra (el paso 3 la invita en su momento) */ const e0 = document.createElement('div'); e0.id = 'pt-nc'; e0.className = 'card pt-nc empty';
      e0.innerHTML = `<div class="pt-nc-d"><b>${left0}</b><small>clase${left0 === 1 ? '' : 's'}</small></div><div class="pt-nc-t"><span class="pt-nc-l">📅 Reserva tu clase</span><div class="fxh">${fx3()}<h3>Aún no tienes clases reservadas</h3></div><p>Te ${left0 === 1 ? 'queda <b>1 clase</b>' : 'quedan <b>' + left0 + ' clases</b>'} individuales en tu plan. ¡Úsalas!</p></div><div class="pt-nc-b"><button class="btn k" data-bk>${MRI('calendar')} Reservar clase</button></div>`;
      e0.querySelector('[data-bk]').onclick = book; host.after(e0); return; }
    const c = up[0], today = P.todayISO(), isToday = c.date === today;
    const tom = new Date(today + 'T12:00:00'); tom.setDate(tom.getDate() + 1); const isTom = c.date === tom.toISOString().slice(0, 10);
    const pic = window.MRPROFPIC && MRPROFPIC(c.teacher);
    const topic = /^El profe elige el tema/.test(String(c.topic || '')) ? 'Tu profe elige el tema' : (c.tpk ? 'Tu profe eligió: ' : '') + (window.MRTH && MRTH.lbl ? MRTH.lbl(c.topic) : String(c.topic || '').replace(/^Módulo \d+ · /, '').replace(/\s*\([^)]*\)$/, '')); // v666 · v671
    const el = document.createElement('div'); el.id = 'pt-nc'; el.className = 'card pt-nc' + (isToday ? ' hoy' : '');
    const paint = () => { const ms = startMs(c) - Date.now(), min = Math.round(ms / 60000);
      const left = ms <= 0 ? '🔴 Tu clase está en curso' : min <= 5 ? '🟢 ¡Ya puedes entrar!' : min < 60 ? `Empieza en ${min} min` : min < 24 * 60 ? `Faltan ${Math.floor(min / 60)} h ${min % 60} min` : (Math.round(min / 1440) === 1 ? 'Falta 1 día' : `Faltan ${Math.round(min / 1440)} días`);
      el.classList.add('nb'); /* v837: «Tu próxima clase» en una franja de una línea (la ruta se ve completa) · cancelar queda en «Mis próximas clases» */
      el.innerHTML = `<div class="pt-nc-d pt-nc-av">${pic ? `<img src="${pic}" alt="">` : `<b class="pt-nc-in">${esc(String(c.teacher || c.th || 'P').replace(/^(Mrs?\.)\s*/, '').split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase())}</b>`}</div>
        <div class="pt-nc-t"><span class="pt-nc-l">${(c.free ? (isToday ? '📌 Hoy es tu clase gratis' : '📌 Tu clase gratis') : isToday ? '📌 Hoy tienes clase' : '📌 Tu próxima clase').replace('📌 ', '')}</span>
          <h3>${isToday ? 'Hoy' : isTom ? 'Mañana' : fmtD(c.date, { weekday: 'long', day: 'numeric', month: 'long' })} · ${fmtT(c.time)}</h3>
          <small class="nb-s">Con ${esc(c.th || c.teacher || 'tu profe')}${topic ? ' · ' + esc(topic) : ''}<b class="pt-nc-c"><span class="nc-w">${left}${up.length > 1 ? ' ·' : ''}</span>${up.length > 1 ? ` <span class="nc-w">y ${up.length - 1} clase${up.length > 2 ? 's' : ''} más reservada${up.length > 2 ? 's' : ''}</span>` : ''}</b></small></div>
        ${c.free && !c.fok ? (Date.now() < c.fask ? `<div class="fc-cf wait"><span>${MRI('clock')} El ${esc(fcDl(c.fask))} te pediremos confirmarla</span></div>` : `<div class="fc-cf"><span>Confírmala antes del ${esc(fcDl(c.fdl))}</span><button class="btn fc-yes" data-fcok>${MRI('check')} Sí, voy</button></div>`) : c.free ? `<div class="fc-cf ok"><span>${MRI('check')} Confirmada · ¡te esperamos!</span></div>` : ''}
        <div class="pt-nc-b">${isToday ? `<a class="btn k" href="clase-en-vivo.html?c=${encodeURIComponent(c.id)}">${MRI('video')} Entrar a la clase</a>` : `<button class="btn w" data-go="#pt-live">Ver mis clases</button>`}${left0 && !isF ? `<button class="btn k" data-bk>+ Reservar otra</button>` : ''}</div>`;
      const g = el.querySelector('[data-go]'); if (g) g.onclick = () => { if (window.MRSTGO) window.MRSTGO('next'); }; // v837: abre de una «Mis próximas clases»
      const bk = el.querySelector('[data-bk]'); if (bk) bk.onclick = book;
      const cx = el.querySelector('[data-cx]'); if (cx) cx.onclick = () => cancelVip(c.id, 'vip', !!c.lateCancel);
      const fo = el.querySelector('[data-fcok]'); if (fo) fo.onclick = () => fcConfirm(c.id, fo); };
    paint(); host.after(el); ncTimer = setInterval(() => { if (!document.body.contains(el)) return clearInterval(ncTimer); paint(); }, 30000);
  }
  /* v856: historial en calendario por mes (como las reservas): toca un día y ves solo esas clases */
  window.HCAL = window.HCAL || {
    st: (c) => { const DS = ' · 1 clase descontada de tu plan', VB = ' · la clase volvió a tu saldo', prof = /por el profe/.test(c.notes || '');
      if (c.free) return c.status === 'done' ? (c.attended ? ['Dictada', ''] : ['No asististe', '']) : c.status === 'noshow' ? ['No asististe', ''] : c.status === 'latecancel' ? ['Cancelación tardía', ''] : c.noconf ? ['Se canceló', 'No la confirmaste a tiempo'] : c.status === 'cancelled' && !prof ? ['Cancelada a tiempo', ''] : c.status === 'tnoshow' || c.status === 'tlate' || c.status === 'cancelled' ? ['Tu profe no pudo', 'Puedes reservarla otra vez'] : [String(c.status || ''), ''];
      if (c.type === 'vip') return c.status === 'done' ? (c.attended ? ['Dictada', DS.slice(3)] : ['No asististe', DS.slice(3)]) : c.status === 'noshow' ? ['No asististe', DS.slice(3)] : c.status === 'latecancel' ? ['Cancelación tardía', DS.slice(3)] : c.status === 'tnoshow' ? ['Tu profe no se conectó', VB.slice(3)] : c.status === 'tlate' || (c.status === 'cancelled' && prof) ? ['Tu profe canceló', VB.slice(3)] : c.status === 'cancelled' ? ['Cancelada a tiempo', 'Sin descuento'] : [String(c.status || ''), ''];
      return c.status === 'done' && c.attended ? ['Asististe', ''] : c.status === 'cancelled' ? ['Cancelada', ''] : ['No asististe', 'Sin penalización']; },
    html: (H, fmtT, esc) => { const L = H.filter((c) => /^\d{4}-\d{2}-\d{2}/.test(String(c.date || ''))); if (!L.length) return '';
      const rows = L.slice().sort((a, b) => (String(a.date) + a.time < String(b.date) + b.time ? -1 : 1)).map((c) => { const s = HCAL.st(c), pic = window.MRPROFPIC && MRPROFPIC(c.teacher); return `<div class="hc-r" data-cid="${esc(c.id || '')}" data-d="${esc(String(c.date).slice(0, 10))}" hidden><span class="hc-t">${fmtT(c.time)}</span><span class="hc-n">${pic ? `<img src="${esc(pic)}" alt="">` : ''}${esc(c.teacher || '')}</span><span class="hc-s">${esc(s[0])}</span>${s[1] ? `<small class="hc-x">${esc(s[1])}</small>` : ''}</div>`; }).join('');
      return `<div class="hc"><div class="mk-mh"><button type="button" class="mk-ar" data-hm="-1" aria-label="Mes anterior">‹</button><b class="hc-mt"></b><button type="button" class="mk-ar" data-hm="1" aria-label="Mes siguiente">›</button></div><p class="mk-sum hc-sum"></p><div class="mk-g hc-g"></div><p class="mk-dl hc-dl"></p><div class="hc-l">${rows}</div><p class="mk-tb hc-tb">Toca «Ver tablero» para ver lo que vio tu profe</p></div>`; },
    bind: (box) => { const hc = box.querySelector('.lv-hist .hc'); if (!hc) return; const MN = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'], DL = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
      const R = [...hc.querySelectorAll('.hc-r')]; if (!R.length) return; const last = R[R.length - 1].dataset.d; let ym = last.slice(0, 7), sel = last;
      const draw = () => { const y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1, nd = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), off = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7, cnt = {};
        R.forEach((r) => { if (r.dataset.d.slice(0, 7) === ym) cnt[+r.dataset.d.slice(8)] = (cnt[+r.dataset.d.slice(8)] || 0) + 1; });
        const tot = Object.values(cnt).reduce((a, b) => a + b, 0); if (sel.slice(0, 7) !== ym) { const ds = Object.keys(cnt).map(Number).sort((a, b) => b - a); sel = ds.length ? ym + '-' + String(ds[0]).padStart(2, '0') : ''; }
        let g = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM'].map((w) => `<div class="mk-wd">${w}</div>`).join('') + '<div></div>'.repeat(off);
        for (let d = 1; d <= nd; d++) { const k = ym + '-' + String(d).padStart(2, '0'), n = cnt[d] || 0; g += n ? `<button type="button" class="mk-d has${k === sel ? ' on' : ''}" data-hd="${k}">${d}<em>${n} ${n > 1 ? 'clases' : 'clase'}</em></button>` : `<div class="mk-d">${d}</div>`; }
        hc.querySelector('.hc-mt').textContent = MN[m] + ' ' + y; hc.querySelector('.hc-sum').textContent = tot ? `${tot} ${tot === 1 ? 'clase' : 'clases'} en ${MN[m].toLowerCase()} · toca un día para verlas` : 'Sin clases este mes';
        hc.querySelector('.hc-g').innerHTML = g; let k = 0; R.forEach((r) => { const on = r.dataset.d === sel; r.hidden = !on; if (on) k++; });
        const dl = hc.querySelector('.hc-dl'); if (sel) { const x = new Date(sel + 'T12:00:00Z'); dl.textContent = `${DL[x.getUTCDay()]} ${x.getUTCDate()} de ${MN[x.getUTCMonth()].toLowerCase()} · ${k} ${k === 1 ? 'clase' : 'clases'}`; dl.hidden = false; } else dl.hidden = true;
        hc.querySelector('.hc-tb').hidden = !R.some((r) => !r.hidden && r.querySelector('.tb-see'));
        hc.querySelectorAll('[data-hd]').forEach((b) => b.onclick = () => { sel = b.dataset.hd; draw(); }); };
      const first = R[0].dataset.d.slice(0, 7);
      hc.querySelectorAll('[data-hm]').forEach((b) => b.onclick = () => { const y = +ym.slice(0, 4), m = +ym.slice(5, 7) - 1 + +b.dataset.hm, d = new Date(Date.UTC(y, m, 1)), n = d.toISOString().slice(0, 7); if (n < first || n > last.slice(0, 7)) return; ym = n; draw(); });
      HCAL.redraw = draw; draw(); } };
  function renderLive(box, r) {
    const pr = r.premium, cr = pr.credits, g = pr.group;
    const up = pr.upcoming || [];
    try { const q0 = up.map(c => window.MRTH && MRTH.parse && MRTH.parse(c.topic)).find(Boolean), m0 = q0 && P.mod(q0.m); window.__mcxUrl = m0 && m0.url ? m0.url : ''; } catch (e) { window.__mcxUrl = ''; } /* v932: «Ver mis clases» lleva al módulo de la clase reservada */
    /* v854: Mis próximas clases por día: 6 días hábiles; cada clase = hora + profe, se abre al tocarla */
    window.MCX = window.MCX || { chev: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>', sel: '',
      days: (t) => { const o = [], b = new Date(t + 'T12:00:00Z'); for (let k = 0; o.length < 7 && k < 21; k++) { const d = new Date(b.getTime() + 86400e3 * k), iso = d.toISOString().slice(0, 10); if (k > 0 && (d.getUTCDay() === 0 || (window.MRFEST && MRFEST.isOff(iso)))) continue; o.push(iso); } return o; }, /* v928: hoy + los 6 días de clase en que se puede reservar */
      strip: (up, t) => { const D = MCX.days(t), n = (d) => up.filter((c) => c.date === d).length, W = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB']; if (!MCX.sel || D.indexOf(MCX.sel) < 0 || !n(MCX.sel) && D.some((d) => n(d))) MCX.sel = n(D[0]) ? D[0] : (D.find((d) => n(d)) || D[0]); return `<div class="cw-wk"><p class="cw-wt">Hoy y tus próximos 6 días de clase</p><div class="cw-ds">${D.map((d, i) => { const x = new Date(d + 'T12:00:00Z'), k = n(d); return `<button type="button" class="cw-d${i ? '' : ' hoy'}" data-wk="${d}"><span>${i ? W[x.getUTCDay()] : 'HOY'}</span><b>${x.getUTCDate()}</b><i class="cw-n${k ? '' : ' no'}" aria-label="${k ? k + (k > 1 ? ' clases' : ' clase') : 'Sin clases'}">${k || ''}</i></button>`; }).join('')}</div><p class="cw-dl"></p></div>`; }, /* v931: número en círculo, como en el portal del profe */
      bind: (box) => { const L = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'], M2 = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
        const sel = (d) => { MCX.sel = d; const x = new Date(d + 'T12:00:00Z'); let k = 0; box.querySelectorAll('.mcx-acc').forEach((a) => { const on = a.dataset.d === d; a.hidden = !on; if (on) k++; }); box.querySelectorAll('.cw-d').forEach((b) => b.classList.toggle('on', b.dataset.wk === d)); const dl = box.querySelector('.cw-dl'); if (dl) dl.textContent = `${L[x.getUTCDay()]} ${x.getUTCDate()} de ${M2[x.getUTCMonth()]} · ${k ? k + ' ' + (k === 1 ? 'clase' : 'clases') : 'sin clases'}`; const e = box.querySelector('.lv-next .cw-emp'); if (e) e.hidden = k > 0; };
        box.querySelectorAll('.lv-next .cw-d').forEach((b) => b.onclick = () => sel(b.dataset.wk));
        box.querySelectorAll('.mcx-h').forEach((h) => h.onclick = () => { const a = h.closest('.mcx-acc'), o = !a.classList.contains('open'); a.classList.toggle('open', o); h.setAttribute('aria-expanded', o ? 'true' : 'false'); a.querySelector('.mcx-b').hidden = !o; });
        if (box.querySelector('.lv-next .cw-d')) sel(MCX.sel); } };
    const today = P.todayISO();
    const pend = (pr.requests || []).find(q => q.status === 'pendiente');
    const dl = cr.cycleEnd ? Math.round((new Date(cr.cycleEnd + 'T12:00:00') - new Date(today + 'T12:00:00')) / 864e5) : 99;
    const pEnd = String(((r && r.state) || {}).planEnd || (P.get() || {}).planEnd || '').slice(0, 10); const nxt = (() => { try { if (!cr.cycleEnd || !pEnd || pEnd <= String(cr.cycleEnd).slice(0, 10) || !cr.vipIncluded) return ''; const d = new Date(String(cr.cycleEnd).slice(0, 10) + 'T12:00:00'); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); } catch (e) { return ''; } })(); // v533: si el plan sigue después de este mes, se dice cuándo llegan las clases nuevas
    const FR = !!cr.free; // 🎁 v603: clase gratis (misma pantalla Premium, con sus textos)
    const nag = FR ? (cr.vipLeft > 0 && cr.canBook && !up.some(c => c.type === 'vip') ? `<div class="lv-nag">${MRI('alert')}<div class="grow">Te queda <b>1 clase gratis</b>. Resérvala antes de que termine tu acceso.</div><button class="btn k sm" data-nagbook>Reservar</button></div>` : '') : cr.vipLeft > 0 && (!up.some(c => c.type === 'vip') || dl <= 7) ? `<div class="lv-nag">${MRI('alert')}<div class="grow">Te ${cr.vipLeft === 1 ? 'queda <b>1 clase</b>' : 'quedan <b>' + cr.vipLeft + ' clases</b>'}${nxt ? ' este mes' : ''}. Úsala${cr.vipLeft === 1 ? '' : 's'} antes del <b>${fmtD(cr.cycleEnd, { day: 'numeric', month: 'long' })}</b>${dl <= 7 ? ' (en ' + dl + ' día' + (dl === 1 ? '' : 's') + ')' : ''}.</div><button class="btn k sm" data-nagbook>Reservar</button></div>` : ''; // ⚠️ recordatorio visible (sin enviar mensajes)
    box.innerHTML = `<div class="sect-title"><h2>${MRI('video')} Mi plan</h2></div>${nag}<div class="lv-wrap">
      <div class="lv-stats2">
        <div class="lv-s2 s-red"><span class="lv-s2i">${MRI('calendar')}</span><div class="lv-s2t"><small>${FR ? 'Tu clase gratis' : 'Clases disponibles'}</small><b>${cr.vipLeft}<em>/ ${cr.vipTotal}</em></b><div class="lv-s2bar"><i style="width:${cr.vipTotal ? Math.round(cr.vipLeft / cr.vipTotal * 100) : 0}%"></i></div><span>${FR ? (cr.vipLeft && cr.canBook ? 'Resérvala dentro de tu acceso' : cr.vipLeft ? 'Ya pasó el tiempo para reservarla' : 'Ya la reservaste') : `Periodo: ${fmtD(cr.cycleStart, { day: 'numeric', month: 'short' })} – ${fmtD(cr.cycleEnd, { day: 'numeric', month: 'short' })}`}</span></div></div>
        <div class="lv-s2 s-blue"><span class="lv-s2i">${MRI('check')}</span><div class="lv-s2t"><small>Clases usadas</small><b>${cr.vipUsed}</b><span>${FR ? 'Incluida en tu acceso gratis: ' + (cr.vipIncluded || 1) : !cr.vipIncluded && cr.vipBonus ? (cr.vipBonus === 1 ? '1 clase de regalo' : cr.vipBonus + ' clases de regalo o adicionales') : 'Incluidas en tu plan: ' + (cr.vipIncluded || 0) + (cr.vipBonus ? ' · + ' + cr.vipBonus + ' adicional' + (cr.vipBonus === 1 ? '' : 'es') : '')}</span></div></div>
        <div class="lv-s2 s-green"><span class="lv-s2i">${MRI('award')}</span><div class="lv-s2t"><small>Clases asistidas</small><b>${r.attendedTotal || 0}</b><span>Desde que empezaste</span></div></div></div>
      <div class="card lv-card lv-vip"><div class="lv-h"><span class="lv-ic ic-vip">${MRI('user')}</span><div><h3>Reserva tu clase individual</h3></div></div>
        ${FR ? `<p class="lv-noacum fc">${cr.vipLeft ? '🎁 Tu clase gratis dura <b>50 minutos</b> con un profe real. Resérvala para un día de tu acceso gratis; cerca de la clase te pediremos confirmarla.' : '🎁 Ya reservaste tu clase gratis. Cerca de la clase te pediremos <b>confirmarla</b> con un toque.'}</p>` : `<p class="lv-noacum">⚠️ Tus clases <b>no son acumulables</b>: resérvalas antes del <b>${fmtD(cr.cycleEnd, { day: 'numeric', month: 'long' })}</b>: después se vencen y no se recuperan.</p>`}
        <button class="btn k lv-bookb" id="lv-book" ${cr.vipLeft && (!FR || cr.canBook) ? '' : 'disabled'}>${cr.vipLeft && (!FR || cr.canBook) ? MRI('calendar') + (FR ? ' Reservar mi clase gratis' : ' Reservar') : MRI('check') + (FR ? (cr.vipLeft ? ' Ya pasó el tiempo para reservarla' : ' Ya reservaste tu clase gratis') : ' Ya reservaste todas tus clases')}</button>
        ${FR ? '' : `<button class="btn w" id="lv-extra">${MRI('plus')} Comprar clases adicionales</button>`}
        <div id="lv-buys"></div></div>
      <div class="card lv-card lv-next"><div class="lv-h"><span class="lv-ic ic-cal">${MRI('calendar')}</span><div><h3>Mis próximas clases</h3></div></div>
        ${up.length ? `${MCX.strip(up, today)}<div class="lv-list">${up.filter(c => MCX.days(today).indexOf(c.date) >= 0).map(c => `<div class="mcx-acc${c.date === today ? ' hoy' : ''}" data-d="${esc(c.date)}"><button type="button" class="mcx-h" aria-expanded="false"><span class="mcx-t">${fmtT(c.time)}</span><span class="mcx-n">${(window.MRPROFPIC && MRPROFPIC(c.teacher)) ? `<img src="${MRPROFPIC(c.teacher)}" alt="">` : ''}${esc(c.teacher || '')}</span><span class="mcx-ch">${MCX.chev}</span></button><div class="mcx-b" hidden><div class="lv-cl ${c.type}${c.date === today ? ' hoy' : ''}">
          <div class="grow">${c.type === 'vip' && !c.free ? '' : `<b>${c.free ? '🎁 Clase gratis' : c.type === 'club' ? esc(c.club || '🎙️ Club') : '👥 Clase grupal'}</b>`}<small>${c.topic ? esc(/^El profe elige el tema/.test(c.topic) ? 'Tu profe elige el tema' : (c.tpk ? 'Tu profe eligió: ' : '') + (window.MRTH && MRTH.lbl ? MRTH.lbl(c.topic) : c.topic)) : ''}</small>${(() => { const q = window.MRTH && c.topic && MRTH.parse(c.topic); return q ? MRTH.html(q.m, q.t, M.ageGroup && M.ageGroup(), 's') : ''; })()}</div>
          <div class="lv-act">${c.type === 'vip' && (pr.claimable || []).some(x => x.id === c.id) && Date.now() >= new Date(c.date + 'T' + String(c.time).slice(0, 5) + ':00-05:00').getTime() + 10 * 60000 ? `<button class="btn w sm" data-claim="${esc(c.id)}">${MRI('flag')} ¿Tu profe no llegó? Repórtalo</button>` : ''}${c.free && !c.fok ? (Date.now() < c.fask ? `<small class="lv-live-n">Confirmas el ${esc(fcDl(c.fask))}</small>` : `<button class="btn sm fc-yes" data-fcok="${esc(c.id)}">Sí, voy</button><small class="lv-live-n">Antes del ${esc(fcDl(c.fdl))}</small>`) : c.free ? '<span class="lv-ok">✅ Confirmada</span>' : ''}${c.type === 'club' ? (c.confirmed ? '<span class="lv-ok">✅ Reservada</span>' : c.full ? '<span class="lv-pend">🚫 Cupos llenos (10/10)</span>' : c.canConfirm ? `<button class="btn k sm" data-conf="${esc(c.id)}">✅ Reservar cupo</button><small class="lv-spots">${c.spots} cupo${c.spots === 1 ? '' : 's'} libre${c.spots === 1 ? '' : 's'}</small>` : '<span class="lv-pend">⏰ Reservas cerradas (3 h antes)</span>') : ''}${c.type === 'vip' ? (c.date === today ? `<a class="btn k sm" href="clase-en-vivo.html?c=${encodeURIComponent(c.id)}">${ICO.cam} Entrar a la clase</a><small class="lv-live-n">Se activa 5 min antes</small>` : '') : ''}${c.canCancel ? `<button class="btn w sm" data-cancel="${esc(c.id)}" data-kind="${c.type}" data-late="${c.lateCancel ? 1 : ''}">Cancelar</button>` : ''}</div></div></div></div>`).join('')}</div><p class="cw-emp" hidden>No tienes clases este día.</p>` : '<p class="muted">No tienes clases programadas todavía. Aquí aparecerán las clases individuales que reserves.</p>'}${up.some(c => c.type === 'club') ? '<p class="muted lv-note">🎙️ Reserva tu cupo en las clases grupales mínimo <b>3 horas antes</b>. El enlace aparece al reservar.</p>' : ''}</div>
      ${`<div class="card lv-card lv-claim"><div class="lv-h"><span class="lv-ic ic-flag">${MRI('flag')}</span><div><h3>¿Tu profe no se conectó?</h3></div></div>
        ${(pr.claimable || []).length ? `<p class="muted">Si tu profe no se conecta, repórtalo aquí (hasta 24 horas después de la clase). Si se confirma, <b>la clase vuelve a tu saldo</b>.</p><div class="lv-list">${pr.claimable.map(c => `<div class="lv-cl"><div class="grow"><b>${fmtD(c.date, { weekday: 'long', day: 'numeric', month: 'short' })} · ${fmtT(c.time)}</b><small>${(window.MRPROFPIC && MRPROFPIC(c.teacher)) ? `<img class="lv-tpic" src="${MRPROFPIC(c.teacher)}" alt="">` : ''}${esc(c.teacher || '')}</small></div><button class="btn w sm" data-claim="${esc(c.id)}">${MRI('flag')} Mi profe no se conectó</button></div>`).join('')}</div>` : ''}
        ${(pr.claims || []).length ? `<div class="lv-list" style="margin-top:8px">${pr.claims.map(c => `<div class="lv-cl"><div class="grow"><b>${fmtD(c.date, { day: 'numeric', month: 'short' })} · ${fmtT(c.time)} · ${esc(c.teacher || '')}</b><small>${c.status === 'aprobado' ? '✅ Aprobado · la clase volvió a tu saldo' : c.status === 'rechazado' ? '❌ No se confirmó' : '⏳ En revisión (máx. 24 h)'}</small></div></div>`).join('')}</div>` : ''}${!(pr.claimable || []).length ? '<p class="muted" style="margin:0">Cuando reserves una clase individual, aquí aparecerá el botón <b>"Mi profe no se conectó"</b>. Si tu profe no se conecta, repórtalo y, si se confirma, la clase vuelve a tu saldo.</p>' : ''}</div>`}
      <div class="lv-duo"><div class="card lv-card lv-msg"><div class="lv-h"><span class="lv-ic ic-wa"><svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="#fff" d="M16 3C8.8 3 3 8.6 3 15.6c0 2.5.8 4.9 2.1 6.9L3.6 28l5.7-1.5c2 1.1 4.3 1.7 6.7 1.7 7.2 0 13-5.6 13-12.6S23.2 3 16 3zm6.3 17.6c-.3.8-1.6 1.5-2.2 1.6-.6.1-1.3.1-2.1-.1-.5-.2-1.1-.4-1.9-.7-3.3-1.4-5.5-4.7-5.6-4.9-.2-.2-1.3-1.8-1.3-3.4s.8-2.4 1.1-2.7c.3-.3.6-.4.8-.4h.6c.2 0 .5-.1.7.6.3.7.9 2.3 1 2.5.1.2.1.4 0 .6-.1.2-.2.4-.3.6l-.5.6c-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.8.4.2.6.1.8-.1.2-.2.9-1 1.1-1.4.2-.4.5-.3.8-.2.3.1 2 .9 2.3 1.1.3.2.6.3.7.4.1.3.1 1-.2 1.8z"/></svg></span><div><h3>Escríbele a tu profe</h3></div></div>
        <p class="muted">Chatea en vivo con tu profe, como en WhatsApp. Le avisamos cuando le escribas.</p><button class="btn wa-btn" id="lv-msg"><span class="wa-dot"><svg viewBox="0 0 32 32" width="18" height="18" aria-hidden="true"><path fill="#fff" d="M16 3C8.8 3 3 8.6 3 15.6c0 2.5.8 4.9 2.1 6.9L3.6 28l5.7-1.5c2 1.1 4.3 1.7 6.7 1.7 7.2 0 13-5.6 13-12.6S23.2 3 16 3zm6.3 17.6c-.3.8-1.6 1.5-2.2 1.6-.6.1-1.3.1-2.1-.1-.5-.2-1.1-.4-1.9-.7-3.3-1.4-5.5-4.7-5.6-4.9-.2-.2-1.3-1.8-1.3-3.4s.8-2.4 1.1-2.7c.3-.3.6-.4.8-.4h.6c.2 0 .5-.1.7.6.3.7.9 2.3 1 2.5.1.2.1.4 0 .6-.1.2-.2.4-.3.6l-.5.6c-.2.2-.3.4-.1.7.2.3.9 1.5 2 2.4 1.4 1.2 2.5 1.6 2.9 1.8.4.2.6.1.8-.1.2-.2.9-1 1.1-1.4.2-.4.5-.3.8-.2.3.1 2 .9 2.3 1.1.3.2.6.3.7.4.1.3.1 1-.2 1.8z"/></svg></span> Abrir chat con mi profe</button></div>
      ${(pr.history || []).length ? `<details class="card lv-card lv-hist"><summary>${MRI('file')} Historial de clases</summary>${HCAL.html(pr.history, fmtT, esc)}</details>` : `<div class="card lv-card lv-hist"><div class="lv-h"><span class="lv-ic ic-cal">${MRI('book')}</span><div><h3>Historial y tableros</h3></div></div><p class="muted">Todavía no has tenido clases. Después de cada clase, aquí verás lo que tu profe escribió en el tablero.</p></div>`}</div>
    </div>`;
    if ($('[data-nagbook]')) $('[data-nagbook]').onclick = () => { const a0 = (P.assigned && P.assigned()) || (P.MODS || [])[0] || {}; const u = a0.url || (P.isTrial && P.isTrial() && P.trialMod && P.trialMod() ? P.trialMod().url : ''); if (u) location.href = u; else { const b = $('#lv-book'); if (b) b.click(); } }; /* v914: se reserva desde cada tema en «Mis clases» */
    if ($('#lv-book')) $('#lv-book').onclick = () => bookStart();
    $$('[data-claim]', box).forEach(b => b.onclick = () => { const mm = M.modal(`<h3>🚩 ¿Tu profe no se conectó?</h3><p>Cuéntanos qué pasó (opcional). Administración lo revisa y, si se confirma, la clase vuelve a tu saldo.</p><textarea class="inp" id="cl-n" rows="3" placeholder="Ej.: esperé 15 minutos en el enlace y nadie se conectó"></textarea><button class="btn k block lg" id="cl-go" style="margin-top:10px">Enviar reporte</button>`, { x: true });
      $('#cl-go', mm).onclick = async (e) => { e.currentTarget.disabled = true; const res = await MRAC.call('claim', { code: MRAC.code(), classId: b.dataset.claim, note: $('#cl-n', mm).value }).catch(() => ({ ok: false })); mm.remove();
        if (res.ok) { M.toast(res.status === 'aprobado' ? '✅ Listo: la clase volvió a tu saldo' : '📩 Recibimos tu reporte. Te avisamos en máximo 24 horas'); live(); }
        else M.toast({ window: 'Ese reporte ya no se puede enviar (solo hasta 24 horas después de la clase).', exists: 'Ya enviaste un reporte de esta clase.' }[res.err] || 'No se pudo enviar. Inténtalo de nuevo.'); }; });
    if ($('#lv-extra')) $('#lv-extra').onclick = () => window.MRBUY ? MRBUY.extra(cr.cycleEnd) : M.toast('Recarga la página e inténtalo de nuevo.');
    myBuys();
    MCX.bind(box); HCAL.bind(box);
    $$('[data-cancel]', box).forEach(b => b.onclick = () => cancelVip(b.dataset.cancel, b.dataset.kind, !!b.dataset.late));
    $$('[data-fcok]', box).forEach(b => b.onclick = () => fcConfirm(b.dataset.fcok, b)); // 🎁 v603
    $$('[data-conf]', box).forEach(b => b.onclick = async () => { b.disabled = true; b.textContent = '⏳…';
      const res = await MRAC.call('groupConfirm', { code: MRAC.code(), classId: b.dataset.conf });
      if (res.ok) { M.toast('✅ ¡Cupo reservado! Tu profe ya sabe que vas.'); live(); }
      else { b.disabled = false; b.textContent = '✅ Reservar cupo'; M.toast(res.err === 'too_late' ? '⏰ Ya pasó el límite: se reserva mínimo 3 horas antes.' : res.err === 'full' ? '🚫 Esta sesión ya tiene 10 estudiantes. Reserva en el siguiente horario de tu nivel.' : 'No se pudo reservar. Intenta de nuevo.'); if (res.err === 'full') live(); } });
    $$('.lv-polk', box).forEach(a => a.onclick = (e) => { e.preventDefault(); window.MRPOLICY && MRPOLICY.show(); });
    if ($('#lv-msg')) $('#lv-msg').onclick = () => window.MRLIVE ? MRLIVE.openStudent() : teacherMsg();
  }
  function teacherMsg() {
    const m = M.modal(`<div class="vb"><h3>✉️ Escribir a mi profe</h3><textarea class="inp" id="tm-t" rows="5" maxlength="1500" placeholder="Hola profe, …" style="width:100%"></textarea><button class="btn k block lg" id="tm-ok" style="margin-top:10px">📨 Enviar</button></div>`, { x: true });
    $('#tm-ok', m).onclick = async () => { const text = $('#tm-t', m).value.trim(); if (!text) return M.toast('Escribe tu mensaje'); $('#tm-ok', m).disabled = true;
      const res = await MRAC.call('stuMsg', { code: MRAC.code(), text }); if (res.ok) { m.remove(); M.toast('✅ Mensaje enviado a tu profe'); } else { $('#tm-ok', m).disabled = false; M.toast(res.err === 'noteacher' ? 'Aún no tienes un profe asignado.' : 'No se pudo enviar. Intenta de nuevo.'); } };
  }
  function addDay(iso, n) { const d = new Date(String(iso) + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  // 🔔 lista de espera: le avisamos cuando se abra un espacio (él mismo reserva desde la plataforma)
  function waitAsk(parent, pre) {
    const mm = M.modal(`<h3>🔔 Te avisamos cuando haya espacio</h3><p>¿En qué momento del día te sirve? Te llegará un correo y un aviso en tu perfil apenas se abra un espacio.</p>
      <div class="vb-bands">${[['', '🕑 Cualquier horario'], ['manana', '🌅 Mañana (7 a. m. – 12 m.)'], ['tarde', '☀️ Tarde (12 m. – 6 p. m.)'], ['noche', '🌙 Noche (6 p. m. – 9 p. m.)']].map(([k, l]) => `<button class="vb-band${k === (pre || '') ? ' on' : ''}" data-band="${k}">${l}</button>`).join('')}</div>
      <button class="btn k block lg" id="wt-go" style="margin-top:12px">Avísame</button>`, { x: true });
    let band = pre || ''; $$('[data-band]', mm).forEach(x => x.onclick = () => { band = x.dataset.band; $$('[data-band]', mm).forEach(y => y.classList.toggle('on', y === x)); });
    $('#wt-go', mm).onclick = async () => { const bt = $('#wt-go', mm); bt.disabled = true; bt.textContent = 'Guardando…';
      const r = await MRAC.call('waitJoin', { code: MRAC.code(), band }).catch(() => null);
      if (r && r.ok) { mm.querySelector('.card').innerHTML = `<div class="center"><div class="to-ic">${MRI('bell')}</div><h3>¡Listo!</h3><p>Apenas se abra un espacio te avisamos por correo y en tu perfil. Entra y resérvalo antes de que lo tome otra persona.</p><button class="btn k block lg" id="wt-ok">Entendido</button></div>`; $('#wt-ok', mm).onclick = () => { mm.remove(); if (parent) parent.remove(); }; }
      else { bt.disabled = false; bt.textContent = 'Avísame'; M.toast('No se pudo guardar. Inténtalo de nuevo.'); } };
  }
  // v612 · fotos de módulo y tema en la reserva (según la edad)
  const VBIMG_A = {"m": {"1": "1675652807343-7275156dad37", "2": "1688380692117-63178554d76d", "3": "1645821522718-5326f3fe6c8a", "4": "1552664730-d307ca884978"}, "t": {"1-1": "1491438590914-bc09fcaaf77a", "1-2": "1535572290543-960a8046f5af", "1-3": "1516738901171-8eb4fc13bd20", "1-4": "1513364776144-60967b0f800f", "1-5": "1758691736975-9f7f643d178e", "1-6": "1758691736975-9f7f643d178e", "1-7": "1655761167947-cb93277c192c", "1-8": "1488459716781-31db52582fe9", "1-9": "1676287566973-7e25f18f12a9", "1-10": "1611014502587-47142e5fbab2", "1-11": "1654931800100-2ecf6eee7c64", "1-12": "1533669955142-6a73332af4db", "1-13": "1672819030357-464e40e5abd8", "1-14": "1631679706909-1844bbd07221", "2-1": "1563861826100-9cb868fdbe1c", "2-2": "1518057111178-44a106bad636", "2-3": "1651786039465-d0580bb22ab7", "2-4": "1758272133771-b149318883c5", "2-5": "1511988617509-a57c8a288659", "2-6": "1528569937393-ee892b976859", "2-7": "1774949884464-7be323ddeee2", "2-8": "1676287566973-7e25f18f12a9", "2-9": "1573846764373-39f57aaeda0a", "2-10": "1702906109291-4e4954fe3014", "2-11": "1758521959172-1dafbaf0d3d7", "3-1": "1597952681778-21b365d312ca", "3-2": "1741156386380-0236c72eb6f9", "3-3": "1627638822925-c9eb55d07f3f", "3-4": "1527333656061-ca7adf608ae1", "3-5": "1450897918656-527057db59d3", "3-6": "1676287566973-7e25f18f12a9", "3-7": "1440330033336-7dcff4630cef", "3-8": "1572766156884-828770df8d7e", "3-9": "1528569937393-ee892b976859", "3-10": "1464349153735-7db50ed83c84", "3-11": "1488459716781-31db52582fe9", "3-12": "1534616042650-80f5c9b61f09", "3-13": "1758518731706-be5d5230e5a5", "4-1": "1521791136064-7986c2920216", "4-2": "1658279366796-e0c28623cd27", "4-3": "1582114803437-a8fef1de0f74", "4-4": "1666533533771-331fd9f755ea", "4-5": "1530047139082-5435ca3c4614", "4-6": "1501139083538-0139583c060f", "4-7": "1531058020387-3be344556be6", "4-8": "1758525223149-db03363e43e7", "4-9": "1629904869392-ae2a682d4d01", "4-10": "1787724779319-3ebd1c848bee", "4-11": "1504711434969-e33886168f5c", "4-12": "1593702275687-f8b402bf1fb5", "4-13": "1676287566973-7e25f18f12a9", "4-14": "1613936360976-8f35cf0e5461", "4-15": "1777383975764-bec6f5cabf00", "4-16": "1606185540834-d6e7483ee1a4", "4-17": "1758598304329-c250b67437bb", "4-18": "1662516201865-8633915e668a", "4-19": "1758270705290-62b6294dd044", "4-20": "1782998307726-f93ec14eda24", "4-21": "1457364887197-9150188c107b"}};
  const vbAg = () => document.body.classList.contains('ag-kids') ? 'kids' : document.body.classList.contains('ag-teens') ? 'teens' : 'adult';
  const vbImg = (kind, key, w, h) => { let id = ''; try { const g = vbAg(), X = window.MRAGEIMG && MRAGEIMG[g]; id = (X && X[kind === 'm' ? 'mods' : 'topics'] && X[kind === 'm' ? 'mods' : 'topics'][key]) || VBIMG_A[kind][key] || ''; } catch (e) { } return id ? `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&crop=faces,entropy&q=80&auto=format` : ''; };
  async function vipBooking() {
    if (P.plan().grace) return graceLock(); // ⏳ v815: en días de gracia las clases con profe se habilitan al renovar
    const m = M.modal(`<div class="vb"><h3>${MRI('calendar')} Reserva tu clase individual</h3><div id="vb-b" class="center">Abriendo la reserva…</div></div>`, { x: true }); m.classList.add('vb-modal', 'vb-load'); // ⏳ mientras carga, ventana pequeña
    const r = await MRAC.call('vipOptions', { code: MRAC.code() }); const b = $('#vb-b', m); if (!b) return;
    if (!r.ok) { b.innerHTML = `<p>${r.err === 'fc_late' ? 'Tu clase gratis se reserva en los primeros días de tu acceso, y ese tiempo ya pasó.' : r.err === 'no_credits' ? 'Ya reservaste tu clase.' : r.err === 'not_premium' ? 'Las clases individuales son parte de los planes Premium.' : 'No pudimos cargar los espacios. Revisa tu conexión.'}</p>`; return; }
    if (!r.teachers.length) { b.innerHTML = `<p class="muted">Por ahora no hay espacios libres en los próximos días. Los profes publican nuevos horarios cada semana.</p><button class="btn k block" id="vb-wait0">🔔 Avísame cuando haya espacio</button>`; $('#vb-wait0', b).onclick = () => waitAsk(m); return; }
    m.classList.remove('vb-load'); // ya hay espacios: ventana completa
    let T = null, D = null, S = null, TP = null, OT = '', PKO = false, ELO = false, ALL = false, PICK = false, CONF = false, PQ = '', PMORE = false, FD = null, FH = null, TK = { h: 8, m: 0, p: 'a' };
    const MN = (P.assigned() || {}).n || +(P.get() || {}).module || 1; const tops = TOPICS[MN] || TOPICS[1];
    // v533: solo los temas de su ruta → «Vas aquí» (el tema actual), «Repasar» (hechos con menos de 80 %) y «Completo» (hechos con 80 % o más). Sin «Otro tema».
    // v548: pestañas de módulos · el actual («Estás aquí») y los anteriores habilitados; en un módulo anterior se recomiendan los temas con menos de 80 %
    /* v813 · nombre con Mr./Mrs., estrellas + opiniones (o «Profe nuevo» solo si es nuevo y sin calificaciones) y orden al azar del día: todos los profes tienen la misma oportunidad */
    const TN = (t) => esc(((t && t.title) ? t.title + ' ' : '') + ((t && t.name) || ''));
    const STL = (t) => t && t.stars ? `<span class="vf-st">★ ${String(t.stars).replace('.', ',')}</span><span class="vf-op"> · ${+t.nrev || 1} ${(+t.nrev || 1) === 1 ? 'opinión' : 'opiniones'}</span>` : t && t.nuevo ? '<span class="vf-new">PROFE NUEVO</span>' : '';
    const ROT = (id) => { const k = String(id) + '|' + P.todayISO() + '|' + String((MRAC.code && MRAC.code()) || ''); let h = 0; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) | 0; return ((h >>> 0) % 1000) / 1000; };
    const PIC = (t) => { const u = t.photo || (window.MRPROFPIC && MRPROFPIC(t.name)); return u ? `<img src="${esc(u)}" alt="">` : `<span class="vf-ini">${esc((t.name || '?').split(' ').map(x => x[0]).slice(0, 2).join(''))}</span>`; };
    const BKD = () => { const ISO = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); const days = []; for (let k = 1; days.length < 6 && k <= 20; k++) { const d = new Date(); d.setDate(d.getDate() + k); const s = ISO(d); if (!(window.MRFEST ? MRFEST.isOff(s) : d.getDay() === 0) && !(r.credits && r.credits.free && s > String(r.credits.cycleEnd).slice(0, 10))) days.push(s); } return days; };
    const CAP = (s) => s ? s[0].toUpperCase() + s.slice(1) : s;
    /* v813 · los horarios de UN profe: sus 6 días de reserva (con cuántas horas libres tiene cada uno) y sus horas por mañana, tarde y noche */
    function weekView() {
      const days = BKD(), cnt = (d) => T.slots.filter(x => x.date === d).length;
      if (!D || !cnt(D)) D = days.find(d => cnt(d)) || T.slots[0] && T.slots[0].date;
      const L = T.slots.filter(x => x.date === D).sort((a, c) => a.time.localeCompare(c.time)), hh = (x) => +String(x.time).slice(0, 2);
      const G = [['Mañana', L.filter(x => hh(x) < 12)], ['Tarde', L.filter(x => hh(x) >= 12 && hh(x) < 18)], ['Noche', L.filter(x => hh(x) >= 18)]].filter(g => g[1].length);
      const first = String(T.name || '').split(' ')[0];
      b.innerHTML = `<div class="vw"><div class="vw-sel"><span class="vw-av">${PIC(T)}</span><b>${TN(T)}</b><small>${STL(T)}${r.last && r.last.teacherId === T.id ? `${STL(T) ? ' · ' : ''}${r.last.n} ${r.last.n === 1 ? 'clase' : 'clases'} contigo` : ''}</small><button type="button" class="vw-cg" id="vw-cg">Cambiar</button></div>
        <p class="vw-lb">1 · Elige el día</p><div class="vw-days">${days.map(d => { const n = cnt(d); return `<button type="button" class="vw-d${d === D ? ' on' : ''}${n ? '' : ' off'}" data-wd="${d}" ${n ? '' : 'disabled'}><small>${CAP(fmtD(d, { weekday: 'short' }).replace('.', ''))}</small><b>${fmtD(d, { day: 'numeric' })}</b><i>${n ? n + ' h' : '—'}</i></button>`; }).join('')}</div>
        <p class="vw-dt">${CAP(fmtD(D, { weekday: 'long', day: 'numeric', month: 'long' }))} · ${L.length} ${L.length === 1 ? 'horario libre' : 'horarios libres'}</p>
        <p class="vw-lb">2 · Elige la hora (${HLB()})</p>${G.map(g => `<p class="vw-g">${g[0]} · ${g[1].length}</p><div class="vw-hrs">${g[1].map(x => `<button type="button" class="vw-h${S && S.id === x.id ? ' on' : ''}" data-ws="${esc(x.id)}">${fmtT(x.time)}</button>`).join('')}</div>`).join('')}
        ${S && S.date === D ? `<button type="button" class="vw-go" id="vw-go">Reservar · ${CAP(fmtD(S.date, { weekday: 'short', day: 'numeric' }).replace('.', ''))} · ${fmtT(S.time)} →</button>` : `<p class="vw-nt">Toca la hora que quieras.${r.credits && !r.credits.free ? ` Te quedan <b>${r.credits.vipLeft}</b> ${+r.credits.vipLeft === 1 ? 'clase' : 'clases'} en tu plan.` : ''}</p>`}
        <p class="vw-nt vw-q">¿No te sirve ninguna hora de ${TN(T)}?</p><button type="button" class="vw-oth" id="vw-oth">← Ver otros profes</button></div>`;
      $$('[data-wd]', b).forEach(x => x.onclick = () => { D = x.dataset.wd; S = null; sfx('tap'); step(); });
      $$('[data-ws]', b).forEach(x => x.onclick = () => { S = T.slots.find(y => y.id === x.dataset.ws); sfx('tap'); step(); });
      $('#vw-cg', b).onclick = () => { T = null; D = null; S = null; PICK = true; CONF = false; step(); };
      $('#vw-oth', b).onclick = () => { T = null; D = null; S = null; PICK = false; CONF = false; sfx('tap'); step(); };
      const go = $('#vw-go', b); if (go) go.onclick = () => { CONF = true; sfx('tap'); step(); };
      try { b.scrollTop = 0; } catch (e) { }
    }
    const MODN = n => (P.MODS || []).find(m => m.n === n);
    const avgOf = (parts, i) => { const ks = Object.keys(parts).filter(k => k.indexOf('t' + (i + 1) + 'p') === 0 && parts[k] && parts[k].done); return ks.length ? Math.round(ks.reduce((a, k) => a + (+parts[k].best || 0), 0) / ks.length) : null; };
    const ordFor = (n) => { const tp = TOPICS[n] || []; try { const mod = MODN(n); const parts = ((mod && P.modState(mod.id)) || {}).parts || {}; const T = (window.MRKIDS && MRKIDS.topics && mod) ? MRKIDS.topics(mod) : [];
      const done = (i) => T[i] ? !!T[i].done : false;
      // v550: temas en el mismo orden del módulo (1, 2, 3…) · «Vas aquí» en el actual · arriba los sugeridos para repasar (menos de 80 %)
      const sc = tp.map((t, i) => done(i) ? (avgOf(parts, i) || 0) : null);
      const cur = n === MN ? tp.findIndex((t, i) => !done(i)) : -1;
      const upto = n === MN ? (cur >= 0 ? cur : tp.length - 1) : tp.length - 1;
      // v551: «Dominado» (80 % o más) · «Refuerza» (menos de 80 %) · «Vas aquí» · «Próximo» (aún no llega: se ve, pero no se reserva) · arriba solo los 2 más bajos
      const rec = tp.map((t, i) => i).filter(i => i <= upto && sc[i] != null && sc[i] < 80).sort((a, c) => sc[a] - sc[c]).slice(0, 3).map(i => ({ i, tag: 'Sugerido', c: 'sug', pc: sc[i] }));
      const all = tp.map((t, i) => i === cur ? { i, tag: 'Vas aquí', c: 'now' } : i > upto ? { i, tag: 'Próximo', c: 'nx', lk: 1 } : sc[i] != null ? (sc[i] < 80 ? { i, tag: 'Refuerza', c: 'ref', pc: sc[i] } : { i, tag: 'Dominado', c: 'dom', pc: sc[i] }) : { i, tag: 'Disponible', c: 'av' });
      return { all: all.length ? all : [{ i: 0, tag: 'Vas aquí', c: 'now' }], rec }; } catch (e) { return { all: tp.map((t, i) => ({ i, tag: n === MN && !i ? 'Vas aquí' : 'Repasar', c: n === MN && !i ? 'now' : 'rev' })), rec: [] }; } };
    const WKF = (n) => ordFor(n).all.filter(x => x.pc != null && x.pc < 80 && !x.lk).sort((a, c) => a.pc - c.pc).slice(0, 3); // v666: temas por reforzar
    const modOpen = n => { if (n === MN) return true; const m = MODN(n); if (!m || !TOPICS[n]) return false; const r = P.role(m.id); return r === 'current' || r === 'review'; };
    let MS = MN, LK = 0, SHALL = false;
    const FX = window.__mrBookTopic || null; window.__mrBookTopic = null; if (FX && TOPICS[FX.m] && TOPICS[FX.m][FX.t - 1]) { MS = FX.m; TP = FX.t - 1; } /* v914: reserva desde un tema de «Mis clases» */
    const step = () => {
      try { if (FX && MS === FX.m) TP = FX.t - 1; if (M.ageGroup && M.ageGroup() === 'kids' && TP == null) TP = 'p'; m.classList.toggle('vb-nw', !!T); } catch (e) { } // v667: niños → el profe elige · ventana angosta solo con profe elegido
      if (!T && ALL) { // 📅 todos los horarios de todos los profes, por día
        const sl = []; r.teachers.forEach(t => t.slots.forEach(x => sl.push(Object.assign({ t }, x)))); sl.sort((a, c) => (a.date + a.time).localeCompare(c.date + c.time));
        const days = [...new Set(sl.map(x => x.date))];
        b.innerHTML = `<button class="btn w sm" id="vb-allb">← Buscar por hora</button><p class="vb-st">${MRI('calendar')} Todos los horarios disponibles <small>(${HLB()})</small></p><div class="vb-all">${days.map(d => `<div class="vb-day"><b>${fmtD(d, { weekday: 'long', day: 'numeric', month: 'short' })}</b><div class="vb-times">${sl.filter(x => x.date === d).map(x => `<button class="vb-h vb-ht" data-sid="${esc(x.id)}">${fmtT(x.time)}<small>${esc(String(x.t.name).split(' ')[0])}</small></button>`).join('')}</div></div>`).join('')}</div><button class="btn w sm vb-none" id="vb-wait">😕 Ningún horario me sirve</button>`;
        $('#vb-allb', b).onclick = () => { ALL = false; step(); }; $('#vb-wait', b).onclick = () => waitAsk(m);
        $$('[data-sid]', b).forEach(x => x.onclick = () => { const it = sl.find(y => y.id === x.dataset.sid); T = it.t; D = it.date; S = T.slots.find(y => y.id === it.id); ALL = false; sfx('tap'); step(); }); return; }
      if (!T && !PICK) return finder();
      if (!T) { /* v813 · elegir profe: tarjetas centradas, «Tus profes» primero, buscador si hay muchos, el resto al azar del día (sin ventaja por estrellas) */
        const mine = [r.last && r.last.teacherId, r.fav && r.fav.teacherId].filter((x, i, A) => x && A.indexOf(x) === i), q = PQ.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const fit = (t) => !q || String(t.name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').indexOf(q) >= 0;
        const tc = (t) => `<button type="button" class="vp-t" data-t="${esc(t.id)}"><span class="vp-av">${PIC(t)}</span><b>${TN(t)}</b>${mine.indexOf(t.id) >= 0 ? '<span class="vp-tag">YA TE DIO CLASE</span>' : ''}<small>${STL(t)}</small><em>${t.slots.length} ${t.slots.length === 1 ? 'horario' : 'horarios'}</em></button>`;
        const MY = r.teachers.filter(t => mine.indexOf(t.id) >= 0 && fit(t)), OT2 = r.teachers.filter(t => mine.indexOf(t.id) < 0 && fit(t)).sort((a, c) => ROT(a.id) - ROT(c.id));
        const NV = q || PMORE ? OT2.length : 4, many = r.teachers.length > 6;
        b.innerHTML = `<div class="vp"><button class="btn w sm" id="vb-fb">← Buscar por hora</button>${many ? `<label class="vp-s">${MRI('compass')}<input id="vp-q" placeholder="Busca tu profe por su nombre…" value="${esc(PQ)}" autocomplete="off"></label>` : `<p class="vb-st">Elige tu profe</p>`}
          ${MY.length ? `<p class="vp-lb">Tus profes</p><div class="vp-g">${MY.map(tc).join('')}</div><p class="vp-lb">Otros profes</p>` : q ? `<p class="vp-lb">${OT2.length} ${OT2.length === 1 ? 'resultado' : 'resultados'}</p>` : ''}
          <div class="vp-g">${OT2.slice(0, NV).map(tc).join('')}</div>${OT2.length > NV ? `<button type="button" class="vp-more" id="vp-more">Ver más profes (${OT2.length - NV}) ↓</button>` : ''}${!MY.length && !OT2.length ? '<p class="vb-cr">No encontramos un profe con ese nombre.</p>' : ''}
          <button class="btn w sm vb-none" id="vb-wait">😕 Ningún horario me sirve</button></div>`;
        $('#vb-wait', b).onclick = () => waitAsk(m);
        $$('.vp-t', b).forEach(x => x.onclick = () => { T = r.teachers.find(t => t.id === x.dataset.t); D = null; S = null; CONF = false; sfx('tap'); step(); });
        { const fb = $('#vb-fb', b); if (fb) fb.onclick = () => { PICK = false; step(); }; const mo = $('#vp-more', b); if (mo) mo.onclick = () => { PMORE = true; step(); };
          const qi = $('#vp-q', b); if (qi) qi.oninput = () => { PQ = qi.value; const pos = qi.selectionStart; step(); const q2 = $('#vp-q', b); if (q2) { q2.focus(); try { q2.setSelectionRange(pos, pos); } catch (e) { } } }; } return; }
      if (PICK && !CONF) return weekView();
      const dates = [...new Set(T.slots.map(s => s.date))];
      if (!D) D = dates[0];
      const times = T.slots.filter(s => s.date === D);
      const SUM = (!PICK || CONF) && S; // v562: si ya eligió día y hora en el buscador, solo se muestra el resumen
      b.innerHTML = `${SUM ? `<div class="vb-sum">${(() => { const u = T.photo || (window.MRPROFPIC && MRPROFPIC(T.name)); return `<span class="vb-sum-av">${u ? `<img src="${esc(u)}" alt="">` : esc((T.name || '?').split(' ').map(x => x[0]).slice(0, 2).join(''))}</span>`; })()}<div><b>${(s => s[0].toUpperCase() + s.slice(1))(fmtD(S.date, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, ''))} · ${fmtT(S.time)}</b><small>Con ${TN(T)}${STL(T) ? ' · ' + STL(T) : ''} · 50 min</small></div><button type="button" class="vb-sum-x" id="vb-back">Cambiar</button></div>` : `<button class="btn w sm" id="vb-back">← Profes</button><p class="vb-st"><i class="vb-n">2</i> ${esc(T.name)}: elige fecha y hora <small>(${HLB()})</small></p>
        <div class="vb-dates">${dates.map(d => `<button class="vb-d${d === D ? ' on' : ''}" data-d="${d}"><small>${fmtD(d, { weekday: 'short' })}</small><b>${fmtD(d, { day: 'numeric' })}</b><small>${fmtD(d, { month: 'short' })}</small></button>`).join('')}</div>
        <div class="vb-times">${times.map(s => `<button class="vb-h${S && S.id === s.id ? ' on' : ''}" data-s="${esc(s.id)}">${fmtT(s.time)}<small>50 min</small></button>`).join('')}</div>`}
        <p class="vb-st"><i class="vb-n">3</i> ${(M.ageGroup && M.ageGroup() === 'kids') || (r.cplan && window.MRPLAN) || FX ? 'Tu clase' : '¿Qué quieres practicar?'}</p>
        ${(() => { if (FX && MS === FX.m) { const AG0 = (M.ageGroup && M.ageGroup()) || 'adult'; return `<div class="vb-fx"><small>TEMA DE TU CLASE</small><b>${esc(window.MRTH && MRTH.lbl ? MRTH.lbl('Módulo ' + MS + ' · Tema ' + (TP + 1)) : 'Módulo ' + MS + ' · ' + (TOPICS[MS] || tops)[TP][0])}</b>${(() => { const h0 = window.MRTH && MRTH.get ? MRTH.get(MS, TP + 1, AG0) : null; return h0 && h0.s ? `<span class="vb-fxs">Vas a poder: ${esc(MRTH.low(h0.s))}</span>` : ''; })()}</div>`; } if (r.cplan && window.MRPLAN && MRPLAN.nextTopic(r.cplan, r.seen)) { TP = 'plan'; return MRPLAN.card(r.cplan, r.seen, (M.ageGroup && M.ageGroup()) || 'adult'); } /* 🗺️ v844 */ const O = ordFor(MS), TT = TOPICS[MS] || tops, AG = M.ageGroup && M.ageGroup(); /* v592: lista compacta · título = lo que va a poder hacer */
          const SNL = (() => { /* v833: temas que ya viste con un profe (no bloquea) */ const L = (r && r.seen) || [], WD = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], MO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], D0 = (x) => new Date(x + 'T12:00:00'), dd = (x) => D0(x).getDate() + ' ' + MO[D0(x).getMonth()], wd = (x) => WD[D0(x).getDay()] + ' ' + dd(x), tt = (x) => { const [a, b] = String(x).split(':').map(Number); return (a % 12 || 12) + ':' + String(b || 0).padStart(2, '0') + (a < 12 ? ' a. m.' : ' p. m.'); };
            const CK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
            return (i) => { const X = L.filter(x => +x.m === +MS && +x.t === i + 1), Dn = X.filter(x => x.st === 'd'), Sc = X.filter(x => x.st === 's'), o = [];
              if (Dn.length) { const l = Dn[Dn.length - 1], w = (l.tn ? 'con ' + esc(l.tn) + ' · ' : '') + dd(l.d); o.push(`<em class="sn-l">${CK}${Dn.length > 1 ? `Ya lo viste ${Dn.length} veces · <i>${l.tn ? 'la última ' : ''}${w}</i>` : `Ya lo viste <i>${w}</i>`}</em>`); }
              if (Sc.length) o.push(`<em class="sn-l lt">${CAL}${Dn.length ? 'Lo vas a repasar' : 'Ya lo reservaste'}: <i>${wd(Sc[0].d)} · ${tt(Sc[0].h)}</i></em>`);
              return { html: o.join(''), d: Dn.length }; }; })();
          const row = ({ i, tag, c, pc, lk }, rec) => { const t = TT[i], h = window.MRTH && MRTH.get ? MRTH.get(MS, i + 1, AG) : null, on = TP === i, sn = SNL(i);
            return `<div class="vb-ri"><button type="button" class="vb-row${on ? ' on' : ''}${lk ? ' nxt' : ''}${sn.html ? ' snw' : ''}" data-tp="${i}"${lk ? ' disabled' : ''}>${rec ? '' : `<span class="vb-rn">${i + 1}</span>`}<span class="vb-rt"><b>${esc(h ? h.s : t[1])}</b><small>${esc(t[0])}</small></span><span class="vb-ch ${c}">${tag}</span>${pc != null ? `<span class="vb-rp${pc >= 80 ? ' g' : ''}">${pc}%</span>` : ''}${sn.html}</button>${on && sn.d ? '<p class="sn-nt"><b>¿Quieres repetirlo?</b>Puedes hacerlo sin problema. Volver a ver un tema te ayuda a reforzarlo.</p>' : on && h && h.ex ? `<p class="vb-rex${rec ? ' r' : ''}">Por ejemplo: <i>“${esc(h.ex)}”</i></p>` : ''}</div>`; };
          const recOn = O.rec.length && !SHALL;
          const MODS = `<div class="vb-mods">${[1, 2, 3, 4].map(n => { const op = modOpen(n), cur = n === MN; return `<button type="button" class="vb-m${cur ? ' cur' : ''}${op ? '' : ' vb-off'}${n === MS ? ' on' : ''}${vbImg('m', String(n), 360, 200) ? ' vb-mi' : ''}" data-m="${n}" style="--mi:url('${vbImg('m', String(n), 360, 200)}')"><b>Módulo ${n}</b><small>${cur ? '<i></i>Estás aquí' : op ? '✓ Hecho' : '🔒'}</small></button>`; }).join('')}</div>`
          + (LK ? `<div class="vb-lk">🔒 El Módulo ${LK} se habilita cuando termines el Módulo ${LK - 1}.</div>` : '');
          const LIST = (recOn ? `<p class="vb-rh">★ Te recomendamos practicar</p>${O.rec.map(x => row(x, 1)).join('')}<button type="button" class="vb-more" id="vb-more">Ver los ${O.all.length} temas del módulo ▾</button>`
            : (O.rec.length ? `<button type="button" class="vb-recb" id="vb-recb">★ Te recomendamos practicar (${O.rec.length})<span>Ver ▸</span></button>` : '')
              + `<p class="vb-rh2">Todos los temas del Módulo ${MS}</p><div class="vb-all">${O.all.map(x => row(x, 0)).join('')}</div>${O.rec.length ? '<button type="button" class="vb-hide" id="vb-hide">Ocultar los temas ▴</button>' : ''}`);
          /* v667: dos opciones claras (adultos y jóvenes) · niños: el profe prepara la clase */
          if (AG === 'kids') return `<div class="vb-kc"><img src="mra-x-hero.webp?v=7" alt="Mr. Arrieta"><b>¡Tu profe prepara tu clase!</b><span>Practicarás lo que más necesitas. Tú solo llega con ganas de hablar inglés.</span></div>`;
          const WK = O.all.filter(x => x.pc != null && x.pc < 80 && !x.lk).sort((a, c) => a.pc - c.pc).slice(0, 3);
          const wl = WK.length ? WK.map(x => { const h = (window.MRTH && MRTH.get && MRTH.get(MS, x.i + 1, AG)) || {}; return `<div class="r"><div class="h"><span>${esc(h.s || TT[x.i][1])}</span><b>${x.pc}%</b></div><em>Módulo ${MS} · Tema: ${esc(TT[x.i][0])}</em>${h.ex ? `<i>Ej.: “${esc(h.ex)}”</i>` : ''}</div>`; }).join('') + `<p>Son tus ${WK.length === 1 ? 'tema' : WK.length + ' temas'} con el puntaje más bajo.</p>` : '<p>Aún no tienes temas por reforzar: tu profe elegirá entre los primeros temas de tu módulo.</p>'; /* v668: tema en inglés + ejemplo · máx. 3 */
          const CH = TP === 'p' ? 'p' : (ELO || TP != null) ? 'y' : '';
          return `<div class="vb-c2${AG === 'teens' ? ' tn' : ''}"><button type="button" class="vb-c2b${CH === 'p' ? ' on' : ''}" id="vb-chp">${AG === 'teens' ? '<span class="vb-rec">RECOMENDADO</span>' : ''}<i>${MRI('user')}</i><b>Que mi profe elija el tema</b><small>Elige según lo que necesito reforzar</small></button><button type="button" class="vb-c2b${CH === 'y' ? ' on' : ''}" id="vb-chy"><i>${MRI('book')}</i><b>Prefiero escoger mi tema</b><small>Veo los temas de mi módulo</small></button></div>`
            + (CH === 'p' ? `<div class="vb-c2p"><h4>Tu profe elegirá uno de estos</h4>${wl}</div>` : '')
            + (CH === 'y' ? MODS + `<div class="vb-tw">` + LIST + `</div>` : ''); })()}
        <input class="inp${TP === 'o' ? '' : ' hidden'}" id="vb-topic" maxlength="180" placeholder="Ej: entrevista de trabajo en inglés" value="${esc(OT)}">
        <button class="btn k block lg vb-ok" id="vb-ok" ${S && TP != null ? '' : 'disabled'}>${S && TP == null ? (ELO ? 'Elige un tema de la lista' : 'Elige una opción') : S ? 'Revisar mi reserva →' : 'Elige una hora'}</button>`;
      $('#vb-back', b).onclick = () => { if (CONF) { CONF = false; step(); return; } T = null; D = null; S = null; step(); }; if (!SUM) $('#vb-back', b).textContent = PICK ? '← Profes' : '← Buscar por hora';
      { const pv = $('[data-plan="ver"]', b); if (pv) pv.onclick = () => PLAN_OPEN && PLAN_OPEN('view'); } // 🗺️ v844
      $$('.vb-d', b).forEach(x => x.onclick = () => { D = x.dataset.d; S = null; step(); });
      $$('.vb-h', b).forEach(x => x.onclick = () => { S = T.slots.find(s => s.id === x.dataset.s); sfx('tap'); OT = $('#vb-topic', b).value; step(); });
      $$('.vb-m', b).forEach(x => x.onclick = () => { const n = +x.dataset.m; OT = $('#vb-topic', b).value; if (!modOpen(n)) { LK = n; step(); return; } LK = 0; if (n !== MS) { MS = n; TP = null; SHALL = false; } sfx('tap'); step(); });
      { const mo = $('#vb-more', b); if (mo) mo.onclick = () => { SHALL = true; OT = $('#vb-topic', b).value; step(); }; const rb = $('#vb-recb', b); if (rb) rb.onclick = () => { SHALL = false; step(); }; const hd = $('#vb-hide', b); if (hd) hd.onclick = () => { SHALL = false; step(); }; }
      $$('.vb-row', b).forEach(x => x.onclick = () => { if (x.disabled) return; OT = $('#vb-topic', b).value; TP = +x.dataset.tp; sfx('tap'); step(); });
      { const cp = $('#vb-chp', b), cy = $('#vb-chy', b); if (cp) cp.onclick = () => { OT = ($('#vb-topic', b) || {}).value || ''; TP = 'p'; ELO = false; sfx('tap'); step(); }; if (cy) cy.onclick = () => { OT = ($('#vb-topic', b) || {}).value || ''; if (TP === 'p') TP = null; ELO = true; sfx('tap'); step(); }; } // v667
      $$('.vb-tp', b).forEach(x => x.onclick = () => { OT = $('#vb-topic', b).value; TP = x.dataset.tp === 'o' ? 'o' : +x.dataset.tp; sfx('tap'); step(); if (TP === 'o') $('#vb-topic', b).focus(); });
      $('#vb-ok', b).onclick = () => {
        if (TP == null) return M.toast('Elige el tema que quieres practicar 🙂');
        if (TP === 'o' && !$('#vb-topic', b).value.trim()) { $('#vb-topic', b).focus(); return M.toast('Escribe qué tema quieres practicar 🙂'); }
        reviewAsk(); };
      /* v922 · «Nota para el profe (opcional)» en Revisa la reserva: en PC abierta; en celular un toque la abre (y se oculta la foto para que todo quepa) */
      const NOTE = () => `<div class="nt-w"><button type="button" class="nt-add" data-nta>📝 Agregar una nota para el profe <span>(opcional)</span></button><div class="nt-box"><b>📝 Nota para el profe <span>(opcional)</span></b><small>La lee antes de la clase. Ej.: «Quiero practicar más conversación».</small><textarea id="cf-note" maxlength="200" rows="2" placeholder="Escribe aquí (opcional)"></textarea><p class="nt-c"><span>0</span> / 200</p></div></div>`;
      const ntWire = (cm) => { const a = cm.querySelector('[data-nta]'), t = cm.querySelector('#cf-note'), c = cm.querySelector('.nt-c span'); if (a) a.onclick = () => { cm.classList.add('nt-open'); setTimeout(() => t && t.focus(), 30); }; if (t && c) t.oninput = () => { c.textContent = t.value.length; }; };
      /* v588: antes de reservar, el estudiante revisa un resumen claro (como en los bancos) y confirma */
      const reviewAsk = () => { const TT = TOPICS[MS] || tops, other = $('#vb-topic', b).value.trim();
        if (TP === 'plan') { /* 🗺️ v844 · resumen en cuadros: foto del profe, fecha, hora y el tema de su plan */
          const nt = MRPLAN.nextTopic(r.cplan, r.seen), ti = nt.info((M.ageGroup && M.ageGroup()) || 'adult'), I = (k) => MRPLAN.svg(k, 14);
          const e2 = (() => { const p = S.time.split(':'); const mm = (+p[0]) * 60 + (+p[1] || 0) + 50; return String(Math.floor(mm / 60)).padStart(2, '0') + ':' + String(mm % 60).padStart(2, '0'); })();
          const ph = T.photo || (window.MRPROFPIC && MRPROFPIC(T.name)); const ini = esc((T.name || '?').split(' ').map(x => x[0]).slice(0, 2).join(''));
          const cm = M.modal(`<div class="rv2"><h3>Revisa tu reserva</h3><p class="rv2-s">Confirma que todo esté bien antes de reservar.</p><div class="rv2-w">
            <div class="rv2-b rv2-pf"><span class="rv2-av">${ph ? `<img src="${esc(ph)}" alt="">` : ini}</span><div><small class="rv2-k">TU PROFE</small><b>${TN(T)}</b>${STL(T) ? `<span class="rv2-st">${STL(T)}</span>` : ''}</div></div>
            <div class="rv2-2"><div class="rv2-b"><small class="rv2-k">${I('cal')} FECHA</small><b>${esc((s => s[0].toUpperCase() + s.slice(1))(fmtD(S.date, { weekday: 'long', day: 'numeric', month: 'long' })))}</b></div><div class="rv2-b"><small class="rv2-k">${I('clock')} HORA</small><b>${fmtT(S.time)} – ${fmtT(e2)}</b><span class="rv2-m">50 min · ${HLB()}</span></div></div>
            <div class="rv2-b rv2-tp"><small class="rv2-k">${I('book')} TEMA · SEGÚN TU PLAN</small><b>${esc(ti.s)}</b><span class="rv2-m">Módulo ${nt.m} · Tema: ${esc(((TOPICS[nt.m] || [])[nt.t - 1] || [''])[0])}</span>${ti.ex ? `<span class="rv2-el">Ejemplo</span><div class="rv2-ex">“${esc(ti.ex)}”</div>` : ''}</div></div>
            ${r.credits && r.credits.free ? `<div class="fc-note"><b>Clase gratis</b><span>${(+String(S.time).slice(0, 2) < 11) ? 'La noche anterior (7:00 a 9:00 p. m.)' : '4 horas antes de la clase'} te pediremos confirmarla con un toque. Si no la confirmas a tiempo, se cancela sola.</span></div>` : ''}
            ${NOTE()}<div class="rv2-bt"><button type="button" class="vb-cf-no" id="cf-back">← Cambiar algo</button><button type="button" class="vb-cf-ok" id="cf-ok">Confirmar reserva</button></div></div>`, { x: true });
          cm.classList.add('vb-cf-m', 'rvm'); ntWire(cm); $('#cf-back', cm).onclick = () => cm.remove(); $('#cf-ok', cm).onclick = () => doBook($('#cf-ok', cm), cm); return; }
        const end = (() => { const p = S.time.split(':'); const mm = (+p[0]) * 60 + (+p[1] || 0) + 50; return String(Math.floor(mm / 60)).padStart(2, '0') + ':' + String(mm % 60).padStart(2, '0'); })();
        const pic = T.photo || (window.MRPROFPIC && MRPROFPIC(T.name));
        const WK = TP === 'p' ? WKF(MS) : [];
        const tpH = TP === 'p' ? `<b>Tu profe elige el tema</b><small>${WK.length ? 'Escogerá uno de tus temas por reforzar: ' + WK.map(x => esc((window.MRTH && MRTH.get && MRTH.get(MS, x.i + 1, M.ageGroup && M.ageGroup()) || {}).s || TT[x.i][1])).join(' · ') : 'Escogerá entre los primeros temas de tu módulo.'}</small>` : TP === 'o' ? `<b>Otro tema</b><small>${esc(other)}</small>` : `<b>Módulo ${MS} · Tema: ${esc(TT[TP][0])}</b><small>${esc(TT[TP][1])}</small>${window.MRTH ? MRTH.html(MS, TP + 1, M.ageGroup && M.ageGroup(), 's') : ''}`;
        const tpPic = TP === 'o' || TP === 'p' ? '' : vbImg('t', MS + '-' + (TP + 1), 720, 360); // v612: foto del tema
        const cm = M.modal(`<div class="vb-cf"><h3>Revisa tu reserva</h3><p class="vb-cf-s">Confirma que todo esté bien antes de reservar.</p>
          <div class="vb-cf-t"><span class="vb-cf-av">${pic ? `<img src="${esc(pic)}" alt="">` : esc((T.name || '?').split(' ').map(x => x[0]).slice(0, 2).join(''))}</span><div><small>PROFE</small><b>${TN(T)}</b><em>${STL(T)}</em></div></div>
          <div class="vb-cf-r"><small>FECHA</small><b>${esc((s => s[0].toUpperCase() + s.slice(1))(fmtD(S.date, { weekday: 'long', day: 'numeric', month: 'long' })))}</b></div>
          <div class="vb-cf-r"><small>HORA</small><b>${fmtT(S.time)} – ${fmtT(end)}</b><span>50 minutos · ${HLB()}</span></div>
          <div class="vb-cf-r vb-cf-tp${tpPic ? ' vb-ph' : ''}">${tpPic ? `<div class="vb-tpi" style="background-image:url('${tpPic}')"><span>Módulo ${MS}</span></div>` : TP === 'p' ? '<img class="vb-fly" src="mra-x-hero.webp?v=7" alt="">' : ''}<small>TEMA</small>${tpH}</div>
          ${r.credits && r.credits.free ? `<div class="fc-note"><b>Clase gratis</b><span>${(+String(S.time).slice(0, 2) < 11) ? 'La noche anterior (7:00 a 9:00 p. m.)' : '4 horas antes de la clase'} te pediremos confirmarla con un toque. Si no la confirmas a tiempo, se cancela sola.</span></div>` : ''}
          ${NOTE()}<div class="vb-cf-b"><button type="button" class="vb-cf-no" id="cf-back">← Cambiar algo</button><button type="button" class="vb-cf-ok" id="cf-ok">Confirmar reserva</button></div></div>`, { x: true });
        cm.classList.add('vb-cf-m'); ntWire(cm); $('#cf-back', cm).onclick = () => cm.remove(); $('#cf-ok', cm).onclick = () => doBook($('#cf-ok', cm), cm); };
      const doBook = async (ok, cm) => {
        ok.disabled = true; ok.textContent = 'Reservando…';
        const other = $('#vb-topic', b).value.trim(); const topic = TP === 'plan' ? MRPLAN.nextTopic(r.cplan, r.seen).str : TP === 'p' ? (() => { const W = WKF(MS), TT2 = TOPICS[MS] || tops; return `El profe elige el tema · Módulo ${MS} · ` + (W.length ? 'Por reforzar: ' + W.map(x => `Tema ${x.i + 1} ${TT2[x.i][0]} ${x.pc}%`).join('; ') : 'Estudiante nuevo: primeros temas del módulo'); })() : TP === 'o' ? (other ? 'Otro tema: ' + other : 'Otro tema') : TP != null ? `Módulo ${MS} · Tema ${TP + 1}: ${(TOPICS[MS] || tops)[TP][0]} (${(TOPICS[MS] || tops)[TP][1]})` : '';
        const res = await MRAC.call('vipBook', { code: MRAC.code(), slotId: S.id, topic , note: (($('#cf-note', cm) || {}).value || '').trim().slice(0, 200), pl: TP === 'plan' ? MRPLAN.nextTopic(r.cplan, r.seen).pl : ''}); if (res.ok || res.err === 'taken' || res.err === 'clash' || res.err === 'no_credits') cm.remove();
        if (res.ok) { m.remove(); sfx('win'); M.confetti(1800); M.modal(`<div class="center">${M.mascot('mascot bounce', 'celebrate')}<h3>${res.free ? '¡Tu clase gratis quedó reservada! 🎉' : '¡Clase reservada! 🎉'}</h3><p style="font-size:17px">${esc(T.name)} · <b>${fmtD(S.date, { weekday: 'long', day: 'numeric', month: 'long' })}</b> · ${fmtT(S.time)} (${HLB()})</p><p class="muted">${res.free ? ((+String(S.time).slice(0, 2) < 11) ? 'Te enviamos los detalles a tu correo. La noche anterior te pediremos confirmarla con un toque.' : 'Te enviamos los detalles a tu correo. 4 horas antes te pediremos confirmarla con un toque.') : FX ? 'Te enviamos la confirmación a tu correo. Tu clase aparece en «Mis clases», en el tema que reservaste.' : 'Te enviamos la confirmación a tu correo. El enlace de la clase aparece en “Mis próximas clases”.'}</p>${FX && FX.back === '__emb' ? '<button type="button" class="btn k block" data-embx>Volver a Mis clases</button>' : FX && FX.back ? `<a class="btn k block" href="${esc(FX.back)}">Volver a Mis clases</a>` : ''}</div>`, { x: true }); if (FX && FX.back === '__emb') { window.__mrEmbOk = 1; const ex = document.querySelector('.modal:last-of-type [data-embx]') || [...document.querySelectorAll('[data-embx]')].pop(); if (ex) ex.onclick = () => { const mm = ex.closest('.modal'); if (mm) mm.remove(); }; } try { localStorage.setItem(gK('mra_g1book_v1'), JSON.stringify({ d: S.date, t: String(S.time).slice(0, 5), n: T.name, ti: T.title || '' })); } catch (e) { } await MRAC.me(true); if (!window.__mrEmb) live(); if ($('.g1')) setTimeout(home, 0); } /* v872: al reservar, «Tu primer día» marca el paso 4 al instante */
        else { M.toast({ taken: 'Ese espacio acaba de ser reservado. Elige otro 🙏', clash: 'Ya tienes una clase a esa hora. Elige otro horario.', window: r.credits && r.credits.free ? 'Tu clase gratis debe quedar dentro de tu acceso gratis. Elige otro día.' : 'Las clases se reservan desde el día siguiente y durante los próximos 6 días de clase.', no_credits: r.credits && r.credits.free ? 'Ya reservaste tu clase gratis.' : 'Ya reservaste todas tus clases de este periodo.', fc_late: 'El tiempo para reservar tu clase gratis ya pasó.', fc_soon: 'Ese horario ya está muy cerca para una clase gratis. Elige uno más adelante.', holiday: 'Ese día es domingo o festivo en Colombia: no hay clases. Elige otro día 🙏', too_late: 'Ese espacio ya no se puede reservar (muy pronto).' }[res.err] || 'No se pudo reservar. Inténtalo de nuevo.');
          if (res.err === 'taken') { const rr = await MRAC.call('vipOptions', { code: MRAC.code() }); if (rr.ok) { r.teachers = rr.teachers; T = r.teachers.find(t => t.id === T.id) || null; S = null; D = null; CONF = false; } step(); } else { ok.disabled = false; ok.textContent = 'Reintentar'; } } };
    };
    /* 🔎 buscador por hora: el estudiante dice cuándo y la plataforma busca con quién */
    function finder() {
      const all = []; r.teachers.forEach(t => t.slots.forEach(x => all.push(Object.assign({ t }, x))));
      const ISO = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      const days = []; for (let k = 1; days.length < 6 && k <= 20; k++) { const d = new Date(); d.setDate(d.getDate() + k); const s = ISO(d); if (!(window.MRFEST ? MRFEST.isOff(s) : d.getDay() === 0) && !(r.credits && r.credits.free && s > String(r.credits.cycleEnd).slice(0, 10))) days.push(s); } // 🎁 v603: la clase gratis, dentro de su acceso · v590: 5 días de clase (sin domingos ni festivos)
      const dow = (s) => new Date(s + 'T12:00:00').getDay(), endH = (s) => s && dow(s) === 6 ? 16 : 20;
      const hrs = []; for (let hh = 7; hh <= 20; hh++) hrs.push(String(hh).padStart(2, '0') + ':00');
      const hOf = (t) => String(t).slice(0, 2), okH = (s, h) => !s || s === 'any' ? +h.slice(0, 2) <= 20 : +h.slice(0, 2) <= endH(s);
      if (FD === 'any' || (FD && days.indexOf(FD) < 0)) FD = null; // v553: sin botón «todos los días»
      const match = (d, h) => all.filter(x => (d === 'any' || x.date === d) && hOf(x.time) === hOf(h));
      /* v674: orden justo · 1) el profe con quien ya tuvo clase · 2) mejor calificados (por medias estrellas; profe nuevo sin calificación = 4,5) · 3) empatados se rotan cada día y por estudiante, para que todos tengan oportunidad */
      const rot = (id) => { const k = String(id) + '|' + P.todayISO() + '|' + String((P.get() || {}).code || ''); let h = 0; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) | 0; return ((h >>> 0) % 1000) / 1000; };
      const rank = (x) => 1 - ROT(x.t.id); // v813: orden al azar del día · las estrellas no dan ventaja: el estudiante decide
      const name = (t) => TN(t), pic = (t) => { const u = t.photo || (window.MRPROFPIC && MRPROFPIC(t.name)); return u ? `<img src="${esc(u)}" alt="">` : `<span class="vf-ini">${esc((t.name || '?').split(' ').map(x => x[0]).slice(0, 2).join(''))}</span>`; };
      const stars = (t) => STL(t); // v580: solo estrellas
      // ⭐ mi horario de siempre (si ese mismo profe tiene libre ese día de la semana a esa hora)
      let favX = null; if (r.fav) favX = all.find(x => x.t.id === r.fav.teacherId && dow(x.date) === r.fav.dow && String(x.time).slice(0, 5) === r.fav.time);
      const DN = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
      const grp = (lbl, ic, from, to) => { const L = hrs.filter(h => +h.slice(0, 2) >= from && +h.slice(0, 2) <= to); return L.length ? `<div class="vf-grp">${MRI(ic)}${lbl}</div><div class="vf-hrs">${L.map(h => { const hasP = FD ? match(FD, h).length > 0 : false; return `<button type="button" class="vf-chip${FH === h ? ' on' : ''}${okH(FD, h) ? '' : ' off'}${FD && okH(FD, h) ? (hasP ? ' has' : ' none') : ''}" data-h="${h}" ${okH(FD, h) ? '' : 'disabled'}>${FD && okH(FD, h) && hasP ? '<i class="vf-dot"></i>' : ''}${fmtT(h).replace(':00', '')}</button>`; }).join('')}</div>` : ''; };
      // 🔁 v623 · «Repetir con mi profe»: el último profe con quien tomó clase y sus próximos horarios (un toque)
      const LT = r.last && r.teachers.find(t => t.id === r.last.teacherId), LS = LT ? LT.slots.slice().sort((a, c) => (a.date + a.time).localeCompare(c.date + c.time)).slice(0, 3) : [];
      if (LT && LS.length) favX = null;
      const rep = LT && LS.length ? `<div class="vf-rep vf-rep2"><span class="vf-rl">REPETIR CON MI PROFE</span><span class="vf-rav">${pic(LT)}</span><b class="vf-rn">${name(LT)}</b><small class="vf-rm">${STL(LT)}${STL(LT) ? ' · ' : ''}${r.last.n} ${r.last.n === 1 ? 'clase' : 'clases'} contigo</small>${r.last.date ? `<small class="vf-rm">Tu última clase: ${fmtD(r.last.date, { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '')}</small>` : ''}<button type="button" class="vf-rv" id="vf-repv">Ver sus horarios ›</button><p class="vf-ro">O elige otro día y hora abajo ↓</p></div>` : ''; /* v813: sin horarios marcados: el estudiante toca y ve la semana de su profe */
      const left = `<div class="vf-left">${rep}${favX ? `<div class="vf-fav"><span class="vf-fi">${MRI('repeat')}</span><div><b>¿Tu horario de siempre?</b><small>${DN[r.fav.dow][0].toUpperCase() + DN[r.fav.dow].slice(1)} · ${fmtT(favX.time)} con ${name(favX.t)}</small></div><button type="button" class="vf-go" id="vf-fav">Reservar</button></div>` : ''}
        <div class="vf-card"><span class="vf-lb">1. ELIGE EL DÍA</span><div class="vf-days">${days.map(d => `<button type="button" class="vf-chip vf-d${FD === d ? ' on' : ''}" data-d="${d}">${fmtD(d, { weekday: 'short' }).replace('.', '')}<small>${fmtD(d, { day: 'numeric', month: 'short' }).replace('.', '').replace(' de ', ' ')}</small></button>`).join('')}</div>
          <p class="vf-pol">${days.length ? `Puedes reservar hasta el <b>${fmtD(days[days.length - 1], { weekday: 'long', day: 'numeric', month: 'short' }).replace('.', '').replace(',', '')}</b> · ${r.credits && r.credits.free ? 'dentro de tu acceso gratis' : 'sin domingos ni festivos'}` : 'Sin domingos ni festivos'}</p></div>
        <div class="vf-card"><span class="vf-lb">2. ¿A QUÉ HORA QUIERES TU CLASE?</span><div class="vf-tp"><div class="vf-sel vf-hhw"><button type="button" class="vf-hhb" id="vf-hh" aria-label="Hora">${TK.h}</button><small>HORA</small><div class="vf-hpop" id="vf-hpop" hidden>${[1,2,3,4,5,6,7,8,9,10,11,12].map(n => `<button type="button" data-hv="${n}" class="${TK.h === n ? 'on' : ''}">${n}</button>`).join('')}</div></div><span class="vf-col">:</span><label class="vf-sel"><input id="vf-mm" inputmode="numeric" maxlength="2" autocomplete="off" aria-label="Minutos" value="${String(TK.m).padStart(2, '0')}"><small>MINUTOS</small></label><div class="vf-ap"><button type="button" class="${TK.p === 'a' ? 'on' : ''}" data-ap="a">a. m.</button><button type="button" class="${TK.p === 'p' ? 'on' : ''}" data-ap="p">p. m.</button></div></div>
          <div class="vf-gow"><button type="button" class="vf-go2" id="vf-go2">Buscar profes a esa hora</button></div></div>
        <div class="vf-none"><span class="vf-ni">${MRI('bell')}</span><div><b>¿Ningún horario te sirve?</b></div><button type="button" class="vf-btnw" id="vf-wait2">Avísame</button></div></div>`;
      const mins = (t) => { const p = String(t).split(':'); return (+p[0]) * 60 + (+p[1] || 0); }, dif = (x) => Math.abs(mins(x.time) - mins(FH));
      const okFH = FH && FD && mins(FH) >= 7 * 60 && Math.floor(mins(FH) / 60) <= endH(FD);
      const vfMore = (A, off, near) => A.length ? `<button type="button" class="vf-more" data-vfm>Ver más profes (${A.length}) ▾</button><div class="vf-tl vf-tlm" hidden>${A.map((x, i) => tcard(x, off + i, near)).join('')}</div>` : '';
      const tcard = (x, i, near) => `<button type="button" class="vf-tc2${near ? ' n' : ''}${r.fav && x.t.id === r.fav.teacherId ? ' best' : ''}" data-x="${i}"><span class="vf-av">${pic(x.t)}</span><span class="vf-ti">${r.fav && x.t.id === r.fav.teacherId ? '<span class="vf-badge">TU PROFE DE SIEMPRE</span>' : ''}<b>${name(x.t)}</b><small>${stars(x.t)}</small></span><span class="vf-h">${x.date !== FD ? (s => s[0].toUpperCase() + s.slice(1))(fmtD(x.date, { weekday: 'short', day: 'numeric' }).replace('.', '')) + ' · ' : ''}${fmtT(x.time)}</span><span class="vf-chev">›</span></button>`;
      let right, L = [];
      if (!FD || !FH) right = `<div class="vf-empty">${MRI('calendar')}<b>${!FD ? 'Elige el día' : 'Ahora elige la hora'}</b><span>${!FD ? 'Te mostramos al instante qué profes están libres.' : 'Escribe la hora que quieres y toca «Buscar profes a esa hora».'}</span></div>`;
      else if (!okFH) right = `<div class="vf-rh"><b>${esc((s => s[0].toUpperCase() + s.slice(1))(fmtD(FD, { weekday: 'long', day: 'numeric', month: 'short' }).replace('.', '')))} · ${fmtT(FH)}</b></div><div class="vf-warn">${MRI('alert')}<span><b>Esa hora está fuera del horario de clases.</b> ${dow(FD) === 6 ? 'Los sábados las clases empiezan entre las 7:00 a. m. y las 4:50 p. m.' : 'De lunes a viernes las clases empiezan entre las 7:00 a. m. y las 8:50 p. m.'}</span></div>`;
      else {
        const day = all.filter(x => x.date === FD), byT = (A) => { const seen = {}; return A.filter(x => seen[x.t.id] ? false : (seen[x.t.id] = 1)); };
        const ex = byT(day.filter(x => mins(x.time) === mins(FH)).sort((x, y) => rank(y) - rank(x)));
        const nearA = byT(day.filter(x => mins(x.time) !== mins(FH) && dif(x) <= 60 && !ex.some(e => e.t.id === x.t.id)).sort((x, y) => dif(x) - dif(y) || rank(y) - rank(x))).slice(0, 4);
        const head = `<div class="vf-rh"><b>${esc((s => s[0].toUpperCase() + s.slice(1))(fmtD(FD, { weekday: 'long', day: 'numeric', month: 'short' }).replace('.', '')))} · ${fmtT(FH)}</b></div>`;
        if (ex.length) { // v674: máximo 3 profes a la vista · el resto en «Ver más profes»
          const vis = ex.slice(0, 3), near3 = nearA.slice(0, Math.max(0, 3 - vis.length)), more = ex.slice(3, 6).concat(nearA.slice(near3.length)).slice(0, 3);
          L = vis.concat(near3, more);
          right = head + `<span class="vf-ok">${MRI('check')}${ex.length} ${ex.length === 1 ? 'profe disponible' : 'profes disponibles'} a tu hora</span><p class="vf-pickp">Elige el profe que te guste:</p><div class="vf-tl">${vis.map((x, i) => tcard(x, i)).join('')}</div>`
            + (near3.length ? `<span class="vf-nr">${MRI('clock')}Cerca de tu hora</span><div class="vf-tl">${near3.map((x, i) => tcard(x, vis.length + i, 1)).join('')}</div>` : '')
            + vfMore(more, vis.length + near3.length);
        } else {
          const tod = (x) => mins(x.time), want = mins(FH);
          let close = byT(day.slice().sort((x, y) => dif(x) - dif(y) || rank(y) - rank(x))).slice(0, 5);
          if (close.length < 5) { const seen = {}; close.forEach(x => seen[x.t.id + x.date] = 1); all.filter(x => x.date !== FD).sort((x, y) => Math.abs(tod(x) - want) - Math.abs(tod(y) - want) || x.date.localeCompare(y.date)).forEach(x => { const k = x.t.id + x.date; if (close.length < 5 && !seen[k]) { seen[k] = 1; close.push(x); } }); }
          close.sort((x, y) => (x.date === FD ? 0 : 1) - (y.date === FD ? 0 : 1) || (x.date + x.time).localeCompare(y.date + y.time));
          const cMore = close.slice(3); close = close.slice(0, 3); L = close.concat(cMore); // v674: máximo 3 a la vista
          right = head + `<div class="vf-warn">${MRI('alert')}<span>A las <b>${fmtT(FH)}</b> no hay profes disponibles ese día.</span></div>`;
          right += close.length ? `<span class="vf-nr">${MRI('clock')}Los horarios más cercanos</span><p class="vf-pickp">Elige el profe que te guste:</p><div class="vf-tl">${close.map((x, i) => tcard(x, i, 1)).join('')}</div>` + vfMore(cMore, close.length, 1) : `<p class="vf-hint">Por ahora no hay espacios en los próximos días. Toca «Avísame» y te contamos apenas se abra uno.</p>`;
        }
        right += `<div class="vf-foot"><button type="button" class="vf-lnk" id="vf-all">${MRI('calendar')} Ver toda la disponibilidad de los profes</button></div>`;
      }
      b.innerHTML = `<div class="vf">${left}<div class="vf-right" id="vf-r">${right}</div></div><button type="button" class="vf-pick" id="vf-pick">Prefiero elegir primero el profe →</button>`;
      { const mb = $('[data-vfm]', b); if (mb) mb.onclick = () => { const t = mb.nextElementSibling, op = t.hidden; t.hidden = !op; mb.textContent = op ? 'Ver menos ▴' : mb.textContent.replace('Ver menos ▴', '') || mb.textContent; if (!op) mb.textContent = 'Ver más profes (' + t.children.length + ') ▾'; }; }
      $$('.vf-d', b).forEach(x => x.onclick = () => { FD = x.dataset.d; sfx('tap'); finder(); if (FH) goR(); });
      const goR = () => { if (innerWidth < 900) { const rr = $('#vf-r', b); if (rr) setTimeout(() => rr.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30); } };
      const to24L = () => { let h = TK.h % 12; if (TK.p === 'p') h += 12; return String(h).padStart(2, '0') + ':' + String(TK.m).padStart(2, '0'); }; const to24 = () => window.MRCUR && MRCUR.abroad() ? MRCUR.col(to24L(), FD) : to24L();
      $$('[data-h]', b).forEach(x => x.onclick = () => { FD = x.dataset.d; const hh = +x.dataset.h.slice(0, 2); { const lh = window.MRCUR ? +MRCUR.loc(x.dataset.h.slice(0, 5), FD).t.slice(0, 2) : hh; TK = { h: lh % 12 || 12, m: 0, p: lh >= 12 ? 'p' : 'a' }; } FH = to24(); sfx('tap'); finder(); goR(); });
      const hs = $('#vf-hh', b), ms = $('#vf-mm', b), hp = $('#vf-hpop', b);
      if (hs) hs.onclick = (e) => { e.stopPropagation(); hp.hidden = !hp.hidden; };
      $$('[data-hv]', b).forEach(x => x.onclick = (e) => { e.stopPropagation(); TK.h = +x.dataset.hv; hs.textContent = TK.h; $$('[data-hv]', b).forEach(y => y.classList.toggle('on', y === x)); hp.hidden = true; if (ms) { ms.focus(); ms.select(); } });
      b.addEventListener('click', (e) => { if (hp && !hp.hidden && !e.target.closest('.vf-hhw')) hp.hidden = true; });
      if (ms) { ms.onfocus = () => ms.select(); ms.oninput = () => { ms.value = ms.value.replace(/\D/g, '').slice(0, 2); if (+ms.value > 59) ms.value = '59'; TK.m = +ms.value || 0; }; ms.onblur = () => { ms.value = String(TK.m).padStart(2, '0'); }; ms.onkeydown = (e) => { if (e.key === 'Enter') { ms.blur(); const g = $('#vf-go2', b); g && g.click(); } }; }
      $$('[data-ap]', b).forEach(x => x.onclick = () => { TK.p = x.dataset.ap; $$('[data-ap]', b).forEach(y => y.classList.toggle('on', y === x)); });
      const g2 = $('#vf-go2', b); if (g2) g2.onclick = () => { if (ms) TK.m = Math.min(59, +ms.value || 0); if (!FD) { M.toast('Primero elige el día'); return; } FH = to24(); sfx('tap'); finder(); goR(); };
      $$('.vf-tc2', b).forEach(btn => btn.onclick = () => { const x = L[+btn.dataset.x]; if (!x) return; T = x.t; D = x.date; S = T.slots.find(y => y.id === x.id); sfx('tap'); step(); });
      { const rv = $('#vf-repv', b); if (rv) rv.onclick = () => { T = LT; D = null; S = null; PICK = true; CONF = false; sfx('tap'); step(); }; } // 🔁 v813
      const fv = $('#vf-fav', b); if (fv) fv.onclick = () => { T = favX.t; D = favX.date; S = T.slots.find(y => y.id === favX.id); sfx('tap'); step(); };
      const al = $('#vf-all', b); if (al) al.onclick = () => { ALL = true; step(); };
      const wt = $('#vf-wait', b); if (wt) wt.onclick = () => waitAsk(m); const wt2 = $('#vf-wait2', b); if (wt2) wt2.onclick = () => waitAsk(m, FH ? (+FH.slice(0, 2) < 12 ? 'manana' : +FH.slice(0, 2) < 18 ? 'tarde' : 'noche') : ''); // v580: hora exacta
      $('#vf-pick', b).onclick = () => { PICK = true; step(); };
    }
    /* 🗺️ v844 · plan de clases: la primera vez se arma con 3 preguntas; después el tema sale solo del plan */
    const PLS = (m2, t2) => { try { const x = ordFor(m2).all.find(z => z.i === t2 - 1); return x && x.pc != null ? x.pc : null; } catch (e) { return null; } };
    const PLO = (mode) => ({ code: MRAC.code(), mode, ag: (M.ageGroup && M.ageGroup()) || 'adult', name: String((P.get() || {}).name || (P.get() || {}).first || '').trim().split(/\s+/)[0], mod: MN, seen: r.seen || [], plan: r.cplan, score: PLS,
      save: (pl) => MRAC.call('planSave', { code: MRAC.code(), plan: pl }), onReady: (pl) => { r.cplan = pl; m.style.visibility = ''; step(); }, onCancel: () => { if (mode === 'view') { m.style.visibility = ''; step(); } else m.remove(); } });
    PLAN_OPEN = (mode) => { if (!window.MRPLAN) return; m.style.visibility = 'hidden'; MRPLAN.open(PLO(mode)); };
    if (window.MRPLAN && !FX) PLAN_OPEN('first'); else step(); /* v914: el tema ya viene elegido desde «Mis clases» */
  }
  let PLAN_OPEN = null;
  function changeModal(g) {
    const m = M.modal(`<h3>🔁 ${g ? 'Solicitar cambio de horario' : 'Mi horario preferido'}</h3>${g ? `<p class="muted">Grupo actual: <b>${esc(g.name)}</b> · ${esc(g.days || '')} ${g.time ? fmtT(g.time) : ''}</p>` : ''}
      <label class="pt-lab">¿Qué horario te funciona mejor?</label><input class="inp" id="cq-p" maxlength="200" placeholder="Ej: lunes y miércoles después de las 7 p. m.">
      <label class="pt-lab">Motivo <small class="muted">(opcional)</small></label><textarea class="inp" id="cq-r" rows="3" maxlength="500" placeholder="Cuéntanos brevemente"></textarea>
      <p class="muted" style="font-size:14px">Administración revisa tu solicitud y te avisa por correo.</p><button class="btn k block" id="cq-ok">Enviar solicitud</button>`, { x: true });
    $('#cq-ok', m).onclick = async () => { const pf = $('#cq-p', m).value.trim(); if (!pf) { $('#cq-p', m).classList.add('wrong'); return; }
      const b = $('#cq-ok', m); b.disabled = true; b.textContent = 'Enviando…';
      const r = await MRAC.call('changeReq', { code: MRAC.code(), preferred: pf, reason: $('#cq-r', m).value.trim() });
      if (r.ok) { m.remove(); sfx('win'); M.toast('✅ Solicitud enviada. Te avisaremos por correo.'); await MRAC.me(true); live(); }
      else { b.disabled = false; b.textContent = 'Enviar solicitud'; M.toast(r.err === 'pending' ? 'Ya tienes una solicitud en revisión.' : 'No se pudo enviar. Inténtalo de nuevo.'); } };
  }
  function cancelVip(id, kind, late) {
    const club = kind === 'club', what = club ? 'tu cupo en la clase grupal' : 'tu clase individual'; if (club) late = false;
    const m = M.modal(`<h3>¿Cancelar ${what}?</h3>${late ? `<p class="lv-noacum">⚠️ Faltan <b>menos de 12 horas</b>. Si cancelas ahora, ${club ? 'esta sesión <b>se vence</b>' : 'esta clase <b>se descuenta de tu plan y no será repuesta</b>'}.</p>` : `<p>${club ? 'En las clases grupales <b>no hay penalidad</b>: puedes seguir asistiendo a las demás de tu nivel.' : 'Estás a tiempo: cancelas <b>sin penalización</b> y la clase vuelve a tu paquete.'}</p>`}<p class="muted">Tu profe recibe el aviso.</p>${club ? '' : `<div class="cx-nt"><label for="cx-why">Cuéntale a tu profe por qué <span>(opcional)</span></label><textarea id="cx-why" maxlength="150" rows="2" placeholder="Escribe aquí (opcional)"></textarea><small><span>0</span> / 150</small></div>`}<div class="row"><button class="btn k" id="y">Sí, cancelar</button><button class="btn w" id="n">No</button></div>`, { x: true });
    const cxw = (m) => { const t = m.querySelector('#cx-why'), n = m.querySelector('.cx-nt small span'); if (t && n) t.oninput = () => { n.textContent = t.value.length; }; }; cxw(m); $('#n', m).onclick = () => m.remove();
    $('#y', m).onclick = async () => { $('#y', m).disabled = true; const r = await MRAC.call(club ? 'groupCancel' : 'vipCancel', { code: MRAC.code(), classId: id, note: ((m.querySelector('#cx-why') || {}).value || '').trim().slice(0, 150) }); m.remove();
      if (r.ok) { M.toast(r.late ? (club ? 'Cancelaste tu cupo ✅' : 'Clase cancelada. Se descontó de tu plan (menos de 12 horas).') : (club ? 'Cancelaste tu cupo ✅' : 'Clase cancelada sin penalidad. La clase volvió a tu plan ✅')); await MRAC.me(true); live(); }
      else M.toast(r.err === 'started' ? 'La clase ya empezó: no se puede cancelar.' : 'No se pudo cancelar.'); };
  }
  /* ---------- cumpleaños ---------- */
  const bdKey = () => 'mra_bday_' + P.todayISO();
  const bdaySeen = () => { try { return !!localStorage.getItem(bdKey()); } catch (e) { return true; } };
  let BD_FIRST = null; const bdFirst = () => { if (BD_FIRST === null) BD_FIRST = !bdaySeen(); return BD_FIRST; }; // el saludo sale solo la primera vez que entra ese día
  // 🎂 cambio de grupo de edad (cumple 12 → Teens · cumple 18 → Adultos): felicitación una sola vez
  function agChange() {
    const p = P.get(); if (!p || p.type === 'staff' || !M.ageGroup) return; if (p.tpr) { const a0 = M.ageGroup(); if (p.agSeen !== a0) { p.agSeen = a0; P.save(p); } return; } /* 🎓 v597: en la prueba del profe el cambio de edad no es un cumpleaños */ const ag = M.ageGroup(), prev = p.agSeen, ORD = { kids: 1, teens: 2, adult: 3 };
    if (prev === ag) return; p.agSeen = ag; P.save(p); if (!prev || !p.birth || (ORD[ag] || 0) <= (ORD[prev] || 0)) return;
    const nm = esc(P.look().nick || p.first || ''); const teen = ag === 'teens';
    setTimeout(() => { const m = M.modal(`<div class="ag-up ${teen ? 't' : 'a'}"><img src="${teen ? 'mra-x-rocket.webp' : 'mra-bday.webp'}" alt="Mr. Arrieta"><span class="ag-eye">${MRI('gift')} Feliz cumpleaños</span><h3>${teen ? `¡Ya eres Teen, ${nm}!` : `¡Feliz cumpleaños, ${nm}!`}</h3>
      <p>${teen ? 'Desde hoy tienes tu experiencia <b>Teens</b>. Tu progreso, tus clases y tu nivel siguen igual.' : 'Desde hoy tu plataforma pasa a la experiencia de <b>adultos</b>. Tu progreso, tus clases y tu nivel siguen igual.'}</p>
      <button class="btn k block lg" id="ag-ok">${teen ? 'Ver mi nueva experiencia' : 'Continuar'}</button></div>`, { x: true });
      try { M.confetti(2200); M.sfx('win'); } catch (e) { } const b = m.querySelector('#ag-ok'); if (b) b.onclick = () => m.remove(); }, 900);
  }
  function birthdayBanner() { const p = P.get(); if (!P.isBirthday() || !bdFirst()) return ''; return `<div class="pt-bday" id="pt-bday"><span class="bd-cake">🎂</span><div><b>Happy Birthday, ${esc(P.look().nick || p.first)}! 🎉</b><small>¡Feliz cumpleaños! Todo el equipo de mrarrieta.com te desea un año increíble.</small></div><button class="btn w sm" id="bd-again">🎉</button></div>`; }
  // 🎂 cumpleaños: se marca por año (también en la nube) para no repetir el saludo atrasado
  const bdYear = () => P.todayISO().slice(0, 4);
  const bdMark = () => { try { localStorage.setItem('mra_bday_y_' + bdYear(), '1'); } catch (e) { } const p = P.get(); if (p && p.bdY !== bdYear()) { p.bdY = bdYear(); P.save(p); try { window.MRAC && MRAC.code() && MRAC.sync(true); } catch (e) { } } };
  const bdYearSeen = () => { const p = P.get() || {}; if (p.bdY === bdYear()) return true; try { return !!localStorage.getItem('mra_bday_y_' + bdYear()); } catch (e) { return true; } };
  // si no entró el día de su cumpleaños, lo felicitamos cuando entre en los 7 días siguientes (una sola vez)
  function belatedBirthday() {
    const p = P.get(); if (!p || !p.birth || p.type === 'staff' || bdYearSeen()) return;
    const y = bdYear(), bd = y + '-' + p.birth.slice(5, 10), t = P.todayISO(); if (bd >= t) return;
    const days = Math.round((new Date(t + 'T12:00:00') - new Date(bd + 'T12:00:00')) / 864e5); if (days < 1 || days > 7) return;
    bdMark(); const when = new Date(bd + 'T12:00:00').toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
    setTimeout(() => { M.confetti(3500); sfx('win');
      const m = M.modal(`<div class="center bd-modal"><img src="mra-bday.webp" alt="Mr. Arrieta" class="bd-mra"><h2>Happy belated birthday, ${esc(P.look().nick || p.first)}! 🎂</h2>
        <p style="font-size:18px">Sabemos que ${days === 1 ? '<b>ayer</b>' : 'el'} <b>${esc(when)}</b> cumpliste años. ¡Muchas felicidades! Todo el equipo de mrarrieta.com te desea un año lleno de alegría, salud y muchos logros… ¡también en inglés! 🥳</p>
        <button class="btn k block lg" id="bd-ok">Thank you! 💛</button></div>`, { x: true });
      $('#bd-ok', m).onclick = () => m.remove(); }, 600);
  }
  function birthdayParty(force) {
    if (!P.isBirthday()) { /* solo el día del cumpleaños (el correo ya felicita) */ const b = $('#bd-again'); if (b) b.onclick = () => birthdayParty(true); return; }
    bdMark();
    if (bdaySeen() && !force) { const b = $('#bd-again'); if (b) b.onclick = () => birthdayParty(true); return; }
    try { localStorage.setItem(bdKey(), '1'); } catch (e) { }
    const p = P.get(); const age = p.birth ? (+P.todayISO().slice(0, 4) - +p.birth.slice(0, 4)) : 0;
    setTimeout(() => { M.confetti(5000); sfx('win');
      const m = M.modal(`<div class="center bd-modal"><img src="mra-bday.webp" alt="Mr. Arrieta" class="bd-mra"><h2>Happy Birthday, ${esc(P.look().nick || p.first)}! 🥳</h2>
        <p style="font-size:18px"><b>Today is your special day!</b><br>¡Hoy es tu día especial! Te deseamos un año lleno de alegría, salud y muchos logros… ¡también en inglés!</p>
        ${age > 0 && age < 110 ? `<p class="bd-age">🎉 ${age} years young! 🎉</p>` : ''}<button class="btn k block lg" id="bd-ok">Thank you! 💛</button></div>`, { x: true });
      $('#bd-ok', m).onclick = () => m.remove();
      try { const u = new SpeechSynthesisUtterance(`Happy birthday, ${p.first}!`); u.lang = 'en-US'; speechSynthesis.speak(u); } catch (e) { } }, 500);
    const b = $('#bd-again'); if (b) b.onclick = () => birthdayParty(true);
  }
  // perfiles antiguos sin fecha de nacimiento: la pedimos una vez
  function birthAsk() { const p = P.get(); if (!p || p.type !== 'student' || p.demo || p.birth || !p.first) return ''; return `<div class="card pt-bask"><span class="bd-cake">🎂</span><div class="grow"><b>¿Cuándo es tu cumpleaños?</b><small>Queremos felicitarte ese día 🎉</small><div class="row"><input class="inp" id="bq-d" type="date" max="${P.todayISO()}" min="1930-01-01">${p.email ? '' : '<input class="inp" id="bq-e" type="email" placeholder="tu correo">'}<button class="btn k" id="bq-ok">Guardar</button></div></div></div>`; }
  function wireBirth() {
    const ok = $('#bq-ok'); if (!ok) return;
    ok.onclick = () => { const d = $('#bq-d').value; const e = $('#bq-e') ? $('#bq-e').value.trim() : ''; if (!d) return $('#bq-d').classList.add('wrong');
      if ($('#bq-e') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return $('#bq-e').classList.add('wrong');
      const p = P.get(); p.birth = d; if (e) p.email = e; P.save(p); if (window.MRAC && MRAC.code()) MRAC.saveProfile(Object.assign({ birth: d }, e ? { email: e } : {}));
      sfx('win'); M.toast('¡Gracias! 🎂 Lo tendremos presente.'); home(); };
  }
  function placement() {
    window.MRAPLACE.run(app, { route: (r) => route(r || 'home'), after: () => topbar() });
  }
  function embBook() { /* v917: reservar desde un tema sin salir de «Temas del Módulo»: esta página se abre transparente dentro del módulo y solo muestra la ventana de reservar */
    const post = (k, ok) => { try { window.parent.postMessage({ mrbk: k, ok: !!ok }, location.origin); } catch (e) { } };
    const om = M.modal; M.modal = function (hh, o) { const m = om.call(M, hh, o); m.classList.add('emb-ok'); return m; };
    let q = null; try { q = JSON.parse(sessionStorage.getItem('mra_bk_tp') || 'null'); sessionStorage.removeItem('mra_bk_tp'); } catch (e) { }
    if (!P.get() || !q || !q.m || !q.t) return post('close');
    window.__mrBookTopic = { m: +q.m, t: +q.t, back: '__emb' };
    let seen = false, tm = 0;
    const chk = () => { const on = !!document.querySelector('.modal.emb-ok'); if (on && !seen) { seen = true; post('ready'); }
      if (seen && !on) { clearTimeout(tm); tm = setTimeout(() => { if (!document.querySelector('.modal.emb-ok')) post('close', window.__mrEmbOk); }, 350); } };
    new MutationObserver(chk).observe(document.body, { childList: true });
    if (P.plan().grace) graceLock(); else bookStart(); chk();
  }
  if (window.__mrEmb) embBook(); else route('home');
})();

/* 📱 v621: la portada se ve IGUAL en todos los celulares: en pantallas más angostas que 412 px se escala completa (como una foto), así nada se corre ni cambia de lugar */
(function () {
  const fit = () => { const w = window.innerWidth || document.documentElement.clientWidth; const z = w < 412 && w >= 280 ? +(w / 412).toFixed(4) : 1;
    document.querySelectorAll('.lp-hero').forEach(h => { const v = z === 1 ? '' : String(z); if (h.style.zoom !== v) h.style.zoom = v; h.classList.toggle('lp-fit', z !== 1); }); };
  let t = 0; const run = () => { clearTimeout(t); t = setTimeout(fit, 30); };
  window.addEventListener('resize', run); window.addEventListener('orientationchange', run);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { fit(); new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); });
  else { fit(); new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); }
})();
