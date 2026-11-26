import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

const root = document.documentElement;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'expo.out';
const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => c.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) => Array.from(c.querySelectorAll<T>(s));

/** Containers whose direct children enter one after another. */
const GROUPS = '.grid, .gal, .cos__grid, .stats, .others, .dv-pol, .pol, .ct__list, .ctas__grid, .hist-pics, .mis-pics, .pr-pics, .dv-pics, .tl, .people';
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
  /* ---------------- Smooth scroll ---------------- */
  const lenis = new Lenis({
    duration: 1.15,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });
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
    lenis.scrollTo(target, { offset: -90, duration: 1.4 });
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
  headings();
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

/* ---------------- Home hero: cinematic intro, then the frame shrinks into a card ---------------- */
function homeHero() {
  const hero = $('[data-hero]');
  if (!hero) return;
  const frame = $('[data-hero-frame]', hero)!;
  const img = $('[data-hero-img]', hero)!;
  const content = $('[data-hero-content]', hero)!;
  const title = $('[data-hero-title]', hero)!;
  const cue = $('[data-hero-cue]', hero);
  const split = SplitText.create(title, { type: 'lines,words', mask: 'lines', linesClass: 'ln' });

  // Intro (runs once on load). Scroll tweens below use other elements/properties so the two never fight.
  const inner = document.createElement('div');
  inner.className = 'hero__inner';
  img.parentElement!.insertBefore(inner, img);
  inner.appendChild(img);

  gsap.set(hero, { autoAlpha: 1 });
  // Paused until the loader lets go. Behind the loader the picture is already full-bleed
  // (blurred), so it only settles from a zoom; without the loader it opens from a framed card.
  const tl = gsap.timeline({ defaults: { ease: EASE }, paused: true });
  const t0 = withLoader ? 0.15 : 1.05;
  if (!withLoader) tl.fromTo(inner, { clipPath: 'inset(16% 12% 16% 12% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.9, ease: 'expo.inOut' }, 0);
  tl.fromTo(img, { scale: withLoader ? 1.22 : 1.4 }, { scale: 1, duration: withLoader ? 2.2 : 2.6 }, 0)
    .from(split.words, { yPercent: 115, duration: 1.4, stagger: 0.08 }, t0)
    .from('[data-hero-eyebrow]', { y: 24, autoAlpha: 0, duration: 1.1 }, t0 + 0.1)
    .from($$('[data-hero-actions] > *', hero), { y: 28, autoAlpha: 0, duration: 1.1, stagger: 0.1 }, t0 + 0.35);
  if (cue) tl.from(cue, { autoAlpha: 0, y: -10, duration: 1 }, t0 + 0.75);
  loaderDone.then(() => tl.play());

  const mm = gsap.matchMedia();
  mm.add('(min-width: 768px)', () => {
    gsap.timeline({
      scrollTrigger: { trigger: hero, start: 'top top', end: '+=85%', scrub: 0.6, pin: true, anticipatePin: 1 },
    })
      .fromTo(frame, { clipPath: 'inset(0% 0% 0% 0% round 0px)' }, { clipPath: 'inset(7% 4.5% 7% 4.5% round 36px)', ease: 'none' }, 0)
      .fromTo(inner, { scale: 1 }, { scale: 1.12, ease: 'none' }, 0)
      .fromTo(content, { yPercent: 0, autoAlpha: 1 }, { yPercent: -35, autoAlpha: 0, ease: 'power1.in' }, 0)
      .to(cue, { autoAlpha: 0, duration: 0.15 }, 0);
  });
  mm.add('(max-width: 767px)', () => {
    gsap.fromTo(inner, { yPercent: 0 }, { yPercent: 14, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo(content, { autoAlpha: 1 }, { autoAlpha: 0, y: -40, ease: 'none', scrollTrigger: { trigger: hero, start: '35% top', end: 'bottom top', scrub: true } });
  });

  // A slow drift that follows the pointer.
  if (window.matchMedia('(pointer: fine)').matches) {
    const xTo = gsap.quickTo(img, 'x', { duration: 1.6, ease: 'power3' });
    const yTo = gsap.quickTo(img, 'y', { duration: 1.6, ease: 'power3' });
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      xTo(((e.clientX - r.left) / r.width - 0.5) * -28);
      yTo(((e.clientY - r.top) / r.height - 0.5) * -18);
    });
  }
}

/* ---------------- Inner pages: the first screen assembles on load ---------------- */
function pageIntro() {
  const first = $('main > section:first-child');
  if (!first || first.hasAttribute('data-hero')) return;
  gsap.set(first, { autoAlpha: 1 });
  const h1 = $('.h1', first);
  const tl = gsap.timeline({ defaults: { ease: EASE }, delay: 0.1, paused: true });
  loaderDone.then(() => tl.play());
  const crumbs = $('.phero__crumbs', first);
  if (crumbs) tl.from(crumbs, { y: 16, autoAlpha: 0, duration: 0.9 }, 0);
  if (h1) {
    h1.dataset.split = '1';
    const s = SplitText.create(h1, { type: 'lines,words', mask: 'lines', linesClass: 'ln' });
    tl.from(s.words, { yPercent: 115, duration: 1.3, stagger: 0.06 }, 0.1);
  }
  const rest = $$('.eyebrow, .lead, .tags, .btn, .phero__grid .h4, .ct__sel', first).filter((el) => !inGroup(el) && !el.closest('.phero__media'));
  if (rest.length) tl.from(rest, { y: 28, autoAlpha: 0, duration: 1.1, stagger: 0.08 }, 0.35);

  const media = $('.phero__media .media', first);
  if (media) {
    const img = $('img', media)!;
    tl.fromTo(media, { clipPath: 'inset(18% 8% 0% 8% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.6, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.25);
    // Pictures with text in them (PageHero `whole`) must stay uncropped: no zoom, no drift.
    if (!media.hasAttribute('data-whole')) {
      tl.fromTo(img, { scale: 1.35 }, { scale: 1.12, duration: 2.2 }, 0.25);
      gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: media, start: 'top bottom', end: 'bottom top', scrub: true } });
    }
  }
  const s25 = $('.s25-hero__img', first);
  if (s25) {
    tl.fromTo(s25, { scale: 1.2, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 2.2 }, 0);
    gsap.to(s25, { yPercent: 10, ease: 'none', scrollTrigger: { trigger: first, start: 'top top', end: 'bottom top', scrub: true } });
  }
  const sideMedia = $('.ct__map .media', first);
  if (sideMedia) tl.fromTo(sideMedia, { clipPath: 'inset(10% 10% 10% 10% round 24px)', autoAlpha: 0 }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', autoAlpha: 1, duration: 1.5, clearProps: 'clipPath' }, 0.3);
}

/* ---------------- Section headings rise word by word from behind a mask ---------------- */
function headings() {
  $$('main .h2, main .statement-skip').forEach((h) => {
    if (h.dataset.split || inGroup(h) || h.closest('.cta, .card, .val, [data-hero], main > section:first-child')) return;
    h.dataset.split = '1';
    const s = SplitText.create(h, { type: 'lines,words', mask: 'lines', linesClass: 'ln' });
    gsap.from(s.words, {
      yPercent: 115,
      duration: 1.2,
      ease: EASE,
      stagger: 0.05,
      scrollTrigger: { trigger: h, start: 'top 88%', once: true },
    });
  });
}

/* ---------------- Body copy fades up softly ---------------- */
function fades() {
  const sel = 'main .lead, main .head p, main .stack > p, main .stack > .link, main .btn-row, main .eyebrow, main .muted, .mis-st__text, .mis-st__logo, .dv-people__num, .dv-people__t, .infra__box p, .cycle__ps, .tm-logo, .tags';
  $$(sel).forEach((el) => {
    if (inGroup(el) || el.closest('[data-hero], main > section:first-child, .cta, .card, [data-scrub-words]')) return;
    gsap.from(el, {
      y: 36,
      autoAlpha: 0,
      duration: 1.2,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });
}

/* ---------------- Cards, tiles and rows arrive in sequence ---------------- */
function groups() {
  $$(GROUPS).forEach((g) => {
    if (g.parentElement?.closest(GROUPS) || g.closest('main > section:first-child')) return;
    const items = Array.from(g.children) as HTMLElement[];
    if (!items.length) return;
    const dense = g.matches('.gal');
    gsap.set(items, { y: dense ? 40 : 64, autoAlpha: 0, scale: dense ? 0.94 : 1 });
    ScrollTrigger.batch(items, {
      start: 'top 92%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, {
          y: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 1.25,
          ease: EASE,
          stagger: dense ? 0.05 : 0.1,
          overwrite: true,
          clearProps: 'transform,opacity,visibility',
        }),
    });
    // Photos inside the tiles settle from a slight zoom.
    $$('.media img, .val > img, .cta__bg', g).forEach((img) => {
      gsap.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.8, ease: EASE, clearProps: 'transform', scrollTrigger: { trigger: img, start: 'top 95%', once: true } });
    });
  });
}

