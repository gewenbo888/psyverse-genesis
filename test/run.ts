// Headless engine tests — run with `npm test` (tsx).
// Verifies the invariant the whole game rests on: every scenario is
// completable in 12 turns, no resource ever leaves [0,100], no turn softlocks,
// and the same seed + same choices reproduces the exact same run.

import { beginTurn, chooseAction, newGame, affordable, MAX_TURN } from '../src/game/engine';
import { SCENARIO_IDS } from '../src/game/scenarios';

const RESOURCES = ['energy', 'materials', 'knowledge', 'trust', 'ecology', 'wellbeing'] as const;

let failures = 0;
let checks = 0;

function assert(cond: boolean, msg: string): void {
  checks++;
  if (!cond) {
    failures++;
    console.error('  ✗ ' + msg);
  }
}

function play(scenarioId: string, seed: number) {
  const st = newGame(scenarioId as never, seed);
  let { state, snapshot } = beginTurn(st);
  let turns = 0;
  const softlockTurns: number[] = [];

  while (!state.ended) {
    const actions = snapshot!.actions;
    const afford = actions.filter((id) => affordable(state, id));
    if (afford.length === 0) softlockTurns.push(state.turn);

    for (const r of RESOURCES) {
      assert(
        state[r] >= 0 && state[r] <= 100,
        `${scenarioId} T${state.turn}: ${r}=${state[r]} out of range`
      );
    }

    const pick = afford[0];
    const res = chooseAction(state, pick);
    state = res.state;
    snapshot = res.snapshot;
    turns++;
  }

  return { state, turns, softlockTurns };
}

console.log('Psyverse Genesis — engine test\n');

for (const scenarioId of SCENARIO_IDS) {
  const run = play(scenarioId, 4242);
  assert(run.turns === MAX_TURN, `${scenarioId}: completed ${run.turns} turns (want ${MAX_TURN})`);
  assert(run.softlockTurns.length === 0, `${scenarioId}: softlocked on turns ${run.softlockTurns.join(',')}`);
  assert(run.state.ended === true, `${scenarioId}: ended flag not set`);
  assert(run.state.history.length === MAX_TURN + run.state.history.filter((h) => h.kind === 'event').length, `${scenarioId}: history length sanity`);
  console.log(`  ${scenarioId}: ${run.turns} turns, ${run.state.history.filter((h) => h.kind === 'event').length} events, history=${run.state.history.length}`);
}

// reproducibility — same seed, same choices, byte-identical result
{
  const a = play('desert', 777);
  const b = play('desert', 777);
  const ja = JSON.stringify(a.state);
  const jb = JSON.stringify(b.state);
  assert(ja === jb, 'desert seed 777 not reproducible');
  console.log('  reproducibility: desert/777 ' + (ja === jb ? 'identical ✓' : 'DIVERGED ✗'));
}

// different seeds diverge (sanity that rng actually drives events)
{
  const a = play('island', 100);
  const b = play('island', 200);
  assert(JSON.stringify(a.state) !== JSON.stringify(b.state), 'island seeds 100/200 unexpectedly identical');
  console.log('  divergence: island 100 vs 200 ' + (JSON.stringify(a.state) !== JSON.stringify(b.state) ? 'differ ✓' : 'identical ✗'));
}

// JSON round-trip preserves state (localStorage save/load fidelity)
{
  const run = play('nomad', 31337);
  const clone = JSON.parse(JSON.stringify(run.state));
  assert(JSON.stringify(clone) === JSON.stringify(run.state), 'nomad state not JSON-round-trip stable');
  console.log('  persistence: JSON round-trip ' + (JSON.stringify(clone) === JSON.stringify(run.state) ? 'stable ✓' : 'unstable ✗'));
}

console.log(`\n${checks} checks, ${failures} failures`);
if (failures > 0) process.exit(1);
else console.log('All engine tests passed ✓');
