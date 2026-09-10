import type { Scenario, ScenarioId } from './types';

export const SCENARIOS: Record<ScenarioId, Scenario> = {
  island: {
    id: 'island',
    name: { en: 'Island Settlement', zh: '海岛聚落' },
    tagline: { en: 'Surrounded by water, rich in wind and tide.', zh: '环海而居，风与潮汐慷慨。' },
    strengths: [
      { en: 'Abundant energy', zh: '能源条件较好' },
      { en: 'Thriving ecology', zh: '生态自然富饶' },
    ],
    difficulty: {
      en: 'Materials and outside supply are scarce.',
      zh: '材料与外部供应有限',
    },
    invite: {
      en: 'Build on an island where the wind never stops — but everything must arrive by sea.',
      zh: '在一座风不停歇的海岛上建家，但一切都得漂洋过海而来。',
    },
    initial: { energy: 72, materials: 32, knowledge: 26, trust: 52, ecology: 70, wellbeing: 58 },
    modifiers: { energyGain: 1.2, materialGain: 0.7, upkeepMult: 0.8 },
    scene: 'island',
  },
  desert: {
    id: 'desert',
    name: { en: 'Desert Research Station', zh: '荒漠研究站' },
    tagline: { en: 'A dry silence that rewards those who know.', zh: '干燥的寂静，奖赏懂得它的人。' },
    strengths: [
      { en: 'Deep knowledge base', zh: '知识基础扎实' },
      { en: 'Focused researchers', zh: '研究团队专注' },
    ],
    difficulty: {
      en: 'Energy and daily living are tight.',
      zh: '能源与生活保障紧张',
    },
    invite: {
      en: 'Lead a research outpost where every watt and every drop counts.',
      zh: '带领一座研究前哨，每一瓦电、每一滴水都要精打细算。',
    },
    initial: { energy: 36, materials: 46, knowledge: 62, trust: 46, ecology: 28, wellbeing: 40 },
    modifiers: { knowledgeGain: 1.25, energyGain: 0.85, wellbeingGain: 0.9 },
    scene: 'desert',
  },
  nomad: {
    id: 'nomad',
    name: { en: 'Digital Nomad Community', zh: '数字游民社区' },
    tagline: { en: 'Bright minds, loose rules.', zh: '聪明的人，松散的规矩。' },
    strengths: [
      { en: 'Lively creation', zh: '创造活动活跃' },
      { en: 'High spirits', zh: '生活幸福感高' },
    ],
    difficulty: {
      en: 'Infrastructure and shared rules are weak.',
      zh: '基础设施与协作规则薄弱',
    },
    invite: {
      en: 'Gather a restless band of makers and give them a reason to stay.',
      zh: '把一群停不下来的创造者聚在一起，给他们一个留下的理由。',
    },
    initial: { energy: 44, materials: 42, knowledge: 50, trust: 32, ecology: 54, wellbeing: 64 },
    modifiers: { wellbeingGain: 1.15, trustGain: 0.8, costMult: 1.15 },
    scene: 'nomad',
  },
};

export const SCENARIO_IDS: ScenarioId[] = ['island', 'desert', 'nomad'];