/* ---------------- Stand-alone pictures open like a curtain ---------------- */
function reveals() {
  $$('.split > .media, .vid, .map, .pr-map, .s25-video, .about__media').forEach((m) => {
    if (inGroup(m) || m.closest('main > section:first-child')) return;
    const img = $('img', m);
    const tl = gsap.timeline({ scrollTrigger: { trigger: m, start: 'top 85%', once: true } });
    tl.fromTo(m, { clipPath: 'inset(14% 10% 14% 10% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 24px)', duration: 1.6, ease: 'expo.inOut', clearProps: 'clipPath' });
    if (img && !m.hasAttribute('data-parallax')) tl.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 2, ease: EASE, clearProps: 'transform' }, 0);
  });
}

/* ---------------- Gentle depth on marked pictures ---------------- */
function parallax() {
  $$('[data-parallax] img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

/* ---------------- Figures count up when they come into view ---------------- */
function counters() {
  $$('.stat__v, .dv-people__v, [data-count]').forEach((el) => {
    const raw = el.textContent?.trim() ?? '';
    const m = raw.match(/^(\D*)(\d+(?:[\s .,]\d{3})*)(.*)$/);
    if (!m) return;
    const [, pre, num, post] = m;
    const target = parseInt(num.replace(/\D/g, ''), 10);
    if (!target || target < 5) return;
    const grouped = /\d[\s ]\d/.test(num);
    const fmt = (v: number) => {
      const s = Math.round(v).toString();
      return grouped ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : s;
    };
    const o = { v: 0 };
    el.textContent = pre + fmt(0) + post;
    gsap.to(o, {
      v: target,
      duration: 2.2,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      onUpdate: () => (el.textContent = pre + fmt(o.v) + post),
      onComplete: () => (el.textContent = raw),
    });
  });
}

/* ---------------- Apple-style statement: words light up as you read ---------------- */
function scrubWords() {
  $$('[data-scrub-words]').forEach((el) => {
    const s = SplitText.create(el, { type: 'words', wordsClass: 'w' });
    gsap.fromTo(s.words, { opacity: 0.14 }, {
      opacity: 1,
      ease: 'none',
      stagger: 0.1,
      scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 42%', scrub: true },
    });
  });
}

/* ---------------- A framed picture grows to full bleed as it arrives ---------------- */
function expand() {
  $$('[data-expand]').forEach((sec) => {
    const frame = $('[data-expand-frame]', sec)!;
    const img = $('[data-expand-img]', sec)!;
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top 10%', scrub: 0.6 } });
    tl.fromTo(frame, { clipPath: 'inset(10% 7% 10% 7% round 36px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none' }, 0)
      .fromTo(img, { scale: 1.3 }, { scale: 1, ease: 'none' }, 0);
    gsap.fromTo(img, { yPercent: 0 }, { yPercent: 8, ease: 'none', immediateRender: false, scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom top', scrub: true } });
  });
}
