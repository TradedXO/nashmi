const d = document.documentElement,
  $ = (x) => document.getElementById(x),
  T = { ar: 'نشمي | اكتب طلبك، ونشمي يجهّزه', en: 'Nashmi | You write it, Nashmi makes it' };
// ---- which AI fits: the same table as in the program
const AI = {
  light: {
    ar: ['نيون 3', 'يكتب ويترجم ويفتح البرامج والمواقع وينفذ الأعمال البسيطة.', '3.1 غيغابايت'],
    en: ['Neon 3', 'Writes, translates, opens programs and websites and does simple jobs.', '3.1 GB'],
  },
  medium: {
    ar: ['فيغا 3', 'للكتابة اليومية والترجمة والملفات والإعلانات.', '6.0 غيغابايت'],
    en: ['Vega 3', 'For daily writing, translation, files and posters.', '6.0 GB'],
  },
  strong: {
    ar: ['أوريون 3', 'معرفته أوسع بكثير وعربيته أفضل.', '12.6 غيغابايت'],
    en: ['Orion 3', 'Knows much more and writes better Arabic.', '12.6 GB'],
  },
  max: { ar: ['زينيث 3', 'الأقوى من كل النسخ.', '18.1 غيغابايت'], en: ['Zenith 3', 'The strongest of them all.', '18.1 GB'] },
};
const FIT = [
    ['light', 'medium', 'strong'],
    ['medium', 'strong', 'max'],
    ['max', 'max', 'max'],
  ],
  SPEED = { ar: ['أبطأ، لأن المعالج يعمل وحده', 'جيدة', 'سريعة'], en: ['Slower, the processor works alone', 'Good', 'Fast'] };
let ram = 1,
  vga = 1;
const fit = () => {
  const l = d.lang,
    a = AI[FIT[ram][vga]][l];
  $('ai').textContent = a[0];
  $('aiText').textContent = a[1];
  $('aiSize').textContent = a[2];
  $('aiSpeed').textContent = FIT[ram][vga] === 'strong' && vga === 1 ? { ar: 'يأخذ وقته، وفيغا 3 أسرع', en: 'Takes its time, Vega 3 is quicker' }[l] : SPEED[l][vga];
};
const seg = (id, set) =>
  [...$(id).children].forEach((b, i, all) => {
    b.onclick = () => {
      all.forEach((x) => x.setAttribute('aria-pressed', x === b));
      set(i);
    };
  });
seg('ram', (i) => {
  ram = i;
  fit();
});
seg('vga', (i) => {
  vga = i;
  fit();
});
// ---- the program at work: type, draw, show
const Q = [
  ['اعملي بوستر للصالون: قص شعر ولحية 7 دنانير، بدون موعد', 'A poster for the salon: haircut and beard 7 dinars, no appointment'],
  [
    'اعمل بوستر للتشيز كيك، السعر 3 دنانير، كل يوم ثلاثاء مع قهوة عربية هدية',
    'A poster for the cheesecake, 3 dinars, every Tuesday with a free Arabic coffee',
  ],
  [
    'بدي بوستر مربع لباقة الورد الجوري، 12 دينار والتوصيل مجاني داخل عمان',
    'A square poster for the bunch of roses, 12 dinars, free delivery in Amman',
  ],
];
const NOW = { ar: ['', 'يرسم الصورة', 'يضع النص والسعر', 'جاهز'], en: ['', 'Drawing the photo', 'Setting text and price', 'Ready'] };
const demo = $('demo'),
  pics = demo.querySelectorAll('.out img'),
  bar = demo.querySelector('u'),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let at = 0,
  run = 0,
  seen = false,
  stage = 3;
const tell = (n) => {
    stage = n;
    $('now').textContent = NOW[d.lang][n];
    demo.classList.toggle('done', n > 0);
  },
  wait = (ms) => new Promise((r) => setTimeout(r, ms));
const mark = () => {
  [...$('pick').children].forEach((b, i) => b.setAttribute('aria-pressed', i === at));
  $('trans').textContent = Q[at][1];
};
const area = demo.querySelector('.out'),
  show = (i, slow) => {
    area.classList.remove('old');
    pics.forEach((p, k) => {
      p.classList.toggle('draw', !!slow && k === i);
      p.classList.toggle('on', k === i);
    });
  };
async function play(i) {
  const me = ++run,
    mine = () => me === run;
  at = i;
  mark();
  const text = Q[i][0];
  if (still) {
    $('typed').textContent = text;
    show(i);
    tell(3);
    bar.style.setProperty('--p', '100%');
    return;
  }
  area.classList.add('old');
  tell(0);
  bar.style.setProperty('--p', '0%');
  $('typed').textContent = '';
  await wait(350);
  for (let n = 1; n <= text.length; n++) {
    if (!mine()) return;
    $('typed').textContent = text.slice(0, n);
    await wait(text[n - 1] === '،' || text[n - 1] === ':' ? 170 : 34);
  }
  await wait(350);
  show(-1);
  await wait(260);
  if (!mine()) return;
  const t0 = performance.now(),
    long = 2500;
  tell(1);
  show(i, true);
  while (mine()) {
    const p = Math.min(1, (performance.now() - t0) / long);
    bar.style.setProperty('--p', (p * 100).toFixed(1) + '%');
    if (p > 0.68 && stage === 1) tell(2);
    if (p === 1) break;
    await new Promise(requestAnimationFrame);
  }
  if (!mine()) return;
  tell(3);
  await wait(5600);
  while (mine() && (!seen || document.hidden)) await wait(500);
  if (mine()) play((i + 1) % Q.length);
}
[...$('pick').children].forEach((b, i) => {
  b.onclick = () => play(i);
});
// ---- language
const say = (l, keep) => {
  d.lang = l;
  d.dir = l === 'ar' ? 'rtl' : 'ltr';
  document.title = T[l];
  if (keep)
    try {
      localStorage.nashmiLang = l;
    } catch {}
  document.querySelectorAll('.share').forEach((a) => {
    a.href = 'https://wa.me/?text=' + encodeURIComponent(T[l] + ' ' + location.origin + location.pathname);
  });
  fit();
  tell(stage);
};
let l;
try {
  l = localStorage.nashmiLang;
} catch {}
say((new URLSearchParams(location.search).get('lang') || l) === 'en' ? 'en' : 'ar');
mark();
$('lang').onclick = () => say(d.lang === 'ar' ? 'en' : 'ar', true);
if (still) {
  demo.classList.add('still');
  play(0);
} else
  new IntersectionObserver(
    (e) => {
      const was = seen;
      seen = e[0].isIntersecting;
      if (seen && !was && !run) play(0);
    },
    { threshold: 0.25 },
  ).observe(demo);

// the photo before and after
for (const d of document.querySelectorAll('.duo')) d.querySelector('input').addEventListener('input', (e) => d.style.setProperty('--at', e.target.value + '%'));
