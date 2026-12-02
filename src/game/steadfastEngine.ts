export type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER' | 'VICTORY';

export type HazardKind = 'eddy' | 'crosswind' | 'squall';
export type HazardState = 'telegraph' | 'active' | 'ko';

export interface PlayerVessel {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  anchors: number;
  maxAnchors: number;
  invulnTimer: number;
  hitFlashTimer: number;
  scaleX: number;
  scaleY: number;
  facingAngle: number;
  distanceTraveled: number;
}

export interface BreathPulseState {
  cooldown: number;
  maxCooldown: number;
  activeTimer: number;
  activeDuration: number;
  radius: number;
  maxRadius: number;
  originX: number;
  originY: number;
  bufferTimer: number;
}

export interface HazardEntity {
  id: number;
  kind: HazardKind;
  state: HazardState;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  telegraphTimer: number;
  telegraphDuration: number;
  lifeTimer: number;
  koTimer: number;
  orbitPhase: number;
  laneY: number;
  hitFlashTimer: number;
}

export interface CollectibleEntity {
  id: number;
  kind: 'lantern' | 'beacon';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  bobPhase: number;
}

export interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface InputState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  pulseJustPressed: boolean;
  pointerActive: boolean;
  pointerX: number;
  pointerY: number;
}

export interface SimEvents {
  pickedLantern: boolean;
  pickedBeacon: boolean;
  pulseFired: boolean;
  hazardTelegraphed: boolean;
  hazardBroken: boolean;
  playerHit: boolean;
  milestoneReached: number | null;
  phaseChanged: GamePhase | null;
}

export interface RunSummarySnapshot {
  outcome: 'VICTORY' | 'GAME_OVER';
  score: number;
  lanterns: number;
  hazardsCalmed: number;
  milestoneIndex: number;
  milestoneLabel: string;
  elapsedSeconds: number;
  anchorsRemaining: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  score: number;
  anchors: number;
  maxAnchors: number;
  streak: number;
  lanterns: number;
  hazardsCalmed: number;
  milestoneIndex: number;
  milestoneLabel: string;
  progressRatio: number;
  pulseCooldownRatio: number;
  pulseReady: boolean;
  bannerText: string | null;
  runSummary: RunSummarySnapshot | null;
}

export const WORLD_WIDTH = 1200;
export const WORLD_HEIGHT = 720;
export const MAX_PARTICLES = 128;
export const GOAL_DISTANCE = 4800;
export const MAX_CONCURRENT_TELEGRAPHS = 4;

export const MILESTONES = [
  { threshold: 0, label: 'Night Channel' },
  { threshold: 1200, label: '30-Day Buoy' },
  { threshold: 2400, label: '60-Day Bend' },
  { threshold: 3600, label: '90-Day Reach' },
  { threshold: GOAL_DISTANCE, label: 'Dry Ground Harbor' },
] as const;

export interface SteadfastSim {
  phase: GamePhase;
  elapsed: number;
  distance: number;
  score: number;
  streak: number;
  lanternsCollected: number;
  hazardsCalmed: number;
  milestoneIndex: number;
  bannerText: string | null;
  bannerTimer: number;
  hitstopTimer: number;
  defeatDelayTimer: number;
  trauma: number;
  shakeOffsetX: number;
  shakeOffsetY: number;
  spawnHazardTimer: number;
  spawnCollectibleTimer: number;
  nextEntityId: number;
  particleCursor: number;
  riverScroll: number;
  player: PlayerVessel;
  pulse: BreathPulseState;
  hazards: HazardEntity[];
  collectibles: CollectibleEntity[];
  particles: PooledParticle[];
  runSummary: RunSummarySnapshot | null;
}

function createParticlePool(): PooledParticle[] {
  const pool: PooledParticle[] = new Array(MAX_PARTICLES);
  for (let i = 0; i < MAX_PARTICLES; i++) {
    pool[i] = {
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 3,
      life: 0,
      maxLife: 0.4,
      color: '#f59e0b',
    };
  }
  return pool;
}

