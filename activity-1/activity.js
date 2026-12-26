const $ = (id) => document.getElementById(id);
const KEY = 'tma02-activity-1';
const ltr = (s) => s.replace(/\d+(?:\.\d+)?°?/g, (n) => `<bdi dir="ltr">${n}</bdi>`);

/* ── البيانات ── */
const T = 1 / Math.sqrt(3);
const EL = { C: '#59646A', O: '#D8432E', H: '#F4F6F7', N: '#2F62C9', B: '#E79AA8', F: '#7BC043', S: '#E6C229' };
const SHAPES = [
  ['linear', 'خطي', '<circle cx="6" cy="18" r="5"/><circle cx="22" cy="18" r="5"/><circle cx="38" cy="18" r="5"/><path d="M6 18H38" fill="none" stroke-width="2"/>'],
  ['planar', 'مثلث مستوٍ', '<circle cx="22" cy="20" r="5"/><circle cx="22" cy="5" r="4"/><circle cx="7" cy="30" r="4"/><circle cx="37" cy="30" r="4"/><path d="M22 20V5M22 20L7 30M22 20L37 30" fill="none" stroke-width="2"/>'],
  ['tetra', 'رباعي الأوجه', '<circle cx="22" cy="18" r="5"/><circle cx="22" cy="4" r="4"/><circle cx="6" cy="28" r="4"/><circle cx="38" cy="28" r="4"/><circle cx="24" cy="32" r="4"/><path d="M22 18V4M22 18L6 28M22 18L38 28M22 18L24 32" fill="none" stroke-width="2"/>'],
  ['pyramid', 'هرم ثلاثي', '<circle cx="22" cy="10" r="5"/><circle cx="6" cy="28" r="4"/><circle cx="38" cy="28" r="4"/><circle cx="22" cy="32" r="4"/><path d="M22 10L6 28M22 10L38 28M22 10V32" fill="none" stroke-width="2"/>'],
  ['bent', 'منحنٍ', '<circle cx="22" cy="10" r="5"/><circle cx="7" cy="28" r="4"/><circle cx="37" cy="28" r="4"/><path d="M22 10L7 28M22 10L37 28" fill="none" stroke-width="2"/>'],
  ['octa', 'ثماني الأوجه', '<circle cx="22" cy="18" r="5"/><circle cx="22" cy="4" r="3.5"/><circle cx="22" cy="32" r="3.5"/><circle cx="5" cy="18" r="3.5"/><circle cx="39" cy="18" r="3.5"/><circle cx="12" cy="27" r="3.5"/><circle cx="32" cy="9" r="3.5"/><path d="M22 4V32M5 18H39M12 27L32 9" fill="none" stroke-width="2"/>'],
];
const ANGLES = ['180', '120', '109.5', '107', '104.5', '90'];
// b اتجاهات الروابط، و l اتجاهات الأزواج الحرة. زوايا NH₃ و H₂O محسوبة: 107° و 104.5°.
const MOL = [
  { f: 'CO₂', n: 'ثاني أكسيد الكربون', c: 'C', o: 'O', b: [[1, 0, 0], [-1, 0, 0]], l: [], shape: 'linear', angle: '180', pairs: ['a1-22', 'ثاني أكسيد الكربون. حول الذرة المركزية زوجان رابطان، ولا زوج حر.'], why: ['a1-13', 'شكل ثاني أكسيد الكربون خطي، والزاوية 180°. حول الكربون مجموعتان من الإلكترونات ولا زوج حر، فتبتعدان إلى جهتين متقابلتين.'] },
  { f: 'BF₃', n: 'ثلاثي فلوريد البورون', c: 'B', o: 'F', b: [[0, 1, 0], [0.866, -0.5, 0], [-0.866, -0.5, 0]], l: [], shape: 'planar', angle: '120', pairs: ['a1-23', 'ثلاثي فلوريد البورون. حول الذرة المركزية ثلاثة أزواج رابطة، ولا زوج حر.'], why: ['a1-14', 'شكل ثلاثي فلوريد البورون مثلث مستوٍ، والزاوية 120°. ثلاثة أزواج رابطة ولا زوج حر، فتتوزع في مستوى واحد على رؤوس مثلث.'] },
  { f: 'CH₄', n: 'الميثان', c: 'C', o: 'H', b: [[T, T, T], [T, -T, -T], [-T, T, -T], [-T, -T, T]], l: [], shape: 'tetra', angle: '109.5', pairs: ['a1-24', 'الميثان. حول الذرة المركزية أربعة أزواج رابطة، ولا زوج حر.'], why: ['a1-15', 'شكل الميثان رباعي الأوجه، والزاوية 109.5°. أربعة أزواج رابطة ولا زوج حر، فتتجه إلى رؤوس رباعي الأوجه.'] },
  { f: 'NH₃', n: 'الأمونيا', c: 'N', o: 'H', b: [[0.9282, -0.3721, 0], [-0.4641, -0.3721, 0.8039], [-0.4641, -0.3721, -0.8039]], l: [[0, 1, 0]], shape: 'pyramid', angle: '107', pairs: ['a1-25', 'الأمونيا. حول الذرة المركزية ثلاثة أزواج رابطة، وزوج حر واحد.'], why: ['a1-16', 'شكل الأمونيا هرم ثلاثي، والزاوية 107°. ثلاثة أزواج رابطة وزوج حر واحد. الزوج الحر يدفع الروابط فتضيق الزاوية.'] },
  { f: 'H₂O', n: 'الماء', c: 'O', o: 'H', b: [[0.7907, -0.6122, 0], [-0.7907, -0.6122, 0]], l: [[0, 0.5774, 0.8165], [0, 0.5774, -0.8165]], shape: 'bent', angle: '104.5', pairs: ['a1-26', 'الماء. حول الذرة المركزية زوجان رابطان، وزوجان حرّان.'], why: ['a1-17', 'شكل الماء منحنٍ، والزاوية 104.5°. زوجان رابطان وزوجان حرّان. الزوجان الحرّان يدفعان الرابطتين فتضيق الزاوية أكثر.'] },
  { f: 'SF₆', n: 'سداسي فلوريد الكبريت', c: 'S', o: 'F', b: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], l: [], shape: 'octa', angle: '90', pairs: ['a1-27', 'سداسي فلوريد الكبريت. حول الذرة المركزية ستة أزواج رابطة، ولا زوج حر.'], why: ['a1-18', 'شكل سداسي فلوريد الكبريت ثماني الأوجه، والزاوية 90°. ستة أزواج رابطة ولا زوج حر، فتتجه إلى ستة اتجاهات متعامدة.'] },
];
const VERDICT = {
  ok: ['a1-33', 'توقعك صحيح.'],
  shape: ['a1-34', 'الشكل صحيح، والزاوية تحتاج مراجعة.'],
  angle: ['a1-35', 'الزاوية صحيحة، والشكل يحتاج مراجعة.'],
  none: ['a1-36', 'ليس بعد. انظر إلى المجسم وقارنه بتوقعك.'],
};
const NEED = 'اختر الشكل والزاوية أولًا.';
const put = (el, [id, text]) => { el.dataset.say = id; el.innerHTML = ltr(text); };

