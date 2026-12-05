/* =========================================================
   JOGO 4 — KERNEL PANIC 95: Labirinto Cyber-Retrô
   Raycasting Avançado + Piso/Teto Texturizado + Portas + HUD 90s
   Coleta de 3 Tokens JWT Fictícios + Easter Egg Final
   ========================================================= */

window.GameKernelPanic95 = (() => {
  const MAP_W = 16;
  const MAP_H = 16;
  // 0: empty, 1: tech wall, 2: emerald circuit wall, 3: blast door, 4: root exit gate
  let grid = [];
  const BASE_GRID = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1],
    [1,0,0,0,3,0,0,2,2,0,3,0,0,0,0,1],
    [1,0,0,0,1,0,0,2,2,0,1,0,0,0,0,1],
    [1,1,3,1,1,0,0,0,0,0,1,1,3,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,2,2,0,0,1,3,1,0,0,2,2,0,0,1],
    [1,0,2,0,0,0,1,0,1,0,0,0,2,0,0,1],
    [1,0,2,0,0,0,1,4,1,0,0,0,2,0,0,1],
    [1,0,2,2,0,0,1,1,1,0,0,2,2,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,3,1,1,0,0,0,0,0,1,1,3,1,1,1],
    [1,0,0,0,1,0,0,2,2,0,1,0,0,0,0,1],
    [1,0,0,0,3,0,0,2,2,0,3,0,0,0,0,1],
    [1,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ];

  let canvas, ctx, animId = null;
  let running = false, paused = false, gameOver = false;
  let lastTime = 0;

  let player = { x: 2.5, y: 2.5, dirX: 1, dirY: 0, planeX: 0, planeY: 0.66 };
  let keys = {};
  let tokens = [];
  let hazards = [];
  let integrity = 100;
  let ammo = 24;
  let score = 0;
  let faceMood = 'normal'; // normal | grin | hurt
  let faceTimer = 0;
  let onStateChange = null;

  function reset() {
    grid = BASE_GRID.map((row) => [...row]);
    player = { x: 2.5, y: 2.5, dirX: 1, dirY: 0, planeX: 0, planeY: 0.66 };
    integrity = 100;
    ammo = 24;
    score = 0;
    faceMood = 'normal';
    faceTimer = 0;
    gameOver = false;
    paused = false;

    tokens = [
      { id: 'JWT-1: HEADER', x: 13.5, y: 2.5, collected: false, color: '#00e5ff' },
      { id: 'JWT-2: PAYLOAD', x: 2.5, y: 13.5, collected: false, color: '#a855f7' },
      { id: 'JWT-3: SIGNATURE', x: 13.5, y: 13.5, collected: false, color: '#10b981' }
    ];

    hazards = [
      { x: 5.5, y: 5.5, r: 0.55 },
      { x: 10.5, y: 5.5, r: 0.55 },
      { x: 5.5, y: 10.5, r: 0.55 },
      { x: 10.5, y: 10.5, r: 0.55 }
    ];
  }

  function interactDoor() {
    if (!running || paused || gameOver) return;
    const tx = Math.floor(player.x + player.dirX * 1.2);
    const ty = Math.floor(player.y + player.dirY * 1.2);
    if (tx >= 0 && ty >= 0 && tx < MAP_W && ty < MAP_H) {
      if (grid[ty][tx] === 3) {
        grid[ty][tx] = 0;
        score += 50;
        if (window.GGAudio) window.GGAudio.uiClick();
      } else if (grid[ty][tx] === 4) {
        const collectedCount = tokens.filter((t) => t.collected).length;
        if (collectedCount >= 3) {
          grid[ty][tx] = 0;
          score += 500;
          gameOver = true;
          running = false;
          if (window.GGAudio) window.GGAudio.victory();
          onStateChange?.('victory', {
            score,
            easterEgg: 'ROOT_ACCESS_GRANTED // EASTER EGG: "Você desbloqueou o Kernel do Portfólio de Glauco Guedes! Token Fictício Validado: GG-1995-ROOT."'
          });
        } else {
          window.GGNotifications?.toast('Porta Root Bloqueada', `Colete os 3 tokens JWT fictícios primeiro (${collectedCount}/3).`, true);
        }
      }
    }
  }

  function purgeHazard() {
    if (!running || paused || gameOver || ammo <= 0) return;
    ammo--;
    if (window.GGAudio) window.GGAudio.laser();
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      if (Math.hypot(h.x - player.x, h.y - player.y) < 2.6) {
        hazards.splice(i, 1);
        score += 120;
        if (window.GGAudio) window.GGAudio.explosion();
        break;
      }
    }
  }

  function canMove(nx, ny) {
    const mx = Math.floor(nx);
    const my = Math.floor(ny);
    if (mx < 0 || my < 0 || mx >= MAP_W || my >= MAP_H) return false;
    return grid[my][mx] === 0;
  }

  function update(dt) {
    if (!running || paused || gameOver) return;

    const moveSpeed = 3.5 * dt;
    const rotSpeed = 2.4 * dt;

    if (keys['KeyW'] || keys['ArrowUp']) {
      const nx = player.x + player.dirX * moveSpeed;
      const ny = player.y + player.dirY * moveSpeed;
      if (canMove(nx, player.y)) player.x = nx;
      if (canMove(player.x, ny)) player.y = ny;
    }
    if (keys['KeyS'] || keys['ArrowDown']) {
      const nx = player.x - player.dirX * moveSpeed;
      const ny = player.y - player.dirY * moveSpeed;
      if (canMove(nx, player.y)) player.x = nx;
      if (canMove(player.x, ny)) player.y = ny;
    }
    if (keys['KeyA']) {
      const nx = player.x - player.planeX * moveSpeed;
      const ny = player.y - player.planeY * moveSpeed;
      if (canMove(nx, player.y)) player.x = nx;
      if (canMove(player.x, ny)) player.y = ny;
    }
    if (keys['KeyD']) {
      const nx = player.x + player.planeX * moveSpeed;
      const ny = player.y + player.planeY * moveSpeed;
      if (canMove(nx, player.y)) player.x = nx;
      if (canMove(player.x, ny)) player.y = ny;
    }

    let rot = 0;
    if (keys['ArrowLeft']) rot = -rotSpeed;
    if (keys['ArrowRight']) rot = rotSpeed;
    if (rot !== 0) {
      const oldDirX = player.dirX;
      player.dirX = player.dirX * Math.cos(rot) - player.dirY * Math.sin(rot);
      player.dirY = oldDirX * Math.sin(rot) + player.dirY * Math.cos(rot);
      const oldPlaneX = player.planeX;
      player.planeX = player.planeX * Math.cos(rot) - player.planeY * Math.sin(rot);
      player.planeY = oldPlaneX * Math.sin(rot) + player.planeY * Math.cos(rot);
    }

    if (faceTimer > 0) {
      faceTimer -= dt;
      if (faceTimer <= 0) faceMood = 'normal';
    }

    // Check Token Pickup
    for (const tok of tokens) {
      if (!tok.collected && Math.hypot(tok.x - player.x, tok.y - player.y) < 0.75) {
        tok.collected = true;
        score += 250;
        faceMood = 'grin';
        faceTimer = 1.4;
        if (window.GGAudio) window.GGAudio.pickup();
        window.GGNotifications?.toast('Token JWT Fictício Coletado!', `${tok.id} adquirido.`, true);
      }
    }

    // Check Plasma Hazards
    for (const h of hazards) {
      if (Math.hypot(h.x - player.x, h.y - player.y) < h.r) {
        integrity -= 24 * dt;
        faceMood = 'hurt';
        faceTimer = 0.5;
      }
    }

    // Auto-open adjacent blast door if player walks close
    const fx = Math.floor(player.x + player.dirX * 0.85);
    const fy = Math.floor(player.y + player.dirY * 0.85);
    if (grid[fy]?.[fx] === 3) {
      grid[fy][fx] = 0;
    }

    if (integrity <= 0) {
      integrity = 0;
      gameOver = true;
      running = false;
      if (window.GGAudio) window.GGAudio.defeat();
      onStateChange?.('gameover', { score });
    }
  }

  function drawRetroHud(W, H, hudH) {
    const top = H - hudH;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, top, W, hudH);
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, top + 1, W - 2, hudH - 2);

    // Character Reactive Face Box (Center)
    const fx = W / 2 - 28;
    const fy = top + 10;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(fx, fy, 56, 62);
    ctx.strokeStyle = '#64748b';
    ctx.strokeRect(fx, fy, 56, 62);

    // Pixel Engineer Face
    ctx.fillStyle = '#fcd34d';
    ctx.fillRect(fx + 14, fy + 12, 28, 34);
    // Cyber Visor
    ctx.fillStyle = faceMood === 'hurt' ? '#ef4444' : '#00e5ff';
    ctx.fillRect(fx + 15, fy + 20, 26, 7);
    // Mouth expression
    ctx.fillStyle = '#0f172a';
    if (faceMood === 'grin') {
      ctx.fillRect(fx + 20, fy + 34, 16, 6);
    } else if (faceMood === 'hurt' || integrity < 35) {
      ctx.fillRect(fx + 22, fy + 35, 12, 7);
    } else {
      ctx.fillRect(fx + 21, fy + 36, 14, 3);
    }

    // Left Stats: Integrity & Ammo
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`INTEGRIDADE: ${Math.round(integrity)}%`, 18, top + 30);
    ctx.fillStyle = integrity > 40 ? '#10b981' : '#ef4444';
    ctx.fillRect(18, top + 38, Math.max(0, integrity * 1.4), 10);

    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`PULSOS EMP: ${ammo}`, 18, top + 68);

    // Right Stats: 3 Fictional JWT Keys
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('TOKENS JWT (FICTÍCIOS):', W - 18, top + 28);
    tokens.forEach((t, idx) => {
      ctx.fillStyle = t.collected ? t.color : '#475569';
      ctx.fillText(`${t.collected ? '[OK]' : '[  ]'} ${t.id}`, W - 18, top + 46 + idx * 14);
    });
  }

  function render() {
    if (!ctx || !canvas) return;
    const W = canvas.width;
    const H = canvas.height;
    const hudH = 84;
    const viewH = H - hudH;

    // Textured Ceiling & Floor Scanlines
    for (let y = 0; y < viewH; y += 2) {
      const isFloor = y > viewH / 2;
      const distFactor = Math.abs(y - viewH / 2) / (viewH / 2);
      const stripe = ((Math.floor(distFactor * 24) % 2) === 0) ? 1.15 : 0.85;
      if (isFloor) {
        const g = Math.floor(28 * distFactor * stripe);
        const b = Math.floor(54 * distFactor * stripe);
        ctx.fillStyle = `rgb(6, ${g}, ${b})`;
      } else {
        const r = Math.floor(18 * distFactor * stripe);
        const b = Math.floor(46 * distFactor * stripe);
        ctx.fillStyle = `rgb(${r}, 10, ${b})`;
      }
      ctx.fillRect(0, y, W, 2);
    }

    // Raycast Walls, Doors & Root Exit
    const zBuffer = new Float32Array(W);
    const flicker = 0.92 + Math.sin(Date.now() * 0.01) * 0.08;

    for (let x = 0; x < W; x++) {
      const cameraX = (2 * x) / W - 1;
      const rayDirX = player.dirX + player.planeX * cameraX;
      const rayDirY = player.dirY + player.planeY * cameraX;

      let mapX = Math.floor(player.x);
      let mapY = Math.floor(player.y);
      const deltaDistX = rayDirX === 0 ? 1e30 : Math.abs(1 / rayDirX);
      const deltaDistY = rayDirY === 0 ? 1e30 : Math.abs(1 / rayDirY);

      let stepX, stepY, sideDistX, sideDistY;
      if (rayDirX < 0) { stepX = -1; sideDistX = (player.x - mapX) * deltaDistX; }
      else { stepX = 1; sideDistX = (mapX + 1.0 - player.x) * deltaDistX; }
      if (rayDirY < 0) { stepY = -1; sideDistY = (player.y - mapY) * deltaDistY; }
      else { stepY = 1; sideDistY = (mapY + 1.0 - player.y) * deltaDistY; }

      let hit = 0, side = 0;
      while (hit === 0) {
        if (sideDistX < sideDistY) { sideDistX += deltaDistX; mapX += stepX; side = 0; }
        else { sideDistY += deltaDistY; mapY += stepY; side = 1; }
        if (mapX < 0 || mapY < 0 || mapX >= MAP_W || mapY >= MAP_H) { hit = 1; break; }
        if (grid[mapY][mapX] > 0) hit = grid[mapY][mapX];
      }

      const perpDist = side === 0 ? sideDistX - deltaDistX : sideDistY - deltaDistY;
      zBuffer[x] = perpDist;

      const lineH = Math.floor(viewH / Math.max(0.05, perpDist));
      const drawStart = Math.max(0, Math.floor(-lineH / 2 + viewH / 2));
      const drawEnd = Math.min(viewH - 1, Math.floor(lineH / 2 + viewH / 2));
      const shade = Math.max(0.15, (1 - perpDist / 13) * flicker) * (side === 1 ? 0.76 : 1);

      if (hit === 1) ctx.fillStyle = `rgba(30, 64, 175, ${shade})`;
      else if (hit === 2) ctx.fillStyle = `rgba(16, 185, 129, ${shade})`;
      else if (hit === 3) ctx.fillStyle = `rgba(245, 158, 11, ${shade})`;
      else ctx.fillStyle = `rgba(0, 229, 255, ${shade})`;

      ctx.fillRect(x, drawStart, 1, drawEnd - drawStart);
    }

    // Render JWT Tokens & Hazards
    const sprites = [
      ...tokens.filter((t) => !t.collected).map((t) => ({ x: t.x, y: t.y, color: t.color, label: t.id })),
      ...hazards.map((h) => ({ x: h.x, y: h.y, color: '#ef4444', label: 'PLASMA HAZARD' }))
    ];

    for (const sp of sprites) {
      const sx = sp.x - player.x;
      const sy = sp.y - player.y;
      const invDet = 1.0 / (player.planeX * player.dirY - player.dirX * player.planeY);
      const tx = invDet * (player.dirY * sx - player.dirX * sy);
      const ty = invDet * (-player.planeY * sx + player.planeX * sy);
      if (ty <= 0.15) continue;

      const screenX = Math.floor((W / 2) * (1 + tx / ty));
      const size = Math.abs(Math.floor(viewH / ty)) * 0.48;
      const col = Math.max(0, Math.min(W - 1, screenX));
      if (ty < zBuffer[col]) {
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(screenX, viewH / 2 + Math.sin(Date.now() * 0.006) * 6, size * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(sp.label, screenX, viewH / 2 - size * 0.55);
      }
    }

    drawRetroHud(W, H, hudH);

    const collected = tokens.filter((t) => t.collected).length;
    const hudScore = document.getElementById('gameHudScore');
    const hudMain = document.getElementById('gameHudMain');
    const hudExtra = document.getElementById('gameHudExtra');
    if (hudScore) hudScore.textContent = `PONTOS: ${score}`;
    if (hudMain) hudMain.textContent = `TOKENS JWT: ${collected}/3`;
    if (hudExtra) hudExtra.textContent = collected >= 3 ? 'PORTA ROOT LIBERADA!' : 'EXPLORE O LABIRINTO';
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
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    keys[e.code] = true;
    if (e.code === 'KeyE') interactDoor();
    if (e.code === 'Space') {
      interactDoor();
      purgeHazard();
    }
  }
  function onKeyUp(e) { keys[e.code] = false; }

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
    canvas.addEventListener('click', () => { interactDoor(); purgeHazard(); });
    if (!animId) loop(lastTime);
  }

  function unmount() {
    running = false;
    if (animId) { cancelAnimationFrame(animId); animId = null; }
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    keys = {};
  }

  return {
    mount,
    unmount,
    start: () => { reset(); running = true; },
    togglePause: () => { paused = !paused; return paused; },
    setTouchKey: (code, val) => { keys[code] = val; },
    triggerFire: () => { interactDoor(); purgeHazard(); }
  };
})();
