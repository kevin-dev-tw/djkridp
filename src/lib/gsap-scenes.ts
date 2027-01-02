// GSAP-Laufzeit — wird per dynamic import nur bei pointer:fine geladen,
// damit das Hauptbundle schlank bleibt und Mobile nichts davon mitbekommt.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, ScrollToPlugin);

export const isReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ScrollSmoother — persistent, sprachunabhängig (Neuaufbau würde Scrollposition zurücksetzen)
export function initSmoother(onReady: () => void): () => void {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  const wrapper = document.getElementById('smooth-wrapper');
  if (wrapper) wrapper.classList.add('smooth-active');
  let cancelled = false;
  const raf1 = requestAnimationFrame(() => requestAnimationFrame(() => {
    if (cancelled) return;
    try {
      window.smoother = ScrollSmoother.create({
        smooth: isReduced() ? 0 : 1.1,
        effects: false
      });
    } catch {
      if (wrapper) wrapper.classList.remove('smooth-active');
    }
    onReady();
  }));
  return () => {
    cancelled = true;
    cancelAnimationFrame(raf1);
    window.smoother?.kill?.();
    window.smoother = undefined;
  };
}

// Alle Scroll-Szenen — werden bei Sprachwechsel revertiert & frisch aufgebaut,
// weil React die Titel-Texte neu rendert und die .char-Spans neu entstehen.
export function initScenes(root: HTMLElement) {
  return gsap.context(() => {
    // Von GSAP übernommene Elemente: CSS-Animationen aus, um transform/opacity-Konflikte zu vermeiden
    gsap.utils.toArray<HTMLElement>('.section-title, .bio-dossier-card, .tour-card, .work-card, .contact-group, .contact-link')
      .forEach(el => { el.style.animation = 'none'; });

    // 0. Hero-Titel-Entrance — Zeichen-Aufstieg mit Maske (Chars kommen aus <CharSplit/>)
    const heroTitle = root.querySelector<HTMLElement>('.hero-title');
    if (heroTitle) {
      heroTitle.style.animation = 'none';
      heroTitle.style.opacity = '1';
      const heroChars = heroTitle.querySelectorAll('.char');
      if (heroChars.length) {
        // wie unten: Pixel-y-Rest aus ctx.revert() entfernen
        gsap.set(heroChars, { clearProps: 'transform' });
        gsap.fromTo(heroChars, { yPercent: 120 }, {
          yPercent: 0,
          duration: 0.65,
          stagger: 0.045,
          ease: 'power3.out',
          delay: 0.2
        });
      }
    }

    // 2. Hero-Halbtonpunkte — Scroll-Drift (per CSS-Variable gesteuerte ::before-Transform)
    const home = root.querySelector<HTMLElement>('#home');
    if (home) {
      ScrollTrigger.create({
        trigger: '#home', start: 'top top', end: 'bottom top', scrub: true,
        onUpdate: self => home.style.setProperty('--dots-y', (self.progress * -60) + 'px')
      });
    }

    // 3. Abschnittstitel — zeichenweise aus Maske nach oben gestaffelt
    root.querySelectorAll<HTMLElement>('.section-title').forEach(title => {
      title.style.opacity = '1';
      const chars = title.querySelectorAll('.char');
      if (!chars.length) return;
      // ctx.revert() beim Langwechsel backt yPercent in einen Pixel-y-Rest
      // (122.887px) — yPercent-Sets loeschen ihn nicht, also erst raeumen
      gsap.set(chars, { clearProps: 'transform' });
      // Schon ueberscrollte Titel direkt sichtbar lassen (kein Re-Animieren)
      if (title.getBoundingClientRect().top < window.innerHeight * 0.88) return;
      gsap.set(chars, { yPercent: 120 });
      gsap.to(chars, {
        yPercent: 0,
        duration: 0.55,
        stagger: 0.035,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: title,
          start: 'top 88%',
          toggleActions: 'play none none none'
        }
      });
    });

    // 4. Setlist-Listen — ScrollTrigger.batch-Stapel-Reveal
    [
      '.bio-dossier-card',
      '.tour-card',
      '.works-cards-grid .work-card',
      '.contact-links .contact-group-label, .contact-links .contact-link:not(.disabled)'
    ].forEach(sel => {
      const items = gsap.utils.toArray<HTMLElement>(sel);
      if (!items.length) return;
      gsap.set(items, { opacity: 0, y: 14 });
      const sts = ScrollTrigger.batch(items, {
        start: 'top 88%',
        onEnter: batch => gsap.to(batch, {
          opacity: 1, y: 0, duration: 0.6, stagger: 0.05,
          ease: 'power3.out'
        })
      });
      // Schon passierte Eintraege direkt im Endzustand halten (Langwechsel-Rebuild)
      sts.forEach(st => { if (st.trigger && st.progress > 0) gsap.set(st.trigger, { opacity: 1, y: 0 }); });
    });

    // 4.5 About-Bild — Clip-Reveal durch Abschnitts-Stapel ersetzt (Konflikt mit Pinning)
    const aboutImg = root.querySelector<HTMLElement>('.about-image');
    if (aboutImg) gsap.set(aboutImg, { clipPath: 'inset(0% 0% 0% 0%)' });

    // 4.6 Tours — Pinned Horizontal-Scrub: Sektion pinnt, Karten fahren seitlich durch
    const tours = root.querySelector<HTMLElement>('#tours');
    const toursTrack = root.querySelector<HTMLElement>('.tours-grid');
    const toursWrap = tours?.querySelector<HTMLElement>('.wrap');
    if (tours && toursTrack && toursWrap && window.matchMedia('(min-width: 1024px)').matches) {
      const headerH = root.querySelector<HTMLElement>('.header')?.offsetHeight || 72;
      const dist = () => Math.max(0, toursTrack.scrollWidth - toursWrap.clientWidth);
      gsap.to(toursTrack, {
        x: () => -dist(),
        ease: 'none',
        scrollTrigger: {
          trigger: tours,
          start: `top ${headerH}px`,
          end: () => `+=${dist() + 120}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });
    }

    // 5. Media-Embeds — Parallax-Drift entfernt:
    // Scrub-Transform auf schwergewichtigen iframe-Containern (Spotify, SoundCloud,
    // Twitch, YouTube) erzwingt pro Scroll-Frame ein Re-Compositing der Embeds = Jank.

    // 6. Header-Fortschrittslinie — reagiert live auf den Scroll-Fortschritt
    const progressTargets = root.querySelectorAll<HTMLElement>('.header, .scroll-progress-bar');
    if (progressTargets.length) {
      ScrollTrigger.create({
        start: 0, end: 'max',
        onUpdate: self => {
          progressTargets.forEach(el => el.style.setProperty('--scroll-progress', String(self.progress)));
        }
      });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
  }, root);
}
