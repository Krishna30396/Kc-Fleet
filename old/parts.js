/* What is inside a device: sorts its telemetry fields into sensors, outputs and the board's own health, and draws each part.
   Every icon is a 100x100 SVG; f01 is the reading's position in its range (0..1), on = output switched on. */
(function () {
  const C = { ink: '#f2efe9', mut: '#6b675f', acc: '#ec5a29', acc2: '#ff8a4c', ok: '#3ddc84', blue: '#5aa9ff', cyan: '#4fd1c5', yel: '#ffd27a', red: '#ff4d4f' };
  const svg = (b) => `<svg viewBox="0 0 100 100" class="ico" xmlns="http://www.w3.org/2000/svg">${b}</svg>`;
  const clamp = (x) => Math.max(0, Math.min(1, isFinite(x) ? x : 0));

  // ---------------------------------------------------------------- sensor kinds (first match wins)
  const SENSORS = [
    ['health', /heart|bpm|spo2|pulse_|hrv|resp_rate/, 'Body signals'],
    ['gas', /co2|ppm|gas|voc|lpg|methane|ch4|nh3|ammonia|h2s|smoke|\bco_|_co\b|ozone|no2|so2|lel/, 'Gas / air sensor'],
    ['dust', /pm1|pm2|pm10|dust|aqi|particul/, 'Dust sensor'],
    ['water', /\bph\b|ph_|tds|turbid|_do_|^do_|oxygen|dissolved|conduct|\bec_|orp|chlorine|salin/, 'Water quality probe'],
    ['humidity', /humid|_rh\b|^rh_|moisture|wetness|dew/, 'Humidity / moisture'],
    ['temp', /temp|_c$|celsius|thermo/, 'Temperature'],
    ['pressure', /press|_pa$|kpa|_bar\b|mbar|vacuum/, 'Pressure'],
    ['gps', /_km$|km_|odometer|trip_dist|\blat|\blon|latitude|longitude/, 'GPS'],
    ['level', /level|depth|distance|dist_|range_cm|_cm$|_mm$|fill|tank|height|gap/, 'Level / distance'],
    ['flow', /flow|lpm|l_min|volume|litre|m3/, 'Flow'],
    ['power', /current|amp|_a$|volt|_v$|power|watt|_w$|kw|kwh|energy|_pf|power_factor|freq|hz|battery/, 'Electrical'],
    ['gps', /\blat\b|\blon\b|^lat|^lon|gps|speed|course|heading|alt_m|sats|satellites|hdop/, 'GPS'],
    ['motion', /vib|accel|tilt|pitch|roll|shock|_mg$|gyro|imu|knock|impact|rpm/, 'Motion / vibration'],
    ['light', /lux|light|irradi|_uv|uv_|solar_w|ldr|brightness/, 'Light sensor'],
    ['sound', /noise|sound|_db\b|dba|decibel|audio/, 'Sound level'],
    ['weight', /weight|_kg$|load_|mass|grams/, 'Load cell'],
    ['presence', /door|reed|pir|motion_|occup|presence|count|people|footfall|visitor|queue|person|intrus|tamper|open\b|_open$|closed/, 'Presence / contact'],
    ['tag', /rfid|uid|card|tag_|badge|nfc|scan/, 'Tag reader'],
  ];
  const OUTPUTS = [
    ['fan', /fan|aerator|blower|exhaust|ventilat|extract/, 'Fan'],
    ['pump', /pump|dosing|doser/, 'Pump'],
    ['valve', /valve|solenoid|tap_|sprinkler|drip/, 'Valve'],
    ['heater', /heat|warmer|defrost/, 'Heater'],
    ['siren', /siren|buzzer|alarm_out|horn|beacon|chime|hooter|alert_on/, 'Siren / buzzer'],
    ['light', /light|lamp|led|strobe|bulb|indicator/, 'Lights'],
    ['lock', /lock|bolt|latch|door_|gate|barrier|boom/, 'Lock / gate'],
    ['vent', /vent|damper|flap|shutter|louvre|curtain|shade|window/, 'Vent / damper'],
    ['motor', /motor|servo|feeder|conveyor|actuator|stepper|drive|cooler|compressor|chiller/, 'Motor'],
    ['relay', /relay|output|load_on|switch|socket|plug|power_on|supply_on/, 'Relay'],
  ];
  // the board's own health: shown with the ESP32, not as sensors
  const SYSTEM = /^(rssi|wifi_rssi|uptime\w*|heap|free_heap|status|state|mode|op_mode|auto_mode|fw|firmware|reset_reason|supply_v|battery_v|enclosure_\w+|cpu_\w+|chip_\w+|board_\w+|gps_fix|verdict|sim_\w*|test_\w*|demo_\w*|cal_\w*|calibrat\w*)$/;
  // counters, statistics and bookkeeping: shown in the message panel, not as sensors
  const STATS = /_today$|_count$|^count_|^n_|_total$|^total_|^(max|min|avg|peak|mean|last|prev)_|_(max|min|avg|peak|mean)$|_hours$|_days$|_s$|_ms$|_sec$|_version$|_age\w*$|samples|buffer|fps|boot|config|latched|warmed|_ok$|fault|error|_uid$|uid$|_id$|reason|alarm|interval|threshold|setpoint|_limit$|_target$|queue_len|_idx$|^seq|_seq$|^trips$|_events?$/;
  const HIDDEN = /^(sim_|test_|demo_|mock_|fake_)/;

  const PARTS = [   // catalogue module -> sensor kind(s)
    [/SHT3|SHT4|DHT|AM23|HTU|SI70|AHT/i, ['temp', 'humidity']], [/BME|BMP/i, ['pressure', 'temp', 'humidity']], [/DS18B20|MAX3186|MAX6675|thermocouple|PT100|NTC/i, ['temp']],
    [/MH-Z|SCD|CCS811|SGP|MQ-?\d|ENS160|ZE\d/i, ['gas']], [/PMS|SDS011|GP2Y|SPS30/i, ['dust']], [/PZEM|ACS7|SCT-?0|INA2|ZMPT|CT\b|current/i, ['power']],
    [/HX711|load cell/i, ['weight']], [/JSN|HC-SR|VL53|ultrason|TF-?Luna|radar level/i, ['level']], [/BH1750|TSL|VEML|LDR|pyrano|irradi/i, ['light']],
    [/MPU|ADXL|LIS3|BNO|SW-420|vibration|accelero/i, ['motion']], [/NEO-|GPS|L76|ATGM/i, ['gps']], [/PIR|LD2410|mmWave|RCWL|reed|IR break|door/i, ['presence']],
    [/MAX3010|pulse ox|AD8232/i, ['health']], [/INMP|MAX4466|sound|microphone/i, ['sound']], [/YF-S|flow/i, ['flow']], [/pH|TDS|turbid|DO probe|ORP|EC probe/i, ['water']],
    [/RC522|PN532|RFID|NFC/i, ['tag']], [/MPXV|pressure|BMP/i, ['pressure']], [/soil|capacitive moisture/i, ['humidity']],
  ];
  const PERIPH = /OLED|LCD|TFT|display|RTC|DS3231|SD card|microSD|LoRa|SX127|RS485|MAX485|SIM800|SIM7|A76|GSM|4G|relay|buzzer|siren|ESP32-CAM|camera|keypad|button|servo|motor driver|L298|TB6612|MOSFET|LED strip|WS2812/i;

  function kindOf(f, list) {
    const s = (f.name + ' ' + (f.description || '') + ' ' + (f.unit || '')).toLowerCase();
    for (const [k, rx, label] of list) if (rx.test(s)) return [k, label];
    return null;
  }
  const pretty = (n) => n.replace(/_(c|pct|v|a|w|kw|kwh|lpm|ppm|mm|cm|m|s|ms|kg|g|hz|db|deg|kmh|lux|pa|kpa)$/i, '').replace(/_/g, ' ').replace(/\b\w/, (m) => m.toUpperCase());

  /* manifest + catalogue info -> {sensors:[{kind,label,part,fields,gpio}], outputs:[{kind,label,field,modeField,cmd}], system:[fields], periph:[names]} */
  function analyse(manifest, info, commands) {
    const tel = (manifest && manifest.telemetry || []).filter((f) => !HIDDEN.test(f.name));
    const sensors = {}, outputs = [], system = [], used = new Set();
    const modeFields = tel.filter((f) => /_mode$/.test(f.name) && f.name !== 'op_mode');
    for (const f of tel) {
      if (/_mode$/.test(f.name) && f.name !== 'op_mode') continue;
      const contact = /door|window|lid|cover|hatch|drawer|cabinet|panel_open|tamper/.test(f.name);
      if (f.type === 'boolean' && !contact && /(_on|_open|_running|_active|_enabled|_engaged|_locked)$/.test(f.name)
          && !/alarm|sensor_ok|occupied|detected|expected|session|ct\d_open|fault|commanded|ignition|present/.test(f.name)) {
        const k = kindOf(f, OUTPUTS);
        if (k) {
          const base = f.name.replace(/_(on|open|running|active|enabled|engaged|locked|closed)$/, '');
          const mf = modeFields.find((m) => m.name.startsWith(base)) || null;
          outputs.push({ kind: k[0], label: f.description || pretty(base), field: f, modeField: mf });
          used.add(f.name); if (mf) used.add(mf.name);
          continue;
        }
      }
      if (SYSTEM.test(f.name) || STATS.test(f.name) || f.type === 'string') { system.push(f); continue; }
      const k = kindOf(f, SENSORS) || ['generic', f.description ? f.description.replace(/\s*\(.*\)$/, '') : pretty(f.name)];
      const key = k[0] === 'generic' ? 'g:' + f.name : k[0];
      (sensors[key] = sensors[key] || { kind: k[0], label: k[1], fields: [] }).fields.push(f);
    }
    // counting devices (traffic, weighbridge, tag readers) report mostly counters: show their main counters as the readings
    if (!Object.keys(sensors).length) {
      for (const f of tel.filter((x) => num(x) && !SYSTEM.test(x.name)).slice(0, 4)) {
        const k = kindOf(f, SENSORS) || ['generic', f.description ? f.description.replace(/\s*\(.*\)$/, '') : pretty(f.name)];
        sensors['g:' + f.name] = { kind: k[0], label: k[0] === 'generic' ? k[1] : k[1], fields: [f] };
        const ix = system.indexOf(f);
        if (ix >= 0) system.splice(ix, 1);
      }
    }
    // outputs that are commands without a state field (e.g. set_siren)
    for (const c of commands || []) {
      if (c.builtin) continue;
      const k = kindOf({ name: c.name, description: c.description }, OUTPUTS);
      if (k && !outputs.some((o) => o.kind === k[0])) outputs.push({ kind: k[0], label: c.description.replace(/^(Switch|Set|Turn) /, ''), field: null, cmd: c.name });
    }
    // part names from the catalogue's module list, and the pins the sketch uses
    const mods = String(info && info.modules || '').split(/\s*\+\s*/).filter((m) => m && !/^ESP32$/i.test(m));
    const extra = (info && info.parts) || [];
    const periph = [];
    // what a visitor cares about first; position and generic readings last
    const ORDER = ['temp', 'humidity', 'gas', 'dust', 'water', 'level', 'flow', 'power', 'pressure', 'light', 'sound', 'presence', 'weight', 'motion', 'health', 'tag', 'gps', 'generic'];
    const list = Object.values(sensors).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || b.fields.filter(num).length - a.fields.filter(num).length);
    for (const m of mods.concat(extra)) {
      const hit = PARTS.find(([rx]) => rx.test(m));
      const s = hit && list.find((x) => hit[1].includes(x.kind) && !x.part);
      if (s) s.part = m.replace(/\s*\(.*?\)\s*/g, ' ').trim();
      else if (PERIPH.test(m)) periph.push(m.replace(/\s*\(.*?\)\s*/g, ' ').trim());
    }
    const pins = (info && info.pins) || [];
    const takePin = (rx) => { const p = pins.find((p) => !p.taken && rx.test(p.name + ' ' + p.note)); if (p) { p.taken = true; return p.gpio; } return null; };
    const PINRX = { temp: /temp|ds18|one_?wire|ntc|therm/i, humidity: /dht|hum|soil|moist/i, gas: /gas|mq|co2|smoke|air/i, dust: /pms|dust|pm/i, water: /ph|tds|turb|do_|orp/i,
      pressure: /press|mpx/i, level: /trig|echo|level|ultra|dist/i, flow: /flow/i, power: /ct|curr|volt|pzem|adc/i, gps: /gps/i, motion: /vib|imu|sda|accel/i,
      light: /ldr|light|lux|sda/i, sound: /sound|mic|noise/i, weight: /hx|dout|load|sck/i, presence: /pir|reed|door|ir|radar|presence|count/i, tag: /rfid|ss|rst|nfc/i, generic: /sens|adc|in/i };
    for (const s of list) s.gpio = takePin(PINRX[s.kind] || /$^/);
    for (const o of outputs) o.gpio = takePin(new RegExp(o.kind + '|relay|out', 'i'));
    return { sensors: list, outputs, system, periph: Array.from(new Set(periph)).slice(0, 6) };
  }
  const num = (f) => f.type === 'number' || f.type === 'integer';

  // ---------------------------------------------------------------- icons
  function sensorIcon(kind, f01, live) {
    const v = clamp(f01);
    switch (kind) {
      case 'temp': {
        const h = 8 + v * 50;
        return svg(`<rect x="40" y="10" width="20" height="62" rx="10" fill="#1f232a" stroke="${C.mut}" stroke-width="3"/>
          <rect x="45" y="${68 - h}" width="10" height="${h}" rx="5" fill="${C.acc}"><animate attributeName="opacity" values="1;.7;1" dur="2s" repeatCount="indefinite"/></rect>
          <circle cx="50" cy="78" r="14" fill="${C.acc}" stroke="${C.mut}" stroke-width="3"/>
          <g stroke="${C.mut}" stroke-width="2">${[20, 32, 44, 56].map((y) => `<line x1="64" x2="72" y1="${y}" y2="${y}"/>`).join('')}</g>`);
      }
      case 'humidity':
        return svg(`<defs><clipPath id="dr"><path d="M50 10 C50 10 22 44 22 62 a28 28 0 0 0 56 0 C78 44 50 10 50 10z"/></clipPath></defs>
          <path d="M50 10 C50 10 22 44 22 62 a28 28 0 0 0 56 0 C78 44 50 10 50 10z" fill="#1f232a" stroke="${C.blue}" stroke-width="3"/>
          <g clip-path="url(#dr)"><rect x="18" y="${90 - v * 80}" width="64" height="90" fill="${C.blue}" opacity=".75"/>
          <path d="M18 ${90 - v * 80} q8 -5 16 0 t16 0 t16 0 t16 0" fill="none" stroke="#bfe0ff" stroke-width="2" class="flow"/></g>`);
      case 'gas': case 'dust':
        return svg(`<path d="M28 70 a16 16 0 0 1 4-31 a20 20 0 0 1 38-4 a15 15 0 0 1 4 35z" fill="#1f232a" stroke="${kind === 'gas' ? C.cyan : C.yel}" stroke-width="3"/>
          ${[30, 44, 58, 70].map((x, i) => `<circle cx="${x}" cy="62" r="${2.5 + v * 3}" fill="${kind === 'gas' ? C.cyan : C.yel}" class="rise" style="animation-delay:${i * .35}s"/>`).join('')}`);
      case 'water':
        return svg(`<path d="M30 16 h40 M36 16 v22 L20 80 a6 6 0 0 0 6 8 h48 a6 6 0 0 0 6 -8 L64 38 v-22" fill="#1f232a" stroke="${C.cyan}" stroke-width="3"/>
          <path d="M26 66 h48 L80 80 a6 6 0 0 1 -6 8 H26 a6 6 0 0 1 -6 -8z" fill="${C.cyan}" opacity="${.35 + v * .5}"/>
          ${[40, 52, 60].map((x, i) => `<circle cx="${x}" cy="76" r="2.5" fill="#d9fffb" class="rise" style="animation-delay:${i * .5}s"/>`).join('')}`);
      case 'pressure': case 'generic': case 'sound': {
        const a = Math.PI * (0.8 + v * 1.4), x = 50 + 30 * Math.cos(a), y = 58 + 30 * Math.sin(a);
        const col = kind === 'sound' ? C.yel : C.acc2;
        return svg(`<path d="M22 72 A32 32 0 1 1 78 72" fill="none" stroke="#2b2f36" stroke-width="9" stroke-linecap="round"/>
          <path d="M22 72 A32 32 0 ${v > .62 ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${col}" stroke-width="9" stroke-linecap="round"/>
          <line x1="50" y1="58" x2="${(50 + 22 * Math.cos(a)).toFixed(1)}" y2="${(58 + 22 * Math.sin(a)).toFixed(1)}" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
          <circle cx="50" cy="58" r="6" fill="${C.ink}"/>`);
      }
      case 'level':
        return svg(`<rect x="24" y="14" width="52" height="74" rx="6" fill="#1f232a" stroke="${C.mut}" stroke-width="3"/>
          <rect x="27" y="${85 - v * 68}" width="46" height="${v * 68}" fill="${C.blue}" opacity=".7"/>
          <path d="M27 ${85 - v * 68} q6 -4 11 0 t12 0 t12 0 t11 0" fill="none" stroke="#bfe0ff" stroke-width="2" class="flow"/>
          <g class="waves" stroke="${C.acc2}" stroke-width="2.5" fill="none"><path d="M40 8 q10 -6 20 0"/><path d="M36 4 q14 -8 28 0"/><path d="M44 12 q6 -3 12 0"/></g>`);
      case 'flow':
        return svg(`<rect x="8" y="38" width="84" height="24" rx="4" fill="#1f232a" stroke="${C.mut}" stroke-width="3"/>
          <line x1="12" y1="50" x2="88" y2="50" stroke="${C.blue}" stroke-width="8" class="${v > .02 ? 'flow' : ''}" stroke-linecap="round"/>
          <circle cx="50" cy="50" r="16" fill="#1f232a" stroke="${C.blue}" stroke-width="3"/>
          <g class="spin ${v > .02 ? '' : 'paused'}" style="${v > .02 ? '' : 'animation:none'}"><path d="M50 38 v24 M38 50 h24" stroke="${C.blue}" stroke-width="4"/></g>`);
      case 'power':
        return svg(`<circle cx="50" cy="50" r="36" fill="#1f232a" stroke="${C.yel}" stroke-width="3"/>
          <path d="M55 16 L32 54 h16 L44 84 L68 44 H52z" fill="${C.yel}" class="pulse"/>`);
      case 'gps':
        return svg(`<circle cx="50" cy="50" r="38" fill="#1f232a" stroke="${C.mut}" stroke-width="2"/>
          <path d="M14 50 h72 M50 12 v76" stroke="#2b2f36" stroke-width="2"/><ellipse cx="50" cy="50" rx="18" ry="38" fill="none" stroke="#2b2f36" stroke-width="2"/>
          <path d="M50 24 a12 12 0 0 1 12 12 c0 10 -12 22 -12 22 s-12 -12 -12 -22 a12 12 0 0 1 12 -12z" fill="${C.acc}" class="beat"/><circle cx="50" cy="36" r="4" fill="#1f232a"/>`);
      case 'motion': {
        const amp = 4 + v * 16;
        return svg(`<rect x="10" y="20" width="80" height="60" rx="8" fill="#1f232a" stroke="${C.mut}" stroke-width="3"/>
          <polyline points="${Array.from({ length: 17 }, (_, i) => `${14 + i * 4.5},${50 + (i % 2 ? -amp : amp) * Math.sin(i / 2.4)}`).join(' ')}" fill="none" stroke="${C.acc2}" stroke-width="3" class="flow"/>`);
      }
      case 'light':
        return svg(`<circle cx="50" cy="50" r="${14 + v * 6}" fill="${C.yel}" opacity="${.5 + v * .5}"/>
          <g stroke="${C.yel}" stroke-width="4" stroke-linecap="round" class="spin slow">${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<line x1="${50 + 26 * Math.cos(a)}" y1="${50 + 26 * Math.sin(a)}" x2="${50 + 36 * Math.cos(a)}" y2="${50 + 36 * Math.sin(a)}"/>`; }).join('')}</g>`);
      case 'weight':
        return svg(`<path d="M20 70 h60 l-8 16 H28z" fill="#1f232a" stroke="${C.mut}" stroke-width="3"/>
          <rect x="34" y="${44 + (1 - v) * 10}" width="32" height="${16 + v * 10}" rx="3" fill="${C.acc2}"/>
          <line x1="16" y1="70" x2="84" y2="70" stroke="${C.ink}" stroke-width="4"/>`);
      case 'presence':
        return svg(`<circle cx="50" cy="50" r="38" fill="#1f232a" stroke="${C.mut}" stroke-width="2"/><circle cx="50" cy="50" r="24" fill="none" stroke="#2b2f36" stroke-width="2"/>
          <path d="M50 50 L50 12 A38 38 0 0 1 82 30z" fill="${C.ok}" opacity=".35" class="sweep"/>
          <circle cx="${62}" cy="${38}" r="${live ? 5 : 0}" fill="${C.ok}" class="pulse"/>`);
      case 'health':
        return svg(`<path d="M50 84 C20 62 10 46 18 30 a16 16 0 0 1 32 -2 a16 16 0 0 1 32 2 C90 46 80 62 50 84z" fill="${C.red}" class="beat"/>
          <polyline points="20,52 36,52 42,40 50,64 56,48 80,48" fill="none" stroke="#fff" stroke-width="3"/>`);
      case 'tag':
        return svg(`<rect x="20" y="28" width="60" height="40" rx="6" fill="#1f232a" stroke="${C.acc2}" stroke-width="3"/><rect x="28" y="38" width="14" height="10" rx="2" fill="${C.yel}"/>
          <g class="waves" stroke="${C.acc2}" stroke-width="3" fill="none"><path d="M64 20 q8 8 0 16"/><path d="M70 14 q12 14 0 28"/><path d="M76 8 q16 20 0 40"/></g>`);
    }
    return sensorIcon('generic', f01, live);
  }

  function outputIcon(kind, on) {
    const cls = on ? '' : 'off-state';
    const col = on ? C.ok : C.mut;
    switch (kind) {
      case 'fan':
        return svg(`<g class="${cls}"><circle cx="50" cy="50" r="40" fill="#1f232a" stroke="${col}" stroke-width="3"/>
          <g class="spin">${[0, 120, 240].map((a) => `<path d="M50 50 C44 30 50 14 62 16 C70 28 60 42 50 50z" fill="${col}" transform="rotate(${a} 50 50)"/>`).join('')}</g>
          <circle cx="50" cy="50" r="6" fill="${C.ink}"/></g>`);
      case 'pump':
        return svg(`<g class="${cls}"><rect x="6" y="60" width="30" height="10" fill="${on ? C.blue : '#2b2f36'}" class="${on ? 'flow' : ''}"/><rect x="64" y="30" width="30" height="10" fill="${on ? C.blue : '#2b2f36'}"/>
          <circle cx="50" cy="50" r="26" fill="#1f232a" stroke="${col}" stroke-width="3"/>
          <g class="spin">${[0, 60, 120, 180, 240, 300].map((a) => `<line x1="50" y1="50" x2="50" y2="30" stroke="${col}" stroke-width="4" transform="rotate(${a} 50 50)"/>`).join('')}</g></g>`);
      case 'valve':
        return svg(`<g class="${cls}"><rect x="6" y="56" width="88" height="14" fill="#1f232a" stroke="${C.mut}" stroke-width="2"/>
          ${on ? `<line x1="8" y1="63" x2="92" y2="63" stroke="${C.blue}" stroke-width="6" class="flow"/>` : ''}
          <path d="M34 46 L66 80 V46 L34 80z" fill="#1f232a" stroke="${col}" stroke-width="3"/><line x1="50" y1="63" x2="50" y2="28" stroke="${col}" stroke-width="4"/>
          <rect x="${on ? 36 : 44}" y="20" width="${on ? 28 : 12}" height="8" rx="3" fill="${col}"/></g>`);
      case 'heater':
        return svg(`<g class="${cls}"><rect x="16" y="66" width="68" height="16" rx="4" fill="${on ? C.acc : '#2b2f36'}"/>
          ${[30, 50, 70].map((x, i) => `<path d="M${x} 60 q-6 -8 0 -16 q6 -8 0 -16" fill="none" stroke="${on ? C.acc2 : C.mut}" stroke-width="3" class="${on ? 'rise' : ''}" style="animation-delay:${i * .3}s"/>`).join('')}</g>`);
      case 'siren':
        return svg(`<g class="${cls}"><path d="M20 40 h14 l20 -16 v52 l-20 -16 h-14z" fill="#1f232a" stroke="${on ? C.red : C.mut}" stroke-width="3"/>
          <g class="waves" stroke="${C.red}" stroke-width="4" fill="none"><path d="M62 38 q8 12 0 24"/><path d="M70 30 q14 20 0 40"/><path d="M78 22 q20 28 0 56"/></g></g>`);
      case 'light':
        return svg(`<g class="${cls}">${on ? `<circle cx="50" cy="42" r="34" fill="${C.yel}" opacity=".18" class="pulse"/>` : ''}
          <path d="M50 14 a24 24 0 0 1 14 44 v10 h-28 v-10 a24 24 0 0 1 14 -44z" fill="${on ? C.yel : '#1f232a'}" stroke="${on ? C.yel : C.mut}" stroke-width="3"/>
          <rect x="38" y="72" width="24" height="10" rx="3" fill="${C.mut}"/></g>`);
      case 'lock':
        return svg(`<g class="${cls}"><rect x="22" y="44" width="56" height="42" rx="6" fill="#1f232a" stroke="${col}" stroke-width="3"/>
          <path d="M34 44 v-12 a16 16 0 0 1 32 0 ${on ? 'v12' : 'v-4'}" fill="none" stroke="${col}" stroke-width="5"/><circle cx="50" cy="64" r="5" fill="${col}"/></g>`);
      case 'vent':
        return svg(`<g class="${cls}"><rect x="14" y="14" width="72" height="72" rx="6" fill="#1f232a" stroke="${C.mut}" stroke-width="3"/>
          ${[30, 50, 70].map((y) => `<rect x="20" y="${y - 4}" width="60" height="8" rx="2" fill="${col}" transform="rotate(${on ? -35 : 0} 50 ${y})" style="transition:transform .8s"/>`).join('')}</g>`);
      case 'motor':
        return svg(`<g class="${cls}"><circle cx="50" cy="50" r="22" fill="#1f232a" stroke="${col}" stroke-width="3"/>
          <g class="spin">${Array.from({ length: 8 }, (_, i) => `<rect x="46" y="18" width="8" height="12" rx="2" fill="${col}" transform="rotate(${i * 45} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="8" fill="${col}"/></g></g>`);
    }
    return svg(`<g class="${cls}"><rect x="20" y="22" width="60" height="56" rx="6" fill="#1f232a" stroke="${C.mut}" stroke-width="3"/>
      <circle cx="34" cy="62" r="4" fill="${C.ink}"/><circle cx="66" cy="62" r="4" fill="${C.ink}"/>
      <line x1="34" y1="62" x2="${on ? 66 : 60}" y2="${on ? 62 : 42}" stroke="${col}" stroke-width="5" stroke-linecap="round" style="transition:all .3s"/>
      <rect x="40" y="30" width="20" height="8" rx="2" fill="${on ? C.ok : '#2b2f36'}"/></g>`);
  }

  // ---------------------------------------------------------------- the ESP32 DevKit V1 (30 pin), as on the soldering diagrams
  const LEFT = ['EN', 'VP', 'VN', 'D34', 'D35', 'D32', 'D33', 'D25', 'D26', 'D27', 'D14', 'D12', 'D13', 'GND', 'VIN'];
  const RIGHT = ['D23', 'D22', 'TX0', 'RX0', 'D21', 'D19', 'D18', 'D5', 'TX2', 'RX2', 'D4', 'D2', 'D15', 'GND', '3V3'];
  const GPIO_NAME = { 36: 'VP', 39: 'VN', 1: 'TX0', 3: 'RX0', 17: 'TX2', 16: 'RX2' };
  const pinLabel = (g) => GPIO_NAME[g] || 'D' + g;
  function esp32(usedPins) {
    const W = 240, H = 420, top = 92, step = 21;
    const pin = (side, i, name) => {
      const x = side ? W - 14 : 14, y = top + i * step, used = usedPins.has(name);
      return `<g><circle cx="${x}" cy="${y}" r="5.5" fill="${used ? C.acc : '#c9a548'}" stroke="#1a1a1a" stroke-width="1.5" ${used ? 'class="pulse"' : ''} id="pin-${side ? 'R' : 'L'}-${name}"/>
        <text x="${side ? x - 12 : x + 12}" y="${y + 4}" font-size="11" font-family="JetBrains Mono, monospace" fill="${used ? C.acc2 : '#9aa3ad'}" text-anchor="${side ? 'end' : 'start'}">${name}</text></g>`;
    };
    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" id="espSvg">
      <rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="#121a24" stroke="#2c3a4a" stroke-width="2"/>
      <rect x="58" y="10" width="124" height="150" rx="6" fill="#c3c7cc" stroke="#8b9096" stroke-width="2"/>
      <rect x="66" y="16" width="108" height="26" fill="#b0b5bb"/>
      <path d="M72 20 h10 v16 h10 v-16 h10 v16 h10 v-16 h10 v16 h10 v-16 h10 v16 h10" fill="none" stroke="#7d838a" stroke-width="2.5"/>
      <text x="120" y="78" font-size="13" font-weight="700" font-family="Inter Tight, sans-serif" fill="#2a2e33" text-anchor="middle">ESP32-WROOM-32</text>
      <text x="120" y="96" font-size="10" font-family="JetBrains Mono, monospace" fill="#4a4f55" text-anchor="middle">Wi-Fi + Bluetooth</text>
      <g id="cpu"><rect x="96" y="108" width="48" height="40" rx="4" fill="#25282c"/><circle cx="120" cy="128" r="22" fill="none" stroke="${C.acc2}" stroke-width="2" opacity="0" id="cpuRing"/></g>
      ${LEFT.map((n, i) => pin(0, i, n)).join('')}${RIGHT.map((n, i) => pin(1, i, n)).join('')}
      <rect x="92" y="372" width="56" height="34" rx="4" fill="#9aa0a6" stroke="#6b7177"/><text x="120" y="394" font-size="10" font-family="JetBrains Mono" fill="#25282c" text-anchor="middle">USB</text>
      <rect x="40" y="378" width="30" height="20" rx="3" fill="#25282c"/><text x="55" y="392" font-size="8" fill="#9aa3ad" text-anchor="middle" font-family="JetBrains Mono">EN</text>
      <rect x="170" y="378" width="30" height="20" rx="3" fill="#25282c"/><text x="185" y="392" font-size="8" fill="#9aa3ad" text-anchor="middle" font-family="JetBrains Mono">BOOT</text>
      <circle cx="160" cy="352" r="6" fill="#1b5e20" id="espLed"/><text x="172" y="356" font-size="9" fill="#9aa3ad" font-family="JetBrains Mono">LED</text>
      <circle cx="80" cy="352" r="6" fill="${C.red}" opacity=".9" id="espPwr"/><text x="92" y="356" font-size="9" fill="#9aa3ad" font-family="JetBrains Mono">PWR</text>
    </svg>`;
  }
  // free pins to draw a wire to when the sketch's pin is not known (drawn without a GPIO label)
  const FREE_L = ['D34', 'D35', 'D32', 'D33', 'D25', 'D26', 'D27', 'D14', 'D13', 'D12'];
  const FREE_R = ['D23', 'D19', 'D18', 'D5', 'D4', 'D15', 'D2', 'D22', 'D21'];
  const sideOf = (name) => (RIGHT.includes(name) ? 'R' : 'L');

  // a yes/no reading: a lamp that lights (amber when it is a warning)
  function flagIcon(on, lv) {
    const col = !on ? '#2b2f36' : lv === 'crit' ? C.red : lv === 'warn' ? '#ffb020' : C.ok;
    return svg(`<circle cx="50" cy="50" r="36" fill="#1f232a" stroke="${C.mut}" stroke-width="3"/>
      ${on ? `<circle cx="50" cy="50" r="34" fill="${col}" opacity=".2" class="pulse"/>` : ''}<circle cx="50" cy="50" r="18" fill="${col}"/>`);
  }

  window.Parts = { analyse, sensorIcon, outputIcon, flagIcon, esp32, pinLabel, FREE_L, FREE_R, sideOf, pretty, num };
})();
