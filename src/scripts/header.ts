/**
 * Cabeçalho: fundo ao rolar, esconde ao descer e reaparece ao subir,
 * marca a seção ativa e controla o menu em tela cheia (<dialog>).
 */
const header = document.querySelector<HTMLElement>('[data-header]');
const menu = document.querySelector<HTMLDialogElement>('[data-menu]');

if (header) {
  let lastY = window.scrollY;
  let ticking = false;

  const update = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 24);
    // Só esconde depois do hero e quando a rolagem é para baixo.
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (goingDown && y > window.innerHeight * 0.9) header.classList.add('is-hidden');
    else if (goingUp || y < 80) header.classList.remove('is-hidden');
    lastY = y;
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();

  // Foco por teclado dentro do cabeçalho sempre o revela.
  header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
}

/* ---------- Seção ativa ---------- */
const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-nav-link]')];
const sections = links
  .map((a) => document.getElementById(a.dataset.navLink!))
  .filter((s): s is HTMLElement => !!s);

if (sections.length) {
  const visible = new Map<string, number>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
      let best = '';
      let max = 0;
      for (const [id, r] of visible) if (r > max) [best, max] = [id, r];
      for (const a of links) {
        if (a.dataset.navLink === best) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }
    },
    { threshold: [0, 0.15, 0.3, 0.5, 0.75], rootMargin: '-20% 0px -35% 0px' },
  );
  sections.forEach((s) => io.observe(s));
}

/* ---------- Menu mobile ---------- */
if (menu) {
  const openBtn = document.querySelector<HTMLButtonElement>('[data-menu-open]');
  openBtn?.setAttribute('aria-expanded', 'false');

  const close = () => {
    menu.close();
  };

  openBtn?.addEventListener('click', () => {
    menu.showModal();
    openBtn.setAttribute('aria-expanded', 'true');
    document.documentElement.style.overflow = 'hidden';
  });
  menu.addEventListener('close', () => {
    openBtn?.setAttribute('aria-expanded', 'false');
    document.documentElement.style.overflow = '';
  });
  menu.querySelector('[data-menu-close]')?.addEventListener('click', close);
  menu.querySelectorAll<HTMLAnchorElement>('[data-menu-link]').forEach((a) =>
    a.addEventListener('click', (ev) => {
      const url = new URL(a.href);
      const target = url.pathname === location.pathname ? document.querySelector(url.hash) : null;
      if (!target) return close(); // outra página: navegação normal
      ev.preventDefault();
      close();
      document.documentElement.style.overflow = '';
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        history.pushState(null, '', url.hash);
      });
    }),
  );

  // Se a tela crescer com o menu aberto, fecha (o menu só existe no mobile).
  matchMedia('(min-width: 961px)').addEventListener('change', (e) => {
    if (e.matches && menu.open) close();
  });
}
