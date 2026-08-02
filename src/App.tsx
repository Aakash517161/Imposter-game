import { useGameState } from "./hooks/useGameState";
import HomeScreen from "./components/HomeScreen";
import PlayerSetup from "./components/PlayerSetup";
import WordReveal from "./components/WordReveal";
import DiscussionScreen from "./components/DiscussionScreen";
import ResultsScreen from "./components/ResultsScreen";

export default function App() {
  const { state, updateSettings, goToScreen, setupPlayers, markPlayerSeen, nextReveal, goToResults, resetGame, playAgain, wordPacks: packs } = useGameState();
  const s = state.screen;
  return (
    <div className="min-h-dvh shell">
      {/* Global inset wrapper — keeps ALL content away from screen edges */}
      <div
        key={s}
        className="a-en min-h-dvh"
        style={{ padding: "0 24px" }}
      >
        {s === "home" && <HomeScreen settings={state.settings} updateSettings={updateSettings} onStart={() => goToScreen("playerSetup")} wordPacks={packs} />}
        {s === "playerSetup" && <PlayerSetup playerCount={state.settings.playerCount} onConfirm={(names, forced) => setupPlayers(names, forced)} onBack={() => goToScreen("home")} />}
        {s === "wordReveal" && <WordReveal players={state.players} currentIndex={state.currentRevealIndex} onSeen={markPlayerSeen} onNext={nextReveal} discussionStarter={state.discussionStarter} actualWord={state.currentWord} />}
        {s === "discussion" && <DiscussionScreen players={state.players} discussionTime={state.settings.discussionTime} discussionEnabled={state.settings.discussionEnabled} discussionStarter={state.discussionStarter} onFinish={goToResults} />}
        {s === "results" && <ResultsScreen players={state.players} currentWord={state.currentWord} currentCategory={state.currentCategory} onPlayAgain={playAgain} onHome={resetGame} />}
      </div>
    </div>
  );
}
