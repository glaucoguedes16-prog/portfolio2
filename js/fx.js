/* =========================================================
   GLAUCO GUEDES — Visual Effects Engine
   Particles Canvas, Tech Cursor, Ripples, 3D Tilt & Three.js Core
   ========================================================= */

window.GGFX = (() => {
  let particlesEnabled = true;
  let cursorEnabled = true;
  let particlesAnimId = null;
  let hero3dAnimId = null;

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try {
        window.lucide.createIcons();
      } catch (_) {}
    }
  }

  /* 1. Interactive Connected Particles */
  function initParticles() {
    const canvas = document.getElementById('particlesCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      canvas.classList.add('disabled');
      return;
    }

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const mouse = { x: -9999, y: -9999, radius: 130 };

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }, { passive: true });

    window.addEventListener('mouseleave', () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    const count = Math.min(62, Math.max(24, Math.floor((width * height) / 24000)));
    const nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.55,
      vy: (Math.random() - 0.5) * 0.55,
      r: Math.random() * 1.8 + 1
    }));

    function getAccentRgb() {
      const val = getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb').trim();
      return val || '0, 229, 255';
    }

    function loop() {
      particlesAnimId = requestAnimationFrame(loop);
      if (!particlesEnabled || document.hidden || window.GG_GAME_ACTIVE) return;

      ctx.clearRect(0, 0, width, height);
      const rgb = getAccentRgb();

      for (let i = 0; i < nodes.length; i++) {
        const p = nodes[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        const dxm = p.x - mouse.x;
        const dym = p.y - mouse.y;
        const distM = Math.hypot(dxm, dym);
        if (distM < mouse.radius && distM > 0) {
          const force = (mouse.radius - distM) / mouse.radius;
          p.x += (dxm / distM) * force * 1.6;
          p.y += (dym / distM) * force * 1.6;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, 0.65)`;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const q = nodes[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 125) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${rgb}, ${(1 - dist / 125) * 0.22})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
    }

    if (!particlesAnimId) loop();
  }

  function setParticlesEnabled(flag) {
    particlesEnabled = Boolean(flag);
    const canvas = document.getElementById('particlesCanvas');
    if (canvas) {
      canvas.classList.toggle('disabled', !particlesEnabled);
    }
  }

  /* 2. Custom Desktop Tech Cursor */
  function initTechCursor() {
    const dot = document.getElementById('techCursor');
    const ring = document.getElementById('techCursorRing');
    if (!dot || !ring) return;

    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFinePointer || prefersReduced) {
      document.body.classList.remove('custom-cursor-active');
      return;
    }

    let rx = -100, ry = -100, tx = -100, ty = -100;

    window.addEventListener('mousemove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      dot.style.left = tx + 'px';
      dot.style.top = ty + 'px';
      if (cursorEnabled && !window.GG_GAME_ACTIVE) {
        document.body.classList.add('custom-cursor-active');
      } else {
        document.body.classList.remove('custom-cursor-active');
      }
    }, { passive: true });

    document.addEventListener('mouseover', (e) => {
      const interactive = e.target.closest('a, button, input, select, textarea, .cmd-item, .shortcut-tile');
      ring.classList.toggle('hovering', Boolean(interactive));
    });

    function follow() {
      rx += (tx - rx) * 0.22;
      ry += (ty - ry) * 0.22;
      ring.style.left = rx + 'px';
      ring.style.top = ry + 'px';
      requestAnimationFrame(follow);
    }
    follow();
  }

  function setCursorEnabled(flag) {
    cursorEnabled = Boolean(flag);
    if (!cursorEnabled) {
      document.body.classList.remove('custom-cursor-active');
    }
  }

  /* 3. Click Ripple Wave */
  function initRipples() {
    document.addEventListener('click', (e) => {
      const target = e.target.closest('.btn, .icon-btn, .tab-btn, .shortcut-tile');
      if (!target) return;
      if (window.GGAudio) window.GGAudio.uiClick();

      const rect = target.getBoundingClientRect();
      const wave = document.createElement('span');
      wave.className = 'ripple-wave';
      const size = Math.max(rect.width, rect.height);
      wave.style.width = wave.style.height = size + 'px';
      wave.style.left = (e.clientX - rect.left - size / 2) + 'px';
      wave.style.top = (e.clientY - rect.top - size / 2) + 'px';
      target.appendChild(wave);
      setTimeout(() => wave.remove(), 600);
    });
  }

  /* 4. 3D Card Tilt Effect */
  function initCardTilt() {
    const isFine = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isFine || reduced) return;

    document.addEventListener('mousemove', (e) => {
      if (document.documentElement.dataset.effects === 'reduced' || window.GG_GAME_ACTIVE) return;
      const card = e.target.closest('.tilt-card');
      document.querySelectorAll('.tilt-card.tilted').forEach((c) => {
        if (c !== card) {
          c.style.transform = '';
          c.classList.remove('tilted');
        }
      });
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.classList.add('tilted');
      card.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
    }, { passive: true });
  }

  /* 5. Three.js Interactive 3D Wireframe Core in Dashboard */
  function initHero3D(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    if (hero3dAnimId) {
      cancelAnimationFrame(hero3dAnimId);
      hero3dAnimId = null;
    }
    container.innerHTML = '<span class="hero-3d-label">CORE // 3D TELEMETRY</span>';

    if (!window.THREE) {
      const fallback = document.createElement('div');
      fallback.style.cssText = 'width:84px;height:84px;border:2px solid var(--accent);border-radius:18px;transform:rotate(45deg);box-shadow:0 0 24px var(--accent-glow);';
      container.prepend(fallback);
      return;
    }

    try {
      const w = container.clientWidth || 220;
      const h = container.clientHeight || 190;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
      camera.position.z = 3.6;

      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      container.prepend(renderer.domElement);

      const outerGeo = new THREE.IcosahedronGeometry(1.12, 1);
      const outerMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: true, transparent: true, opacity: 0.65 });
      const outerMesh = new THREE.Mesh(outerGeo, outerMat);
      scene.add(outerMesh);

      const innerGeo = new THREE.OctahedronGeometry(0.62, 0);
      const innerMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, wireframe: true, transparent: true, opacity: 0.85 });
      const innerMesh = new THREE.Mesh(innerGeo, innerMat);
      scene.add(innerMesh);

      let targetRotX = 0, targetRotY = 0;
      container.addEventListener('mousemove', (e) => {
        const rect = container.getBoundingClientRect();
        targetRotY = ((e.clientX - rect.left) / rect.width - 0.5) * 1.6;
        targetRotX = ((e.clientY - rect.top) / rect.height - 0.5) * 1.6;
      });

      function animate() {
        hero3dAnimId = requestAnimationFrame(animate);
        if (document.hidden || window.GG_GAME_ACTIVE) return;
        outerMesh.rotation.y += 0.008 + targetRotY * 0.015;
        outerMesh.rotation.x += 0.004 + targetRotX * 0.015;
        innerMesh.rotation.y -= 0.014;
        innerMesh.rotation.z += 0.01;
        renderer.render(scene, camera);
      }
      animate();
    } catch (_) {}
  }

  return {
    refreshIcons,
    initParticles,
    setParticlesEnabled,
    initTechCursor,
    setCursorEnabled,
    initRipples,
    initCardTilt,
    initHero3D
  };
})();
