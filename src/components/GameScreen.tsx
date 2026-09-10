import { useEffect, useMemo } from 'react';
import { MAX_TURN } from '../game/engine';
import { SCENARIOS } from '../game/scenarios';
import { tr, UI } from '../i18n';
import type { Lang } from '../i18n';
import type { RunningGame } from '../App';
import World from './World';
import StatusPanel from './StatusPanel';
import AdvisorStrip from './AdvisorStrip';
import DecisionPanel from './DecisionPanel';
import LogPanel from './LogPanel';

interface Props {
  game: RunningGame;
  lang: Lang;
  onChoose: (id: string) => void;
}

export default function GameScreen({ game, lang, onChoose }: Props) {
  const { state, snapshot } = game;
  const scenario = SCENARIOS[state.scenarioId];

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key >= '1' && e.key <= '3') {
        const id = snapshot.actions[Number(e.key) - 1];
        if (id) onChoose(id);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [snapshot.actions, onChoose]);

  const degraded = useMemo(
    () =>
      state.degraded ? (
        <div className="degraded-banner" role="alert">
          ⚠ {tr(UI.degraded, lang)}
        </div>
      ) : null,
    [state.degraded, lang]
  );

  return (
    <div className="game-layout">
      <div className="world-zone">
        <div className="turn-chip">
          {tr(UI.turn, lang)} {state.turn} {tr(UI.of, lang)}
          {MAX_TURN}
        </div>
        <div className="scenario-chip">{scenario.name[lang]}</div>
        <World state={state} />
      </div>

      <div className="status-zone">
        <StatusPanel state={state} deltas={snapshot.deltas} lang={lang} />
      </div>

      <div className="advisor-zone">
        <AdvisorStrip state={state} lang={lang} />
      </div>

      <div className="decision-zone">
        {degraded}
        <DecisionPanel state={state} snapshot={snapshot} lang={lang} onChoose={onChoose} />
      </div>

      <div className="log-zone">
        <LogPanel state={state} lang={lang} />
      </div>
    </div>
  );
}
