import { GameSettings } from "../hooks/useGameState";
import { WordCategory, Difficulty } from "../data/wordPacks";
import { useRef } from "react";
interface Props { settings: GameSettings; updateSettings: (p: Partial<GameSettings>) => void; onStart: () => void; wordPacks: WordCategory[]; }

const DIFFS: { key: Difficulty; label: string; desc: string }[] = [
  { key: "easy", label: "Easy", desc: "Simple hints" },
  { key: "medium", label: "Medium", desc: "Tricky hints" },
  { key: "hard", label: "Hard", desc: "Very tough" },
];

const vib = (ms: number | number[]) => { try { window.navigator?.vibrate?.(ms); } catch {} };

export default function HomeScreen({ settings, updateSettings, onStart, wordPacks }: Props) {
  const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
  const lastVal = useRef(settings.discussionTime);

  const handleSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value);
    if (v !== lastVal.current) { vib(5); lastVal.current = v; }
    updateSettings({ discussionTime: v });
  };

  return (
    <div className="min-h-dvh flex flex-col sa-t max-w-[420px] mx-auto w-full">
      <div className="pt-10 pb-6 text-center a-up">
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-dark)] flex items-center justify-center shadow-lg shadow-[var(--color-accent)]/20 a-fl">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1a1a12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        </div>
        <h1 className="font-head text-2xl text-[var(--color-text-1)]">Imposter Word</h1>
        <p className="text-[var(--color-text-3)] mt-1.5 text-[13px]">Find who doesn't belong</p>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {/* Players */}
        <div className="panel p-6 a-up" style={{ animationDelay: "40ms" }}>
          <p className="label mb-4">Players</p>
          <div className="flex items-center justify-center gap-6">
            <button onClick={() => { vib(10); const n = Math.max(3, settings.playerCount - 1); updateSettings({ playerCount: n, imposterCount: Math.min(settings.imposterCount, Math.min(3, n - 1)) }); }} className="stp shrink-0">-</button>
            <span className="font-head text-5xl text-[var(--color-text-1)] leading-none min-w-[50px] text-center">{settings.playerCount}</span>
            <button onClick={() => { vib(10); updateSettings({ playerCount: Math.min(10, settings.playerCount + 1) }); }} className="stp shrink-0">+</button>
          </div>
          <div className="flex gap-1 mt-4">
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className="h-[3px] flex-1 rounded-full transition-colors duration-300" style={{ background: i < settings.playerCount ? "var(--color-accent)" : "rgba(255,255,255,0.04)" }} />
            ))}
          </div>
        </div>

        {/* Imposters */}
        <div className="panel p-6 a-up" style={{ animationDelay: "80ms" }}>
          <p className="label mb-4">Imposters</p>
          <div className="flex items-center justify-center gap-6">
            <button onClick={() => { vib(10); updateSettings({ imposterCount: Math.max(1, settings.imposterCount - 1) }); }} className="stp shrink-0">-</button>
            <span className="font-head text-5xl text-[var(--color-accent)] leading-none min-w-[50px] text-center">{settings.imposterCount}</span>
            <button onClick={() => { vib(10); updateSettings({ imposterCount: Math.min(Math.min(3, settings.playerCount - 1), settings.imposterCount + 1) }); }} className="stp shrink-0">+</button>
          </div>
          <p className="text-[11px] text-[var(--color-text-4)] mt-4 text-center">Max 3, fewer than players</p>
        </div>

        {/* Difficulty */}
        <div className="panel p-6 a-up" style={{ animationDelay: "120ms" }}>
          <p className="label mb-3">Difficulty</p>
          <div className="grid grid-cols-3 gap-2">
            {DIFFS.map(d => (
              <button key={d.key} onClick={() => { vib(10); updateSettings({ difficulty: d.key }); }}
                className={`ch flex-col gap-0.5 py-3 px-2 text-center ${settings.difficulty === d.key ? "ch-on" : "ch-off"}`}>
                <span className="text-[12px] font-semibold">{d.label}</span>
                <span className="text-[9px] opacity-50">{d.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Timer */}
        <div className="panel p-6 a-up" style={{ animationDelay: "160ms" }}>
          <div className="flex items-center justify-between mb-1">
            <p className="label">Discussion Timer</p>
            <button onClick={() => { vib(10); updateSettings({ discussionEnabled: !settings.discussionEnabled }); }}
              className={`tg w-11 h-6 rounded-full relative shrink-0 ${settings.discussionEnabled ? "bg-[var(--color-accent)]" : "bg-white/[0.07]"}`}>
              <div className={`tg-d w-5 h-5 rounded-full bg-white absolute top-[2px] ${settings.discussionEnabled ? "left-[22px]" : "left-[2px]"}`} />
            </button>
          </div>
          {settings.discussionEnabled ? (
            <div className="mt-3">
              <p className="font-head text-3xl text-[var(--color-text-1)] text-center mb-4">{fmt(settings.discussionTime)}</p>
              <input type="range" min={30} max={300} step={15} value={settings.discussionTime}
                onChange={handleSlider} className="w-full" />
              <div className="flex justify-between label mt-2 text-[var(--color-text-4)]"><span>0:30</span><span>5:00</span></div>
            </div>
          ) : <p className="text-[13px] text-[var(--color-text-4)] mt-1">Off</p>}
        </div>

        {/* Categories */}
        <div className="panel p-6 a-up" style={{ animationDelay: "200ms" }}>
          <div className="flex items-center justify-between mb-3">
            <p className="label">Categories</p>
            <span className="label text-[var(--color-text-4)]">{settings.selectedCategories.length === 0 ? "All" : `${settings.selectedCategories.length}/${wordPacks.length}`}</span>
          </div>
          <div className="mb-3">
            <button onClick={() => { vib(10); updateSettings({ selectedCategories: [] }); }} className={`ch px-5 py-3 text-[12px] font-semibold ${settings.selectedCategories.length === 0 ? "ch-on" : "ch-off"}`}>All Random</button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {wordPacks.map((cat, i) => {
              const on = settings.selectedCategories.includes(i);
              return (<button key={i} onClick={() => {
                vib(8);
                const c = settings.selectedCategories;
                if (c.length === 0) updateSettings({ selectedCategories: [i] });
                else if (c.includes(i)) updateSettings({ selectedCategories: c.filter(x => x !== i) });
                else { const n = [...c, i].sort((a, b) => a - b); updateSettings({ selectedCategories: n.length === wordPacks.length ? [] : n }); }
              }} className={`ch py-2.5 text-[11px] relative ${on ? "ch-on" : "ch-off"}`}>
                {on && <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[var(--color-accent)] flex items-center justify-center">
                  <svg width="7" height="7" viewBox="0 0 24 24" fill="none" stroke="#1a1a12" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                </span>}{cat.name}
              </button>);
            })}
          </div>
        </div>

        {/* How to play */}
        <div className="panel p-6 a-up" style={{ animationDelay: "240ms" }}>
          <p className="label mb-3">How to Play</p>
          <ol className="text-[13px] text-[var(--color-text-2)] space-y-2 list-decimal list-inside leading-relaxed">
            <li>Each player sees a secret word one at a time</li>
            <li>Imposters only get a <span className="text-[var(--color-accent)] font-medium">hint</span> instead</li>
            <li>Describe your word without saying it</li>
            <li>Find who seems off and reveal them</li>
          </ol>
        </div>
      </div>

      <div className="pt-3 pb-6 sa-b">
        <button onClick={() => { vib(15); onStart(); }} className="liq w-full a-up" style={{ animationDelay: "280ms" }}>Start Game</button>
      </div>
    </div>
  );
}
