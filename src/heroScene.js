/**
 * Photorealistic Living Wilderness Hero Engine
 * Uses WebGL to animate the actual photograph's river water (directional flow,
 * refraction, caustic shimmer, foam) and foliage/grass (organic wind-shear
 * displacement on the real photographic ferns & grass—zero cartoon shapes),
 * plus subtle drifting valley mist.
 */

export function initLivingHero(container) {
  if (!container) return;

  const baseImg = container.querySelector('.hero-bg-photo');
  const waterCanvas = container.querySelector('#hero-water-canvas');
  const mistCanvas = container.querySelector('#hero-mist-canvas');
  const foliageCanvas = container.querySelector('#hero-foliage-canvas');
  if (foliageCanvas) foliageCanvas.style.display = 'none';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };

  const onPointerMove = (e) => {
    const rect = container.getBoundingClientRect();
    pointer.targetX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    pointer.targetY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  // ---------------------------------------------------------------------------
  // 1. WebGL Photorealistic River + Wind-Sway Shader
  // ---------------------------------------------------------------------------
  let gl = null;
  let program = null;
  let uniforms = {};
  let texture = null;
  let textureReady = false;

  function setupWebGL() {
    if (!waterCanvas) return false;
    gl = waterCanvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) return false;

    const vsSource = `
      attribute vec2 aPosition;
      varying vec2 vUv;
      void main() {
        vUv = aPosition * 0.5 + 0.5;
        vUv.y = 1.0 - vUv.y;
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;

    const fsSource = `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;
      uniform vec2 uPointer;
      uniform sampler2D uTexture;
      uniform float uHasTexture;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.02;
          a *= 0.5;
        }
        return v;
      }

      float riverMask(vec2 uv) {
        float riverCenterX = mix(0.56, 0.24, smoothstep(0.40, 0.82, uv.y));
        float riverHalfWidth = mix(0.08, 0.34, smoothstep(0.40, 0.82, uv.y));
        float dx = abs(uv.x - riverCenterX) / riverHalfWidth;
        float horiz = 1.0 - smoothstep(0.55, 1.05, dx);
        float topEdge = smoothstep(0.41, 0.50, uv.y);
        float bottomEdge = 1.0 - smoothstep(0.66, 0.84, uv.y);
        float photographerGuard = 1.0 - smoothstep(0.50, 0.64, uv.x);
        return horiz * topEdge * bottomEdge * photographerGuard;
      }

      // Mask for real photographic grass, ferns, and mossy branches
      float foliageMask(vec2 uv) {
        float rightFerns = smoothstep(0.76, 0.92, uv.x) * smoothstep(0.32, 0.65, uv.y);
        float bottomGrass = smoothstep(0.82, 0.96, uv.y) * (1.0 - smoothstep(0.52, 0.68, uv.x));
        float upperCanopy = (1.0 - smoothstep(0.18, 0.38, uv.y)) * smoothstep(0.25, 0.55, uv.x);
        return clamp(rightFerns + bottomGrass + upperCanopy * 0.6, 0.0, 1.0);
      }

      void main() {
        if (uHasTexture < 0.5) {
          gl_FragColor = vec4(0.0);
          return;
        }

        vec2 uv = vUv;
        float rMask = riverMask(uv);
        float fMask = foliageMask(uv);

        // Photorealistic wind-shear on the actual grass/ferns/canopy pixels
        vec2 windOffset = vec2(0.0);
        if (fMask > 0.005) {
          float gust = sin(uTime * 1.45 + uv.x * 9.0 + uv.y * 4.0) * 0.0032
                     + sin(uTime * 2.7 + uv.y * 14.0) * 0.0014;
          float breeze = (uPointer.x - 0.5) * 0.004;
          windOffset = vec2((gust + breeze) * fMask, gust * 0.25 * fMask);
        }

        // Realistic flowing river water refraction
        vec2 waterOffset = vec2(0.0);
        float shimmer = 0.0;
        float foam = 0.0;
        if (rMask > 0.005) {
          float depthScale = mix(18.0, 6.5, smoothstep(0.42, 0.84, uv.y));
          vec2 flowDir = vec2(-0.55, 1.0);
          vec2 flowUv = uv * vec2(depthScale * 1.4, depthScale) - flowDir * uTime * 1.15;

          float n1 = fbm(flowUv);
          float n2 = fbm(flowUv * 1.85 + vec2(uTime * 0.45, -uTime * 0.72));
          float wave = n1 * 0.6 + n2 * 0.4;

          vec2 eps = vec2(0.015, 0.0);
          float wx = fbm(flowUv + eps.xy) - fbm(flowUv - eps.xy);
          float wy = fbm(flowUv + eps.yx) - fbm(flowUv - eps.yx);
          waterOffset = vec2(wx, wy) * 0.014 * rMask;

          shimmer = smoothstep(0.62, 0.86, wave) * 0.28 * rMask;
          foam = smoothstep(0.70, 0.89, n2) * smoothstep(0.48, 0.72, uv.y) * 0.24 * rMask;
        }

        vec2 sampleUv = clamp(uv + waterOffset + windOffset, 0.002, 0.998);
        vec3 col = texture2D(uTexture, sampleUv).rgb;
        col += vec3(0.70, 0.80, 0.77) * (shimmer + foam);

        float activeAlpha = clamp(max(rMask * 0.92, fMask * 0.88), 0.0, 1.0);
        gl_FragColor = vec4(col * activeAlpha, activeAlpha);
      }
    `;

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
      return s;
    }

    const vs = compile(gl.VERTEX_SHADER, vsSource);
    const fs = compile(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return false;

    program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    uniforms = {
      uTime: gl.getUniformLocation(program, 'uTime'),
      uPointer: gl.getUniformLocation(program, 'uPointer'),
      uTexture: gl.getUniformLocation(program, 'uTexture'),
      uHasTexture: gl.getUniformLocation(program, 'uHasTexture')
    };

    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const texImg = new Image();
    texImg.crossOrigin = 'anonymous';
    texImg.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texImg);
      textureReady = true;
    };
    texImg.src = '/images/hero-base.jpg';

    return true;
  }

  const hasWebGL = setupWebGL();

  // ---------------------------------------------------------------------------
  // 2. Subtle Drifting Valley Mist (2D Canvas)
  // ---------------------------------------------------------------------------
  const mCtx = mistCanvas ? mistCanvas.getContext('2d') : null;
  const mistPuffs = [];

  function buildMist(width, height) {
    mistPuffs.length = 0;
    for (let i = 0; i < 7; i++) {
      mistPuffs.push({
        x: Math.random() * width,
        y: height * (0.24 + Math.random() * 0.36),
        rx: 200 + Math.random() * 240,
        ry: 55 + Math.random() * 65,
        speed: 7 + Math.random() * 11,
        alpha: 0.035 + Math.random() * 0.04,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function drawMist(t, dt, width) {
    if (!mCtx) return;
    mCtx.clearRect(0, 0, width, mistCanvas.height);
    for (const puff of mistPuffs) {
      puff.x += puff.speed * dt;
      if (puff.x - puff.rx > width) puff.x = -puff.rx;
      const py = puff.y + Math.sin(t * 0.35 + puff.phase) * 8;
      const grad = mCtx.createRadialGradient(puff.x, py, 12, puff.x, py, puff.rx);
      grad.addColorStop(0, `rgba(225, 234, 229, ${puff.alpha})`);
      grad.addColorStop(1, 'rgba(225, 234, 229, 0)');

      mCtx.save();
      mCtx.translate(puff.x, py);
      mCtx.scale(1, puff.ry / puff.rx);
      mCtx.translate(-puff.x, -py);
      mCtx.fillStyle = grad;
      mCtx.beginPath();
      mCtx.arc(puff.x, py, puff.rx, 0, Math.PI * 2);
      mCtx.fill();
      mCtx.restore();
    }
  }

  let width = 0;
  function resize() {
    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);

    [waterCanvas, mistCanvas].forEach((c) => {
      if (!c) return;
      c.width = Math.floor(width * dpr);
      c.height = Math.floor(height * dpr);
    });
    if (mCtx) mCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (gl) gl.viewport(0, 0, waterCanvas.width, waterCanvas.height);
    buildMist(width, height);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  let lastTime = performance.now();
  let rafId = 0;

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const t = now * 0.001;

    pointer.x += (pointer.targetX - pointer.x) * 0.06;
    pointer.y += (pointer.targetY - pointer.y) * 0.06;

    if (hasWebGL && gl && program) {
      gl.useProgram(program);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uniforms.uTime, prefersReducedMotion ? 0.0 : t);
      gl.uniform2f(uniforms.uPointer, pointer.x, pointer.y);
      gl.uniform1f(uniforms.uHasTexture, textureReady ? 1.0 : 0.0);
      if (textureReady) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.uniform1i(uniforms.uTexture, 0);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    if (!prefersReducedMotion) {
      drawMist(t, dt, width);
    }

    rafId = requestAnimationFrame(frame);
  }

  rafId = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', resize);
  };
}
