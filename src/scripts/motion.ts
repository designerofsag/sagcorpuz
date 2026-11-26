import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* One soft curve and short timings everywhere: things settle into place, nothing flies in. */
const EASE = 'power2.out';
const DUR = 0.8;
const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => Array.from(c.querySelectorAll<T>(s));

/** Containers whose direct children enter one after another. */
const GROUPS = '.grid, .gal, .stats, .others, .dv-pol, .pol, .ct__list, .ctas__grid, .hist-pics, .mis-pics, .pr-pics, .dv-pics, .tl, .people';
/** Things that animate as a whole inside a group: skip them in the other passes. */
const inGroup = (el: Element) => !!el.parentElement?.closest(GROUPS);

/** The first-visit loader (Loader.astro) resolves this when the page should open. */
const withLoader = root.classList.contains('is-loading');
const loaderDone: Promise<void> = (window as unknown as { __sagLoader?: Promise<void> }).__sagLoader ?? Promise.resolve();

function release() {
  root.classList.remove('js-motion');
  root.classList.add('motion-ready');
}

if (reduce) release();
else init().catch(() => release());

async function init() {
  /* ---------------- Smooth scroll: light inertia, no long glide ---------------- */
  const lenis = new Lenis({ lerp: 0.14, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  if (withLoader) {
    lenis.stop();
    loaderDone.then(() => lenis.start());
  }

  // Same-page anchors glide instead of jumping.
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname.replace(/\/$/, '') !== location.pathname.replace(/\/$/, '') || !url.hash) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: -90, duration: 0.9 });
    history.replaceState(null, '', url.hash);
  });
  // The mobile menu and dialogs pause the page scroll.
  window.addEventListener('menu', (e) => ((e as CustomEvent<boolean>).detail ? lenis.stop() : lenis.start()));
  $$('dialog').forEach((d) => {
    new MutationObserver(() => (d.open ? lenis.stop() : lenis.start())).observe(d, { attributes: true, attributeFilter: ['open'] });
  });

  await document.fonts.ready;

  header();
  homeHero();
  pageIntro();
  fades();
  groups();
  reveals();
  parallax();
  counters();
  scrubWords();
  expand();

  release();
  ScrollTrigger.refresh();
  if (location.hash) {
    const t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t) lenis.scrollTo(t, { offset: -90, immediate: true });
  }
}

/** A quiet entrance: a short rise with a fade. */
const rise = (y = 16) => ({ y, autoAlpha: 0, duration: DUR, ease: EASE });

/* ---------------- Header: hides on the way down, returns on the way up ---------------- */
function header() {
  const hdr = $('[data-hdr]');
  if (!hdr) return;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      hdr.classList.toggle('is-scrolled', y > 10);
      hdr.classList.toggle('is-hidden', self.direction === 1 && y > 320 && !hdr.matches(':hover, :focus-within'));
    },
  });
  const hero = $('[data-hero]');
  if (hero) {
    hdr.classList.add('is-over');
    ScrollTrigger.create({
      trigger: '.statement',
      start: 'top 80px',
      onEnter: () => hdr.classList.remove('is-over'),
      onLeaveBack: () => hdr.classList.add('is-over'),
    });
  }
}

