/* KC fleet wall: the room as built (five walls, 35 boards, 350 devices); touch a wall, then a device, to see inside it live. */
(function () {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const P = window.Parts;
  const S = { layout: null, status: {}, prevSeen: {}, rate: [], view: 'room', wall: 0, dev: null, lastTouch: Date.now(), tour: null };
  const STATUS_TXT = { online: 'Online', offline: 'Offline', sampling: 'Sampling', silent: 'Silent', none: 'Not reporting yet' };
  // default: every device with the fleet model's readings, plus a small mark for the ones really connected right now
  // (wall: the device code is lighter; device view: the PWR LED on the board is lit). ?src=real: real devices only. ?src=model: model only.
  const SRC = new URLSearchParams(location.search).get('src');
  const MODEL = SRC === 'model', REAL = SRC === 'real', HYB = !MODEL && !REAL;
  const isOn = (s) => s === 'online' || s === 'sampling' || s === 'silent';

  async function get(path) {
    const r = await fetch('/api/' + path + (SRC === 'model' || SRC === 'real' ? (path.includes('?') ? '&' : '?') + 'src=' + SRC : ''), { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }

  // ---------------------------------------------------------------- live status of every device on the walls
  async function pollWall() {
    try {
      const r = await get('wall');
      const now = Date.now();
      let fresh = 0;
      for (const [id, v] of Object.entries(r.d)) {
        const seen = v[3];
        if (S.prevSeen[id] && seen && seen !== S.prevSeen[id]) { fresh++; pingBox(id); }
        S.prevSeen[id] = seen;
      }
      S.status = r.d;
      S.rate.push([now, fresh]);
      S.rate = S.rate.filter(([t]) => now - t < 60000);
      $('conn').textContent = 'live'; $('conn').className = 'conn live';
      S.fails = 0; document.body.classList.remove('nodata');
      paintStatus();
    } catch (e) {
      $('conn').textContent = 'reconnecting…'; $('conn').className = 'conn lost';
      // after ~30 s without data say so plainly, instead of letting stale or empty statuses look like devices going offline
      if (++S.fails >= 6) { document.body.classList.add('nodata'); $('hint').textContent = 'Live data paused: the fleet server cannot be reached. The devices themselves are not affected.'; $('hint').style.opacity = 1; }
    }
  }
  function st(id) { const v = S.status[id]; return v ? v[0] : 'none'; }
  function paintStatus() {
    let on = 0, al = 0;
    for (const w of S.layout.walls) for (const s of w.sections) for (const id of s.slots) {
      const v = S.status[id];
      if (v && isOn(v[0])) on++;
      if (v && (REAL ? v[0] === 'offline' || v[0] === 'silent' : v[1] > 0)) al++;
    }
    $('kOnline').textContent = on;
    $('kAlarms').textContent = al;      // real devices: offline or silent now; model: devices with an unacknowledged alarm
    const span = S.rate.length > 1 ? (S.rate[S.rate.length - 1][0] - S.rate[0][0]) / 60000 : 0;
    const sum = S.rate.reduce((a, [, n]) => a + n, 0);
    if (span > .15) $('kRate').textContent = Math.round(sum / span);
    document.querySelectorAll('.box[data-id]').forEach((b) => {
      const id = b.dataset.id, s = st(id), v = S.status[id];
      b.className = 'box s-' + s + (v && v[1] > 0 ? ' has-alarm' : '') + (HYB && v && v[4] ? ' rx' : '');
    });
    document.querySelectorAll('[data-wallcount]').forEach((el) => {
      const ids = el.dataset.wallcount.split(',');
      el.textContent = ids.filter((id) => S.status[id] && isOn(S.status[id][0])).length + ' / ' + ids.length + ' online';
    });
  }
  function pingBox(id) {
    document.querySelectorAll(`.box[data-id="${id}"]`).forEach((b) => { b.classList.remove('ping'); void b.offsetWidth; b.classList.add('ping'); });
  }

  // ---------------------------------------------------------------- boards
  function bannerHtml(b) {
    if (b.kind === 'pillars') return `<div class="banner pillars">${b.items.map(([a, c]) => `<div>${esc(a)}<b>${esc(c)}</b></div>`).join('')}
      ${b.items.map((_, i) => `<span class="dot" style="left:${4 + i * 19.5}%"></span>`).join('')}</div>`;
    if (b.kind === 'idea') return `<div class="banner idea"><div><div class="small">${esc(b.small)}</div><div class="big">${esc(b.big[0])} <em>${esc(b.big[1])}</em></div></div>
      <div class="side"><div class="small">${esc(b.side_small)}</div><div class="sub">${esc(b.side)}</div></div><span class="dot" style="left:6%"></span><span class="dot" style="left:70%"></span></div>`;
    if (b.kind === 'steps') return `<div class="banner steps">${b.items.map(([n, t, s]) => `<div><div class="small" style="color:var(--accent)">${esc(n)}</div><div class="big">${esc(t)}</div><div class="sub">${esc(s)}</div></div>`).join('')}
      ${b.items.map((_, i) => `<span class="dot" style="left:${6 + i * 50}%"></span>`).join('')}</div>`;
    return `<div class="banner headline"><div class="big">${esc(b.big[0])}<em>${esc(b.big[1])}</em></div><div class="tag small">${b.tag.map(esc).join('<br>')}</div><span class="dot" style="left:6%"></span><span class="dot" style="left:94%"></span></div>`;
  }
  // every wall is drawn at one design scale (a topic board is BOARD_W px wide) and then scaled to fit, so boxes are the same size on all walls
  const BOARD_W = 330, PAD = 40;
  const designW = (w) => w.cols * BOARD_W + (w.cols - 1) * 40 + PAD * 2;
  function boardHtml(w, big) {
    const D = S.layout.devices;
    return `<div class="board" style="width:${designW(w)}px">${bannerHtml(w.banner)}
      <div class="sections" style="grid-template-columns:repeat(${w.cols},1fr)">
      ${w.sections.map((s) => `<div class="section"><span class="plate">${esc(s.title)}</span><div class="boxes">
        ${s.slots.map((id) => `<div class="box s-${st(id)}" data-id="${id}"><span class="led"></span>${big ? `<span class="code">${esc(D[id].code)}</span><span class="nm">${esc(D[id].name)}</span>` : ''}</div>`).join('')}
      </div></div>`).join('')}</div></div>`;
  }
  const wallIds = (w) => w.sections.flatMap((s) => s.slots);

  // ---------------------------------------------------------------- room view: the five walls in walking order from this screen
  function renderRoom() {
    const L = S.layout;
    $('roomView').innerHTML = `<div class="roomTitle"><h1>Every device in this room, <em>live.</em></h1>
      <p>Five walls, ${L.walls.reduce((a, w) => a + w.sections.length, 0)} topic boards, ${Object.keys(L.devices).length} working devices. Touch a wall to step closer.</p></div>
      <div class="pano" id="pano"><div class="tvMark">THIS SCREEN</div>
      ${L.walls.map((w, i) => `<div class="miniWall" data-wall="${i}"><div class="fit">${boardHtml(w, false)}</div>
        <div class="wcap"><b>${esc(w.title)}</b><span class="ok" data-wallcount="${wallIds(w).join(',')}"></span></div></div>`).join('')}
      <div class="tvMark">THIS SCREEN</div></div>`;
    // one scale for all five walls: the row fills the width, the tallest wall fits the height
    const pano = $('pano'), marks = Array.from(pano.querySelectorAll('.tvMark')).reduce((a, m) => a + m.offsetWidth, 0);
    const gap = parseFloat(getComputedStyle(pano).columnGap) || 16, walls = Array.from(pano.querySelectorAll('.miniWall'));
    const boards = walls.map((m) => m.querySelector('.board'));
    const sumW = boards.reduce((a, b) => a + b.offsetWidth, 0), maxH = Math.max(...boards.map((b) => b.offsetHeight));
    const availH = $('roomView').clientHeight - $('roomView').querySelector('.roomTitle').offsetHeight - 110;
    const s = Math.min((pano.clientWidth - marks - gap * (walls.length + 1)) / sumW, availH / maxH);
    boards.forEach((b) => fit(b, s));
    walls.forEach((el) => el.addEventListener('click', () => openWall(+el.dataset.wall)));
    paintStatus();
  }
  function fit(board, s) {
    const box = board.parentElement;
    board.style.transform = `scale(${s})`; board.style.transformOrigin = '0 0';
    box.style.width = board.offsetWidth * s + 'px'; box.style.height = board.offsetHeight * s + 'px';
    if (box.parentElement.classList.contains('miniWall')) box.parentElement.style.width = board.offsetWidth * s + 'px';
  }

  // ---------------------------------------------------------------- wall view
  function openWall(i, opts) {
    S.wall = (i + S.layout.walls.length) % S.layout.walls.length;
    const w = S.layout.walls[S.wall];
    show('wall', 'Room');
    const counts = w.sections.map((s) => `<div class="topicRow"><span><span class="ph">P${s.phase}</span>${esc(s.title)}</span><b data-wallcount="${s.slots.join(',')}"></b></div>`).join('');
    $('wallView').innerHTML = `<div class="wallBig" id="wallBig"><div class="fit">${boardHtml(w, true)}</div></div>
      <aside class="wallSide"><h2>${esc(w.title)}</h2><p>Touch any device to see what is happening inside it right now.</p>
      <div class="legend"><span><i style="background:var(--ok)"></i>online</span>${REAL ? '<span><i style="background:var(--warn)"></i>silent</span>' : MODEL ? '<span><i style="background:var(--idle)"></i>sampling</span>' : ''}
        <span><i style="background:var(--bad)"></i>offline</span>${REAL ? '<span><i style="background:var(--off)"></i>not reporting yet</span>' : '<span><i style="border:2px solid var(--warn)"></i>alarm</span>'}</div>
      ${counts}<div class="wallNav"><button data-go="-1">‹ Previous wall</button><button data-go="1">Next wall ›</button></div></aside>`;
    const area = $('wallBig'), wb = area.querySelector('.board');
    fit(wb, Math.min(area.clientWidth / wb.offsetWidth, area.clientHeight / wb.offsetHeight));
    $('wallView').querySelectorAll('.box').forEach((b) => b.addEventListener('click', () => openDevice(b.dataset.id)));
    $('wallView').querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => openWall(S.wall + +b.dataset.go)));
    paintStatus();
  }

  // ---------------------------------------------------------------- device view
  let D = null;           // the open device: {id, info, dev, an, tel, ts, timer}
  async function openDevice(id) {
    closeDevice();
    const info = S.layout.devices[id];
    show('device', 'Wall');
    D = { id, info, dev: null, an: null, tel: null, ts: null, hist: {}, timers: [] };
    const s = st(id);
    $('deviceView').innerHTML = `<div class="dHead"><div><div class="crumbs">${esc(info.topic)} · <b>${esc(info.code)}</b> · Phase ${info.phase}</div><h1>${esc(info.name)}</h1></div>
      <span class="pill ${s}" id="dStatus"><i></i>${STATUS_TXT[s]}</span>
      <div class="dMeta"><div class="meta"><b id="dAgo">–</b><span>last reading</span></div><div class="meta"><b id="dEvery">–</b><span>reads every</span></div>
      <div class="meta"><span class="bars" id="dBars"><i style="height:30%"></i><i style="height:55%"></i><i style="height:78%"></i><i style="height:100%"></i></span><span id="dRssi">signal</span></div>
      <div class="meta"><b id="dUp">–</b><span>online for</span></div></div></div>
      <div class="circuit" id="circuit"><div class="empty" style="grid-column:1/-1;align-self:center;text-align:center">Opening the device…</div></div>
      <div class="dFoot"><div class="box2"><h3>What it does</h3><p>${esc(info.what || info.name)}</p>${info.question ? `<p class="q">“${esc(info.question)}”</p>` : ''}</div>
      <div class="box2"><h3 id="chartTitle">${REAL ? 'Recent readings' : 'Last 24 hours'}</h3><svg class="chart" id="chart" preserveAspectRatio="none"></svg></div>
      <div class="box2"><h3>What happened recently</h3><ul class="feed" id="feed"><li><span></span><b class="empty">…</b></li></ul></div></div>`;
    if (!info.registered && !HYB) {
      $('circuit').innerHTML = `<div class="empty" style="grid-column:1/-1;align-self:center;text-align:center;font-size:calc(var(--u)*1.6)">This device is on the wall but not connected to the fleet yet.</div>`;
      $('feed').innerHTML = ''; return;
    }
    try {
      D.dev = await get('device/' + id);
    } catch (e) {
      $('circuit').innerHTML = `<div class="empty" style="grid-column:1/-1;align-self:center;text-align:center">The device details could not be loaded. Trying again…</div>`;
      D.timers.push(setTimeout(() => S.view === 'device' && D && D.id === id && openDevice(id), 6000));
      return;
    }
    if (!D || D.id !== id) return;
    D.an = P.analyse(D.dev.manifest, info, []);
    buildCircuit();
    if (!info.what) $('deviceView').querySelector('.dFoot .box2 p').textContent = describe(D.an, D.dev.manifest);
    const every = D.dev.manifest && D.dev.manifest.telemetry_interval_s;
    $('dEvery').textContent = every ? fmtDur(every) : '–';
    pollTel(); events(); history();
    D.timers.push(setInterval(pollTel, 3000), setInterval(events, 20000), setInterval(tick, 1000), setInterval(history, 300000));
  }
  // a plain sentence from what the device measures and switches (for devices without a catalogue description)
  const low = (s) => /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s;     // keeps CO2, °C, PM2.5
  function describe(an, man) {
    const list = (a) => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
    const meas = an.sensors.slice(0, 4).map((s) => { const f = s.fields.filter(P.num)[0] || s.fields[0]; return low((f.description || P.pretty(f.name)).replace(/\s*\(.*?\)/g, '')); });
    const outs = an.outputs.slice(0, 3).map((o) => 'the ' + low(o.field && o.field.description ? o.field.description.replace(/\s+(on|running|open|active)$/i, '') : o.label));
    let s = meas.length ? 'Measures ' + list(meas) : 'Reports its state';
    if (outs.length) s += ' and switches ' + list(outs);
    const every = man && man.telemetry_interval_s;
    return s + (every ? `, sending a reading to the KC fleet server every ${fmtDur(every)}.` : '.');
  }
  // the team's mark: PWR LED lit = this device is really connected to the fleet server right now
  function realMark(on) { const l = document.getElementById('espPwr'); if (l) { l.setAttribute('fill', on ? '#ff3b30' : '#4a2424'); l.style.filter = on ? 'drop-shadow(0 0 5px #ff3b30)' : 'none'; } }
  function closeDevice() { if (D) D.timers.forEach((t) => { clearInterval(t); clearTimeout(t); }); D = null; }

  function buildCircuit() {
    const an = D.an, used = new Set();
    // pin for each part: the sketch's pin when known, else a free pin on the side the part sits (drawn without a GPIO label)
    const freeL = P.FREE_L.slice(), freeR = P.FREE_R.slice();
    const assign = (part, side) => {
      if (part.gpio != null) { part.pin = P.pinLabel(part.gpio); part.known = true; }
      else { const pool = side === 'L' ? freeL : freeR; part.pin = pool.find((p) => !used.has(p)) || (side === 'L' ? 'D34' : 'D23'); part.known = false; }
      used.add(part.pin);
    };
    const sensors = an.sensors.slice(0, 4), outs = an.outputs.slice(0, 3);
    D.extra = an.sensors.slice(4).flatMap((s) => s.fields).slice(0, 8);
    sensors.forEach((s) => assign(s, 'L'));
    outs.forEach((o) => assign(o, 'R'));
    const info = D.info, power = info.power || 'USB 5 V';
    const card = (s, i) => `<div class="card" id="sc${i}"><div class="icoBox" id="si${i}"></div><div><div class="lbl">${esc(s.label)}${s.part ? ` · <span class="part">${esc(s.part)}</span>` : ''}</div>
      <div class="val" id="sv${i}">–</div><div class="more" id="sm${i}"></div><div class="rng" id="sr${i}"></div><svg class="spark" id="sp${i}" preserveAspectRatio="none"></svg></div><span class="port"></span></div>`;
    const ocard = (o, i) => `<div class="card" id="oc${i}"><div class="icoBox" id="oi${i}"></div><div><div class="lbl">${esc(o.label)}</div>
      <div><span class="state off" id="os${i}">–</span><span class="mode" id="om${i}" ${o.modeField ? '' : 'hidden'}></span></div><div class="more" id="ow${i}"></div></div><span class="port"></span></div>`;
    $('circuit').innerHTML = `<svg id="wires"></svg>
      <div class="col left"><div class="colTitle">Sensors · what it measures</div>${sensors.map(card).join('') || '<div class="empty">This device reports status only.</div>'}
        ${D.extra.length ? '<div class="moreRow" id="moreRow"></div>' : ''}</div>
      <div class="core"><div class="cloud" id="cloud"><svg viewBox="0 0 24 24"><path d="M7 18a5 5 0 0 1-.9-9.9A6 6 0 0 1 17.6 7 4.5 4.5 0 0 1 17.5 18z" fill="none" stroke="#ff8a4c" stroke-width="1.6"/></svg>
        <span>KC fleet server → this screen</span></div>
        <div class="esp" id="esp">${P.esp32(used)}</div>
        <div class="periph"><span class="chip pw">⚡ ${esc(power)}</span>${an.periph.map((p) => `<span class="chip">${esc(p)}</span>`).join('')}</div></div>
      <div class="col right"><div class="colTitle">${outs.length ? 'Outputs · what it switches' : 'What it sends'}</div>${outs.map(ocard).join('')}
        <div class="packet" id="packet"><span class="t">waiting for the next reading…</span></div></div>`;
    sensors.forEach((s, i) => { $('si' + i).innerHTML = P.sensorIcon(s.kind, .5, false); });
    if (HYB) realMark(S.status[D.id] && S.status[D.id][4]);
    outs.forEach((o, i) => { $('oi' + i).innerHTML = P.outputIcon(o.kind, false); });
    D.sensors = sensors; D.outs = outs;
    requestAnimationFrame(drawWires);
  }

  // wires from every part to its ESP32 pin, and the Wi-Fi link up to the server
  function drawWires() {
    if (!D || !$('wires')) return;
    const box = $('circuit').getBoundingClientRect(), svg = $('wires');
    const pt = (el, side) => { const r = el.getBoundingClientRect(); return [(side === 'r' ? r.right : side === 'l' ? r.left : r.left + r.width / 2) - box.left, r.top + r.height / 2 - box.top]; };
    const pinPt = (name, pref) => { const el = document.getElementById(`pin-${pref}-${name}`) || document.getElementById(`pin-${pref === 'L' ? 'R' : 'L'}-${name}`); return el ? pt(el, 'c') : null; };
    const paths = [];
    const color = (k) => ({ temp: '#ec5a29', humidity: '#5aa9ff', gas: '#4fd1c5', dust: '#ffd27a', power: '#ffd27a', level: '#5aa9ff', flow: '#5aa9ff', water: '#4fd1c5' }[k] || '#ff8a4c');
    D.sensors.forEach((s, i) => {
      const a = pt($('sc' + i).querySelector('.port'), 'c'), b = pinPt(s.pin, 'L');
      if (!b) return;
      const mx = (a[0] + b[0]) / 2;
      paths.push({ id: 'ws' + i, d: `M${a[0]},${a[1]} C${mx},${a[1]} ${mx},${b[1]} ${b[0]},${b[1]}`, c: color(s.kind), label: s.known ? 'GPIO' + s.gpio : '', lx: a[0] + 44, ly: a[1] + 2 });
    });
    D.outs.forEach((o, i) => {
      const a = pt($('oc' + i).querySelector('.port'), 'c'), b = pinPt(o.pin, 'R');
      if (!b) return;
      const mx = (a[0] + b[0]) / 2;
      paths.push({ id: 'wo' + i, d: `M${b[0]},${b[1]} C${mx},${b[1]} ${mx},${a[1]} ${a[0]},${a[1]}`, c: '#3ddc84', label: o.known ? 'GPIO' + o.gpio : '', lx: a[0] - 44, ly: a[1] + 2 });
    });
    const esp = $('espSvg').getBoundingClientRect(), cl = $('cloud').getBoundingClientRect();
    const ax = esp.left + esp.width / 2 - box.left, ay = esp.top + esp.height * .05 - box.top, cx = cl.left + cl.width / 2 - box.left, cy = cl.bottom - box.top;
    paths.push({ id: 'wnet', d: `M${ax},${ay} L${cx},${cy}`, c: '#ff8a4c', dash: true });
    svg.innerHTML = paths.map((p) => `<path id="${p.id}" d="${p.d}" fill="none" stroke="${p.c}" stroke-width="${p.dash ? 2.5 : 3}" stroke-opacity=".55" ${p.dash ? 'stroke-dasharray="4 7" class="flow"' : ''}/>
      ${p.label ? `<text x="${p.lx}" y="${p.ly - 6}" font-size="12" font-family="JetBrains Mono" fill="#9a958c" text-anchor="middle">${p.label}</text>` : ''}`).join('')
      + `<g class="waves" stroke="#ff8a4c" stroke-width="2.5" fill="none" transform="translate(${ax},${ay - 6})"><path d="M-10 0 q10 -10 20 0"/><path d="M-16 -6 q16 -14 32 0"/><path d="M-22 -12 q22 -18 44 0"/></g>`;
  }
  // a glowing dot travelling along a wire
  function pulse(pathId, delay, color, done) {
    const path = document.getElementById(pathId);
    if (!path) return;
    setTimeout(() => {
      const svg = $('wires'); if (!svg) return;
      const len = path.getTotalLength(), dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('r', 6); dot.setAttribute('fill', color || '#ffcf9f');
      dot.setAttribute('style', 'filter:drop-shadow(0 0 6px ' + (color || '#ff8a4c') + ')');
      svg.appendChild(dot);
      const t0 = performance.now(), dur = 900;
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur), p = path.getPointAtLength(len * k);
        dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
        if (k < 1) requestAnimationFrame(step); else { dot.remove(); done && done(); }
      };
      requestAnimationFrame(step);
    }, delay);
  }

  async function pollTel() {
    if (!D || !D.an) return;
    let t;
    try { t = await get('telemetry/' + D.id); } catch (e) { return; }
    if (!D || D.id !== t.device_id) return;
    const isNew = t.ts && t.ts !== D.ts, prev = D.tel || {};
    D.ts = t.ts; D.tel = t.values || {}; D.status = t.status;
    const s = t.status || st(D.id);
    $('dStatus').className = 'pill ' + s; $('dStatus').innerHTML = `<i></i>${STATUS_TXT[s] || s}`;
    $('circuit').classList.toggle('offline', !isOn(s));
    if (HYB) realMark(t.real);
    if (REAL && s === 'none' && !t.ts) $('packet').innerHTML = '<span class="t">This device has not sent a reading yet: it reports here once its fleet firmware is installed and it is powered on Wi-Fi.</span>';
    paintValues(prev, isNew && Object.keys(prev).length > 0);
    if (isNew && Object.keys(prev).length) animateReading(prev);
    else if (isNew) paintPacket(prev);
  }
  function fmt(v, f) {
    if (v == null) return '–';
    if (typeof v === 'boolean') return v ? 'yes' : 'no';
    if (typeof v === 'number') { const a = Math.abs(v); return (a >= 1000 ? Math.round(v).toLocaleString('en-IN') : a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : v.toFixed(2)); }
    return String(v).replace(/_/g, ' ');
  }
  function level(f, v) {
    const a = f.alarm || {};
    if (typeof v === 'number') {
      if ((a.crit_high != null && v >= a.crit_high) || (a.crit_low != null && v <= a.crit_low)) return 'crit';
      if ((a.warn_high != null && v >= a.warn_high) || (a.warn_low != null && v <= a.warn_low)) return 'warn';
    }
    if (v === true && a.when_true) return a.when_true === 'critical' ? 'crit' : 'warn';
    return '';
  }
  function range(f, v) {
    let lo = f.min, hi = f.max;
    const h = D.hist[f.name];
    if ((lo == null || hi == null) && h && h.length) { const xs = h.map((p) => p.value).concat([v]); lo = lo != null ? lo : Math.min(...xs); hi = hi != null ? hi : Math.max(...xs) * 1.1 || 1; }
    if (lo == null || hi == null || hi === lo) return null;
    return [lo, hi];
  }
  function paintValues(prev, flash) {
    const tel = D.tel;
    D.sensors.forEach((s, i) => {
      const nums = s.fields.filter(P.num), main = nums[0] || s.fields[0];
      const v = tel[main.name], rg = main && range(main, v), f01 = rg && typeof v === 'number' ? (v - rg[0]) / (rg[1] - rg[0]) : .5;
      $('sv' + i).innerHTML = `${esc(fmt(v, main))}<small>${esc(main.unit || '')}</small>`;
      $('sm' + i).innerHTML = s.fields.filter((f) => f !== main).slice(0, 3).map((f) => `<span>${esc(P.pretty(f.name))}</span> ${esc(fmt(tel[f.name], f))}${esc(f.unit ? ' ' + f.unit : '')}`).join('<br>');
      // every device on the walls is a display unit: a reading outside its limits is a warning that it is not connected to equipment
      const lv = s.fields.reduce((a, f) => level(f, tel[f.name]) || a, '');
      $('sc' + i).classList.toggle('warn', !!lv);
      if (lv) $('sm' + i).innerHTML = '<span style="color:var(--warn)">outside its limit · not connected to equipment</span>' + ($('sm' + i).innerHTML ? '<br>' + $('sm' + i).innerHTML : '');
      $('si' + i).innerHTML = main.type === 'boolean' ? P.flagIcon(!!v, lv ? 'warn' : '') : P.sensorIcon(s.kind, f01, true);
      if (rg && typeof v === 'number') {
        const nb = main.normal ? `<span class="nb" style="left:${pct((main.normal[0] - rg[0]) / (rg[1] - rg[0]))}%;width:${pct((main.normal[1] - main.normal[0]) / (rg[1] - rg[0]))}%"></span>` : '';
        $('sr' + i).innerHTML = nb + `<span class="mk" style="left:${pct(f01)}%"></span>`;
      } else $('sr' + i).style.display = 'none';
      if (flash && s.fields.some((f) => prev[f.name] !== tel[f.name])) { const c = $('sc' + i); c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); }
    });
    D.outs.forEach((o, i) => {
      const on = o.field ? !!tel[o.field.name] : null;
      $('os' + i).textContent = on == null ? 'ready' : on ? 'ON' : 'OFF';
      $('os' + i).className = 'state ' + (on ? 'on' : 'off');
      if (o.modeField) $('om' + i).textContent = String(tel[o.modeField.name] || '').toUpperCase();
      const was = o.field ? prev[o.field.name] : undefined;
      if (o.field && was !== undefined && was !== tel[o.field.name]) { o.since = Date.now(); pulse('wo' + i, 900, '#3ddc84'); }
      $('ow' + i).textContent = o.since ? 'switched ' + ago(o.since) : (o.modeField && tel[o.modeField.name] === 'auto' ? 'runs on its own program' : '');
      $('oi' + i).innerHTML = P.outputIcon(o.kind, !!on);
    });
    if (D.extra.length && $('moreRow')) $('moreRow').innerHTML = 'Also measures: ' + D.extra.map((f) => `${esc(P.pretty(f.name))} <b style="color:var(--fg)">${esc(fmt(tel[f.name], f))}${esc(f.unit ? ' ' + f.unit : '')}</b>`).join(' · ');
    // the board's own health
    const sys = D.an.system, rssi = tel.rssi != null ? tel.rssi : (D.dev && D.dev.rssi);
    if (rssi != null) {
      const bars = rssi > -60 ? 4 : rssi > -67 ? 3 : rssi > -75 ? 2 : 1;
      $('dBars').querySelectorAll('i').forEach((b, k) => b.classList.toggle('on', k < bars));
      $('dRssi').textContent = rssi + ' dBm';
    }
    void sys;
  }
  const pct = (x) => Math.max(0, Math.min(100, x * 100)).toFixed(1);
  function paintPacket(prev) {
    const tel = D.tel, keys = Object.keys(tel).filter((k) => !/^(sim_|test_|demo_|mock_|fake_)/.test(k)).slice(0, 12);
    $('packet').innerHTML = `<span class="t">${esc(new Date(D.ts).toLocaleTimeString('en-IN', { hour12: false }))} · message sent to the server</span><br>{<br>`
      + keys.map((k) => `&nbsp;&nbsp;<span class="k">"${esc(k)}"</span>: <span class="${prev && prev[k] !== undefined && prev[k] !== tel[k] ? 'chg' : 'v'}">${esc(JSON.stringify(tel[k]))}</span>`).join(',<br>') + '<br>}';
  }
  // one reading travelling through the device: sensors -> ESP32 -> Wi-Fi -> server -> this screen
  function animateReading(prev) {
    D.sensors.forEach((s, i) => pulse('ws' + i, i * 120, null));
    const led = document.getElementById('espLed'), ring = document.getElementById('cpuRing');
    setTimeout(() => {
      if (led) { led.setAttribute('fill', '#3ddc84'); setTimeout(() => led && led.setAttribute('fill', '#1b5e20'), 400); }
      if (ring) { ring.setAttribute('opacity', '1'); ring.animate([{ opacity: 1, r: 14 }, { opacity: 0, r: 34 }], { duration: 700 }); setTimeout(() => ring.setAttribute('opacity', '0'), 700); }
      pulse('wnet', 200, '#ff8a4c', () => { const c = $('cloud'); if (c) { c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); } paintPacket(prev); });
    }, 900 + D.sensors.length * 120);
  }
  function tick() {
    if (!D) return;
    if (D.ts) $('dAgo').textContent = ago(Date.parse(D.ts));
    if (D.dev && D.dev.online_since && D.status !== 'offline') $('dUp').textContent = fmtDur((Date.now() - Date.parse(D.dev.online_since)) / 1000);
    else $('dUp').textContent = '–';
  }
  function ago(t) { const s = Math.max(0, (Date.now() - t) / 1000); return s < 60 ? Math.round(s) + ' s ago' : s < 3600 ? Math.round(s / 60) + ' min ago' : s < 86400 ? Math.round(s / 3600) + ' h ago' : Math.round(s / 86400) + ' d ago'; }
  function fmtDur(s) { s = Math.round(s); return s < 60 ? s + ' s' : s < 3600 ? Math.round(s / 60) + ' min' : s < 86400 ? (s / 3600).toFixed(s < 36000 ? 1 : 0) + ' h' : Math.round(s / 86400) + ' days'; }

  async function events() {
    if (!D) return;
    try {
      const r = await get('events/' + D.id), id = D.id;
      if (!D || D.id !== id) return;
      $('feed').innerHTML = r.items.slice(0, 6).map((e) => `<li class="${esc(e.severity)}"><span>${esc(ago(Date.parse(e.ts)))}</span><b>${esc(e.message)}</b></li>`).join('') || '<li><span></span><b class="empty">Nothing unusual recently.</b></li>';
    } catch (e) { /* keep the last list */ }
  }
  async function history() {
    if (!D || !D.sensors) return;
    const id = D.id, fields = D.sensors.map((s) => s.fields.filter(P.num)[0]).filter(Boolean).slice(0, 4);
    for (const [i, f] of fields.entries()) {
      try {
        const r = await get(`history/${id}?field=${encodeURIComponent(f.name)}`);
        if (!D || D.id !== id) return;
        D.hist[f.name] = r.points || [];
        const si = D.sensors.findIndex((s) => s.fields.includes(f));
        spark($('sp' + si), D.hist[f.name], false);
        if (i === 0) { $('chartTitle').textContent = `${REAL ? 'Recent readings' : 'Last 24 hours'} · ${P.pretty(f.name)}${f.unit ? ' (' + f.unit + ')' : ''}`; spark($('chart'), D.hist[f.name], true, f); }
      } catch (e) { /* no history for this field */ }
    }
    if (!fields.length) $('chart').outerHTML = '<p class="empty">This device reports events rather than a measured value.</p>';
  }
  function spark(el, pts, big, f) {
    if (!el || !pts || pts.length < 2) return;
    const W = 300, H = big ? 100 : 30, xs = pts.map((p) => p.value).filter((v) => v != null);
    const lo = Math.min(...xs), hi = Math.max(...xs), sp = hi - lo || 1;
    const line = pts.filter((p) => p.value != null).map((p, i, a) => `${(i / (a.length - 1) * W).toFixed(1)},${(H - 4 - (p.value - lo) / sp * (H - 8)).toFixed(1)}`).join(' ');
    el.setAttribute('viewBox', `0 0 ${W} ${H}`);
    el.innerHTML = (big ? `<defs><linearGradient id="cg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ec5a29" stop-opacity=".35"/><stop offset="1" stop-color="#ec5a29" stop-opacity="0"/></linearGradient></defs>
      <polygon points="0,${H} ${line} ${W},${H}" fill="url(#cg)"/>
      <text x="4" y="12" font-size="9" fill="#9a958c" font-family="JetBrains Mono">${esc(fmt(hi))}</text><text x="4" y="${H - 3}" font-size="9" fill="#9a958c" font-family="JetBrains Mono">${esc(fmt(lo))}</text>` : '')
      + `<polyline points="${line}" fill="none" stroke="${big ? '#ff8a4c' : '#ec5a29'}" stroke-width="${big ? 1.6 : 1.4}" vector-effect="non-scaling-stroke"/>`;
  }

  // ---------------------------------------------------------------- navigation
  function show(view, backLabel) {
    S.view = view;
    if (view !== 'device') closeDevice();
    $('roomView').hidden = view !== 'room'; $('wallView').hidden = view !== 'wall'; $('deviceView').hidden = view !== 'device';
    $('back').hidden = view === 'room'; $('backLabel').textContent = backLabel || 'Room';
    $('hint').style.opacity = view === 'device' ? 0 : 1;
    $('hint').textContent = view === 'room' ? 'Touch a wall to step closer · touch any device to look inside' : view === 'wall' ? 'Touch a device to see inside it · swipe for the next wall' : '';
  }
  $('back').addEventListener('click', () => { if (S.view === 'device') openWall(S.wall); else { show('room'); renderRoom(); } });
  // swipe between walls
  let sx = null;
  $('wallView').addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  $('wallView').addEventListener('touchend', (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 120) openWall(S.wall + (dx < 0 ? 1 : -1)); });
  window.addEventListener('resize', () => { if (S.view === 'device') drawWires(); if (S.view === 'wall') openWall(S.wall); });

  // ---------------------------------------------------------------- idle tour: when nobody has touched the screen for a while
  const IDLE_MS = 90000;
  function touched() {
    S.lastTouch = Date.now();
    if (S.tour) { clearTimeout(S.tour); S.tour = null; }
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => window.addEventListener(ev, touched, { capture: true, passive: true }));
  function tourStep(n) {
    const walls = S.layout.walls, w = n % walls.length;
    openWall(w);
    S.tour = setTimeout(() => {
      const ids = wallIds(walls[w]).filter((id) => st(id) === 'online');
      const pick = ids.find((id) => /pump|valve|fan|aerator|heater|relay|siren|light/i.test(S.layout.devices[id].name)) || ids[Math.floor(Math.random() * ids.length)];
      if (pick) openDevice(pick);
      S.tour = setTimeout(() => tourStep(n + 1), 22000);
    }, 7000);
  }
  setInterval(() => { if (!S.tour && Date.now() - S.lastTouch > IDLE_MS) tourStep(Math.floor(Math.random() * 5)); }, 5000);

  function clock() { $('clock').textContent = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false }); }

  // ---------------------------------------------------------------- start
  (async function start() {
    clock(); setInterval(clock, 10000);
    try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {}); } catch (e) { /* not supported */ }
    for (;;) {
      try { S.layout = await (await fetch('layout.json', { cache: 'no-cache' })).json(); break; } catch (e) { await new Promise((r) => setTimeout(r, 3000)); }
    }
    $('kTotal').textContent = Object.keys(S.layout.devices).length;
    if (REAL) $('kAlarms').nextElementSibling.textContent = 'not answering';
    renderRoom();
    await pollWall();
    setInterval(pollWall, 5000);
    const q = new URLSearchParams(location.search);       // ?wall=1 or ?device=p2-1 open a view directly
    if (q.get('device') && S.layout.devices[q.get('device')]) {
      const id = q.get('device'); S.wall = Math.max(0, S.layout.walls.findIndex((w) => wallIds(w).includes(id))); openDevice(id);
    } else if (q.get('wall')) openWall(+q.get('wall'));
  })();
})();
