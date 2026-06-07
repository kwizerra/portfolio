/* =====================================================
   MAIN.JS — Shaun Tamale Portfolio
   Smooth scroll: Lenis
   Scroll choreography: GSAP + ScrollTrigger
   ===================================================== */

// ---- REDUCED MOTION CHECK ----
// If the user has requested reduced motion, we degrade gracefully:
// elements are shown instantly, no scroll-driven animation plays.
const prefersReducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;

// ---- GSAP SETUP ----
gsap.registerPlugin(ScrollTrigger);

// ---- LENIS SMOOTH SCROLL ----
// Use GSAP's ticker to drive Lenis so ScrollTrigger stays in sync.
const lenis = new Lenis({
  duration: 1.15,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smooth: true,
  smoothTouch: false, // native touch on mobile feels better
  touchMultiplier: 1.8,
});

// Feed Lenis into GSAP ticker
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(0);

// Keep ScrollTrigger in sync with Lenis scroll position
lenis.on('scroll', () => ScrollTrigger.update());

// ---- NAV SCROLL STATE ----
lenis.on('scroll', ({ scroll }) => {
  const nav = document.querySelector('.nav');
  if (nav) {
    nav.classList.toggle('scrolled', scroll > 60);
  }
});

// =====================================================
// UTILITY: Split text into char-mask / char spans
// Called on [data-split] elements before any animation.
// =====================================================
function splitChars(el) {
  const text = el.textContent.trim();
  el.innerHTML = text
    .split('')
    .map(
      (c) =>
        `<span class="char-mask"><span class="char">${
          c === ' ' ? '&nbsp;' : c
        }</span></span>`
    )
    .join('');
  return el.querySelectorAll('.char');
}

// Run char split immediately (before animations so they have targets)
const splitEls = document.querySelectorAll('[data-split]');
const charGroups = [];
splitEls.forEach((el) => {
  charGroups.push(splitChars(el));
});

// =====================================================
// REDUCED MOTION FALLBACK
// If reduced motion is preferred, show all hidden
// elements immediately and bail out of animation setup.
// =====================================================
if (prefersReducedMotion) {
  gsap.set(
    [
      '.hero-top-meta',
      '.hero-photo',
      '.hero-descriptor',
      '.char',
      '.about-line > *',
      '.about-body',
      '.about-fact',
      '.section-rule',
      '.work-heading',
      '.project',
      '.project-slot',
      '.contact-line',
    ],
    { opacity: 1, x: 0, y: 0, scale: 1, yPercent: 0 }
  );

  // Still show skill words — just show them all at once without animation
  document.querySelectorAll('.skill-word').forEach((w, i) => {
    if (i === 0) gsap.set(w, { opacity: 1 });
  });
  document.querySelectorAll('.skill-desc').forEach((d, i) => {
    if (i === 0) gsap.set(d, { opacity: 1 });
  });
} else {
  initAnimations();
}

