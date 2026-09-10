// Pure simulation engine. No UI, no React. Every function clones its input
// and returns a new state, so the same seed + same choices reproduce exactly.

import { ACTIONS, ACTION_MAP, BUILDING_PASSIVE, BUILDING_NAMES } from './actions';
import { EVENTS, EVENT_TURNS, eventWeights } from './events';
import { makeRng, shuffle, weightedPick, type Rng } from './rng';
import { SCENARIOS } from './scenarios';
import type {
  GameEvent,
  GameState,
  HistoryEntry,
  L,
  Resource,
  ScenarioId,
  TurnSnapshot,
} from './types';

export const MAX_TURN = 12;
const CLAMP = { lo: 0, hi: 100 };

const BASE_PASSIVE: Partial<Record<Resource, number>> = { energy: 2, materials: 2 };

// ---------------------------------------------------------------------------
// helpers

function cloneState(s: GameState): GameState {
  return JSON.parse(JSON.stringify(s));
}

function clamp(v: number): number {
  return Math.min(CLAMP.hi, Math.max(CLAMP.lo, v));
}

type GainModKey =
  | 'energyGain'
  | 'materialGain'
  | 'knowledgeGain'
  | 'trustGain'
  | 'wellbeingGain';

function gainMultiplier(s: GameState, r: Resource): number {
  const map: Partial<Record<Resource, GainModKey>> = {
    energy: 'energyGain',
    materials: 'materialGain',
    knowledge: 'knowledgeGain',
    trust: 'trustGain',
    wellbeing: 'wellbeingGain',
  };
  const key = map[r];
  if (key) {
    const v = SCENARIOS[s.scenarioId].modifiers[key];
    if (v) return v;
  }
  return 1;
}

/** scale positive amounts by the scenario gain modifier */
function gain(s: GameState, r: Resource, amount: number): number {
  return amount <= 0 ? amount : amount * gainMultiplier(s, r);
}

export function costOf(s: GameState, r: Resource, amount: number): number {
  if (amount <= 0) return 0;
  if (r !== 'energy' && r !== 'materials') return amount;
  const m = SCENARIOS[s.scenarioId].modifiers.costMult ?? 1;
  return Math.round(amount * m);
}

function applyDelta(
  s: GameState,
  r: Resource,
  amount: number,
  deltas: Partial<Record<Resource, number>>
): void {
  const before = s[r];
  s[r] = clamp(before + amount);
  const actual = s[r] - before;
  if (actual !== 0) deltas[r] = (deltas[r] ?? 0) + actual;
}

function applyGain(
  s: GameState,
  r: Resource,
  amount: number,
  deltas: Partial<Record<Resource, number>>
): void {
  applyDelta(s, r, gain(s, r, amount), deltas);
}

export function affordable(s: GameState, actionId: string): boolean {
  const a = ACTION_MAP[actionId];
  const e = costOf(s, 'energy', a.cost.energy ?? 0);
  const m = costOf(s, 'materials', a.cost.materials ?? 0);
  return s.energy >= e && s.materials >= m;
}

// ---------------------------------------------------------------------------
// new game

export function newGame(scenarioId: ScenarioId, seed?: number): GameState {
  const sc = SCENARIOS[scenarioId];
  const s: GameState = {
    turn: 1,
    scenarioId,
    seed: seed ?? (Date.now() % 100000),
    rngState: seed ?? (Date.now() % 100000),
    ...sc.initial,
    buildings: [],
    pending: [],
    degraded: false,
    history: [],
    ended: false,
  };
  s.rngState = s.seed;
  return s;
}

// ---------------------------------------------------------------------------
// turn settlement (runs before the player chooses, skipped on turn 1)

function applyPending(s: GameState, settlement: L[]): void {
  const kept = [];
  for (const p of s.pending) {
    if (p.turnsLeft > 0) {
      const d: Partial<Record<Resource, number>> = {};
      applyGain(s, p.resource, p.perTurn, d);
      const actual = d[p.resource] ?? 0;
      if (actual !== 0) {
        settlement.push({
          en: `${p.reason.en}: ${p.resource} ${actual > 0 ? '+' : ''}${Math.round(actual)}`,
          zh: `${p.reason.zh}：${p.resource} ${actual > 0 ? '+' : ''}${Math.round(actual)}`,
        });
      }
      if (p.turnsLeft - 1 > 0) kept.push({ ...p, turnsLeft: p.turnsLeft - 1 });
    }
  }
  s.pending = kept;
}

