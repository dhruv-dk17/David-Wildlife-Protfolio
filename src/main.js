import { animate, createTimeline, stagger } from 'animejs';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
import {
  createIcons,
  Aperture,
  Waves,
  Radio,
  Compass,
  Sliders,
  MapPin,
  Menu,
  X,
  ArrowDownRight,
  ArrowUp,
  UserCheck,
  Copy,
  Send,
  ExternalLink
} from 'lucide';

import { createSandMorph } from './lightboxSand.js';
import {
  PHOTOGRAPHER,
  GALLERY_PHOTOS,
  TECHNICAL_SKILLS,
  PROJECTS
} from './data/portfolioData.js';

const ICON_SET = {
  Aperture,
  Waves,
  Radio,
  Compass,
  Sliders,
  MapPin,
  Menu,
  X,
  ArrowDownRight,
  ArrowUp,
  UserCheck,
  Copy,
  Send,
  ExternalLink
};

function refreshIcons() {
  createIcons({ icons: ICON_SET });
}

let activePhotos = GALLERY_PHOTOS;
let currentLightboxIndex = 0;
let currentFilter = 'all';
const savedIds = new Set();

function updateSavedCount() {
  const el = document.getElementById('saved-count');
  if (el) el.textContent = String(savedIds.size);
}

// ---------------------------------------------------------------------------
// 1. Render Dynamic Sections
// ---------------------------------------------------------------------------
function renderAbout() {
  const container = document.getElementById('about-paragraphs');
  if (!container) return;
  container.innerHTML = PHOTOGRAPHER.aboutParagraphs
    .map((text) => `<p class="reveal-item">${text}</p>`)
    .join('');
}

