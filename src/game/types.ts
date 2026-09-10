// Core simulation types — deliberately free of any UI / React dependency.

export type Resource =
  | 'energy'
  | 'materials'
  | 'knowledge'
  | 'trust'
  | 'ecology'
  | 'wellbeing';

export const RESOURCES: Resource[] = [
  'energy',
  'materials',
  'knowledge',
  'trust',
  'ecology',
  'wellbeing',
];

export type Lang = 'en' | 'zh';

/** A bilingual string. */
export interface L<T = string> {
  en: T;
  zh: T;
}

export type AdvisorId = 'ge' | 'su' | 'yu' | 'feng' | 'hun';

export interface Advisor {
  id: AdvisorId;
  name: L;
  element: L;
  role: L;
  color: string;
  /** symbol used on the map figure */
  glyph: string;
}

export type ScenarioId = 'island' | 'desert' | 'nomad';

export interface Scenario {
  id: ScenarioId;
  name: L;
  tagline: L;
  strengths: L[];
  difficulty: L;
  invite: L;
  initial: Record<Resource, number>;
  modifiers: Partial<
    Record<
      | 'energyGain'
      | 'materialGain'
      | 'knowledgeGain'
      | 'trustGain'
      | 'wellbeingGain'
      | 'costMult'
      | 'upkeepMult',
      number
    >
  >;
  scene: 'island' | 'desert' | 'nomad';
}

export interface PendingEffect {
  resource: Resource;
  /** amount applied each turn while active */
  perTurn: number;
  turnsLeft: number;
  reason: L;
}

export interface HistoryEntry {
  turn: number;
  kind: 'action' | 'event';
  id: string;
  label: L;
  /** net change to the six values caused by this entry */
  deltas: Partial<Record<Resource, number>>;
  /** one-line causal explanation */
  note: L;
}

export interface ActionDef {
  id: string;
  name: L;
  desc: L;
  /** immediate cost — energy/materials are real prerequisites */
  cost: Partial<Record<Resource, number>>;
  /** immediate effect (positive = gain) */
  effect: Partial<Record<Resource, number>>;
  /** delayed multi-turn effects */
  pending?: PendingEffect[];
  /** building added by this action (buildings are built once) */
  building?: string;
  advisor: AdvisorId;
  /** the proposing advisor's opinion */
  opinion: L;
  /** one-line causal explanation shown after choosing */
  note: L;
  condition?: (s: GameState) => boolean;
  /** never shown in the normal 3 — only injected as a recovery move */
  alwaysAvailable?: boolean;
  /** event-injected choice (shown with a marker) */
  special?: boolean;
}

export interface GameEvent {
  id: string;
  name: L;
  desc: L;
  effect?: Partial<Record<Resource, number>>;
  /** inject this action into the current turn's choices */
  pendingAction?: string;
  setDegraded?: boolean;
  note: L;
}

export interface GameState {
  turn: number;
  scenarioId: ScenarioId;
  seed: number;
  rngState: number;
  energy: number;
  materials: number;
  knowledge: number;
  trust: number;
  ecology: number;
  wellbeing: number;
  buildings: string[];
  pending: PendingEffect[];
  degraded: boolean;
  history: HistoryEntry[];
  ended: boolean;
  worldName?: string;
}

export interface TurnSnapshot {
  actions: string[];
  event: GameEvent | null;
  /** net change this turn from settlement/upkeep/event (not the player's action) */
  deltas: Partial<Record<Resource, number>>;
  /** explanation lines for the settlement phase */
  settlement: L[];
}

export type Screen = 'start' | 'game' | 'ending';