// =====================================================
// MAIN ANIMATION INIT
// =====================================================
function initAnimations() {

  // ==================================================
  // 1. HERO — PAGE LOAD ANIMATION
  // Characters rise from below the line, staggered.
  // Photo and metadata fade in after.
  // ==================================================

  // Set initial hidden states for non-split elements
  gsap.set('.hero-top-meta', { opacity: 0 });
  gsap.set('.hero-photo', { opacity: 0, y: 30, scale: 0.95 });
  gsap.set('.hero-descriptor', { opacity: 0, y: 24 });

  // All chars start below their clip box
  gsap.set(charGroups[0], { yPercent: 110 }); // SHAUN
  gsap.set(charGroups[1], { yPercent: 110 }); // TAMALE

  const heroLoadTl = gsap.timeline({ delay: 0.15 });

  // "SHAUN" — characters rise, staggered left to right
  heroLoadTl.to(charGroups[0], {
    yPercent: 0,
    duration: 1.0,
    stagger: 0.055,
    ease: 'power4.out',
  });

  // "TAMALE" — overlaps with SHAUN, slightly delayed
  heroLoadTl.to(
    charGroups[1],
    {
      yPercent: 0,
      duration: 1.0,
      stagger: 0.05,
      ease: 'power4.out',
    },
    '-=0.7'
  );

  // Photo slides up and fades in
  heroLoadTl.to(
    '.hero-photo',
    {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 1.1,
      ease: 'power3.out',
    },
    '-=0.6'
  );

  // Metadata and descriptor fade in
  heroLoadTl.to(
    ['.hero-top-meta', '.hero-descriptor'],
    {
      opacity: 1,
      y: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: 'power3.out',
    },
    '-=0.7'
  );

  // ==================================================
  // 2. HERO — SCROLL PARALLAX
  // As visitor scrolls down, the two name rows drift
  // apart horizontally while the photo rises faster.
  // Creates the sense of layers at different depths.
  // ==================================================

  const heroParallaxTl = gsap.timeline({
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: 0.8,
    },
  });

  // SHAUN: drifts left and compresses
  heroParallaxTl.to('.hero-row-top', { x: '-3vw', ease: 'none' }, 0);

  // TAMALE: drifts right
  heroParallaxTl.to('.hero-row-bottom', { x: '3vw', ease: 'none' }, 0);

  // Photo: rises faster than everything else (strongest parallax depth)
  heroParallaxTl.to(
    '.hero-photo',
    {
      y: '-9%',
      scale: 1.04,
      ease: 'none',
    },
    0
  );

  // Descriptor: fades and slides up as hero leaves
  heroParallaxTl.to(
    '.hero-descriptor',
    {
      opacity: 0,
      y: '-10vh',
      ease: 'none',
    },
    0
  );

  // Ticker fades on scroll
  heroParallaxTl.to(
    '.ticker-wrap',
    {
      opacity: 0,
      ease: 'none',
    },
    0
  );

  // ==================================================
  // 3. ABOUT — SCROLL REVEAL
  // Each heading line swings in from a different
  // direction as the section enters the viewport.
  // ==================================================

  // Section rule line extends
  gsap.fromTo(
    '.about .section-rule',
    { scaleX: 0 },
    {
      scaleX: 1,
      duration: 1.4,
      ease: 'power3.inOut',
      scrollTrigger: {
        trigger: '.about',
        start: 'top 80%',
        toggleActions: 'play none none none',
      },
    }
  );

  // Heading lines animate from opposite directions
  const aboutLines = document.querySelectorAll('.about-line');
  aboutLines.forEach((line, i) => {
    const fromLeft = i % 2 === 0;
    gsap.fromTo(
      line,
      {
        x: fromLeft ? -80 : 80,
        opacity: 0,
      },
      {
        x: 0,
        opacity: 1,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.about-heading',
          start: 'top 82%',
          toggleActions: 'play none none none',
        },
        delay: i * 0.1,
      }
    );
  });

  // Body text lines stagger in
  gsap.from('.about-body', {
    y: 30,
    opacity: 0,
    duration: 0.8,
    stagger: 0.12,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.about-right',
      start: 'top 82%',
      toggleActions: 'play none none none',
    },
  });

  // Fact boxes pop in with a springy ease
  gsap.from('.about-fact', {
    scale: 0.82,
    opacity: 0,
    duration: 0.65,
    stagger: 0.12,
    ease: 'back.out(1.6)',
    scrollTrigger: {
      trigger: '.about-facts',
      start: 'top 88%',
      toggleActions: 'play none none none',
    },
  });

  // ==================================================
  // 4. SKILLS — PINNED WORD TAKEOVER
  // The .skills section is pinned for 5 × 100vh.
  // A scrubbed timeline cycles through 5 skill words.
  // Each word enters from a different direction.
  // ==================================================

  const skillWords   = document.querySelectorAll('.skill-word');
  const skillDescs   = document.querySelectorAll('.skill-desc');
  const counterEl    = document.querySelector('.skill-counter-current');
  const numSkills    = skillWords.length;

  // Entry directions per skill (alternates for visual rhythm)
  const entryDirs = [
    { x: '-30vw', y: 0 },   // HTML/CSS: from left
    { x: '30vw',  y: 0 },   // JavaScript: from right
    { x: 0, y: '25vh' },    // Interface: from below
    { x: '-30vw', y: 0 },   // Accessibility: from left
    { x: '30vw',  y: 0 },   // Performance: from right
  ];

  // Set initial states — all invisible, offset in their entry direction
  skillWords.forEach((word, i) => {
    gsap.set(word, {
      opacity: 0,
      x: entryDirs[i].x,
      y: entryDirs[i].y,
      scale: 0.88,
    });
  });
  gsap.set(skillDescs, { opacity: 0, y: 18 });

  // Build the scrubbed timeline — each skill gets 1 unit of duration
  const skillsTl = gsap.timeline({
    scrollTrigger: {
      trigger: '.skills',
      start: 'top top',
      // Pin distance per skill — tightened from 100% so it doesn't drag on forever
      end: `+=${numSkills * 60}%`,
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
    },
  });

  // Counter text updates via an onUpdate callback per skill
  // (done through individual tweens that set the counter text)
  const skillCounterLabels = ['01', '02', '03', '04', '05'];

  skillWords.forEach((word, i) => {
    const desc       = skillDescs[i];
    const start      = i;         // timeline position (each skill = 1 unit)
    const enterEnd   = i + 0.25;
    const holdEnd    = i + 0.75;
    const exitEnd    = i + 1;

    // Enter: slide in and scale up
    skillsTl.to(word, {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      duration: 0.25,
      ease: 'power3.out',
    }, start);

    // Show descriptor slightly after word
    skillsTl.to(desc, {
      opacity: 1,
      y: 0,
      duration: 0.18,
      ease: 'power2.out',
    }, start + 0.08);

    // Update counter (instant tween — sets text on the way in)
    if (counterEl) {
      skillsTl.call(
        () => { counterEl.textContent = skillCounterLabels[i]; },
        null,
        start
      );
    }

    // Exit (not the last skill)
    if (i < numSkills - 1) {
      skillsTl.to(desc, {
        opacity: 0,
        y: -18,
        duration: 0.15,
      }, holdEnd);

      // Exit opposite of entry
      const exitX = entryDirs[i].x
        ? (parseFloat(entryDirs[i].x) > 0 ? '-30vw' : '30vw')
        : 0;
      const exitY = entryDirs[i].y ? '-20vh' : 0;

      skillsTl.to(word, {
        opacity: 0,
        x: exitX,
        y: exitY,
        scale: 0.88,
        duration: 0.2,
      }, holdEnd);
    }
  });

  // ==================================================
  // 4b. STACK / TOOLKIT REVEALS
  // ==================================================
  gsap.fromTo(
    '.stack .section-rule',
    { scaleX: 0 },
    {
      scaleX: 1,
      duration: 1.4,
      ease: 'power3.inOut',
      scrollTrigger: { trigger: '.stack', start: 'top 80%', toggleActions: 'play none none none' },
    }
  );

  gsap.from('.stack-heading, .stack-sub', {
    y: 40,
    opacity: 0,
    duration: 0.9,
    stagger: 0.1,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.stack-intro', start: 'top 82%', toggleActions: 'play none none none' },
  });

  gsap.from('.stack-group', {
    y: 50,
    opacity: 0,
    duration: 0.8,
    stagger: 0.1,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.stack-grid', start: 'top 85%', toggleActions: 'play none none none' },
  });

  // ==================================================
  // 5. WORK SECTION REVEALS
  // Section header rule, heading, and each project
  // card slides up from below as it enters viewport.
  // The project visual has internal parallax.
  // ==================================================

  // Work section rule
  gsap.fromTo(
    '.work .section-rule',
    { scaleX: 0 },
    {
      scaleX: 1,
      duration: 1.4,
      ease: 'power3.inOut',
      scrollTrigger: {
        trigger: '.work',
        start: 'top 80%',
        toggleActions: 'play none none none',
      },
    }
  );

  // Work heading reveals — split into two lines, animate separately
  gsap.from('.work-heading', {
    y: 60,
    opacity: 0,
    duration: 1.0,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.work-intro',
      start: 'top 82%',
      toggleActions: 'play none none none',
    },
  });

  // Each project card slides up
  document.querySelectorAll('.project').forEach((card, i) => {
    gsap.from(card, {
      y: 80,
      opacity: 0,
      duration: 1.0,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 85%',
        toggleActions: 'play none none none',
      },
    });

    // Project visual: internal parallax on the mock/image
    // The visual element scrolls slightly slower than the card
    const visual = card.querySelector('.project-visual');
    if (visual) {
      gsap.to(visual, {
        y: '-6%',
        ease: 'none',
        scrollTrigger: {
          trigger: card,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }
  });

  // Available slot card
  gsap.from('.project-slot', {
    y: 60,
    opacity: 0,
    duration: 1.0,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.project-slot',
      start: 'top 88%',
      toggleActions: 'play none none none',
    },
  });

  // ==================================================
  // 6. CONTACT — KINETIC CLOSE
  // The two headline lines explode in from left/right
  // as the orange section enters the viewport.
  // This is the conversion moment — make it land hard.
  // ==================================================

  // Wrap the inner text of each contact line for clipping
  document.querySelectorAll('.contact-line').forEach((line) => {
    const inner = document.createElement('span');
    inner.className = 'contact-line-inner';
    inner.innerHTML = line.innerHTML;
    line.innerHTML = '';
    line.appendChild(inner);
  });

  const contactLines = document.querySelectorAll('.contact-line-inner');

  // cl-top: slides from left
  gsap.fromTo(
    contactLines[0],
    { x: '-8vw', opacity: 0 },
    {
      x: 0,
      opacity: 1,
      duration: 1.1,
      ease: 'power4.out',
      scrollTrigger: {
        trigger: '.contact',
        start: 'top 75%',
        toggleActions: 'play none none none',
      },
    }
  );

  // cl-bottom: slides from right, delayed — the payoff line
  gsap.fromTo(
    contactLines[1],
    { x: '8vw', opacity: 0 },
    {
      x: 0,
      opacity: 1,
      duration: 1.1,
      ease: 'power4.out',
      delay: 0.15,
      scrollTrigger: {
        trigger: '.contact',
        start: 'top 75%',
        toggleActions: 'play none none none',
      },
    }
  );

  // Buttons scale up
  gsap.from('.contact-actions .btn', {
    scale: 0.88,
    opacity: 0,
    duration: 0.7,
    stagger: 0.1,
    ease: 'back.out(1.5)',
    scrollTrigger: {
      trigger: '.contact-actions',
      start: 'top 85%',
      toggleActions: 'play none none none',
    },
  });

  // ==================================================
  // 7. HORIZONTAL NAME SCRUB ON ABOUT
  // As you scroll through the About section, the large
  // "about-heading" words gently shift horizontally —
  // adding kinetic energy without being distracting.
  // ==================================================
  gsap.to('.about-heading', {
    x: '2vw',
    ease: 'none',
    scrollTrigger: {
      trigger: '.about',
      start: 'top bottom',
      end: 'bottom top',
      scrub: 1,
    },
  });

} // end initAnimations()

// =====================================================
// ACTIVE NAV LINK HIGHLIGHTING
// Uses IntersectionObserver to highlight the current
// section in the nav as visitor scrolls.
// =====================================================
(function initNavHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const isActive = link.getAttribute('href') === `#${id}`;
            link.style.color = isActive
              ? 'var(--cream)'
              : '';
          });
        }
      });
    },
    { threshold: 0.35 }
  );

  sections.forEach((s) => observer.observe(s));
})();

// =====================================================
// IMAGE LOAD FALLBACK
// If me.png isn't found, hide the photo container
// gracefully so the layout doesn't break.
// =====================================================
(function handleMissingPhoto() {
  const img = document.querySelector('.hero-photo-img');
  if (!img) return;
  img.addEventListener('error', () => {
    const photoEl = document.querySelector('.hero-photo');
    if (photoEl) {
      photoEl.style.display = 'none';
    }
  });
})();
