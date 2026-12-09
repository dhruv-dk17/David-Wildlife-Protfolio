/**
 * Lightbox Sand-Particle Morph Engine
 * Captures the exact current image's screen dimensions, shatters it into
 * thousands of fine round sand grains, and flies them into the exact
 * dimensions and colors of the next photograph.
 */

export function createSandMorph(canvas, imgEl) {
  if (!canvas || !imgEl) return { morph: (_from, _to, done) => done?.(), cancel: () => {} };

  const ctx = canvas.getContext('2d');
  let rafId = 0;

  function sampleImage(img, targetW, targetH) {
    const off = document.createElement('canvas');
    off.width = targetW;
    off.height = targetH;
    const octx = off.getContext('2d');
    octx.drawImage(img, 0, 0, targetW, targetH);
    return octx.getImageData(0, 0, targetW, targetH).data;
  }

  function loadImg(src) {
    return new Promise((resolve, reject) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => resolve(im);
      im.onerror = reject;
      im.src = src;
    });
  }

  function fitBox(ratio, maxW, maxH) {
    let w = maxH * ratio;
    let h = maxH;
    if (w > maxW) {
      w = maxW;
      h = maxW / ratio;
    }
    return { w, h };
  }

  function cancel() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    canvas.style.opacity = '0';
  }

  async function morph(fromSrc, toSrc, onComplete) {
    cancel();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !fromSrc || fromSrc === toSrc) {
      onComplete?.();
      return;
    }

    try {
      const fromRect = imgEl.getBoundingClientRect();
      const [fromImg, toImg] = await Promise.all([loadImg(fromSrc), loadImg(toSrc)]);
      const stageRect = canvas.parentElement.getBoundingClientRect();

      const maxW = Math.min(stageRect.width * 0.88, 1200);
      const maxH = Math.min(stageRect.height * 0.92, window.innerHeight * 0.68, 660);

      const fromBox =
        fromRect.width > 20 && fromRect.height > 20
          ? { w: fromRect.width, h: fromRect.height }
          : fitBox(fromImg.naturalWidth / fromImg.naturalHeight, maxW, maxH);
      const toBox = fitBox(toImg.naturalWidth / toImg.naturalHeight, maxW, maxH);

      const pad = 160;
      const cw = Math.max(fromBox.w, toBox.w) + pad * 2;
      const ch = Math.max(fromBox.h, toBox.h) + pad * 2;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = 84;
      const rows = 56;
      const fromData = sampleImage(fromImg, cols, rows);
      const toData = sampleImage(toImg, cols, rows);

      const fromOffX = (cw - fromBox.w) * 0.5;
      const fromOffY = (ch - fromBox.h) * 0.5;
      const toOffX = (cw - toBox.w) * 0.5;
      const toOffY = (ch - toBox.h) * 0.5;

      const particles = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = (r * cols + c) * 4;
          const sx = fromOffX + ((c + 0.5) / cols) * fromBox.w;
          const sy = fromOffY + ((r + 0.5) / rows) * fromBox.h;
          const tx = toOffX + ((c + 0.5) / cols) * toBox.w;
          const ty = toOffY + ((r + 0.5) / rows) * toBox.h;

          const angle = Math.random() * Math.PI * 2;
          const scatter = 55 + Math.random() * 140;
          particles.push({
            sx,
            sy,
            mx: (sx + tx) * 0.5 + Math.cos(angle) * scatter,
            my: (sy + ty) * 0.5 + Math.sin(angle) * scatter - 24,
            tx,
            ty,
            r1: fromData[i],
            g1: fromData[i + 1],
            b1: fromData[i + 2],
            r2: toData[i],
            g2: toData[i + 1],
            b2: toData[i + 2],
            delay: (c / cols) * 0.20 + Math.random() * 0.14,
            radius: Math.max(1.4, Math.min(fromBox.w / cols, fromBox.h / rows) * 0.44)
          });
        }
      }

      imgEl.style.opacity = '0';
      canvas.style.opacity = '1';

      const duration = 1400;
      const start = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const globalT = Math.min(1, elapsed / duration);
        ctx.clearRect(0, 0, cw, ch);

        for (const p of particles) {
          const localT = Math.max(0, Math.min(1, (globalT - p.delay) / (1 - p.delay)));
          const inv = 1 - localT;
          const x = inv * inv * p.sx + 2 * inv * localT * p.mx + localT * localT * p.tx;
          const y = inv * inv * p.sy + 2 * inv * localT * p.my + localT * localT * p.ty;

          const r = Math.round(p.r1 + (p.r2 - p.r1) * localT);
          const g = Math.round(p.g1 + (p.g2 - p.g1) * localT);
          const b = Math.round(p.b1 + (p.b2 - p.b1) * localT);

          const flightScale = 1 - Math.sin(localT * Math.PI) * 0.35;
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.beginPath();
          ctx.arc(x, y, p.radius * flightScale, 0, Math.PI * 2);
          ctx.fill();
        }

        if (globalT < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = 0;
          onComplete?.();
          canvas.style.opacity = '0';
        }
      }

      rafId = requestAnimationFrame(tick);
    } catch {
      onComplete?.();
    }
  }

  return { morph, cancel };
}
