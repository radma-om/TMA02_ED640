const $ = (id) => document.getElementById(id);
const KEY = 'tma02-activity-3', GOAL = 150;
const PARTS = ['الفرضية', 'الطريقة', 'النتائج', 'التفسير', 'ما تعلمته'];
const ltr = (s) => s.replace(/Word|OneNote|\d+/g, (n) => `<bdi dir="ltr">${n}</bdi>`);
document.querySelectorAll('[data-say]').forEach((el) => { el.innerHTML = ltr(el.textContent); });
const boxes = PARTS.map((_, i) => $('t' + i)), checks = [0, 1, 2, 3].map((i) => $('c' + i));

/* ── الحفظ في هذا المتصفح فقط ── */
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  boxes.forEach((b, i) => { if (typeof s?.text?.[i] === 'string') b.value = s.text[i]; });
  checks.forEach((c, i) => { c.checked = s?.checks?.[i] === true; });
} catch { /* الحفظ غير متاح */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ text: boxes.map((b) => b.value), checks: checks.map((c) => c.checked) })); } catch { /* الحفظ غير متاح */ } };
checks.forEach((c) => { c.onchange = save; });

/* ── عدّاد الكلمات والمعاينة ── */
const words = (s) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
// جمل قصيرة للقراءة والتلوين. الجملة الطويلة تُقسم كل 25 كلمة.
const sentences = (s) => (s.match(/[^.!?؟\n]+(?:\.(?=\d)[^.!?؟\n]+)*[.!?؟]*/g) || []).map((x) => x.trim()).filter((x) => /[\p{L}\p{N}]/u.test(x))
  .flatMap((x) => { const w = x.split(/\s+/), out = []; while (w.length) out.push(w.splice(0, 25).join(' ')); return out; });
function update() {
  const n = boxes.reduce((t, b) => t + words(b.value), 0), done = n >= GOAL;
  $('count').innerHTML = ltr(`عدد الكلمات: ${n}`);
  $('fill').style.width = Math.min(100, (n / GOAL) * 100) + '%';
  $('bar').classList.toggle('done', done); $('reached').hidden = !done;
  stopReport(); $('preview').replaceChildren();
  boxes.forEach((b, i) => {
    const list = sentences(b.value); if (!list.length) return;
    const h = document.createElement('h3'), p = document.createElement('p'); h.textContent = PARTS[i];
    list.forEach((s) => { const x = document.createElement('span'); x.textContent = s; p.append(x, ' '); }); // نص الطالب نص عادي، لا HTML
    $('preview').append(h, p);
  });
  if (n) $('empty').hidden = true;
  save();
}
// الكتابة اليدوية تلغي التراجع، حتى لا يمسح ما كُتب بعد الإملاء
boxes.forEach((b, i) => { b.oninput = () => { delete before[i]; undos[i].hidden = true; if (dict?.i === i) dict.started = false; update(); }; });

/* ── قراءة التقرير بصوت محفوظ في الجهاز فقط: الأصوات الشبكية ترسل النص إلى خادم ── */
const synth = window.speechSynthesis;
let run = 0, utter = null;
const localVoice = () => synth?.getVoices().find((v) => /^ar/i.test(v.lang) && v.localService);
synth?.getVoices();
function stopReport() {
  run++; if (utter) { utter = null; synth.cancel(); }
  document.querySelectorAll('#preview .now').forEach((e) => e.classList.remove('now')); $('read').textContent = '▶ اقرأ تقريري';
}
$('read').onclick = async () => {
  if (utter) { stopReport(); return; }
  Reader.stop(); stopDictation();
  $('noVoice').hidden = $('empty').hidden = true;
  const list = [...document.querySelectorAll('#preview h3, #preview span')];
  if (!list.length) { $('empty').hidden = false; Reader.play(['a3-20']); return; }
  const voice = localVoice();
  if (!voice) { $('noVoice').hidden = false; Reader.play(['a3-19']); return; }
  const mine = ++run; $('read').textContent = '■ أوقف';
  for (const el of list) {
    el.classList.add('now'); el.scrollIntoView({ block: 'nearest' });
    await new Promise((res) => {
      utter = new SpeechSynthesisUtterance(el.textContent); utter.voice = voice; utter.lang = voice.lang; utter.rate = +$('rate').value;
      utter.onend = utter.onerror = res; synth.speak(utter);
    });
    if (mine !== run) return;
    el.classList.remove('now');
  }
  utter = null; stopReport();
};

