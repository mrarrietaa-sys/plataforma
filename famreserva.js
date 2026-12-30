/* v792 · 👨‍👩‍👧 Reserva de los papás: la MISMA ventana de reservar del estudiante (copiada de portal.js), a nombre del hijo.
   Generado automáticamente a partir de portal.js. */
(function () {
  if (!window.MRAC) return;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = (x) => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sfx = () => { };
  const MRI = window.MRI || (() => '');
  const ISOD = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const M = {
    modal(html, opts = {}) { const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="card">${opts.x ? '<button class="mx" aria-label="Cerrar" title="Cerrar">✕</button>' : ''}${html}</div>`; document.body.appendChild(m); if (opts.x) m.querySelector('.mx').onclick = () => m.remove(); m.addEventListener('click', e => { if (e.target === m) m.remove(); }); return m; },
    toast(msg) { let t = document.getElementById('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); } t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 3200); },
    mascot(cls) { return `<img class="${cls || 'mascot'}" src="mra-x-hero.webp?v=7" alt="Mr. Arrieta">`; }, confetti() { }, ageGroup: () => 'kids' };
  let FK = { code: '', name: '', fcode: '', module: 1, done: () => { } };
  const P = { assigned: () => ({ n: FK.module }), get: () => ({ module: FK.module, code: FK.code }), MODS: [], modState: () => null, role: () => 'locked', todayISO: () => ISOD(new Date()) };
  const TOPICS = {"1":[["The Greetings","Los saludos"],["The Alphabet","El abecedario"],["The Nationalities","Países y nacionalidades"],["Numbers and Colors","Números y colores"],["Verb To Be and A / An","Verbo To Be y A / An"],["Jobs and Occupations","Profesiones y ocupaciones"],["Family and Animals","La familia y los animales"],["The Food vs. The Fruit and Vegetables","Comida, frutas y verduras"],["Weekdays and Months of the Year","Días de la semana y meses"],["The Weather Forecast and the Clothes","El clima y la ropa"],["School Supplies and Parts of the House","Útiles escolares y partes de la casa"],["Singular and Plural Nouns","Singular y plural"],["Demonstrative Pronouns","This, that, these, those"],["There is and There are","Hay (singular vs. plural)"]],"2":[["Telling the Time","Decir la hora"],["The Simple Present","El presente simple"],["The Human Body","El cuerpo humano"],["Physical Appearance Vocabulary","La apariencia física"],["Personalities Adjectives","Adjetivos de personalidad"],["The Simple Past Tense (She was... I went...)","El pasado simple"],["Present/Past Continuous","Presente y pasado continuo"],["Adverbs of Frequency","Adverbios de frecuencia"],["Modal Verbs","Verbos modales"],["Reflexive Pronouns","Pronombres reflexivos"],["Phrasal Verbs","Verbos frasales"]],"3":[["Will and Going To","Will y going to"],["Possessive Adjectives","Adjetivos posesivos"],["Possessive Pronouns","Pronombres posesivos"],["The Present Perfect","El presente perfecto"],["The Past Perfect","El pasado perfecto"],["Prepositions of Time","Preposiciones de tiempo"],["Prepositions of Place","Preposiciones de lugar"],["Comparatives and Superlatives","Comparativos y superlativos"],["Used To and Be/Get Used To","Used to y be/get used to"],["Enough and Wish","Enough y wish"],["Un/Countable Nouns","Sustantivos contables e incontables"],["A Few / Few / Little / A Little","A few, few, little, a little"],["Linking Words","Conectores"]],"4":[["First Conditionals","Primer condicional"],["Second Conditionals","Segundo condicional"],["Third Conditionals","Tercer condicional"],["Verbs + Infinitive or Gerund","Verbos + infinitivo o gerundio"],["So, Neither, Either","So, neither, either"],["Present/Past Perfect Continuous","Presente y pasado perfecto continuo"],["Relative Clauses","Cláusulas relativas"],["Tag Questions","Preguntas coletilla"],["Reported Speech","Estilo indirecto"],["Direct and Indirect Questions","Preguntas directas e indirectas"],["Passive and Active Voice","Voz pasiva y activa"],["Have Something Done","Have/get something done"],["Future Perfect and Continuous","Futuro perfecto y futuro continuo"],["The Future Perfect Continuous","El futuro perfecto continuo"],["Artificial Intelligence and Employment","La inteligencia artificial y el empleo"],["Globalization: Benefits vs. Drawbacks","Globalización: beneficios y desventajas"],["The Impact of Social Media on Mental Health","El impacto de las redes sociales en la salud mental"],["Justice and Fairness (Are we in a fair society?)","Justicia y equidad: ¿vivimos en una sociedad justa?"],["Traditional Education vs. Online Learning","Educación tradicional vs. aprendizaje en línea"],["The Future of Democracy","El futuro de la democracia"],["Space Exploration: Progress or Vanity?","Exploración espacial: ¿progreso o vanidad?"]]};
  const fmtD = (iso, o) => { try { return new Date(String(iso).slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CO', o || { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return iso; } };
  const fmtT = (t, iso) => { let ds = ''; if (window.MRCUR && MRCUR.abroad()) { const L = MRCUR.loc(t, iso); t = L.t; ds = L.d > 0 ? ' (+1 día)' : L.d < 0 ? ' (−1 día)' : ''; } const [hh, mm] = String(t || '00:00').split(':').map(Number); const ap = hh >= 12 ? 'p.\u00a0m.' : 'a.\u00a0m.'; return `${((hh + 11) % 12) + 1}:${String(mm || 0).padStart(2, '0')}\u00a0${ap}` + ds; }; const HLB = () => window.MRCUR ? MRCUR.hl() : 'hora Colombia'; // 🌎 v901: en el exterior, la hora de su ciudad // v593: la hora nunca se parte en dos líneas
  function waitAsk(parent, pre) {
    const mm = M.modal(`<h3>🔔 Te avisamos cuando haya espacio</h3><p>¿En qué momento del día te sirve? Te llegará un correo y un aviso en tu perfil apenas se abra un espacio.</p>
      <div class="vb-bands">${[['', '🕑 Cualquier horario'], ['manana', '🌅 Mañana (7 a. m. – 12 m.)'], ['tarde', '☀️ Tarde (12 m. – 6 p. m.)'], ['noche', '🌙 Noche (6 p. m. – 9 p. m.)']].map(([k, l]) => `<button class="vb-band${k === (pre || '') ? ' on' : ''}" data-band="${k}">${l}</button>`).join('')}</div>
      <button class="btn k block lg" id="wt-go" style="margin-top:12px">Avísame</button>`, { x: true });
    let band = pre || ''; $$('[data-band]', mm).forEach(x => x.onclick = () => { band = x.dataset.band; $$('[data-band]', mm).forEach(y => y.classList.toggle('on', y === x)); });
    $('#wt-go', mm).onclick = async () => { const bt = $('#wt-go', mm); bt.disabled = true; bt.textContent = 'Guardando…';
      const r = await MRAC.call('waitJoin', { code: FK.code, band }).catch(() => null);
      if (r && r.ok) { mm.querySelector('.card').innerHTML = `<div class="center"><div class="to-ic">${MRI('bell')}</div><h3>¡Listo!</h3><p>Apenas se abra un espacio te avisamos por correo y en tu perfil. Entra y resérvalo antes de que lo tome otra persona.</p><button class="btn k block lg" id="wt-ok">Entendido</button></div>`; $('#wt-ok', mm).onclick = () => { mm.remove(); if (parent) parent.remove(); }; }
      else { bt.disabled = false; bt.textContent = 'Avísame'; M.toast('No se pudo guardar. Inténtalo de nuevo.'); } };
  }
  // v612 · fotos de módulo y tema en la reserva (según la edad)
  const VBIMG_A = {"m": {"1": "1491438590914-bc09fcaaf77a", "2": "1522202176988-66273c2fd55f", "3": "1517048676732-d65bc937f952", "4": "1552664730-d307ca884978"}, "t": {"1-1": "1491438590914-bc09fcaaf77a", "1-2": "1535572290543-960a8046f5af", "1-3": "1516738901171-8eb4fc13bd20", "1-4": "1513364776144-60967b0f800f", "1-5": "1758691736975-9f7f643d178e", "1-6": "1758691736975-9f7f643d178e", "1-7": "1655761167947-cb93277c192c", "1-8": "1488459716781-31db52582fe9", "1-9": "1676287566973-7e25f18f12a9", "1-10": "1611014502587-47142e5fbab2", "1-11": "1654931800100-2ecf6eee7c64", "1-12": "1533669955142-6a73332af4db", "1-13": "1672819030357-464e40e5abd8", "1-14": "1631679706909-1844bbd07221", "2-1": "1563861826100-9cb868fdbe1c", "2-2": "1518057111178-44a106bad636", "2-3": "1651786039465-d0580bb22ab7", "2-4": "1758272133771-b149318883c5", "2-5": "1511988617509-a57c8a288659", "2-6": "1528569937393-ee892b976859", "2-7": "1774949884464-7be323ddeee2", "2-8": "1676287566973-7e25f18f12a9", "2-9": "1573846764373-39f57aaeda0a", "2-10": "1702906109291-4e4954fe3014", "2-11": "1758521959172-1dafbaf0d3d7", "3-1": "1597952681778-21b365d312ca", "3-2": "1741156386380-0236c72eb6f9", "3-3": "1627638822925-c9eb55d07f3f", "3-4": "1527333656061-ca7adf608ae1", "3-5": "1450897918656-527057db59d3", "3-6": "1676287566973-7e25f18f12a9", "3-7": "1440330033336-7dcff4630cef", "3-8": "1572766156884-828770df8d7e", "3-9": "1528569937393-ee892b976859", "3-10": "1464349153735-7db50ed83c84", "3-11": "1488459716781-31db52582fe9", "3-12": "1534616042650-80f5c9b61f09", "3-13": "1758518731706-be5d5230e5a5", "4-1": "1521791136064-7986c2920216", "4-2": "1658279366796-e0c28623cd27", "4-3": "1582114803437-a8fef1de0f74", "4-4": "1666533533771-331fd9f755ea", "4-5": "1530047139082-5435ca3c4614", "4-6": "1501139083538-0139583c060f", "4-7": "1531058020387-3be344556be6", "4-8": "1758525223149-db03363e43e7", "4-9": "1629904869392-ae2a682d4d01", "4-10": "1787724779319-3ebd1c848bee", "4-11": "1504711434969-e33886168f5c", "4-12": "1593702275687-f8b402bf1fb5", "4-13": "1676287566973-7e25f18f12a9", "4-14": "1613936360976-8f35cf0e5461", "4-15": "1777383975764-bec6f5cabf00", "4-16": "1606185540834-d6e7483ee1a4", "4-17": "1758598304329-c250b67437bb", "4-18": "1662516201865-8633915e668a", "4-19": "1758270705290-62b6294dd044", "4-20": "1782998307726-f93ec14eda24", "4-21": "1457364887197-9150188c107b"}};
  const vbAg = () => (FK && (FK.ag === 'kids' || FK.ag === 'teens')) ? FK.ag : 'kids'; /* v805: las fotos de los módulos son las de la edad del hijo(a) */
  const vbImg = (kind, key, w, h) => { let id = ''; try { const g = vbAg(), X = window.MRAGEIMG && MRAGEIMG[g]; id = (X && X[kind === 'm' ? 'mods' : 'topics'] && X[kind === 'm' ? 'mods' : 'topics'][key]) || VBIMG_A[kind][key] || ''; } catch (e) { } return id ? `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&crop=faces,entropy&q=80&auto=format` : ''; };
  async function vipBooking() {
    const m = M.modal(`<div class="vb"><h3>${MRI('calendar')} Reserva la clase de ${esc(FK.name)}</h3><div id="vb-b" class="center">Abriendo la reserva…</div></div>`, { x: true }); m.classList.add('vb-modal', 'vb-load'); // ⏳ mientras carga, ventana pequeña
    const r = await MRAC.call('vipOptions', { code: FK.code }); const b = $('#vb-b', m); if (!b) return;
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
    const ROT = (id) => { const k = String(id) + '|' + P.todayISO() + '|' + String(FK.code || ''); let h = 0; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) | 0; return ((h >>> 0) % 1000) / 1000; };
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
    const FX = FK.fx || null; FK.fx = null; if (FX && TOPICS[FX.m] && TOPICS[FX.m][FX.t - 1]) { MS = FX.m; TP = FX.t - 1; } /* v915: reserva desde un tema */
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
        <p class="vb-st"><i class="vb-n">3</i> ${(M.ageGroup && M.ageGroup() === 'kids') || (r.cplan && window.MRPLAN) || FX ? 'La clase de ' + esc(FK.name) : '¿Qué quieres practicar?'}</p>
        ${(() => { if (FX && MS === FX.m) { const h0 = window.MRTH && MRTH.get ? MRTH.get(MS, TP + 1, FK.ag || 'kids') : null; return `<div class="vb-fx"><small>TEMA DE LA CLASE</small><b>Módulo ${MS} · Tema: ${esc((TOPICS[MS] || tops)[TP][0])}</b>${h0 && h0.s ? `<span class="vb-fxs">Va a poder: ${esc(MRTH.low(h0.t || h0.s))}</span>` : ''}</div>`; } if (r.cplan && window.MRPLAN && MRPLAN.nextTopic(r.cplan, r.seen)) { TP = 'plan'; return MRPLAN.card(r.cplan, r.seen, FK.ag || 'kids', 1); } /* 🗺️ v844 */ const O = ordFor(MS), TT = TOPICS[MS] || tops, AG = M.ageGroup && M.ageGroup(); /* v592: lista compacta · título = lo que va a poder hacer */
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
          if (AG === 'kids') return `<div class="vb-kc"><img src="mra-x-hero.webp?v=7" alt="Mr. Arrieta"><b>¡El profe prepara la clase!</b><span>${esc(FK.name)} practicará lo que más necesita. Solo debe llegar con ganas de hablar inglés.</span></div>`;
          const WK = O.all.filter(x => x.pc != null && x.pc < 80 && !x.lk).sort((a, c) => a.pc - c.pc).slice(0, 3);
          const wl = WK.length ? WK.map(x => { const h = (window.MRTH && MRTH.get && MRTH.get(MS, x.i + 1, AG)) || {}; return `<div class="r"><div class="h"><span>${esc(h.s || TT[x.i][1])}</span><b>${x.pc}%</b></div><em>Módulo ${MS} · Tema: ${esc(TT[x.i][0])}</em>${h.ex ? `<i>Ej.: “${esc(h.ex)}”</i>` : ''}</div>`; }).join('') + `<p>Son tus ${WK.length === 1 ? 'tema' : WK.length + ' temas'} con el puntaje más bajo.</p>` : '<p>Aún no tienes temas por reforzar: tu profe elegirá entre los primeros temas de tu módulo.</p>'; /* v668: tema en inglés + ejemplo · máx. 3 */
          const CH = TP === 'p' ? 'p' : (ELO || TP != null) ? 'y' : '';
          return `<div class="vb-c2${AG === 'teens' ? ' tn' : ''}"><button type="button" class="vb-c2b${CH === 'p' ? ' on' : ''}" id="vb-chp">${AG === 'teens' ? '<span class="vb-rec">RECOMENDADO</span>' : ''}<i>${MRI('user')}</i><b>Que mi profe elija el tema</b><small>Elige según lo que necesito reforzar</small></button><button type="button" class="vb-c2b${CH === 'y' ? ' on' : ''}" id="vb-chy"><i>${MRI('book')}</i><b>Prefiero escoger mi tema</b><small>Veo los temas de mi módulo</small></button></div>`
            + (CH === 'p' ? `<div class="vb-c2p"><h4>Tu profe elegirá uno de estos</h4>${wl}</div>` : '')
            + (CH === 'y' ? MODS + `<div class="vb-tw">` + LIST + `</div>` : ''); })()}
        <input class="inp${TP === 'o' ? '' : ' hidden'}" id="vb-topic" maxlength="180" placeholder="Ej: entrevista de trabajo en inglés" value="${esc(OT)}">
        <button class="btn k block lg vb-ok" id="vb-ok" ${S && TP != null ? '' : 'disabled'}>${S && TP == null ? (ELO ? 'Elige un tema de la lista' : 'Elige una opción') : S ? 'Revisar la reserva →' : 'Elige una hora'}</button>`;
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
      /* v588: antes de reservar, el estudiante revisa un resumen claro (como en los bancos) y confirma */
      const reviewAsk = () => { const TT = TOPICS[MS] || tops, other = $('#vb-topic', b).value.trim();
        if (TP === 'plan') { /* 🗺️ v844 · resumen en cuadros: foto del profe, fecha, hora y el tema de su plan */
          const nt = MRPLAN.nextTopic(r.cplan, r.seen), ti = nt.info(FK.ag || 'kids'), I = (k) => MRPLAN.svg(k, 14);
          const e2 = (() => { const p = S.time.split(':'); const mm = (+p[0]) * 60 + (+p[1] || 0) + 50; return String(Math.floor(mm / 60)).padStart(2, '0') + ':' + String(mm % 60).padStart(2, '0'); })();
          const ph = T.photo || (window.MRPROFPIC && MRPROFPIC(T.name)); const ini = esc((T.name || '?').split(' ').map(x => x[0]).slice(0, 2).join(''));
          const cm = M.modal(`<div class="rv2"><h3>Revisa tu reserva</h3><p class="rv2-s">Clase de ${esc(FK.name)} · confirma que todo esté bien.</p><div class="rv2-w">
            <div class="rv2-b rv2-pf"><span class="rv2-av">${ph ? `<img src="${esc(ph)}" alt="">` : ini}</span><div><small class="rv2-k">PROFE</small><b>${TN(T)}</b>${STL(T) ? `<span class="rv2-st">${STL(T)}</span>` : ''}</div></div>
            <div class="rv2-2"><div class="rv2-b"><small class="rv2-k">${I('cal')} FECHA</small><b>${esc((s => s[0].toUpperCase() + s.slice(1))(fmtD(S.date, { weekday: 'long', day: 'numeric', month: 'long' })))}</b></div><div class="rv2-b"><small class="rv2-k">${I('clock')} HORA</small><b>${fmtT(S.time)} – ${fmtT(e2)}</b><span class="rv2-m">50 min · ${HLB()}</span></div></div>
            <div class="rv2-b rv2-tp"><small class="rv2-k">${I('book')} TEMA · SEGÚN SU PLAN</small><b>${esc(ti.s)}</b><span class="rv2-m">Módulo ${nt.m} · Tema: ${esc(((TOPICS[nt.m] || [])[nt.t - 1] || [''])[0])}</span>${ti.ex ? `<span class="rv2-el">Ejemplo</span><div class="rv2-ex">“${esc(ti.ex)}”</div>` : ''}</div></div>
            <div class="rv2-ok">✓ Cancelas gratis hasta 12 horas antes</div>${r.credits && r.credits.free ? `<div class="fc-note"><b>Clase gratis</b><span>${(+String(S.time).slice(0, 2) < 11) ? 'La noche anterior (7:00 a 9:00 p. m.)' : '4 horas antes de la clase'} te pediremos confirmarla con un toque. Si no la confirmas a tiempo, se cancela sola.</span></div>` : ''}
            <div class="rv2-bt"><button type="button" class="vb-cf-no" id="cf-back">← Cambiar algo</button><button type="button" class="vb-cf-ok" id="cf-ok">Confirmar reserva</button></div></div>`, { x: true });
          cm.classList.add('vb-cf-m', 'rvm'); $('#cf-back', cm).onclick = () => cm.remove(); $('#cf-ok', cm).onclick = () => doBook($('#cf-ok', cm), cm); return; }
        const end = (() => { const p = S.time.split(':'); const mm = (+p[0]) * 60 + (+p[1] || 0) + 50; return String(Math.floor(mm / 60)).padStart(2, '0') + ':' + String(mm % 60).padStart(2, '0'); })();
        const pic = T.photo || (window.MRPROFPIC && MRPROFPIC(T.name));
        const WK = TP === 'p' ? WKF(MS) : [];
        const tpH = TP === 'p' ? `<b>El profe elige el tema</b><small>${WK.length ? 'Escogerá uno de sus temas por reforzar: ' + WK.map(x => esc((window.MRTH && MRTH.get && MRTH.get(MS, x.i + 1, M.ageGroup && M.ageGroup()) || {}).s || TT[x.i][1])).join(' · ') : 'Escogerá entre los temas del módulo de ' + esc(FK.name) + '.'}</small>` : TP === 'o' ? `<b>Otro tema</b><small>${esc(other)}</small>` : `<b>Módulo ${MS} · Tema: ${esc(TT[TP][0])}</b><small>${esc(TT[TP][1])}</small>${window.MRTH ? MRTH.html(MS, TP + 1, M.ageGroup && M.ageGroup(), 's') : ''}`;
        const tpPic = TP === 'o' || TP === 'p' ? '' : vbImg('t', MS + '-' + (TP + 1), 720, 360); // v612: foto del tema
        const cm = M.modal(`<div class="vb-cf"><h3>Revisa la reserva de ${esc(FK.name)}</h3><p class="vb-cf-s">Confirma que todo esté bien antes de reservar.</p>
          <div class="vb-cf-t"><span class="vb-cf-av">${pic ? `<img src="${esc(pic)}" alt="">` : esc((T.name || '?').split(' ').map(x => x[0]).slice(0, 2).join(''))}</span><div><small>PROFE</small><b>${TN(T)}</b><em>${STL(T)}</em></div></div>
          <div class="vb-cf-r"><small>FECHA</small><b>${esc((s => s[0].toUpperCase() + s.slice(1))(fmtD(S.date, { weekday: 'long', day: 'numeric', month: 'long' })))}</b></div>
          <div class="vb-cf-r"><small>HORA</small><b>${fmtT(S.time)} – ${fmtT(end)}</b><span>50 minutos · ${HLB()}</span></div>
          <div class="vb-cf-r vb-cf-tp${tpPic ? ' vb-ph' : ''}">${tpPic ? `<div class="vb-tpi" style="background-image:url('${tpPic}')"><span>Módulo ${MS}</span></div>` : TP === 'p' ? '<img class="vb-fly" src="mra-x-hero.webp?v=7" alt="">' : ''}<small>TEMA</small>${tpH}</div>
          <p class="vb-cf-n">Cancelas gratis hasta 12 horas antes. Después, se descuenta del saldo de ${esc(FK.name)}.</p>${r.credits && r.credits.free ? `<div class="fc-note"><b>Clase gratis</b><span>${(+String(S.time).slice(0, 2) < 11) ? 'La noche anterior (7:00 a 9:00 p. m.)' : '4 horas antes de la clase'} te pediremos confirmarla con un toque. Si no la confirmas a tiempo, se cancela sola.</span></div>` : ''}
          <div class="vb-cf-b"><button type="button" class="vb-cf-no" id="cf-back">← Cambiar algo</button><button type="button" class="vb-cf-ok" id="cf-ok">Reservar la clase de ${esc(FK.name)}</button></div></div>`, { x: true });
        cm.classList.add('vb-cf-m'); $('#cf-back', cm).onclick = () => cm.remove(); $('#cf-ok', cm).onclick = () => doBook($('#cf-ok', cm), cm); };
      const doBook = async (ok, cm) => {
        ok.disabled = true; ok.textContent = 'Reservando…';
        const other = $('#vb-topic', b).value.trim(); const topic = TP === 'plan' ? MRPLAN.nextTopic(r.cplan, r.seen).str : TP === 'p' ? (() => { const W = WKF(MS), TT2 = TOPICS[MS] || tops; return `El profe elige el tema · Módulo ${MS} · ` + (W.length ? 'Por reforzar: ' + W.map(x => `Tema ${x.i + 1} ${TT2[x.i][0]} ${x.pc}%`).join('; ') : 'Estudiante nuevo: primeros temas del módulo'); })() : TP === 'o' ? (other ? 'Otro tema: ' + other : 'Otro tema') : TP != null ? `Módulo ${MS} · Tema ${TP + 1}: ${(TOPICS[MS] || tops)[TP][0]} (${(TOPICS[MS] || tops)[TP][1]})` : '';
        const res = await MRAC.call('vipBook', { code: FK.code, slotId: S.id, topic, fcode: FK.fcode , pl: TP === 'plan' ? MRPLAN.nextTopic(r.cplan, r.seen).pl : ''}); if (res.ok || res.err === 'taken' || res.err === 'clash' || res.err === 'no_credits') cm.remove();
        if (res.ok) { m.remove(); FK.done(res, T, S); }
        else { M.toast({ taken: 'Ese espacio acaba de ser reservado. Elige otro 🙏', clash: 'Ya tiene una clase a esa hora. Elige otro horario.', window: r.credits && r.credits.free ? 'Tu clase gratis debe quedar dentro de tu acceso gratis. Elige otro día.' : 'Las clases se reservan desde el día siguiente y durante los próximos 6 días de clase.', no_credits: r.credits && r.credits.free ? 'Ya reservaste tu clase gratis.' : 'Ya reservaste todas tus clases de este periodo.', fc_late: 'El tiempo para reservar tu clase gratis ya pasó.', fc_soon: 'Ese horario ya está muy cerca para una clase gratis. Elige uno más adelante.', holiday: 'Ese día es domingo o festivo en Colombia: no hay clases. Elige otro día 🙏', too_late: 'Ese espacio ya no se puede reservar (muy pronto).' }[res.err] || 'No se pudo reservar. Inténtalo de nuevo.');
          if (res.err === 'taken') { const rr = await MRAC.call('vipOptions', { code: FK.code }); if (rr.ok) { r.teachers = rr.teachers; T = r.teachers.find(t => t.id === T.id) || null; S = null; D = null; CONF = false; } step(); } else { ok.disabled = false; ok.textContent = 'Reintentar'; } } };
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
        <div class="vf-card"><span class="vf-lb">2. ¿A QUÉ HORA QUIERE ${esc(FK.name.toUpperCase())} SU CLASE?</span><div class="vf-tp"><div class="vf-sel vf-hhw"><button type="button" class="vf-hhb" id="vf-hh" aria-label="Hora">${TK.h}</button><small>HORA</small><div class="vf-hpop" id="vf-hpop" hidden>${[1,2,3,4,5,6,7,8,9,10,11,12].map(n => `<button type="button" data-hv="${n}" class="${TK.h === n ? 'on' : ''}">${n}</button>`).join('')}</div></div><span class="vf-col">:</span><label class="vf-sel"><input id="vf-mm" inputmode="numeric" maxlength="2" autocomplete="off" aria-label="Minutos" value="${String(TK.m).padStart(2, '0')}"><small>MINUTOS</small></label><div class="vf-ap"><button type="button" class="${TK.p === 'a' ? 'on' : ''}" data-ap="a">a. m.</button><button type="button" class="${TK.p === 'p' ? 'on' : ''}" data-ap="p">p. m.</button></div></div>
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
          right = head + `<span class="vf-ok">${MRI('check')}${ex.length} ${ex.length === 1 ? 'profe disponible' : 'profes disponibles'} a tu hora</span><p class="vf-pickp">Elige el profe:</p><div class="vf-tl">${vis.map((x, i) => tcard(x, i)).join('')}</div>`
            + (near3.length ? `<span class="vf-nr">${MRI('clock')}Cerca de tu hora</span><div class="vf-tl">${near3.map((x, i) => tcard(x, vis.length + i, 1)).join('')}</div>` : '')
            + vfMore(more, vis.length + near3.length);
        } else {
          const tod = (x) => mins(x.time), want = mins(FH);
          let close = byT(day.slice().sort((x, y) => dif(x) - dif(y) || rank(y) - rank(x))).slice(0, 5);
          if (close.length < 5) { const seen = {}; close.forEach(x => seen[x.t.id + x.date] = 1); all.filter(x => x.date !== FD).sort((x, y) => Math.abs(tod(x) - want) - Math.abs(tod(y) - want) || x.date.localeCompare(y.date)).forEach(x => { const k = x.t.id + x.date; if (close.length < 5 && !seen[k]) { seen[k] = 1; close.push(x); } }); }
          close.sort((x, y) => (x.date === FD ? 0 : 1) - (y.date === FD ? 0 : 1) || (x.date + x.time).localeCompare(y.date + y.time));
          const cMore = close.slice(3); close = close.slice(0, 3); L = close.concat(cMore); // v674: máximo 3 a la vista
          right = head + `<div class="vf-warn">${MRI('alert')}<span>A las <b>${fmtT(FH)}</b> no hay profes disponibles ese día.</span></div>`;
          right += close.length ? `<span class="vf-nr">${MRI('clock')}Los horarios más cercanos</span><p class="vf-pickp">Elige el profe:</p><div class="vf-tl">${close.map((x, i) => tcard(x, i, 1)).join('')}</div>` + vfMore(cMore, close.length, 1) : `<p class="vf-hint">Por ahora no hay espacios en los próximos días. Toca «Avísame» y te contamos apenas se abra uno.</p>`;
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
    /* 🗺️ v844 · plan de clases: si el hijo no tiene plan, el papá lo arma con 3 preguntas */
    const PLO = (mode) => ({ code: FK.code, mode, par: 1, ag: FK.ag || 'kids', name: FK.name, mod: FK.module, seen: r.seen || [], plan: r.cplan, score: () => null,
      save: (pl) => MRAC.call('planSave', { code: FK.code, plan: pl, by: 'p', fcode: FK.fcode }), onReady: (pl) => { r.cplan = pl; m.style.visibility = ''; step(); }, onCancel: () => { if (mode === 'view') { m.style.visibility = ''; step(); } else m.remove(); } });
    PLAN_OPEN = (mode) => { if (!window.MRPLAN) return; m.style.visibility = 'hidden'; MRPLAN.open(PLO(mode)); };
    if (window.MRPLAN && !FX) PLAN_OPEN('first'); else step(); /* v915: el tema ya viene elegido */
  }
  let PLAN_OPEN = null;

  function rules() {
    const mm = M.modal(`<h3>Antes de reservar la clase de ${esc(FK.name)}</h3><ul class="lv-rules">
        <li><span>📅</span><div><b>¿Cuándo se puede reservar?</b> Desde <b>mañana</b> y durante los <b>próximos 6 días de clase</b> (sin domingos ni festivos). Para hoy no se puede reservar.</div></li>
        <li><span>✅</span><div><b>¿Se puede cancelar?</b> Sí, gratis hasta <b>12 horas antes</b> de la clase. La clase vuelve al saldo de ${esc(FK.name)}.</div></li>
        <li><span>⚠️</span><div><b>Si se cancela con menos de 12 horas o ${esc(FK.name)} no se conecta,</b> la clase se descuenta de su plan.</div></li>
        <li><span>⏱️</span><div>Cada clase dura <b>50 minutos</b>.</div></li></ul><button class="btn k block lg" id="vb-go">Entendido, reservar →</button>`, { x: true });
    $('#vb-go', mm).onclick = () => { mm.remove(); vipBooking(); };
  }
  function pick(kids, after) { if (kids.length < 2) return after(kids[0]);
    const m = M.modal(`<div class="fb-pick"><h3>¿Para quién es la clase?</h3><p class="muted">Elige a quién le vas a reservar.</p>${kids.map((k, i) => `<button type="button" class="fb-k" data-k="${i}"><i>${esc((k.first || '?').charAt(0))}</i><span><b>${esc(k.first)} ${esc(k.lastName || '')}</b><small>${k.ag === 'kids' || k.ag === 'teens' ? `<span class="fb-tg">${k.ag === 'kids' ? 'KIDS' : 'TEENS'}${k.age != null ? ' · ' + k.age + ' AÑOS' : ''}</span>` : ''}${esc(k.planName || '')}${k.credits ? ' · ' + (k.credits.total - k.credits.used) + ' por reservar' : ''}</small></span><em>›</em></button>`).join('')}</div>`, { x: true });
    $$('[data-k]', m).forEach(b => b.onclick = () => { m.remove(); after(kids[+b.dataset.k]); }); }
  /* =====================================================================
     v915 · «Clases de (hijo) por tema»: lo que ya practicó y su siguiente tema, con el botón azul de «Mis clases»
     ===================================================================== */
  const SV = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const CAL = '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>';
  const TIC = { new: SV('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'), res: SV(CAL + '<path d="m9 15 2 2 4-4"/>'), vis: SV('<path d="M20 6 9 17l-5-5"/>'), ref: SV(CAL + '<path d="M12 13v6M9 16h6"/>'), cal: SV(CAL) };
  const TLB = { new: 'Reservar', res: 'Reservada', vis: 'Vista', ref: 'Reforzar' };
  const NPARTS = (m, t) => (+m === 4 && t >= 15) ? 1 : 2; /* el Módulo 4 tiene los temas 15 a 21 de una sola lección */
  const msOf = (c) => new Date(String(c.date).slice(0, 10) + 'T' + String(c.time).slice(0, 5) + ':00-05:00').getTime();
  const CAP2 = (x) => x ? x[0].toUpperCase() + x.slice(1) : x;
  const fD2 = (d) => CAP2(new Date(String(d).slice(0, 10) + 'T12:00:00').toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'short' }).replace(/\./g, '').replace(',', ''));
  function tState(D, m, n) {
    const same = (c) => { const q = window.MRTH && MRTH.parse(c.topic); return !!q && q.m === m && q.t === n; }; const pr = (D.me && D.me.premium) || {};
    const up = (pr.upcoming || []).filter((c) => c.type === 'vip' && same(c)).sort((a, b) => msOf(a) - msOf(b)); if (up.length) return { k: 'res', c: up[0] };
    const H = (pr.history || []).filter((c) => c.type === 'vip' && c.status === 'done' && c.attended !== false && same(c)); let c = H[0] || null, b = c ? (D.boards || []).find((x) => x.classId === c.id) : null;
    if (!c) { const x = (D.boards || []).map((y) => ({ y, o: window.MRTH && MRTH.res ? MRTH.res(y.text) : null })).filter((z) => z.o && z.o.mt && z.o.mt.m === m && z.o.mt.t === n).pop(); if (x && !(pr.history || []).some((h0) => h0.id === x.y.classId && h0.topic)) { b = x.y; c = { date: b.date, teacher: b.teacher, id: b.classId }; } }
    if (!c) return { k: 'new' }; const o = b && window.MRTH && MRTH.res ? MRTH.res(b.text, { m, t: n }) : null, p = o ? MRTH.pct(o) : null;
    return { k: p != null && p < 80 ? 'ref' : 'vis', c, o, p };
  }
  async function topics(r, k, quiet) { /* v918: el papá ve «Temas del Módulo» como su hijo (página completa), solo con «Reservar» */
    const wait = quiet ? null : M.modal(`<div class="center"><h3>Temas de ${esc(k.first || '')}</h3><p class="muted">Cargando…</p></div>`, { x: true });
    const tp = await MRAC.call('famTopics', { fcode: r.fcode || (r.family && r.family.fcode) || '', code: k.code }).catch(() => null); /* una sola llamada: no cuenta como si el hijo hubiera entrado */
    if (wait) { if (!document.body.contains(wait)) return; wait.remove(); }
    const m = (tp && tp.ok && tp.module) || +k.module || 1, PT = (tp && tp.ok && tp.parts) || {}, D = { me: tp && tp.ok ? { premium: tp.premium } : null, boards: (tp && tp.ok && tp.boards) || [] }, TT = TOPICS[m] || TOPICS[1];
    const info = TT.map((t, i) => { const n = i + 1, N = NPARTS(m, n), ks = Array.from({ length: N }, (_, j) => PT['t' + n + 'p' + (j + 1)]).filter(Boolean), dn = ks.filter((x) => x.d).length, st = ks.filter((x) => x.s); return { n, name: t[0], N, dn, any: ks.length > 0, stars: st.length ? Math.round(st.reduce((a, x) => a + x.s, 0) / st.length) : 0, st: tState(D, m, n) }; });
    const nxt = info.find((x) => x.dn < x.N) || info[info.length - 1];
    const nw = info.find((x) => !x.any && x.n > Math.max(0, ...info.filter((y) => y.any).map((y) => y.n))) || nxt; /* su siguiente tema (aún sin empezar) */
    const lim = Math.max(nxt.n, nw.n), ag = k.ag === 'teens' ? 'teens' : k.ag === 'adult' ? 'adult' : 'kids';
    const G = ['#7fa6d6,#2f5d99', '#F3A8AB,#E3242B', '#C4D0E3,#4f9152', '#F1A0A2,#E3242B', '#CDDBEF,#1D4A9A', '#f2c4cf,#bb5571'];
    const cov = (n) => { try { const v = window.MRAGEIMG && MRAGEIMG[ag] && MRAGEIMG[ag].topics && MRAGEIMG[ag].topics[m + '-' + n]; return v ? `url('https://images.unsplash.com/photo-${v}?w=240&h=240&fit=crop&crop=faces,entropy&q=80&auto=format'),` : ''; } catch (e) { return ''; } };
    const can = (n, t) => { try { const x = window.MRTH && MRTH.get && MRTH.get(m, n, ag); return x && x.s ? 'Vas a poder: ' + x.s.charAt(0).toLowerCase() + x.s.slice(1) : (t[1] || ''); } catch (e) { return t[1] || ''; } };
    const SVL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
    const SVB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>';
    const LV = ['', 'Elemental (A1)', 'Básico (A2)', 'Intermedio (B1)', 'Avanzado (B2)'];
    const tot = info.reduce((a, x) => a + x.N, 0), dnT = info.reduce((a, x) => a + x.dn, 0);
    const card = (x) => { const un = x.any || x.st.k !== 'new' || x.n <= lim, all = x.dn === x.N;
      const segs = Array.from({ length: x.N }, (_, j) => `<i class="${j < x.dn ? 'f' : ''}"></i>`).join('');
      const stH = x.stars ? `<span class="t2r-stars">${[1, 2, 3].map(i => `<i class="${i <= x.stars ? 'on' : ''}">★</i>`).join('')}</span>` : '';
      return `<div class="t2c t2r${un ? '' : ' lk'}"><span class="t2r-ph" style="background-image:${cov(x.n)}linear-gradient(135deg,${G[(x.n - 1) % G.length]})"><b>${x.n}</b></span><span class="t2r-tx"><h3>${esc(x.name)}</h3><p>${esc(can(x.n, TT[x.n - 1]))}</p><span class="t2-ls"><span class="t2r-st">${!un ? `${SVL}<b>Bloqueado</b>` : `<b>${x.dn} de ${x.N}</b>&nbsp;${x.N === 1 ? 'lección' : 'lecciones'}`}</span><span class="t2-bar">${segs}</span>${stH}</span></span>${un ? `<button type="button" class="t2-gb t2r-go ct-b${x.st.k !== 'new' ? ' ct-on' : ''}" data-ft="${x.n}" data-l="${TLB[x.st.k]}" title="${TLB[x.st.k]}" aria-label="${TLB[x.st.k]}">${TIC[x.st.k]}</button>` : ''}</div>`; };
    const old = document.querySelector('.fr-pg'); if (old) old.remove();
    const w = document.createElement('div'); w.className = 'fr-pg';
    w.innerHTML = `<div class="wrap t2 fr-pw"><button type="button" class="fr-bk">${SVB}Portal familiar</button><span class="fr-k">${esc(String(k.first || '').toUpperCase())} · MÓDULO ${m} · ${esc(LV[m] || '').toUpperCase()}</span><p class="fr-sum">Lleva ${dnT} de ${tot} lecciones · ${tot ? Math.round(dnT / tot * 100) : 0}%</p><div class="t2-sec fr-sec"><h2>Temas del Módulo ${m}</h2></div><p class="fr-hint">Toca «Reservar» en el tema que quieres que practique con su profe.</p><div class="t2-grid">${info.map(card).join('')}</div></div>`;
    const top = () => { const hd = document.querySelector('.topbar, header'); return hd ? Math.max(0, Math.round(hd.getBoundingClientRect().bottom)) : 0; };
    w.style.top = top() + 'px'; document.body.appendChild(w); document.documentElement.classList.add('fr-on'); w.scrollTop = 0;
    const close = () => { w.remove(); document.documentElement.classList.remove('fr-on'); };
    w.querySelector('.fr-bk').onclick = close;
    const again = () => { close(); topics(r, k, 1); };
    const book = (n) => { const dn = doneFor(); FK = { code: k.code, ag: k.ag, name: k.first || 'tu hijo(a)', fcode: r.fcode || (r.family && r.family.fcode) || '', module: m, fx: { m, t: n }, done: (res, T, S) => { dn(res, T, S); again(); } }; rules(); };
    $$('[data-ft]', w).forEach((bt) => bt.onclick = () => { const x = info.find((y) => y.n === +bt.dataset.ft); const s0 = x.st, c = s0.c;
      if (s0.k === 'new') return book(x.n);
      let body = '';
      if (s0.k === 'res') { const st = msOf(c), canX = Date.now() < st && c.canCancel !== false && !c.free;
        body = `<div class="ct-sc"><div class="ct-sh">${TIC.cal} Clase reservada</div><p class="ct-in"><b>${fD2(c.date)} · ${fmtT(c.time)}</b>con ${esc(c.th || c.teacher || 'su profe')}</p>${canX ? `<button type="button" class="btn w ct-bx" data-fx="cancel">Cancelar</button><p class="ct-sub">Se cancela gratis hasta 12 horas antes.</p>` : ''}</div>`; }
      else { const o = s0.o, good = s0.k === 'vis';
        body = `<div class="ct-sc"><div class="ct-sh">${TIC.vis} Clase vista</div><p class="ct-in"><b>${fD2(c.date)}</b>con ${esc(c.th || c.teacher || 'su profe')}</p>${o && (o.N || o.sk.length || o.rf.length) ? `<p class="ct-rl">Resumen de su clase</p>${MRTH.resHTML(Object.assign({}, o, { mt: null, ttl: '' }), { ex: false })}<p class="ct-msg">${good ? '¡Muy bien! Domina este tema.' : 'Le recomendamos reforzar este tema.'}</p>` : `<p class="ct-sub">¿No quedó a gusto? Refuércelo con otra clase.</p>`}<button type="button" class="btn ${good && o && o.N ? 'w' : 'k'} ct-bx" data-fx="book">${TIC.cal} Reservarle otra clase de este tema</button></div>`; }
      const d = M.modal(`<div class="ct-m"><p class="ct-tt">${esc(x.name)}</p><p class="ct-vp">Clase con profe · 50 minutos</p>${body}</div>`, { x: true }); d.classList.add('ct-mo');
      const bk = d.querySelector('[data-fx="book"]'); if (bk) bk.onclick = () => { d.remove(); book(x.n); };
      const cx = d.querySelector('[data-fx="cancel"]'); if (cx) cx.onclick = () => { const late = msOf(c) - Date.now() < 12 * 3600e3;
        const q = M.modal(`<div class="ct-m"><h3>¿Cancelar la clase de ${esc(k.first || '')}?</h3>${late ? '<p class="ct-sub">⚠️ Faltan <b>menos de 12 horas</b>. Si cancelas ahora, esta clase <b>se descuenta de su plan y no será repuesta</b>.</p>' : '<p class="ct-sub">Estás a tiempo: se cancela <b>sin penalización</b> y la clase vuelve a su saldo.</p>'}<p class="ct-sub">Su profe recibe el aviso.</p><div class="ct-two"><button type="button" class="btn k" id="fx-y">Sí, cancelar</button><button type="button" class="btn w" id="fx-n">No</button></div></div>`, { x: true }); q.classList.add('ct-mo');
        q.querySelector('#fx-n').onclick = () => q.remove();
        q.querySelector('#fx-y').onclick = async (e) => { e.currentTarget.disabled = true; const rr = await MRAC.call('vipCancel', { code: k.code, classId: c.id }).catch(() => ({ ok: false })); q.remove();
          if (rr && rr.ok) { d.remove(); again(); M.toast(rr.late ? 'Clase cancelada. Se descontó de su plan (menos de 12 horas).' : 'Clase cancelada sin penalidad. La clase volvió a su saldo ✅'); try { window.__famReload && window.__famReload(); } catch (er) { } }
          else M.toast(rr && rr.err === 'started' ? 'La clase ya empezó: no se puede cancelar.' : 'No se pudo cancelar.'); }; }; });
  }
  function doneFor() { return (res, T, S) => {
        const mm = M.modal(`<div class="center"><div class="fb-okic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg></div><h3>¡Clase reservada para ${esc(FK.name)}!</h3><p style="font-size:16px"><b>${esc(T.name)}</b> · ${esc(fmtD(S.date, { weekday: 'long', day: 'numeric', month: 'long' }))} · ${fmtT(S.time)} <small>(${HLB()})</small></p><p class="muted">Le avisamos a ${esc(FK.name)} en su portal y te enviamos la confirmación a tu correo. El profe ya la ve en su agenda.</p><button class="btn k block lg" id="fb-ok">Listo</button></div>`, { x: true });
        const fin = () => { mm.remove(); try { window.__famReload && window.__famReload(); } catch (e) { } }; $('#fb-ok', mm).onclick = fin; mm.querySelector('.mx').onclick = fin; }; }
  window.MRFAMBOOK = { topics(r, i) { const kids = (r.kids || []).filter(k => /^premium/.test(k.plan) && !k.expired); const first = r.kids[i]; const L = first && kids.indexOf(first) >= 0 ? [first].concat(kids.filter(k => k !== first)) : kids; if (!L.length) return; pick(L, (k) => topics(r, k)); },
    open(r, i) { const kids = (r.kids || []).filter(k => /^premium/.test(k.plan) && !k.expired); const first = r.kids[i]; const L = first ? [first].concat(kids.filter(k => k !== first)) : kids;
      pick(L, (k) => { FK = { code: k.code, ag: k.ag, name: k.first || 'tu hijo(a)', fcode: r.fcode || (r.family && r.family.fcode) || '', module: +k.module || 1, done: (res, T, S) => {
        const mm = M.modal(`<div class="center"><div class="fb-okic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg></div><h3>¡Clase reservada para ${esc(FK.name)}!</h3><p style="font-size:16px"><b>${esc(T.name)}</b> · ${esc(fmtD(S.date, { weekday: 'long', day: 'numeric', month: 'long' }))} · ${fmtT(S.time)} <small>(${HLB()})</small></p><p class="muted">Le avisamos a ${esc(FK.name)} en su portal y te enviamos la confirmación a tu correo. El profe ya la ve en su agenda.</p><button class="btn k block lg" id="fb-ok">Listo</button></div>`, { x: true });
        const fin = () => { mm.remove(); try { window.__famReload && window.__famReload(); } catch (e) { } }; $('#fb-ok', mm).onclick = fin; mm.querySelector('.mx').onclick = fin; } }; rules(); }); } };
})();
