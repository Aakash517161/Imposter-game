import { useState, useCallback } from "react";
import { getRandomWord, getRandomHint, wordPacks, Difficulty } from "../data/wordPacks";

export type GameScreen = "home" | "playerSetup" | "wordReveal" | "discussion" | "results";

export interface Player {
  id: number; name: string; isImposter: boolean; word: string; hint: string; hasSeenWord: boolean;
}

export interface GameSettings {
  playerCount: number;
  imposterCount: number;
  discussionTime: number;
  discussionEnabled: boolean;
  selectedCategories: number[];
  difficulty: Difficulty;
}

export type UsedHintsMap = Record<string, string[]>;

export interface GameState {
  screen: GameScreen;
  settings: GameSettings;
  players: Player[];
  currentRevealIndex: number;
  currentWord: string;
  currentCategory: string;
  discussionStarter: number;
  gameRound: number;
  usedHints: UsedHintsMap;
}

const DEFAULT_SETTINGS: GameSettings = {
  playerCount: 4, imposterCount: 1, discussionTime: 120,
  discussionEnabled: true, selectedCategories: [], difficulty: "medium",
};

export function useGameState() {
  const [state, setState] = useState<GameState>({
    screen: "home", settings: { ...DEFAULT_SETTINGS }, players: [],
    currentRevealIndex: 0, currentWord: "", currentCategory: "",
    discussionStarter: 0, gameRound: 1, usedHints: {},
  });

  const updateSettings = useCallback((partial: Partial<GameSettings>) => {
    setState(prev => ({ ...prev, settings: { ...prev.settings, ...partial } }));
  }, []);

  const goToScreen = useCallback((screen: GameScreen) => {
    setState(prev => ({ ...prev, screen }));
  }, []);

  const setupPlayers = useCallback((names: string[], forcedImposterIds: number[] = []) => {
    const { settings, usedHints } = state;
    const { word: wordEntry, category } = getRandomWord(
      settings.selectedCategories.length > 0 ? settings.selectedCategories : undefined
    );
    const prevUsed = usedHints[wordEntry.word] || [];
    const sharedHint = getRandomHint(wordEntry, settings.difficulty, prevUsed);
    const newUsedHints = { ...usedHints, [wordEntry.word]: [...prevUsed, sharedHint] };

    let imposterIndices: Set<number>;
    
    if (forcedImposterIds.length > 0) {
      // If player secretly chose imposters, use ONLY those — no random extras
      imposterIndices = new Set<number>(forcedImposterIds);
    } else {
      // No forced picks — randomly assign based on settings
      imposterIndices = new Set<number>();
      while (imposterIndices.size < settings.imposterCount) {
        imposterIndices.add(Math.floor(Math.random() * names.length));
      }
    }

    const players: Player[] = names.map((name, i) => ({
      id: i, name, isImposter: imposterIndices.has(i),
      word: imposterIndices.has(i) ? "???" : wordEntry.word,
      hint: imposterIndices.has(i) ? sharedHint : "",
      hasSeenWord: false,
    }));

    const nonImps = players.filter(p => !p.isImposter);
    // Fallback if all are imposters (shouldn't happen with standard settings)
    const starterCandidates = nonImps.length > 0 ? nonImps : players;
    const starter = starterCandidates[Math.floor(Math.random() * starterCandidates.length)];

    setState(prev => ({
      ...prev, players, currentWord: wordEntry.word, currentCategory: category,
      currentRevealIndex: 0, discussionStarter: starter.id, screen: "wordReveal",
      usedHints: newUsedHints,
    }));
  }, [state.settings, state.usedHints]);

  const markPlayerSeen = useCallback((idx: number) => {
    setState(prev => {
      const p = [...prev.players]; p[idx] = { ...p[idx], hasSeenWord: true };
      return { ...prev, players: p };
    });
  }, []);

  const nextReveal = useCallback(() => {
    setState(prev => {
      const next = prev.currentRevealIndex + 1;
      if (next >= prev.players.length)
        return { ...prev, currentRevealIndex: next, screen: prev.settings.discussionEnabled ? "discussion" : "results" };
      return { ...prev, currentRevealIndex: next };
    });
  }, []);

  const goToResults = useCallback(() => setState(prev => ({ ...prev, screen: "results" })), []);

  const resetGame = useCallback(() => setState({
    screen: "home", settings: { ...DEFAULT_SETTINGS }, players: [],
    currentRevealIndex: 0, currentWord: "", currentCategory: "",
    discussionStarter: 0, gameRound: 1, usedHints: {},
  }), []);

  const playAgain = useCallback(() => setState(prev => ({
    ...prev, screen: "playerSetup", players: [], currentRevealIndex: 0,
    currentWord: "", currentCategory: "", discussionStarter: 0,
    gameRound: prev.gameRound + 1,
  })), []);

  return { state, updateSettings, goToScreen, setupPlayers, markPlayerSeen, nextReveal, goToResults, resetGame, playAgain, wordPacks };
}
