/**
 * Luz que segue o cursor nas seções escuras ([data-spot]).
 * Cada seção recebe um <span class="spot"> com um brilho radial nas cores da
 * marca; o script só atualiza a posição (--sx/--sy) e liga/desliga o brilho.
 * Só com mouse/trackpad e sem preferência por movimento reduzido.
 */
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (fine && !calm) {
  const zones = [...document.querySelectorAll<HTMLElement>('[data-spot]')];
  for (const z of zones) {
    const s = document.createElement('span');
    s.className = 'spot';
    s.setAttribute('aria-hidden', 'true');
    z.prepend(s);
  }

  let lit: HTMLElement | null = null;
  let last: PointerEvent | null = null;
  let raf = 0;

  const update = () => {
    raf = 0;
    if (!last) return;
    const zone = (last.target as Element | null)?.closest?.<HTMLElement>('[data-spot]') ?? null;
    if (lit && lit !== zone) lit.classList.remove('is-lit');
    if (zone) {
      const r = zone.getBoundingClientRect();
      zone.style.setProperty('--sx', `${(last.clientX - r.left).toFixed(0)}px`);
      zone.style.setProperty('--sy', `${(last.clientY - r.top).toFixed(0)}px`);
      zone.classList.add('is-lit');
    }
    lit = zone;
  };

  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      last = e;
      if (!raf) raf = requestAnimationFrame(update);
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => {
    lit?.classList.remove('is-lit');
    lit = null;
  });
}

export {};
