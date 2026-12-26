const $ = (id) => document.getElementById(id);
const KEY = 'tma02-activity-2';
const ltr = (s) => s.replace(/OH|-?\d+(?:\.\d+)?°?/g, (n) => `<bdi dir="ltr">${n}</bdi>`);
const put = (el, id, text) => { el.dataset.say = id; el.innerHTML = ltr(text); };
document.querySelectorAll('[data-say]').forEach((el) => { el.innerHTML = ltr(el.textContent); });

const LIQ = [
  { id: 'water', n: 'الماء', name: 'a2-28', mol: ['a2-35', 'في الماء ترتبط ذرة الأكسجين بذرتي هيدروجين، فتتكون روابط هيدروجينية قوية بين جزيئاته.'] },
  { id: 'ethanol', n: 'الإيثانول', name: 'a2-29', mol: ['a2-36', 'في الإيثانول مجموعة OH واحدة، فتتكون روابط هيدروجينية بين جزيئاته.'] },
  { id: 'acetone', n: 'الأسيتون', name: 'a2-30', mol: ['a2-37', 'ليس في الأسيتون مجموعة OH، فلا تتكون روابط هيدروجينية بين جزيئاته.'] },
];
const ERR_ORDER = ['a2-26', 'أقل درجة يجب ألا تزيد على درجة البداية.'];
const ERR_NUM = ['a2-42', 'لم أفهم الرقم. أعيدوا المحاولة أو استخدموا الأزرار.'];
const TIME_UP = 'انتهت الدقيقتان. سجّلوا أقل درجة.';
const MATCH = ['a2-31', 'توقعكم طابق القياس.'], MISS = ['a2-32', 'توقعكم لم يطابق القياس. ناقشوا السبب.'], TIE = ['a2-33', 'تساوت أعلى النتائج. أعيدوا القياس.'];

/* ── الحفظ في هذا المتصفح فقط. بطاقة السلامة تظهر في كل زيارة عمدًا. ── */
const blank = () => ({ guess: null, r: Object.fromEntries(LIQ.map((l) => [l.id, [null, null]])) });
const okNum = (x) => typeof x === 'number' && x >= -50 && x <= 110;
let st = blank();
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (LIQ.some((l) => l.id === s?.guess)) {
    st.guess = s.guess;
    LIQ.forEach((l) => [0, 1].forEach((k) => { const v = s.r?.[l.id]?.[k]; if (okNum(v)) st.r[l.id][k] = v; }));
  }
} catch { /* الحفظ غير متاح */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* الحفظ غير متاح */ } };

/* ── القراءة والسلامة ── */
Reader.onNote = (t) => { $('voiceNote').textContent = t; };
$('rate').onchange = () => Reader.setRate(+$('rate').value);
$('gate').onclick = () => {
  Reader.stop(); $('lab').hidden = false; $('gate').disabled = true; $('gate').textContent = '✓ سمعت وفهمت';
  resize(); $('s2').focus({ preventScroll: true }); $('s2').closest('section').scrollIntoView({ block: 'start' });
};

