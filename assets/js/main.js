/**
 * creative-new-portfolio — interactions de la page d'accueil.
 *
 * Une seule logique pour les quatre facettes, configurée par data-facet :
 * - souris : survol = aperçu, clic = épingler / refermer ;
 * - doigt : tap = ouvrir / refermer, tap ailleurs = refermer ;
 * - clavier : focus (Tab) = aperçu, Entrée/Espace = épingler, Échap = refermer.
 * GSAP anime le curseur, le slogan de fond et le collage ; sans GSAP, les états
 * restent fonctionnels grâce aux classes CSS (.no-gsap).
 *
 * Paramètres d'URL : ?demo=1 joue une boucle vitrine de 14 s sans curseur ;
 * ?demo=1&record=1 coupe l'horloge de GSAP pour piloter l'enregistrement image par image
 * (window.__seek(secondes)).
 */
(() => {
  'use strict';

  const root = document.documentElement;
  const gsap = window.gsap;
  const params = new URLSearchParams(location.search);
  const DEMO = params.get('demo') === '1';
  const RECORD = DEMO && params.get('record') === '1';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

  const DEMO_LOOP = 14; // durée de la boucle vitrine, en secondes

  // Rotation de repos de chaque image du collage (en degrés)
  const ROTATIONS = [-6, 4, -3, 5, -2];

  const layout = document.querySelector('.layout');
  const stage = document.querySelector('.stage');
  const stageContent = stage.firstElementChild;
  const list = document.querySelector('.facets');
  const toggle = document.querySelector('.motion-toggle');
  const cursor = document.querySelector('.cursor');

  /** @type {{name:string, el:HTMLElement, btn:HTMLButtonElement, logo:Element, link:HTMLAnchorElement, imgs:HTMLImageElement[], color:string, tl?:any, float?:any[]}[]} */
  const facets = [...document.querySelectorAll('.facet')].map((el) => ({
    name: el.dataset.facet,
    el,
    btn: el.querySelector('.facet__trigger'),
    logo: el.querySelector('.logo'),
    link: el.querySelector('.facet__link'),
    imgs: [...el.querySelectorAll('.facet__gallery img')],
    color: getComputedStyle(el).getPropertyValue('--facet-ink').trim(),
  }));

  let active = null;
  let pinned = false;
  let refocusing = false;
  let ambientPaused = false;
  /** Animations « d'ambiance » (> 5 s) que le bouton pause doit pouvoir arrêter. */
  const ambient = new Set();

  if (!gsap) root.classList.add('no-gsap');

  /* ------------------------------------------------------------------ */
  /* Chargement différé des images : à la première intention, pas avant */
  /* ------------------------------------------------------------------ */
  function warm() {
    root.classList.add('is-warm');
  }
  ['pointermove', 'pointerdown', 'keydown', 'focusin', 'touchstart'].forEach((type) =>
    window.addEventListener(type, warm, { once: true, passive: true }),
  );

  /* La galerie se cale sur la hauteur réelle de la scène */
  new ResizeObserver(([entry]) => {
    layout.style.setProperty('--stage-h', `${Math.round(entry.contentRect.height)}px`);
  }).observe(stage);

  /* ------------------------------------------------------------------ */
  /* Ouverture / fermeture                                               */
  /* ------------------------------------------------------------------ */
  function open(f, { pin = false } = {}) {
    if (active === f) {
      pinned = pinned || pin;
      return;
    }
    if (active) close(active);
    active = f;
    pinned = pin;
    warm();
    f.el.classList.remove('is-closing');
    f.el.classList.add('is-active');
    list.classList.add('has-active');
    f.btn.setAttribute('aria-expanded', 'true');
    animateIn(f);
  }

  function close(f) {
    if (!f || active !== f) return;
    active = null;
    pinned = false;
    f.el.classList.remove('is-active');
    f.el.classList.add('is-closing');
    list.classList.remove('has-active');
    f.btn.setAttribute('aria-expanded', 'false');
    animateOut(f);
  }

  function setActiveColor(color) {
    if (gsap) gsap.to(root, { '--active-color': color, duration: 0.4, ease: 'power2.out', overwrite: 'auto' });
    else root.style.setProperty('--active-color', color);
  }

  function animateIn(f) {
    setActiveColor(f.color);
    cursor.classList.add('is-expanded');
    if (!gsap) return;
    f.tl?.kill();
    killFloat(f);
    const calm = reduceMotion.matches && !DEMO;
    const tl = (f.tl = gsap.timeline({ defaults: { overwrite: 'auto' } }));
    tl.to(stageContent, { autoAlpha: 0, duration: 0.25 }, 0);
    if (calm) {
      tl.set(f.logo, { yPercent: 0 }, 0)
        .to([f.logo, f.link, ...f.imgs], { autoAlpha: 1, y: 0, scale: 1, duration: 0.3 }, 0)
        .set(f.imgs, { rotation: (i) => ROTATIONS[i] }, 0);
      return;
    }
    tl.fromTo(f.logo, { autoAlpha: 1, yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: 'expo.out' }, 0)
      .fromTo(f.link, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, 0.15)
      .fromTo(
        f.imgs,
        { autoAlpha: 0, y: 90, scale: 0.78, rotation: (i) => ROTATIONS[i] * 3 },
        { autoAlpha: 1, y: 0, scale: 1, rotation: (i) => ROTATIONS[i], duration: 1, ease: 'expo.out', stagger: 0.07 },
        0.05,
      )
      .call(() => startFloat(f));
  }

  function animateOut(f) {
    const done = () => f.el.classList.remove('is-closing');
    if (!active) {
      setActiveColor(getComputedStyle(root).getPropertyValue('--ink').trim());
      cursor.classList.remove('is-expanded');
    }
    if (!gsap) return done();
    f.tl?.kill();
    killFloat(f);
    const tl = (f.tl = gsap.timeline({ onComplete: done, defaults: { overwrite: 'auto' } }));
    tl.to(f.imgs, { autoAlpha: 0, y: -40, scale: 0.92, duration: 0.35, ease: 'power2.in', stagger: 0.03 }, 0)
      .to(f.logo, { yPercent: 110, duration: 0.35, ease: 'power2.in' }, 0)
      .to(f.link, { autoAlpha: 0, duration: 0.2 }, 0)
      .call(() => {
        if (!active) gsap.to(stageContent, { autoAlpha: 1, duration: 0.4, overwrite: 'auto' });
      }, null, 0.2);
  }

  /** Léger flottement des images tant que la facette est ouverte (pausable). */
  function startFloat(f) {
    if (reduceMotion.matches && !DEMO) return;
    f.float = f.imgs.map((img, i) =>
      registerAmbient(
        gsap.to(img, {
          y: i % 2 ? 10 : -10,
          rotation: ROTATIONS[i] + (i % 2 ? -1.5 : 1.5),
          duration: 2.4 + i * 0.35,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        }),
      ),
    );
  }

  function killFloat(f) {
    f.float?.forEach((t) => {
      ambient.delete(t);
      t.kill();
    });
    f.float = null;
  }

  function registerAmbient(tween) {
    ambient.add(tween);
    if (ambientPaused) tween.pause();
    return tween;
  }

  /* ------------------------------------------------------------------ */
  /* Écouteurs : souris, toucher, clavier                                */
  /* ------------------------------------------------------------------ */
  facets.forEach((f) => {
    f.el.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse' && !DEMO) open(f);
    });
    f.el.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse' && active === f && !pinned) close(f);
    });

    // Clic, tap, Entrée ou Espace : épingler, ou refermer si déjà épinglée
    f.btn.addEventListener('click', () => {
      if (active === f && pinned) close(f);
      else open(f, { pin: true });
    });

    // Tab : aperçu au focus clavier uniquement (pas au tap)
    f.btn.addEventListener('focus', () => {
      if (!refocusing && f.btn.matches(':focus-visible')) open(f);
    });
    f.el.addEventListener('focusout', (e) => {
      if (f.el.contains(e.relatedTarget)) return;
      if (active === f && !pinned && !f.el.matches(':hover')) close(f);
    });

    // Le curseur rond s'efface sur le lien : place au vrai curseur
    f.link.addEventListener('pointerenter', () => hideCursor(true));
    f.link.addEventListener('pointerleave', () => hideCursor(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !active) return;
    const f = active;
    const hadFocus = f.el.contains(document.activeElement);
    close(f);
    if (hadFocus) {
      refocusing = true;
      f.btn.focus();
      refocusing = false;
    }
  });

  // Tap ou clic en dehors des facettes : on referme
  document.addEventListener('pointerdown', (e) => {
    if (active && !e.target.closest('.facet')) close(active);
  });

  /* ------------------------------------------------------------------ */
  /* Curseur personnalisé : souris uniquement                            */
  /* ------------------------------------------------------------------ */
  let moveCursor = null;
  function setupCursor() {
    const enabled = finePointer.matches && !DEMO;
    root.classList.toggle('has-cursor', enabled);
    if (!enabled || !gsap || moveCursor) return;
    gsap.set(cursor, { xPercent: -50, yPercent: -50, autoAlpha: 0 });
    const xTo = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3.out' });
    const yTo = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3.out' });
    moveCursor = (e) => {
      if (e.pointerType !== 'mouse') return;
      const instant = reduceMotion.matches;
      xTo(e.clientX, instant ? e.clientX : undefined);
      yTo(e.clientY, instant ? e.clientY : undefined);
      if (!cursorHidden) gsap.to(cursor, { autoAlpha: 1, duration: 0.2, overwrite: 'auto' });
    };
    window.addEventListener('pointermove', moveCursor, { passive: true });
    document.addEventListener('pointerleave', () => gsap.to(cursor, { autoAlpha: 0, duration: 0.2 }));
  }

  let cursorHidden = false;
  function hideCursor(hidden) {
    cursorHidden = hidden;
    if (gsap && root.classList.contains('has-cursor')) gsap.to(cursor, { autoAlpha: hidden ? 0 : 1, duration: 0.15, overwrite: 'auto' });
  }

  // Agrandissement du cercle au-dessus d'un mot, avec un léger tremblement
  let shake = null;
  function syncCursorState() {
    if (!gsap) return;
    const on = cursor.classList.contains('is-expanded');
    gsap.to('.cursor__outer', { scale: on ? 1.6 : 1, transformOrigin: '50% 50%', duration: on ? 0.8 : 0.4, ease: 'expo.out' });
    shake ??= gsap.to('.cursor__inner', { x: 2, y: -2, duration: 0.08, ease: 'none', yoyo: true, repeat: -1, paused: true });
    if (on && !ambientPaused && !reduceMotion.matches) shake.play();
    else {
      shake.pause();
      gsap.set('.cursor__inner', { x: 0, y: 0 });
    }
  }
  new MutationObserver(syncCursorState).observe(cursor, { attributes: true, attributeFilter: ['class'] });

  /* ------------------------------------------------------------------ */
  /* Slogan de fond + bouton pause (WCAG 2.2.2)                          */
  /* ------------------------------------------------------------------ */
  const marqueeTweens = [];
  function startMarquee() {
    if (!gsap || marqueeTweens.length) return;
    document.querySelectorAll('.marquee__row').forEach((row, i) => {
      const track = row.querySelector('.marquee__track');
      if (row.children.length === 1) row.append(track.cloneNode(true), track.cloneNode(true));
      const tracks = row.querySelectorAll('.marquee__track');
      const toLeft = i % 2 === 1;
      // En démo, un va-et-vient de DEMO_LOOP secondes pour que la vidéo boucle sans saut
      const tween = DEMO
        ? gsap.fromTo(
            tracks,
            { xPercent: toLeft ? -20 : -32 },
            { xPercent: toLeft ? -32 : -20, duration: DEMO_LOOP / 2, ease: 'sine.inOut', yoyo: true, repeat: -1 },
          )
        : gsap.fromTo(
            tracks,
            { xPercent: toLeft ? 0 : -100 },
            { xPercent: toLeft ? -100 : 0, duration: 70 + i * 14, ease: 'none', repeat: -1 },
          );
      marqueeTweens.push(registerAmbient(tween));
    });
  }

  function stopMarquee() {
    marqueeTweens.splice(0).forEach((t) => {
      ambient.delete(t);
      t.progress(0).kill();
    });
  }

  function setAmbientPaused(paused) {
    ambientPaused = paused;
    ambient.forEach((t) => (paused ? t.pause() : t.resume()));
    syncCursorState();
    toggle.dataset.state = paused ? 'paused' : 'playing';
    toggle.querySelector('.motion-toggle__label').textContent = paused
      ? "Relancer l'animation"
      : "Mettre en pause l'animation";
  }

  toggle.addEventListener('click', () => setAmbientPaused(!ambientPaused));

  function applyMotionPreference() {
    const calm = reduceMotion.matches && !DEMO;
    if (calm) stopMarquee();
    else startMarquee();
    // Le bouton n'a de sens que si quelque chose bouge en continu
    toggle.hidden = calm || !gsap || DEMO;
  }

  /* ------------------------------------------------------------------ */
  /* Mode vitrine : ?demo=1                                              */
  /* ------------------------------------------------------------------ */
  function runDemo() {
    root.classList.add('is-demo');
    warm();
    if (RECORD) {
      // Horloge pilotée de l'extérieur : window.__seek(t) rend l'état à t secondes du début
      gsap.ticker.remove(gsap.updateRoot);
      const start = gsap.ticker.time;
      window.__seek = (t) => gsap.updateRoot(start + t);
    }
    const SLOT = 3.3;
    const OPEN_FOR = 2.7;
    const demo = gsap.timeline({ repeat: -1 });
    facets.forEach((f, i) => {
      demo.call(() => open(f, { pin: true }), null, 0.6 + i * SLOT);
      demo.call(() => close(f), null, 0.6 + i * SLOT + OPEN_FOR);
    });
    demo.set({}, {}, DEMO_LOOP);
    window.__demoLoop = DEMO_LOOP;
  }

  /* ------------------------------------------------------------------ */
  /* Démarrage                                                           */
  /* ------------------------------------------------------------------ */
  if (gsap) {
    gsap.set(facets.map((f) => f.logo), { yPercent: 110, autoAlpha: 1 });
    gsap.set(facets.map((f) => f.link), { autoAlpha: 0 });
    gsap.set(facets.flatMap((f) => f.imgs), { xPercent: -50, yPercent: -50, autoAlpha: 0 });
  }
  if (DEMO && gsap) runDemo();
  setupCursor();
  applyMotionPreference();
  reduceMotion.addEventListener('change', applyMotionPreference);
  finePointer.addEventListener('change', setupCursor);
})();
