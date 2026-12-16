/**
 * Hero: relógio local e paralaxe do símbolo seguindo o cursor.
 * A paralaxe usa a propriedade `translate` (independente de `transform`),
 * então não conflita com a animação de abertura do símbolo.
 */

/* ---------- Relógio ---------- */
const clock = document.querySelector<HTMLTimeElement>('[data-clock]');
if (clock) {
  const fmt = new Intl.DateTimeFormat(document.documentElement.lang || 'pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: clock.dataset.tz,
    timeZoneName: 'short',
  });
  const tick = () => {
    const now = new Date();
    clock.textContent = fmt.format(now);
    clock.dateTime = now.toISOString();
  };
  tick();
  setInterval(tick, 15_000);
}

/* ---------- Paralaxe ---------- */
const hero = document.querySelector<HTMLElement>('[data-hero]');
const fine = matchMedia('(pointer: fine)').matches;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (hero && fine && !calm) {
  const parts = [...hero.querySelectorAll<SVGGElement>('.hero-symbol .bs-part')];
  const photo = hero.querySelector<HTMLElement>('.photo');
  let tx = 0,
    ty = 0,
    cx = 0,
    cy = 0,
    raf = 0;

  const loop = () => {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    for (const p of parts) {
      const d = Number(p.dataset.depth ?? 1);
      p.style.translate = `${(cx * 26 * d).toFixed(2)}px ${(cy * 26 * d).toFixed(2)}px`;
    }
    if (photo) photo.style.translate = `${(-cx * 10).toFixed(2)}px ${(-cy * 10).toFixed(2)}px`;
    raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(loop) : 0;
  };
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(loop);
  };

  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width - 0.5;
    ty = (e.clientY - r.top) / r.height - 0.5;
    kick();
  });
  hero.addEventListener('pointerleave', () => {
    tx = ty = 0;
    kick();
  });
}
