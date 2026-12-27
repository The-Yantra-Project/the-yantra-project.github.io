const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const items = document.querySelectorAll<HTMLElement>('.reveal');

if (reduced) {
  items.forEach((el) => el.classList.add('in'));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.15 },
  );
  items.forEach((el) => io.observe(el));
}

const nav = document.querySelector<HTMLElement>('.topnav');
const hero = document.querySelector<HTMLElement>('.hero');
if (nav && hero) {
  new IntersectionObserver(([e]) => nav.classList.toggle('show', !e.isIntersecting), {
    threshold: 0,
    rootMargin: '-80px 0px 0px 0px',
  }).observe(hero);
}

const bar = document.querySelector<HTMLElement>('.progress');
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  if (bar && max > 0) bar.style.transform = `scaleX(${Math.min(scrollY / max, 1)})`;
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

if (!reduced) {
  document.querySelectorAll<HTMLElement>('.glow-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

const words = document.querySelector<HTMLElement>('.rot');
if (words && !reduced) {
  const list = words.dataset.words!.split(',');
  let i = 0;
  setInterval(() => {
    words.classList.add('out');
    setTimeout(() => {
      words.textContent = list[++i % list.length];
      words.classList.remove('out');
    }, 400);
  }, 2600);
}

const drawn = document.querySelector<HTMLElement>('.interlude');
if (drawn) {
  const paths = [...drawn.querySelectorAll<SVGPathElement>('.draw')];
  const lens = paths.map((p) => p.getTotalLength());
  paths.forEach((p, i) => {
    p.style.strokeDasharray = `${lens[i]}`;
    p.style.strokeDashoffset = reduced ? '0' : `${lens[i]}`;
  });
  const update = () => {
    const r = drawn.getBoundingClientRect();
    const p = reduced ? 1 : Math.min(Math.max((innerHeight * 0.9 - r.top) / (r.height * 1.1), 0), 1);
    paths.forEach((el, i) => {
      const a = i / paths.length;
      const local = Math.min(Math.max((p - a * 0.6) / 0.4, 0), 1);
      el.style.opacity = '1';
      el.style.strokeDashoffset = `${lens[i] * (1 - local)}`;
    });
    drawn.classList.toggle('done', p >= 1);
  };
  addEventListener('scroll', update, { passive: true });
  update();
}

const toggle = document.querySelector<HTMLButtonElement>('.bp-toggle');
const coords = document.querySelector<HTMLElement>('.coords');
if (toggle && coords) {
  toggle.addEventListener('click', () => {
    const on = document.documentElement.classList.toggle('bp');
    toggle.setAttribute('aria-pressed', String(on));
    toggle.textContent = `Instrument mode: ${on ? 'on' : 'off'}`;
  });
  addEventListener('pointermove', (e) => {
    if (!document.documentElement.classList.contains('bp')) return;
    coords.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 14}px)`;
    coords.textContent = `x ${Math.round(e.clientX)}  y ${Math.round(e.clientY + scrollY)}`;
  });
}
