'use strict';

/* ===== EDIT YOUR DETAILS HERE ===== */
const CONFIG = {
  whatsapp: '917373317718',   // country code + number, digits only, e.g. 91XXXXXXXXXX
  email: 'dharneeshroyaldigitalinvitatio@gmail.com',
  location: 'Siruvalur, Gobichettipalayam.'
};

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

/* Contact details */
const number = CONFIG.whatsapp.replace(/\D/g, '');
const waUrl = (msg) => `https://wa.me/${number}?text=${encodeURIComponent(msg)}`;
if (number) $('#phoneText').textContent = '+' + number;
if (CONFIG.email) $('#emailText').textContent = CONFIG.email;
if (CONFIG.location) $('#placeText').textContent = CONFIG.location;
$('#year').textContent = new Date().getFullYear();

/* Toast */
const toast = $('#toast');
let toastTimer;
function notify(text) {
  // An open modal dialog covers the page, so the message has to live inside it.
  (lightbox.open ? lightbox : document.body).append(toast);
  toast.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.textContent = ''), 4000);
}

/* WhatsApp buttons */
function setWhatsApp(link, message) {
  link.dataset.wa = message;
  if (!number) return;
  link.href = waUrl(message);
  link.target = '_blank';
  link.rel = 'noopener';
}
$$('[data-wa]').forEach((a) => setWhatsApp(a, a.dataset.wa));
document.addEventListener('click', (e) => {
  if (!number && e.target.closest('[data-wa]')) {
    e.preventDefault();
    notify('WhatsApp is coming soon. Please message us on Instagram.');
  }
});

/* Navigation */
const nav = $('#nav');
const burger = $('.burger');
const menu = $('#menu');
function toggleMenu(open) {
  menu.classList.toggle('is-open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}
burger.addEventListener('click', () => toggleMenu(!menu.classList.contains('is-open')));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) toggleMenu(false); });
document.addEventListener('click', (e) => { if (!nav.contains(e.target)) toggleMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleMenu(false); });
addEventListener('scroll', () => nav.classList.toggle('is-scrolled', scrollY > 10), { passive: true });

/* Reveal on scroll and current section */
if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('is-visible'); reveal.unobserve(en.target); }
  }), { threshold: 0.08 });
  $$('.reveal').forEach((el) => reveal.observe(el));

  const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    $$('a:not(.btn)', menu).forEach((a) => a.classList.toggle('is-current', a.hash === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => spy.observe(s));
} else {
  $$('.reveal').forEach((el) => el.classList.add('is-visible'));
}

/* Portfolio filters */
const works = $$('.work');
$$('.filter').forEach((button) => button.addEventListener('click', () => {
  $$('.filter').forEach((b) => {
    b.classList.toggle('is-active', b === button);
    b.setAttribute('aria-pressed', b === button);
  });
  works.forEach((w) => {
    w.hidden = button.dataset.filter !== 'all' && w.dataset.category !== button.dataset.filter;
    w.classList.add('is-visible');
  });
}));

/* Lightbox: steps through the designs currently shown */
const lightbox = $('#lightbox');
const lbImg = $('#lbImg');
const lbTitle = $('#lbTitle');
const lbOrder = $('#lbOrder');
let shown = [];
let index = 0;

function show(i) {
  index = (i + shown.length) % shown.length;
  const work = shown[index];
  const img = $('img', work);
  const name = $('.work__name', work).textContent;
  lbImg.src = img.src;
  lbImg.alt = img.alt;
  lbTitle.textContent = name;
  setWhatsApp(lbOrder, `Hello! I would like to order the "${name}" design.`);
}
lbOrder.dataset.wa = '';
works.forEach((work) => $('.work__btn', work).addEventListener('click', () => {
  shown = works.filter((w) => !w.hidden);
  show(shown.indexOf(work));
  lightbox.showModal();
  document.body.classList.add('lock');
}));
$('.lightbox__close').addEventListener('click', () => lightbox.close());
$('.lightbox__nav--prev').addEventListener('click', () => show(index - 1));
$('.lightbox__nav--next').addEventListener('click', () => show(index + 1));
lightbox.addEventListener('close', () => document.body.classList.remove('lock'));
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });
lightbox.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') show(index - 1);
  if (e.key === 'ArrowRight') show(index + 1);
});
let startX = null;
lightbox.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
lightbox.addEventListener('touchend', (e) => {
  if (startX === null) return;
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
  startX = null;
});
