import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildHudSnapshot,
  createHazard,
  createInitialSim,
  GOAL_DISTANCE,
  stepSim,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type InputState,
} from './steadfastEngine';

const IDLE_INPUT: InputState = {
  up: false,
  down: false,
  left: false,
  right: false,
  pulseJustPressed: false,
  pointerActive: false,
  pointerX: 0,
  pointerY: 0,
};

test('sim survives opening 4 seconds without input and clamps huge dt', () => {
  const sim = createInitialSim('PLAYING');
  // Simulate a huge 2-second tab-switch spike — must be clamped to 0.05s
  stepSim(sim, 2.0, IDLE_INPUT, () => 0.5);
  assert.ok(sim.elapsed <= 0.051, 'dt must be clamped to 0.05s');

  for (let i = 0; i < 80; i++) {
    stepSim(sim, 0.05, IDLE_INPUT, () => 0.5);
  }
  assert.equal(sim.phase, 'PLAYING');
  assert.ok(sim.player.anchors >= 1, 'Player must survive first 4 seconds idle');
});

test('player movement stays clamped inside navigable river channel', () => {
  const sim = createInitialSim('PLAYING');
  for (let i = 0; i < 120; i++) {
    stepSim(sim, 0.05, { ...IDLE_INPUT, up: true, left: true }, () => 0.5);
  }
  assert.ok(sim.player.x >= 58);
  assert.ok(sim.player.y >= 66);

  for (let i = 0; i < 160; i++) {
    stepSim(sim, 0.05, { ...IDLE_INPUT, down: true, right: true }, () => 0.5);
  }
  assert.ok(sim.player.x <= WORLD_WIDTH - 90);
  assert.ok(sim.player.y <= WORLD_HEIGHT - 66);
});

test('Breath Pulse clears active hazards into KO state and enforces cooldown with buffering', () => {
  const sim = createInitialSim('PLAYING');
  const hazard = createHazard(sim, 'squall', () => 0.5);
  hazard.state = 'active';
  hazard.x = sim.player.x + 80;
  hazard.y = sim.player.y;
  sim.hazards = [hazard];

  const ev = stepSim(sim, 0.016, { ...IDLE_INPUT, pulseJustPressed: true }, () => 0.5);
  assert.equal(ev.pulseFired, true);
  assert.ok(sim.pulse.cooldown > 3.0);

  // Attempting to fire immediately during cooldown does not re-trigger
  const ev2 = stepSim(sim, 0.016, { ...IDLE_INPUT, pulseJustPressed: true }, () => 0.5);
  assert.equal(ev2.pulseFired, false);

  // Advance expanding pulse ring (~100ms) so the wave reaches the squall and breaks it
  let brokeHazard = ev.hazardBroken || ev2.hazardBroken;
  for (let i = 0; i < 6 && !brokeHazard; i++) {
    const stepEv = stepSim(sim, 0.02, IDLE_INPUT, () => 0.5);
    if (stepEv.hazardBroken) brokeHazard = true;
  }
  assert.equal(brokeHazard, true);
  assert.equal(hazard.state, 'ko');
  assert.equal(sim.hazardsCalmed, 1);
});

test('active hazard collision deals Anchor damage, sets hitstop, and triggers reachable GAME_OVER', () => {
  const sim = createInitialSim('PLAYING');
  sim.player.anchors = 1;
  sim.player.invulnTimer = 0;

  const h = createHazard(sim, 'crosswind', () => 0.5);
  h.state = 'active';
  h.x = sim.player.x;
  h.y = sim.player.y;
  sim.hazards = [h];

  const hitEv = stepSim(sim, 0.016, IDLE_INPUT, () => 0.5);
  assert.equal(hitEv.playerHit, true);
  assert.equal(sim.player.anchors, 0);
  assert.ok(sim.hitstopTimer > 0, 'Heavy collision must trigger hitstop');
  assert.ok(sim.defeatDelayTimer > 0, 'Defeat delay beat runs before gameover');

  // Advance past defeat beat
  for (let i = 0; i < 15; i++) {
    stepSim(sim, 0.04, IDLE_INPUT, () => 0.5);
  }
  assert.equal(sim.phase, 'GAME_OVER');
  assert.equal(sim.runSummary?.outcome, 'GAME_OVER');
  assert.equal(sim.runSummary?.anchorsRemaining, 0);
});

test('reaching GOAL_DISTANCE transitions cleanly to VICTORY with frozen snapshot', () => {
  const sim = createInitialSim('PLAYING');
  sim.milestoneIndex = 3;
  sim.distance = GOAL_DISTANCE - 1;
  const ev = stepSim(sim, 0.05, IDLE_INPUT, () => 0.5);
  assert.equal(ev.phaseChanged, 'VICTORY');
  assert.equal(sim.phase, 'VICTORY');
  assert.equal(sim.runSummary?.outcome, 'VICTORY');
  assert.equal(sim.runSummary?.milestoneLabel, 'Dry Ground Harbor');

  const hud = buildHudSnapshot(sim);
  assert.equal(hud.phase, 'VICTORY');
  assert.equal(hud.progressRatio, 1);
});

test('collecting lanterns increments streak and beacons restore damaged anchor integrity', () => {
  const sim = createInitialSim('PLAYING');
  sim.player.anchors = 2;
  sim.collectibles = [
    {
      id: 1,
      kind: 'lantern',
      x: sim.player.x,
      y: sim.player.y,
      vx: 0,
      vy: 0,
      radius: 17,
      bobPhase: 0,
    },
    {
      id: 2,
      kind: 'beacon',
      x: sim.player.x + 5,
      y: sim.player.y,
      vx: 0,
      vy: 0,
      radius: 19,
      bobPhase: 0,
    },
  ];
  const ev = stepSim(sim, 0.016, IDLE_INPUT, () => 0.5);
  assert.equal(ev.pickedLantern, true);
  assert.equal(ev.pickedBeacon, true);
  assert.equal(sim.lanternsCollected, 1);
  assert.equal(sim.streak, 1);
  assert.equal(sim.player.anchors, 3);
});
