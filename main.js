// Count the receipt numbers up once the receipt is on screen.
const fmt = n => n.toLocaleString('en-US');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const counters = document.querySelectorAll('.count');
function run(el) {
  const to = Number(el.dataset.to), start = performance.now(), dur = 1400;
  const tick = t => {
    const p = Math.min(1, (t - start) / dur), eased = 1 - Math.pow(1 - p, 3);
    el.textContent = fmt(Math.round(to * eased));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
if (!reduce && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { setTimeout(() => run(e.target), 700); io.unobserve(e.target); } });
  }, { threshold: .4 });
  counters.forEach(c => { c.textContent = '0'; io.observe(c); });
}
