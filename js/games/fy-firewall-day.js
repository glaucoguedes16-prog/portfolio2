/* =========================================================
   JOGO 3 — fy_firewall_day: Arena de Defesa de Rede (Three.js)
   Arena simétrica estilo fy_pool_day + 3 Armas (1/2/3) + Reload (R)
   ========================================================= */

window.GameFyFirewall = (() => {
  let container = null, renderer = null, scene = null, camera = null, raycaster = null;
  let animId = null, running = false, paused = false, gameOver = false;
  let lastTime = 0;

  let yaw = 0, pitch = 0;
  let pos = { x: 0, y: 1.7, z: 9 };
  let keys = {};
  let bots = [];
  let coreMesh = null;
  let spawnTimer = 0;

  const WEAPONS = {
    1: { name: 'Pulse Rifle', magSize: 30, ammo: 30, damage: 2, spread: 0.01, pellets: 1, rate: 0.14, color: 0x00e5ff },
    2: { name: 'Packet Shotgun', magSize: 8, ammo: 8, damage: 2, spread: 0.09, pellets: 5, rate: 0.55, color: 0xf59e0b },
    3: { name: 'Rail Sniper', magSize: 5, ammo: 5, damage: 6, spread: 0.0, pellets: 1, rate: 0.75, color: 0xa855f7 }
  };
  let currentWeapon = 1;
  let fireCooldown = 0;
  let reloading = false;

  let playerHp = 100;
  let serverIntegrity = 100;
  let timeLeft = 60;
  let score = 0;
  let onStateChange = null;

  function buildArena() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x071124);
    scene.fog = new THREE.Fog(0x071124, 18, 52);

    scene.add(new THREE.HemisphereLight(0x38bdf8, 0x0f172a, 0.95));
    const dir = new THREE.DirectionalLight(0x00e5ff, 0.85);
    dir.position.set(10, 20, 10);
    scene.add(dir);

    // Arena Floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      new THREE.MeshLambertMaterial({ color: 0x1e293b })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // Symmetrical Liquid Cooling Pools (fy_pool_day homage)
    const poolMat = new THREE.MeshBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.75 });
    [-5.5, 5.5].forEach((px) => {
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 12), poolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(px, 0.03, 0);
      scene.add(pool);
    });

    // Low Tactical Cover Blocks & Industrial Pillars
    const coverMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const covers = [
      [-5.5, 0.65, -7.5, 4, 1.3, 0.8],
      [5.5, 0.65, -7.5, 4, 1.3, 0.8],
      [-5.5, 0.65, 7.5, 4, 1.3, 0.8],
      [5.5, 0.65, 7.5, 4, 1.3, 0.8],
      [-10.5, 2.2, 0, 1.5, 4.4, 3],
      [10.5, 2.2, 0, 1.5, 4.4, 3]
    ];
    covers.forEach(([x, y, z, w, h, d]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), coverMat);
      m.position.set(x, y, z);
      scene.add(m);
    });

    // Outer Walls
    const wallMat = new THREE.MeshLambertMaterial({ color: 0x0f172a });
    [[0, 3, -15, 30, 6, 1], [0, 3, 15, 30, 6, 1], [-15, 3, 0, 1, 6, 30], [15, 3, 0, 1, 6, 30]].forEach(([x, y, z, w, h, d]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      m.position.set(x, y, z);
      scene.add(m);
    });

    // Central Protected Core Server
    coreMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.1, 3.2, 16),
      new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: true })
    );
    coreMesh.position.set(0, 1.6, 0);
    scene.add(coreMesh);

    scene.add(camera);
  }

  function spawnBot() {
    if (!scene) return;
    const lanes = [-11, -5.5, 0, 5.5, 11];
    const lx = lanes[Math.floor(Math.random() * lanes.length)];
    const lz = Math.random() > 0.5 ? -13.5 : 13.5;
    if (Math.hypot(lx - pos.x, lz - pos.z) < 4) return;

    const isHeavy = Math.random() > 0.68;
    const bot = new THREE.Mesh(
      new THREE.BoxGeometry(isHeavy ? 1.1 : 0.75, isHeavy ? 1.8 : 1.4, isHeavy ? 1.1 : 0.75),
      new THREE.MeshLambertMaterial({ color: isHeavy ? 0xa855f7 : 0xef4444 })
    );
    bot.position.set(lx, isHeavy ? 0.9 : 0.7, lz);
    bot.userData = {
      hp: isHeavy ? 6 : 3,
      speed: isHeavy ? 2.1 : 3.1,
      points: isHeavy ? 200 : 100
    };
    scene.add(bot);
    bots.push(bot);
  }

  function switchWeapon(num) {
    if (WEAPONS[num]) {
      currentWeapon = num;
      reloading = false;
      if (window.GGAudio) window.GGAudio.uiClick();
    }
  }

  function reloadWeapon() {
    const w = WEAPONS[currentWeapon];
    if (reloading || w.ammo === w.magSize) return;
    reloading = true;
    if (window.GGAudio) window.GGAudio.reload();
    setTimeout(() => {
      w.ammo = w.magSize;
      reloading = false;
    }, 650);
  }

  function shoot() {
    if (!running || paused || gameOver || reloading || fireCooldown > 0 || !raycaster || !camera) return;
    const w = WEAPONS[currentWeapon];
    if (w.ammo <= 0) {
      reloadWeapon();
      return;
    }
    w.ammo--;
    fireCooldown = w.rate;

    if (window.GGAudio) {
      if (currentWeapon === 1) window.GGAudio.laser();
      else if (currentWeapon === 2) window.GGAudio.shotgun();
      else window.GGAudio.sniper();
    }

    for (let p = 0; p < w.pellets; p++) {
      const sx = (Math.random() - 0.5) * w.spread;
      const sy = (Math.random() - 0.5) * w.spread;
      raycaster.setFromCamera(new THREE.Vector2(sx, sy), camera);
      const hits = raycaster.intersectObjects(bots, false);
      if (hits.length > 0) {
        const hitBot = hits[0].object;
        hitBot.userData.hp -= w.damage;
        if (window.GGAudio) window.GGAudio.hit();
        if (hitBot.userData.hp <= 0) {
          score += hitBot.userData.points;
          scene.remove(hitBot);
          bots = bots.filter((b) => b !== hitBot);
          if (window.GGAudio) window.GGAudio.explosion();
        }
      }
    }
  }

  function reset() {
    yaw = 0;
    pitch = 0;
    pos = { x: 0, y: 1.7, z: 9 };
    bots = [];
    playerHp = 100;
    serverIntegrity = 100;
    timeLeft = 60;
    score = 0;
    currentWeapon = 1;
    reloading = false;
    Object.values(WEAPONS).forEach((w) => (w.ammo = w.magSize));
    gameOver = false;
    paused = false;
    if (window.THREE && container) {
      buildArena();
      spawnBot();
      spawnBot();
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
      onStateChange?.('victory', { score, serverIntegrity: Math.round(serverIntegrity) });
      return;
    }

    if (fireCooldown > 0) fireCooldown -= dt;
    if (coreMesh) coreMesh.rotation.y += dt * 1.4;

    spawnTimer -= dt;
    if (spawnTimer <= 0 && bots.length < 9) {
      spawnBot();
      spawnTimer = Math.max(1.1, 2.4 - (60 - timeLeft) * 0.02);
    }

    if (keys['ArrowLeft']) yaw += 2.3 * dt;
    if (keys['ArrowRight']) yaw -= 2.3 * dt;

    const forwardX = -Math.sin(yaw);
    const forwardZ = -Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);
    const speed = 7.4 * dt;

    if (keys['KeyW'] || keys['ArrowUp']) { pos.x += forwardX * speed; pos.z += forwardZ * speed; }
    if (keys['KeyS'] || keys['ArrowDown']) { pos.x -= forwardX * speed; pos.z -= forwardZ * speed; }
    if (keys['KeyA']) { pos.x -= rightX * speed; pos.z -= rightZ * speed; }
    if (keys['KeyD']) { pos.x += rightX * speed; pos.z += rightZ * speed; }

    pos.x = Math.max(-13.4, Math.min(13.4, pos.x));
    pos.z = Math.max(-13.4, Math.min(13.4, pos.z));

    if (camera) {
      camera.position.set(pos.x, pos.y, pos.z);
      camera.rotation.order = 'YXZ';
      camera.rotation.y = yaw;
      camera.rotation.x = pitch;
    }

    // Bots navigate toward Central Core Server (0,0)
    for (let i = bots.length - 1; i >= 0; i--) {
      const b = bots[i];
      const dx = 0 - b.position.x;
      const dz = 0 - b.position.z;
      const distCore = Math.hypot(dx, dz);
      if (distCore > 1.5) {
        b.position.x += (dx / distCore) * b.userData.speed * dt;
        b.position.z += (dz / distCore) * b.userData.speed * dt;
      } else {
        serverIntegrity -= 9 * dt;
      }

      const distPlayer = Math.hypot(pos.x - b.position.x, pos.z - b.position.z);
      if (distPlayer < 1.6) {
        playerHp -= 14 * dt;
      }
    }

    if (serverIntegrity <= 0 || playerHp <= 0) {
      serverIntegrity = Math.max(0, serverIntegrity);
      playerHp = Math.max(0, playerHp);
      gameOver = true;
      running = false;
      document.exitPointerLock?.();
      if (window.GGAudio) window.GGAudio.defeat();
      onStateChange?.('gameover', { score, serverIntegrity: Math.round(serverIntegrity) });
      return;
    }

    const w = WEAPONS[currentWeapon];
    const hudScore = document.getElementById('gameHudScore');
    const hudMain = document.getElementById('gameHudMain');
    const hudExtra = document.getElementById('gameHudExtra');
    if (hudScore) hudScore.textContent = `PONTOS: ${score} | DEFESA: ${Math.ceil(timeLeft)}s`;
    if (hudMain) hudMain.textContent = `SERVIDOR: ${Math.round(serverIntegrity)}% | HP: ${Math.round(playerHp)}%`;
    if (hudExtra) hudExtra.textContent = `[${currentWeapon}] ${w.name}: ${reloading ? 'RECARREGANDO...' : w.ammo + '/' + w.magSize}`;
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
      pitch = Math.max(-1.1, Math.min(1.1, pitch - e.movementY * 0.0024));
    } else if (e.buttons === 1) {
      yaw -= e.movementX * 0.004;
      pitch = Math.max(-1.1, Math.min(1.1, pitch - e.movementY * 0.004));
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
    if (e.key === '1') switchWeapon(1);
    if (e.key === '2') switchWeapon(2);
    if (e.key === '3') switchWeapon(3);
    if (e.code === 'KeyR') reloadWeapon();
  }
  function onKeyUp(e) { keys[e.code] = false; }

  function mount(viewportEl, callback) {
    container = viewportEl;
    onStateChange = callback;

    if (!window.THREE) {
      container.innerHTML = '<div style="padding:24px;color:#f8fafc;">Three.js indisponível offline.</div>';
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
    triggerFire: shoot,
    switchWeapon,
    reloadWeapon
  };
})();
