/* =========================================================
   JOGO 1 — DOOM.js: Exterminador de Bugs em Data Center
   Engine Raycasting 2.5D DDA pura em JavaScript + HTML5 Canvas
   ========================================================= */

window.GameDoomDataCenter = (() => {
  const MAP_W = 16;
  const MAP_H = 16;
  // 1: Server Rack Blue, 2: Server Rack Purple, 3: Firewall Core Wall
  const WORLD_MAP = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,0,0,2,0,0,2,0,0,0,0,0,1],
    [1,0,2,2,0,0,2,0,0,2,0,0,2,2,0,1],
    [1,0,2,0,0,0,0,0,0,0,0,0,0,2,0,1],
    [1,0,0,0,0,3,0,0,0,0,3,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,2,2,0,0,0,1,1,1,1,0,0,0,2,2,1],
    [1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,2,2,0,0,0,1,0,0,1,0,0,0,2,2,1],
    [1,0,0,0,0,0,1,1,1,1,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,2,0,0,3,0,0,0,0,3,0,0,2,0,1],
    [1,0,2,2,0,0,0,0,0,0,0,0,2,2,0,1],
    [1,0,0,0,0,0,2,0,0,2,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ];

  let canvas, ctx, animId = null;
  let running = false, paused = false, gameOver = false;
  let lastTime = 0;

  let player = { x: 2.5, y: 7.5, dirX: 1, dirY: 0, planeX: 0, planeY: 0.66 };
  let keys = {};
  let enemies = [];
  let score = 0;
  let cpuLoad = 12;
  let weaponRecoil = 0;
  let muzzleFlash = 0;
  let wave = 1;
  let onStateChange = null;

  function spawnWave(w) {
    const types = [
      { name: 'Syntax Bug', color: '#ef4444', hp: 2, speed: 1.35, radius: 0.35 },
      { name: 'Memory Leak', color: '#a855f7', hp: 3, speed: 1.05, radius: 0.4 },
      { name: 'Infinite Loop', color: '#00e5ff', hp: 2, speed: 1.65, radius: 0.35 }
    ];
    const spawns = [
      [13.5, 2.5], [13.5, 13.5], [7.5, 2.5], [7.5, 13.5], [12.5, 7.5], [4.5, 13.5], [4.5, 2.5]
    ];
    enemies = [];
    const count = Math.min(spawns.length, 4 + w);
    for (let i = 0; i < count; i++) {
      const t = types[(i + w) % types.length];
      enemies.push({
        x: spawns[i][0],
        y: spawns[i][1],
        ...t,
        maxHp: t.hp,
        hurtTimer: 0,
        animPhase: Math.random() * 6
      });
    }
  }

  function reset() {
    player = { x: 2.5, y: 7.5, dirX: 1, dirY: 0, planeX: 0, planeY: 0.66 };
    score = 0;
    cpuLoad = 10;
    wave = 1;
    weaponRecoil = 0;
    muzzleFlash = 0;
    gameOver = false;
    paused = false;
    spawnWave(1);
  }

  function shoot() {
    if (!running || paused || gameOver) return;
    weaponRecoil = 14;
    muzzleFlash = 0.12;
    if (window.GGAudio) window.GGAudio.laser();

    // Find closest enemy near center crosshair
    let bestEnemy = null;
    let bestDist = 999;
    for (const en of enemies) {
      if (en.hp <= 0) continue;
      const dx = en.x - player.x;
      const dy = en.y - player.y;
      const dist = Math.hypot(dx, dy);
      const invDet = 1.0 / (player.planeX * player.dirY - player.dirX * player.planeY);
      const transformX = invDet * (player.dirY * dx - player.dirX * dy);
      const transformY = invDet * (-player.planeY * dx + player.planeX * dy);
      if (transformY > 0.2 && Math.abs(transformX / transformY) < 0.24 && dist < bestDist) {
        bestDist = dist;
        bestEnemy = en;
      }
    }

    if (bestEnemy) {
      bestEnemy.hp -= 1;
      bestEnemy.hurtTimer = 0.16;
      if (window.GGAudio) window.GGAudio.hit();
      if (bestEnemy.hp <= 0) {
        score += 150;
        cpuLoad = Math.max(0, cpuLoad - 6);
        if (window.GGAudio) window.GGAudio.explosion();
      }
    }

    enemies = enemies.filter((e) => e.hp > 0);
    if (enemies.length === 0) {
      if (wave >= 2) {
        gameOver = true;
        running = false;
        if (window.GGAudio) window.GGAudio.victory();
        onStateChange?.('victory', { score, wave });
      } else {
        wave++;
        spawnWave(wave);
      }
    }
  }

  function isWalkable(nx, ny) {
    const mx = Math.floor(nx);
    const my = Math.floor(ny);
    if (mx < 0 || my < 0 || mx >= MAP_W || my >= MAP_H) return false;
    return WORLD_MAP[my][mx] === 0;
  }

  function update(dt) {
    if (!running || paused || gameOver) return;

    const moveSpeed = 3.6 * dt;
    const rotSpeed = 2.4 * dt;

    if (keys['KeyW'] || keys['ArrowUp']) {
      const nx = player.x + player.dirX * moveSpeed;
      const ny = player.y + player.dirY * moveSpeed;
      if (isWalkable(nx, player.y)) player.x = nx;
      if (isWalkable(player.x, ny)) player.y = ny;
    }
    if (keys['KeyS'] || keys['ArrowDown']) {
      const nx = player.x - player.dirX * moveSpeed;
      const ny = player.y - player.dirY * moveSpeed;
      if (isWalkable(nx, player.y)) player.x = nx;
      if (isWalkable(player.x, ny)) player.y = ny;
    }
    if (keys['KeyA']) {
      const nx = player.x - player.planeX * moveSpeed;
      const ny = player.y - player.planeY * moveSpeed;
      if (isWalkable(nx, player.y)) player.x = nx;
      if (isWalkable(player.x, ny)) player.y = ny;
    }
    if (keys['KeyD']) {
      const nx = player.x + player.planeX * moveSpeed;
      const ny = player.y + player.planeY * moveSpeed;
      if (isWalkable(nx, player.y)) player.x = nx;
      if (isWalkable(player.x, ny)) player.y = ny;
    }

    let rot = 0;
    if (keys['ArrowLeft'] || keys['KeyQ']) rot = -rotSpeed;
    if (keys['ArrowRight'] || keys['KeyE']) rot = rotSpeed;
    if (rot !== 0) {
      const oldDirX = player.dirX;
      player.dirX = player.dirX * Math.cos(rot) - player.dirY * Math.sin(rot);
      player.dirY = oldDirX * Math.sin(rot) + player.dirY * Math.cos(rot);
      const oldPlaneX = player.planeX;
      player.planeX = player.planeX * Math.cos(rot) - player.planeY * Math.sin(rot);
      player.planeY = oldPlaneX * Math.sin(rot) + player.planeY * Math.cos(rot);
    }

    if (weaponRecoil > 0) weaponRecoil = Math.max(0, weaponRecoil - 55 * dt);
    if (muzzleFlash > 0) muzzleFlash = Math.max(0, muzzleFlash - dt);

    // Passive CPU heat rise from active bugs
    cpuLoad += enemies.length * 1.15 * dt;

    // Enemy AI movement & attack
    for (const en of enemies) {
      en.animPhase += dt * 6;
      if (en.hurtTimer > 0) en.hurtTimer -= dt;
      const dx = player.x - en.x;
      const dy = player.y - en.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 0.85 && dist < 11) {
        const vx = (dx / dist) * en.speed * dt;
        const vy = (dy / dist) * en.speed * dt;
        if (isWalkable(en.x + vx, en.y)) en.x += vx;
        if (isWalkable(en.x, en.y + vy)) en.y += vy;
      } else if (dist <= 0.85) {
        cpuLoad += 14 * dt;
      }
    }

    if (cpuLoad >= 100) {
      cpuLoad = 100;
      gameOver = true;
      running = false;
      if (window.GGAudio) window.GGAudio.defeat();
      onStateChange?.('gameover', { score, wave });
    }
  }

  function render() {
    if (!ctx || !canvas) return;
    const W = canvas.width;
    const H = canvas.height;

    // Ceiling & Floor gradients (Data center purple/blue glow)
    const ceilGrad = ctx.createLinearGradient(0, 0, 0, H / 2);
    ceilGrad.addColorStop(0, '#050814');
    ceilGrad.addColorStop(1, '#16113a');
    ctx.fillStyle = ceilGrad;
    ctx.fillRect(0, 0, W, H / 2);

    const floorGrad = ctx.createLinearGradient(0, H / 2, 0, H);
    floorGrad.addColorStop(0, '#091224');
    floorGrad.addColorStop(1, '#030712');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, H / 2, W, H / 2);

    // DDA Raycasting
    const zBuffer = new Float32Array(W);
    for (let x = 0; x < W; x++) {
      const cameraX = (2 * x) / W - 1;
      const rayDirX = player.dirX + player.planeX * cameraX;
      const rayDirY = player.dirY + player.planeY * cameraX;

      let mapX = Math.floor(player.x);
      let mapY = Math.floor(player.y);

      const deltaDistX = rayDirX === 0 ? 1e30 : Math.abs(1 / rayDirX);
      const deltaDistY = rayDirY === 0 ? 1e30 : Math.abs(1 / rayDirY);

      let stepX, stepY, sideDistX, sideDistY;
      if (rayDirX < 0) {
        stepX = -1;
        sideDistX = (player.x - mapX) * deltaDistX;
      } else {
        stepX = 1;
        sideDistX = (mapX + 1.0 - player.x) * deltaDistX;
      }
      if (rayDirY < 0) {
        stepY = -1;
        sideDistY = (player.y - mapY) * deltaDistY;
      } else {
        stepY = 1;
        sideDistY = (mapY + 1.0 - player.y) * deltaDistY;
      }

      let hit = 0, side = 0;
      while (hit === 0) {
        if (sideDistX < sideDistY) {
          sideDistX += deltaDistX;
          mapX += stepX;
          side = 0;
        } else {
          sideDistY += deltaDistY;
          mapY += stepY;
          side = 1;
        }
        if (mapX < 0 || mapY < 0 || mapX >= MAP_W || mapY >= MAP_H) {
          hit = 1;
          break;
        }
        if (WORLD_MAP[mapY][mapX] > 0) hit = WORLD_MAP[mapY][mapX];
      }

      const perpWallDist = side === 0 ? sideDistX - deltaDistX : sideDistY - deltaDistY;
      zBuffer[x] = perpWallDist;

      const lineHeight = Math.floor(H / Math.max(0.05, perpWallDist));
      const drawStart = Math.max(0, Math.floor(-lineHeight / 2 + H / 2));
      const drawEnd = Math.min(H - 1, Math.floor(lineHeight / 2 + H / 2));

      let wallX = side === 0 ? player.y + perpWallDist * rayDirY : player.x + perpWallDist * rayDirX;
      wallX -= Math.floor(wallX);

      const shade = Math.max(0.18, 1 - perpWallDist / 14) * (side === 1 ? 0.78 : 1);
      if (hit === 1) {
        ctx.fillStyle = `rgba(14, 116, 224, ${shade})`;
      } else if (hit === 2) {
        ctx.fillStyle = `rgba(147, 51, 234, ${shade})`;
      } else {
        ctx.fillStyle = `rgba(0, 229, 255, ${shade})`;
      }
      ctx.fillRect(x, drawStart, 1, drawEnd - drawStart);

      // Server Rack LED strips texture pattern
      if (x % 3 === 0 && (wallX > 0.15 && wallX < 0.85)) {
        ctx.fillStyle = hit === 2 ? `rgba(216, 180, 254, ${shade * 0.7})` : `rgba(56, 189, 248, ${shade * 0.7})`;
        const ledStep = Math.max(6, Math.floor(lineHeight / 8));
        for (let y = drawStart + 6; y < drawEnd - 6; y += ledStep) {
          ctx.fillRect(x, y, 1, 2);
        }
      }
    }

    // Sort and Render 2D Enemy Sprites
    const sorted = [...enemies].sort((a, b) => {
      const da = (player.x - a.x) ** 2 + (player.y - a.y) ** 2;
      const db = (player.x - b.x) ** 2 + (player.y - b.y) ** 2;
      return db - da;
    });

    for (const en of sorted) {
      const spriteX = en.x - player.x;
      const spriteY = en.y - player.y;
      const invDet = 1.0 / (player.planeX * player.dirY - player.dirX * player.planeY);
      const transformX = invDet * (player.dirY * spriteX - player.dirX * spriteY);
      const transformY = invDet * (-player.planeY * spriteX + player.planeX * spriteY);
      if (transformY <= 0.15) continue;

      const spriteScreenX = Math.floor((W / 2) * (1 + transformX / transformY));
      const spriteSize = Math.abs(Math.floor(H / transformY)) * 0.68;
      const bob = Math.sin(en.animPhase) * (spriteSize * 0.05);
      const left = Math.floor(spriteScreenX - spriteSize / 2);
      const top = Math.floor(H / 2 - spriteSize / 2 + bob);

      const centerCol = Math.max(0, Math.min(W - 1, spriteScreenX));
      if (transformY < zBuffer[centerCol]) {
        // Cyber Bug Sprite Body
        ctx.fillStyle = en.hurtTimer > 0 ? '#ffffff' : en.color;
        ctx.beginPath();
        ctx.roundRect(left + spriteSize * 0.18, top + spriteSize * 0.2, spriteSize * 0.64, spriteSize * 0.58, 10);
        ctx.fill();

        // Glowing eyes
        ctx.fillStyle = '#050814';
        ctx.fillRect(left + spriteSize * 0.3, top + spriteSize * 0.36, spriteSize * 0.12, spriteSize * 0.12);
        ctx.fillRect(left + spriteSize * 0.58, top + spriteSize * 0.36, spriteSize * 0.12, spriteSize * 0.12);

        // Label
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(en.name, spriteScreenX, top - 6);
      }
    }

    // Debugger Cannon Viewmodel
    const gunX = W / 2 + Math.sin(Date.now() * 0.008) * 4;
    const gunY = H - 98 + weaponRecoil;
    if (muzzleFlash > 0) {
      ctx.fillStyle = 'rgba(0, 229, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(gunX, gunY - 12, 34, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(gunX - 24, gunY, 48, 98);
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(gunX - 6, gunY - 14, 12, 62);

    // Top-right Minimap
    const mmScale = 6;
    const mmX = W - MAP_W * mmScale - 14;
    const mmY = 48;
    ctx.fillStyle = 'rgba(4, 9, 20, 0.8)';
    ctx.fillRect(mmX - 4, mmY - 4, MAP_W * mmScale + 8, MAP_H * mmScale + 8);
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        if (WORLD_MAP[y][x] > 0) {
          ctx.fillStyle = WORLD_MAP[y][x] === 2 ? '#a855f7' : '#3b82f6';
          ctx.fillRect(mmX + x * mmScale, mmY + y * mmScale, mmScale - 1, mmScale - 1);
        }
      }
    }
    for (const en of enemies) {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(mmX + en.x * mmScale - 2, mmY + en.y * mmScale - 2, 4, 4);
    }
    ctx.fillStyle = '#00e5ff';
    ctx.beginPath();
    ctx.arc(mmX + player.x * mmScale, mmY + player.y * mmScale, 3, 0, Math.PI * 2);
    ctx.fill();

    // Update live HUD DOM pills if present
    const hudScore = document.getElementById('gameHudScore');
    const hudMain = document.getElementById('gameHudMain');
    const hudExtra = document.getElementById('gameHudExtra');
    if (hudScore) hudScore.textContent = `PONTOS: ${score}`;
    if (hudMain) hudMain.textContent = `CPU LOAD: ${Math.round(cpuLoad)}%`;
    if (hudExtra) hudExtra.textContent = `ONDA ${wave}/2 | BUGS RESTANTES: ${enemies.length}`;
  }

  function loop(ts) {
    animId = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (ts - lastTime) / 1000 || 0.016);
    lastTime = ts;
    update(dt);
    render();
  }

  function onKeyDown(e) {
    if (!running) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    keys[e.code] = true;
    if (e.code === 'Space') shoot();
  }

  function onKeyUp(e) {
    keys[e.code] = false;
  }

  function mount(canvasEl, callback) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d');
    onStateChange = callback;
    canvas.width = canvas.clientWidth || 860;
    canvas.height = canvas.clientHeight || 540;
    reset();
    running = true;
    lastTime = performance.now();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('click', shoot);
    if (!animId) loop(lastTime);
  }

  function unmount() {
    running = false;
    if (animId) {
      cancelAnimationFrame(animId);
      animId = null;
    }
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    if (canvas) canvas.removeEventListener('click', shoot);
    keys = {};
  }

  return {
    mount,
    unmount,
    start: () => { reset(); running = true; },
    togglePause: () => { paused = !paused; return paused; },
    setTouchKey: (code, val) => { keys[code] = val; },
    triggerFire: shoot
  };
})();
