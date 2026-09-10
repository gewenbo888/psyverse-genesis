import type { Advisor, AdvisorId } from './types';

export const ADVISORS: Record<AdvisorId, Advisor> = {
  ge: {
    id: 'ge',
    name: { en: 'Ge · Metal', zh: '戈 · 金' },
    element: { en: 'Metal', zh: '金' },
    role: { en: 'Execution & engineering', zh: '执行与工程' },
    color: '#d9a441',
    glyph: '戈',
  },
  su: {
    id: 'su',
    name: { en: 'Su · Wood', zh: '苏 · 木' },
    element: { en: 'Wood', zh: '木' },
    role: { en: 'Research & discovery', zh: '研究与发现' },
    color: '#5fb36a',
    glyph: '苏',
  },
  yu: {
    id: 'yu',
    name: { en: 'Yu · Water', zh: '御 · 水' },
    element: { en: 'Water', zh: '水' },
    role: { en: 'Coordination & trust', zh: '协调与组织' },
    color: '#4f8fd6',
    glyph: '御',
  },
  feng: {
    id: 'feng',
    name: { en: 'Feng · Fire', zh: '风 · 火' },
    element: { en: 'Fire', zh: '火' },
    role: { en: 'Creation & exploration', zh: '创造与探索' },
    color: '#e06a4a',
    glyph: '风',
  },
  hun: {
    id: 'hun',
    name: { en: 'Hun · Earth', zh: '魂 · 土' },
    element: { en: 'Earth', zh: '土' },
    role: { en: 'Care & reflection', zh: '照料与反思' },
    color: '#b08968',
    glyph: '魂',
  },
};

export const ADVISOR_IDS: AdvisorId[] = ['ge', 'su', 'yu', 'feng', 'hun'];
