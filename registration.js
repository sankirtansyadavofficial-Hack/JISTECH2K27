/**
 * JIS TECH 2K27 — 3D WebGL Tech-Wrapped Soda Can Registration Engine
 * Choreographed after Tubik's Drinks scroll experience:
 *   1. Dual floating crossed 3D cans in Hero
 *   2. Sticky scroll-driven 3D can spin + horizontal kinetic type + figure-8 portal + rising event spotlight cards
 *   3. Four-can stepped 3D plinth pedestal showcase + interactive 4-category directory + 2K27 Pass modal
 * Architecture: 3 WebGL contexts max (with 2D fallback), IntersectionObserver culling, visibilitychange pause.
 */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // ========================================================================
  // 1. EXACT EVENT & COMPETITION DATA (FROM OLD REGISTRATION SCREENSHOTS)
  // ========================================================================
  const PROJECT_TRACKS = [
    { name: "Automation", desc: "Automation in Robotics and IOT Applications", icon: "cpu" },
    { name: "Engineering", desc: "Sustainable and Green Engineering", icon: "wave" },
    { name: "Healthcare", desc: "Advanced Healthcare Technology", icon: "med" },
    { name: "Smart Systems", desc: "AI Enabled Smart Systems", icon: "chip" },
    { name: "Management", desc: "Disaster Management", icon: "shield" },
    { name: "Tech - Era", desc: "Management in the Tech - Era", icon: "star" },
  ];

  const FLAGSHIP_EVENTS = [
    {
      id: "code-fluenza",
      title: "Code - Fluenza",
      badge: "Coding Arena",
      desc: "Algorithmic programming sprint testing logic, speed, and optimization.",
      fee: "Rs. 100/-",
      team: "1 Member",
      subTracks: ["Competitive Programming", "Solo Track"],
      icon: "cpu",
      accent: "#10B981",
      secondary: "#38BDF8",
      shortTag: "CODE\nFLUENZA",
    },
    {
      id: "b-plan",
      title: "B - Plan & Start-up Proposals",
      badge: "Venture Pitch",
      desc: "Pitch scalable startup blueprints, unit economics, and technical innovation.",
      fee: "Rs. 500/-",
      team: "Max 5 Members",
      subTracks: ["Pitch Deck", "Business Model"],
      icon: "star",
      accent: "#F59E0B",
      secondary: "#FDE047",
      shortTag: "B-PLAN\nSTARTUP",
    },
    {
      id: "robotics",
      title: "Robotics",
      badge: "Hardware Bot",
      desc: "Three signature robotics arenas built for endurance, terrain, and autonomous speed.",
      fee: "Rs. 500/-",
      team: "Max 5 Members",
      subTracks: ["Sand Rover", "Water Robot", "Line Follower"],
      icon: "bot",
      accent: "#3B82F6",
      secondary: "#F97316",
      shortTag: "ROBO\nARENA",
    },
    {
      id: "game-o-fun",
      title: "Game O' Fun",
      badge: "Esports Dual",
      desc: "Head-to-head mobile/console and tactical PC esports battles across two titles.",
      fee: "Rs. 100/- / Rs. 500/-",
      team: "1 (E-Football) • 5 (Valorant)",
      subTracks: ["E-Football (Rs.100/- • Max 1)", "Valorant (Rs.500/- • Max 5)"],
      icon: "pad",
      accent: "#F43F5E",
      secondary: "#FB7185",
      shortTag: "GAME\nO' FUN",
    },
    {
      id: "app-e-teaser",
      title: "App - E - Teaser",
      badge: "App Dev",
      desc: "Design and build functional software applications addressing real-world challenges.",
      fee: "Rs. 500/-",
      team: "Max 5 Members",
      subTracks: ["Mobile / Web Prototype", "UI/UX & Stack"],
      icon: "phone",
      accent: "#6366F1",
      secondary: "#38BDF8",
      shortTag: "APP - E\nTEASER",
    },
    {
      id: "dig-cad",
      title: "Dig - CAD",
      badge: "3D CAD Drafting",
      desc: "Precision mechanical drafting, CAD modeling, and structural assembly design.",
      fee: "Rs. 100/-",
      team: "1 Member",
      subTracks: ["2D / 3D CAD Drafting", "Solo Precision"],
      icon: "cube",
      accent: "#14B8A6",
      secondary: "#5EEAD4",
      shortTag: "DIG\nCAD 3D",
    },
    {
      id: "quiz",
      title: "Quiz",
      badge: "STEM Trivia",
      desc: "Science, Environment and Maths Quiz testing analytical reasoning and speed.",
      fee: "Rs. 200/-",
      team: "Max 2 Members",
      subTracks: ["Science", "Environment & Maths"],
      icon: "quiz",
      accent: "#D946EF",
      secondary: "#8B5CF6",
      shortTag: "STEM\nQUIZ",
    },
  ];

  const FORM_LINKS = {
    school: "https://docs.google.com/forms/d/e/1FAIpQLScjFTTc83zVJwSZjJHz9snpPhFp_BkO53a2QppBFa3PnoYeFA/viewform?usp=publish-editor",
    college: "https://docs.google.com/forms/d/1oupar4XIfruq6cKu1YA9h7ripY7F0yQ9QhBgpxy_l1g/edit",
    department: "https://docs.google.com/forms/d/e/1FAIpQLSfVIpkbnwa7Oj5uJYeIvbuROnIdGO2EcWaNM354aj3Dht_86A/viewform?usp=publish-editor",
    events: "https://docs.google.com/forms/d/1n3TOjLsoIueXBXdk0RLvd8cmbt6NrewS34tNYeR0gAg/edit",
  };

  // 10 Sequential Editions on the Scrolling 3D Soda Can Reel
  const EDITIONS = [
    {
      id: "school",
      tier: "school",
      num: "01 / 10",
      badge: "Competition Tier 01",
      title: "Inter School Competition",
      subtitle: "6 School-level innovation tracks uniting young builders across Automation, Green Engineering, Healthcare, Smart AI, Management & Tech-Era.",
      tracks: PROJECT_TRACKS.map((t) => ({ name: t.name, desc: t.desc })),
      fee: "School Tier",
      team: "6 Innovation Domains",
      status: "Registration is Live",
      accent: "#38BDF8",
      secondary: "#2C33FF",
      shortTag: "INTER\nSCHOOL",
      marquee: "INTER SCHOOL COMPETITION • AUTOMATION • ENGINEERING • HEALTHCARE • SMART SYSTEMS • MANAGEMENT • TECH - ERA",
    },
    {
      id: "college",
      tier: "college",
      num: "02 / 10",
      badge: "Competition Tier 02",
      title: "Inter College Competition",
      subtitle: "Cross-campus collegiate engineering challenge spanning all 6 deep-tech domains with prototype evaluation.",
      tracks: PROJECT_TRACKS.map((t) => ({ name: t.name, desc: t.desc })),
      fee: "Rs. 500/-",
      team: "Max 5 Members",
      status: "Registration is Live",
      accent: "#2C33FF",
      secondary: "#60A5FA",
      shortTag: "INTER\nCOLLEGE",
      marquee: "INTER COLLEGE COMPETITION • RS. 500/- • MAX 5 MEMBERS • AUTOMATION • ENGINEERING • SMART SYSTEMS",
    },
    {
      id: "department",
      tier: "department",
      num: "03 / 10",
      badge: "Competition Tier 03",
      title: "Inter Department Competition",
      subtitle: "Intra-campus department showdown at JIS College of Engineering showcasing domain engineering solutions.",
      tracks: PROJECT_TRACKS.map((t) => ({ name: t.name, desc: t.desc })),
      fee: "Rs. 500/-",
      team: "Max 5 Members",
      status: "Registration is Live",
      accent: "#8B5CF6",
      secondary: "#38BDF8",
      shortTag: "INTER\nDEPT",
      marquee: "INTER DEPARTMENT COMPETITION • JIS COLLEGE OF ENGINEERING • 6 TECH TRACKS • RS. 500/-",
    },
    ...FLAGSHIP_EVENTS.map((ev, i) => ({
      id: ev.id,
      tier: "events",
      num: `${String(i + 4).padStart(2, "0")} / 10`,
      badge: `Flagship Event ${String(i + 1).padStart(2, "0")} of 07`,
      title: ev.title,
      subtitle: ev.desc,
      tracks: ev.subTracks.map((s) => ({ name: s, desc: "Official 2K27 Arena Track" })),
      fee: ev.fee,
      team: ev.team,
      status: "Registration is Live",
      accent: ev.accent,
      secondary: ev.secondary,
      shortTag: ev.shortTag,
      marquee: `${ev.title.toUpperCase()} • ${ev.fee.toUpperCase()} • ${ev.team.toUpperCase()} • JIS TECH 2K27`,
    })),
  ];

  const TIER_SUMMARIES = {
    school: {
      title: "Inter School Competition",
      fee: "School Category",
      team: "6 Domain Tracks",
      items: PROJECT_TRACKS.map((t) => `${t.name} (${t.desc})`),
    },
    college: {
      title: "Inter College Competition",
      fee: "Entry Fee: Rs. 500/- per team",
      team: "Maximum Team Members: 5",
      items: PROJECT_TRACKS.map((t) => `${t.name} (${t.desc})`),
    },
    department: {
      title: "Inter Department Competition",
      fee: "Entry Fee: Rs. 500/- per team",
      team: "Maximum Team Members: 5",
      items: PROJECT_TRACKS.map((t) => `${t.name} (${t.desc})`),
    },
    events: {
      title: "7 Flagship Events",
      fee: "Rs. 100/- to Rs. 500/- depending on event",
      team: "1 to 5 Members depending on event",
      items: [
        "Code - Fluenza (Rs. 100/- • Max 1)",
        "B - Plan & Start-up Proposals (Rs. 500/- • Max 5)",
        "Robotics: Sand Rover, Water Robot, Line Follower (Rs. 500/- • Max 5)",
        "Game O' Fun: E-Football (Rs. 100/- • Max 1) & Valorant (Rs. 500/- • Max 5)",
        "App - E - Teaser (Rs. 500/- • Max 5)",
        "Dig - CAD (Rs. 100/- • Max 1)",
        "Quiz: Science, Environment & Maths (Rs. 200/- • Max 2)",
      ],
    },
  };

  function getSvgIcon(kind) {
    const icons = {
      cpu: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3m6-3v3M9 20v3m6-3v3M20 9h3m-3 5h3M1 9h3m-3 5h3"/></svg>',
      wave: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>',
      med: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 6v12M6 12h12"/><circle cx="12" cy="12" r="9"/></svg>',
      chip: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"/><circle cx="12" cy="12" r="3"/></svg>',
      shield: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
      star: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
      bot: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="8" width="18" height="12" rx="3"/><path d="M12 2v6M8 14h.01M16 14h.01M9 17h6"/></svg>',
      pad: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4M15.5 13h.01M18 11h.01"/></svg>',
      phone: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="6" y="2" width="12" height="20" rx="2.5"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>',
      cube: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
      quiz: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    };
    return icons[kind] || icons.chip;
  }

  // ========================================================================
  // 2. PROCEDURAL 1024x512 TECH-WRAPPED SODA CAN TEXTURES
  // ========================================================================
  function createCanTextureCanvas(edition) {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext("2d");

    // Deep cosmic navy metallic base across entire wrap
    const bg = ctx.createLinearGradient(0, 0, 1024, 512);
    bg.addColorStop(0, "#05071b");
    bg.addColorStop(0.25, "#0d1247");
    bg.addColorStop(0.5, "#070924");
    bg.addColorStop(0.75, "#101654");
    bg.addColorStop(1, "#05071b");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 512);

    // Subtle PCB Circuit & Tech Grid Lines across full 360-degree cylinder
    ctx.strokeStyle = edition.accent;
    ctx.globalAlpha = 0.24;
    ctx.lineWidth = 1.6;
    for (let x = 24; x < 1024; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 42);
      ctx.lineTo(x, 470);
      ctx.stroke();
    }
    for (let y = 56; y < 470; y += 52) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }

    // Circuit trace bus paths + glowing nodes
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 3;
    for (let i = 0; i < 10; i++) {
      const sx = 35 + i * 96;
      const sy = 90 + (i % 3) * 85;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 42, sy);
      ctx.lineTo(sx + 68, sy + (i % 2 ? 44 : -44));
      ctx.lineTo(sx + 108, sy + (i % 2 ? 44 : -44));
      ctx.stroke();

      ctx.fillStyle = i % 2 ? edition.secondary : "#ffffff";
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
      ctx.arc(sx + 108, sy + (i % 2 ? 44 : -44), 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Top & Bottom Neon Foil Collar Bands (Tubik-inspired graphic trim)
    ctx.fillStyle = edition.accent;
    ctx.fillRect(0, 0, 1024, 38);
    ctx.fillRect(0, 474, 1024, 38);

    ctx.fillStyle = "#040618";
    ctx.font = "700 17px Inter, sans-serif";
    ctx.textBaseline = "middle";
    for (let x = 18; x < 1024; x += 220) {
      ctx.fillText("JIS TECH 2K27 // EDITION", x, 19);
      ctx.fillText("JISCE • JIS GROUP • FEB 27", x, 493);
    }

    // Diagonal Graphic Wave Splashes on FRONT HALF (x: 0..512)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 38, 520, 436);
    ctx.clip();

    // Glowing radial orbital core behind hero typography
    const glow = ctx.createRadialGradient(256, 225, 20, 256, 225, 230);
    glow.addColorStop(0, edition.accent);
    glow.addColorStop(0.55, "rgba(44, 51, 255, 0.25)");
    glow.addColorStop(1, "rgba(5, 7, 27, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 38, 520, 436);

    // Bold geometric cyber rings + hexagonal wireframe on front wrap
    ctx.strokeStyle = edition.secondary;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(256, 210, 138, 0.2, Math.PI * 1.45);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(256, 210, 162, -0.5, Math.PI * 1.2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Bold Edition Seal pill on front top
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(146, 62, 220, 34, 17);
    ctx.fill();
    ctx.fillStyle = "#05071b";
    ctx.font = "700 16px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`EDITION ${edition.num.split(" / ")[0]} // 2K27`, 256, 79);

    // Large Front Tech Edition Title
    const lines = edition.shortTag.split("\n");
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = edition.accent;
    ctx.shadowBlur = 22;
    ctx.font = "700 62px Impact, Arial Black, sans-serif";
    lines.forEach((line, idx) => {
      ctx.fillText(line, 256, 195 + idx * 66);
    });
    ctx.shadowBlur = 0;

    // Lower Front Tech Spec Bar (matching bottom panel of Tubik cans!)
    ctx.fillStyle = "rgba(5, 7, 25, 0.85)";
    ctx.strokeStyle = edition.secondary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(42, 336, 428, 114, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = edition.secondary;
    ctx.font = "700 15px Inter, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("CATEGORY", 64, 366);
    ctx.fillText("ENTRY FEE", 222, 366);
    ctx.fillText("TEAM LIMIT", 358, 366);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 18px Inter, sans-serif";
    ctx.fillText(edition.tier.toUpperCase(), 64, 396);
    ctx.fillText(edition.fee.slice(0, 11), 222, 396);
    ctx.fillText(edition.team.slice(0, 11), 358, 396);

    ctx.fillStyle = "#9ca8e0";
    ctx.font = "600 13px Inter, sans-serif";
    ctx.fillText("TAP OR SCROLL FOR FULL TRACKS  >>>  JIS TECH 2K27", 64, 430);
    ctx.restore();

    // BACK HALF (x: 528..1012): TUBIK-STYLE TECH SPECS / NUTRITION PANEL
    ctx.save();
    ctx.fillStyle = "rgba(244, 247, 255, 0.96)";
    ctx.beginPath();
    ctx.roundRect(548, 62, 444, 388, 22);
    ctx.fill();

    // Header stripe inside white tech panel
    ctx.fillStyle = "#060928";
    ctx.font = "800 32px Impact, Arial Black, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("EVENT TECH SPECS", 574, 104);

    ctx.fillStyle = edition.accent;
    ctx.fillRect(574, 126, 392, 6);

    const rows = [
      ["EDITION", edition.title.slice(0, 24)],
      ["ENTRY FEE", edition.fee],
      ["MAX TEAM", edition.team],
      ["SCHEDULE", "FEBRUARY 2027"],
      ["VENUE", "JISCE, KALYANI"],
      ["STATUS", edition.status.toUpperCase()],
    ];

    rows.forEach(([label, val], idx) => {
      const y = 162 + idx * 40;
      ctx.fillStyle = "#525b88";
      ctx.font = "700 15px Inter, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(label, 574, y);

      ctx.fillStyle = "#060928";
      ctx.font = "700 17px Inter, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(val, 964, y);

      ctx.fillStyle = "rgba(6, 9, 40, 0.14)";
      ctx.fillRect(574, y + 15, 392, 1.5);
    });

    // Crisp Tech Barcode graphic at bottom of back specs panel
    ctx.fillStyle = "#060928";
    for (let bx = 574; bx < 780; bx += 7) {
      const bw = (bx * 13) % 5 === 0 ? 4 : 2;
      ctx.fillRect(bx, 394, bw, 36);
    }
    ctx.font = "700 14px Inter, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("JISTECH-2K27 // SCAN READY", 964, 415);
    ctx.restore();

    return c;
  }

  // Pre-build 10 crisp edition label canvases once
  const editionCanvases = EDITIONS.map((ed) => createCanTextureCanvas(ed));

  // ========================================================================
  // 3. REAL-TIME NATIVE WEBGL 3D SODA CAN + PLINTH MESH ENGINE
  // ========================================================================
  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1 / Math.tan(fovRad / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0,
    ]);
  }

  function mat4Model(tx, ty, tz, rx, ry, rz, sx, sy, sz) {
    const cx = Math.cos(rx), sxr = Math.sin(rx);
    const cy = Math.cos(ry), syr = Math.sin(ry);
    const cz = Math.cos(rz), szr = Math.sin(rz);

    // Rotation order: Z * X * Y
    const m00 = (cz * cy - szr * sxr * syr) * sx;
    const m01 = (-szr * cx) * sy;
    const m02 = (cz * syr + szr * sxr * cy) * sz;

    const m10 = (szr * cy + cz * sxr * syr) * sx;
    const m11 = (cz * cx) * sy;
    const m12 = (szr * syr - cz * sxr * cy) * sz;

    const m20 = (-cx * syr) * sx;
    const m21 = sxr * sy;
    const m22 = (cx * cy) * sz;

    return new Float32Array([
      m00, m10, m20, 0,
      m01, m11, m21, 0,
      m02, m12, m22, 0,
      tx, ty, tz, 1,
    ]);
  }

  const isSmallViewport = window.innerWidth <= 980;
  function buildLatheCanGeometry(radialSegs = isSmallViewport ? 44 : 68) {
    // Profile: [radius, y, partFlag] (partFlag: 1 = wrapped printed body, 0 = bare aluminum rim/lid/base)
    const profile = [
      [0.0, -1.08, 0],
      [0.4, -1.05, 0],
      [0.5, -1.14, 0],
      [0.56, -1.13, 0],
      [0.63, -0.98, 0],
      [0.63, -0.96, 1],
      [0.63, -0.6, 1],
      [0.63, -0.2, 1],
      [0.63, 0.2, 1],
      [0.63, 0.6, 1],
      [0.63, 0.87, 1],
      [0.63, 0.88, 0],
      [0.55, 1.02, 0],
      [0.51, 1.09, 0],
      [0.53, 1.13, 0],
      [0.49, 1.13, 0],
      [0.47, 1.06, 0],
      [0.0, 1.06, 0],
    ];

    const pos = [];
    const norm = [];
    const uv = [];
    const part = [];
    const idx = [];

    const ringNormals = profile.map((pt, i) => {
      const prev = profile[Math.max(0, i - 1)];
      const next = profile[Math.min(profile.length - 1, i + 1)];
      const dr = next[0] - prev[0];
      const dy = next[1] - prev[1];
      const len = Math.hypot(dy, dr) || 1;
      return { nr: dy / len, ny: -dr / len };
    });

    const yMinLabel = -0.96;
    const ySpanLabel = 0.87 - yMinLabel;

    for (let r = 0; r < profile.length; r++) {
      const [rad, y, pFlag] = profile[r];
      const { nr, ny } = ringNormals[r];
      const v = clamp((y - yMinLabel) / ySpanLabel, 0, 1);

      for (let s = 0; s <= radialSegs; s++) {
        const u = s / radialSegs;
        const theta = (u - 0.25) * Math.PI * 2;
        const st = Math.sin(theta);
        const ct = Math.cos(theta);

        pos.push(rad * st, y, rad * ct);
        const nx = nr * st;
        const nz = nr * ct;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        norm.push(nx / nLen, ny / nLen, nz / nLen);
        uv.push(u, v);
        part.push(pFlag);
      }
    }

    const rowStride = radialSegs + 1;
    for (let r = 0; r < profile.length - 1; r++) {
      for (let s = 0; s < radialSegs; s++) {
        const a = r * rowStride + s;
        const b = a + rowStride;
        // Counter-clockwise outward winding for cylinder & lid/base caps
        idx.push(a, a + 1, b);
        idx.push(a + 1, b + 1, b);
      }
    }

    // Add 3D aluminum pull-tab bar + opening ring on top lid (y = +1.075)
    const tabStart = pos.length / 3;
    const tw = 0.14, td = 0.26, th = 0.025, ty = 1.07;
    const corners = [
      [-tw, ty, -td], [tw, ty, -td], [tw, ty + th, -td], [-tw, ty + th, -td],
      [-tw, ty, td], [tw, ty, td], [tw, ty + th, td], [-tw, ty + th, td],
    ];
    corners.forEach(([x, y, z]) => {
      pos.push(x, y, z);
      norm.push(0, 1, 0);
      uv.push(0, 0);
      part.push(0);
    });
    const boxIdx = [
      0, 1, 2, 0, 2, 3,
      4, 6, 5, 4, 7, 6,
      3, 2, 6, 3, 6, 7,
      0, 4, 5, 0, 5, 1,
      1, 5, 6, 1, 6, 2,
      0, 3, 7, 0, 7, 4,
    ];
    boxIdx.forEach((v) => idx.push(tabStart + v));

    return {
      positions: new Float32Array(pos),
      normals: new Float32Array(norm),
      uvs: new Float32Array(uv),
      parts: new Float32Array(part),
      indices: new Uint16Array(idx),
    };
  }

  function buildPlinthGeometry(radialSegs = isSmallViewport ? 32 : 48) {
    const profile = [
      [0.0, -0.5, 0],
      [0.95, -0.5, 0],
      [0.95, 0.0, 0],
      [0.86, 0.06, 0],
      [0.0, 0.06, 0],
    ];
    const pos = [], norm = [], uv = [], part = [], idx = [];
    const rN = profile.map((_, i) => {
      const p = profile[Math.max(0, i - 1)];
      const n = profile[Math.min(profile.length - 1, i + 1)];
      const dr = n[0] - p[0], dy = n[1] - p[1];
      const len = Math.hypot(dy, dr) || 1;
      return { nr: dy / len, ny: -dr / len };
    });

    for (let r = 0; r < profile.length; r++) {
      const [rad, y] = profile[r];
      const { nr, ny } = rN[r];
      for (let s = 0; s <= radialSegs; s++) {
        const theta = (s / radialSegs) * Math.PI * 2;
        const st = Math.sin(theta), ct = Math.cos(theta);
        pos.push(rad * st, y, rad * ct);
        const nx = nr * st, nz = nr * ct;
        const l = Math.hypot(nx, ny, nz) || 1;
        norm.push(nx / l, ny / l, nz / l);
        uv.push(s / radialSegs, 0.5);
        part.push(2.0); // Plinth material flag
      }
    }

    const row = radialSegs + 1;
    for (let r = 0; r < profile.length - 1; r++) {
      for (let s = 0; s < radialSegs; s++) {
        const a = r * row + s;
        const b = a + row;
        idx.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
    return {
      positions: new Float32Array(pos),
      normals: new Float32Array(norm),
      uvs: new Float32Array(uv),
      parts: new Float32Array(part),
      indices: new Uint16Array(idx),
    };
  }

  function createWebGLCanContext(canvas) {
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true, powerPreference: "high-performance" });
    if (!gl) return null;

    const vsSrc = `
      attribute vec3 aPos;
      attribute vec3 aNorm;
      attribute vec2 aUv;
      attribute float aPart;
      uniform mat4 uProj;
      uniform mat4 uModel;
      varying vec3 vNorm;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying float vPart;
      void main() {
        vec4 wp = uModel * vec4(aPos, 1.0);
        vWorldPos = wp.xyz;
        vNorm = normalize(mat3(uModel[0].xyz, uModel[1].xyz, uModel[2].xyz) * aNorm);
        vUv = aUv;
        vPart = aPart;
        gl_Position = uProj * wp;
      }
    `;

    const fsSrc = `
      precision mediump float;
      uniform sampler2D uTexA;
      uniform sampler2D uTexB;
      uniform float uMix;
      uniform vec3 uRimColor;
      uniform float uGlowBoost;
      varying vec3 vNorm;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      varying float vPart;

      void main() {
        vec3 N = normalize(vNorm);
        vec3 V = normalize(-vWorldPos);
        vec3 L1 = normalize(vec3(-0.65, 0.72, 0.95));
        vec3 L2 = normalize(vec3(0.85, 0.25, -0.45));

        vec3 baseColor;
        if (vPart > 1.5) {
          // Stepped matte indigo-metallic plinth pedestal
          float topRim = smoothstep(0.55, 0.95, N.y);
          baseColor = mix(vec3(0.05, 0.07, 0.18), vec3(0.11, 0.15, 0.42), topRim);
        } else if (vPart > 0.5) {
          vec4 cA = texture2D(uTexA, vUv);
          vec4 cB = texture2D(uTexB, vUv);
          baseColor = mix(cA.rgb, cB.rgb, uMix);
        } else {
          // Brushed metallic aluminum neck, lip rim, and base
          float band = sin(vWorldPos.y * 90.0) * 0.025;
          baseColor = vec3(0.76 + band, 0.80 + band, 0.89 + band);
        }

        float diff1 = max(dot(N, L1), 0.0);
        float diff2 = max(dot(N, L2), 0.0);

        // Anisotropic / Clearcoat specular band vertically stretched on soda can cylinder
        vec3 H1 = normalize(L1 + V);
        vec3 anisoN = normalize(vec3(N.x, N.y * 0.25, N.z));
        float specBand = pow(max(dot(anisoN, H1), 0.0), vPart > 0.5 ? 26.0 : 52.0);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

        vec3 ambient = baseColor * 0.40;
        vec3 lit = baseColor * (diff1 * 0.78 + diff2 * 0.24);
        vec3 specular = vec3(0.95, 0.97, 1.0) * specBand * (vPart > 0.5 ? 0.42 : 0.78);
        vec3 rim = uRimColor * fresnel * (0.42 + uGlowBoost * 0.30);

        vec3 finalRgb = ambient + lit + specular + rim;
        gl_FragColor = vec4(finalRgb, 1.0);
      }
    `;

    function compile(type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    }

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    function createMeshBuffers(geo) {
      const bPos = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, bPos);
      gl.bufferData(gl.ARRAY_BUFFER, geo.positions, gl.STATIC_DRAW);

      const bNorm = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, bNorm);
      gl.bufferData(gl.ARRAY_BUFFER, geo.normals, gl.STATIC_DRAW);

      const bUv = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, bUv);
      gl.bufferData(gl.ARRAY_BUFFER, geo.uvs, gl.STATIC_DRAW);

      const bPart = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, bPart);
      gl.bufferData(gl.ARRAY_BUFFER, geo.parts, gl.STATIC_DRAW);

      const bIdx = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIdx);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.indices, gl.STATIC_DRAW);

      return { bPos, bNorm, bUv, bPart, bIdx, count: geo.indices.length };
    }

    const canMesh = createMeshBuffers(buildLatheCanGeometry());
    const plinthMesh = createMeshBuffers(buildPlinthGeometry());

    const loc = {
      aPos: gl.getAttribLocation(prog, "aPos"),
      aNorm: gl.getAttribLocation(prog, "aNorm"),
      aUv: gl.getAttribLocation(prog, "aUv"),
      aPart: gl.getAttribLocation(prog, "aPart"),
      uProj: gl.getUniformLocation(prog, "uProj"),
      uModel: gl.getUniformLocation(prog, "uModel"),
      uTexA: gl.getUniformLocation(prog, "uTexA"),
      uTexB: gl.getUniformLocation(prog, "uTexB"),
      uMix: gl.getUniformLocation(prog, "uMix"),
      uRimColor: gl.getUniformLocation(prog, "uRimColor"),
      uGlowBoost: gl.getUniformLocation(prog, "uGlowBoost"),
    };

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    const anisoExt = gl.getExtension("EXT_texture_filter_anisotropic");
    const maxAniso = anisoExt ? Math.min(4, gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1) : 1;
    const textures = editionCanvases.map((srcCanvas) => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);
      gl.generateMipmap(gl.TEXTURE_2D);
      if (anisoExt && maxAniso > 1) {
        gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
      }
      return tex;
    });

    function bindMesh(m) {
      gl.bindBuffer(gl.ARRAY_BUFFER, m.bPos);
      gl.enableVertexAttribArray(loc.aPos);
      gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, m.bNorm);
      gl.enableVertexAttribArray(loc.aNorm);
      gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, m.bUv);
      gl.enableVertexAttribArray(loc.aUv);
      gl.vertexAttribPointer(loc.aUv, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, m.bPart);
      gl.enableVertexAttribArray(loc.aPart);
      gl.vertexAttribPointer(loc.aPart, 1, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.bIdx);
    }

    function hexToVec3(hex) {
      const h = hex.replace("#", "");
      return [
        parseInt(h.slice(0, 2), 16) / 255,
        parseInt(h.slice(2, 4), 16) / 255,
        parseInt(h.slice(4, 6), 16) / 255,
      ];
    }

    function drawObject(mesh, proj, model, texIdxA, texIdxB, mixVal, rimHex, glowBoost = 0) {
      gl.useProgram(prog);
      bindMesh(mesh);
      gl.uniformMatrix4fv(loc.uProj, false, proj);
      gl.uniformMatrix4fv(loc.uModel, false, model);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textures[texIdxA]);
      gl.uniform1i(loc.uTexA, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, textures[texIdxB]);
      gl.uniform1i(loc.uTexB, 1);

      gl.uniform1f(loc.uMix, mixVal);
      const rc = hexToVec3(rimHex);
      gl.uniform3f(loc.uRimColor, rc[0], rc[1], rc[2]);
      gl.uniform1f(loc.uGlowBoost, glowBoost);

      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);

    return { gl, canMesh, plinthMesh, drawObject };
  }

  // ResizeObserver canvas helper (capped DPR for mobile performance)
  function createCanvasSizer(canvas) {
    const state = { w: 300, h: 300, dpr: 1 };
    const update = () => {
      const maxDpr = window.innerWidth <= 980 || !finePointer ? 1.5 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width || 300));
      const h = Math.max(1, Math.round(rect.height || 300));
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

  // ========================================================================
  // 4. POINTER PARALLAX + UNIFIED ANIMATION SCHEDULER
  // ========================================================================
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

  const tasks = [];
  let rafId = 0;

  function addSceneTask(el, fn) {
    const t = { visible: true, fn };
    if ("IntersectionObserver" in window && el) {
      new IntersectionObserver(
        ([entry]) => {
          t.visible = entry.isIntersecting;
        },
        { threshold: 0.01, rootMargin: "150px 0px" }
      ).observe(el);
    }
    tasks.push(t);
  }

  const t0 = performance.now();
  function masterTick(now) {
    if (document.visibilityState === "hidden") {
      rafId = 0;
      return;
    }
    if (finePointer) {
      pointer.x += (pointer.tx - pointer.x) * 0.07;
      pointer.y += (pointer.ty - pointer.y) * 0.07;
    }
    const elapsed = (now - t0) / 1000;
    for (let i = 0; i < tasks.length; i++) {
      if (tasks[i].visible) tasks[i].fn(elapsed);
    }
    rafId = requestAnimationFrame(masterTick);
  }

  function startLoop() {
    if (!rafId && document.visibilityState !== "hidden") {
      rafId = requestAnimationFrame(masterTick);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else {
      startLoop();
    }
  });

  // ========================================================================
  // 5. HERO STAGE: DUAL CROSSED 3D TECH CANS (TUBIK 00:00 & 00:06)
  // ========================================================================
  function initHeroCans() {
    const canvas = document.getElementById("hero-cans-canvas");
    const headline = document.getElementById("hero-headline");
    if (!canvas) return;
    const wgl = createWebGLCanContext(canvas);
    if (!wgl) return;
    const size = createCanvasSizer(canvas);

    addSceneTask(canvas, (t) => {
      const { gl, canMesh, drawObject } = wgl;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const aspect = size.w / size.h;
      const proj = mat4Perspective(0.62, aspect, 0.1, 30);
      const compact = size.w < 640 || size.h < 300;
      const sepX = compact ? 0.50 : 0.72;
      const scaleCan = compact ? 0.72 : (size.h < 420 || size.w < 1100 ? 0.80 : 0.90);
      const bob1 = prefersReducedMotion ? 0 : Math.sin(t * 1.35) * 0.06;
      const bob2 = prefersReducedMotion ? 0 : Math.cos(t * 1.25) * 0.06;

      // Front diagonal can: Inter College Edition (#2)
      const m1 = mat4Model(
        -sepX * 0.62 + pointer.x * 0.14,
        0.08 + bob1 - pointer.y * 0.08,
        -4.15,
        0.22 + pointer.y * 0.14,
        -0.36 + (prefersReducedMotion ? 0 : Math.sin(t * 0.7) * 0.42) + pointer.x * 0.28,
        -0.24,
        scaleCan,
        scaleCan,
        scaleCan
      );
      drawObject(canMesh, proj, m1, 1, 1, 0, "#38BDF8", 0.35);

      // Rear opposing tilted can: Robotics Edition (#6)
      const m2 = mat4Model(
        sepX * 0.72 + pointer.x * 0.1,
        -0.14 + bob2 + pointer.y * 0.06,
        -4.55,
        0.18 - pointer.y * 0.1,
        0.42 + (prefersReducedMotion ? 0 : Math.cos(t * 0.65) * 0.45) - pointer.x * 0.22,
        0.28,
        scaleCan * 0.94,
        scaleCan * 0.94,
        scaleCan * 0.94
      );
      drawObject(canMesh, proj, m2, 5, 5, 0, "#F97316", 0.25);

      if (headline && !prefersReducedMotion) {
        headline.style.transform = `translate3d(${(pointer.x * -14).toFixed(1)}px, ${(pointer.y * -8).toFixed(1)}px, 0)`;
      }
    });
  }

  // ========================================================================
  // 6. STICKY SCROLL 3D SODA CAN REEL + RISING EVENT SPOTLIGHT CARDS
  // ========================================================================
  function initStickyScrollReel(onOpenModal) {
    const section = document.getElementById("can-reel");
    const canCanvas = document.getElementById("scroll-can-canvas");
    const portalCanvas = document.getElementById("portal-canvas");
    const marqueeTrack = document.getElementById("scroll-marquee-track");
    const marqueeText = document.getElementById("scroll-marquee-text");
    const spotlightCard = document.getElementById("event-spotlight-card");
    const angleChip = document.getElementById("can-angle-chip");
    const rail = document.getElementById("edition-step-rail");

    if (!section || !canCanvas) return;

    const spBadge = document.getElementById("sp-badge");
    const spIndex = document.getElementById("sp-index");
    const spTitle = document.getElementById("sp-title");
    const spSubtitle = document.getElementById("sp-subtitle");
    const spTracks = document.getElementById("sp-tracks");
    const spSpecs = document.getElementById("sp-specs");
    const spRegBtn = document.getElementById("sp-reg-btn");

    // Populate Step Rail (01..10)
    const railButtons = EDITIONS.map((ed, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `edition-step-btn${idx === 0 ? " is-active" : ""}`;
      btn.innerHTML = `<span class="step-num">${String(idx + 1).padStart(2, "0")}</span><span>${ed.title.replace(" Competition", "")}</span>`;
      btn.addEventListener("click", () => scrollToEdition(idx));
      rail.appendChild(btn);
      return btn;
    });

    function scrollToEdition(idx) {
      const maxScroll = Math.max(1, section.offsetHeight - window.innerHeight);
      const frac = EDITIONS.length > 1 ? idx / (EDITIONS.length - 1) : 0;
      const top = section.getBoundingClientRect().top + window.scrollY + maxScroll * frac + 2;
      window.scrollTo({ top, behavior: prefersReducedMotion ? "auto" : "smooth" });
    }

    let activeIdx = -1;
    function renderEditionCard(idx) {
      if (idx === activeIdx) return;
      activeIdx = idx;
      const ed = EDITIONS[idx];

      spBadge.textContent = ed.badge;
      spBadge.style.borderColor = ed.accent;
      spIndex.textContent = ed.num;
      spTitle.textContent = ed.title;
      spSubtitle.textContent = ed.subtitle;
      if (marqueeText) marqueeText.textContent = ed.marquee;

      spTracks.innerHTML = ed.tracks
        .map(
          (tr) => `
          <div class="spotlight-track-chip">
            <strong>${tr.name}</strong>
            <span>${tr.desc}</span>
          </div>`
        )
        .join("");

      spSpecs.innerHTML = `
        <div class="spec-pill"><small>Entry Fee</small><strong>${ed.fee}</strong></div>
        <div class="spec-pill"><small>Max Team</small><strong>${ed.team}</strong></div>
        <div class="spec-pill"><small>Status</small><strong>${ed.status}</strong></div>
      `;

      spRegBtn.href = FORM_LINKS[ed.tier] || FORM_LINKS.events;
      spRegBtn.textContent = `Register Now — ${ed.title.replace(" Competition", "")}`;

      railButtons.forEach((b, i) => {
        b.classList.toggle("is-active", i === idx);
      });
      if (rail && railButtons[idx] && idx > 0) {
        const btn = railButtons[idx];
        const targetLeft = btn.offsetLeft - rail.clientWidth * 0.5 + btn.offsetWidth * 0.5;
        rail.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
      }
    }

    renderEditionCard(0);

    const wgl = createWebGLCanContext(canCanvas);
    const size = createCanvasSizer(canCanvas);

    // Subtle procedural figure-8 radar graphic on #portal-canvas
    let pCtx = portalCanvas ? portalCanvas.getContext("2d") : null;
    const pSize = portalCanvas ? createCanvasSizer(portalCanvas) : null;

    let smoothProgress = 0;
    let manualSpin = 0;
    let dragging = false;
    let dragStartX = 0;
    let dragBaseSpin = 0;

    canCanvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      dragStartX = e.clientX;
      dragBaseSpin = manualSpin;
      if (canCanvas.setPointerCapture) {
        try { canCanvas.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });
    canCanvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      manualSpin = dragBaseSpin + (e.clientX - dragStartX) * 0.014;
    });
    const endDrag = () => { dragging = false; };
    canCanvas.addEventListener("pointerup", endDrag);
    canCanvas.addEventListener("pointercancel", endDrag);

    addSceneTask(section, (t) => {
      if (!dragging && Math.abs(manualSpin) > 0.001) {
        manualSpin *= 0.94;
      }
      const rect = section.getBoundingClientRect();
      const scrollSpan = Math.max(1, section.offsetHeight - window.innerHeight);
      const rawProgress = clamp(-rect.top / scrollSpan, 0, 1);
      smoothProgress += (rawProgress - smoothProgress) * (prefersReducedMotion ? 1 : 0.16);

      const continuousPos = smoothProgress * (EDITIONS.length - 1);
      const idxA = clamp(Math.floor(continuousPos), 0, EDITIONS.length - 1);
      const idxB = clamp(idxA + 1, 0, EDITIONS.length - 1);
      const rawFrac = continuousPos - idxA;
      const mixVal = clamp((rawFrac - 0.28) / 0.44, 0, 1);
      const focusedIdx = clamp(Math.round(continuousPos), 0, EDITIONS.length - 1);

      renderEditionCard(focusedIdx);

      // Update sliding Tubik giant background marquee
      if (marqueeTrack) {
        const shiftPx = -smoothProgress * (size.w < 640 ? 480 : 920);
        marqueeTrack.style.transform = `translate3d(${shiftPx.toFixed(1)}px, -54%, 0)`;
      }

      // 3D "Come Forward" depth pulse on the spotlight card as each event lands
      if (spotlightCard && !prefersReducedMotion) {
        const localFrac = continuousPos - focusedIdx; // -0.5 .. +0.5 inside slot
        const comeForward = 1 - clamp(Math.abs(localFrac) * 2.1, 0, 1);
        const cardScale = 0.94 + comeForward * 0.06;
        const cardZ = (comeForward - 0.5) * 44;
        const cardY = localFrac * -22;
        const cardOpacity = 0.62 + comeForward * 0.38;
        spotlightCard.style.opacity = cardOpacity.toFixed(3);
        spotlightCard.style.transform = `translate3d(0, ${cardY.toFixed(1)}px, ${cardZ.toFixed(1)}px) scale(${cardScale.toFixed(3)})`;
      }

      // Continuous cylindrical 360+ degree spin + touch drag offset
      const rotY = smoothProgress * Math.PI * 2 * 3.5 + pointer.x * 0.35 + manualSpin;
      const degNormalized = Math.round(((rotY * 180) / Math.PI) % 360);
      const positiveDeg = (degNormalized + 360) % 360;
      if (angleChip) {
        const showingSpecs = positiveDeg > 110 && positiveDeg < 250;
        angleChip.textContent = showingSpecs
          ? `${EDITIONS[focusedIdx].title} • Tech Specs Face`
          : `${EDITIONS[focusedIdx].title} • Front Graphic`;
      }

      if (wgl) {
        const { gl, canMesh, drawObject } = wgl;
        gl.viewport(0, 0, canCanvas.width, canCanvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        const aspect = size.w / size.h;
        const proj = mat4Perspective(0.58, aspect, 0.1, 30);
        const compact = size.w < 640 || size.h < 300;
        const mobileScale = size.h < 280 ? 0.92 : compact ? 0.86 : 0.98;
        const zDepth = compact ? -4.35 : -4.2;
        const swayZ = Math.sin(continuousPos * Math.PI) * 0.22;
        const hoverX = Math.sin(t * 1.1) * 0.03;
        const hoverY = Math.cos(t * 1.5) * 0.04;

        const m = mat4Model(
          hoverX + pointer.x * 0.08,
          hoverY - pointer.y * 0.06,
          zDepth,
          0.18 + Math.sin(continuousPos * Math.PI * 2) * 0.12 + pointer.y * 0.15,
          rotY,
          -0.14 + swayZ,
          mobileScale,
          mobileScale,
          mobileScale
        );
        drawObject(canMesh, proj, m, idxA, idxB, mixVal, EDITIONS[focusedIdx].accent, 0.45);
      }

      if (pCtx && pSize) {
        const pw = pSize.w, ph = pSize.h, pdpr = pSize.dpr;
        pCtx.save();
        pCtx.scale(pdpr, pdpr);
        pCtx.clearRect(0, 0, pw, ph);
        pCtx.strokeStyle = EDITIONS[focusedIdx].secondary;
        pCtx.globalAlpha = 0.55;
        pCtx.lineWidth = 1.6;
        pCtx.beginPath();
        pCtx.arc(pw * 0.5, ph * 0.54, Math.min(pw, ph) * 0.34, t * 0.6, t * 0.6 + Math.PI * 1.25);
        pCtx.stroke();
        pCtx.restore();
      }
    });
  }

  // ========================================================================
  // 7. FOUR STEPPED 3D PLINTH CANS (EXACT 00:04 TUBIK FINALE)
  // ========================================================================
  function initPedestalShowcase(onSelectTier) {
    const canvas = document.getElementById("pedestal-cans-canvas");
    const tierBtns = Array.from(document.querySelectorAll(".pedestal-tier-btn"));
    if (!canvas) return;
    const wgl = createWebGLCanContext(canvas);
    const size = createCanvasSizer(canvas);

    let activePedestal = 0;
    const canEditionIndices = [0, 1, 2, 5]; // School, College, Department, Flagship Events (Robotics visual)

    function selectPedestal(idx, triggerTab) {
      activePedestal = idx;
      tierBtns.forEach((b, i) => b.classList.toggle("is-active", i === idx));
      if (triggerTab && onSelectTier) {
        onSelectTier(tierBtns[idx].dataset.pedestalTab);
      }
    }

    tierBtns.forEach((btn, i) => {
      btn.addEventListener("click", () => selectPedestal(i, true));
    });

    canvas.addEventListener("click", (e) => {
      const rect = canvas.getBoundingClientRect();
      const relX = clamp((e.clientX - rect.left) / rect.width, 0, 0.999);
      const clickedIdx = Math.floor(relX * 4);
      selectPedestal(clickedIdx, true);
    });

    addSceneTask(canvas, (t) => {
      if (!wgl) return;
      const { gl, canMesh, plinthMesh, drawObject } = wgl;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const aspect = size.w / size.h;
      const proj = mat4Perspective(0.55, aspect, 0.1, 40);
      const compact = size.w < 640;

      // Exact Tubik staggered pedestal heights across 4 editions
      const xPositions = compact ? [-1.42, -0.47, 0.47, 1.42] : [-2.35, -0.78, 0.78, 2.35];
      const ySteps = [-0.36, -0.04, -0.22, 0.08];
      const baseScale = compact ? 0.5 : 0.7;
      const zDist = compact ? -6.9 : -5.65;

      for (let i = 0; i < 4; i++) {
        const isSel = i === activePedestal;
        const bob = isSel && !prefersReducedMotion ? Math.sin(t * 2.2) * 0.035 : 0;
        const edIdx = canEditionIndices[i];
        const ed = EDITIONS[edIdx];

        const plinthY = -0.82 + ySteps[i];
        const pScaleX = baseScale * 0.9;
        const pScaleY = baseScale * 0.92;
        const plinthTopY = plinthY + 0.06 * pScaleY;

        // Stepped 3D Plinth Base
        const pModel = mat4Model(
          xPositions[i],
          plinthY,
          zDist,
          0.16,
          0,
          0,
          pScaleX,
          pScaleY,
          pScaleX
        );
        drawObject(plinthMesh, proj, pModel, edIdx, edIdx, 0, ed.accent, isSel ? 0.9 : 0.2);

        // Mounted 3D Tech Can seated flush onto the top of each Plinth
        const spin = prefersReducedMotion ? 0 : (isSel ? Math.sin(t * 1.1) * 0.65 : Math.sin(t * 0.6 + i) * 0.28);
        const cScale = baseScale * (isSel ? 1.04 : 0.95);
        const canCenterY = plinthTopY + 1.14 * cScale - 0.02 + (isSel ? 0.06 : 0) + bob;
        const cModel = mat4Model(
          xPositions[i],
          canCenterY,
          zDist + (isSel ? 0.2 : 0),
          0.14 + pointer.y * 0.08,
          spin + pointer.x * 0.18,
          0,
          cScale,
          cScale,
          cScale
        );
        drawObject(canMesh, proj, cModel, edIdx, edIdx, 0, ed.secondary, isSel ? 0.8 : 0.15);
      }
    });
  }

  // ========================================================================
  // 8. DIRECTORY POPULATION + TABS + INTERACTIVE 2K27 REGISTRATION MODAL
  // ========================================================================
  function populateDirectoryAndControls() {
    const projectPanelIds = [
      { id: "grid-school", tag: "School Track", fee: null, team: null },
      { id: "grid-college", tag: "College Track", fee: "Entry Fee: Rs. 500/-", team: "Max Team: 5" },
      { id: "grid-department", tag: "Dept Track", fee: "Entry Fee: Rs. 500/-", team: "Max Team: 5" },
    ];

    projectPanelIds.forEach(({ id, tag, fee, team }) => {
      const container = document.getElementById(id);
      if (!container) return;
      container.innerHTML = PROJECT_TRACKS.map(
        (tr) => `
        <article class="dir-event-card">
          <div>
            <div class="dir-card-top">
              <span class="dir-icon-box" aria-hidden="true">${getSvgIcon(tr.icon)}</span>
              <span class="dir-tag">${tag}</span>
            </div>
            <h4>${tr.name}</h4>
            <p>${tr.desc}</p>
          </div>
          ${
            fee
              ? `<div class="dir-meta-footer">
                  <span class="dir-meta-pill">${fee}</span>
                  <span class="dir-meta-pill">${team}</span>
                </div>`
              : `<div class="dir-meta-footer"><span class="dir-meta-pill">School Competition Track</span></div>`
          }
        </article>`
      ).join("");
    });

    const evGrid = document.getElementById("grid-events");
    if (evGrid) {
      evGrid.innerHTML = FLAGSHIP_EVENTS.map(
        (ev, idx) => `
        <article class="dir-event-card">
          <div>
            <div class="dir-card-top">
              <span class="dir-icon-box" aria-hidden="true">${getSvgIcon(ev.icon)}</span>
              <span class="dir-tag">Event ${String(idx + 1).padStart(2, "0")}</span>
            </div>
            <h4>${ev.title}</h4>
            <p>${ev.desc}</p>
            <ul class="dir-sublist">
              ${ev.subTracks.map((s) => `<li>${s}</li>`).join("")}
            </ul>
          </div>
          <div class="dir-meta-footer">
            <span class="dir-meta-pill">Fee: ${ev.fee}</span>
            <span class="dir-meta-pill">${ev.team}</span>
          </div>
        </article>`
      ).join("");
    }

    // Tab switching
    const tabBtns = Array.from(document.querySelectorAll(".dir-tab-btn"));
    const panels = Array.from(document.querySelectorAll(".directory-panel"));

    function switchTab(tabKey, scrollIntoView = false) {
      tabBtns.forEach((b) => {
        const active = b.dataset.tab === tabKey;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      panels.forEach((p) => {
        p.classList.toggle("is-active", p.id === `panel-${tabKey}`);
      });
      if (scrollIntoView) {
        const dirEl = document.getElementById("directory");
        if (dirEl) dirEl.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      }
    }

    tabBtns.forEach((b) => {
      b.addEventListener("click", () => switchTab(b.dataset.tab, false));
    });

    // Mobile Drawer & Modal state
    const navToggle = document.getElementById("nav-toggle");
    const navbarWrap = document.querySelector(".navbar-wrap");
    const modal = document.getElementById("register-modal");
    const modalSummaryBox = document.getElementById("modal-summary-box");
    const tierChips = Array.from(document.querySelectorAll(".modal-tier-chip"));

    document.querySelectorAll(".mobile-drawer a").forEach((a) => {
      a.addEventListener("click", () => {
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

    const modalDoneBtn = document.getElementById("modal-done-btn");

    function selectModalTier(tierKey) {
      const info = TIER_SUMMARIES[tierKey] || TIER_SUMMARIES.events;
      const formUrl = FORM_LINKS[tierKey] || FORM_LINKS.events;
      tierChips.forEach((c) => c.classList.toggle("is-selected", c.dataset.modalTier === tierKey));
      if (modalSummaryBox) {
        modalSummaryBox.innerHTML = `
          <strong>${info.title} &mdash; Registration is Live (Feb 2027)</strong>
          <div>${info.fee} &bull; ${info.team}</div>
          <ul class="dir-sublist" style="margin-top: 8px;">
            ${info.items.map((item) => `<li>${item}</li>`).join("")}
          </ul>
        `;
      }
      if (modalDoneBtn) {
        modalDoneBtn.href = formUrl;
        modalDoneBtn.textContent = `Open Form — ${info.title}`;
      }
    }

    function openModal(tierKey = "events") {
      if (navToggle) navToggle.checked = false;
      selectModalTier(tierKey);
      if (modal) modal.classList.add("is-open");
    }

    function closeModal() {
      if (modal) modal.classList.remove("is-open");
    }

    document.querySelectorAll(".open-reg-modal").forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn.dataset.tier || "events"));
    });

    tierChips.forEach((chip) => {
      chip.addEventListener("click", () => selectModalTier(chip.dataset.modalTier));
    });

    ["modal-backdrop-close", "modal-btn-close"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal && modal.classList.contains("is-open")) closeModal();
    });

    return { switchTab, openModal };
  }

  // Boot Registration Page Engine
  const { switchTab, openModal } = populateDirectoryAndControls();
  initHeroCans();
  initStickyScrollReel(openModal);
  initPedestalShowcase((tierKey) => switchTab(tierKey, false));
  startLoop();
})();