/* ── التقدم في هذا المتصفح فقط ── */
let cur = 0, done = {}, revealed = false;
try {
  const saved = JSON.parse(localStorage.getItem(KEY)) || {};
  MOL.forEach((m) => { if (typeof saved[m.f] === 'boolean') done[m.f] = saved[m.f]; });
} catch { /* الحفظ غير متاح */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch { /* الحفظ غير متاح */ } };

/* ── القراءة ── */
Reader.onNote = (t) => { $('voiceNote').textContent = t; };
$('stop').onclick = () => Reader.stop();
$('rate').onchange = () => Reader.setRate(+$('rate').value);
$('sayPairs').onclick = (e) => Reader.play([MOL[cur].pairs[0]], e.currentTarget);
$('sayResult').onclick = (e) => Reader.play([$('verdict').dataset.say, $('why').dataset.say], e.currentTarget);

/* ── الواجهة ── */
MOL.forEach((m, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'chip'; b.onclick = () => select(i);
  b.innerHTML = `<b><bdi dir="ltr">${m.f}</bdi></b><span>${m.n}</span><small></small>`;
  $('chips').append(b);
});
SHAPES.forEach(([v, t, svg]) => $('shapeOpts').insertAdjacentHTML('beforeend',
  `<label class="opt"><input type="radio" name="shape" value="${v}"><svg viewBox="0 0 44 36" aria-hidden="true">${svg}</svg><span>${t}</span></label>`));
