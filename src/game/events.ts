import type { GameEvent, ScenarioId } from './types';

export const EVENTS: GameEvent[] = [
  {
    id: 'new_member',
    name: { en: 'A Wanderer Arrives', zh: '新成员希望加入' },
    desc: {
      en: 'A traveler stands at the edge of the settlement and asks to stay.',
      zh: '一位旅人站在聚落边缘，请求留下来。',
    },
    pendingAction: 'accept_member',
    note: {
      en: 'The settlement must decide whether to make room for a newcomer.',
      zh: '聚落需要决定，是否为新来者腾出位置。',
    },
  },
  {
    id: 'experiment_breakthrough',
    name: { en: 'An Experiment Breaks Through', zh: '一项实验取得进展' },
    desc: {
      en: 'A long-shot idea finally works, and the lab is buzzing.',
      zh: '一个不被看好的想法终于成功了，实验室一片沸腾。',
    },
    effect: { knowledge: 6, wellbeing: 3 },
    note: { en: 'The breakthrough lifts both knowledge and morale.', zh: '突破同时提升了知识与士气。' },
  },
  {
    id: 'equipment_failure',
    name: { en: 'Equipment Failure', zh: '设备出现故障' },
    desc: {
      en: 'A critical machine grinds to a halt, taking power with it.',
      zh: '一台关键机器停转，顺带拖垮了供电。',
    },
    effect: { energy: -10, trust: -3 },
    setDegraded: true,
    note: { en: 'Power drops and the outage shakes confidence; repairs are now urgent.', zh: '电力下降，停电动摇了信心；维修变得刻不容缓。' },
  },
  {
    id: 'resource_dispute',
    name: { en: 'A Dispute Over Resources', zh: '社区对资源分配产生分歧' },
    desc: {
      en: 'Factions argue over who gets what, and voices rise.',
      zh: '不同的人为资源分配争吵起来，嗓门越来越高。',
    },
    effect: { trust: -8, wellbeing: -3 },
    note: { en: 'The quarrel cools trust and sours the mood across the settlement.', zh: '争吵让信任降温，也让整个聚落的气氛变差。' },
  },
  {
    id: 'environment_shift',
    name: { en: 'The Weather Turns', zh: '外部环境短期变化' },
    desc: {
      en: 'Conditions outside shift, for better or worse.',
      zh: '外面的环境发生了变化，好坏难料。',
    },
    effect: undefined, // resolved at runtime with the seeded rng
    note: { en: 'The settlement feels the changing conditions around it.', zh: '聚落感受到了周遭环境的变化。' },
  },
  {
    id: 'supply_arrival',
    name: { en: 'A Supply Ship Arrives', zh: '外部补给到达' },
    desc: {
      en: 'Long-awaited supplies finally make it to the settlement.',
      zh: '盼望已久的补给终于抵达聚落。',
    },
    effect: { materials: 10, wellbeing: 2 },
    note: { en: 'Fresh materials replenish the shelves and lift spirits.', zh: '新鲜的材料补满了货架，也提振了士气。' },
  },
];

export const EVENT_MAP: Record<string, GameEvent> = Object.fromEntries(
  EVENTS.map((e) => [e.id, e])
);

// Event turns (fixed schedule, so the pacing is predictable; which event
// fires on each turn is drawn from the seeded rng).
export const EVENT_TURNS = [3, 6, 9, 11];

// Scenario-weighted event pools.
export function eventWeights(scenario: ScenarioId): Record<string, number> {
  const base: Record<string, number> = {
    new_member: 1,
    experiment_breakthrough: 1,
    equipment_failure: 1,
    resource_dispute: 1,
    environment_shift: 1,
    supply_arrival: 1,
  };
  if (scenario === 'island') {
    base.supply_arrival = 3;
    base.environment_shift = 2;
    base.new_member = 2;
  } else if (scenario === 'desert') {
    base.equipment_failure = 3;
    base.experiment_breakthrough = 2;
    base.environment_shift = 2;
  } else if (scenario === 'nomad') {
    base.resource_dispute = 3;
    base.new_member = 2;
    base.experiment_breakthrough = 2;
  }
  return base;
}
