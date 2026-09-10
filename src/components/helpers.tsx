import { useEffect, useState } from 'react';
import { RESOURCE_LABEL } from '../i18n';
import type { Lang } from '../i18n';
import type { Resource } from '../game/types';

export function fmtDelta(n: number): string {
  return n > 0 ? `+${Math.round(n)}` : `${Math.round(n)}`;
}

export function useIsMobile(): boolean {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 860px)');
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return mobile;
}

export function DeltaChips({
  deltas,
  lang,
  tone = 'neutral',
}: {
  deltas?: Partial<Record<Resource, number>>;
  lang: Lang;
  tone?: 'neutral' | 'good' | 'bad';
}) {
  if (!deltas) return null;
  const entries = (Object.keys(deltas) as Resource[]).filter(
    (r) => (deltas[r] ?? 0) !== 0
  );
  if (entries.length === 0) return null;
  return (
    <span className={`delta-chips delta-${tone}`}>
      {entries.map((r) => (
        <span
          key={r}
          className={`delta-chip ${(deltas[r] as number) > 0 ? 'delta-up' : 'delta-down'}`}
        >
          {RESOURCE_LABEL[r][lang]} {fmtDelta(deltas[r] as number)}
        </span>
      ))}
    </span>
  );
}