/* ── فهم الأرقام: 21.5 أو ٢١٫٥ أو «واحد وعشرون ونصف» ── */
const WORDS = {
  صفر: 0, واحد: 1, واحده: 1, احد: 1, احدي: 1, اثنان: 2, اثنين: 2, اثنتان: 2, اثنتين: 2, اثنا: 2, اثني: 2, ثنين: 2,
  ثلاث: 3, ثلاثه: 3, اربع: 4, اربعه: 4, خمس: 5, خمسه: 5, ست: 6, سته: 6, سبع: 7, سبعه: 7, ثمان: 8, ثماني: 8, ثمانيه: 8, تسع: 9, تسعه: 9,
  عشر: 10, عشره: 10, عشرون: 20, عشرين: 20, ثلاثون: 30, ثلاثين: 30, اربعون: 40, اربعين: 40, خمسون: 50, خمسين: 50,
  ستون: 60, ستين: 60, سبعون: 70, سبعين: 70, ثمانون: 80, ثمانين: 80, تسعون: 90, تسعين: 90, نصف: 0.5, نص: 0.5, ربع: 0.25,
};
function parseNum(raw) {
  const s = String(raw).replace(/[\u064B-\u0652\u0640]/g, '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[−–]/g, '-').replace(/(\d)\s*(?:[٫,،]|فاصله|نقطه)\s*(\d)/g, '$1.$2').trim();
  let neg = /(^|\s)(سالب|ناقص|تحت الصفر)/.test(s), v = null;
  const m = s.match(/-?\d+(?:\.\d+)?/g);
  if (m) {
    if (m.length > 1) return null;
    v = +m[0]; if (/ونصف|ونص(\s|$)/.test(s)) v += v < 0 ? -0.5 : 0.5;
  } else {
    const [whole, frac] = s.split(/\s(?:فاصله|نقطه)\s/);
    const sum = (t) => { let tot = null; for (const w of t.split(/\s+/)) { const x = WORDS[w] ?? WORDS[w.replace(/^و/, '')]; if (x !== undefined) tot = (tot ?? 0) + x; } return tot; };
    v = sum(whole);
    if (v !== null && frac) { const f = sum(frac); if (f === null) return null; v += f / (f < 10 ? 10 : 100); }
  }
  if (v === null) return null;
  if (neg && v > 0) v = -v;
  v = Math.round(v * 100) / 100;
  return okNum(v) ? v : null;
}

/* ── التوقع ── */
LIQ.forEach((l) => $('predict').insertAdjacentHTML('beforeend', `<label class="opt"><input type="radio" name="guess" value="${l.id}"><span>${l.n}</span></label>`));
$('predict').onchange = (e) => { st.guess = e.target.value; save(); paint(); };

/* ── القراءات ── */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
$('micNote').hidden = !SR;
LIQ.forEach((l) => {
  const f = document.createElement('fieldset'); f.className = 'liquid';
  f.innerHTML = `<legend>${l.n}</legend>` + ['درجة البداية', 'أقل درجة'].map((t, k) => `<div class="field" data-k="${k}"><label for="${l.id}${k}">${t} <bdi dir="ltr">°C</bdi></label>
    <div class="pad"><button type="button" data-d="-0.5" aria-label="أنقص ${t}، ${l.n}">−</button><input id="${l.id}${k}" inputmode="decimal" autocomplete="off"><button type="button" data-d="0.5" aria-label="زد ${t}، ${l.n}">+</button>${SR ? `<button type="button" class="ghost mic" aria-label="انطق ${t}، ${l.n}">🎤</button>` : ''}</div></div>`).join('');
  f.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const k = +b.closest('.field').dataset.k, r = st.r[l.id];
    if (b.classList.contains('mic')) return dictate(b, l.id, k);
    // أول ضغطة تبدأ من درجة معروفة: البداية المسجلة، أو 25
    const v = r[k] === null ? (k && r[0] !== null ? r[0] : 25) : Math.round((r[k] + +b.dataset.d) * 100) / 100;
    if (okNum(v)) setVal(l.id, k, v);
  });
  f.addEventListener('change', (e) => {
    const k = +e.target.closest('.field').dataset.k, raw = e.target.value.trim();
    if (!raw) return setVal(l.id, k, null);
    const v = parseNum(raw); if (v === null) { paint(); showErr(ERR_NUM); } else setVal(l.id, k, v);
  });
  $('readings').append(f);
});
function setVal(id, k, v) {
  const had = $('readErr').dataset.say === ERR_ORDER[0];
  st.r[id][k] = v; save(); paint();
  if (!had && $('readErr').dataset.say === ERR_ORDER[0]) Reader.play([ERR_ORDER[0]]);
}
function showErr(e) { if (e) put($('readErr'), ...e); else { $('readErr').textContent = ''; delete $('readErr').dataset.say; } }

let rec = null;
function dictate(btn, id, k) {
  if (rec) { rec.abort(); return; }
  Reader.stop(); showErr(null);
  let got = false, aborted = false;
  rec = new SR(); rec.lang = 'ar-SA'; rec.maxAlternatives = 5; rec.interimResults = false;
  rec.onresult = (e) => { for (const alt of e.results[0]) { const v = parseNum(alt.transcript); if (v !== null) { got = true; setVal(id, k, v); return; } } };
  rec.onerror = (e) => { aborted = e.error === 'aborted'; };
  rec.onend = () => { rec = null; btn.classList.remove('live'); if (!got && !aborted) { showErr(ERR_NUM); Reader.play([ERR_NUM[0]]); } };
  btn.classList.add('live');
  try { rec.start(); } catch { rec = null; btn.classList.remove('live'); showErr(ERR_NUM); }
}