ANGLES.forEach((a) => $('angleOpts').insertAdjacentHTML('beforeend',
  `<label class="opt"><input type="radio" name="angle" value="${a}"><bdi dir="ltr"><b>${a}°</b></bdi></label>`));

function select(i) {
  Reader.stop(); cur = i; revealed = false;
  const m = MOL[i];
  [...$('chips').children].forEach((c, k) => c.setAttribute('aria-pressed', k === i));
  $('formula').textContent = m.f; put($('pairs'), m.pairs);
  document.querySelectorAll('input[type=radio]').forEach((r) => { r.checked = false; r.disabled = false; });
  $('veil').hidden = false; $('result').className = ''; $('needPick').textContent = '';
  delete $('verdict').dataset.say; $('verdict').textContent = 'نتيجتك تظهر هنا.';
  delete $('why').dataset.say; $('why').textContent = '';
  $('sayResult').disabled = $('next').disabled = true; $('check').disabled = false;
  build(m);
}
$('check').onclick = () => {
  const s = document.querySelector('input[name=shape]:checked'), a = document.querySelector('input[name=angle]:checked');
  if (!s || !a) { $('needPick').textContent = NEED; Reader.play(['a1-30']); return; }
  $('needPick').textContent = '';
  const m = MOL[cur], okS = s.value === m.shape, okA = a.value === m.angle, ok = okS && okA;
  if (!(m.f in done)) { done[m.f] = ok; save(); } // المحاولة الأولى فقط تُحسب
  revealed = true; $('veil').hidden = ok3d; $('check').disabled = true;
  document.querySelectorAll('input[type=radio]').forEach((r) => { r.disabled = true; });
  $('result').className = ok ? 'ok' : 'no';
  put($('verdict'), VERDICT[ok ? 'ok' : okS ? 'shape' : okA ? 'angle' : 'none']); put($('why'), m.why);
  $('sayResult').disabled = $('next').disabled = false;
  paint(); $('stage').scrollIntoView({ block: 'start' }); $('sayResult').focus({ preventScroll: true });
};
$('next').onclick = () => { select((cur + 1) % MOL.length); $('s2').scrollIntoView({ block: 'start' }); $('chips').children[cur].focus({ preventScroll: true }); };
$('reset').onclick = () => { if (confirm('هل تمسح نتائجك وتبدأ من جديد؟')) { done = {}; save(); paint(); select(0); } };

function paint() {
  const n = Object.values(done).filter(Boolean).length;
  $('scoreText').innerHTML = ltr(`توقعات صحيحة: ${n} من 6`);
  $('goal').innerHTML = n >= 5 ? '✓ بلغت الهدف' : ltr('الهدف: 5');
  $('scoreFill').style.width = (n / 6) * 100 + '%';
  MOL.forEach((m, i) => {
    const c = $('chips').children[i], sm = c.querySelector('small');
    c.classList.remove('ok', 'no'); sm.textContent = 'لم يُجرَّب';
    if (m.f in done) { c.classList.add(done[m.f] ? 'ok' : 'no'); sm.textContent = done[m.f] ? '✓ صحيح' : '✗ راجعه'; }
  });
}

