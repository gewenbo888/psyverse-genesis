import { ADVISORS } from './advisors';
import type { AdvisorId, GameState, HistoryEntry, L, Resource } from './types';

export type EndingId =
  | 'research_strain'
  | 'harmony'
  | 'efficient_distrust'
  | 'steady_happy'
  | 'balanced_humble'
  | 'fragile';

export interface Ending {
  id: EndingId;
  title: L;
  blurb: L;
  unsolved: L;
}

export function classifyEnding(s: GameState): EndingId {
  const { knowledge, wellbeing, ecology, energy, materials, trust } = s;
  if (knowledge >= 62 && wellbeing < 45) return 'research_strain';
  if (ecology >= 68 && wellbeing >= 55) return 'harmony';
  if (energy + materials >= 110 && trust < 45) return 'efficient_distrust';
  if (wellbeing >= 65 && materials < 45) return 'steady_happy';
  const vals = [s.energy, s.materials, s.knowledge, s.trust, s.ecology, s.wellbeing];
  if (vals.every((v) => v >= 45) && vals.every((v) => v <= 78)) return 'balanced_humble';
  return 'fragile';
}

const ENDINGS: Record<EndingId, Ending> = {
  research_strain: {
    id: 'research_strain',
    title: { en: 'Ahead on Knowledge, Thin on Life', zh: '研究领先，生活承压' },
    blurb: {
      en: 'The settlement knows more than it can afford to live on. Its ideas outrun its warmth.',
      zh: '这座聚落懂得比它过得起的日子更多，思想跑在了温度前面。',
    },
    unsolved: {
      en: 'The lab shines while the hearth grows cold — how will you close that gap?',
      zh: '实验室明亮，炉火却渐冷——这道缺口，该如何弥合？',
    },
  },
  harmony: {
    id: 'harmony',
    title: { en: 'A Settlement in Tune', zh: '与生态同频' },
    blurb: {
      en: 'People and land have learned to breathe together. Growth is slow, but it is gentle.',
      zh: '人与土地学会了同呼吸。增长不快，却很温柔。',
    },
    unsolved: {
      en: 'The world outside still waits — can this harmony survive contact with it?',
      zh: '外面的世界仍在等待——这份和谐，经得起与它相遇吗？',
    },
  },
  efficient_distrust: {
    id: 'efficient_distrust',
    title: { en: 'Productive, but Suspicious', zh: '生产高效，信任不足' },
    blurb: {
      en: 'The machines hum and the shelves fill, yet neighbors watch each other carefully.',
      zh: '机器嗡鸣、货架渐满，邻居之间却互相戒备。',
    },
    unsolved: {
      en: 'You built the output, but not the bond — what would it take to trust again?',
      zh: '你建起了产量，却没建起联结——重拾信任，需要什么？',
    },
  },
  steady_happy: {
    id: 'steady_happy',
    title: { en: 'Happy, but Slow', zh: '幸福稳定，扩张缓慢' },
    blurb: {
      en: 'People are content with what they have, even if the settlement stays small.',
      zh: '人们对已有的一切心满意足，哪怕聚落一直很小。',
    },
    unsolved: {
      en: 'Contentment is fragile without surplus — what happens when the lean season comes?',
      zh: '没有盈余的满足很脆弱——当荒年到来，又会怎样？',
    },
  },
  balanced_humble: {
    id: 'balanced_humble',
    title: { en: 'Small but Steady', zh: '规模有限，相对均衡' },
    blurb: {
      en: 'Nothing dominates, nothing collapses. A modest place that simply holds together.',
      zh: '没有哪一项独大，也没有哪一项崩塌。一个朴素却站得住的地方。',
    },
    unsolved: {
      en: 'Balance is a starting point, not an answer — which direction will you lean next?',
      zh: '均衡是起点，不是答案——下一步，你想朝哪个方向倾斜？',
    },
  },
  fragile: {
    id: 'fragile',
    title: { en: 'Holding On', zh: '勉力支撑' },
    blurb: {
      en: 'The settlement survives, but only just. Every day is negotiated with scarcity.',
      zh: '聚落勉强活着，仅此而已。每一天都在与匮乏讨价还价。',
    },
    unsolved: {
      en: 'The cracks are visible everywhere — which one will you mend before the next storm?',
      zh: '裂缝处处可见——下一场风暴之前，你要先补哪一道？',
    },
  },
};

export function getEnding(s: GameState): Ending {
  return ENDINGS[classifyEnding(s)];
}

// ---------------------------------------------------------------------------
// derived narrative

function impactOf(h: HistoryEntry): number {
  let sum = 0;
  for (const r in h.deltas) sum += Math.abs((h.deltas[r as Resource] as number) ?? 0);
  if (h.id.startsWith('build_') || h.id === 'automate') sum += 6;
  return sum;
}