function renderGallery(filter = 'all') {
  currentFilter = filter;
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;

  if (filter === 'saved') {
    activePhotos = GALLERY_PHOTOS.filter((p) => savedIds.has(p.id));
  } else if (filter === 'all') {
    activePhotos = GALLERY_PHOTOS;
  } else {
    activePhotos = GALLERY_PHOTOS.filter((p) => p.category === filter);
  }

  if (!activePhotos.length) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 3rem 1.5rem; text-align: center; background: var(--bg-surface); border: 1px solid var(--border-subtle); border-radius: var(--radius-lg);">
        <p style="color: var(--text-secondary); margin-bottom: 0.75rem;">No saved prints yet—tap the bookmark icon on any photo to curate your favorites.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = activePhotos
    .map((photo, idx) => {
      const spanClass =
        filter === 'all'
          ? photo.span === 'wide'
            ? 'span-wide'
            : photo.span === 'tall'
            ? 'span-tall'
            : photo.span === 'half'
            ? 'span-half'
            : ''
          : '';
      const isSaved = savedIds.has(photo.id);
      return `
        <article class="gallery-card ${spanClass}" data-id="${photo.id}" data-idx="${idx}" tabindex="0" role="button" aria-label="Inspect ${photo.title}">
          <div class="gallery-media-box">
            <img src="${photo.image}" alt="${photo.title} — ${photo.species}" style="${photo.pos ? `object-position: ${photo.pos};` : ''}" loading="lazy" decoding="async" />
            <span class="gallery-loupe">${photo.exif.split('·')[0].trim()} · Inspect</span>
            <button type="button" class="gallery-fav-btn ${isSaved ? 'is-saved' : ''}" data-fav-id="${photo.id}" aria-label="${isSaved ? 'Remove from saved' : 'Save print'}">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="${isSaved ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
            </button>
          </div>
          <div class="gallery-plaque">
            <div>
              <h3 class="gallery-name">${photo.title}</h3>
              <span class="gallery-loc">${photo.location}</span>
            </div>
            <span class="gallery-species">${photo.species}</span>
          </div>
        </article>
      `;
    })
    .join('');

  animate('.gallery-card', {
    opacity: [0, 1],
    translateY: [18, 0],
    scale: [0.98, 1],
    duration: 520,
    delay: stagger(45),
    ease: 'outExpo'
  });

  grid.querySelectorAll('.gallery-fav-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.favId;
      if (!id) return;
      if (savedIds.has(id)) savedIds.delete(id);
      else savedIds.add(id);
      updateSavedCount();
      renderGallery(currentFilter);
    });
  });

  grid.querySelectorAll('.gallery-card').forEach((card) => {
    const open = () => openLightbox(Number(card.dataset.idx));
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

const SKILL_PREVIEW_IMAGES = [
  './images/hawk-landing.jpg',
  './images/grizzly-bear.jpg',
  './images/fox-branch.jpg',
  './images/forest-deer-rays.jpg',
  './images/warbler-hd.jpg',
  './images/rainforest-mist.jpg'
];

function renderSkills() {
  const grid = document.getElementById('skills-grid');
  const previewImg = document.getElementById('skill-preview-img');
  const previewTag = document.getElementById('skill-preview-tag');
  const previewDesc = document.getElementById('skill-preview-desc');
  if (!grid) return;

  grid.innerHTML = TECHNICAL_SKILLS.map(
    (skill, idx) => `
      <button type="button" class="skill-row ${idx === 0 ? 'is-active' : ''}" data-skill-idx="${idx}">
        <div class="skill-mobile-media">
          <img src="${SKILL_PREVIEW_IMAGES[idx % SKILL_PREVIEW_IMAGES.length]}" alt="${skill.title}" loading="lazy" decoding="async" />
        </div>
        <span class="skill-row-left">
          <span class="skill-num">0${idx + 1}</span>
          <span class="skill-title">${skill.title}</span>
        </span>
        <span class="skill-tag">${skill.level}</span>
        <p class="skill-mobile-desc">${skill.detail}</p>
      </button>
    `
  ).join('');

  function selectSkill(idx) {
    const s = TECHNICAL_SKILLS[idx];
    if (!s) return;
    grid.querySelectorAll('.skill-row').forEach((r, i) => r.classList.toggle('is-active', i === idx));
    if (previewImg) previewImg.src = SKILL_PREVIEW_IMAGES[idx % SKILL_PREVIEW_IMAGES.length];
    if (previewTag) previewTag.textContent = s.level;
    if (previewDesc) previewDesc.textContent = s.detail;
  }

  selectSkill(0);
  grid.querySelectorAll('.skill-row').forEach((row) => {
    const idx = Number(row.dataset.skillIdx);
    row.addEventListener('mouseenter', () => selectSkill(idx));
    row.addEventListener('click', () => selectSkill(idx));
  });
}

function renderProjects() {
  const list = document.getElementById('projects-list');
  const previewImg = document.getElementById('story-hover-img');
  if (!list) return;

  list.innerHTML = PROJECTS.map(
    (proj, idx) => `
      <article class="project-row ${idx === 0 ? 'is-active' : ''}" data-story-idx="${idx}">
        <div class="project-mobile-media">
          <img src="${proj.image}" alt="${proj.title}" style="${proj.pos ? `object-position: ${proj.pos};` : ''}" loading="lazy" decoding="async" />
        </div>
        <div class="project-row-head">
          <span class="project-tag">${proj.tag}</span>
          <span class="project-metric">${proj.metrics}</span>
        </div>
        <h3 class="project-title">${proj.title}</h3>
        <p class="project-desc">${proj.description}</p>
        <div class="project-footer">
          <a
            href="${proj.platformUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="project-github"
          >
            <i data-lucide="aperture" width="16" height="16"></i>
            <span>${proj.platformName}</span>
            <i data-lucide="external-link" width="14" height="14"></i>
          </a>
        </div>
      </article>
    `
  ).join('');

  list.querySelectorAll('.project-row').forEach((row) => {
    const idx = Number(row.dataset.storyIdx);
    const activate = () => {
      list.querySelectorAll('.project-row').forEach((r, i) => r.classList.toggle('is-active', i === idx));
      if (previewImg && PROJECTS[idx]) {
        previewImg.src = PROJECTS[idx].image;
      }
    };
    row.addEventListener('mouseenter', activate);
    row.addEventListener('click', activate);
  });
}

// ---------------------------------------------------------------------------
// 2. Lightbox Viewing Room (with Prev / Next Navigation)
// ---------------------------------------------------------------------------
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbSandCanvas = document.getElementById('lb-sand-canvas');
const sandMorph = createSandMorph(lbSandCanvas, lbImg);

// Smooth editorial letter-scramble reveal for Lightbox captions
function scrambleText(el, finalText, duration = 950) {
  if (!el) return;
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const start = performance.now();
  function step(now) {
    const progress = Math.min(1, (now - start) / duration);
    const settled = Math.floor(progress * finalText.length);
    let out = '';
    for (let i = 0; i < finalText.length; i++) {
      const ch = finalText[i];
      if (ch === ' ' || ch === '·' || i < settled) {
        out += ch;
      } else {
        out += glyphs[Math.floor(Math.random() * glyphs.length)];
      }
    }
    el.textContent = out;
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = finalText;
  }
  requestAnimationFrame(step);
}

function updateLightboxText(item) {
  scrambleText(document.getElementById('lb-species'), item.species.toUpperCase(), 700);
  scrambleText(document.getElementById('lb-title'), item.title, 950);
  const cap = document.getElementById('lb-caption');
  if (cap) {
    cap.textContent = item.caption;
    animate(cap, { opacity: [0.15, 1], translateY: [8, 0], duration: 850, ease: 'outExpo' });
  }
  const loc = document.getElementById('lb-location');
  if (loc) loc.textContent = item.location;
  scrambleText(document.getElementById('lb-exif'), item.exif, 800);
}

function showLightboxSlide(idx, useSand = true) {
  if (!activePhotos.length) return;
  const prevItem = activePhotos[currentLightboxIndex];
  currentLightboxIndex = (idx + activePhotos.length) % activePhotos.length;
  const item = activePhotos[currentLightboxIndex];

  updateLightboxText(item);

  if (useSand && prevItem && prevItem.image !== item.image && lightbox.classList.contains('is-open')) {
    sandMorph.morph(prevItem.image, item.image, () => {
      lbImg.src = item.image;
      lbImg.alt = item.title;
      lbImg.style.opacity = '1';
    });
  } else {
    sandMorph.cancel();
    lbImg.src = item.image;
    lbImg.alt = item.title;
    lbImg.style.opacity = '1';
  }
}

function openLightbox(idx) {
  if (!lightbox) return;
  showLightboxSlide(idx, false);
  lightbox.classList.add('is-open');
  animate('.lightbox-stage', {
    opacity: [0, 1],
    scale: [0.97, 1],
    duration: 340,
    ease: 'outExpo'
  });
}

function closeLightbox() {
  if (!lightbox || !lightbox.classList.contains('is-open')) return;
  sandMorph.cancel();
  animate('.lightbox-stage', {
    opacity: [1, 0],
    scale: [1, 0.97],
    duration: 200,
    ease: 'outQuad',
    onComplete: () => {
      lightbox.classList.remove('is-open');
    }
  });
}

document.getElementById('lb-close')?.addEventListener('click', closeLightbox);
document.getElementById('lb-prev')?.addEventListener('click', () => showLightboxSlide(currentLightboxIndex - 1));
document.getElementById('lb-next')?.addEventListener('click', () => showLightboxSlide(currentLightboxIndex + 1));
lightbox?.addEventListener('click', (e) => {
  if (e.target === lightbox) closeLightbox();
});
window.addEventListener('keydown', (e) => {
  if (!lightbox?.classList.contains('is-open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') showLightboxSlide(currentLightboxIndex - 1);
  if (e.key === 'ArrowRight') showLightboxSlide(currentLightboxIndex + 1);
});

// ---------------------------------------------------------------------------
// 3. Native Smooth Anchor Scrolling + Active Section Tracking
// -------------------------------------------------------------------------
function initNavigation() {
  const drawer = document.getElementById('mobile-drawer');
  const menuBtn = document.getElementById('mobile-menu-btn');

  document.querySelectorAll('[data-scroll-to]').forEach((el) => {
    el.addEventListener('click', (e) => {
      const targetId = el.getAttribute('data-scroll-to');
      if (!targetId) return;
      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;
      e.preventDefault();
      if (drawer?.classList.contains('is-open')) {
        drawer.classList.remove('is-open');
        menuBtn?.setAttribute('aria-expanded', 'false');
      }
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  menuBtn?.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', String(isOpen));
    drawer.setAttribute('aria-hidden', String(!isOpen));
  });

  const navLinks = document.querySelectorAll('.nav-link');
  const sections = ['hero', 'gallery', 'about', 'skills', 'projects', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = `#${entry.target.id}`;
          navLinks.forEach((lnk) => {
            lnk.classList.toggle('is-active', lnk.getAttribute('data-scroll-to') === id);
          });
        }
      });
    },
    { threshold: 0.3 }
  );
  sections.forEach((s) => navObserver.observe(s));
}

// ---------------------------------------------------------------------------
// 4. Slow 5-Photo Camera Shutter Preloader (3.2s) + Hero Entrance
// ---------------------------------------------------------------------------
const LOADER_FRAMES = [
  { src: './images/grizzly-bear.jpg', exif: '600mm · f/4.0 · 1/1250s', pos: 'center center' },
  { src: './images/wildlife-featured.jpg', exif: '400mm · f/2.8 · 1/1600s', pos: 'center 18%' },
  { src: './images/great-grey-owl.jpg', exif: '400mm · f/2.8 · 1/800s', pos: 'center 18%' },
  { src: './images/forest-deer-rays.jpg', exif: '70-200mm · f/4.0 · 1/500s', pos: 'center center' },
  { src: './images/hawk-landing.jpg', exif: '500mm · f/4.0 · 1/2500s', pos: 'center center' }
];

function initChoreography() {
  const loader = document.getElementById('aperture-loader');
  const pctEl = document.getElementById('loader-pct');
  const exifEl = document.getElementById('loader-exif');
  const imgEl = document.getElementById('aperture-preview-img');
  const flashEl = document.getElementById('aperture-flash');
  const bladesGroup = document.getElementById('iris-blades-group');
  const skipBtn = document.getElementById('loader-skip');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !loader) {
    if (loader) loader.style.display = 'none';
    return;
  }

  let dismissed = false;
  function dismissLoader() {
    if (dismissed) return;
    dismissed = true;
    animate(loader, {
      opacity: [1, 0],
      duration: 420,
      ease: 'outQuad',
      onComplete: () => {
        loader.style.display = 'none';
      }
    });
  }

  skipBtn?.addEventListener('click', dismissLoader);

  // Slow 5.8s radial 8-blade iris shutter cycle (~1.15s per wildlife photo)
  const counter = { val: 0 };
  animate(counter, {
    val: 100,
    duration: 5800,
    ease: 'linear',
    onUpdate: () => {
      if (pctEl) pctEl.textContent = `${String(Math.round(counter.val)).padStart(2, '0')}%`;
    }
  });

  const tl = createTimeline({ defaults: { ease: 'outExpo' } });

  LOADER_FRAMES.forEach((frame, idx) => {
    if (idx > 0) {
      // Smoothly pinch circular lens iris shut
      tl.add(imgEl, {
        clipPath: ['circle(52% at 50% 50%)', 'circle(0% at 50% 50%)'],
        duration: 210,
        ease: 'inQuad',
        onComplete: () => {
          if (exifEl) exifEl.textContent = frame.exif;
          if (imgEl) {
            imgEl.src = frame.src;
            imgEl.style.objectPosition = frame.pos;
          }
        }
      })
        // Exposure flash + snap circular lens iris open
        .add(flashEl, {
          opacity: [0.55, 0],
          duration: 180,
          ease: 'outQuad'
        })
        .add(
          imgEl,
          {
            clipPath: ['circle(0% at 50% 50%)', 'circle(52% at 50% 50%)'],
            duration: 280,
            ease: 'outExpo'
          },
          '-=180'
        );
    }

    // Rotate octagonal ring gently on each wildlife frame
    tl.add('#iris-ring', {
      rotate: `+=${22}`,
      duration: 740,
      ease: 'inOutSine'
    });
  });

  tl.add('.aperture-barrel', {
    scale: [1, 5.5],
    opacity: [1, 0],
    duration: 720,
    ease: 'inOutExpo'
  })
    .add(
      loader,
      {
        opacity: [1, 0],
        duration: 420,
        onComplete: () => {
          dismissed = true;
          loader.style.display = 'none';
        }
      },
      '-=420'
    )
    .add(
      '.hero-anim',
      {
        opacity: [0, 1],
        translateY: [18, 0],
        duration: 720,
        delay: stagger(75)
      },
      '-=240'
    );

  // Lightweight GPU-composited scroll reveals (zero scroll listeners, zero reflows)
  const animTargets = document.querySelectorAll(
    '.animate-section, .section-title, .section-subtitle, .about-portrait-frame, .about-copy p, .skill-row, .project-row, .contact-card'
  );

  animTargets.forEach((el) => el.classList.add('reveal-smooth'));

  const animObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('is-visible');

        el.querySelectorAll('.stat-num').forEach((numEl) => {
          const target = Number(numEl.dataset.target || 0);
          if (target > 0) {
            const obj = { val: 0 };
            animate(obj, {
              val: target,
              duration: 750,
              ease: 'outExpo',
              onUpdate: () => {
                numEl.textContent = String(Math.round(obj.val));
              }
            });
          }
        });
        obs.unobserve(el);
      });
    },
    { threshold: 0.06, rootMargin: '0px 0px -20px 0px' }
  );

  animTargets.forEach((el) => animObserver.observe(el));
  initMobileSkillsHorizontalScroll();
}

