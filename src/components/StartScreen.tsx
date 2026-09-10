import { useMemo, useState } from 'react';
import { newGame } from '../game/engine';
import { SCENARIO_IDS, SCENARIOS } from '../game/scenarios';
import { tr, UI } from '../i18n';
import type { Lang } from '../i18n';
import type { GameState, ScenarioId } from '../game/types';
import World from './World';

interface Props {
  lang: Lang;
  onStart: (id: ScenarioId) => void;
  hasSave: boolean;
  onResume: () => void;
}

export default function StartScreen({ lang, onStart, hasSave, onResume }: Props) {
  const [view, setView] = useState<'hero' | 'scenarios'>('hero');
  const preview = useMemo(() => newGame('island', 1) as GameState, []);

  if (view === 'scenarios') {
    return (
      <div className="start-scenarios">
        <h2 className="scenarios-title">{tr(UI.chooseScenario, lang)}</h2>
        <div className="scenario-grid">
          {SCENARIO_IDS.map((id) => {
            const sc = SCENARIOS[id];
            const p = newGame(id, 1) as GameState;
            return (
              <button key={id} className="scenario-card" onClick={() => onStart(id)}>
                <div className="scenario-thumb">
                  <World state={p} compact />
                </div>
                <div className="scenario-info">
                  <h3>{sc.name[lang]}</h3>
                  <p className="scenario-tagline">{sc.tagline[lang]}</p>
                  <ul className="scenario-list">
                    {sc.strengths.map((s, i) => (
                      <li key={i} className="scenario-strength">
                        + {s[lang]}
                      </li>
                    ))}
                    <li className="scenario-diff">− {sc.difficulty[lang]}</li>
                  </ul>
                  <p className="scenario-invite">{sc.invite[lang]}</p>
                  <span className="scenario-cta">{tr(UI.choose, lang)} →</span>
                </div>
              </button>
            );
          })}
        </div>
        <button className="link-btn" onClick={() => setView('hero')}>
          ← {lang === 'zh' ? '返回' : 'Back'}
        </button>
      </div>
    );
  }

  return (
    <div className="start-hero">
      <div className="hero-world">
        <World state={preview} />
      </div>
      <div className="hero-copy">
        <h1 className="hero-title">{tr(UI.heroEn, lang)}</h1>
        <p className="hero-sub">{tr(UI.heroSub, lang)}</p>
        <div className="hero-actions">
          <button className="btn-primary" onClick={() => setView('scenarios')}>
            {tr(UI.begin, lang)}
          </button>
          {hasSave && (
            <button className="btn-secondary" onClick={onResume}>
              {tr(UI.continueBtn, lang)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