export function topDecisions(s: GameState, n = 3): HistoryEntry[] {
  return s.history
    .filter((h) => h.kind === 'action')
    .slice()
    .sort((a, b) => impactOf(b) - impactOf(a))
    .slice(0, n);
}

export function traitsOf(s: GameState): L[] {
  const out: L[] = [];
  if (s.energy >= 70) out.push({ en: 'Energy-rich', zh: '能源丰饶' });
  if (s.materials >= 70) out.push({ en: 'Well-stocked', zh: '物阜民丰' });
  if (s.knowledge >= 70) out.push({ en: 'Knowledge-driven', zh: '知识驱动' });
  if (s.trust >= 70) out.push({ en: 'Trust-bound', zh: '信任共同体' });
  if (s.ecology >= 70) out.push({ en: 'Land-keeper', zh: '生态守望' });
  if (s.wellbeing >= 70) out.push({ en: 'Warm-hearted', zh: '幸福港湾' });
  if (s.buildings.includes('automation')) out.push({ en: 'Automation pioneer', zh: '自动化先驱' });
  if (s.buildings.includes('lab')) out.push({ en: 'Curiosity-led', zh: '以好奇心立身' });
  if (s.buildings.includes('garden')) out.push({ en: 'Green-handed', zh: '绿意常伴' });
  return out.slice(0, 3);
}

const LOWEST_LABEL: Record<Resource, { en: string; zh: string }> = {
  energy: { en: 'a fragile power supply', zh: '脆弱的电力供应' },
  materials: { en: 'thin reserves of materials', zh: '单薄的材料储备' },
  knowledge: { en: 'a narrow base of knowledge', zh: '狭窄的知识根基' },
  trust: { en: 'fraying trust between people', zh: '人与人之间磨损的信任' },
  ecology: { en: 'a wounded landscape', zh: '一片受伤的土地' },
  wellbeing: { en: 'tired, worn-down spirits', zh: '疲惫而消沉的心气' },
};

export function unsolvedProblem(s: GameState): L {
  const lowest = (Object.keys(LOWEST_LABEL) as Resource[]).reduce((a, b) =>
    s[b] < s[a] ? b : a
  );
  const lbl = LOWEST_LABEL[lowest];
  return {
    en: `The settlement still carries ${lbl.en}.`,
    zh: `这座聚落仍然背负着${lbl.zh}。`,
  };
}

// One reflective line per advisor, conditioned on the final state.
export function advisorReflections(s: GameState): { id: AdvisorId; text: L }[] {
  const ge = s.energy;
  const su = s.knowledge;
  const yu = s.trust;
  const feng = s.wellbeing;
  const hun = s.ecology;

  return [
    {
      id: 'ge',
      text:
        ge >= 60
          ? { en: 'Ge: The grid held. That is the quiet victory nobody sings about.', zh: '戈：电网撑住了。这是没人歌颂、却最重要的胜利。' }
          : { en: 'Ge: We built on thin power. Next time, the foundations first.', zh: '戈：我们在薄薄的电力上盖房子。下次，先打地基。' },
    },
    {
      id: 'su',
      text:
        su >= 60
          ? { en: 'Su: We learned something that will outlive this settlement.', zh: '苏：我们学到了比这座聚落更长久的东西。' }
          : { en: 'Su: We kept our heads down and forgot to keep asking why.', zh: '苏：我们只顾埋头，忘了继续追问为什么。' },
    },
    {
      id: 'yu',
      text:
        yu >= 60
          ? { en: 'Yu: People stayed because they trusted each other. That is the whole secret.', zh: '御：人们留下，是因为彼此信任。这就是全部的秘密。' }
          : { en: 'Yu: We shared walls but not always words. That gap will cost us.', zh: '御：我们共享墙壁，却不常分享话语。这道隔阂迟早要还。' },
    },
    {
      id: 'feng',
      text:
        feng >= 60
          ? { en: 'Feng: It feels alive here. A place is only a place if it sparks something.', zh: '风：这里有了生气。一个地方，只有能点燃什么，才算一个地方。' }
          : { en: 'Feng: We got so busy surviving that we forgot to make anything worth remembering.', zh: '风：我们忙着活下去，忘了去造一点值得记住的东西。' },
    },
    {
      id: 'hun',
      text:
        hun >= 60
          ? { en: 'Hun: The land is still generous. We treated it with care.', zh: '魂：土地依然慷慨。我们以温柔相待。' }
          : { en: 'Hun: The land paid for our choices. We should remember what we owe it.', zh: '魂：土地为我们的选择付了代价。我们该记得欠它什么。' },
    },
  ];
}

export { ADVISORS };
