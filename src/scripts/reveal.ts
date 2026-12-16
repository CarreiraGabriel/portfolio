/**
 * Revela elementos com [data-reveal] / [data-reveal-lines] quando entram na
 * tela. Sem IntersectionObserver (ou sem JS), o CSS mantém tudo visível.
 */
const targets = document.querySelectorAll<HTMLElement>('[data-reveal], [data-reveal-lines]');

if (!('IntersectionObserver' in window)) {
  targets.forEach((el) => el.classList.add('is-in'));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.01 },
  );
  targets.forEach((el) => io.observe(el));
}
