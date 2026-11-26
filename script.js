/* Agriculture Brand — behaviour only (no styles here, all visuals are in style.css) */
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('is-visible');
      revealObserver.unobserve(el);
      // Once the animation has played, drop the attribute so hover styles are not slowed down
      const delay = (Number(el.dataset.delay) || 0) * 100;
      setTimeout(() => el.removeAttribute('data-reveal'), 1100 + delay);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  revealEls.forEach((el) => revealObserver.observe(el));

  /* ---------- Count-up numbers ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const animateCount = (el) => {
    const target = Number(el.dataset.count);
    if (reduceMotion) { el.textContent = target; return; }
    const duration = 1800;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCount(entry.target);
      countObserver.unobserve(entry.target);
    });
  }, { threshold: 0.6 });
  counters.forEach((el) => { el.textContent = '0'; countObserver.observe(el); });

  /* ---------- Header: scrolled state + active link ---------- */
  const header = document.querySelector('.header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const navLinks = [...document.querySelectorAll('.nav__link')];
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((section) => section.id && sectionObserver.observe(section));

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  /* ---------- Products carousel ---------- */
  const track = document.getElementById('productTrack');
  const step = () => {
    const card = track.querySelector('.product');
    return card ? card.getBoundingClientRect().width + 16 : 240;
  };
  const prev = document.querySelector('.carousel__btn--prev');
  const next = document.querySelector('.carousel__btn--next');
  prev.addEventListener('click', () => {
    track.scrollBy({ left: -step(), behavior: 'smooth' });
  });
  next.addEventListener('click', () => {
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    if (atEnd) track.scrollTo({ left: 0, behavior: 'smooth' });
    else track.scrollBy({ left: step(), behavior: 'smooth' });
  });

  /* ---------- Reviews slider ---------- */
  const slides = [...document.querySelectorAll('#reviews .review')];
  let current = 0;
  let timer;
  const show = (index) => {
    const nextIndex = (index + slides.length) % slides.length;
    if (nextIndex === current) return;
    const old = slides[current];
    old.classList.remove('is-active');
    old.classList.add('is-leaving');
    setTimeout(() => old.classList.remove('is-leaving'), 600);
    slides[nextIndex].classList.add('is-active');
    current = nextIndex;
  };
  const autoplay = () => {
    clearInterval(timer);
    if (!reduceMotion) timer = setInterval(() => show(current + 1), 5500);
  };
  document.querySelector('.reviews__btn--prev').addEventListener('click', () => { show(current - 1); autoplay(); });
  document.querySelector('.reviews__btn--next').addEventListener('click', () => { show(current + 1); autoplay(); });
  autoplay();

  /* ---------- Broken external images: hide, CSS gradient backgrounds show through ---------- */
  document.querySelectorAll('img').forEach((img) => {
    const markBroken = () => img.classList.add('is-broken');
    img.addEventListener('error', markBroken);
    if (img.complete && img.naturalWidth === 0 && img.src) markBroken();
  });

  /* ---------- Subscribe form ---------- */
  const form = document.getElementById('subscribe');
  const msg = document.getElementById('subscribeMsg');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    msg.textContent = 'Thank you for subscribing!';
    form.reset();
    setTimeout(() => { msg.textContent = ''; }, 4000);
  });
});