function applyPassive(s: GameState, deltas: Partial<Record<Resource, number>>, settlement: L[]): void {
  const net: Partial<Record<Resource, number>> = { ...BASE_PASSIVE };
  for (const b of s.buildings) {
    const p = BUILDING_PASSIVE[b];
    for (const r in p) {
      if (p[r as Resource] !== undefined) {
        net[r as Resource] = (net[r as Resource] ?? 0) + (p[r as Resource] as number);
      }
    }
  }
  const names: string[] = [];
  for (const r in net) {
    const raw = net[r as Resource] as number;
    const scaled = gain(s, r as Resource, raw);
    applyDelta(s, r as Resource, scaled, deltas);
    if (raw !== 0) {
      names.push(`${r} ${scaled > 0 ? '+' : ''}${Math.round(scaled)}`);
    }
  }
  if (names.length) {
    settlement.push({
      en: `Facilities running: ${names.join(', ')}`,
      zh: `设施运转：${names.join('，')}`,
    });
  }
}

function applyUpkeep(s: GameState, deltas: Partial<Record<Resource, number>>, settlement: L[]): void {
  const n = s.buildings.length;
  if (n < 3) return;
  const m = SCENARIOS[s.scenarioId].modifiers.upkeepMult ?? 1;
  const upkeep = Math.round((n - 1) * m);
  if (s.materials >= upkeep) {
    applyDelta(s, 'materials', -upkeep, deltas);
    settlement.push({
      en: `Maintenance of ${n} facilities`,
      zh: `维护 ${n} 处设施`,
    });
  } else {
    applyDelta(s, 'materials', -s.materials, deltas); // drain what's left
    applyDelta(s, 'trust', -3, deltas);
    settlement.push({
      en: 'Facilities go unmaintained — trust dips',
      zh: '设施无力维护——信任下降',
    });
  }
}

function applyDrift(s: GameState, deltas: Partial<Record<Resource, number>>, settlement: L[]): void {
  let w = 0;
  const reasons: string[] = [];
  if (s.energy < 15) {
    w -= 2;
    reasons.push('energy');
  }
  if (s.trust < 20) {
    w -= 2;
    reasons.push('trust');
  }
  if (s.ecology < 20) {
    w -= 1;
    reasons.push('ecology');
  }
  if (w !== 0) {
    applyDelta(s, 'wellbeing', w, deltas);
    settlement.push({
      en: `Strain from low ${reasons.join(', ')}`,
      zh: `因 ${reasons.join('、')} 过低而承压`,
    });
  }
}

// ---------------------------------------------------------------------------
// events

function rollEvent(s: GameState, rng: Rng): GameEvent | null {
  if (!EVENT_TURNS.includes(s.turn)) return null;
  const used = new Set(s.history.filter((h) => h.kind === 'event').map((h) => h.id));
  const available = EVENTS.filter((e) => !used.has(e.id));
  if (available.length === 0) return null;
  const weights = eventWeights(s.scenarioId);
  return weightedPick(
    rng,
    available,
    available.map((e) => weights[e.id] ?? 1)
  );
}

function applyEvent(
  s: GameState,
  event: GameEvent,
  rng: Rng,
  snapshot: TurnSnapshot
): void {
  let eff = event.effect;
  let note = event.note;
  if (event.id === 'environment_shift') {
    const good = rng.next() < 0.5;
    eff = good ? { ecology: 5, energy: 4 } : { ecology: -4, energy: -6 };
    note = good
      ? { en: 'The weather turns mild, easing the strain.', zh: '天气转好，压力随之减轻。' }
      : { en: 'The weather turns harsh, taxing the settlement.', zh: '天气转坏，聚落饱受考验。' };
  }
  const deltas: Partial<Record<Resource, number>> = {};
  if (eff) {
    for (const r in eff) {
      applyDelta(s, r as Resource, eff[r as Resource] as number, deltas);
    }
  }
  if (event.setDegraded) s.degraded = true;
  s.history.push({
    turn: s.turn,
    kind: 'event',
    id: event.id,
    label: event.name,
    deltas,
    note,
  });
  snapshot.event = event;
}