function paint() {
  const any = LIQ.some((l) => st.r[l.id].some((v) => v !== null));
  document.querySelectorAll('input[name=guess]').forEach((r) => { r.checked = r.value === st.guess; r.disabled = any; }); // لا يتغير التوقع بعد بدء القياس
  $('needPredict').hidden = !!st.guess;
  document.querySelectorAll('.liquid').forEach((f) => { f.disabled = !st.guess; });
  LIQ.forEach((l) => [0, 1].forEach((k) => { $(l.id + k).value = st.r[l.id][k] ?? ''; }));
  const wrong = LIQ.some((l) => { const [a, b] = st.r[l.id]; return a !== null && b !== null && b > a; });
  showErr(wrong ? ERR_ORDER : null);
  const full = LIQ.every((l) => st.r[l.id].every((v) => v !== null));
  $('result').hidden = !full || wrong;
  if (!full || wrong) return;
  const rows = LIQ.map((l) => ({ l, d: Math.round((st.r[l.id][0] - st.r[l.id][1]) * 100) / 100 })).sort((a, b) => b.d - a.d);
  const max = rows[0].d || 1;
  $('rank').innerHTML = rows.map(({ l, d }) => `<li data-say="${l.name}"><div class="top"><span>${l.n}</span><span>الفرق <bdi dir="ltr">${d}°C</bdi></span></div><div class="meter"><i style="width:${(d / max) * 100}%"></i></div></li>`).join('');
  put($('verdict'), ...(rows[0].d === rows[1].d ? TIE : rows[0].l.id === st.guess ? MATCH : MISS));
}
$('sayRank').onclick = (e) => Reader.play(['a2-27', ...[...$('rank').children].map((li) => li.dataset.say), $('verdict').dataset.say], e.currentTarget);

/* ── مؤقت الدقيقتين ── */
let ends = 0, tick = null;
const clock = (s) => { $('clock').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const stopTimer = () => { clearInterval(tick); tick = null; $('timer').textContent = 'ابدأ الدقيقتين'; };
$('timer').onclick = () => {
  $('timeUp').textContent = '';
  if (tick) { stopTimer(); clock(120); return; }
  ends = Date.now() + 120000; clock(120); $('timer').textContent = 'أعد من البداية';
  tick = setInterval(() => {
    const left = Math.max(0, Math.ceil((ends - Date.now()) / 1000)); clock(left);
    if (!left) { stopTimer(); $('timeUp').textContent = TIME_UP; Reader.play(['a2-22']); }
  }, 250);
};

/* ── المعلم ── */
$('reveal').onclick = () => {
  const show = $('expected').hidden; $('expected').hidden = !show;
  $('reveal').setAttribute('aria-expanded', show); $('reveal').textContent = show ? 'أخفِ النتيجة المتوقعة' : 'أظهر النتيجة المتوقعة';
};
$('reset').onclick = () => { if (confirm('هل تمسح التوقع والقراءات؟')) { Reader.stop(); st = blank(); save(); paint(); } };

/* ── المجسمات: إحداثيات بالأنغستروم. b = [ذرة، ذرة، رتبة الرابطة]، و oh ذرات مجموعة OH ── */
const MOL = {
  water: { a: [['O', 0, 0, 0], ['H', 0.7575, -0.5865, 0], ['H', -0.7575, -0.5865, 0]], b: [[0, 1, 1], [0, 2, 1]], oh: [0, 1, 2], z: 1.7 },
  ethanol: {
    a: [['C', 1.1879, -0.3829, 0], ['C', 0, 0.5526, 0], ['O', -1.1867, -0.2472, 0], ['H', -1.9237, 0.385, 0], ['H', 2.0985, 0.2306, 0], ['H', 1.1184, -1.0093, 0.8869], ['H', 1.1184, -1.0093, -0.8869], ['H', -0.0227, 1.1812, 0.8852], ['H', -0.0227, 1.1812, -0.8852]],
    b: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 4, 1], [0, 5, 1], [0, 6, 1], [1, 7, 1], [1, 8, 1]], oh: [2, 3], z: 1.15,
  },
  acetone: {
    a: [['C', 0, 0, 0], ['O', 0, 1.22, 0], ['C', 1.29, -0.79, 0], ['C', -1.29, -0.79, 0], ['H', 2.136, -0.103, 0], ['H', 1.331, -1.418, 0.89], ['H', 1.331, -1.418, -0.89], ['H', -2.136, -0.103, 0], ['H', -1.331, -1.418, 0.89], ['H', -1.331, -1.418, -0.89]],
    b: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [2, 4, 1], [2, 5, 1], [2, 6, 1], [3, 7, 1], [3, 8, 1], [3, 9, 1]], oh: [], z: 1.1,
  },
};
const COLOR = { C: '#59646A', O: '#D8432E', H: '#F4F6F7' }, RAD = { C: 0.4, O: 0.38, H: 0.26 };
let renderer, scene, camera, group, ok3d = false, drag = null, resize = () => {};
let spin = !matchMedia('(prefers-reduced-motion:reduce)').matches;
try {
  const s = $('stage');
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  s.insertBefore(renderer.domElement, $('veil'));
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50); camera.position.set(0, 0, 7.6);
  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const d = new THREE.DirectionalLight(0xffffff, 0.8); d.position.set(3, 5, 6); scene.add(d);
  group = new THREE.Group(); scene.add(group); ok3d = true;
  resize = () => { const w = s.clientWidth, h = s.clientHeight; if (!w) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  addEventListener('resize', resize);
  s.addEventListener('pointerdown', (e) => { drag = [e.clientX, e.clientY]; spin = false; s.setPointerCapture(e.pointerId); });
  s.addEventListener('pointermove', (e) => { if (!drag) return; group.rotation.y += (e.clientX - drag[0]) * 0.01; group.rotation.x += (e.clientY - drag[1]) * 0.01; drag = [e.clientX, e.clientY]; });
  const end = () => { drag = null; }; s.addEventListener('pointerup', end); s.addEventListener('pointercancel', end);
  s.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: ['y', -0.2], ArrowRight: ['y', 0.2], ArrowUp: ['x', -0.2], ArrowDown: ['x', 0.2] }[e.key];
    if (k) { e.preventDefault(); spin = false; group.rotation[k[0]] += k[1]; }
  });
  (function loop() { requestAnimationFrame(loop); if ($('lab').hidden) return; if (spin) group.rotation.y += 0.006; renderer.render(scene, camera); })();
} catch { ok3d = false; $('veil').hidden = false; $('veil').textContent = 'تعذّر عرض المجسم على هذا الجهاز.'; }