export function createInitialSim(phase: GamePhase = 'TITLE_MENU'): SteadfastSim {
  return {
    phase,
    elapsed: 0,
    distance: 0,
    score: 0,
    streak: 0,
    lanternsCollected: 0,
    hazardsCalmed: 0,
    milestoneIndex: 0,
    bannerText: null,
    bannerTimer: 0,
    hitstopTimer: 0,
    defeatDelayTimer: 0,
    trauma: 0,
    shakeOffsetX: 0,
    shakeOffsetY: 0,
    spawnHazardTimer: 2.1,
    spawnCollectibleTimer: 0.75,
    nextEntityId: 1,
    particleCursor: 0,
    riverScroll: 0,
    player: {
      x: WORLD_WIDTH * 0.24,
      y: WORLD_HEIGHT * 0.5,
      vx: 0,
      vy: 0,
      radius: 22,
      anchors: 3,
      maxAnchors: 3,
      invulnTimer: 1.5,
      hitFlashTimer: 0,
      scaleX: 1,
      scaleY: 1,
      facingAngle: 0,
      distanceTraveled: 0,
    },
    pulse: {
      cooldown: 0,
      maxCooldown: 3.8,
      activeTimer: 0,
      activeDuration: 0.48,
      radius: 0,
      maxRadius: 215,
      originX: WORLD_WIDTH * 0.24,
      originY: WORLD_HEIGHT * 0.5,
      bufferTimer: 0,
    },
    hazards: [],
    collectibles: [
      {
        id: 9001,
        kind: 'lantern',
        x: WORLD_WIDTH * 0.62,
        y: WORLD_HEIGHT * 0.5,
        vx: -118,
        vy: 0,
        radius: 17,
        bobPhase: 0.4,
      },
      {
        id: 9002,
        kind: 'lantern',
        x: WORLD_WIDTH * 0.82,
        y: WORLD_HEIGHT * 0.36,
        vx: -118,
        vy: 0,
        radius: 17,
        bobPhase: 1.9,
      },
    ],
    particles: createParticlePool(),
    runSummary: null,
  };
}

export function spawnParticles(
  sim: SteadfastSim,
  x: number,
  y: number,
  count: number,
  color: string,
  speedMin = 40,
  speedMax = 175
): void {
  for (let i = 0; i < count; i++) {
    const p = sim.particles[sim.particleCursor];
    sim.particleCursor = (sim.particleCursor + 1) % MAX_PARTICLES;
    const angle = (Math.PI * 2 * i) / Math.max(1, count) + (Math.random() - 0.5) * 0.65;
    const speed = speedMin + Math.random() * (speedMax - speedMin);
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = Math.cos(angle) * speed;
    p.vy = Math.sin(angle) * speed;
    p.size = 2.4 + Math.random() * 3.8;
    p.maxLife = 0.26 + Math.random() * 0.34;
    p.life = p.maxLife;
    p.color = color;
  }
}

export function getDifficultyKnobs(elapsed: number) {
  // Approachable first 12 seconds, then scales across 3 independent knobs
  const progress = Math.min(1, Math.max(0, (elapsed - 6) / 72));
  return {
    hazardInterval: 2.05 - progress * 1.05,
    speedMultiplier: 1 + progress * 0.48,
    maxHazards: Math.round(4 + progress * 5),
    allowCrosswind: elapsed >= 7,
    allowSquall: elapsed >= 13,
  };
}

export function createHazard(sim: SteadfastSim, kind: HazardKind, rng = Math.random): HazardEntity {
  const id = sim.nextEntityId++;
  const knobs = getDifficultyKnobs(sim.elapsed);
  const safeTop = 92;
  const safeBottom = WORLD_HEIGHT - 92;

  if (kind === 'eddy') {
    // Area-denial whirlpool telegraphing in ahead of the skiff
    const targetX = Math.min(
      WORLD_WIDTH - 130,
      Math.max(260, sim.player.x + 210 + rng() * 360)
    );
    const targetY = safeTop + rng() * (safeBottom - safeTop);
    return {
      id,
      kind: 'eddy',
      state: 'telegraph',
      x: targetX,
      y: targetY,
      vx: -52 * knobs.speedMultiplier,
      vy: 0,
      radius: 42,
      telegraphDuration: 0.72,
      telegraphTimer: 0.72,
      lifeTimer: 3.1,
      koTimer: 0,
      orbitPhase: rng() * Math.PI * 2,
      laneY: targetY,
      hitFlashTimer: 0,
    };
  }

  if (kind === 'crosswind') {
    // Fast horizontal current wave with full lane sight-line telegraph
    const laneY = Math.min(
      safeBottom - 20,
      Math.max(safeTop + 20, sim.player.y + (rng() - 0.5) * 260)
    );
    return {
      id,
      kind: 'crosswind',
      state: 'telegraph',
      x: WORLD_WIDTH - 54,
      y: laneY,
      vx: -430 * knobs.speedMultiplier,
      vy: 0,
      radius: 26,
      telegraphDuration: 0.65,
      telegraphTimer: 0.65,
      lifeTimer: 4.2,
      koTimer: 0,
      orbitPhase: 0,
      laneY,
      hitFlashTimer: 0,
    };
  }

  // 'squall': flanking/weaving storm eddy that arcs toward the player's flank
  const spawnY = safeTop + rng() * (safeBottom - safeTop);
  return {
    id,
    kind: 'squall',
    state: 'telegraph',
    x: WORLD_WIDTH - 36,
    y: spawnY,
    vx: -175 * knobs.speedMultiplier,
    vy: 0,
    radius: 28,
    telegraphDuration: 0.5,
    telegraphTimer: 0.5,
    lifeTimer: 7.5,
    koTimer: 0,
    orbitPhase: rng() * Math.PI * 2,
    laneY: spawnY,
    hitFlashTimer: 0,
  };
}

