import { useState } from 'react';
import { getHistory } from '../game/engine';
import { tr, UI } from '../i18n';
import type { Lang } from '../i18n';
import type { GameState } from '../game/types';
import { DeltaChips } from './helpers';

interface Props {
  state: GameState;
  lang: Lang;
}

export default function LogPanel({ state, lang }: Props) {
  const [open, setOpen] = useState(false);
  const history = getHistory(state).slice().reverse();

  return (
    <section className="log-panel">
      <button className="log-toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        {tr(UI.history, lang)} ({history.length})
        <span className={`caret ${open ? 'caret-open' : ''}`}>▾</span>
      </button>
      {open && (
        <ol className="log-list">
          {history.map((h, i) => (
            <li key={i} className={`log-entry log-${h.kind}`}>
              <span className="log-turn">T{h.turn}</span>
              <span className="log-kind">{h.kind === 'event' ? tr(UI.event, lang) : ''}</span>
              <span className="log-label">{h.label[lang]}</span>
              <DeltaChips deltas={h.deltas} lang={lang} />
              <span className="log-note">{h.note[lang]}</span>
            </li>
          ))}
          {history.length === 0 && (
            <li className="log-empty">
              {lang === 'zh' ? '还没有任何决定。' : 'No decisions yet.'}
            </li>
          )}
        </ol>
      )}
    </section>
  );
}
