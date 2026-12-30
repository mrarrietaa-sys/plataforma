/* 🗺️ v844 · Plan de clases: la plataforma le arma al estudiante (o a su papá) un plan de 20 temas en orden.
   3 preguntas → «magia» → plan (Visto en verde · Pendiente en rojo). Sin fecha límite. Al terminar, plan nuevo.
   Lo usan: portal.js (reserva del estudiante), famreserva.js / family.js (papás). */
(function () {
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const T = () => window.CLASE_TOPICS || {};
  const N = (m) => (T()[m] || []).length;
  const SEQ = () => { const a = []; [1, 2, 3, 4].forEach((m) => { for (let t = 1; t <= N(m); t++) a.push([m, t]); }); return a; };
  const info = (m, t, ag) => { const h = (window.MRTH && MRTH.get && MRTH.get(m, t, ag)) || {}; const g = (T()[m] || [])[t - 1] || []; return { s: h.s || g[1] || ('Tema ' + t), ex: h.ex || '', g: g[0] || '' }; };
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  /* ---------- íconos (línea, mismo estilo) ---------- */
  const P = {
    brief: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    cap: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
    head: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    type: '<path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    chat: '<path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/>',
    slid: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    pres: '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>',
    layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
    cut: '<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12"/><path d="M20 4 8.12 15.88"/><circle cx="6" cy="18" r="3"/><path d="M14.8 14.8 20 20"/>',
    spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 3v4M17 5h4M5 17v4M3 19h4"/>',
    game: '<rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01"/>',
    paw: '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="4" cy="8" r="2"/><path d="M8 14a4 4 0 0 1 8 0c0 2-1 4-4 6-3-2-4-4-4-6z"/>',
    ball: '<circle cx="12" cy="12" r="10"/><path d="M12 2a15 15 0 0 0 0 20M2 12h20"/>',
    pal: '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2a10 10 0 0 0 0 20c1 0 2-.8 2-2 0-.6-.3-1-.6-1.4-.3-.4-.6-.8-.6-1.4 0-1.1.9-2 2-2H17a5 5 0 0 0 5-5c0-4.4-4.5-8.2-10-8.2z"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    phone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
    tv: '<rect x="2" y="7" width="20" height="15" rx="2"/><path d="m17 2-5 5-5-5"/>',
    star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
    smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
    meh: '<circle cx="12" cy="12" r="10"/><path d="M8 15h8M9 9h.01M15 9h.01"/>',
    redo: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'
  };
  const ic = (k) => `<span class="pl-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k] || ''}</svg></span>`;
  const svg = (k, w) => `<svg viewBox="0 0 24 24" width="${w || 15}" height="${w || 15}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[k] || ''}</svg>`;

  /* ---------- preguntas por edad (y por papá) ---------- */
  const QS = {
    adult: [
      { k: 'a', h: '¿Para qué quieres el inglés?', p: 'Así tu profe usa ejemplos de tu vida real.', lb: 'Para', o: [['brief', 'Trabajo'], ['plane', 'Viajes'], ['cap', 'Estudios'], ['users', 'Conversar mejor', '', 'Conversar']] },
      { k: 'b', h: '¿Qué te cuesta más?', p: 'Tu profe le dará más tiempo a eso en cada clase.', lb: 'Te cuesta', o: [['mic', 'Hablar'], ['head', 'Entender cuando me hablan', '', 'Entender'], ['book', 'La gramática', '', 'Gramática'], ['type', 'El vocabulario', '', 'Vocabulario']] },
      { k: 'c', h: '¿Cómo te gustan las clases?', p: 'Tu profe organiza la clase a tu gusto.', lb: 'Clases', o: [['chat', 'Más conversación', 'Hablar casi toda la clase', 'Conversar'], ['slid', 'Mitad y mitad', 'Explicación corta y mucha práctica'], ['pres', 'Más explicación', 'Que me explique paso a paso', 'Explicación']] }],
    teens: [
      { k: 'a', h: '¿Qué te interesa?', p: 'Tu profe usará ejemplos de lo que te gusta.', lb: 'Le gusta', o: [['music', 'Música y series', '', 'Música'], ['game', 'Videojuegos'], ['ball', 'Deportes'], ['phone', 'Redes y tecnología', '', 'Tecnología']] },
      { k: 'b', h: '¿Para qué quieres el inglés?', p: 'Así tu plan tiene sentido para ti.', lb: 'Para', o: [['cap', 'El colegio'], ['tv', 'Series y juegos sin subtítulos', '', 'Series'], ['plane', 'Viajar'], ['star', 'Mi futuro']] },
      { k: 'c', h: '¿Cómo te gustan las clases?', p: 'Tu profe organiza la clase a tu estilo.', lb: 'Clases', o: [['chat', 'Conversar', 'Hablar casi toda la clase'], ['game', 'Retos y juegos', 'Aprender compitiendo', 'Retos'], ['cap', 'Explicación', 'Paso a paso']] }],
    kids: [
      { k: 'a', h: '¿Qué es lo que más te gusta?', p: 'Tu profe usará ejemplos de eso en tus clases.', lb: 'Le gusta', o: [['game', 'Los videojuegos', '', 'Videojuegos'], ['paw', 'Los animales', '', 'Animales'], ['ball', 'Los deportes', '', 'Deportes'], ['pal', 'Dibujar y crear', '', 'Dibujar']] },
      { k: 'b', h: '¿Qué quieres hacer mejor en inglés?', p: 'Tu profe te ayudará más con eso.', lb: 'Mejorar', o: [['mic', 'Hablar'], ['head', 'Entender'], ['pen', 'Escribir'], ['type', 'Aprender palabras', '', 'Palabras']] },
      { k: 'c', h: '¿Cómo te gustan las clases?', p: 'Tu profe la hará como te gusta.', lb: 'Clases', o: [['game', 'Con juegos', 'Aprender jugando', 'Con juegos'], ['music', 'Con canciones y videos', 'Cantar y ver', 'Canciones'], ['chat', 'Hablando con mi profe', 'Conversar mucho', 'Conversar']] }]
  };
  /* papá: mismas opciones, en «usted» y sobre su hijo(a) */
  const parQ = (ag, name) => {
    const n = esc(name);
    if (ag === 'kids') return [
      Object.assign({}, QS.kids[0], { h: `¿Qué es lo que más le gusta a ${n}?`, p: 'Su profe usará ejemplos de eso.' }),
      Object.assign({}, QS.kids[1], { h: `¿Qué quiere que ${n} mejore?`, p: 'Su profe le dará más tiempo a eso.' }),
      Object.assign({}, QS.kids[2], { h: `¿Cómo aprende mejor ${n}?`, p: 'Su profe organizará la clase así.', o: [['game', 'Con juegos', 'Aprende jugando', 'Con juegos'], ['music', 'Con canciones y videos', 'Cantando y viendo', 'Canciones'], ['chat', 'Hablando con su profe', 'Conversando', 'Conversar']] })];
    if (ag === 'teens') return [
      Object.assign({}, QS.teens[0], { h: `¿Qué le interesa a ${n}?`, p: 'Su profe usará ejemplos de eso.' }),
      Object.assign({}, QS.teens[1], { h: `¿Para qué quiere que ${n} aprenda inglés?`, p: 'Así su plan tiene sentido.', o: [['cap', 'El colegio'], ['star', 'Su futuro'], ['plane', 'Viajar'], ['tv', 'Series y juegos', '', 'Series']] }),
      Object.assign({}, QS.teens[2], { h: `¿Cómo aprende mejor ${n}?`, p: 'Su profe organizará la clase así.', o: [['chat', 'Conversando', 'Hablar casi toda la clase', 'Conversar'], ['game', 'Con retos y juegos', 'Aprende compitiendo', 'Retos'], ['cap', 'Con explicación', 'Paso a paso', 'Explicación']] })];
    return [
      Object.assign({}, QS.adult[0], { h: `¿Para qué quiere que ${n} aprenda inglés?`, p: 'Su profe usará ejemplos de eso.' }),
      Object.assign({}, QS.adult[1], { h: `¿Qué le cuesta más a ${n}?`, p: 'Su profe le dará más tiempo a eso.' }),
      Object.assign({}, QS.adult[2], { h: `¿Cómo aprende mejor ${n}?`, p: 'Su profe organizará la clase así.' })];
  };
  /* plan nuevo (al terminar 20 temas) */
  const NQ = [
    { k: 'f', h: '¿Cómo te fue con tu plan?', p: 'Así ajustamos tu nuevo plan.', o: [['zap', 'Fue fácil', 'Quiero más reto', 'Fácil'], ['smile', 'Bien', 'Así está perfecto'], ['meh', 'Me costó', 'Quiero más repaso', 'Repaso']] },
    { k: 'g', h: '¿Qué te gustó más de tus clases?', p: 'Tu profe hará más de eso.', lb: 'Te gusta', o: [['chat', 'Conversar'], ['pres', 'Las explicaciones', '', 'Explicación'], ['game', 'Los juegos y ejercicios', '', 'Juegos'], ['brief', 'Los ejemplos de mi vida', '', 'Ejemplos']] },
    { k: 'm', h: '¿Qué quieres mejorar ahora?', p: 'Tu profe le dará más tiempo a eso.', lb: 'Mejorar', o: [['mic', 'Hablar'], ['head', 'Entender cuando me hablan', '', 'Entender'], ['book', 'La gramática', '', 'Gramática'], ['type', 'El vocabulario', '', 'Vocabulario']] }];
  const short = (q, v) => { const o = (q.o || []).find((x) => x[1] === v); return o ? (o[3] || o[1]) : v; };
  const icOf = (q, v) => { const o = (q.o || []).find((x) => x[1] === v); return o ? o[0] : 'star'; };

  /* ---------- armar los temas ---------- */
  function build(mod, opt) {
    opt = opt || {}; const seq = SEQ(); const max = opt.max || 20;
    let i = seq.findIndex((x) => x[0] === (+mod || 1) && x[1] === 1); if (i < 0) i = 0;
    if (opt.after) { const k = seq.findIndex((x) => x[0] === opt.after[0] && x[1] === opt.after[1]); i = k >= 0 ? k + 1 : i; }
    const rep = (opt.rep || []).slice(0, 2); const out = [];
    for (; i < seq.length && out.length < max - rep.length; i++) out.push([seq[i][0], seq[i][1], 0]);
    rep.forEach((r) => out.push([r[0], r[1], 1]));
    return out;
  }
  /* estado: Visto (clase dictada) · Reservado · Pendiente */
  function status(plan, seen) {
    if (!plan || !Array.isArray(plan.items)) return null;
    const since = String(plan.since || ''); const S = (seen || []).slice(); const used = {};
    const rows = plan.items.map((x) => {
      const m = +x[0], t = +x[1];
      let k = S.findIndex((z, j) => !used[j] && z.st === 'd' && +z.m === m && +z.t === t && String(z.d || '') >= since);
      if (k >= 0) { used[k] = 1; return { m, t, rep: !!x[2], st: 'v', d: S[k].d }; }
      k = S.findIndex((z, j) => !used[j] && z.st === 's' && +z.m === m && +z.t === t);
      if (k >= 0) { used[k] = 1; return { m, t, rep: !!x[2], st: 's', d: S[k].d }; }
      return { m, t, rep: !!x[2], st: 'p' };
    });
    const vis = rows.filter((r) => r.st === 'v').length;
    let next = rows.findIndex((r) => r.st === 'p'); if (next < 0) next = rows.findIndex((r) => r.st !== 'v');
    return { rows, vis, total: rows.length, next, done: vis === rows.length };
  }
  const topicStr = (m, t) => { const g = (T()[m] || [])[t - 1] || ['', '']; return `Módulo ${m} · Tema ${t}: ${g[0]} (${g[1]})`; };

  /* ---------- estilos ---------- */
  function css() {
    if (document.getElementById('pl-css')) return; const s = document.createElement('style'); s.id = 'pl-css'; s.textContent = `
.pl-ov{position:fixed;inset:0;background:rgba(11,20,40,.55);z-index:99990;display:grid;place-items:center;padding:28px 16px;box-sizing:border-box}
.pl-c{position:relative;background:#fff;border-radius:22px;width:100%;max-width:540px;max-height:calc((100vh - 64px) / var(--z, 1));max-height:calc((100dvh - 64px) / var(--z, 1));overflow:auto;-webkit-overflow-scrolling:touch;padding:22px 20px;box-sizing:border-box;font-family:Inter,system-ui,sans-serif;color:#0B2A5B;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.25)}
.pl-x{position:absolute;top:12px;right:12px;width:34px;height:34px;border-radius:50%;border:1px solid #CBD5E1;background:#fff;color:#0B2A5B;font:700 15px Inter,sans-serif;cursor:pointer;display:grid;place-items:center}
.pl-st{font:700 12px Inter,sans-serif;color:#64748b;letter-spacing:.06em;padding:0 34px;text-wrap:balance}
.pl-bar{display:flex;gap:6px;justify-content:center;margin:8px 0 14px}.pl-bar i{width:38px;height:6px;border-radius:9px;background:#E2E8F0}.pl-bar i.on{background:#0B2A5B}
.pl-h{display:block;width:100%;font:800 21px Poppins,sans-serif;margin:0 auto 6px;text-align:center;line-height:1.25}
.pl-p,.pl-nt{display:block;width:100%;font-size:14px;color:#475569;margin:0 auto 16px;line-height:1.45;text-align:center}
.pl-nt{font-size:13px;margin:12px auto 0}
.pl-o{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pl-o button{border:1px solid #CBD5E1;background:#fff;border-radius:14px;padding:14px 8px;font:700 14px Poppins,sans-serif;color:#0B2A5B;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;cursor:pointer;text-align:center}
.pl-o button span.tx{display:flex;flex-direction:column;align-items:center;gap:2px}
.pl-o button small{font:500 12px Inter,sans-serif;color:#64748b}
.pl-o button.on{border-color:#16A34A;background:#E7F6EC;color:#166534}
.pl-o.one{grid-template-columns:1fr}
.pl-ic{width:40px;height:40px;border-radius:12px;background:#EEF2F8;display:grid;place-items:center;color:#0B2A5B;flex:none}.on .pl-ic{background:#fff;color:#166534}
.pl-ic svg{width:21px;height:21px}
.pl-go{margin-top:18px;width:100%;background:#0B2A5B;color:#fff;border:0;border-radius:14px;padding:13px;font:800 15px Poppins,sans-serif;cursor:pointer}
.pl-stp{font:700 12px Inter,sans-serif;color:#94A3B8;margin-top:4px}
.pl-nav{display:grid;grid-template-columns:1fr;gap:10px;margin-top:18px}.pl-nav.two{grid-template-columns:1fr 2fr}.pl-nav .pl-go{margin-top:0}
.pl-bk{background:#fff;border:1px solid #0B2A5B;color:#0B2A5B;border-radius:14px;padding:13px 8px;font:800 15px Poppins,sans-serif;cursor:pointer}
.pl-go:disabled{opacity:.45;cursor:default}
.pl-sum{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 12px;background:#F1F5F9;border-radius:14px;padding:8px}
.pl-sum div{background:#fff;border:1px solid #CBD5E1;border-radius:12px;padding:10px 4px;display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0}
.pl-sum small{font:600 11px Inter,sans-serif;color:#64748b;white-space:nowrap}.pl-sum b{font:700 12.5px Poppins,sans-serif;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;padding:0 4px;box-sizing:border-box}
.pl-goal{background:#E7F6EC;color:#166534;border-radius:12px;padding:9px 12px;font:700 13.5px Inter,sans-serif;margin-bottom:12px;box-shadow:inset 0 0 0 1px #86D19E;line-height:1.4}
.pl-x+.pl-goal,.pl-x+.pl-done{margin-top:34px}
.pl-goal.bl{background:#F3F7FD;color:#0B2A5B;box-shadow:inset 0 0 0 1px #0B2A5B}
.pl-l{background:#F1F5F9;border-radius:14px;padding:8px;max-height:330px;overflow:auto;text-align:left}
.pl-r{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#fff;border:1px solid #CBD5E1;border-radius:12px}.pl-r+.pl-r,.pl-dv+.pl-r{margin-top:8px}
.pl-n{flex:none;width:26px;height:26px;border-radius:8px;background:#F1F5F9;display:grid;place-items:center;font:800 12px Poppins,sans-serif;color:#64748b}
.pl-r.ok .pl-n{background:#F1F5F9;color:#64748b}
.pl-t{flex:1;min-width:0}.pl-t b{display:block;font:700 13.5px Poppins,sans-serif;line-height:1.3}.pl-t small{display:block;font-size:11.5px;color:#64748b}.pl-t i{display:block;font-size:12.5px;color:#0B2A5B;margin-top:2px}
.pl-ch{flex:none;font:700 11.5px Inter,sans-serif;font-style:normal;border-radius:999px;padding:4px 10px;white-space:nowrap}
.pl-ch.v{background:#E7F6EC;color:#166534;box-shadow:inset 0 0 0 1px #86D19E}.pl-ch.p{background:#FEF2F2;color:#B91C1C;box-shadow:inset 0 0 0 1px #FCA5A5}.pl-ch.s{background:#F3F7FD;color:#0B2A5B;box-shadow:inset 0 0 0 1px #0B2A5B}
.pl-r .pl-q{flex:none;border:1px solid #FCA5A5;background:#fff;color:#B91C1C;border-radius:999px;padding:5px 11px;font:700 12px Inter,sans-serif;cursor:pointer}
.pl-r.sel{border-color:#E3242B;background:#FFF5F5;box-shadow:inset 0 0 0 1px #E3242B}
.pl-cfm{position:fixed;inset:0;z-index:99997;background:rgba(11,20,40,.45);display:grid;place-items:center;padding:24px 16px;box-sizing:border-box}
.pl-cfc{background:#fff;border-radius:20px;width:100%;max-width:400px;padding:20px 18px;box-sizing:border-box;text-align:center;font-family:Inter,sans-serif;color:#0B2A5B;box-shadow:0 20px 50px rgba(0,0,0,.3);animation:plpop .35s ease-out}
.pl-cfi{width:48px;height:48px;border-radius:50%;background:#FEF2F2;color:#B91C1C;display:grid;place-items:center;margin:0 auto 10px}.pl-cfi .pl-ic{background:none;color:#B91C1C}
.pl-cft{margin:4px 0 8px;padding:10px 12px;border:1px solid #CBD5E1;border-radius:12px;background:#F8FAFC}.pl-cft b{display:block;font:700 14px Poppins,sans-serif}.pl-cft small{display:block;font-size:12px;color:#64748b}
.pl-2 .b.pl-rmb{background:#0B2A5B;color:#fff}
.pl-icn{flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-style:normal}.pl-icn.v{background:#16A34A;color:#fff}.pl-icn.s{background:#0B2A5B;color:#fff}.pl-icn.p{background:#fff;color:#E3242B;box-shadow:inset 0 0 0 2px #E3242B}.pl-icn.p svg{width:20px;height:20px}
.pl-lg{display:flex;justify-content:center;gap:14px;flex-wrap:wrap;margin:0 0 10px;font:700 12.5px Inter,sans-serif;color:#334155}.pl-lg span{display:inline-flex;align-items:center;gap:6px}.pl-lg .pl-icn{width:22px;height:22px}.pl-lg svg{width:13px!important;height:13px!important}
.pl-goal:not(.bl){background:none;box-shadow:none;padding:2px 0;margin-bottom:6px;color:#0B2A5B;font:700 14px Inter,sans-serif}
.pl-dv{margin:8px 0 0;border-radius:10px;padding:8px 12px;background:#E2E8F0;font:800 12.5px Poppins,sans-serif;color:#0B2A5B;text-align:center}
.pl-2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}.pl-2 button{border-radius:14px;padding:12px;font:800 14.5px Poppins,sans-serif;cursor:pointer}
.pl-2 .a{background:#fff;border:1px solid #0B2A5B;color:#0B2A5B}.pl-2 .b{background:#0B2A5B;border:0;color:#fff}
.pl-done{background:#E7F6EC;color:#166534;border-radius:14px;padding:12px;font:800 15px Poppins,sans-serif;margin:0 0 12px;box-shadow:inset 0 0 0 1px #86D19E;line-height:1.35}
.pl-mg{min-height:330px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
.pl-stage{position:relative;width:300px;height:220px;max-width:100%}
.pl-tile{position:absolute;left:50%;top:50%;width:96px;margin:-34px 0 0 -48px;background:#fff;border:1px solid #CBD5E1;border-radius:14px;padding:8px 4px;display:flex;flex-direction:column;align-items:center;gap:4px;box-shadow:0 6px 16px rgba(11,42,91,.12);opacity:0;animation:pltile 3.2s cubic-bezier(.5,0,.3,1) forwards;box-sizing:border-box}
.pl-tile b{font:700 12px Poppins,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
@keyframes pltile{0%{transform:translate(var(--x),var(--y)) scale(.6);opacity:0}25%{transform:translate(var(--x),var(--y)) scale(1);opacity:1}70%{transform:translate(var(--x),var(--y)) scale(1);opacity:1}100%{transform:translate(0,0) scale(.3);opacity:0}}
.pl-core{position:absolute;left:50%;top:50%;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;background:#0B2A5B;display:grid;place-items:center;opacity:0;animation:plcore .6s 3.1s forwards}
.pl-core .pl-ic{background:none;color:#fff}.pl-core svg{width:34px;height:34px}
@keyframes plcore{0%{transform:scale(.2);opacity:0}70%{transform:scale(1.2);opacity:1}100%{transform:scale(1);opacity:1}}
.pl-spk{position:absolute;left:50%;top:50%;width:7px;height:7px;margin:-3.5px;border-radius:2px;background:#E3242B;opacity:0;animation:plspk 1s 3.3s ease-out forwards}
.pl-spk:nth-child(3n){background:#16A34A}.pl-spk:nth-child(3n+1){background:#F5B301}
@keyframes plspk{0%{opacity:1;transform:rotate(var(--a)) translateY(0) scale(1)}100%{opacity:0;transform:rotate(var(--a)) translateY(-100px) scale(.4)}}
.pl-steps{display:flex;flex-direction:column;gap:8px;align-items:stretch;margin:0 auto}
.pl-steps div{opacity:0;font:600 14.5px Inter,sans-serif;color:#334155;display:grid;grid-template-columns:24px auto;gap:8px;align-items:center;justify-content:center;animation:plin .4s forwards}
.pl-steps .ck{width:22px;height:22px;border-radius:50%;background:#16A34A;color:#fff;display:grid;place-items:center;font-size:12px}
@keyframes plin{to{opacity:1}}
.pl-flash{position:fixed;inset:0;z-index:99995;pointer-events:none;background:radial-gradient(circle at 50% 45%,rgba(255,255,255,.85) 0,rgba(255,255,255,.4) 25vmax,rgba(255,255,255,0) 55vmax);animation:plfl 1s ease-out forwards}
@keyframes plfl{0%{opacity:0;transform:scale(.6)}25%{opacity:1}100%{opacity:0;transform:scale(1.6)}}
.pl-ring{position:fixed;left:50%;top:45%;width:40px;height:40px;margin:-20px;border-radius:50%;border:2px solid rgba(245,179,1,.8);z-index:99996;pointer-events:none;animation:plring 1s ease-out forwards}
@keyframes plring{0%{transform:scale(.3);opacity:.9}100%{transform:scale(11);opacity:0}}
.pl-pop{animation:plpop .6s cubic-bezier(.2,1.4,.4,1)}@keyframes plpop{0%{transform:scale(.88);opacity:0}100%{transform:none;opacity:1}}
/* paso 3 de la reserva */
.p8{margin:4px 0 8px;text-align:center;font-family:Inter,sans-serif;color:#0B2A5B;background:#fff;border:1px solid #0B2A5B;border-radius:16px;padding:14px 12px}
.p8-t{font:800 15px Poppins,sans-serif;margin:0 0 6px}
.p8-pg{display:flex;flex-direction:column;align-items:center;gap:6px;margin:4px 0 12px}.p8-pg span{font:700 12.5px Inter,sans-serif;color:#166534}
.p8-bar{width:70%;height:8px;border-radius:9px;background:#E2E8F0;overflow:hidden}.p8-bar i{display:block;height:100%;background:#16A34A;border-radius:9px}
.p8-c{background:#F3F7FD;border:1px solid #0B2A5B;border-radius:14px;padding:14px 12px;display:flex;flex-direction:column;align-items:center;gap:3px}
.p8-l{display:inline-flex;align-items:center;gap:6px;font:800 11.5px Inter,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#0B2A5B;margin-bottom:4px}
.p8-c b{font:800 16px Poppins,sans-serif;color:#0B2A5B;line-height:1.3}.p8-c small{font:600 12px Inter,sans-serif;color:#64748b}
.p8-el{margin-top:8px;font:800 10.5px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#64748b}.p8-el+.p8-ex{margin-top:3px}
.p8-ex{margin-top:8px;background:#fff;border:1px solid #CBD5E1;border-radius:10px;padding:8px 12px;font:600 14px Inter,sans-serif;font-style:italic;color:#0B2A5B}
.p8-lk{display:inline-block;margin-top:12px;font:700 13.5px Inter,sans-serif;color:#0B2A5B;text-decoration:underline;background:none;border:0;cursor:pointer}
.rv2{text-align:center;font-family:Inter,sans-serif;color:#0B2A5B;max-width:520px;margin:0 auto}
.rv2 h3{font:800 20px Poppins,sans-serif;margin:0 0 4px;text-align:center}.rv2-s{font-size:13.5px;color:#64748b;margin:0 0 14px;text-align:center}
.rv2-w{background:#F1F5F9;border-radius:16px;padding:10px;display:grid;gap:8px}
.rv2-b{background:#fff;border:1px solid #CBD5E1;border-radius:12px;padding:12px;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0}
.rv2-pf{flex-direction:row;justify-content:center;gap:12px}.rv2-av{width:56px;height:56px;border-radius:50%;overflow:hidden;flex:none;background:#0B2A5B;color:#fff;display:grid;place-items:center;font:800 18px Poppins,sans-serif;border:2px solid #E8EEF9}.rv2-av img{width:100%;height:100%;object-fit:cover}
.rv2-pf>div{text-align:left;display:flex;flex-direction:column;gap:2px}.rv2-k{font:800 10.5px Inter,sans-serif;letter-spacing:.08em;color:#64748b;display:inline-flex;align-items:center;gap:5px}
.rv2 b{font:800 15px Poppins,sans-serif;color:#0B2A5B}.rv2-pf b{font-size:16px}.rv2-st{font-size:12px}
.rv2-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.rv2-2 b{font-size:14.5px}.rv2-m{font-size:12px;color:#64748b}
.rv2-tp{background:#F3F7FD;border-color:#0B2A5B}.rv2-el{margin-top:6px;font:800 10.5px Inter,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#64748b}.rv2-el+.rv2-ex{margin-top:3px}
.rv2-ex{margin-top:6px;background:#fff;border:1px solid #CBD5E1;border-radius:10px;padding:6px 12px;font:600 13.5px Inter,sans-serif;font-style:italic}
.rv2-ok{margin:12px auto 0;display:inline-flex;align-items:center;gap:8px;background:#E7F6EC;color:#166534;border-radius:999px;padding:8px 14px;font:700 13px Inter,sans-serif;box-shadow:inset 0 0 0 1px #86D19E}
.rv2 .fc-note{margin-top:10px}
.rv2-bt{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}.rv2-bt>button{width:100%!important;max-width:none!important;margin:0!important}
.rvm .card{max-width:560px!important}
@media(max-width:599px){.pl-c{padding:18px 14px}.pl-h{font-size:19px}.pl-sum{gap:6px;padding:6px}.pl-sum div{padding:8px 2px}.pl-sum .pl-ic{width:32px;height:32px}.pl-sum b{font-size:10.5px;text-overflow:clip;padding:0 1px;letter-spacing:-.01em}.pl-sum small{font-size:10.5px}.pl-2{grid-template-columns:1fr}.pl-2 .b{order:-1}}`;
    document.head.appendChild(s);
  }

  /* ---------- ventana ---------- */
  let OV = null, CANCEL = null;
  function show(html, o) {
    css(); o = o || {};
    if (!OV || !document.body.contains(OV)) { OV = document.createElement('div'); OV.className = 'pl-ov'; document.body.appendChild(OV); }
    OV.innerHTML = `<div class="pl-c${o.pop ? ' pl-pop' : ''}" role="dialog" aria-modal="true">${o.noX ? '' : '<button type="button" class="pl-x" aria-label="Cerrar">✕</button>'}${html}</div>`;
    const x = OV.querySelector('.pl-x'); if (x) x.onclick = () => { close(); const f = o.onClose || CANCEL; f && f(); };
    if (o.pop) { const f = document.createElement('div'); f.className = 'pl-flash'; document.body.appendChild(f); const g = document.createElement('div'); g.className = 'pl-ring'; document.body.appendChild(g); setTimeout(() => { f.remove(); g.remove(); }, 1200); }
    return OV;
  }
  function close() { if (OV) { OV.remove(); OV = null; } }
  const bar = (n) => `<div class="pl-bar">${[1, 2, 3, 4].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div>`;

  /* 3 preguntas → respuestas */
  function ask(qs, head, cb, pre, last, init, note) {
    const ans = Object.assign({}, init || {}); let i = 0;
    const draw = () => {
      const q = qs[i]; const one = q.o.length === 3;
      const ov = show(`${i === 0 && pre ? pre : ''}<div class="pl-st">${head}</div>${qs.length > 1 ? `<div class="pl-stp">Paso ${i + 1} de ${qs.length}</div>` : ''}${qs.length > 1 ? bar(i + 1) : '<div style="height:12px"></div>'}${i === 0 && note ? note : ''}<p class="pl-h">${q.h}</p><p class="pl-p">${q.p}</p><div class="pl-o${one ? ' one' : ''}">${q.o.map((o) => `<button type="button" data-v="${esc(o[1])}" class="${ans[q.k] === o[1] ? 'on' : ''}">${ic(o[0])}<span class="tx">${esc(o[1])}${o[2] ? `<small>${esc(o[2])}</small>` : ''}</span></button>`).join('')}</div><div class="pl-nav${i > 0 ? ' two' : ''}">${i > 0 ? '<button type="button" class="pl-bk">← Atrás</button>' : ''}<button type="button" class="pl-go"${ans[q.k] ? '' : ' disabled'}>${i === qs.length - 1 ? (last || 'Ver mi plan →') : 'Siguiente →'}</button></div>`);
      ov.querySelectorAll('.pl-o button').forEach((b) => b.onclick = () => { ans[q.k] = b.dataset.v; ov.querySelectorAll('.pl-o button').forEach((x) => x.classList.toggle('on', x === b)); ov.querySelector('.pl-go').disabled = false; });
      ov.querySelector('.pl-go').onclick = () => { if (!ans[q.k]) return; i++; if (i < qs.length) draw(); else cb(ans); };
      { const bk = ov.querySelector('.pl-bk'); if (bk) bk.onclick = () => { i--; draw(); }; } // v846: volver al paso anterior (se conserva lo elegido)
    };
    draw();
  }
  /* «magia» (unos 5 segundos) */
  function magic(tiles, title, steps, cb) {
    const kx = innerWidth < 600 ? 0.68 : 1; const pos = [[-130, -80], [130, -80], [-130, 80], [130, 80]].map((a) => [Math.round(a[0] * kx), a[1]]);
    show(`<div class="pl-mg"><div class="pl-stage">${tiles.map((t, i) => `<div class="pl-tile" style="--x:${pos[i][0]}px;--y:${pos[i][1]}px;animation-delay:${0.15 * i}s">${ic(t[0])}<b>${esc(t[1])}</b></div>`).join('')}<div class="pl-core">${ic('spark')}</div>${Array.from({ length: 14 }, (_, i) => `<i class="pl-spk" style="--a:${i * 360 / 14}deg"></i>`).join('')}</div><p class="pl-h">${title}</p><div class="pl-steps">${steps.map((t, i) => `<div style="animation-delay:${0.8 + i * 1.1}s"><b class="ck">✓</b><span>${esc(t)}</span></div>`).join('')}</div></div>`, { noX: true });
    setTimeout(cb, 4900);
  }

  /* vista del plan */
  const SVP = { v: '<path d="M20 6 9 17l-5-5"/>', s: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', p: '<path d="M12 6v6l4 2.4"/>' };
  const SV = (k) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVP[k]}</svg>`; /* v851: íconos Visto · Reservado · Pendiente */
  function view(o) {
    const plan = o.plan, st = status(plan, o.seen) || { rows: [], vis: 0, total: 0 }, ag = o.ag || 'adult', par = !!o.par;
    const qs = par ? parQ(ag, o.name) : (QS[ag] || QS.adult), A = plan.ans || {};
    const LBM = { 'Para': ['Tu meta', 'Su meta'], 'Te cuesta': ['Te cuesta', 'Le cuesta'], 'Clases': ['Prefieres', 'Prefiere'], 'Le gusta': ['Te gusta', 'Le gusta'], 'Te gusta': ['Te gusta', 'Le gusta'], 'Mejorar': ['Mejorarás', 'Mejorará'] };
    const sum = (k, a, b) => `<div>${ic(k)}<small>${(LBM[a] || [a, a])[par ? 1 : 0]}</small><b>${esc(b)}</b></div>`; /* v850: la plataforma le habla al estudiante */
    const q = (k) => qs.find((x) => x.k === k) || NQ.find((x) => x.k === k) || { o: [] };
    const fmod = (st.rows.find((r) => r.st !== 'v') || st.rows[0] || { m: o.mod || 1 }).m;
    const cells = [sum('layers', par ? 'Su módulo' : 'Tu módulo', fmod + ' · ' + ({ 1: 'A1', 2: 'A2', 3: 'B1', 4: 'B2' })[fmod])];
    if (A.m || A.g) { const q0 = qs[0]; if (A[q0.k]) cells.push(sum(icOf(q0, A[q0.k]), q0.lb || '', short(q0, A[q0.k]))); [NQ[2], NQ[1]].forEach((x) => { if (A[x.k]) cells.push(sum(icOf(x, A[x.k]), x.lb || '', short(x, A[x.k]))); }); }
    else qs.forEach((x) => { if (A[x.k]) cells.push(sum(icOf(x, A[x.k]), x.lb || '', short(x, A[x.k]))); });
    let lastMod = 0, rows = '';
    st.rows.forEach((r, i) => {
      const RC = +plan.rc || 0; /* v856: temas recuperados del plan anterior van primero */
      if (RC && i === 0) rows += `<div class="pl-dv">Temas que ${par ? 'quitó' : 'quitaste'} de ${par ? 'su' : 'tu'} Plan ${Math.max(1, (plan.n || 2) - 1)}</div>`;
      else if (RC && i === RC) rows += `<div class="pl-dv">${par ? 'Sus' : 'Tus'} temas nuevos</div>`;
      else if (lastMod && r.m !== lastMod && !r.rep && !(RC && i < RC)) rows += `<div class="pl-dv">Sigues con el Módulo ${r.m}</div>`;
      if (r.rep && !(st.rows[i - 1] || {}).rep) rows += `<div class="pl-dv">Repasos de lo que te costó</div>`;
      lastMod = r.m; const t = info(r.m, r.t, ag);
      rows += `<div class="pl-r${r.st === 'v' ? ' ok' : ''}"><span class="pl-n">${i + 1}</span><span class="pl-t"><b>${esc(t.s)}</b><small>Módulo ${r.m} · Tema: ${esc(t.g)}</small>${t.ex ? `<i>Ej.: “${esc(t.ex)}”</i>` : ''}</span>${o.rm && r.st === 'p' ? `<button type="button" class="pl-q" data-i="${i}">Quitar</button>` : `<span class="pl-icn ${r.st === 'v' ? 'v' : r.st === 's' ? 's' : 'p'}" title="${r.st === 'v' ? 'Visto' : r.st === 's' ? 'Reservado' : 'Pendiente'}">${SV(r.st === 'v' ? 'v' : r.st === 's' ? 's' : 'p')}</span>`}</div>`;
    });
    const nm = esc(o.name || '');
    const ov = show(`<div class="pl-st">${par ? 'PLAN DE CLASES DE ' + nm.toUpperCase() : 'TU PLAN DE CLASES'} · PLAN ${plan.n || 1}</div>${bar(4)}<p class="pl-h">${o.rm ? 'Toca «Quitar» en el tema que ya ' + (par ? 'sabe' : 'sabes') : par ? 'Este es el plan de ' + nm : (o.isNew ? (nm ? nm + ', este es tu ' + ((plan.n || 1) > 1 ? 'nuevo ' : '') + 'plan' : 'Este es tu plan') : 'Tu plan de clases')}</p>
      ${o.msg ? `<div class="pl-goal bl">${o.msg}</div>` : ''}${o.rm ? '' : `<div class="pl-sum" style="grid-template-columns:repeat(${Math.min(4, cells.length)},1fr)">${cells.slice(0, 4).join('')}</div>`}
      ${o.note ? `<div class="pl-goal bl">${o.note}</div>` : ''}
      <div class="pl-goal">${st.total} temas · ${st.vis} ${st.vis === 1 ? 'visto' : 'vistos'} · ${st.total - st.vis} ${st.total - st.vis === 1 ? 'pendiente' : 'pendientes'}</div>${o.rm ? '' : `<div class="pl-lg"><span><i class="pl-icn v">${SV('v')}</i>Visto</span><span><i class="pl-icn s">${SV('s')}</i>Reservado</span><span><i class="pl-icn p">${SV('p')}</i>Pendiente</span></div>`}
      <div class="pl-l">${rows}</div>
      <p class="pl-nt">${o.rm ? 'Antes de quitarlo te pedimos confirmar.' : par ? 'Cada clase es del siguiente tema pendiente. Sin fecha límite: va a su ritmo. ' + nm + ' ve este mismo plan en su portal.' : 'Cada clase es del siguiente tema pendiente. Sin fecha límite: va a tu ritmo. Cuando termines los ' + st.total + ', te armamos tu siguiente plan.'}</p>
      ${o.rm ? '<button type="button" class="pl-go" data-a="back">← Volver a mi plan</button>' : `<div class="pl-2"><button type="button" class="a" data-a="chg">Cambiar ${par ? 'el' : 'mi'} plan</button><button type="button" class="b" data-a="ok">${o.isNew ? 'Me gusta, empezar' : 'Listo'}</button></div>`}`, { pop: !!o.isNew, onClose: o.onOk });
    const go = ov.querySelector('[data-a="ok"]'); if (go) go.onclick = () => { close(); o.onOk && o.onOk(); };
    const ch = ov.querySelector('[data-a="chg"]'); if (ch) ch.onclick = () => o.onChange && o.onChange();
    const bk = ov.querySelector('[data-a="back"]'); if (bk) bk.onclick = () => o.onBack && o.onBack();
    ov.querySelectorAll('.pl-q').forEach((b) => b.onclick = () => { /* v850: se marca el tema y se pide confirmar */
      const i = +b.dataset.i, row = b.closest('.pl-r'); ov.querySelectorAll('.pl-r.sel').forEach((x) => x.classList.remove('sel')); row.classList.add('sel');
      const r0 = st.rows[i], t0 = info(r0.m, r0.t, ag); const cf = document.createElement('div'); cf.className = 'pl-cfm';
      cf.innerHTML = `<div class="pl-cfc"><div class="pl-cfi">${ic('cut')}</div><p class="pl-h">¿Quitar este tema de ${par ? 'su' : 'tu'} plan?</p><p class="pl-cft"><b>${esc(t0.s)}</b><small>Módulo ${r0.m} · Tema: ${esc(t0.g)}</small></p><p class="pl-p">${par ? 'Su' : 'Tu'} plan quedará con ${st.total - 1} temas.</p><div class="pl-2"><button type="button" class="a" data-c="no">Cancelar</button><button type="button" class="b pl-rmb" data-c="si">Sí, quitarlo</button></div></div>`;
      document.body.appendChild(cf); cf.querySelector('[data-c="no"]').onclick = () => { cf.remove(); row.classList.remove('sel'); }; cf.querySelector('[data-c="si"]').onclick = () => { cf.remove(); o.onRemove && o.onRemove(i); }; });
  }

  /* ---------- flujo principal ----------
     o = { code, ag, name, mod, seen, plan, par, save(plan)→Promise<{ok,plan}>, score(m,t)→% | null, onReady(plan) } */
  document.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('[data-gch]'); if (a && FIRST) { e.preventDefault(); FIRST(true); } }); let FIRST = null;
  function open(o) {
    css(); o = o || {}; CANCEL = o.onCancel || null; const ag = o.ag === 'kids' || o.ag === 'teens' ? o.ag : 'adult'; o.ag = ag;
    const par = !!o.par, nm = o.name || '';
    const qs = par ? parQ(ag, nm) : QS[ag];
    const saveP = async (plan) => { try { const r = o.save ? await o.save(plan) : { ok: true, plan }; if (r && r.ok) return r.plan || plan; } catch (e) { } return plan; };
    const tilesOf = (ans, Q, mod) => [['layers', 'Módulo ' + mod]].concat(Q.filter((q) => ans[q.k]).map((q) => [icOf(q, ans[q.k]), short(q, ans[q.k])])).slice(0, 4);
    const ready = (plan) => { close(); o.onReady && o.onReady(plan); };
    const showPlan = (plan, isNew, note) => { CANCEL = () => { o.onReady && o.onReady(o.plan || plan); }; return view({ plan, seen: o.seen, ag, par, name: nm, mod: o.mod, isNew, note, onOk: () => ready(plan), onChange: () => change(plan) }); };
    /* v872 · si ya eligió su objetivo en «Tu primer día», el plan no lo vuelve a preguntar (se puede cambiar con un toque) */
    const GM = { adult: { k: 'a', m: { t: 'Trabajo', v: 'Viajes', e: 'Estudios' } }, teens: { k: 'b', m: { tc: 'El colegio', ts: 'Series y juegos sin subtítulos', tg: 'Series y juegos sin subtítulos', tx: 'Viajar' } } };
    const gPre = () => { try { const gm = !par && GM[ag], g = gm && window.MRGOAL && MRGOAL.get(); const v = g && gm.m[g.k]; return v ? { k: gm.k, v } : null; } catch (e) { return null; } };
    const first = (full) => { const gp = full ? null : gPre(); const Q = gp ? qs.filter((q) => q.k !== gp.k) : qs; const qq = qs.find((q) => gp && q.k === gp.k);
      const note = gp ? `<div class="pl-goal" style="text-align:center">✓ ${ag === 'teens' ? 'Para' : 'Tu objetivo'}: <b>${esc(short(qq, gp.v))}</b> · <a href="#" data-gch style="color:inherit">Cambiar</a></div>` : '';
      ask(Q, par ? 'ARMEMOS EL PLAN DE CLASES CON PROFE DE ' + esc(nm).toUpperCase() : 'ARMEMOS TU PLAN DE CLASES CON PROFE', (ans0) => { const ans = gp ? Object.assign({ [gp.k]: gp.v }, ans0) : ans0;
      const plan = { n: 1, items: build(o.mod), ans, since: '' };
      magic(tilesOf(ans, qs, o.mod || 1), par ? 'Creando el plan de ' + esc(nm) + '…' : 'Creando tu plan…', ['Tu módulo', 'Tus ' + plan.items.length + ' temas en orden', ag === 'kids' ? 'Tu forma de aprender' : 'Tu estilo de clase'], async () => { const p = await saveP(plan); o.plan = p; showPlan(p, true); });
    }, par ? `<div class="pl-goal bl">Usted arma el plan de ${esc(nm)}. ${ag === 'adult' ? 'Lo verá' : 'Lo verá'} igual en su portal.</div>` : '', undefined, undefined, note); };
    FIRST = first;
    /* cambiar el plan */
    const change = (plan) => {
      const st = status(plan, o.seen); const curMod = +o.mod || 1; const fmod = (st.rows.find((r) => r.st !== 'v') || { m: curMod }).m;
      const A = plan.ans || {}; const QQ = qs.concat(A.m || A.g ? [NQ[2], NQ[1]] : []); const opts = QQ.map((q) => [q.k, icOf(q, A[q.k] || q.o[0][1]), q.h.replace(/^¿|\?$/g, ''), A[q.k] ? 'Ahora: ' + short(q, A[q.k]) : '']);
      const all = [['all', 'redo', 'Cambiar todo', 'Responder de nuevo las ' + qs.length + ' preguntas']];
      const extra = [['rm', 'cut', 'Quitar un tema que ya ' + (par ? 'sabe' : 'sé'), 'Lo sacamos del plan']];
      if (fmod !== curMod) extra.unshift(['mod', 'layers', 'Armar el plan con ' + (par ? 'su' : 'mi') + ' módulo actual', 'Módulo ' + curMod]);
      const ov = show(`<div class="pl-st">CAMBIAR ${par ? 'EL' : 'MI'} PLAN</div><div style="height:12px"></div><p class="pl-h">¿Qué quieres cambiar?</p><p class="pl-p">Solo toca lo que quieras cambiar. Lo demás sigue igual.</p><div class="pl-o one">${all.concat(opts, extra).map((x) => `<button type="button" data-k="${x[0]}">${ic(x[1])}<span class="tx">${esc(x[2].charAt(0).toUpperCase() + x[2].slice(1))}${x[3] ? `<small>${esc(x[3])}</small>` : ''}</span></button>`).join('')}</div><button type="button" class="pl-go" data-a="back">← Volver ${par ? 'al' : 'a mi'} plan</button>`);
      ov.querySelector('[data-a="back"]').onclick = () => showPlan(plan, false);
      ov.querySelectorAll('.pl-o button').forEach((b) => b.onclick = () => {
        const k = b.dataset.k;
        if (k === 'mod') { const p = Object.assign({}, plan, { items: build(curMod), since: '' }); const fm2 = curMod; magic(tilesOf(p.ans || {}, qs, fm2), par ? 'Actualizando el plan de ' + esc(nm) + '…' : 'Actualizando tu plan…', ['Tu módulo actual', 'Tus temas en orden', 'Tu estilo de clase'], async () => { const pp = await saveP(p); o.plan = pp; plan = pp; showPlan(pp, true); }); return; }
        if (k === 'rm') return removeMode(plan);
        const remake = (p, Q) => { const fm = (status(p, o.seen).rows.find((r) => r.st !== 'v') || { m: o.mod || 1 }).m; magic(tilesOf(p.ans || {}, Q, fm), par ? 'Actualizando el plan de ' + esc(nm) + '…' : 'Actualizando tu plan…', ['Tus respuestas nuevas', 'Tus temas en orden', 'Tu estilo de clase'], async () => { const pp = await saveP(p); o.plan = pp; plan = pp; showPlan(pp, true); }); }; /* v848: al cambiar el plan, otra vez la «magia» */
        if (k === 'all') return ask(qs, (par ? 'CAMBIEMOS EL PLAN DE CLASES CON PROFE DE ' + esc(nm).toUpperCase() : 'CAMBIEMOS TU PLAN DE CLASES CON PROFE'), (ans) => remake(Object.assign({}, plan, { ans: Object.assign({}, plan.ans || {}, ans) }), qs), '', 'Actualizar mi plan →', plan.ans || {});
        const q = QQ.find((x) => x.k === k); ask([q], 'CAMBIAR ' + (par ? 'EL' : 'MI') + ' PLAN', (ans) => remake(Object.assign({}, plan, { ans: Object.assign({}, plan.ans || {}, ans) }), qs), '', 'Actualizar mi plan →', plan.ans || {});
      });
    };
    const removeMode = (plan, msg) => view({ plan, seen: o.seen, ag, par, name: nm, rm: true, msg, onBack: () => showPlan(plan, false), onRemove: (i) => {
      const items = plan.items.slice(); const gone = items.splice(i, 1)[0]; if (!items.length) return; /* v850: el plan se reduce (20 → 19…) */
      const g0 = info(gone[0], gone[1], ag);
      const p = Object.assign({}, plan, { items, rm: (plan.rm || []).filter((x) => !(+x[0] === +gone[0] && +x[1] === +gone[1])).concat([[gone[0], gone[1]]]), rc: Math.max(0, (+plan.rc || 0) - (i < (+plan.rc || 0) ? 1 : 0)) }); /* v856: se guarda para ofrecerlo en el plan siguiente */ saveP(p).then((pp) => { o.plan = pp; plan = pp; removeMode(pp, `✓ Quitamos «${esc(g0.s)}». ${par ? 'Su' : 'Tu'} plan ahora tiene ${items.length} temas.`); });
    } });
    /* plan terminado → plan nuevo */
    const next = (plan) => {
      const n = (plan.n || 1) + 1; const lastNew = plan.items.filter((x) => !x[2]).slice(-1)[0] || [o.mod || 1, 0];
      const more = build(1, { after: [lastNew[0], lastNew[1]], max: 20 });
      const lowest = () => { const L = []; plan.items.forEach((x) => { const s = o.score ? o.score(x[0], x[1]) : null; L.push([x[0], x[1], s == null ? 100 : s]); }); L.sort((a, b) => a[2] - b[2]); return L; };
      const head = `<div class="pl-done">¡Completaste tu Plan ${plan.n || 1}! ${plan.items.length} de ${plan.items.length} temas</div>`;
      if (!more.length) {
        const ov = show(`<div class="pl-done">¡Felicitaciones${nm ? ', ' + esc(nm) : ''}! ${par ? 'Vio' : 'Viste'} con un profe todos los temas de la plataforma</div><div class="pl-st">${par ? 'SU' : 'TU'} SIGUIENTE PLAN</div><div style="height:10px"></div><p class="pl-h">¿Qué quieres hacer ahora?</p><p class="pl-p">${par ? 'Su' : 'Tu'} inglés sigue creciendo. Elige cómo seguir.</p><div class="pl-o one"><button type="button" data-k="rep">${ic('spark')}<span class="tx">Repasar lo que más ${par ? 'le' : 'me'} costó<small>Un plan con ${par ? 'sus' : 'tus'} temas de menor puntaje</small></span></button><button type="button" data-k="again">${ic('layers')}<span class="tx">Empezar de nuevo, a otro nivel<small>Repasa los 4 módulos con más reto</small></span></button></div><button type="button" class="pl-go" disabled>Crear ${par ? 'su' : 'mi'} plan →</button>`);
        let pick = ''; ov.querySelectorAll('.pl-o button').forEach((b) => b.onclick = () => { pick = b.dataset.k; ov.querySelectorAll('.pl-o button').forEach((x) => x.classList.toggle('on', x === b)); ov.querySelector('.pl-go').disabled = false; });
        ov.querySelector('.pl-go').onclick = () => {
          const items = pick === 'rep' ? (() => { const all = SEQ().map((x) => [x[0], x[1], o.score ? o.score(x[0], x[1]) : null]).filter((x) => x[2] != null).sort((a, b) => a[2] - b[2]).slice(0, 20).map((x) => [x[0], x[1], 1]); return all.length ? all : build(1).map((x) => [x[0], x[1], 1]); })() : build(1);
          const p = { n, items, ans: plan.ans || {}, since: today() };
          magic([['layers', pick === 'rep' ? 'Repaso' : 'Módulo 1'], ['spark', 'Plan ' + n], ['star', 'Más reto'], ['redo', 'De nuevo']], 'Creando ' + (par ? 'su' : 'tu') + ' plan…', ['Lo que ya ' + (par ? 'vio' : 'viste'), 'Tus temas en orden', 'Tu nuevo reto'], async () => { const pp = await saveP(p); o.plan = pp; showPlan(pp, true); });
        };
        return;
      }
      ask(NQ.map((q, j) => par ? Object.assign({}, q, { h: [`¿Cómo le fue a ${esc(nm)} con su plan?`, `¿Qué le gustó más de sus clases?`, `¿Qué quiere que ${esc(nm)} mejore ahora?`][j], p: q.p.replace('Tu profe', 'Su profe').replace('tu nuevo', 'su nuevo') }) : q), par ? 'SU NUEVO PLAN DE CLASES CON PROFE' : 'TU NUEVO PLAN DE CLASES CON PROFE', (ans) => {
        const rep = ans.f === 'Me costó' ? lowest().slice(0, 2).map((x) => [x[0], x[1]]) : [];
        const seenK = {}; (o.seen || []).forEach((z) => { if (z.st === 'd') seenK[+z.m + '-' + +z.t] = 1; });
        const rec = []; (plan.rm || []).forEach((x) => { const k = +x[0] + '-' + +x[1]; if (!seenK[k] && !rec.some((y) => y[0] + '-' + y[1] === k)) rec.push([+x[0], +x[1]]); }); /* v856: temas que quitó y nunca vio → vuelven primero */
        const rk = {}; rec.forEach((x) => rk[x[0] + '-' + x[1]] = 1);
        const items = rec.slice(0, 20).map((x) => [x[0], x[1], 0]).concat(more.filter((x) => !rk[x[0] + '-' + x[1]]).slice(0, Math.max(0, 20 - rec.length - rep.length))).concat(rep.map((x) => [x[0], x[1], 1]));
        const p = { n, items, rm: [], rc: Math.min(rec.length, 20), ans: Object.assign({}, plan.ans || {}, { m: ans.m, g: ans.g }), since: today() };
        const note = rec.length ? `Recuperamos <b>${rec.length} ${rec.length === 1 ? 'tema' : 'temas'}</b> que ${par ? 'quitó' : 'quitaste'} de ${par ? 'su' : 'tu'} Plan ${n - 1}. Si no ${rec.length === 1 ? 'lo' : 'los'} ${par ? 'quiere' : 'quieres'}, ${par ? 'puede' : 'puedes'} ${rec.length === 1 ? 'quitarlo' : 'quitarlos'} de nuevo.` : '';
        magic(tilesOf(ans, [NQ[2], NQ[1], NQ[0]], items[0][0]), 'Creando ' + (par ? 'su' : 'tu') + ' nuevo plan…', ['Lo que ya ' + (par ? 'vio' : 'viste'), rep.length ? 'Repasos de lo que ' + (par ? 'le' : 'te') + ' costó' : 'Tus próximos temas', 'Tu estilo de clase'], async () => { const pp = await saveP(p); o.plan = pp; showPlan(pp, true, note); });
      }, head, 'Crear ' + (par ? 'su' : 'mi') + ' nuevo plan →');
    };
    if (o.mode === 'view' && o.plan) return showPlan(o.plan, false);
    if (!o.plan || !Array.isArray(o.plan.items) || !o.plan.items.length) return first();
    const st = status(o.plan, o.seen); if (st && st.done) return next(o.plan);
    return ready(o.plan);
  }

  /* tarjeta del paso 3 de la reserva */
  function card(plan, seen, ag, par) {
    const st = status(plan, seen); if (!st || st.next < 0) return '';
    const r = st.rows[st.next], t = info(r.m, r.t, ag); const pc = Math.round(st.vis / Math.max(1, st.total) * 100);
    return `<div class="p8"><p class="p8-t">Según ${par ? 'su' : 'tu'} plan de clases</p><div class="p8-pg"><div class="p8-bar"><i style="width:${Math.max(4, pc)}%"></i></div><span>${st.vis} de ${st.total} temas vistos</span></div>
      <div class="p8-c"><span class="p8-l">${svg('cal', 14)} Tema de ${par ? 'su' : 'tu'} próxima clase</span><b>${esc(t.s)}</b><small>Módulo ${r.m} · Tema: ${esc(t.g)}</small>${t.ex ? `<span class="p8-el">Ejemplo</span><div class="p8-ex">“${esc(t.ex)}”</div>` : ''}</div>
      <button type="button" class="p8-lk" data-plan="ver">Ver o cambiar ${par ? 'su' : 'mi'} plan</button></div>`;
  }
  function nextTopic(plan, seen) { const st = status(plan, seen); if (!st || st.next < 0) return null; const r = st.rows[st.next]; return { m: r.m, t: r.t, pos: st.next + 1, total: st.total, str: topicStr(r.m, r.t), pl: (plan.n || 1) + '·' + (st.next + 1) + '/' + st.total, info: (ag) => info(r.m, r.t, ag) }; }

  window.MRPLAN = { open, view, status, build, card, nextTopic, info, css, close, svg };
})();
