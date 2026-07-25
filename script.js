const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Header background on scroll
const header = document.getElementById('header');
const onScroll = () => {
  header.classList.toggle('is-scrolled', window.scrollY > 8);
};
onScroll();
window.addEventListener('scroll', onScroll, { passive: true });

// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const nav = document.getElementById('nav');
navToggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});
nav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// Count a metric up from zero, in whole steps, respecting reduced motion
function countUp(el) {
  const target = parseInt(el.textContent, 10);
  if (prefersReducedMotion || Number.isNaN(target)) return;

  const duration = 900;
  const start = performance.now();
  el.textContent = '0';

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = String(Math.round(eased * target));
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// Scroll reveal — also drives the dashboard's corner-bracket lock-in and count-up
const revealEls = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        if (entry.target.classList.contains('dashboard-mock')) {
          entry.target.querySelectorAll('.metric__value').forEach(countUp);
        }
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);
revealEls.forEach((el) => observer.observe(el));

// Measure rail — the vertical tick tracks scroll position (desktop, motion-safe only)
const measureTick = document.getElementById('measureTick');
if (measureTick && !prefersReducedMotion) {
  const rail = measureTick.parentElement;
  let ticking = false;

  const updateTick = () => {
    const railHeight = rail.getBoundingClientRect().height;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const fraction = docHeight > 0 ? Math.min(Math.max(window.scrollY / docHeight, 0), 1) : 0;
    measureTick.style.transform = `translateY(${fraction * (railHeight - 2)}px)`;
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateTick);
      ticking = true;
    }
  }, { passive: true });

  window.addEventListener('resize', updateTick);
  updateTick();
}

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();