export function triggerBreathPulse(sim: SteadfastSim): boolean {
  if (sim.pulse.cooldown > 0) return false;
  sim.pulse.cooldown = sim.pulse.maxCooldown;
  sim.pulse.activeTimer = sim.pulse.activeDuration;
  sim.pulse.radius = 28;
  sim.pulse.originX = sim.player.x;
  sim.pulse.originY = sim.player.y;
  sim.pulse.bufferTimer = 0;
  sim.player.scaleX = 1.24;
  sim.player.scaleY = 0.8;
  sim.trauma = Math.min(1, sim.trauma + 0.24);
  spawnParticles(sim, sim.player.x, sim.player.y, 14, '#38bdf8', 95, 230);
  return true;
}

export function buildHudSnapshot(sim: SteadfastSim): HudSnapshot {
  const progressRatio = Math.min(1, Math.max(0, sim.distance / GOAL_DISTANCE));
  const cooldownRatio =
    sim.pulse.maxCooldown > 0
      ? Math.max(0, Math.min(1, 1 - sim.pulse.cooldown / sim.pulse.maxCooldown))
      : 1;
  return {
    phase: sim.phase,
    score: Math.round(sim.score),
    anchors: sim.player.anchors,
    maxAnchors: sim.player.maxAnchors,
    streak: sim.streak,
    lanterns: sim.lanternsCollected,
    hazardsCalmed: sim.hazardsCalmed,
    milestoneIndex: sim.milestoneIndex,
    milestoneLabel: MILESTONES[sim.milestoneIndex]?.label ?? 'Night Channel',
    progressRatio,
    pulseCooldownRatio: cooldownRatio,
    pulseReady: sim.pulse.cooldown <= 0.01,
    bannerText: sim.bannerTimer > 0 ? sim.bannerText : null,
    runSummary: sim.runSummary,
  };
}

