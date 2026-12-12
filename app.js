/**
 * JIS TECH 2K27 — Optimized 60fps 3D Animation & Volumetric Canvas Engine
 * Architecture:
 *   - Unified single requestAnimationFrame scheduler with visibilitychange pause
 *   - ResizeObserver-cached HiDPI canvas sizing (zero forced layout reads per frame)
 *   - Adaptive DPR (1.5x mobile/tablet, 2x desktop) and particle density
 *   - Touch-aware 3D tilt (fine pointer only) & auto-closing mobile drawer
 */

(() => {
  "use strict";

  document.body.classList.add("js-ready");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const isSmallScreen = window.innerWidth <= 980;
  const isLowPower = (navigator.hardwareConcurrency || 8) <= 4;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const easeOutQuart = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 4);

  // Shared pointer state (only updated on mouse/trackpad devices)
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  if (finePointer && !prefersReducedMotion) {
    window.addEventListener(
      "pointermove",
      (e) => {
        pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
        pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );
  }

  // ResizeObserver-cached canvas sizer (zero per-frame DOM layout reads)
  function createCanvasSizer(canvas) {
    const state = { w: 300, h: 300, dpr: 1 };

    const update = () => {
      const maxDpr = window.innerWidth <= 980 || !finePointer ? 1.5 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width || canvas.parentElement.clientWidth || 300));
      const h = Math.max(1, Math.round(rect.height || canvas.parentElement.clientHeight || 300));
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      state.w = w;
      state.h = h;
      state.dpr = dpr;
    };

    update();
    if ("ResizeObserver" in window) {
      new ResizeObserver(update).observe(canvas);
    } else {
      window.addEventListener("resize", update, { passive: true });
    }
    return state;
  }

  // Unified master animation scheduler
  const renderTasks = [];
  let rafId = 0;

  function registerCanvasTask(targetEl, drawFn) {
    const task = { visible: true, draw: drawFn };
    if ("IntersectionObserver" in window && targetEl) {
      new IntersectionObserver(
        ([entry]) => {
          task.visible = entry.isIntersecting;
        },
        { threshold: 0.01, rootMargin: "120px 0px" }
      ).observe(targetEl);
    }
    renderTasks.push(task);
  }

  const startTime = performance.now();

  function tick(now) {
    if (document.visibilityState === "hidden") {
      rafId = 0;
      return;
    }

    if (finePointer) {
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
    }

    const t = (now - startTime) / 1000;
    for (let i = 0; i < renderTasks.length; i++) {
      if (renderTasks[i].visible) {
        renderTasks[i].draw(t);
      }
    }
    rafId = requestAnimationFrame(tick);
  }

  function startScheduler() {
    if (!rafId && document.visibilityState !== "hidden") {
      rafId = requestAnimationFrame(tick);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else {
      startScheduler();
    }
  });

  // ========================================================================
  // 1. HERO: SLOW VOLUMETRIC BLUE HALF-CIRCLE + INNER ORBIT + 3D BRAND TEXT
  // ========================================================================
  function initHero3D() {
    const canvas = document.getElementById("hero-canvas");
    const hero = document.getElementById("hero");
    const charEls = Array.from(document.querySelectorAll("#hero-brand .char"));
    if (!canvas || !hero) return;

    const ctx = canvas.getContext("2d");
    const size = createCanvasSizer(canvas);

    const starCount = isSmallScreen || isLowPower ? 36 : 64;
    const stars = Array.from({ length: starCount }, () => ({
      rx: Math.random(),
      ry: Math.random() * 0.85,
      size: 0.6 + Math.random() * 1.25,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.2 + Math.random() * 0.55,
    }));

    let litTriggered = false;
    let subTriggered = false;
    let ctaTriggered = false;
    const settledFlags = new Array(charEls.length).fill(false);

    function updateBrand3D(t) {
      if (prefersReducedMotion) {
        if (!ctaTriggered) {
          charEls.forEach((el) => {
            el.style.opacity = "1";
            el.style.transform = "none";
            el.style.filter = "none";
            el.style.setProperty("--trail-opacity", "0");
          });
          document.body.classList.add("hero-lit", "hero-sub-visible", "hero-cta-visible");
          litTriggered = subTriggered = ctaTriggered = true;
        }
        return;
      }

      if (!litTriggered && t >= 0.72) {
        litTriggered = true;
        document.body.classList.add("hero-lit");
      }
      if (!subTriggered && t >= 1.55) {
        subTriggered = true;
        document.body.classList.add("hero-sub-visible");
      }
      if (!ctaTriggered && t >= 1.9) {
        ctaTriggered = true;
        document.body.classList.add("hero-cta-visible");
      }

      const count = charEls.length;
      const mid = (count - 1) / 2;

      for (let i = 0; i < count; i++) {
        const el = charEls[i];
        const delay = 0.65 + i * 0.09;
        const raw = clamp((t - delay) / 2.0, 0, 1);
        const p = easeOutQuart(raw);

        const dir = i < mid ? 1 : -1;
        const rotY = (1 - p) * (86 * dir);
        const rotX = (1 - p) * 20;
        const transZ = (1 - p) * -340;
        const transX = (1 - p) * (mid - i) * 14;
        const transY = (1 - p) * 20;
        const scale = 0.72 + p * 0.28;
        const blur = (1 - p) * 10;
        const opacity = clamp(p * 1.35, 0, 1);

        const settleWeight = clamp((t - (delay + 1.7)) / 0.9, 0, 1);
        const floatY = Math.sin(t * 1.35 + i * 0.55) * 3.5 * settleWeight;
        const floatZ = Math.cos(t * 1.15 + i * 0.45) * 10 * settleWeight;
        const parallaxX = pointer.x * -6 * settleWeight;
        const parallaxY = pointer.y * -4 * settleWeight;

        if (!settledFlags[i]) {
          el.style.opacity = opacity.toFixed(3);
          el.style.setProperty("--trail-opacity", ((1 - p) * 0.9).toFixed(2));
          if (blur > 0.15) {
            el.style.filter = `blur(${blur.toFixed(2)}px)`;
          } else {
            el.style.filter = "none";
            if (p >= 1) settledFlags[i] = true;
          }
        }

        el.style.transform = `translate3d(${(transX + parallaxX).toFixed(2)}px, ${(transY + floatY + parallaxY).toFixed(2)}px, ${(transZ + floatZ).toFixed(2)}px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      }
    }

    function drawHeroCanvas(t) {
      const { w, h, dpr } = size;
      ctx.save();
      ctx.scale(dpr, dpr);

      ctx.fillStyle = "#020209";
      ctx.fillRect(0, 0, w, h);

      const tEff = prefersReducedMotion ? 10 : t;
      const arcReveal = easeOutCubic(clamp(tEff / 1.45, 0, 1));
      const bloomPower = easeOutQuart(clamp((tEff - 0.35) / 2.85, 0, 1));
      const innerPower = easeOutCubic(clamp((tEff - 0.85) / 2.25, 0, 1));

      // Portrait/tablet-aware sweeping circle curvature
      const isPortraitOrMobile = w < 900;
      const yBottom = isPortraitOrMobile ? Math.min(h * 0.52, w * 1.08) : h * 0.625;
      const dxEdge = w < 640 ? w * 0.56 : w * 0.455;
      const R = (dxEdge * dxEdge + yBottom * yBottom) / (2 * yBottom);
      const cx = w * 0.5 + pointer.x * 16;
      const cy = yBottom - R + pointer.y * 10;

      // Ambient starry dust
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = 0.55 + 0.45 * Math.sin(tEff * 1.4 + s.phase);
        ctx.fillStyle = `rgba(195, 208, 255, ${(s.alpha * twinkle * (0.3 + 0.7 * bloomPower)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.rx * w, s.ry * h, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 1. Volumetric Royal-to-Electric Blue Cosmic Bloom
      if (bloomPower > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        [-1, 1].forEach((side) => {
          const fx = cx + side * R * 0.74;
          const fy = cy + R * 0.28;
          const rad = R * 0.75;
          const wingGrad = ctx.createRadialGradient(fx, fy, 0, fx, fy, rad);
          wingGrad.addColorStop(0, `rgba(48, 60, 255, ${(0.58 * bloomPower).toFixed(3)})`);
          wingGrad.addColorStop(0.42, `rgba(20, 28, 195, ${(0.34 * bloomPower).toFixed(3)})`);
          wingGrad.addColorStop(0.75, `rgba(8, 12, 95, ${(0.1 * bloomPower).toFixed(3)})`);
          wingGrad.addColorStop(1, "rgba(2, 2, 9, 0)");
          ctx.fillStyle = wingGrad;
          ctx.fillRect(0, 0, w, h);
        });

        const skyGrad = ctx.createLinearGradient(0, 0, 0, yBottom * 1.04);
        skyGrad.addColorStop(0, `rgba(14, 20, 140, ${(0.45 * bloomPower).toFixed(3)})`);
        skyGrad.addColorStop(0.55, `rgba(22, 30, 175, ${(0.22 * bloomPower).toFixed(3)})`);
        skyGrad.addColorStop(1, "rgba(2, 2, 9, 0)");
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, yBottom * 1.04);
        ctx.restore();
      }

      // 2. Dark Planetary Sphere Interior
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      const interiorGrad = ctx.createRadialGradient(cx, cy + R * 0.66, R * 0.08, cx, cy + R * 0.45, R * 1.02);
      interiorGrad.addColorStop(0, `rgba(16, 22, 130, ${(0.38 * bloomPower).toFixed(3)})`);
      interiorGrad.addColorStop(0.62, `rgba(5, 8, 56, ${(0.76 * bloomPower).toFixed(3)})`);
      interiorGrad.addColorStop(1, `rgba(38, 46, 205, ${(0.48 * bloomPower).toFixed(3)})`);
      ctx.fillStyle = interiorGrad;
      ctx.fill();
      ctx.restore();

      // 3. Nested Inner Sphere & Tapered Geometric Crescent Flare
      if (innerPower > 0.01) {
        const innerR = R * 0.21;
        const innerX = cx;
        const innerY = cy + R * 0.56;

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        const innerGlow = ctx.createRadialGradient(innerX, innerY, innerR * 0.2, innerX, innerY, innerR * 1.65);
        innerGlow.addColorStop(0, `rgba(38, 48, 225, ${(0.28 * innerPower).toFixed(3)})`);
        innerGlow.addColorStop(0.58, `rgba(74, 82, 255, ${(0.16 * innerPower).toFixed(3)})`);
        innerGlow.addColorStop(1, "rgba(2, 2, 9, 0)");
        ctx.fillStyle = innerGlow;
        ctx.beginPath();
        ctx.arc(innerX, innerY, innerR * 1.65, 0, Math.PI * 2);
        ctx.fill();

        const flareCenter = -0.35 + Math.sin(tEff * 0.35) * 0.45;
        const halfSpan = 0.85;
        const segs = isSmallScreen ? 18 : 28;
        for (let s = 0; s < segs; s++) {
          const u0 = s / segs;
          const u1 = (s + 1) / segs;
          const a0 = flareCenter - halfSpan + u0 * halfSpan * 2;
          const a1 = flareCenter - halfSpan + u1 * halfSpan * 2;
          const taper = Math.sin(Math.PI * ((u0 + u1) * 0.5));
          const alpha = taper * taper * innerPower;

          ctx.strokeStyle = `rgba(215, 200, 255, ${(0.85 * alpha).toFixed(3)})`;
          ctx.lineWidth = 0.8 + taper * 3.2;
          ctx.beginPath();
          ctx.arc(innerX, innerY, innerR, a0, a1);
          ctx.stroke();
        }

        const hx = innerX + Math.cos(flareCenter + 0.12) * innerR;
        const hy = innerY + Math.sin(flareCenter + 0.12) * innerR;
        const headGlow = ctx.createRadialGradient(hx, hy, 0, hx, hy, innerR * 0.38);
        headGlow.addColorStop(0, `rgba(255, 255, 255, ${(0.82 * innerPower).toFixed(3)})`);
        headGlow.addColorStop(0.32, `rgba(175, 148, 255, ${(0.45 * innerPower).toFixed(3)})`);
        headGlow.addColorStop(1, "rgba(44, 51, 255, 0)");
        ctx.fillStyle = headGlow;
        ctx.beginPath();
        ctx.arc(hx, hy, innerR * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. Outer Glowing Half-Circle Rim
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      const maxSpan = Math.PI * 0.49;
      const curSpan = maxSpan * arcReveal;
      const startAng = Math.PI * 0.5 - curSpan;
      const endAng = Math.PI * 0.5 + curSpan;

      const rimPasses = [
        { lw: 76, col: `rgba(38, 46, 255, ${(0.08 + 0.1 * bloomPower).toFixed(3)})` },
        { lw: 42, col: `rgba(44, 51, 255, ${(0.12 + 0.16 * bloomPower).toFixed(3)})` },
        { lw: 20, col: `rgba(92, 102, 255, ${(0.22 + 0.24 * bloomPower).toFixed(3)})` },
        { lw: 9, col: `rgba(165, 174, 255, ${(0.45 + 0.32 * bloomPower).toFixed(3)})` },
        { lw: 4, col: `rgba(225, 230, 255, ${(0.7 + 0.22 * bloomPower).toFixed(3)})` },
        { lw: 1.8, col: "rgba(255, 255, 255, 0.98)" },
      ];

      for (let i = 0; i < rimPasses.length; i++) {
        const p = rimPasses[i];
        ctx.strokeStyle = p.col;
        ctx.lineWidth = p.lw;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(cx, cy, R, startAng, endAng);
        ctx.stroke();
      }

      if (bloomPower > 0.2) {
        const drift = Math.sin(tEff * 0.4) * 0.08;
        [Math.PI * 0.2 + drift, Math.PI * 0.8 - drift].forEach((ang) => {
          const sx = cx + Math.cos(ang) * R;
          const sy = cy + Math.sin(ang) * R;
          const flareR = R * 0.25;
          const fg = ctx.createRadialGradient(sx, sy, 0, sx, sy, flareR);
          fg.addColorStop(0, `rgba(255, 255, 255, ${(0.65 * bloomPower).toFixed(3)})`);
          fg.addColorStop(0.28, `rgba(145, 160, 255, ${(0.35 * bloomPower).toFixed(3)})`);
          fg.addColorStop(1, "rgba(44, 51, 255, 0)");
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(sx, sy, flareR, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      ctx.restore();
      ctx.restore();
    }

    registerCanvasTask(hero, (t) => {
      updateBrand3D(t);
      drawHeroCanvas(t);
    });
  }

  // ========================================================================
  // 2. REAL-TIME 3D FIBONACCI CONTINENT DOTTED GLOBE RENDERER
  // ========================================================================
  function isLandMass(lat, lon) {
    const blobs = [
      { la: 0.75, lo: -1.78, rx: 0.55, ry: 0.38 },
      { la: 0.42, lo: -1.62, rx: 0.25, ry: 0.22 },
      { la: -0.25, lo: -1.08, rx: 0.28, ry: 0.45 },
      { la: 0.88, lo: 0.28, rx: 0.35, ry: 0.22 },
      { la: 0.14, lo: 0.38, rx: 0.38, ry: 0.46 },
      { la: 0.82, lo: 1.48, rx: 0.88, ry: 0.42 },
      { la: 0.36, lo: 1.38, rx: 0.24, ry: 0.26 },
      { la: -0.44, lo: 2.34, rx: 0.32, ry: 0.24 },
    ];

    for (let i = 0; i < blobs.length; i++) {
      const b = blobs[i];
      let dLon = lon - b.lo;
      while (dLon > Math.PI) dLon -= Math.PI * 2;
      while (dLon < -Math.PI) dLon += Math.PI * 2;
      const dLat = lat - b.la;
      if ((dLon * dLon) / (b.rx * b.rx) + (dLat * dLat) / (b.ry * b.ry) < 1.0) {
        return true;
      }
    }
    return false;
  }

  function createDottedGlobe(canvas, options = {}) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const size = createCanvasSizer(canvas);

    const scaleFactor = isSmallScreen || isLowPower ? 0.55 : 1;
    const totalPoints = Math.round((options.count || 2000) * scaleFactor);
    const dotBaseSize = options.dotSize || 1.5;
    const rotSpeed = options.speed || 0.24;

    const points = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < totalPoints; i++) {
      const y = 1 - (i / (totalPoints - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * radiusAtY;
      const z = Math.sin(theta) * radiusAtY;

      const lat = Math.asin(y);
      const lon = Math.atan2(z, x);
      const land = isLandMass(lat, lon);

      if (land || i % 4 === 0) {
        points.push({ x, y, z, land });
      }
    }

    registerCanvasTask(canvas, (t) => {
      const { w, h, dpr } = size;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const elapsed = prefersReducedMotion ? 1.2 : t;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const R = Math.min(w, h) * 0.42;

      const bgGlow = ctx.createRadialGradient(cx, cy - R * 0.15, R * 0.2, cx, cy, R * 1.28);
      bgGlow.addColorStop(0, "rgba(44, 51, 255, 0.34)");
      bgGlow.addColorStop(0.6, "rgba(22, 26, 128, 0.14)");
      bgGlow.addColorStop(1, "rgba(2, 2, 9, 0)");
      ctx.fillStyle = bgGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.28, 0, Math.PI * 2);
      ctx.fill();

      const sphereBody = ctx.createRadialGradient(cx, cy - R * 0.28, R * 0.1, cx, cy, R);
      sphereBody.addColorStop(0, "rgba(22, 28, 108, 0.32)");
      sphereBody.addColorStop(0.7, "rgba(6, 7, 26, 0.85)");
      sphereBody.addColorStop(1, "rgba(2, 2, 9, 0.96)");
      ctx.fillStyle = sphereBody;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      const rotY = elapsed * rotSpeed + pointer.x * 0.35;
      const rotX = 0.22 + pointer.y * 0.14;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const bottomFade = clamp((0.92 - y2) * 1.15, 0.08, 1);
        const depth = 2.6 / (2.6 - z2);
        const sx = cx + x1 * R * depth * 0.92;
        const sy = cy + y2 * R * depth * 0.92;

        const frontFactor = clamp((z2 + 1) * 0.5, 0, 1);
        const ptSize = dotBaseSize * (0.45 + 0.72 * frontFactor) * (p.land ? 1.15 : 0.65);

        if (z2 > -0.1) {
          const spec = clamp(1 - Math.hypot(x1 - 0.15, y2 + 0.25) * 0.9, 0, 1);
          const alpha = (p.land ? 0.42 + frontFactor * 0.58 : 0.12 + frontFactor * 0.22) * bottomFade;
          if (p.land && spec > 0.38 && z2 > 0.25) {
            ctx.fillStyle = `rgba(170, 195, 255, ${alpha.toFixed(2)})`;
          } else {
            ctx.fillStyle = `rgba(68, 96, 255, ${alpha.toFixed(2)})`;
          }
        } else {
          const alpha = (p.land ? 0.14 : 0.05) * bottomFade;
          ctx.fillStyle = `rgba(44, 51, 255, ${alpha.toFixed(2)})`;
        }

        ctx.beginPath();
        ctx.arc(sx, sy, ptSize, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = "rgba(128, 146, 255, 0.22)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.98, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();

      ctx.restore();
    });
  }

  // ========================================================================
  // 3. REAL-TIME 3D Z-OCCLUDED ORBITING COMET PLANET (SECTION 3)
  // ========================================================================
  function initCometPlanet() {
    const canvas = document.getElementById("planet-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const size = createCanvasSizer(canvas);

    function drawSphere(cx, cy, R) {
      const aura = ctx.createRadialGradient(cx + R * 0.2, cy - R * 0.25, R * 0.2, cx, cy, R * 1.45);
      aura.addColorStop(0, "rgba(132, 96, 255, 0.34)");
      aura.addColorStop(0.55, "rgba(44, 51, 255, 0.14)");
      aura.addColorStop(1, "rgba(2, 2, 9, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.45, 0, Math.PI * 2);
      ctx.fill();

      const bodyGrad = ctx.createRadialGradient(cx + R * 0.32, cy - R * 0.36, R * 0.08, cx, cy, R);
      bodyGrad.addColorStop(0, "rgba(155, 128, 255, 0.52)");
      bodyGrad.addColorStop(0.32, "rgba(58, 40, 145, 0.62)");
      bodyGrad.addColorStop(0.72, "rgba(11, 11, 32, 0.98)");
      bodyGrad.addColorStop(1, "#03030c");
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
    }

    function getOrbitPoint(ang, R) {
      const orbitR = R * 1.18;
      const px = Math.cos(ang) * orbitR;
      const pz = Math.sin(ang) * orbitR;

      const tiltX = 1.18;
      const tiltZ = -0.42;
      const y1 = -pz * Math.sin(tiltX);
      const z1 = pz * Math.cos(tiltX);

      const x2 = px * Math.cos(tiltZ) - y1 * Math.sin(tiltZ);
      const y2 = px * Math.sin(tiltZ) + y1 * Math.cos(tiltZ);
      return { x: x2, y: y2, z: z1 };
    }

    function drawComet(cx, cy, R, baseAng, drawFront) {
      const steps = isSmallScreen ? 15 : 22;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      for (let i = steps; i >= 0; i--) {
        const segAng = baseAng - i * 0.036;
        const pt = getOrbitPoint(segAng, R);
        if ((pt.z >= 0) !== drawFront) continue;

        const frac = 1 - i / steps;
        const sx = cx + pt.x;
        const sy = cy + pt.y;
        const rad = 1.5 + frac * 6.5;

        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, rad * 3);
        g.addColorStop(0, `rgba(255, 255, 255, ${(frac * 0.92).toFixed(3)})`);
        g.addColorStop(0.35, `rgba(155, 138, 255, ${(frac * 0.55).toFixed(3)})`);
        g.addColorStop(1, "rgba(44, 51, 255, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy, rad * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    registerCanvasTask(canvas, (t) => {
      const { w, h, dpr } = size;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const elapsed = prefersReducedMotion ? 0.8 : t;
      const cx = w * 0.5 + pointer.x * 8;
      const cy = h * 0.5 + pointer.y * 6;
      const R = Math.min(w, h) * 0.36;
      const cometAng = elapsed * 0.95;

      drawComet(cx, cy, R, cometAng, false);
      drawSphere(cx, cy, R);
      drawComet(cx, cy, R, cometAng, true);
      ctx.restore();
    });
  }

  // ========================================================================
  // 4. VOLUMETRIC SOLAR ECLIPSE ORB (SECTION 5)
  // ========================================================================
  function initEclipseOrb() {
    const canvas = document.getElementById("eclipse-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const size = createCanvasSizer(canvas);

    registerCanvasTask(canvas, (t) => {
      const { w, h, dpr } = size;
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const elapsed = prefersReducedMotion ? 0 : t;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const R = Math.min(w, h) * 0.31;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      const glowX = cx - R * 0.25 + Math.cos(elapsed * 0.6) * 8;
      const glowY = cy + Math.sin(elapsed * 0.5) * 6;
      const nebula = ctx.createRadialGradient(glowX, glowY, R * 0.45, cx, cy, R * 1.85);
      nebula.addColorStop(0, "rgba(218, 155, 255, 0.58)");
      nebula.addColorStop(0.35, "rgba(116, 86, 255, 0.44)");
      nebula.addColorStop(0.65, "rgba(44, 51, 255, 0.22)");
      nebula.addColorStop(1, "rgba(2, 2, 9, 0)");
      ctx.fillStyle = nebula;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.85, 0, Math.PI * 2);
      ctx.fill();

      const flareX = cx - R * 0.045;
      const flareY = cy + Math.sin(elapsed * 0.6) * 2;
      const rimGrad = ctx.createRadialGradient(cx - R * 0.48, cy, R * 0.15, flareX, flareY, R * 1.15);
      rimGrad.addColorStop(0, "rgba(255, 255, 255, 0.98)");
      rimGrad.addColorStop(0.55, "rgba(218, 152, 255, 0.85)");
      rimGrad.addColorStop(0.85, "rgba(84, 96, 255, 0.52)");
      rimGrad.addColorStop(1, "rgba(44, 51, 255, 0)");
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.arc(flareX, flareY, R * 1.03, 0, Math.PI * 2);
      ctx.fill();

      const leftBloom = ctx.createRadialGradient(cx - R * 0.92, cy, 0, cx - R * 0.88, cy, R * 0.85);
      leftBloom.addColorStop(0, "rgba(255, 240, 255, 0.72)");
      leftBloom.addColorStop(0.35, "rgba(182, 110, 255, 0.38)");
      leftBloom.addColorStop(1, "rgba(44, 51, 255, 0)");
      ctx.fillStyle = leftBloom;
      ctx.beginPath();
      ctx.arc(cx - R * 0.88, cy, R * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const moonGrad = ctx.createRadialGradient(cx + R * 0.28, cy, R * 0.08, cx + 4, cy, R * 0.99);
      moonGrad.addColorStop(0, "#101136");
      moonGrad.addColorStop(0.65, "#040410");
      moonGrad.addColorStop(1, "#020208");
      ctx.fillStyle = moonGrad;
      ctx.beginPath();
      ctx.arc(cx + 4, cy, R * 0.99, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });
  }

  // ========================================================================
  // 5. INTERACTIONS: LIVE COUNTDOWN, ORB STATES, TILT, DRAWER & MODAL
  // ========================================================================
  function initInteractions() {
    // Scroll Reveal Observer
    const revealEls = document.querySelectorAll(".reveal-block");
    if ("IntersectionObserver" in window) {
      const revObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
      );
      revealEls.forEach((el) => revObs.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }

    // Mobile & Tablet Drawer Auto-Close on Link Tap or Outside Tap
    const navToggle = document.getElementById("nav-toggle");
    const navbarWrap = document.querySelector(".navbar-wrap");
    document.querySelectorAll(".mobile-drawer a").forEach((link) => {
      link.addEventListener("click", () => {
        if (navToggle) navToggle.checked = false;
      });
    });
    document.addEventListener("click", (e) => {
      if (
        navToggle &&
        navToggle.checked &&
        e.target !== navToggle &&
        navbarWrap &&
        !navbarWrap.contains(e.target)
      ) {
        navToggle.checked = false;
      }
    });

    // Live Event Countdown to Feb 15, 2027 inside Showcase Phone
    const countdownEl = document.getElementById("live-countdown");
    if (countdownEl) {
      const targetDate = new Date("2027-02-15T09:00:00").getTime();
      const pad = (n) => String(n).padStart(2, "0");

      const updateTimer = () => {
        const diff = Math.max(0, targetDate - Date.now());
        const days = Math.floor(diff / 86400000);
        const hrs = Math.floor((diff % 86400000) / 3600000);
        const mins = Math.floor((diff % 3600000) / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        countdownEl.textContent = `${pad(days)}:${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
      };
      updateTimer();
      setInterval(updateTimer, 1000);
    }

    // Interactive Argus-Style Pass Activation Orb
    const orbBtn = document.getElementById("pass-orb-btn");
    const orbLabel = document.getElementById("orb-state-label");
    const statusText = document.getElementById("device-status-text");
    const locDot = document.getElementById("device-loc-dot");
    const hintText = document.getElementById("device-hint");

    if (orbBtn && orbLabel && statusText) {
      let state = "ready";
      let timerId = null;

      orbBtn.addEventListener("click", () => {
        clearTimeout(timerId);
        if (state === "ready") {
          state = "connecting";
          orbBtn.classList.add("is-connecting");
          orbBtn.classList.remove("is-connected");
          orbLabel.textContent = "Syncing...";
          statusText.textContent = "Loading JIS TECH 2K27...";
          statusText.classList.remove("active");

          timerId = setTimeout(() => {
            state = "connected";
            orbBtn.classList.remove("is-connecting");
            orbBtn.classList.add("is-connected");
            orbBtn.setAttribute("aria-pressed", "true");
            orbLabel.textContent = "2K27";
            statusText.textContent = "Registration Coming Soon";
            statusText.classList.add("active");
            if (locDot) locDot.classList.add("active");
            if (hintText) hintText.textContent = "9 Events • February 2027 (tap to reset)";
          }, 1050);
        } else {
          state = "ready";
          orbBtn.classList.remove("is-connecting", "is-connected");
          orbBtn.setAttribute("aria-pressed", "false");
          orbLabel.textContent = "Preview";
          statusText.textContent = "Countdown to Feb 2027";
          statusText.classList.remove("active");
          if (locDot) locDot.classList.remove("active");
          if (hintText) hintText.textContent = "Registration Coming Soon";
        }
      });
    }

    // 3D Mouse Tilt (Desktop/Trackpad only — skipped on touch devices for smooth scrolling)
    if (finePointer && !prefersReducedMotion) {
      document.querySelectorAll('[data-tilt="card"]').forEach((card) => {
        card.addEventListener("pointermove", (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = `perspective(900px) translateY(-6px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 8).toFixed(2)}deg)`;
        });
        card.addEventListener("pointerleave", () => {
          card.style.transform = "";
        });
      });

      const showcaseCard = document.querySelector(".showcase-card");
      const showcaseDevice = document.getElementById("showcase-device");
      if (showcaseCard && showcaseDevice) {
        showcaseCard.addEventListener("pointermove", (e) => {
          const r = showcaseCard.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          showcaseDevice.style.transform = `rotateY(${(-8 + px * 12).toFixed(2)}deg) rotateX(${(4 - py * 10).toFixed(2)}deg) translateY(-4px)`;
        });
        showcaseCard.addEventListener("pointerleave", () => {
          showcaseDevice.style.transform = "";
        });
      }
    }

    // Registration Coming Soon Modal Control
    const modal = document.getElementById("register-modal");

    const openModal = (e) => {
      if (e) e.preventDefault();
      if (navToggle) navToggle.checked = false;
      if (modal) modal.classList.add("is-open");
    };

    const closeModal = (e) => {
      if (e) e.preventDefault();
      if (modal) modal.classList.remove("is-open");
      if (window.location.hash === "#register-modal") {
        history.replaceState(null, "", "#top");
      }
    };

    document.querySelectorAll(".open-modal-btn").forEach((btn) => {
      btn.addEventListener("click", openModal);
    });

    ["modal-backdrop-close", "modal-btn-close", "modal-done-btn"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && modal.classList.contains("is-open")) {
        closeModal();
      }
    });
  }

  // Boot all 3D modules and unified animation loop
  initHero3D();
  createDottedGlobe(document.getElementById("showcase-globe-canvas"), {
    count: 1400,
    dotSize: 1.15,
    speed: 0.34,
  });
  createDottedGlobe(document.getElementById("globe-canvas"), {
    count: 4600,
    dotSize: 1.32,
    speed: 0.22,
  });
  createDottedGlobe(document.getElementById("bottom-globe-canvas"), {
    count: 1200,
    dotSize: 1.1,
    speed: 0.28,
  });
  initCometPlanet();
  initEclipseOrb();
  initInteractions();
  startScheduler();
})();
