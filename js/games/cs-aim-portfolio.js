/* =========================================================
   JOGO 2 — cs_aim_portfolio: Mapa de Treino de Mira (Three.js)
   WebGL + Pointer Lock API + Raycaster 3D + Alvos Dinâmicos
   ========================================================= */

window.GameCsAim = (() => {
  let container = null, renderer = null, scene = null, camera = null, raycaster = null;
  let animId = null, running = false, paused = false, gameOver = false;
  let lastTime = 0;

  let yaw = 0, pitch = 0;
  let pos = { x: 0, y: 1.7, z: 11 };
  let velY = 0, onGround = true;
  let keys = {};
  let targets = [];
  let weaponGroup = null;
  let weaponRecoil = 0;

  let score = 0, shots = 0, hits = 0, timeLeft = 45;
  let onStateChange = null;

  const techLabels = ['Python', 'React', 'AWS', 'Docker', 'Linux', 'Three.js', 'SQL', 'TensorFlow', 'Java', 'PHP', 'IPv4', 'Git'];

  function makeTextSprite(label) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = '#0f172a';
    g.fillRect(4, 4, 248, 120);
    g.strokeStyle = '#00e5ff';
    g.lineWidth = 6;
    g.strokeRect(4, 4, 248, 120);
    g.fillStyle = '#f8fafc';
    g.font = 'bold 34px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(label, 128, 64);

    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.MeshLambertMaterial({ map: tex });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.25), mat);
    mesh.userData.label = label;
    return mesh;
  }

  function buildArena() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x7dd3fc);
    scene.fog = new THREE.Fog(0x7dd3fc, 25, 65);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x334155, 0.85);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xfffbeb, 0.9);
    dir.position.set(12, 22, 10);
    scene.add(dir);

    // Arena Floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 34),
      new THREE.MeshLambertMaterial({ color: 0x475569 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Perimeter Walls
    const wallMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
    const walls = [
      [0, 3, -17, 34, 6, 1],
      [0, 3, 17, 34, 6, 1],
      [-17, 3, 0, 1, 6, 34],
      [17, 3, 0, 1, 6, 34]
    ];
    walls.forEach(([x, y, z, w, h, d]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      m.position.set(x, y, z);
      scene.add(m);
    });

    // CS 1.6 style Wooden & Metal Crates + Low Ramp
    const woodMat = new THREE.MeshLambertMaterial({ color: 0xb45309 });
    const metalMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const crates = [
      [-4.5, 0.9, 3, 1.8, 1.8, 1.8, woodMat],
      [4.5, 0.9, 3, 1.8, 1.8, 1.8, woodMat],
      [0, 0.8, 0, 2.2, 1.6, 1.6, metalMat],
      [-7, 1.2, -5, 2.4, 2.4, 2.4, woodMat],
      [7, 1.2, -5, 2.4, 2.4, 2.4, metalMat]
    ];
    crates.forEach(([x, y, z, w, h, d, mat]) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      box.position.set(x, y, z);
      scene.add(box);
    });

    // Low Ramp
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(3, 0.4, 4), metalMat);
    ramp.position.set(0, 0.35, 6.5);
    ramp.rotation.x = -0.22;
    scene.add(ramp);

    // Minimalist FPS Weapon attached to camera
    weaponGroup = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.13, 0.52),
      new THREE.MeshLambertMaterial({ color: 0x0f172a })
    );
    body.position.set(0.24, -0.22, -0.45);
    const barrel = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.04, 0.25),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff })
    );
    barrel.position.set(0.24, -0.19, -0.72);
    weaponGroup.add(body, barrel);
    camera.add(weaponGroup);
    scene.add(camera);

    // Spawn 7 Dynamic Moving Tech Targets
    targets = [];
    for (let i = 0; i < 7; i++) {
      const label = techLabels[i % techLabels.length];
      const t = makeTextSprite(label);
      t.position.set((i - 3) * 3.4, 1.5 + (i % 3) * 1.1, -6 - (i % 3) * 3);
      t.userData.baseX = t.position.x;
      t.userData.baseY = t.position.y;
      t.userData.speed = 1.4 + (i % 3) * 0.55;
      t.userData.phase = i * 1.1;
      scene.add(t);
      targets.push(t);
    }
  }

  function reset() {
    yaw = 0;
    pitch = 0;
    pos = { x: 0, y: 1.7, z: 11 };
    velY = 0;
    onGround = true;
    score = 0;
    shots = 0;
    hits = 0;
    timeLeft = 45;
    gameOver = false;
    paused = false;
    if (window.THREE && container) {
      buildArena();
    }
  }

  function shoot() {
    if (!running || paused || gameOver || !raycaster || !camera) return;
    shots++;
    weaponRecoil = 0.09;
    if (window.GGAudio) window.GGAudio.sniper();

    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const intersects = raycaster.intersectObjects(targets, false);
    if (intersects.length > 0) {
      hits++;
      score += 100;
      if (window.GGAudio) window.GGAudio.hit();
      const hitObj = intersects[0].object;
      hitObj.position.x = (Math.random() - 0.5) * 20;
      hitObj.userData.baseX = hitObj.position.x;
      hitObj.position.y = 1.2 + Math.random() * 2.6;
      hitObj.userData.baseY = hitObj.position.y;
    }
  }

  function update(dt) {
    if (!running || paused || gameOver) return;

    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      gameOver = true;
      running = false;
      document.exitPointerLock?.();
      if (window.GGAudio) window.GGAudio.victory();
      const acc = shots > 0 ? Math.round((hits / shots) * 100) : 0;
      onStateChange?.('victory', { score, accuracy: acc });
      return;
    }

    // Keyboard turn fallback
    if (keys['ArrowLeft']) yaw += 2.2 * dt;
    if (keys['ArrowRight']) yaw -= 2.2 * dt;

    const forwardX = -Math.sin(yaw);
    const forwardZ = -Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);
    const speed = 7.2 * dt;

    if (keys['KeyW'] || keys['ArrowUp']) { pos.x += forwardX * speed; pos.z += forwardZ * speed; }
    if (keys['KeyS'] || keys['ArrowDown']) { pos.x -= forwardX * speed; pos.z -= forwardZ * speed; }
    if (keys['KeyA']) { pos.x -= rightX * speed; pos.z -= rightZ * speed; }
    if (keys['KeyD']) { pos.x += rightX * speed; pos.z += rightZ * speed; }
    if (keys['Space'] && onGround) {
      velY = 6.2;
      onGround = false;
    }

    velY -= 16 * dt;
    pos.y += velY * dt;
    if (pos.y <= 1.7) {
      pos.y = 1.7;
      velY = 0;
      onGround = true;
    }

    pos.x = Math.max(-15.2, Math.min(15.2, pos.x));
    pos.z = Math.max(-15.2, Math.min(15.2, pos.z));

    if (camera) {
      camera.position.set(pos.x, pos.y, pos.z);
      camera.rotation.order = 'YXZ';
      camera.rotation.y = yaw;
      camera.rotation.x = pitch;
    }

    if (weaponGroup) {
      weaponRecoil = Math.max(0, weaponRecoil - 0.55 * dt);
      weaponGroup.position.z = weaponRecoil;
    }

    // Move targets dynamically
    for (const t of targets) {
      t.userData.phase += dt * t.userData.speed;
      t.position.x = Math.max(-14, Math.min(14, t.userData.baseX + Math.sin(t.userData.phase) * 3.2));
      t.position.y = t.userData.baseY + Math.cos(t.userData.phase * 1.3) * 0.45;
    }

    const acc = shots > 0 ? Math.round((hits / shots) * 100) : 100;
    const hudScore = document.getElementById('gameHudScore');
    const hudMain = document.getElementById('gameHudMain');
    const hudExtra = document.getElementById('gameHudExtra');
    if (hudScore) hudScore.textContent = `PONTOS: ${score}`;
    if (hudMain) hudMain.textContent = `TEMPO: ${Math.ceil(timeLeft)}s`;
    if (hudExtra) hudExtra.textContent = `PRECISÃO: ${acc}% (${hits}/${shots})`;
  }

  function loop(ts) {
    animId = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (ts - lastTime) / 1000 || 0.016);
    lastTime = ts;
    update(dt);
    if (renderer && scene && camera) renderer.render(scene, camera);
  }

  function onMouseMove(e) {
    if (!running || paused) return;
    if (document.pointerLockElement === renderer?.domElement) {
      yaw -= e.movementX * 0.0024;
      pitch = Math.max(-1.2, Math.min(1.2, pitch - e.movementY * 0.0024));
    } else if (e.buttons === 1) {
      yaw -= e.movementX * 0.004;
      pitch = Math.max(-1.2, Math.min(1.2, pitch - e.movementY * 0.004));
    }
  }

  function onCanvasClick() {
    if (!running || paused) return;
    if (renderer?.domElement && document.pointerLockElement !== renderer.domElement) {
      renderer.domElement.requestPointerLock?.();
    }
    shoot();
  }

  function onKeyDown(e) {
    if (!running) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    keys[e.code] = true;
  }
  function onKeyUp(e) { keys[e.code] = false; }

  function mount(viewportEl, callback) {
    container = viewportEl;
    onStateChange = callback;

    if (!window.THREE) {
      container.innerHTML = '<div style="padding:24px;color:#f8fafc;">WebGL / Three.js indisponível offline. Verifique sua conexão para carregar Three.js.</div>';
      return;
    }

    const w = container.clientWidth || 860;
    const h = container.clientHeight || 540;
    camera = new THREE.PerspectiveCamera(72, w / h, 0.1, 100);
    raycaster = new THREE.Raycaster();
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.prepend(renderer.domElement);

    reset();
    running = true;
    lastTime = performance.now();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('click', onCanvasClick);
    if (!animId) loop(lastTime);
  }

  function unmount() {
    running = false;
    document.exitPointerLock?.();
    if (animId) { cancelAnimationFrame(animId); animId = null; }
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    document.removeEventListener('mousemove', onMouseMove);
    if (renderer?.domElement) {
      renderer.domElement.removeEventListener('click', onCanvasClick);
      renderer.domElement.remove();
    }
    renderer?.dispose?.();
    renderer = null;
    keys = {};
  }

  return {
    mount,
    unmount,
    start: () => { reset(); running = true; },
    togglePause: () => { paused = !paused; if (paused) document.exitPointerLock?.(); return paused; },
    setTouchKey: (code, val) => { keys[code] = val; },
    triggerFire: shoot
  };
})();
