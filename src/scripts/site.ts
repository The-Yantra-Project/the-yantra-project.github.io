const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const html = document.documentElement;

const toastEl = $('toast');
const toastMsg = $('toast-message');
let toastTimer: number | undefined;
function toast(message: string) {
  if (!toastEl || !toastMsg) return;
  toastMsg.textContent = message;
  toastEl.classList.remove('translate-y-16', 'opacity-0');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.add('translate-y-16', 'opacity-0'), 2800);
}

async function copy(text: string, ok: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast(ok);
  } catch {
    toast('Copy failed. Select the text and copy it by hand.');
  }
}
document.querySelectorAll<HTMLElement>('[data-copy]').forEach((el) =>
  el.addEventListener('click', () => copy(el.dataset.copy!, 'Copied to clipboard')),
);

$('theme-toggle')?.addEventListener('click', () => {
  const dark = html.classList.toggle('dark');
  try {
    localStorage.setItem('yantra-theme', dark ? 'dark' : 'light');
  } catch {}
});

const menuBtn = $('mobile-menu-btn');
const menu = $('mobile-menu');
function setMenu(open: boolean) {
  menu?.classList.toggle('hidden', !open);
  menuBtn?.setAttribute('aria-expanded', String(open));
  $('menu-open-icon')?.classList.toggle('hidden', open);
  $('menu-close-icon')?.classList.toggle('hidden', !open);
}
menuBtn?.addEventListener('click', () => setMenu(menu!.classList.contains('hidden')));
document.querySelectorAll('.mobile-nav-link').forEach((a) => a.addEventListener('click', () => setMenu(false)));

const stage = $('yantra-stage');
const svg = $('yantra-svg') as unknown as SVGElement | null;
const core = $('yantra-core') as unknown as SVGElement | null;
let turn = 0;
if (stage && svg && !reduced) {
  stage.addEventListener('mousemove', (e) => {
    const r = stage.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    svg.style.transform = `perspective(800px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
  });
  stage.addEventListener('mouseleave', () => {
    svg.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg)';
  });
}
stage?.addEventListener('click', () => {
  turn += 60;
  if (core) core.style.transform = `rotate(${turn}deg)`;
});

document.querySelectorAll<HTMLElement>('.spotlight-card').forEach((card) =>
  card.addEventListener('mousemove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mouse-x', `${e.clientX - r.left}px`);
    card.style.setProperty('--mouse-y', `${e.clientY - r.top}px`);
  }),
);

const reveals = document.querySelectorAll('.reveal');
if (reduced || !('IntersectionObserver' in window)) {
  reveals.forEach((el) => el.classList.add('is-visible'));
} else {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.12 },
  );
  reveals.forEach((el) => io.observe(el));
}

const word = document.querySelector<HTMLElement>('.rot');
if (word && !reduced) {
  const list = word.dataset.words!.split(',');
  let i = 0;
  setInterval(() => {
    word.classList.add('out');
    setTimeout(() => {
      word.textContent = list[++i % list.length];
      word.classList.remove('out');
    }, 400);
  }, 2600);
}

const on = ['bg-white', 'dark:bg-obsidian-800', 'text-zinc-900', 'dark:text-white', 'shadow-sm'];
const off = ['text-zinc-600', 'dark:text-zinc-400'];
const filters = document.querySelectorAll<HTMLElement>('.filter-btn');
filters.forEach((btn) =>
  btn.addEventListener('click', () => {
    filters.forEach((b) => {
      b.classList.remove(...on);
      b.classList.add(...off);
    });
    btn.classList.add(...on);
    btn.classList.remove(...off);
    document.querySelectorAll<HTMLElement>('.project-card').forEach((c) => {
      c.classList.toggle('hidden', btn.dataset.filter !== 'all' && c.dataset.category !== btn.dataset.filter);
    });
  }),
);

type Spec = { eyebrow: string; title: string; desc: string; highlights: string[]; url: string | null };
const specs: Record<string, Spec> = JSON.parse($('project-specs')?.textContent ?? '{}');
const modal = $('project-modal');
const repoLink = $('modal-repo-link') as HTMLAnchorElement | null;

function openModal(key: string) {
  const s = specs[key];
  if (!s || !modal) return;
  $('modal-eyebrow')!.textContent = s.eyebrow;
  $('modal-title')!.textContent = s.title;
  $('modal-desc')!.textContent = s.desc;
  const list = $('modal-highlights')!;
  list.replaceChildren(
    ...s.highlights.map((text) => {
      const row = document.createElement('div');
      row.className = 'flex items-start gap-2.5 text-sm text-zinc-700 dark:text-zinc-300';
      const dot = document.createElement('span');
      dot.className = 'mt-1.5 w-1.5 h-1.5 rounded-full bg-brass-400 shrink-0';
      const t = document.createElement('span');
      t.textContent = text;
      row.append(dot, t);
      return row;
    }),
  );
  if (repoLink) {
    repoLink.classList.toggle('hidden', !s.url);
    if (s.url) repoLink.href = s.url;
  }
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}
function closeModal() {
  modal?.classList.add('hidden');
  modal?.classList.remove('flex');
}
document.querySelectorAll<HTMLElement>('.inspect-project-btn').forEach((b) =>
  b.addEventListener('click', () => openModal(b.dataset.project!)),
);
$('close-modal-btn')?.addEventListener('click', closeModal);
$('modal-dismiss-btn')?.addEventListener('click', closeModal);
modal?.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

$('contact-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target as HTMLFormElement;
  const v = (n: string) => (f.elements.namedItem(n) as HTMLInputElement).value;
  const body = `${v('message')}\n\nFrom: ${v('name')} <${v('email')}>`;
  location.href = `mailto:yantra-project@googlegroups.com?subject=${encodeURIComponent('Hello from ' + v('name'))}&body=${encodeURIComponent(body)}`;
  toast('Opening your email app…');
});

const canvas = $('backdrop-canvas') as HTMLCanvasElement | null;
const ctx = canvas?.getContext('2d');
if (canvas && ctx) {
  let w = 0;
  let h = 0;
  let nodes: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth;
    h = innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.min(Math.floor((w * h) / 28000), 48);
    nodes = Array.from({ length: n }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.4 + 0.8,
    }));
  };
  const frame = () => {
    ctx.clearRect(0, 0, w, h);
    const dark = html.classList.contains('dark');
    const dot = dark ? 'rgba(245, 158, 11, 0.35)' : 'rgba(180, 83, 9, 0.25)';
    const line = dark ? '245, 158, 11' : '120, 113, 108';
    nodes.forEach((n, i) => {
      if (!reduced) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      }
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fillStyle = dot;
      ctx.fill();
      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const d = Math.hypot(n.x - m.x, n.y - m.y);
        if (d < 150) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.strokeStyle = `rgba(${line}, ${(1 - d / 150) * 0.14})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    });
    if (!reduced) requestAnimationFrame(frame);
  };
  addEventListener('resize', resize);
  resize();
  frame();
}
