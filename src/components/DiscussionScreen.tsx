import { useState, useEffect, useRef, useCallback } from "react";
import { Player } from "../hooks/useGameState";
interface Props { players: Player[]; discussionTime: number; discussionEnabled: boolean; discussionStarter: number; onFinish: () => void; }

export default function DiscussionScreen({ players, discussionTime, discussionEnabled, discussionStarter, onFinish }: Props) {
  const [tl, setTl] = useState(discussionTime);
  const [paused, setPaused] = useState(false);
  const [started, setStarted] = useState(false);
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);
  const sp = players[discussionStarter];
  const clr = useCallback(() => { if (ref.current) { clearInterval(ref.current); ref.current = null; } }, []);
  useEffect(() => { if (!discussionEnabled || !started || paused) return; ref.current = setInterval(() => { setTl(p => { if (p <= 1) { clr(); return 0; } return p - 1; }); }, 1000); return clr; }, [started, paused, discussionEnabled, clr]);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
  const pct = discussionEnabled ? (tl / discussionTime) * 100 : 100;
  const rc = pct > 50 ? "var(--color-safe)" : pct > 20 ? "var(--color-accent)" : "var(--color-danger)";

  if (!started) return (
    <div className="min-h-dvh flex flex-col items-center justify-center sa-t sa-b max-w-[420px] mx-auto w-full">
      <div className="text-center w-full a-up">
        <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-[var(--color-accent)]/10 flex items-center justify-center a-fl">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-light)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
        </div>
        <h2 className="font-head text-xl tracking-wider text-[var(--color-text-1)] mb-2">Discussion Time</h2>
        <p className="text-xs text-[var(--color-text-2)] mb-8 leading-relaxed tracking-wide">Describe your word. Spot who's faking it.</p>
        <div className="panel p-5 mb-6">
          <p className="label mb-3 text-[var(--color-accent)]">Goes First</p>
          <div className="flex items-center justify-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-dark)] flex items-center justify-center text-[#1a1a12] font-head text-sm shadow-md shadow-[var(--color-accent)]/20 shrink-0">{discussionStarter + 1}</div>
            <span className="font-head text-lg tracking-wider text-[var(--color-text-1)] break-words min-w-0">{sp.name}</span>
          </div>
        </div>
        {discussionEnabled && <p className="label text-[var(--color-text-4)] mb-5">{fmt(discussionTime)}</p>}
        <button onClick={() => setStarted(true)} className="liq w-full">Begin</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh flex flex-col sa-t max-w-[420px] mx-auto w-full">
      <div className="text-center pt-6 pb-2 a-sd">
        <h2 className="font-head text-lg tracking-wider text-[var(--color-text-1)]">Discussion</h2>
        <p className="text-[10px] text-[var(--color-text-4)] mt-1 tracking-wide">Find the imposter</p>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center">
        {discussionEnabled ? (
          <div className="relative w-44 h-44 mb-6 a-si">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="52" fill="none" strokeWidth="3" className="stroke-white/[0.03]" />
              <circle cx="60" cy="60" r="52" fill="none" strokeWidth="3.5" strokeLinecap="round" stroke={rc}
                strokeDasharray={`${2 * Math.PI * 52}`} strokeDashoffset={`${2 * Math.PI * 52 * (1 - pct / 100)}`}
                style={{ transition: "stroke-dashoffset 1s linear, stroke 500ms ease" }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-head text-4xl leading-none" style={{ color: rc, transition: "color 500ms ease" }}>{fmt(tl)}</span>
              {tl === 0 && <span className="label text-[var(--color-danger)] mt-2 a-fi">Time's up</span>}
            </div>
          </div>
        ) : (
          <div className="text-center mb-6 a-fi">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-white/[0.03] flex items-center justify-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-light)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
            </div>
            <p className="text-xs text-[var(--color-text-2)]">No timer — take your time</p>
          </div>
        )}
        <div className="panel p-4 w-full mb-5 a-up">
          <p className="label mb-3 text-center">Players</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {players.map((pl, i) => (
              <div key={i} className={`ch px-3 py-1.5 text-[10px] ${i === discussionStarter ? "ch-on" : "ch-off"}`}>
                {pl.name}{i === discussionStarter && <span className="ml-1 opacity-40">1st</span>}
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-3 w-full">
          {discussionEnabled && tl > 0 && (
            <button onClick={() => setPaused(!paused)} className="liq-ghost flex-1 text-xs flex items-center justify-center gap-2">
              {paused ? <svg width="12" height="12" viewBox="0 0 24 24" fill="var(--color-accent)" stroke="none"><polygon points="5 3 19 12 5 21" /></svg>
                : <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="10" y1="4" x2="10" y2="20" /><line x1="14" y1="4" x2="14" y2="20" /></svg>}
              {paused ? "Resume" : "Pause"}
            </button>
          )}
          <button onClick={onFinish} className="liq flex-1 text-xs">End Discussion</button>
        </div>
      </div>
      <div className="pb-4 sa-b">
        <div className="panel p-3"><p className="text-[10px] text-[var(--color-text-4)] text-center tracking-wide">Ask questions to catch the imposter</p></div>
      </div>
    </div>
  );
}
