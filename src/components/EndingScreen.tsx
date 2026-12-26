import { useMemo, useRef, useState } from 'react';
import { ADVISORS } from '../game/advisors';
import {
  advisorReflections,
  getEnding,
  topDecisions,
  traitsOf,
  unsolvedProblem,
} from '../game/endings';
import { SCENARIOS } from '../game/scenarios';
import { tr, UI } from '../i18n';
import type { Lang } from '../i18n';
import type { GameState } from '../game/types';
import World from './World';
import { renderArchive } from './exportImage';
import { loadWorldName, saveWorldName } from '../game/store';
import { DeltaChips } from './helpers';

interface Props {
  state: GameState;
  lang: Lang;
  onRetrySeed: () => void;
  onTryAnother: () => void;
}

export default function EndingScreen({ state, lang, onRetrySeed, onTryAnother }: Props) {
  const worldRef = useRef<SVGSVGElement>(null);
  const scenario = SCENARIOS[state.scenarioId];
  const ending = useMemo(() => getEnding(state), [state]);
  const decisions = useMemo(() => topDecisions(state, 3), [state]);
  const traits = useMemo(() => traitsOf(state), [state]);
  const unsolved = useMemo(() => unsolvedProblem(state), [state]);
  const reflections = useMemo(() => advisorReflections(state), [state]);
  const defaultName = useMemo(
    () => `${scenario.name[lang]} · ${state.seed}`,
    [scenario, state.seed, lang]
  );
  const [name, setName] = useState(() => loadWorldName() ?? defaultName);

  const onName = (v: string) => {
    setName(v);
    saveWorldName(v);
  };

  const exportImage = async () => {
    if (!worldRef.current) return;
    await renderArchive({
      svg: worldRef.current,
      state,
      ending,
      name: name || defaultName,
      lang,
      decisions,
      traits,
      unsolved,
      reflections,
    });
  };

  return (
    <div className="ending">
      <div className="ending-scene">
        <World state={state} worldRef={worldRef} />
      </div>

      <div className="ending-body">
        <span className="ending-kicker">{tr(UI.yourWorld, lang)}</span>
        <input
          className="world-name-input"
          value={name}
          onChange={(e) => onName(e.target.value)}
          aria-label={tr(UI.nameYourWorld, lang)}
          maxLength={40}
        />

        <h2 className="ending-title">{ending.title[lang]}</h2>
        <p className="ending-blurb">{ending.blurb[lang]}</p>

        <div className="ending-section">
          <h3>{tr(UI.keyDecisions, lang)}</h3>
          <ol className="ending-decisions">
            {decisions.map((d, i) => (
              <li key={i}>
                <span className="ed-turn">T{d.turn}</span>
                <span className="ed-label">{d.label[lang]}</span>
                <DeltaChips deltas={d.deltas} lang={lang} />
                <span className="ed-note">{d.note[lang]}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="ending-section">
          <h3>{tr(UI.traits, lang)}</h3>
          <p className="ending-traits">
            {traits.length ? traits.map((t) => t[lang]).join(' · ') : '—'}
          </p>
        </div>

        <div className="ending-section">
          <h3>{tr(UI.unsolved, lang)}</h3>
          <p className="ending-unsolved">{unsolved[lang]}</p>
        </div>

        <div className="ending-section">
          <h3>{tr(UI.reflections, lang)}</h3>
          <ul className="ending-reflections">
            {reflections.map((r) => (
              <li key={r.id}>
                <span className="advisor-dot" style={{ background: ADVISORS[r.id].color }}>
                  {ADVISORS[r.id].glyph}
                </span>
                <span className="ending-ref-text">{r.text[lang]}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="ending-actions">
          <button className="btn-primary" onClick={onRetrySeed}>
            {tr(UI.retrySeed, lang)}
          </button>
          <button className="btn-secondary" onClick={onTryAnother}>
            {tr(UI.tryAnother, lang)}
          </button>
          <button className="btn-secondary" onClick={exportImage}>
            {tr(UI.exportImage, lang)}
          </button>
        </div>

        <div className="ending-eco">
          <span className="ending-eco-label">{tr(UI.ecoNextStep, lang)}</span>
          <div className="ending-eco-links">
            <a
              href="https://architect.psyverse.fun/?src=psyverse-genesis"
              target="_blank"
              rel="noopener noreferrer"
            >
              {tr(UI.openArchitect, lang)} ↗
            </a>
            <a
              href="https://bluefruit.psyverse.fun/?src=psyverse-genesis"
              target="_blank"
              rel="noopener noreferrer"
            >
              {tr(UI.openBlueFruit, lang)} ↗
            </a>
            <a
              href="https://ai-for-money.psyverse.fun/?src=psyverse-genesis"
              target="_blank"
              rel="noopener noreferrer"
            >
              {tr(UI.openAiForMoney, lang)} ↗
            </a>
            <a
              href="https://psyverse.fun/pay?src=psyverse-genesis&sku=master"
              target="_blank"
              rel="noopener noreferrer"
              className="ending-eco-cta"
            >
              {tr(UI.openPay, lang)} ↗
            </a>
            <a
              href="https://psyverse.fun/pay?src=psyverse-genesis&sku=sovereign-ai#arsenal"
              target="_blank"
              rel="noopener noreferrer"
              className="ending-eco-cta"
            >
              {lang === 'zh' ? '81 件套源码 ($59)' : '81-Kit Bundle ($59)'} ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