/* ---------------- Home hero: the picture settles, the text fades in; the page scrolls freely ---------------- */
function homeHero() {
  const hero = $('[data-hero]');
  if (!hero) return;
  const img = $('[data-hero-img]', hero)!;
  const content = $('[data-hero-content]', hero)!;
  const cue = $('[data-hero-cue]', hero);

  gsap.set(hero, { autoAlpha: 1 });
  const tl = gsap.timeline({ defaults: { ease: EASE }, paused: true });
  tl.fromTo(img, { scale: 1.06 }, { scale: 1, duration: 1.6 }, 0)
    .from(['[data-hero-eyebrow]', '[data-hero-title]'], { ...rise(20), stagger: 0.08 }, 0.1)
    .from($$('[data-hero-actions] > *', hero), { ...rise(), stagger: 0.06 }, 0.3);
  if (cue) tl.from(cue, { autoAlpha: 0, duration: DUR }, 0.6);
  loaderDone.then(() => tl.play());

  // As the page moves on, the picture drifts a little slower and the text fades out.
  gsap.fromTo(img, { yPercent: 0 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
  gsap.fromTo(content, { autoAlpha: 1 }, { autoAlpha: 0, y: -24, ease: 'none', immediateRender: false, scrollTrigger: { trigger: hero, start: '40% top', end: 'bottom top', scrub: true } });
}

/* ---------------- Inner pages: the first screen fades in on load ---------------- */
function pageIntro() {
  const first = $('main > section:first-child');
  if (!first || first.hasAttribute('data-hero')) return;
  gsap.set(first, { autoAlpha: 1 });
  const tl = gsap.timeline({ defaults: { ease: EASE }, delay: 0.05, paused: true });
  loaderDone.then(() => tl.play());
  const parts = $$('.phero__crumbs, .h1, .eyebrow, .lead, .tags, .btn, .phero__grid .h4, .ct__sel', first).filter((el) => !inGroup(el) && !el.closest('.phero__media'));
  if (parts.length) tl.from(parts, { ...rise(), stagger: 0.05 }, 0);

  const media = $('.phero__media .media', first);
  if (media) {
    const img = $('img', media)!;
    tl.from(media, { autoAlpha: 0, duration: 1 }, 0.2);
    // Pictures with text in them (PageHero `whole`) must stay uncropped: no zoom.
    if (!media.hasAttribute('data-whole')) tl.fromTo(img, { scale: 1.06 }, { scale: 1, duration: 1.4 }, 0.2);
  }
  const s25 = $('.s25-hero__img', first);
  if (s25) tl.fromTo(s25, { scale: 1.05, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 1.4 }, 0);
  const sideMedia = $('.ct__map .media', first);
  if (sideMedia) tl.from(sideMedia, { autoAlpha: 0, duration: 1 }, 0.2);
}

/* ---------------- Headings and body copy fade up softly ---------------- */
function fades() {
  const sel = 'main .h2, main .lead, main .head p, main .stack > p, main .stack > .link, main .btn-row, main .eyebrow, main .muted, .mis-st__text, .mis-st__logo, .dv-people__num, .dv-people__t, .infra__box p, .cycle__ps, .tm-logo, .tags';
  $$(sel).forEach((el) => {
    if (inGroup(el) || el.closest('[data-hero], main > section:first-child, .cta, .card, .val, [data-scrub-words]')) return;
    gsap.from(el, { ...rise(), scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });
}

/* ---------------- Cards, tiles and rows arrive in a light sequence ---------------- */
function groups() {
  $$(GROUPS).forEach((g) => {
    if (g.parentElement?.closest(GROUPS) || g.closest('main > section:first-child')) return;
    const items = Array.from(g.children) as HTMLElement[];
    if (!items.length) return;
    gsap.set(items, { y: 20, autoAlpha: 0 });
    ScrollTrigger.batch(items, {
      start: 'top 94%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          y: 0,
          autoAlpha: 1,
          duration: DUR,
          ease: EASE,
          stagger: 0.06,
          overwrite: true,
          clearProps: 'transform,opacity,visibility',
        }),
    });
  });
}

/* ---------------- Stand-alone pictures fade in ---------------- */
function reveals() {
  $$('.split > .media, .vid, .map, .pr-map, .s25-video, .about__media').forEach((m) => {
    if (inGroup(m) || m.closest('main > section:first-child')) return;
    gsap.from(m, { ...rise(24), duration: 1, scrollTrigger: { trigger: m, start: 'top 90%', once: true } });
  });
}

/* ---------------- A hint of depth on marked pictures ---------------- */
function parallax() {
  $$('[data-parallax] img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -3 }, { yPercent: 3, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* ---------------- Figures count up when they come into view ---------------- */
function counters() {
  $$('.stat__v, .dv-people__v, [data-count]').forEach((el) => {
    const raw = el.textContent?.trim() ?? '';
    const m = raw.match(/^(\D*)(\d+(?:[\s .,]\d{3})*)(.*)$/);
    if (!m) return;
    const [, pre, num, post] = m;
    const target = parseInt(num.replace(/\D/g, ''), 10);
    if (!target || target < 5) return;
    const grouped = /\d[\s ]\d/.test(num);
    const fmt = (v: number) => {
      const s = Math.round(v).toString();
      return grouped ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s;
    };
    const o = { v: 0 };
    el.textContent = pre + fmt(0) + post;
    gsap.to(o, {
      v: target,
      duration: 1.4,
      ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      onUpdate: () => (el.textContent = pre + fmt(o.v) + post),
      onComplete: () => (el.textContent = raw),
    });
  });
}

/* ---------------- The statement simply fades in as one block ---------------- */
function scrubWords() {
  $$('[data-scrub-words]').forEach((el) => {
    gsap.from(el, { ...rise(), duration: 1, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
}

/* ---------------- A framed picture opens a little as it arrives ---------------- */
function expand() {
  $$('[data-expand]').forEach((sec) => {
    const frame = $('[data-expand-frame]', sec)!;
    const img = $('[data-expand-img]', sec)!;
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 25%', scrub: true } });
    tl.fromTo(frame, { clipPath: 'inset(4% 3% 4% 3% round 24px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none' }, 0)
      .fromTo(img, { scale: 1.06 }, { scale: 1, ease: 'none' }, 0);
  });
}