// ---------------------------------------------------------------------------
// action selection

function pickActions(s: GameState, event: GameEvent | null, rng: Rng): string[] {
  const pool = ACTIONS.filter(
    (a) => !a.alwaysAvailable && !a.special && (a.condition ? a.condition(s) : true)
  );
  const chosen = shuffle(rng, pool)
    .slice(0, 3)
    .map((a) => a.id);
  if (event?.pendingAction) {
    chosen[1] = event.pendingAction;
  }
  if (!chosen.some((id) => affordable(s, id))) {
    chosen[2] = 'emergency_gather';
  }
  return chosen;
}

// ---------------------------------------------------------------------------
// action application

function applyAction(
  s: GameState,
  actionId: string,
  rng: Rng
): Partial<Record<Resource, number>> {
  const a = ACTION_MAP[actionId];
  const deltas: Partial<Record<Resource, number>> = {};
  for (const r in a.cost) {
    applyDelta(s, r as Resource, -costOf(s, r as Resource, a.cost[r as Resource] as number), deltas);
  }
  for (const r in a.effect) {
    applyGain(s, r as Resource, a.effect[r as Resource] as number, deltas);
  }
  if (a.building && !s.buildings.includes(a.building)) {
    s.buildings.push(a.building);
  }
  if (a.pending) {
    for (const p of a.pending) s.pending.push({ ...p });
  }
  if (actionId === 'explore') {
    const roll = rng.next();
    if (roll < 0.4) applyGain(s, 'materials', 6, deltas);
    else if (roll < 0.7) applyGain(s, 'trust', 4, deltas);
    else applyGain(s, 'knowledge', 4, deltas);
  }
  if (actionId === 'repair' && s.degraded) {
    applyDelta(s, 'energy', 8, deltas);
    s.degraded = false;
  }
  return deltas;
}

// ---------------------------------------------------------------------------
// public entry points

export interface TurnResult {
  state: GameState;
  snapshot: TurnSnapshot | null;
}

export function beginTurn(state: GameState): TurnResult {
  const s = cloneState(state);
  const snapshot: TurnSnapshot = { actions: [], event: null, deltas: {}, settlement: [] };
  const rng = makeRng(s.rngState);

  if (s.turn > 1) {
    applyPending(s, snapshot.settlement);
    applyPassive(s, snapshot.deltas, snapshot.settlement);
    applyUpkeep(s, snapshot.deltas, snapshot.settlement);
    applyDrift(s, snapshot.deltas, snapshot.settlement);
  }

  const event = rollEvent(s, rng);
  if (event) applyEvent(s, event, rng, snapshot);

  s.rngState = rng.state();
  snapshot.actions = pickActions(s, event, rng);
  s.rngState = rng.state();

  return { state: s, snapshot };
}

export function chooseAction(state: GameState, actionId: string): TurnResult {
  const s = cloneState(state);
  if (!affordable(s, actionId)) {
    // UI should prevent this; defensive no-op keeps invariants intact.
    return beginTurn(s);
  }
  const rng = makeRng(s.rngState);
  const deltas = applyAction(s, actionId, rng);
  const a = ACTION_MAP[actionId];
  s.history.push({
    turn: s.turn,
    kind: 'action',
    id: a.id,
    label: a.name,
    deltas,
    note: a.note,
  });
  s.rngState = rng.state();
  s.turn += 1;
  if (s.turn > MAX_TURN) {
    s.ended = true;
    return { state: s, snapshot: null };
  }
  return beginTurn(s);
}

export function getHistory(s: GameState): HistoryEntry[] {
  return s.history.slice();
}

export function buildingLabel(id: string): L {
  return BUILDING_NAMES[id] ?? { en: id, zh: id };
}
