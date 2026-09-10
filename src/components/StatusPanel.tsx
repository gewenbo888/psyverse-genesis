import { RESOURCE_LABEL, tr, UI } from '../i18n';
import type { Lang } from '../i18n';
import type { GameState, Resource } from '../game/types';
import { DeltaChips } from './helpers';

const ORDER: Resource[] = ['energy', 'materials', 'knowledge', 'trust', 'ecology', 'wellbeing'];

interface Props {
  state: GameState;
  deltas?: Partial<Record<Resource, number>>;
  lang: Lang;
}

export default function StatusPanel({ state, deltas, lang }: Props) {
  return (
    <section className="status-panel" aria-label={tr(UI.chooseAction, lang)}>
      <div className="status-grid">
        {ORDER.map((r) => {
          const v = state[r];
          const d = deltas?.[r];
          return (
            <div key={r} className={`status-tile res-${r}`}>
              <span className="status-label">{RESOURCE_LABEL[r][lang]}</span>
              <span className="status-value" aria-hidden="false">
                {Math.round(v)}
              </span>
              <span className="status-bar">
                <span
                  className="status-bar-fill"
                  style={{ width: `${Math.min(100, Math.max(0, v))}%` }}
                />
              </span>
              {d !== undefined && d !== 0 && (
                <span className={`status-delta ${d > 0 ? 'up' : 'down'}`}>{fmt(d)}</span>
              )}
            </div>
          );
        })}
      </div>
      {deltas && <DeltaChips deltas={deltas} lang={lang} />}
    </section>
  );
}

function fmt(n: number): string {
  return n > 0 ? `+${Math.round(n)}` : `${Math.round(n)}`;
}
