import type { L, Resource } from './game/types';

export type Lang = 'en' | 'zh';

export function tr(l: L, lang: Lang): string {
  return l[lang] ?? l.en;
}

export const RESOURCE_LABEL: Record<Resource, L> = {
  energy: { en: 'Energy', zh: '能源' },
  materials: { en: 'Materials', zh: '材料' },
  knowledge: { en: 'Knowledge', zh: '知识' },
  trust: { en: 'Trust', zh: '信任' },
  ecology: { en: 'Ecology', zh: '生态' },
  wellbeing: { en: 'Wellbeing', zh: '幸福感' },
};

export const UI = {
  title: { en: 'Psyverse Genesis', zh: 'Psyverse Genesis · 创世实验室' },
  heroEn: { en: 'What would you build into the future?', zh: '如果未来由你来建造。' },
  heroSub: {
    en: 'Lead five advisors through twelve choices and build your first civilization.',
    zh: '带领五位顾问，在十二次选择中，建造你的第一个文明。',
  },
  begin: { en: 'Begin', zh: '开始创造' },
  continueBtn: { en: 'Continue', zh: '继续上次实验' },
  newRun: { en: 'Start over', zh: '重新开始' },
  backToPsyverse: { en: 'Back to Psyverse', zh: '返回 Psyverse' },
  disclaimer: {
    en: 'A rule-driven creative simulation. The advisors are fictional characters; outcomes do not predict reality.',
    zh: '这是一个规则驱动的创意模拟。顾问为虚构角色，结果不预测现实。',
  },
  chooseScenario: { en: 'Choose a beginning', zh: '选择一种开局' },
  turn: { en: 'Turn', zh: '回合' },
  of: { en: 'of', zh: '/ ' },
  chooseAction: { en: 'Make a choice', zh: '做出选择' },
  advisors: { en: 'Advisors', zh: '顾问' },
  history: { en: 'Chronicle', zh: '历史记录' },
  event: { en: 'Event', zh: '事件' },
  settlement: { en: 'This turn', zh: '本回合' },
  strengths: { en: 'Strengths', zh: '优势' },
  difficulty: { en: 'Difficulty', zh: '困难' },
  choose: { en: 'Choose', zh: '选择' },
  yourWorld: { en: 'Your World Archive', zh: '你的世界档案' },
  nameYourWorld: { en: 'Name your world', zh: '为你的世界命名' },
  keyDecisions: { en: 'Three pivotal decisions', zh: '三个最关键的决定' },
  traits: { en: 'What this world became', zh: '本局形成的特点' },
  unsolved: { en: 'One question left open', zh: '一个尚未解决的问题' },
  reflections: { en: 'The advisors reflect', zh: '顾问们的回顾' },
  retrySeed: { en: 'Retry this seed', zh: '同一种子重新挑战' },
  tryAnother: { en: 'Try another beginning', zh: '尝试另一种开局' },
  exportImage: { en: 'Export archive image', zh: '导出本局档案图片' },
  creativeSim: { en: 'Creative simulation', zh: '创意模拟' },
  cost: { en: 'Cost', zh: '成本' },
  effect: { en: 'Effect', zh: '收益' },
  insufficient: { en: 'Not enough', zh: '缺少' },
  degraded: { en: 'Infrastructure damaged — repairs advised', zh: '基础设施受损——建议维修' },
  built: { en: 'Built', zh: '已建成' },
  menu: { en: 'Menu', zh: '菜单' },
  language: { en: '语言', zh: 'Language' },
  ecoNextStep: { en: 'Continue in the Psyverse ecosystem', zh: '在 Psyverse 生态中继续探索' },
  openArchitect: { en: 'Model civilizations in Architect', zh: '前往文明架构师深度推演' },
  openBlueFruit: { en: 'BlueFruit AI Drama', zh: '蓝果短剧' },
  openAiForMoney: { en: 'AI for Money', zh: 'AI for Money' },
  openPay: { en: 'Reality Sovereignty OS', zh: '《现实主权》自贩机' },
  openPayment: { en: 'Payment Hub', zh: '官方收款' },
} as const;

export type UIKey = keyof typeof UI;