export function stepSim(
  sim: SteadfastSim,
  rawDt: number,
  input: InputState,
  rng = Math.random
): SimEvents {
  const events: SimEvents = {
    pickedLantern: false,
    pickedBeacon: false,
    pulseFired: false,
    hazardTelegraphed: false,
    hazardBroken: false,
    playerHit: false,
    milestoneReached: null,
    phaseChanged: null,
  };

  // Clamp delta time so tab switches never tunnel entities
  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  if (sim.phase !== 'PLAYING' || dt <= 0) {
    return events;
  }

  // Real-time visual juice continues ticking during hitstop
  if (sim.player.hitFlashTimer > 0) {
    sim.player.hitFlashTimer = Math.max(0, sim.player.hitFlashTimer - dt);
  }
  if (sim.trauma > 0) {
    sim.trauma = Math.max(0, sim.trauma - dt * 1.9);
    const mag = sim.trauma * sim.trauma * 15;
    sim.shakeOffsetX = (rng() * 2 - 1) * mag;
    sim.shakeOffsetY = (rng() * 2 - 1) * mag;
  } else {
    sim.shakeOffsetX = 0;
    sim.shakeOffsetY = 0;
  }

  // Update pooled particles in real-time dt
  for (let i = 0; i < MAX_PARTICLES; i++) {
    const p = sim.particles[i];
    if (!p.active) continue;
    p.life -= dt;
    if (p.life <= 0) {
      p.active = false;
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.pow(0.22, dt);
    p.vy *= Math.pow(0.22, dt);
  }

  // Buffer Breath Pulse slightly early (120ms input buffer)
  if (input.pulseJustPressed) {
    sim.pulse.bufferTimer = 0.12;
  } else if (sim.pulse.bufferTimer > 0) {
    sim.pulse.bufferTimer = Math.max(0, sim.pulse.bufferTimer - dt);
  }

  // Defeat beat delay (0.45s dramatic final beat before GAME_OVER modal)
  if (sim.defeatDelayTimer > 0) {
    sim.defeatDelayTimer -= dt;
    if (sim.defeatDelayTimer <= 0) {
      sim.phase = 'GAME_OVER';
      sim.runSummary = {
        outcome: 'GAME_OVER',
        score: Math.round(sim.score),
        lanterns: sim.lanternsCollected,
        hazardsCalmed: sim.hazardsCalmed,
        milestoneIndex: sim.milestoneIndex,
        milestoneLabel: MILESTONES[sim.milestoneIndex]?.label ?? 'Night Channel',
        elapsedSeconds: Math.round(sim.elapsed),
        anchorsRemaining: 0,
      };
      events.phaseChanged = 'GAME_OVER';
    }
    return events;
  }

  // Hitstop freezes simulation physics while hit flashes & camera shake play out
  if (sim.hitstopTimer > 0) {
    sim.hitstopTimer = Math.max(0, sim.hitstopTimer - dt);
    return events;
  }

  sim.elapsed += dt;
  const riverSpeed = 88 + Math.min(48, sim.elapsed * 0.55);
  sim.distance += riverSpeed * dt;
  sim.riverScroll += riverSpeed * dt;
  sim.score += dt * 12;

  if (sim.bannerTimer > 0) {
    sim.bannerTimer = Math.max(0, sim.bannerTimer - dt);
  }

  // Milestone progression & Victory condition
  const nextMilestoneIdx = sim.milestoneIndex + 1;
  if (
    nextMilestoneIdx < MILESTONES.length &&
    sim.distance >= MILESTONES[nextMilestoneIdx].threshold
  ) {
    sim.milestoneIndex = nextMilestoneIdx;
    events.milestoneReached = nextMilestoneIdx;
    sim.score += 250;
    sim.bannerText = `${MILESTONES[nextMilestoneIdx].label} Reached`;
    sim.bannerTimer = 2.6;
    spawnParticles(sim, sim.player.x, sim.player.y, 18, '#fbbf24', 70, 210);

    if (sim.distance >= GOAL_DISTANCE) {
      sim.phase = 'VICTORY';
      sim.runSummary = {
        outcome: 'VICTORY',
        score: Math.round(sim.score + sim.player.anchors * 300),
        lanterns: sim.lanternsCollected,
        hazardsCalmed: sim.hazardsCalmed,
        milestoneIndex: MILESTONES.length - 1,
        milestoneLabel: MILESTONES[MILESTONES.length - 1].label,
        elapsedSeconds: Math.round(sim.elapsed),
        anchorsRemaining: sim.player.anchors,
      };
      sim.score = sim.runSummary.score;
      events.phaseChanged = 'VICTORY';
      return events;
    }
  }

  // Player movement (keyboard WASD/Arrows or smooth pointer drag target)
  const player = sim.player;
  if (player.invulnTimer > 0) {
    player.invulnTimer = Math.max(0, player.invulnTimer - dt);
  }

  let moveX = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let moveY = (input.down ? 1 : 0) - (input.up ? 1 : 0);

  if (moveX !== 0 || moveY !== 0) {
    const len = Math.hypot(moveX, moveY);
    moveX /= len;
    moveY /= len;
    const maxSpeed = 355;
    const accel = 1800;
    player.vx += (moveX * maxSpeed - player.vx) * Math.min(1, (accel * dt) / maxSpeed);
    player.vy += (moveY * maxSpeed - player.vy) * Math.min(1, (accel * dt) / maxSpeed);
  } else if (input.pointerActive) {
    const dx = input.pointerX - player.x;
    const dy = input.pointerY - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 8) {
      const speed = Math.min(370, dist * 5.2);
      player.vx = (dx / dist) * speed;
      player.vy = (dy / dist) * speed;
    } else {
      player.vx *= Math.pow(0.05, dt);
      player.vy *= Math.pow(0.05, dt);
    }
  } else {
    player.vx *= Math.pow(0.025, dt);
    player.vy *= Math.pow(0.025, dt);
  }

  const prevX = player.x;
  const prevY = player.y;
  player.x = Math.max(58, Math.min(WORLD_WIDTH - 90, player.x + player.vx * dt));
  player.y = Math.max(66, Math.min(WORLD_HEIGHT - 66, player.y + player.vy * dt));
  player.distanceTraveled += Math.hypot(player.x - prevX, player.y - prevY);

  // Smooth hull tilt & squash-stretch recovery
  const targetAngle = Math.max(-0.34, Math.min(0.34, player.vy / 700));
  player.facingAngle += (targetAngle - player.facingAngle) * Math.min(1, dt * 11);
  player.scaleX += (1 - player.scaleX) * Math.min(1, dt * 12);
  player.scaleY += (1 - player.scaleY) * Math.min(1, dt * 12);

  // Breath Pulse cooldown & buffered activation
  if (sim.pulse.cooldown > 0) {
    sim.pulse.cooldown = Math.max(0, sim.pulse.cooldown - dt);
  }
  if (sim.pulse.bufferTimer > 0 && sim.pulse.cooldown <= 0) {
    if (triggerBreathPulse(sim)) {
      events.pulseFired = true;
    }
  }
  if (sim.pulse.activeTimer > 0) {
    sim.pulse.activeTimer = Math.max(0, sim.pulse.activeTimer - dt);
    const t = 1 - sim.pulse.activeTimer / sim.pulse.activeDuration;
    sim.pulse.radius = 28 + (sim.pulse.maxRadius - 28) * (1 - Math.pow(1 - t, 3));
  } else {
    sim.pulse.radius = 0;
  }

  // Spawn collectibles (Lanterns & occasional Fellowship Beacon when damaged)
  sim.spawnCollectibleTimer -= dt;
  if (sim.spawnCollectibleTimer <= 0 && sim.collectibles.length < 6) {
    const needsHeal = player.anchors < player.maxAnchors && rng() < 0.24;
    sim.collectibles.push({
      id: sim.nextEntityId++,
      kind: needsHeal ? 'beacon' : 'lantern',
      x: WORLD_WIDTH + 30,
      y: 84 + rng() * (WORLD_HEIGHT - 168),
      vx: -(124 + rng() * 38),
      vy: 0,
      radius: needsHeal ? 19 : 17,
      bobPhase: rng() * Math.PI * 2,
    });
    sim.spawnCollectibleTimer = 1.25 + rng() * 0.7;
  }

  // Spawn hazards respecting crowd attack token pool
  const knobs = getDifficultyKnobs(sim.elapsed);
  sim.spawnHazardTimer -= dt;
  const activeTelegraphs = sim.hazards.filter((h) => h.state === 'telegraph').length;
  const activeLivingHazards = sim.hazards.filter((h) => h.state !== 'ko').length;

  if (
    sim.spawnHazardTimer <= 0 &&
    activeLivingHazards < knobs.maxHazards &&
    activeTelegraphs < MAX_CONCURRENT_TELEGRAPHS
  ) {
    const pool: HazardKind[] = ['eddy'];
    if (knobs.allowCrosswind) pool.push('crosswind');
    if (knobs.allowSquall) pool.push('squall');
    const chosen = pool[Math.floor(rng() * pool.length)];
    sim.hazards.push(createHazard(sim, chosen, rng));
    events.hazardTelegraphed = true;
    sim.spawnHazardTimer = knobs.hazardInterval * (0.85 + rng() * 0.35);
  }

  // Update collectibles & pickups
  for (let i = sim.collectibles.length - 1; i >= 0; i--) {
    const c = sim.collectibles[i];
    c.bobPhase += dt * 3.1;
    c.x += c.vx * dt;
    c.y += Math.sin(c.bobPhase) * 24 * dt;

    const dist = Math.hypot(c.x - player.x, c.y - player.y);
    if (dist <= c.radius + player.radius + 6) {
      if (c.kind === 'beacon') {
        player.anchors = Math.min(player.maxAnchors, player.anchors + 1);
        sim.score += 120;
        events.pickedBeacon = true;
        spawnParticles(sim, c.x, c.y, 14, '#34d399', 55, 165);
      } else {
        sim.lanternsCollected += 1;
        sim.streak += 1;
        sim.score += 50 + Math.min(sim.streak, 10) * 10;
        events.pickedLantern = true;
        player.scaleX = 1.12;
        player.scaleY = 0.9;
        spawnParticles(sim, c.x, c.y, 7, '#fbbf24', 45, 145);
      }
      sim.collectibles.splice(i, 1);
      continue;
    }

    if (c.x < -60) {
      sim.collectibles.splice(i, 1);
    }
  }

  // Update hazards across Telegraph -> Active -> KO Dissolve states
  for (let i = sim.hazards.length - 1; i >= 0; i--) {
    const h = sim.hazards[i];
    if (h.hitFlashTimer > 0) {
      h.hitFlashTimer = Math.max(0, h.hitFlashTimer - dt);
    }

    if (h.state === 'ko') {
      h.koTimer -= dt;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.vx *= Math.pow(0.18, dt);
      h.vy *= Math.pow(0.18, dt);
      if (h.koTimer <= 0) {
        sim.hazards.splice(i, 1);
      }
      continue;
    }

    if (h.state === 'telegraph') {
      h.telegraphTimer -= dt;
      if (h.kind === 'eddy') {
        h.x += h.vx * 0.4 * dt;
      }
      if (h.telegraphTimer <= 0) {
        h.state = 'active';
      }
      continue;
    }

    // Active hazard policies (3 distinct movement algorithms!)
    h.lifeTimer -= dt;
    if (h.kind === 'eddy') {
      // Stationary/drifting pulsing whirlpool
      h.x += h.vx * dt;
      h.orbitPhase += dt * 4.5;
    } else if (h.kind === 'crosswind') {
      // Fast straight horizontal surge along telegraphed lane
      h.x += h.vx * dt;
    } else {
      // 'squall': flanking sine-arc weaver that curves toward player's altitude without pure seek
      h.orbitPhase += dt * 2.8;
      const desiredY = player.y + Math.sin(h.orbitPhase) * 95;
      const dy = desiredY - h.y;
      h.vy = Math.max(-135, Math.min(135, dy * 1.45));
      h.x += h.vx * dt;
      h.y += h.vy * dt;
    }

    // Check Breath Pulse deflection / KO dissolve
    if (sim.pulse.activeTimer > 0 && sim.pulse.radius > 0) {
      const pulseDist = Math.hypot(h.x - sim.pulse.originX, h.y - sim.pulse.originY);
      if (pulseDist <= sim.pulse.radius + h.radius) {
        h.state = 'ko';
        h.koTimer = 0.34;
        h.hitFlashTimer = 0.08;
        const pushAngle = Math.atan2(h.y - sim.pulse.originY, h.x - sim.pulse.originX);
        h.vx = Math.cos(pushAngle) * 280;
        h.vy = Math.sin(pushAngle) * 280;
        sim.hazardsCalmed += 1;
        sim.score += 85;
        sim.hitstopTimer = Math.max(sim.hitstopTimer, 0.032);
        sim.trauma = Math.min(1, sim.trauma + 0.16);
        events.hazardBroken = true;
        spawnParticles(sim, h.x, h.y, 16, '#7dd3fc', 70, 210);
        continue;
      }
    }

    // Check player collision (active hazards only!)
    const hitDist = Math.hypot(h.x - player.x, h.y - player.y);
    const effectiveRadius = h.kind === 'eddy' ? h.radius * 0.85 : h.radius * 0.88;
    if (player.invulnTimer <= 0 && hitDist <= effectiveRadius + player.radius * 0.85) {
      player.anchors = Math.max(0, player.anchors - 1);
      player.invulnTimer = 1.45;
      player.hitFlashTimer = 0.14;
      player.scaleX = 0.82;
      player.scaleY = 1.2;
      sim.streak = 0;
      sim.hitstopTimer = 0.06;
      sim.trauma = Math.min(1, sim.trauma + 0.62);
      const knockAngle = Math.atan2(player.y - h.y, player.x - h.x);
      player.vx = Math.cos(knockAngle) * 260;
      player.vy = Math.sin(knockAngle) * 260;
      h.state = 'ko';
      h.koTimer = 0.28;
      h.hitFlashTimer = 0.08;
      events.playerHit = true;
      spawnParticles(sim, player.x, player.y, 20, '#f97316', 80, 240);

      if (player.anchors <= 0) {
        sim.defeatDelayTimer = 0.45;
      }
      continue;
    }

    if (h.lifeTimer <= 0 || h.x < -110 || h.y < -90 || h.y > WORLD_HEIGHT + 90) {
      sim.hazards.splice(i, 1);
    }
  }

  return events;
}
