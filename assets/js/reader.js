/* قارئ مشترك: يشغّل audio/<id>.mp3 للنص الذي يحمل data-say="<id>" ويلوّنه.
   إن فشل الملف يرجع إلى صوت المتصفح. لا اتصال بأي خادم صوت. */
const Reader = (() => {
  const audio = new Audio(), synth = window.speechSynthesis;
  let token = 0, rate = 1, activeBtn = null, onNote = () => {};
  const elOf = (id) => document.querySelector(`[data-say="${id}"]`);
  const clear = () => document.querySelectorAll('[data-say].on').forEach((e) => e.classList.remove('on'));
  function release() {
    clear();
    if (activeBtn) { activeBtn.textContent = activeBtn.dataset.label; activeBtn = null; }
  }
  function stop() { token++; audio.pause(); audio.onended = audio.onerror = null; if (synth) synth.cancel(); release(); }

  const playFile = (id) => new Promise((res, rej) => {
    audio.onended = res; audio.onerror = () => rej(new Error('audio'));
    audio.src = `audio/${id}.mp3`; audio.defaultPlaybackRate = rate; audio.playbackRate = rate;
    audio.play().catch(rej);
  });
  const playSynth = (text) => new Promise((res) => {
    if (!synth) { onNote('تعذّر تشغيل الصوت. استخدم القارئ الشامل في جهازك.'); return res(); }
    const u = new SpeechSynthesisUtterance(text), v = synth.getVoices().find((x) => /^ar/i.test(x.lang));
    u.lang = v ? v.lang : 'ar-SA'; if (v) u.voice = v; u.rate = rate;
    if (!v) onNote('لا يوجد صوت عربي في هذا المتصفح. أضف اللغة العربية من إعدادات الصوت.');
    u.onend = res; synth.speak(u);
    u.onerror = (e) => { if (!/cancel|interrupt/.test(e.error)) onNote('تعذّر تشغيل الصوت. استخدم القارئ الشامل في جهازك.'); res(); };
  });

  async function play(ids, btn) {
    const same = btn && btn === activeBtn;
    stop(); if (same) return;            // الضغط مرة ثانية يوقف القراءة
    const mine = token;
    if (btn) { btn.dataset.label ??= btn.textContent; btn.textContent = '■ أوقف'; activeBtn = btn; }
    for (const id of ids) {
      const el = elOf(id); clear(); if (el) el.classList.add('on');
      try { await playFile(id); }
      catch { if (mine !== token) return; await playSynth(el ? el.textContent : ''); }
      if (mine !== token) return;
    }
    release();
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-play]');
    if (b) play(b.dataset.play.split(' '), b);
  });
  return { play, stop, setRate(r) { rate = r; audio.playbackRate = r; }, set onNote(f) { onNote = f; } };
})();
