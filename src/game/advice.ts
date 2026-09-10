import { ADVISOR_IDS } from './advisors';
import type { AdvisorId, GameState, L } from './types';

export interface Advice {
  id: AdvisorId;
  text: L;
}

// Context-sensitive one-liners: each advisor reacts to the *current* situation,
// not to a fixed script. Capped at three to keep the panel tight.
export function situationAdvice(s: GameState): Advice[] {
  const out: Advice[] = [];
  const push = (id: AdvisorId, text: L) => out.push({ id, text });

  if (s.energy < 30) {
    push('ge', {
      en: 'Ge: Power is nearly out. We build nothing until we fix the grid.',
      zh: '戈：电快没了。不修好电网，我们什么也建不起来。',
    });
  }
  if (s.trust < 40) {
    push('yu', {
      en: 'Yu: People are drifting apart. A shared decision would steady them.',
      zh: '御：人心正在离散。一次共同的决定能让人安定下来。',
    });
  }
  if (s.knowledge < 30 && s.turn > 2) {
    push('su', {
      en: 'Su: We are running on instinct. A little research would go a long way.',
      zh: '苏：我们一直在靠直觉。一点研究就能走很远。',
    });
  }
  if (s.ecology < 30) {
    push('hun', {
      en: 'Hun: The land is thinning. It can still recover, but not on its own.',
      zh: '魂：土地正在变薄。它还能恢复，但无法自己做到。',
    });
  }
  if (s.wellbeing < 40) {
    push('feng', {
      en: 'Feng: Everyone is too tired to dream. Someone has to start the music.',
      zh: '风：大家都累得做不动梦了。总得有人先奏起音乐。',
    });
  }

  // If nothing urgent, one advisor surfaces the scenario's live tension.
  if (out.length === 0) {
    if (s.scenarioId === 'desert' && s.energy < 55) {
      push('ge', {
        en: 'Ge: In the desert, every watt matters. Guard the supply.',
        zh: '戈：在荒漠里，每一瓦都很珍贵。看好供电。',
      });
    } else if (s.scenarioId === 'nomad' && s.trust < 55) {
      push('yu', {
        en: 'Yu: Bright people, loose rules — until someone sets a rule.',
        zh: '御：聪明的人，松散的规矩——直到有人定下第一条规矩。',
      });
    } else {
      push(ADVISOR_IDS[(s.turn - 1) % ADVISOR_IDS.length], {
        en: 'The advisors watch the settlement, each through their own lens.',
        zh: '五位顾问各自以独特的视角注视着这座聚落。',
      });
    }
  }

  return out.slice(0, 3);
}
