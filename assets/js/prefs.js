/* إعدادات العرض المشتركة: الوضع النهاري/الليلي وحجم الخط.
   يُحمَّل في <head> حتى لا تومض الصفحة. الاختيار يُحفظ في هذا المتصفح ويسري على كل الأنشطة. */
(() => {
  const KEY = 'tma02-prefs', SIZES = [100, 115, 130, 150], root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme:dark)');
  let p = {};
  try { p = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* الحفظ غير متاح */ }
  let theme = ['light', 'dark'].includes(p.theme) ? p.theme : null; // null = حسب إعداد الجهاز
  let size = SIZES.includes(p.size) ? p.size : 100;
  const dark = () => (theme ? theme === 'dark' : system.matches);
  function apply() {
    if (theme) root.dataset.theme = theme; else delete root.dataset.theme;
    root.style.setProperty('--scale', size / 100);
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ theme, size })); } catch { /* الحفظ غير متاح */ } };
  apply();

  document.addEventListener('DOMContentLoaded', () => {
    const bar = document.createElement('div');
    bar.className = 'prefs'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'إعدادات العرض');
    bar.innerHTML = `<button type="button" class="ghost" id="prefTheme"></button>
      <span class="sizes"><button type="button" class="ghost" id="prefSmaller" aria-label="صغّر الخط">أ−</button>
      <bdi dir="ltr" id="prefSize" role="status"></bdi>
      <button type="button" class="ghost" id="prefBigger" aria-label="كبّر الخط">أ+</button></span>`;
    document.querySelector('main').prepend(bar);
    const [t, s, n, b] = ['prefTheme', 'prefSmaller', 'prefSize', 'prefBigger'].map((id) => document.getElementById(id));
    const paint = () => {
      t.textContent = dark() ? '☀️ الوضع النهاري' : '🌙 الوضع الليلي';
      n.textContent = size + '%'; s.disabled = size === SIZES[0]; b.disabled = size === SIZES.at(-1);
    };
    const step = (d) => { size = SIZES[SIZES.indexOf(size) + d] ?? size; apply(); save(); paint(); dispatchEvent(new Event('resize')); };
    t.onclick = () => { theme = dark() ? 'light' : 'dark'; apply(); save(); paint(); };
    s.onclick = () => step(-1); b.onclick = () => step(1);
    system.addEventListener('change', paint); paint();
  });
})();
