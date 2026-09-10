import { ACTION_MAP } from '../game/actions';
import { ADVISORS } from '../game/advisors';
import { affordable, costOf } from '../game/engine';
import { RESOURCE_LABEL, tr, UI } from '../i18n';
import type { Lang } from '../i18n';
import type { GameState, Resource, TurnSnapshot } from '../game/types';

interface Props {
  state: GameState;
  snapshot: TurnSnapshot;
  lang: Lang;
  onChoose: (id: string) => void;
}

export default function DecisionPanel({ state, snapshot, lang, onChoose }: Props) {
  const event = snapshot.event;
  return (
    <section className="decision-panel" aria-label={tr(UI.chooseAction, lang)}>
      {event && (
        <div className="event-card" role="status">
          <span className="event-tag">{tr(UI.event, lang)}</span>
          <h3 className="event-title">{event.name[lang]}</h3>
          <p className="event-desc">{event.desc[lang]}</p>
          {event.effect && <EffectLine effect={event.effect} lang={lang} />}
        </div>
      )}

      <div className="action-list">
        {snapshot.actions.map((id, i) => {
          const a = ACTION_MAP[id];
          if (!a) return null;
          const ok = affordable(state, id);
          const advisor = ADVISORS[a.advisor];
          const eCost = costOf(state, 'energy', a.cost.energy ?? 0);
          const mCost = costOf(state, 'materials', a.cost.materials ?? 0);
          const missing: string[] = [];
          if (state.energy < eCost) missing.push(RESOURCE_LABEL.energy[lang]);
          if (state.materials < mCost) missing.push(RESOURCE_LABEL.materials[lang]);
          return (
            <button
              key={id}
              className={`action-card ${ok ? '' : 'action-disabled'} ${a.special ? 'action-special' : ''}`}
              onClick={() => ok && onChoose(id)}
              disabled={!ok}
            >
              <span className="action-index">{i + 1}</span>
              <span className="action-body">
                <span className="action-top">
                  <span className="action-name">
                    {a.special && <span className="action-bang">!</span>}
                    {a.name[lang]}
                  </span>
                  <span className="action-costs">
                    <CostChips cost={a.cost} state={state} lang={lang} />
                  </span>
                </span>
                <span className="action-desc">{a.desc[lang]}</span>
                <span className="action-effects">
                  <EffectLine effect={a.effect} lang={lang} />
                  {a.pending?.map((p, j) => (
                    <span key={j} className="chip chip-pending">
                      {tr(UI.effect, lang)} {RESOURCE_LABEL[p.resource][lang]} +{Math.round(p.perTurn)} × {p.turnsLeft}
                    </span>
                  ))}
                  {a.building && (
                    <span className="chip chip-building">+ {tr(UI.built, lang)}</span>
                  )}
                </span>
                <span className="action-opinion">
                  <span
                    className="advisor-dot"
                    style={{ background: advisor.color }}
                    aria-hidden
                  >
                    {advisor.glyph}
                  </span>
                  <span className="action-opinion-text">
                    <b style={{ color: advisor.color }}>{advisor.name[lang]}</b>
                    {' — '}
                    {a.opinion[lang]}
                  </span>
                </span>
                {!ok && missing.length > 0 && (
                  <span className="action-missing">
                    {tr(UI.insufficient, lang)}: {missing.join(' · ')}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function CostChips({
  cost,
  state,
  lang,
}: {
  cost: Partial<Record<Resource, number>>;
  state: GameState;
  lang: Lang;
}) {
  const entries = (Object.keys(cost) as Resource[]).filter((r) => (cost[r] ?? 0) !== 0);
  if (entries.length === 0) {
    return <span className="chip chip-free">{lang === 'zh' ? '无需资源' : 'free'}</span>;
  }
  return (
    <>
      {entries.map((r) => {
        const amount = r === 'energy' || r === 'materials' ? costOf(state, r, cost[r] ?? 0) : cost[r] ?? 0;
        const short = state[r] < amount;
        return (
          <span key={r} className={`chip chip-cost ${short ? 'chip-short' : ''}`}>
            {RESOURCE_LABEL[r][lang]} −{Math.round(amount)}
          </span>
        );
      })}
    </>
  );
}

function EffectLine({
  effect,
  lang,
}: {
  effect: Partial<Record<Resource, number>>;
  lang: Lang;
}) {
  const entries = (Object.keys(effect) as Resource[]).filter((r) => (effect[r] ?? 0) !== 0);
  if (entries.length === 0) return null;
  return (
    <>
      {entries.map((r) => {
        const v = effect[r] as number;
        return (
          <span key={r} className={`chip ${v > 0 ? 'chip-up' : 'chip-down'}`}>
            {RESOURCE_LABEL[r][lang]} {v > 0 ? '+' : ''}
            {Math.round(v)}
          </span>
        );
      })}
    </>
  );
}
