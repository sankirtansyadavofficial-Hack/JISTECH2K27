/**
 * JIS TECH 2K27 — Real-Time 3D Animation & Volumetric Canvas Engine
 * Implements:
 *   1. Slow cinematic Hero 3D Cosmic Half-Circle & 3D Brand Unfold
 *   2. Real-time 3D Fibonacci Continent Dotted Globe (Hero Showcase, Scale, Bottom)
 *   3. True Z-occluded 3D Orbiting Comet Sphere
 *   4. Volumetric 3D Solar Eclipse Corona
 *   5. Interactive 3D Mouse Tilt, Pass Activation State Machine & Scroll Reveals
 */

(() => {
  "use strict";

  document.body.classList.add("js-ready");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const easeOutQuart = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 4);

  // Shared pointer state for subtle 3D parallax
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true }
  );

  // Helper: size HiDPI canvas cleanly
  function fitCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || canvas.parentElement.clientWidth || 300;
    const h = canvas.clientHeight || canvas.parentElement.clientHeight || 300;
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    return { w, h, dpr };
  }

  // ========================================================================
  // 1. HERO: SLOW VOLUMETRIC BLUE HALF-CIRCLE + INNER ORBIT + 3D BRAND TEXT
  // ========================================================================
  function initHero3D() {
    const canvas = document.getElementById("hero-canvas");
    const hero = document.getElementById("hero");
    const charEls = Array.from(document.querySelectorAll("#hero-brand .char"));
    if (!canvas || !hero) return;

    const ctx = canvas.getContext("2d");
    const startTime = performance.now();

    // Pre-generate subtle star dust
    const stars = Array.from({ length: 65 }, () => ({
      rx: Math.random(),
      ry: Math.random() * 0.85,
      size: 0.6 + Math.random() * 1.3,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.2 + Math.random() * 0.55,
    }));

    // Track whether hero is on screen
    let heroVisible = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        ([entry]) => {
          heroVisible = entry.isIntersecting;
        },
        { threshold: 0.02 }
      ).observe(hero);
    }

    let litTriggered = false;
    let subTriggered = false;
    let ctaTriggered = false;

    function updateBrand3D(t) {
      if (prefersReducedMotion) {
        charEls.forEach((el) => {
          el.style.opacity = "1";
          el.style.transform = "none";
          el.style.filter = "none";
          el.style.setProperty("--trail-opacity", "0");
        });
        document.body.classList.add("hero-lit", "hero-sub-visible", "hero-cta-visible");
        return;
      }

      if (!litTriggered && t >= 0.75) {
        litTriggered = true;
        document.body.classList.add("hero-lit");
      }
      if (!subTriggered && t >= 1.85) {
        subTriggered = true;
        document.body.classList.add("hero-sub-visible");
      }
      if (!ctaTriggered && t >= 2.35) {
        ctaTriggered = true;
        document.body.classList.add("hero-cta-visible");
      }

      const count = charEls.length;
      const mid = (count - 1) / 2;

      charEls.forEach((el, i) => {
        // Slow deliberate stagger: starts at 0.65s, each letter unfolds slowly over 2.0s
        const delay = 0.65 + i * 0.09;
        const raw = clamp((t - delay) / 2.0, 0, 1);
        const p = easeOutQuart(raw);

        // 3D rotation & depth convergence matching Argus video
        const dir = i < mid ? 1 : -1;
        const rotY = (1 - p) * (86 * dir);
        const rotX = (1 - p) * 20;
        const transZ = (1 - p) * -340;
        const transX = (1 - p) * (mid - i) * 14;
        const transY = (1 - p) * 20;
        const scale = 0.72 + p * 0.28;
        const blur = (1 - p) * 10;
        const opacity = clamp(p * 1.35, 0, 1);

        // Ambient living float & subtle mouse parallax after landing
        const settleWeight = clamp((t - (delay + 1.7)) / 0.9, 0, 1);
        const floatY = Math.sin(t * 1.35 + i * 0.55) * 3.5 * settleWeight;
        const floatZ = Math.cos(t * 1.15 + i * 0.45) * 10 * settleWeight;
        const parallaxX = pointer.x * -6 * settleWeight;
        const parallaxY = pointer.y * -4 * settleWeight;

        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : "none";
        el.style.transform = `translate3d(${(transX + parallaxX).toFixed(2)}px, ${(transY + floatY + parallaxY).toFixed(2)}px, ${(transZ + floatZ).toFixed(2)}px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.setProperty("--trail-opacity", ((1 - p) * 0.9).toFixed(2));
      });
    }

    function drawHeroCanvas(t) {
      const { w, h, dpr } = fitCanvas(canvas);
      ctx.save();
      ctx.scale(dpr, dpr);

      // Smooth pointer interpolation
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      // Deep space base
      ctx.fillStyle = "#020209";
      ctx.fillRect(0, 0, w, h);

      // Slow opening timeline curves (~3.2s full bloom)
      const tEff = prefersReducedMotion ? 10 : t;
      const arcReveal = easeOutCubic(clamp(tEff / 1.45, 0, 1));
      const bloomPower = easeOutQuart(clamp((tEff - 0.35) / 2.85, 0, 1));
      const innerPower = easeOutCubic(clamp((tEff - 0.85) / 2.25, 0, 1));

      // Compute sweeping circle geometry so top corners frame the navbar
      // and bottom curve sits cleanly beneath the 3D hero brand name.
      const isMobile = w < 640;
      const yBottom = isMobile ? h * 0.495 : h * 0.625;
      const dxEdge = isMobile ? w * 0.56 : w * 0.455;
      const R = (dxEdge * dxEdge + yBottom * yBottom) / (2 * yBottom);
      const cx = w * 0.5 + pointer.x * 16;
      const cy = yBottom - R + pointer.y * 10;

      // Ambient subtle starry dust
      stars.forEach((s) => {
        const twinkle = 0.55 + 0.45 * Math.sin(tEff * 1.4 + s.phase);
        ctx.fillStyle = `rgba(195, 208, 255, ${(s.alpha * twinkle * (0.3 + 0.7 * bloomPower)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.rx * w, s.ry * h, s.size, 0, Math.PI * 2);
        ctx.fill();
      });

      // 1. Volumetric Royal-to-Electric Blue Cosmic Bloom (contained smoothly inside upper hemisphere)
      if (bloomPower > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        // Symmetric glowing royal-blue upper wings (matching Argus upper corners)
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

        // Soft upper atmospheric fade (fades completely before lower viewport)
        const skyGrad = ctx.createLinearGradient(0, 0, 0, yBottom * 1.04);
        skyGrad.addColorStop(0, `rgba(14, 20, 140, ${(0.45 * bloomPower).toFixed(3)})`);
        skyGrad.addColorStop(0.55, `rgba(22, 30, 175, ${(0.22 * bloomPower).toFixed(3)})`);
        skyGrad.addColorStop(1, "rgba(2, 2, 9, 0)");
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, yBottom * 1.04);
        ctx.restore();
      }

      // 2. Dark Planetary Sphere Interior (rich deep indigo vignette inside the outer circle)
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

      // 3. Nested Inner Sphere & Tapered Geometric Crescent Flare (matches 00:01-00:04)
      if (innerPower > 0.01) {
        const innerR = R * 0.21;
        const innerX = cx;
        const innerY = cy + R * 0.56;

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        // Soft inner orb aura
        const innerGlow = ctx.createRadialGradient(innerX, innerY, innerR * 0.2, innerX, innerY, innerR * 1.65);
        innerGlow.addColorStop(0, `rgba(38, 48, 225, ${(0.28 * innerPower).toFixed(3)})`);
        innerGlow.addColorStop(0.58, `rgba(74, 82, 255, ${(0.16 * innerPower).toFixed(3)})`);
        innerGlow.addColorStop(1, "rgba(2, 2, 9, 0)");
        ctx.fillStyle = innerGlow;
        ctx.beginPath();
        ctx.arc(innerX, innerY, innerR * 1.65, 0, Math.PI * 2);
        ctx.fill();

        // Smooth multi-segment tapered plasma crescent (no blunt stroke caps)
        const flareCenter = -0.35 + Math.sin(tEff * 0.35) * 0.45;
        const halfSpan = 0.85;
        const segs = 28;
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

        // Soft luminous plasma flare spot on the inner crescent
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

      // 4. Outer Glowing Half-Circle Rim (smooth Gaussian-style layered optical bloom)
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

      rimPasses.forEach((p) => {
        ctx.strokeStyle = p.col;
        ctx.lineWidth = p.lw;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(cx, cy, R, startAng, endAng);
        ctx.stroke();
      });

      // Soft upper-flank lens hotspots matching Argus hero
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

    function loop(now) {
      const t = (now - startTime) / 1000;
      if (heroVisible) {
        updateBrand3D(t);
        drawHeroCanvas(t);
      }
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  }

  // ========================================================================
  // 2. REAL-TIME 3D FIBONACCI CONTINENT DOTTED GLOBE RENDERER
  // ========================================================================
  function isLandMass(lat, lon) {
    // Analytic spherical lobes approximating Earth continents for crisp LED dot silhouette
    const blobs = [
      // North America
      { la: 0.75, lo: -1.78, rx: 0.55, ry: 0.38 },
      { la: 0.42, lo: -1.62, rx: 0.25, ry: 0.22 },
      // South America
      { la: -0.25, lo: -1.08, rx: 0.28, ry: 0.45 },
      // Europe
      { la: 0.88, lo: 0.28, rx: 0.35, ry: 0.22 },
      // Africa
      { la: 0.14, lo: 0.38, rx: 0.38, ry: 0.46 },
      // Asia & India
      { la: 0.82, lo: 1.48, rx: 0.88, ry: 0.42 },
      { la: 0.36, lo: 1.38, rx: 0.24, ry: 0.26 },
      // SE Asia / Australia
      { la: -0.44, lo: 2.34, rx: 0.32, ry: 0.24 },
    ];

    for (let i = 0; i < blobs.length; i++) {
      const b = blobs[i];
      let dLon = lon - b.lo;
      while (dLon > Math.PI) dLon -= Math.PI * 2;
      while (dLon < -Math.PI) dLon += Math.PI * 2;
      const dLat = lat - b.la;
      const d = (dLon * dLon) / (b.rx * b.rx) + (dLat * dLat) / (b.ry * b.ry);
      if (d < 1.0) return true;
    }
    return false;
  }

  function createDottedGlobe(canvas, options = {}) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const totalPoints = options.count || 2000;
    const dotBaseSize = options.dotSize || 1.75;
    const rotSpeed = options.speed || 0.24;

    // Generate Fibonacci sphere points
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

      // Keep all land dots + sparse ocean grid dots for full 3D spherical read
      if (land || i % 3 === 0) {
        points.push({ x, y, z, land });
      }
    }

    let isVisible = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
        },
        { threshold: 0.01 }
      ).observe(canvas);
    }

    const t0 = performance.now();

    function render(now) {
      if (isVisible) {
        const { w, h, dpr } = fitCanvas(canvas);
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, w, h);

        const elapsed = prefersReducedMotion ? 1.2 : (now - t0) / 1000;
        const cx = w * 0.5;
        const cy = h * 0.5;
        const R = Math.min(w, h) * 0.42;

        // Ambient electric-blue globe halo
        const bgGlow = ctx.createRadialGradient(cx, cy - R * 0.15, R * 0.2, cx, cy, R * 1.28);
        bgGlow.addColorStop(0, "rgba(44, 51, 255, 0.34)");
        bgGlow.addColorStop(0.6, "rgba(22, 26, 128, 0.14)");
        bgGlow.addColorStop(1, "rgba(2, 2, 9, 0)");
        ctx.fillStyle = bgGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 1.28, 0, Math.PI * 2);
        ctx.fill();

        // Subtle dark sphere body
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

        // Project & render 3D points
        for (let i = 0; i < points.length; i++) {
          const p = points[i];

          // Rotate around Y
          const x1 = p.x * cosY - p.z * sinY;
          const z1 = p.x * sinY + p.z * cosY;
          // Rotate around X
          const y2 = p.y * cosX - z1 * sinX;
          const z2 = p.y * sinX + z1 * cosX;

          // Fade bottom of sphere gently like Argus reference
          const bottomFade = clamp((0.92 - y2) * 1.15, 0.08, 1);

          // Perspective projection
          const depth = 2.6 / (2.6 - z2);
          const sx = cx + x1 * R * depth * 0.92;
          const sy = cy + y2 * R * depth * 0.92;

          const frontFactor = clamp((z2 + 1) * 0.5, 0, 1);
          const size = dotBaseSize * (0.45 + 0.72 * frontFactor) * (p.land ? 1.15 : 0.65);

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
          ctx.arc(sx, sy, size, 0, Math.PI * 2);
          ctx.fill();
        }

        // Top atmospheric specular crescent
        ctx.strokeStyle = "rgba(128, 146, 255, 0.22)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.98, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();

        ctx.restore();
      }
      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  // ========================================================================
  // 3. REAL-TIME 3D Z-OCCLUDED ORBITING COMET PLANET (SECTION 3)
  // ========================================================================
  function initCometPlanet() {
    const canvas = document.getElementById("planet-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let isVisible = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        isVisible = entry.isIntersecting;
      }).observe(canvas);
    }

    const t0 = performance.now();

    function drawSphere(cx, cy, R) {
      // Ambient purple nebula behind sphere
      const aura = ctx.createRadialGradient(cx + R * 0.2, cy - R * 0.25, R * 0.2, cx, cy, R * 1.45);
      aura.addColorStop(0, "rgba(132, 96, 255, 0.34)");
      aura.addColorStop(0.55, "rgba(44, 51, 255, 0.14)");
      aura.addColorStop(1, "rgba(2, 2, 9, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // 3D shaded matte indigo-black planet body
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
      const py = 0;
      const pz = Math.sin(ang) * orbitR;

      // Tilt orbit plane in 3D
      const tiltX = 1.18;
      const tiltZ = -0.42;
      const y1 = py * Math.cos(tiltX) - pz * Math.sin(tiltX);
      const z1 = py * Math.sin(tiltX) + pz * Math.cos(tiltX);

      const x2 = px * Math.cos(tiltZ) - y1 * Math.sin(tiltZ);
      const y2 = px * Math.sin(tiltZ) + y1 * Math.cos(tiltZ);

      return { x: x2, y: y2, z: z1 };
    }

    function drawComet(cx, cy, R, baseAng, drawFront) {
      const steps = 22;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      for (let i = steps; i >= 0; i--) {
        const segAng = baseAng - i * 0.032;
        const pt = getOrbitPoint(segAng, R);
        const isFront = pt.z >= 0;
        if (isFront !== drawFront) continue;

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

    function render(now) {
      if (isVisible) {
        const { w, h, dpr } = fitCanvas(canvas);
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, w, h);

        const elapsed = prefersReducedMotion ? 0.8 : (now - t0) / 1000;
        const cx = w * 0.5 + pointer.x * 8;
        const cy = h * 0.5 + pointer.y * 6;
        const R = Math.min(w, h) * 0.36;
        const cometAng = elapsed * 0.95;

        // Back half of comet (occluded by sphere)
        drawComet(cx, cy, R, cometAng, false);
        // Planet Sphere
        drawSphere(cx, cy, R);
        // Front half of comet
        drawComet(cx, cy, R, cometAng, true);

        ctx.restore();
      }
      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  // ========================================================================
  // 4. VOLUMETRIC SOLAR ECLIPSE ORB (SECTION 5)
  // ========================================================================
  function initEclipseOrb() {
    const canvas = document.getElementById("eclipse-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let isVisible = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        isVisible = entry.isIntersecting;
      }).observe(canvas);
    }

    const t0 = performance.now();

    function render(now) {
      if (isVisible) {
        const { w, h, dpr } = fitCanvas(canvas);
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, w, h);

        const elapsed = prefersReducedMotion ? 0 : (now - t0) / 1000;
        const cx = w * 0.5;
        const cy = h * 0.5;
        const R = Math.min(w, h) * 0.31;

        ctx.save();
        ctx.globalCompositeOperation = "lighter";

        // Outer cosmic violet-blue eclipse corona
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

        // Geometric glowing solar ring slightly offset left of the dark moon for crisp tapered crescent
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

        // Concentrated solar flare bloom at left horizon
        const leftBloom = ctx.createRadialGradient(cx - R * 0.92, cy, 0, cx - R * 0.88, cy, R * 0.85);
        leftBloom.addColorStop(0, "rgba(255, 240, 255, 0.72)");
        leftBloom.addColorStop(0.35, "rgba(182, 110, 255, 0.38)");
        leftBloom.addColorStop(1, "rgba(44, 51, 255, 0)");
        ctx.fillStyle = leftBloom;
        ctx.beginPath();
        ctx.arc(cx - R * 0.88, cy, R * 0.85, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // Dark occulting moon disk cleanly carving the tapered solar crescent
        const moonGrad = ctx.createRadialGradient(cx + R * 0.28, cy, R * 0.08, cx + 4, cy, R * 0.99);
        moonGrad.addColorStop(0, "#101136");
        moonGrad.addColorStop(0.65, "#040410");
        moonGrad.addColorStop(1, "#020208");
        ctx.fillStyle = moonGrad;
        ctx.beginPath();
        ctx.arc(cx + 4, cy, R * 0.99, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }
      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  }

  // ========================================================================
  // 5. INTERACTIONS: LIVE COUNTDOWN, ORB STATES, 3D CARD TILT, REVEALS & MODAL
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
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
      revealEls.forEach((el) => revObs.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }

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

    // Interactive Argus-Style Pass Activation Orb (Ready -> Activating... -> Active)
    const orbBtn = document.getElementById("pass-orb-btn");
    const orbLabel = document.getElementById("orb-state-label");
    const statusText = document.getElementById("device-status-text");
    const locDot = document.getElementById("device-loc-dot");
    const hintText = document.getElementById("device-hint");

    if (orbBtn && orbLabel && statusText) {
      let state = "ready"; // ready | connecting | connected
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
            if (hintText) hintText.textContent = "9 Events • February 2027 (click to reset)";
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

    // Smooth 3D Mouse Tilt on Cards & Showcase Phone
    if (!prefersReducedMotion) {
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
    const navToggle = document.getElementById("nav-toggle");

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

  // Boot all 3D engines cleanly
  initHero3D();
  createDottedGlobe(document.getElementById("showcase-globe-canvas"), {
    count: 1400,
    dotSize: 1.15,
    speed: 0.34,
  });
  createDottedGlobe(document.getElementById("globe-canvas"), {
    count: 4800,
    dotSize: 1.32,
    speed: 0.22,
  });
  createDottedGlobe(document.getElementById("bottom-globe-canvas"), {
    count: 1300,
    dotSize: 1.1,
    speed: 0.28,
  });
  initCometPlanet();
  initEclipseOrb();
  initInteractions();
})();