/* ── الدقيقة والتسجيل المحلي ── */
let ends = 0, tick = null;
const clock = (s) => { $('clock').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function endTimer() { clearInterval(tick); tick = null; $('timer').textContent = 'ابدأ الدقيقة'; }
$('timer').onclick = () => {
  if (tick) { endTimer(); clock(60); return; }
  Reader.stop(); ends = Date.now() + 60000; clock(60); $('timer').textContent = 'أعد من البداية';
  tick = setInterval(() => {
    const left = Math.max(0, Math.ceil((ends - Date.now()) / 1000)); clock(left);
    if (!left) { endTimer(); if (recorder?.state === 'recording') recorder.stop(); }
  }, 250);
};
let recorder = null, recUrl = null;
if (navigator.mediaDevices?.getUserMedia && window.MediaRecorder) $('rec').hidden = false;
$('rec').onclick = async () => {
  if (recorder?.state === 'recording') { recorder.stop(); return; }
  Reader.stop(); $('rec').disabled = true;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), chunks = [];
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      const type = recorder.mimeType || 'audio/webm';
      if (recUrl) URL.revokeObjectURL(recUrl);
      recUrl = URL.createObjectURL(new Blob(chunks, { type }));
      $('recPlay').src = $('recSave').href = recUrl;
      $('recSave').download = 'sharh-bisawti.' + (type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm');
      $('recOut').hidden = false; $('rec').textContent = '● سجّل صوتي'; $('recNote').textContent = 'انتهى التسجيل.';
      if (tick) { endTimer(); }
    };
    recorder.start(); $('rec').textContent = '■ أوقف التسجيل'; $('recNote').textContent = 'التسجيل يعمل الآن.';
    if (!tick) $('timer').click();
  } catch { $('recNote').textContent = 'لم يُسمح بالميكروفون. استخدم مسجل الصوت في جهازك.'; }
  $('rec').disabled = false;
};

/* ── المجسم ── */
let renderer, scene, camera, group, ok3d = false, drag = null;
let spin = !matchMedia('(prefers-reduced-motion:reduce)').matches;
try {
  const st = $('stage');
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  st.insertBefore(renderer.domElement, $('veil'));
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50); camera.position.set(0, 0, 7.6);
  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const d = new THREE.DirectionalLight(0xffffff, 0.8); d.position.set(3, 5, 6); scene.add(d);
  group = new THREE.Group(); scene.add(group); ok3d = true;
  const size = () => { const w = st.clientWidth, h = st.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);
  st.addEventListener('pointerdown', (e) => { if (!revealed) return; drag = [e.clientX, e.clientY]; spin = false; st.setPointerCapture(e.pointerId); });
  st.addEventListener('pointermove', (e) => { if (!drag) return; group.rotation.y += (e.clientX - drag[0]) * 0.01; group.rotation.x += (e.clientY - drag[1]) * 0.01; drag = [e.clientX, e.clientY]; });
  const end = () => { drag = null; }; st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
  st.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: ['y', -0.2], ArrowRight: ['y', 0.2], ArrowUp: ['x', -0.2], ArrowDown: ['x', 0.2] }[e.key];
    if (k && revealed) { e.preventDefault(); spin = false; group.rotation[k[0]] += k[1]; }
  });
  (function loop() { requestAnimationFrame(loop); if (spin && revealed) group.rotation.y += 0.006; renderer.render(scene, camera); })();
} catch { ok3d = false; $('veil').textContent = 'تعذّر عرض المجسم على هذا الجهاز.'; }

function build(m) {
  if (!ok3d) return;
  group.children.slice().forEach((o) => { group.remove(o); o.geometry.dispose(); o.material.dispose(); });
  group.rotation.set(0.25, 0.5, 0);
  const R = 1.9, up = new THREE.Vector3(0, 1, 0);
  const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, metalness: 0.05 });
  const add = (geo, material) => { const o = new THREE.Mesh(geo, material); group.add(o); return o; };
  add(new THREE.SphereGeometry(0.62, 40, 40), mat(EL[m.c]));
  m.b.forEach((p) => {
    const v = new THREE.Vector3(...p).normalize();
    add(new THREE.SphereGeometry(m.o === 'H' ? 0.36 : 0.5, 32, 32), mat(EL[m.o])).position.copy(v).multiplyScalar(R);
    const s = add(new THREE.CylinderGeometry(0.11, 0.11, R, 20), mat('#9AA7AB'));
    s.position.copy(v).multiplyScalar(R / 2); s.quaternion.setFromUnitVectors(up, v);
  });
  m.l.forEach((p) => {
    const v = new THREE.Vector3(...p).normalize();
    const lobe = add(new THREE.SphereGeometry(0.5, 32, 32), new THREE.MeshStandardMaterial({ color: '#5FAEE3', transparent: true, opacity: 0.55, roughness: 0.3 }));
    lobe.scale.set(0.8, 1.5, 0.8); lobe.position.copy(v).multiplyScalar(1.15); lobe.quaternion.setFromUnitVectors(up, v);
  });
}

paint();
select(Math.max(0, MOL.findIndex((m) => !(m.f in done))));
