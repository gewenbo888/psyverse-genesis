import { useState } from 'react';
import { ADVISOR_IDS, ADVISORS } from '../game/advisors';
import { situationAdvice } from '../game/advice';
import { tr, UI } from '../i18n';
import type { Lang } from '../i18n';
import type { GameState } from '../game/types';

interface Props {
  state: GameState;
  lang: Lang;
}

export default function AdvisorStrip({ state, lang }: Props) {
  const advice = situationAdvice(state);
  const [selected, setSelected] = useState<string | null>(null);
  const active = advice.find((a) => a.id === selected) ?? advice[0];

  return (
    <section className="advisor-strip" aria-label={tr(UI.advisors, lang)}>
      <div className="advisor-row">
        {ADVISOR_IDS.map((id) => {
          const a = ADVISORS[id];
          const isActive = active?.id === id;
          return (
            <button
              key={id}
              className={`advisor-avatar ${isActive ? 'advisor-avatar-active' : ''}`}
              style={{ '--advisor-color': a.color } as React.CSSProperties}
              onClick={() => setSelected(isActive ? null : id)}
              aria-label={`${a.name[lang]} — ${a.role[lang]}`}
              title={`${a.name[lang]} · ${a.role[lang]}`}
            >
              <span className="advisor-glyph">{a.glyph}</span>
              <span className="advisor-avatar-name">{a.name[lang].split(' · ')[0]}</span>
            </button>
          );
        })}
      </div>
      {active && (
        <p className="advisor-comment">
          <span className="advisor-comment-name" style={{ color: ADVISORS[active.id].color }}>
            {ADVISORS[active.id].name[lang]}
          </span>
          <span>{active.text[lang]}</span>
        </p>
      )}
    </section>
  );
}
