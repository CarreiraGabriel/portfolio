/**
 * Galeria horizontal de projetos.
 * - Rolagem nativa com scroll-snap (toque e trackpad funcionam sem JS).
 * - Botões anterior/próximo, setas do teclado com o trilho em foco.
 * - Arrastar com o mouse; um arrasto não dispara o clique no card.
 * - Contador e barra de progresso; cursor "Ver estudo de caso" no desktop.
 */
const root = document.querySelector<HTMLElement>('[data-gallery]');

if (root) {
  const track = root.querySelector<HTMLElement>('[data-gallery-track]')!;
  const cards = [...root.querySelectorAll<HTMLElement>('[data-gallery-card]')];
  const prev = root.querySelector<HTMLButtonElement>('[data-gallery-prev]')!;
  const next = root.querySelector<HTMLButtonElement>('[data-gallery-next]')!;
  const current = root.querySelector<HTMLElement>('[data-gallery-current]')!;
  const progress = root.querySelector<HTMLElement>('[data-gallery-progress]')!;
  const cursor = root.querySelector<HTMLElement>('[data-gallery-cursor]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior: ScrollBehavior = calm ? 'auto' : 'smooth';

  const pad = () => parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;

  /**
   * Índice do card cujo início está mais perto da borda de leitura.
   * No fim do trilho vale o último card: com poucos cards, o último nunca
   * chega à borda, porque a rolagem acaba antes.
   */
  const activeIndex = () => {
    const max = track.scrollWidth - track.clientWidth;
    if (max > 0 && track.scrollLeft >= max - 2) return cards.length - 1;
    const edge = track.getBoundingClientRect().left + pad();
    let best = 0;
    let min = Infinity;
    cards.forEach((c, i) => {
      const d = Math.abs(c.getBoundingClientRect().left - edge);
      if (d < min) [min, best] = [d, i];
    });
    return best;
  };

  const goTo = (i: number) => {
    const card = cards[Math.max(0, Math.min(cards.length - 1, i))];
    const left =
      track.scrollLeft + card.getBoundingClientRect().left - track.getBoundingClientRect().left - pad();
    track.scrollTo({ left, behavior });
  };

  const sync = () => {
    const max = track.scrollWidth - track.clientWidth;
    const ratio = max > 0 ? track.scrollLeft / max : 1;
    const visible = max > 0 ? track.clientWidth / track.scrollWidth : 1;
    progress.style.setProperty('--p', String(Math.min(1, visible + ratio * (1 - visible))));
    current.textContent = String(activeIndex() + 1).padStart(2, '0');
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
  };

  let raf = 0;
  track.addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(sync);
    },
    { passive: true },
  );
  window.addEventListener('resize', sync, { passive: true });
  sync();

  prev.addEventListener('click', () => goTo(activeIndex() - 1));
  next.addEventListener('click', () => goTo(activeIndex() + 1));

  track.addEventListener('keydown', (e) => {
    if (e.target !== track) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(activeIndex() + (e.key === 'ArrowRight' ? 1 : -1));
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      goTo(e.key === 'Home' ? 0 : cards.length - 1);
    }
  });

  /* ---------- Arrastar com o mouse ---------- */
  let startX = 0;
  let startLeft = 0;
  let dragging = false;
  let moved = false;

  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    startLeft = track.scrollLeft;
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 6) {
      moved = true;
      track.classList.add('is-dragging');
    }
    if (moved) track.scrollLeft = startLeft - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    if (moved) {
      track.classList.remove('is-dragging');
      goTo(activeIndex());
    }
  });
  // Um arrasto não deve abrir o projeto.
  track.addEventListener(
    'click',
    (e) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    },
    true,
  );

  /* ---------- Cursor ---------- */
  if (cursor && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let x = 0,
      y = 0,
      cx = 0,
      cy = 0,
      loop = 0;
    const size = () => cursor.offsetWidth / 2;
    const step = () => {
      cx += (x - cx) * (calm ? 1 : 0.2);
      cy += (y - cy) * (calm ? 1 : 0.2);
      cursor.style.transform = `translate3d(${cx - size()}px, ${cy - size()}px, 0)`;
      loop = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(step) : 0;
    };
    root.querySelectorAll<HTMLElement>('[data-cursor-target]').forEach((el) => {
      el.addEventListener('pointerenter', (e) => {
        x = cx = e.clientX;
        y = cy = e.clientY;
        cursor.classList.add('is-on');
        step();
      });
      el.addEventListener('pointermove', (e) => {
        x = e.clientX;
        y = e.clientY;
        if (!loop) loop = requestAnimationFrame(step);
      });
      el.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
    });
    track.addEventListener('scroll', () => cursor.classList.remove('is-on'), { passive: true });
  }

  /* ---------- Inclinação 3D e reflexo nos cards ---------- */
  if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    root.querySelectorAll<HTMLElement>('.card-media').forEach((media) => {
      let raf = 0;
      let ev: PointerEvent | null = null;
      const apply = () => {
        raf = 0;
        if (!ev) return;
        const r = media.getBoundingClientRect();
        const px = (ev.clientX - r.left) / r.width;
        const py = (ev.clientY - r.top) / r.height;
        media.style.setProperty('--ry', `${((px - 0.5) * 9).toFixed(2)}deg`);
        media.style.setProperty('--rx', `${((0.5 - py) * 7).toFixed(2)}deg`);
        media.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        media.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      };
      media.addEventListener('pointerenter', () => media.classList.add('is-tilting'));
      media.addEventListener('pointermove', (e) => {
        ev = e;
        if (!raf) raf = requestAnimationFrame(apply);
      });
      media.addEventListener('pointerleave', () => {
        media.classList.remove('is-tilting');
        media.style.removeProperty('--rx');
        media.style.removeProperty('--ry');
      });
    });
  }
}
