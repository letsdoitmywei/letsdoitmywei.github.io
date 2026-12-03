let lang = 'en';
let gf = null;

const $ = (id) => document.getElementById(id);

function render() {
  document.querySelectorAll('[data-zh]').forEach((el) => {
    if (!el.dataset.en) el.dataset.en = el.textContent;
    el.textContent = lang === 'zh' ? el.dataset.zh : el.dataset.en;
  });
  document.documentElement.lang = lang === 'zh' ? 'zh-Hans' : 'en';
  document.querySelectorAll('.seg button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  if (!gf) return;
  $('gf-week').textContent = gf.week;
  $('gf-paid').textContent = gf.paid;
  $('gf-week-label').textContent = lang === 'zh' ? `第 ${gf.n} 周` : `Week ${gf.n}`;
}

async function loadTally() {
  try {
    const { tally, ringgit } = await import('./gf-tax/tally.js');
    const res = await fetch('gf-tax/data.json', { cache: 'no-store' });
    const t = tally(await res.json());
    gf = { n: t.current.n, week: ringgit(t.current.earned), paid: ringgit(t.lifetimePaid) };
  } catch {
    gf = null;
  }
  render();
}

try { lang = localStorage.getItem('gftax-lang') === 'zh' ? 'zh' : 'en'; } catch { /* storage blocked */ }
document.querySelectorAll('.seg button').forEach((b) => b.addEventListener('click', () => {
  lang = b.dataset.lang;
  try { localStorage.setItem('gftax-lang', lang); } catch { /* storage blocked */ }
  render();
}));
render();
loadTally();
