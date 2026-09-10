import { ADVISOR_IDS, ADVISORS } from '../game/advisors';
import { SCENARIOS } from '../game/scenarios';
import type { GameState } from '../game/types';

// The settlement is the primary interface. Everything here is inline SVG so it
// can be rasterized for the archive export. Static appearance is inline
// attributes; CSS (in styles.css) only adds animation/transition.

interface Props {
  state: GameState;
  worldRef?: React.Ref<SVGSVGElement>;
  compact?: boolean;
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

export default function World({ state, worldRef, compact }: Props) {
  const sc = SCENARIOS[state.scenarioId];
  const energyGlow = 0.35 + 0.65 * clamp01(state.energy / 100);
  const ecologyCount = Math.round(clamp01(state.ecology / 100) * 7);
  const gather = clamp01(state.trust / 100);

  const plaza = { x: 200, y: 186 };

  // advisor spread anchors → gather toward the plaza as trust rises
  const anchors: Record<string, { x: number; y: number }> = {
    ge: { x: 128, y: 138 },
    su: { x: 258, y: 126 },
    yu: { x: 136, y: 232 },
    feng: { x: 268, y: 214 },
    hun: { x: 200, y: 246 },
  };

  const buildingAt: Record<string, { x: number; y: number }> = {
    energy_facility: { x: 96, y: 112 },
    workshop: { x: 302, y: 122 },
    lab: { x: 314, y: 206 },
    garden: { x: 118, y: 240 },
    automation: { x: 60, y: 208 },
    stockpile: { x: 262, y: 250 },
  };

  const vegetation: { x: number; y: number }[] = [
    { x: 118, y: 240 },
    { x: 138, y: 258 },
    { x: 152, y: 236 },
    { x: 86, y: 250 },
    { x: 250, y: 262 },
    { x: 282, y: 244 },
    { x: 210, y: 262 },
  ];

  const stars = [
    [30, 30], [70, 18], [120, 42], [180, 20], [240, 30], [300, 16], [350, 40], [375, 70],
  ];

  return (
    <svg
      ref={worldRef}
      viewBox="0 0 400 300"
      className={`world-svg ${compact ? 'world-compact' : ''}`}
      role="img"
      aria-label="the settlement"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0d0b12" />
          <stop offset="100%" stopColor="#1a1510" />
        </linearGradient>
        <radialGradient id="plazaGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f6c453" stopOpacity={0.5 * energyGlow} />
          <stop offset="60%" stopColor="#f6c453" stopOpacity={0.14 * energyGlow} />
          <stop offset="100%" stopColor="#f6c453" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="bulbGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe2a0" stopOpacity={0.9 * energyGlow} />
          <stop offset="100%" stopColor="#ffe2a0" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* sky */}
      <rect x="0" y="0" width="400" height="300" fill="url(#sky)" />
      {stars.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.4 : 0.9} fill="#cdbfa0" opacity={0.5} />
      ))}

      {/* terrain per scenario */}
      <Terrain scenario={sc.scene} />

      {/* warm glow behind plaza */}
      <circle cx={plaza.x} cy={plaza.y} r="120" fill="url(#plazaGlow)" />

      {/* roads */}
      <path
        d={`M ${plaza.x} ${plaza.y} L 96 112 M ${plaza.x} ${plaza.y} L 302 122 M ${plaza.x} ${plaza.y} L 314 206 M ${plaza.x} ${plaza.y} L 118 240 M ${plaza.x} ${plaza.y} L 60 208 M ${plaza.x} ${plaza.y} L 262 250`}
        stroke="#3a332a"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
        opacity="0.7"
      />

      {/* energy facility (always present — the settlement's lifeline) */}
      <g transform={`translate(${buildingAt.energy_facility.x}, ${buildingAt.energy_facility.y})`}>
        <rect x="-5" y="-14" width="10" height="16" fill="#2a2720" />
        <circle cx="0" cy="-18" r="6" fill="url(#bulbGlow)" />
        <circle cx="0" cy="-18" r="2.6" fill="#ffe9b8" opacity={energyGlow} className="bulb" />
        <path d="M -12 -6 L 12 -6 L 0 -20 Z" fill="#3a352a" />
      </g>

      {/* dwellings (always present) */}
      <Dwelling x={150} y={136} glow={energyGlow} />
      <Dwelling x={232} y={130} glow={energyGlow} />
      <Dwelling x={188} y={104} glow={energyGlow} />

      {/* built facilities */}
      {state.buildings.includes('workshop') && <Workshop x={302} y={122} glow={energyGlow} />}
      {state.buildings.includes('lab') && <Lab x={314} y={206} glow={energyGlow} />}
      {state.buildings.includes('garden') && <Garden x={118} y={240} />}
      {state.buildings.includes('automation') && <Automation x={60} y={208} glow={energyGlow} />}
      {state.buildings.includes('stockpile') && <Stockpile x={262} y={250} />}

      {/* vegetation scaled by ecology */}
      {vegetation.slice(0, ecologyCount).map((v, i) => (
        <g key={i}>
          <circle cx={v.x} cy={v.y} r="3.4" fill="#3f6d43" />
          <circle cx={v.x - 3} cy={v.y + 1} r="2.2" fill="#4f8250" />
        </g>
      ))}

      {/* central plaza */}
      <ellipse cx={plaza.x} cy={plaza.y} rx="36" ry="24" fill="#4a3d2a" />
      <ellipse cx={plaza.x} cy={plaza.y} rx="36" ry="24" fill="none" stroke="#6b5a3d" strokeWidth="1.5" opacity="0.7" />
      <circle cx={plaza.x} cy={plaza.y - 6} r="9" fill="#c98d3a" opacity="0.55" className="hearth" />

      {/* the five advisors — they gather toward the plaza as trust grows */}
      {ADVISOR_IDS.map((id) => {
        const a = ADVISORS[id];
        const an = anchors[id];
        const t = 1 - gather * 0.62;
        const x = plaza.x + (an.x - plaza.x) * t;
        const y = plaza.y + (an.y - plaza.y) * t;
        return (
          <g key={id} transform={`translate(${x}, ${y})`} className="advisor-fig">
            <circle r="8" fill={a.color} opacity="0.9" />
            <circle r="8" fill="none" stroke={a.color} strokeWidth="1.2" opacity="0.5" />
            <text
              y="3.4"
              textAnchor="middle"
              fontSize="9"
              fill="#14110c"
              fontFamily="sans-serif"
              fontWeight="700"
            >
              {a.glyph}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Terrain({ scenario }: { scenario: 'island' | 'desert' | 'nomad' }) {
  if (scenario === 'island') {
    return (
      <g>
        <rect x="0" y="180" width="400" height="120" fill="#101d2e" />
        <path d="M 0 182 Q 100 172 200 184 T 400 182 L 400 300 L 0 300 Z" fill="#13263a" />
        <path d="M 20 210 Q 70 204 120 210 M 260 214 Q 310 208 360 214" stroke="#1d3a52" strokeWidth="2" fill="none" />
        <ellipse cx="200" cy="216" rx="180" ry="72" fill="#2c2a22" />
        <ellipse cx="200" cy="216" rx="180" ry="72" fill="none" stroke="#4a4436" strokeWidth="1.5" opacity="0.6" />
      </g>
    );
  }
  if (scenario === 'desert') {
    return (
      <g>
        <rect x="0" y="176" width="400" height="124" fill="#2a2014" />
        <path d="M 0 200 Q 90 176 180 200 T 400 196 L 400 300 L 0 300 Z" fill="#352a1a" />
        <path d="M 0 240 Q 120 220 240 244 T 400 238" stroke="#4a3a24" strokeWidth="2" fill="none" opacity="0.6" />
        <ellipse cx="200" cy="220" rx="176" ry="66" fill="#3a2d1c" />
      </g>
    );
  }
  return (
    <g>
      <rect x="0" y="178" width="400" height="122" fill="#1c2018" />
      <path d="M 0 208 Q 80 184 160 206 T 400 202 L 400 300 L 0 300 Z" fill="#28301f" />
      <path d="M 40 196 Q 80 180 120 196 M 270 190 Q 310 176 350 192" stroke="#37432a" strokeWidth="2" fill="none" opacity="0.7" />
      <ellipse cx="200" cy="214" rx="178" ry="70" fill="#2c3322" />
    </g>
  );
}

function Dwelling({ x, y, glow }: { x: number; y: number; glow: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path d="M -11 2 L 0 -12 L 11 2 Z" fill="#3a352a" />
      <rect x="-9" y="2" width="18" height="13" fill="#2a2720" />
      <rect x="-3" y="6" width="6" height="5" fill="#ffd98a" opacity={glow} className="window" />
    </g>
  );
}

function Workshop({ x, y, glow }: { x: number; y: number; glow: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="-11" y="-7" width="22" height="16" fill="#2e2a22" />
      <path d="M -13 -7 L 0 -16 L 13 -7 Z" fill="#3f382a" />
      <rect x="-5" y="-3" width="6" height="5" fill="#ffd98a" opacity={glow} />
      <rect x="3" y="-3" width="5" height="5" fill="#4a4436" />
    </g>
  );
}

function Lab({ x, y, glow }: { x: number; y: number; glow: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <path d="M -13 6 A 13 13 0 0 1 13 6 Z" fill="#2e2c28" />
      <rect x="-13" y="6" width="26" height="7" fill="#2e2c28" />
      <circle cx="-5" cy="-1" r="3" fill="#7fd6c4" opacity={0.5 + 0.5 * glow} className="window" />
      <rect x="3" y="-4" width="8" height="4" fill="#8fbfe6" opacity={0.4} />
    </g>
  );
}

function Garden({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="-10" y="-5" width="20" height="12" rx="3" fill="#3a5a34" />
      <circle cx="-4" cy="-8" r="6" fill="#4f8250" />
      <circle cx="4" cy="-7" r="4.6" fill="#5f9a58" />
      <circle cx="0" cy="-3" r="2" fill="#8fbf6e" />
    </g>
  );
}

function Automation({ x, y, glow }: { x: number; y: number; glow: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="-10" y="-9" width="20" height="18" fill="#322e26" />
      <rect x="-7" y="-15" width="6" height="7" fill="#3a352a" />
      <circle cx="-4" cy="-17" r="2.4" fill="#c9b28a" opacity={0.4 + 0.6 * glow} />
      <rect x="2" y="-3" width="7" height="6" fill="#4a4436" />
    </g>
  );
}

function Stockpile({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="-10" y="-6" width="20" height="12" fill="#4a4028" />
      <rect x="-7" y="-3" width="6" height="5" fill="#5a4d30" />
      <rect x="1" y="-3" width="6" height="5" fill="#5a4d30" />
      <path d="M -10 -6 L 0 -13 L 10 -6 Z" fill="#3a352a" />
    </g>
  );
}
