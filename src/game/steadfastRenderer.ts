import {
  GOAL_DISTANCE,
  MAX_PARTICLES,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type SteadfastSim,
} from './steadfastEngine';

const glowCache = new Map<string, HTMLCanvasElement>();

function getGlowSprite(colorKey: string, inner: string, mid: string, outer: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const cached = glowCache.get(colorKey);
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const gctx = c.getContext('2d');
  if (!gctx) return null;
  const grad = gctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.45, mid);
  grad.addColorStop(1, outer);
  gctx.fillStyle = grad;
  gctx.fillRect(0, 0, 64, 64);
  glowCache.set(colorKey, c);
  return c;
}

function drawGlow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  colorKey: string,
  inner: string,
  mid: string,
  outer: string,
  alpha = 1
): void {
  const sprite = getGlowSprite(colorKey, inner, mid, outer);
  if (!sprite) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

export function renderSteadfastScene(
  ctx: CanvasRenderingContext2D,
  sim: SteadfastSim,
  viewWidth: number,
  viewHeight: number
): void {
  const scaleX = viewWidth / WORLD_WIDTH;
  const scaleY = viewHeight / WORLD_HEIGHT;

  ctx.save();
  ctx.scale(scaleX, scaleY);

  // Camera trauma shake
  ctx.translate(sim.shakeOffsetX, sim.shakeOffsetY);

  const progress = Math.min(1, Math.max(0, sim.distance / GOAL_DISTANCE));

  // 1. Twilight-to-Dawn River Gradient Background (warms gently toward Dry Ground Harbor)
  const bg = ctx.createLinearGradient(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  bg.addColorStop(0, progress > 0.65 ? '#0b2232' : '#061521');
  bg.addColorStop(0.55, progress > 0.65 ? '#123846' : '#0b2533');
  bg.addColorStop(1, progress > 0.7 ? '#1d4548' : '#0e2d3a');
  ctx.fillStyle = bg;
  ctx.fillRect(-30, -30, WORLD_WIDTH + 60, WORLD_HEIGHT + 60);

  // Warm dawn horizon bloom on the far right as player nears Dry Ground Harbor
  drawGlow(
    ctx,
    WORLD_WIDTH * 0.96,
    WORLD_HEIGHT * 0.48,
    360 + progress * 220,
    'horizon',
    'rgba(245, 168, 66, 0.42)',
    'rgba(56, 189, 248, 0.14)',
    'rgba(6, 21, 33, 0)',
    0.45 + progress * 0.55
  );

  // 2. Parallax Tennessee River Banks (top & bottom channel borders — navigable interior)
  drawRiverBanks(ctx, sim.riverScroll, progress);

  // 3. Scrolling Water Current Streaks & Moonlight Shimmer
  drawWaterCurrents(ctx, sim.riverScroll, sim.elapsed);

  // 4. Distant Dry Ground Harbor Pier silhouettes when progress > 0.78
  if (progress > 0.78) {
    const approach = (progress - 0.78) / 0.22;
    const dockX = WORLD_WIDTH + 110 - approach * 210;
    drawHarborShore(ctx, dockX, sim.elapsed);
  }

  // 5. Breath Pulse Expanding Ring
  if (sim.pulse.activeTimer > 0 && sim.pulse.radius > 0) {
    const alpha = Math.max(0, sim.pulse.activeTimer / sim.pulse.activeDuration);
    ctx.save();
    ctx.beginPath();
    ctx.arc(sim.pulse.originX, sim.pulse.originY, sim.pulse.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(56, 189, 248, ${alpha * 0.11})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(125, 211, 252, ${alpha * 0.95})`;
    ctx.lineWidth = 4.5 + alpha * 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(sim.pulse.originX, sim.pulse.originY, sim.pulse.radius * 0.84, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(251, 191, 36, ${alpha * 0.45})`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  // 6. Collectibles (Anchor Lanterns & Fellowship Beacons)
  for (let i = 0; i < sim.collectibles.length; i++) {
    const c = sim.collectibles[i];
    drawCollectible(ctx, c.x, c.y, c.radius, c.kind, sim.elapsed + c.bobPhase);
  }

  // 7. Hazards (with Telegraph Windups, Active Silhouettes & KO Dissolve)
  for (let i = 0; i < sim.hazards.length; i++) {
    drawHazard(ctx, sim.hazards[i], sim.elapsed);
  }

  // 8. Player Lantern Skiff (with wake, squash-stretch, hit flash & invuln shield)
  drawPlayerVessel(ctx, sim);

  // 9. Pooled Particles
  for (let i = 0; i < MAX_PARTICLES; i++) {
    const p = sim.particles[i];
    if (!p.active) continue;
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.4 + alpha * 0.6), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 10. Subtle low-integrity peripheral warning border (never obstructs center)
  if (sim.player.anchors === 1 && sim.phase === 'PLAYING') {
    const pulse = 0.22 + Math.sin(sim.elapsed * 5.5) * 0.08;
    ctx.strokeStyle = `rgba(220, 38, 38, ${pulse})`;
    ctx.lineWidth = 26;
    ctx.strokeRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  }

  ctx.restore();
}

function drawRiverBanks(ctx: CanvasRenderingContext2D, scroll: number, progress: number): void {
  const bankColor = progress > 0.7 ? '#091f28' : '#05121a';
  const rimColor = 'rgba(148, 198, 212, 0.16)';

  // Top wooded shoreline silhouette
  ctx.fillStyle = bankColor;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let x = 0; x <= WORLD_WIDTH + 60; x += 60) {
    const wave = Math.sin((x + scroll * 0.45) * 0.011) * 11 + Math.cos((x + scroll * 0.25) * 0.023) * 5;
    ctx.lineTo(x, 38 + wave);
  }
  ctx.lineTo(WORLD_WIDTH + 60, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= WORLD_WIDTH + 60; x += 60) {
    const wave = Math.sin((x + scroll * 0.45) * 0.011) * 11 + Math.cos((x + scroll * 0.25) * 0.023) * 5;
    if (x === 0) ctx.moveTo(x, 39 + wave);
    else ctx.lineTo(x, 39 + wave);
  }
  ctx.stroke();

  // Bottom wooded shoreline silhouette
  ctx.fillStyle = bankColor;
  ctx.beginPath();
  ctx.moveTo(0, WORLD_HEIGHT);
  for (let x = 0; x <= WORLD_WIDTH + 60; x += 60) {
    const wave = Math.cos((x + scroll * 0.48) * 0.012) * 11 + Math.sin((x + scroll * 0.22) * 0.021) * 5;
    ctx.lineTo(x, WORLD_HEIGHT - 38 + wave);
  }
  ctx.lineTo(WORLD_WIDTH + 60, WORLD_HEIGHT);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = rimColor;
  ctx.beginPath();
  for (let x = 0; x <= WORLD_WIDTH + 60; x += 60) {
    const wave = Math.cos((x + scroll * 0.48) * 0.012) * 11 + Math.sin((x + scroll * 0.22) * 0.021) * 5;
    if (x === 0) ctx.moveTo(x, WORLD_HEIGHT - 39 + wave);
    else ctx.lineTo(x, WORLD_HEIGHT - 39 + wave);
  }
  ctx.stroke();
}

function drawWaterCurrents(ctx: CanvasRenderingContext2D, scroll: number, elapsed: number): void {
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const laneY = 78 + ((i * 39) % (WORLD_HEIGHT - 156));
    const speedFactor = 0.7 + (i % 3) * 0.28;
    const rawX = (i * 197 - scroll * speedFactor) % (WORLD_WIDTH + 220);
    const x = rawX < -180 ? rawX + WORLD_WIDTH + 220 : rawX;
    const len = 54 + (i % 4) * 28;
    const alpha = 0.055 + Math.sin(elapsed * 1.6 + i) * 0.02;

    ctx.strokeStyle = i % 5 === 0 ? `rgba(251, 191, 36, ${alpha * 1.15})` : `rgba(125, 211, 252, ${alpha})`;
    ctx.lineWidth = i % 3 === 0 ? 2 : 1.3;
    ctx.beginPath();
    ctx.moveTo(x, laneY);
    ctx.quadraticCurveTo(x + len * 0.5, laneY + Math.sin(elapsed + i) * 3.5, x + len, laneY);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHarborShore(ctx: CanvasRenderingContext2D, dockX: number, elapsed: number): void {
  ctx.save();
  // Warm wooden pier planks reaching into the harbor
  ctx.fillStyle = '#291c14';
  ctx.strokeStyle = '#d9a54c';
  ctx.lineWidth = 2;
  ctx.fillRect(dockX, WORLD_HEIGHT * 0.34, 150, WORLD_HEIGHT * 0.32);
  ctx.strokeRect(dockX, WORLD_HEIGHT * 0.34, 150, WORLD_HEIGHT * 0.32);

  // Harbor guide lanterns
  const lanternYs = [WORLD_HEIGHT * 0.36, WORLD_HEIGHT * 0.5, WORLD_HEIGHT * 0.64];
  lanternYs.forEach((ly, idx) => {
    const flicker = 24 + Math.sin(elapsed * 4 + idx * 1.5) * 4;
    drawGlow(
      ctx,
      dockX + 12,
      ly,
      flicker,
      'lantern',
      'rgba(254, 240, 138, 0.95)',
      'rgba(245, 158, 11, 0.42)',
      'rgba(245, 158, 11, 0)'
    );

    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(dockX + 12, ly, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawCollectible(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  kind: 'lantern' | 'beacon',
  phase: number
): void {
  ctx.save();
  ctx.translate(x, y);

  const glowRadius = radius * (2.1 + Math.sin(phase * 1.8) * 0.22);
  if (kind === 'beacon') {
    drawGlow(
      ctx,
      0,
      0,
      glowRadius,
      'beacon',
      'rgba(167, 243, 208, 0.95)',
      'rgba(16, 185, 129, 0.4)',
      'rgba(16, 185, 129, 0)'
    );
  } else {
    drawGlow(
      ctx,
      0,
      0,
      glowRadius,
      'lantern',
      'rgba(254, 240, 138, 0.95)',
      'rgba(245, 158, 11, 0.42)',
      'rgba(245, 158, 11, 0)'
    );
  }

  if (kind === 'beacon') {
    // Fellowship Beacon — Emerald Diamond Shield + Cross
    ctx.fillStyle = '#064e3b';
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(13, 0);
    ctx.lineTo(0, 14);
    ctx.lineTo(-13, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#ecfdf5';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(5, 0);
    ctx.moveTo(0, -5);
    ctx.lineTo(0, 5);
    ctx.stroke();
  } else {
    // Anchor Lantern — Floating Brass River Lantern
    ctx.fillStyle = '#451a03';
    ctx.strokeStyle = '#fcd34d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-8, -10, 16, 18, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, -1, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.lineTo(10, -10);
    ctx.moveTo(-9, 8);
    ctx.lineTo(9, 8);
    ctx.stroke();
  }

  ctx.restore();
}

function drawHazard(
  ctx: CanvasRenderingContext2D,
  h: SteadfastSim['hazards'][number],
  elapsed: number
): void {
  ctx.save();

  if (h.state === 'ko') {
    const alpha = Math.max(0, h.koTimer / 0.34);
    ctx.globalAlpha = alpha;
    ctx.translate(h.x, h.y);
    ctx.scale(1 + (1 - alpha) * 0.55, 1 + (1 - alpha) * 0.55);
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, h.radius * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (h.state === 'telegraph') {
    const ratio = 1 - Math.max(0, h.telegraphTimer / h.telegraphDuration);
    const pulse = 0.45 + Math.sin(elapsed * 22) * 0.22;

    if (h.kind === 'crosswind') {
      // Horizontal lane sight-line telegraph across river
      ctx.strokeStyle = `rgba(251, 146, 60, ${0.28 + ratio * 0.45})`;
      ctx.lineWidth = 2 + ratio * 2;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.moveTo(40, h.laneY);
      ctx.lineTo(WORLD_WIDTH - 40, h.laneY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Right-side chevron warning badge
      ctx.translate(WORLD_WIDTH - 46, h.laneY);
      ctx.fillStyle = `rgba(234, 88, 12, ${0.35 + pulse * 0.4})`;
      ctx.strokeStyle = '#fdba74';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(8, -14);
      ctx.lineTo(8, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Eddy & Squall ground target ring windup
    ctx.translate(h.x, h.y);
    ctx.strokeStyle =
      h.kind === 'eddy'
        ? `rgba(248, 113, 113, ${0.35 + ratio * 0.55})`
        : `rgba(192, 132, 252, ${0.35 + ratio * 0.55})`;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, h.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Shrinking inner lock ring
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(6, h.radius * (1 - ratio * 0.72)), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(254, 215, 170, ${0.4 + pulse * 0.4})`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Active Hazards
  ctx.translate(h.x, h.y);
  const flash = h.hitFlashTimer > 0;

  if (h.kind === 'eddy') {
    // Trigger Eddy — Crimson Spiral Whirlpool
    ctx.rotate(h.orbitPhase);
    drawGlow(
      ctx,
      0,
      0,
      h.radius,
      flash ? 'flash' : 'eddy',
      flash ? 'rgba(255,255,255,0.9)' : 'rgba(153, 27, 27, 0.85)',
      'rgba(239, 68, 68, 0.42)',
      'rgba(239, 68, 68, 0)'
    );

    ctx.strokeStyle = flash ? '#ffffff' : '#fca5a5';
    ctx.lineWidth = 2.6;
    for (let arm = 0; arm < 3; arm++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * arm) / 3);
      ctx.beginPath();
      ctx.arc(8, 0, h.radius * 0.52, 0.2, Math.PI * 1.15);
      ctx.stroke();
      ctx.restore();
    }
  } else if (h.kind === 'crosswind') {
    // Crosswind Surge — Amber-Orange Sharp Wave Crest
    ctx.fillStyle = flash ? '#ffffff' : '#9a3412';
    ctx.strokeStyle = '#fdba74';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-h.radius * 1.25, 0);
    ctx.quadraticCurveTo(0, -h.radius * 0.95, h.radius * 1.1, -h.radius * 0.45);
    ctx.lineTo(h.radius * 0.65, 0);
    ctx.lineTo(h.radius * 1.1, h.radius * 0.45);
    ctx.quadraticCurveTo(0, h.radius * 0.95, -h.radius * 1.25, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wake foam trail
    ctx.strokeStyle = 'rgba(253, 186, 116, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(h.radius * 0.9, -6);
    ctx.lineTo(h.radius * 2.1, -10);
    ctx.moveTo(h.radius * 0.9, 6);
    ctx.lineTo(h.radius * 2.1, 10);
    ctx.stroke();
  } else {
    // Drift Fog Squall — Violet-Indigo Storm Cloud Ring (Weaves & Flanks)
    drawGlow(
      ctx,
      0,
      0,
      h.radius * 1.25,
      flash ? 'flash' : 'squall',
      flash ? 'rgba(255,255,255,0.95)' : 'rgba(88, 28, 135, 0.92)',
      'rgba(168, 85, 247, 0.55)',
      'rgba(168, 85, 247, 0)'
    );

    ctx.strokeStyle = '#e9d5ff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(0, -18);
    ctx.lineTo(18, 0);
    ctx.lineTo(0, 18);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = '#f3e8ff';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawPlayerVessel(ctx: CanvasRenderingContext2D, sim: SteadfastSim): void {
  const p = sim.player;
  ctx.save();
  ctx.translate(p.x, p.y);

  // V-shaped water wake synced to movement distance
  const wakePhase = Math.sin(p.distanceTraveled * 0.06 + sim.elapsed * 4) * 3;
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-22, -5);
  ctx.lineTo(-56, -18 + wakePhase);
  ctx.moveTo(-22, 5);
  ctx.lineTo(-56, 18 - wakePhase);
  ctx.stroke();

  // Warm bow lantern illumination pool
  drawGlow(
    ctx,
    18,
    0,
    58,
    'bowLantern',
    'rgba(254, 240, 138, 0.72)',
    'rgba(245, 158, 11, 0.25)',
    'rgba(245, 158, 11, 0)'
  );

  // Invulnerability ring shimmer
  if (p.invulnTimer > 0 && sim.phase === 'PLAYING') {
    const blink = 0.35 + Math.sin(sim.elapsed * 22) * 0.25;
    ctx.strokeStyle = `rgba(125, 211, 252, ${blink})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius + 11, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.rotate(p.facingAngle);
  ctx.scale(p.scaleX, p.scaleY);

  const isHit = p.hitFlashTimer > 0;

  // Wooden Lantern Skiff Hull (Dark silhouette + interior timber ribs + warm bow highlight)
  ctx.fillStyle = isHit ? '#ffffff' : '#1e130c';
  ctx.strokeStyle = isHit ? '#ffffff' : '#d9a54c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(28, 0);
  ctx.quadraticCurveTo(14, -15, -22, -12);
  ctx.lineTo(-26, 0);
  ctx.lineTo(-22, 12);
  ctx.quadraticCurveTo(14, 15, 28, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!isHit) {
    // Inner timber ribs
    ctx.strokeStyle = '#784824';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-12, -9);
    ctx.lineTo(-12, 9);
    ctx.moveTo(0, -10);
    ctx.lineTo(0, 10);
    ctx.moveTo(10, -8);
    ctx.lineTo(10, 8);
    ctx.stroke();

    // Cloaked Steadfast Helmsman silhouette
    ctx.fillStyle = '#0f2938';
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(-6, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing Bow Lantern
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(19, 0, 4.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