function build(m) {
  if (!ok3d) return;
  group.children.slice().forEach((o) => { group.remove(o); o.geometry.dispose(); o.material.dispose(); });
  group.rotation.set(0.25, 0.4, 0); group.scale.setScalar(m.z);
  const up = new THREE.Vector3(0, 1, 0), P = m.a.map((x) => new THREE.Vector3(x[1], x[2], x[3]));
  const mid = P.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(P.length); P.forEach((p) => p.sub(mid));
  const add = (geo, o) => { const x = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.05, ...o })); group.add(x); return x; };
  m.a.forEach(([el], i) => {
    add(new THREE.SphereGeometry(RAD[el], 32, 32), { color: COLOR[el] }).position.copy(P[i]);
    if (m.oh.includes(i)) add(new THREE.SphereGeometry(RAD[el] + 0.13, 32, 32), { color: '#F2B705', transparent: true, opacity: 0.6, depthWrite: false, side: THREE.BackSide }).position.copy(P[i]);
  });
  m.b.forEach(([i, j, n]) => {
    const v = P[j].clone().sub(P[i]), gold = m.oh.includes(i) && m.oh.includes(j);
    (n === 2 ? [-0.1, 0.1] : [0]).forEach((dx) => {
      const c = add(new THREE.CylinderGeometry(n === 2 ? 0.055 : 0.08, n === 2 ? 0.055 : 0.08, v.length(), 16), { color: gold ? '#F2B705' : '#9AA7AB' });
      c.position.copy(P[i]).addScaledVector(v, 0.5); c.position.x += dx; c.quaternion.setFromUnitVectors(up, v.clone().normalize());
    });
  });
}
let mol = 0;
LIQ.forEach((l, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ghost'; b.textContent = l.n; b.onclick = () => showMol(i); $('mols').append(b);
});
function showMol(i) {
  Reader.stop(); mol = i; [...$('mols').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  put($('molText'), ...LIQ[i].mol); build(MOL[LIQ[i].id]);
}
$('sayMol').onclick = (e) => Reader.play([LIQ[mol].mol[0]], e.currentTarget);

showMol(0); paint();
