import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { chooseAction, newGame, beginTurn } from './game/engine';
import {
  clearGame,
  loadGame,
  loadLang,
  saveGame,
  saveLang,
} from './game/store';
import type { GameState, ScenarioId, Screen, TurnSnapshot } from './game/types';
import { tr, UI } from './i18n';
import StartScreen from './components/StartScreen';
import GameScreen from './components/GameScreen';
import EndingScreen from './components/EndingScreen';
import type { Lang } from './i18n';

export interface RunningGame {
  state: GameState;
  snapshot: TurnSnapshot;
}

export default function App() {
  const [lang, setLang] = useState<Lang>(loadLang);
  const [screen, setScreen] = useState<Screen>('start');
  const [game, setGame] = useState<RunningGame | null>(null);
  const [ended, setEnded] = useState<GameState | null>(null);
  const [hasSave, setHasSave] = useState(false);
  const deepLinkHandled = useRef(false);

  useEffect(() => {
    saveLang(lang);
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  }, [lang]);

  useEffect(() => {
    const s = loadGame();
    setHasSave(!!s && !s.state.ended);
  }, []);

  const start = useCallback((scenarioId: ScenarioId) => {
    const st = newGame(scenarioId);
    const { state, snapshot } = beginTurn(st);
    const g = { state, snapshot: snapshot! };
    setGame(g);
    saveGame(state, snapshot!);
    setEnded(null);
    setScreen('game');
  }, []);

  // Deep links: `#island`, `#desert`, `#nomad` jump straight into a beginning.
  useEffect(() => {
    if (deepLinkHandled.current) return;
    deepLinkHandled.current = true;
    const h = window.location.hash.replace('#', '');
    if (h === 'island' || h === 'desert' || h === 'nomad') {
      start(h);
    }
  }, [start]);

  const choose = useCallback(
    (actionId: string) => {
      if (!game) return;
      const res = chooseAction(game.state, actionId);
      if (!res.snapshot) {
        setEnded(res.state);
        setGame(null);
        clearGame();
        setScreen('ending');
      } else {
        const g = { state: res.state, snapshot: res.snapshot };
        setGame(g);
        saveGame(res.state, res.snapshot);
      }
    },
    [game]
  );

  const resume = useCallback(() => {
    const s = loadGame();
    if (s && !s.state.ended) {
      setGame(s);
      setScreen('game');
    }
  }, []);

  const quitToStart = useCallback(() => {
    setScreen('start');
  }, []);

  const retrySeed = useCallback(() => {
    if (!ended) return;
    const st = newGame(ended.scenarioId, ended.seed);
    const { state, snapshot } = beginTurn(st);
    const g = { state, snapshot: snapshot! };
    setGame(g);
    saveGame(state, snapshot!);
    setEnded(null);
    setScreen('game');
  }, [ended]);

  const header = useMemo(
    () => (
      <header className="app-header">
        <button className="brand" onClick={quitToStart} aria-label={tr(UI.title, lang)}>
          <span className="brand-mark">ψ</span>
          <span className="brand-text">{tr(UI.title, lang)}</span>
        </button>
        <div className="header-right">
          {screen !== 'start' && (
            <button className="chip-btn" onClick={quitToStart}>
              {tr(UI.menu, lang)}
            </button>
          )}
          <button
            className="chip-btn"
            onClick={() => setLang((l) => (l === 'zh' ? 'en' : 'zh'))}
            aria-label={tr(UI.language, lang)}
          >
            {lang === 'zh' ? 'EN' : '中文'}
          </button>
        </div>
      </header>
    ),
    [lang, screen, quitToStart]
  );

  return (
    <div className="app">
      {header}
      <main className="app-main">
        {screen === 'start' && (
          <StartScreen lang={lang} onStart={start} hasSave={hasSave} onResume={resume} />
        )}
        {screen === 'game' && game && (
          <GameScreen
            key={game.state.turn + '-' + game.state.scenarioId + '-' + game.snapshot.actions.join(',')}
            game={game}
            lang={lang}
            onChoose={choose}
          />
        )}
        {screen === 'ending' && ended && (
          <EndingScreen
            state={ended}
            lang={lang}
            onRetrySeed={retrySeed}
            onTryAnother={quitToStart}
          />
        )}
      </main>
      <footer className="app-footer">
        <span>{tr(UI.disclaimer, lang)}</span>
        <nav className="footer-links" aria-label="Psyverse Ecosystem">
          <a href="https://psyverse.fun/" target="_blank" rel="noopener noreferrer">
            {tr(UI.backToPsyverse, lang)} ↗
          </a>
          <a href="https://architect.psyverse.fun/" target="_blank" rel="noopener noreferrer">
            {lang === 'zh' ? '文明架构师' : 'Architect'}
          </a>
          <a href="https://psyverse-os.psyverse.fun/" target="_blank" rel="noopener noreferrer">
            PsyVerse OS
          </a>
          <a href="https://bluefruit.psyverse.fun/" target="_blank" rel="noopener noreferrer">
            {tr(UI.openBlueFruit, lang)}
          </a>
          <a href="https://ai-for-money.psyverse.fun/?src=psyverse-genesis" target="_blank" rel="noopener noreferrer">
            {tr(UI.openAiForMoney, lang)}
          </a>
          <a href="https://psyverse.fun/pay?src=psyverse-genesis&sku=sovereign-ai#arsenal" target="_blank" rel="noopener noreferrer" className="footer-pay">
            {lang === 'zh' ? '81 件套源码 ($59)' : '81-Kit Bundle ($59)'}
          </a>
          <a href="https://sovereign-ai.psyverse.fun/?src=psyverse-genesis" target="_blank" rel="noopener noreferrer">
            {lang === 'zh' ? '83 款在线 API' : '83 Live APIs'}
          </a>
          <a href="https://aha.psyverse.fun/" target="_blank" rel="noopener noreferrer">
            Aha
          </a>
          <a href="https://chainmind.psyverse.fun/" target="_blank" rel="noopener noreferrer">
            {lang === 'zh' ? '链脑' : 'ChainMind'}
          </a>
          <a href="https://convergence.psyverse.fun/" target="_blank" rel="noopener noreferrer">
            {lang === 'zh' ? '趋同图谱' : 'Convergence'}
          </a>
          <a href="https://ideaspace.psyverse.fun/" target="_blank" rel="noopener noreferrer">
            {lang === 'zh' ? '概念空间' : 'IdeaSpace'}
          </a>
          <a href="https://ledger.psyverse.fun/" target="_blank" rel="noopener noreferrer">
            {lang === 'zh' ? '生命账簿' : 'Life Ledger'}
          </a>
          <a href="https://psyverse.fun/atlas" target="_blank" rel="noopener noreferrer">
            {lang === 'zh' ? '生态图谱' : 'Atlas'}
          </a>
          <a
            href="https://psyverse.fun/pay?src=psyverse-genesis&sku=master"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-pay"
          >
            {tr(UI.openPay, lang)}
          </a>
          <a
            href="https://psyverse.fun/payment?src=psyverse-genesis"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-pay"
          >
            {tr(UI.openPayment, lang)}
          </a>
        </nav>
      </footer>
    </div>
  );
}