function initMobileSkillsHorizontalScroll() {
  const section = document.getElementById('skills');
  const container = section?.querySelector('.skills-interactive');
  const track = document.getElementById('skills-grid');
  if (!section || !container || !track) return;

  const mm = gsap.matchMedia();
  mm.add('(max-width: 1024px)', () => {
    const getDistance = () => Math.max(0, track.scrollWidth - container.clientWidth);
    if (getDistance() <= 0) return;

    const tween = gsap.to(track, {
      x: () => -getDistance(),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => `+=${getDistance()}`,
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate: (self) => {
          const rows = track.querySelectorAll('.skill-row');
          if (!rows.length) return;
          const activeIdx = Math.min(
            rows.length - 1,
            Math.max(0, Math.round(self.progress * (rows.length - 1)))
          );
          rows.forEach((r, i) => r.classList.toggle('is-active', i === activeIdx));
          const bar = section.querySelector('.skills-mobile-progress-fill');
          if (bar) bar.style.transform = `scaleX(${self.progress})`;
        }
      }
    });

    return () => {
      tween.kill();
      gsap.set(track, { clearProps: 'transform' });
    };
  });

  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}

// ---------------------------------------------------------------------------
// 5. Contact Form & Email Copy
// ---------------------------------------------------------------------------
function initContact() {
  const copyBtn = document.getElementById('copy-email-btn');
  const emailText = document.getElementById('contact-email-text')?.textContent?.trim() || '';
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(emailText);
      const label = copyBtn.querySelector('span');
      if (label) {
        label.textContent = 'Copied';
        setTimeout(() => {
          label.textContent = 'Copy';
        }, 2000);
      }
    } catch {
      // Clipboard fallback ignored cleanly
    }
  });

  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  const submitBtn = document.getElementById('submit-btn');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('#sender-name').value.trim();
    const email = form.querySelector('#sender-email').value.trim();
    const message = form.querySelector('#sender-message').value.trim();

    status.className = 'form-status';
    if (!name || !email || !email.includes('@') || !message) {
      status.textContent = 'Please complete your name, a valid email, and your message.';
      status.classList.add('is-error');
      return;
    }

    submitBtn.disabled = true;
    const btnSpan = submitBtn.querySelector('span');
    if (btnSpan) btnSpan.textContent = 'Dispatching...';

    setTimeout(() => {
      submitBtn.disabled = false;
      if (btnSpan) btnSpan.textContent = 'Send Field Note';
      status.textContent = `Thank you, ${name}. Your field note has been logged for David Allen.`;
      status.classList.add('is-success');
      form.reset();
    }, 650);
  });
}

// ---------------------------------------------------------------------------
// Bootstrap
// ---------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('year-now');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  renderAbout();
  renderGallery('all');
  renderSkills();
  renderProjects();
  refreshIcons();

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderGallery(btn.dataset.filter || 'all');
    });
  });

  initNavigation();
  initChoreography();
  initContact();
});