/* ── الإملاء ── */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let dict = null; // {i, btn, rec, before, empty}
$('micNote').hidden = !SR; $('micErr').hidden = !!SR;
const mics = [...document.querySelectorAll('.mic')], undos = [...document.querySelectorAll('.undo')], before = {};
if (SR) mics.forEach((b) => { b.hidden = false; });
function stopDictation() {
  if (!dict) return;
  const d = dict; dict = null;
  d.btn.classList.remove('live'); d.btn.textContent = '🎤 أملِ'; $('i' + d.i).textContent = '';
  try { d.rec?.stop(); } catch { /* توقف من قبل */ }
}
// جلسات قصيرة متتالية: أثبت من الجلسة المستمرة التي تكرر الكلام على بعض الهواتف
function listen(d) {
  const rec = d.rec = new SR(), box = boxes[d.i]; let got = false;
  rec.lang = 'ar-SA'; rec.interimResults = true; rec.continuous = false;
  rec.onresult = (e) => {
    const r = e.results[e.results.length - 1], text = r[0].transcript.trim();
    if (!r.isFinal) { if (dict === d) $('i' + d.i).textContent = text; return; }
    $('i' + d.i).textContent = ''; if (!text || got) return; got = true;
    if (!(d.i in before) || !d.started) { before[d.i] = box.value; d.started = true; undos[d.i].hidden = false; }
    const old = box.value.trimEnd();
    box.value = (old ? old + ' ' : '') + text + (/[.!?؟،]$/.test(text) ? '' : '.'); // كل وقفة في الكلام تنهي جملة
    update();
  };
  rec.onerror = (e) => { if (!['no-speech', 'aborted'].includes(e.error) && dict === d) { stopDictation(); $('micErr').hidden = false; Reader.play(['a3-27']); } };
  rec.onend = () => { if (dict !== d) return; d.empty = got ? 0 : d.empty + 1; if (d.empty >= 3) stopDictation(); else setTimeout(() => { if (dict === d) listen(d); }, 150); };
  try { rec.start(); } catch { stopDictation(); $('micErr').hidden = false; }
}
mics.forEach((b) => {
  b.onclick = () => {
    const i = +b.dataset.i, same = dict?.i === i;
    stopDictation(); if (same) return;
    Reader.stop(); stopReport(); $('micErr').hidden = true;
    dict = { i, btn: b, rec: null, started: false, empty: 0 };
    b.classList.add('live'); b.textContent = '■ أوقف'; listen(dict);
  };
});
undos.forEach((b) => { b.onclick = () => { const i = +b.dataset.i; stopDictation(); if (i in before) { boxes[i].value = before[i]; delete before[i]; } b.hidden = true; update(); boxes[i].focus(); }; });

/* ── صوت واحد في كل مرة ── */
document.addEventListener('click', (e) => { if (e.target.closest('button[data-play]')) { stopReport(); stopDictation(); } }, true);
Reader.onNote = (t) => { $('voiceNote').textContent = t; };
$('rate').onchange = () => Reader.setRate(+$('rate').value);

/* ── النسخ والمسح ── */
$('copy').onclick = async () => {
  $('copied').hidden = $('copyErr').hidden = $('empty').hidden = true;
  const text = PARTS.map((p, i) => [p, boxes[i].value.trim()]).filter(([, v]) => v).map(([p, v]) => `${p}\n${v}`).join('\n\n');
  if (!text) { $('empty').hidden = false; $('empty').scrollIntoView({ block: 'center' }); Reader.play(['a3-20']); return; }
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch {
    const a = document.createElement('textarea'); a.value = text; document.body.append(a); a.select();
    try { ok = document.execCommand('copy'); } catch { /* غير متاح */ } a.remove();
  }
  $(ok ? 'copied' : 'copyErr').hidden = false;
};
$('clear').onclick = () => {
  if (!confirm('هل تمسح التقرير كله؟ لا يمكن استرجاعه.')) return;
  stopDictation(); boxes.forEach((b) => { b.value = ''; }); checks.forEach((c) => { c.checked = false; });
  undos.forEach((b, i) => { b.hidden = true; delete before[i]; }); $('copied').hidden = $('copyErr').hidden = true; update();
  try { localStorage.removeItem(KEY); } catch { /* الحفظ غير متاح */ }
};

/* ── تدريب الفيديو ── */
const items = [...$('video').children], secs = items.map((l) => +l.dataset.sec), total = secs.reduce((a, b) => a + b);
let t0 = 0, tick = null;
const clock = (s) => { $('clock').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const mark = (k) => items.forEach((l, i) => { l.classList.toggle('now', i === k); if (i === k) l.setAttribute('aria-current', 'step'); else l.removeAttribute('aria-current'); });
function stopTrain() { clearInterval(tick); tick = null; mark(-1); $('train').textContent = 'ابدأ التدريب'; }
$('train').onclick = () => {
  $('trainEnd').hidden = true;
  if (tick) { stopTrain(); clock(total); return; }
  Reader.stop(); stopReport(); stopDictation(); t0 = Date.now(); clock(total); mark(0); $('train').textContent = 'أعد من البداية';
  tick = setInterval(() => {
    const past = (Date.now() - t0) / 1000, left = Math.max(0, Math.ceil(total - past)); clock(left);
    if (!left) { stopTrain(); $('trainEnd').hidden = false; Reader.play(['a3-26']); return; }
    let k = 0, sum = secs[0]; while (past >= sum) sum += secs[++k]; mark(k);
  }, 250);
};
clock(total); update();
