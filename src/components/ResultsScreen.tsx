import { useState } from "react";
import { Player } from "../hooks/useGameState";
interface Props { players: Player[]; currentWord: string; currentCategory: string; onPlayAgain: () => void; onHome: () => void; }

export default function ResultsScreen({ players, currentWord, currentCategory, onPlayAgain, onHome }: Props) {
  const [rev, setRev] = useState(false);
  const imps = players.filter(p => p.isImposter);

  if (!rev) return (
    <div className="min-h-dvh flex flex-col items-center justify-center sa-t sa-b max-w-[420px] mx-auto w-full">
      <div className="text-center w-full a-up">
        <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-[var(--color-danger-soft)] flex items-center justify-center a-br">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-danger)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><path d="M12 17h.01" />
          </svg>
        </div>
        <h2 className="font-head text-xl tracking-wider text-[var(--color-text-1)] mb-2">Who's the Imposter?</h2>
        <p className="text-xs text-[var(--color-text-2)] mb-6 tracking-wide">Made your choice? Tap to reveal.</p>
        <div className="space-y-2.5 mb-6 sg">
          {players.map(pl => (
            <div key={pl.id} className="panel p-4 flex items-center gap-4 a-up">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-dark)] flex items-center justify-center text-[#1a1a12] font-head text-xs shrink-0">{pl.id + 1}</div>
              <span className="flex-1 text-left text-[var(--color-text-1)] text-sm tracking-wide break-words min-w-0">{pl.name}</span>
            </div>
          ))}
        </div>
        <button onClick={() => setRev(true)} className="liq-danger w-full">Reveal Imposter</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh flex flex-col sa-t max-w-[420px] mx-auto w-full">
      <div className="flex-1 flex flex-col items-center pt-8 pb-4 overflow-y-auto">
        <div className="text-center mb-6 a-up">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[var(--color-accent)]/10 flex items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-light)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
          </div>
          <h2 className="font-head text-xl tracking-wider text-[var(--color-text-1)] mb-1">Results</h2>
          <p className="text-xs text-[var(--color-text-2)] tracking-wide">Did you guess right?</p>
        </div>

        <div className="panel p-6 w-full mb-5 text-center a-up" style={{ animationDelay: "40ms" }}>
          <p className="label text-[var(--color-text-4)] mb-2">The Word Was</p>
          <p className="font-head text-3xl text-[var(--color-accent-light)] leading-tight break-words tracking-wider">{currentWord}</p>
          <p className="label text-[var(--color-text-4)] mt-3">{currentCategory}</p>
        </div>

        <div className="w-full mb-5">
          <p className="label text-center mb-3">{imps.length === 1 ? "The Imposter" : "The Imposters"}</p>
          <div className="space-y-2.5 sg">
            {imps.map(imp => (
              <div key={imp.id} className="panel p-4 flex items-center gap-4 ring-1 ring-[var(--color-danger)]/15 a-up">
                <div className="w-10 h-10 rounded-full bg-[var(--color-danger-soft)] flex items-center justify-center shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-danger)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 8v4" /><path d="M12 16h.01" /></svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[var(--color-text-1)] break-words">{imp.name}</p>
                  <p className="text-[var(--color-danger)] text-[10px] opacity-60 mt-1 break-words">Hint: "{imp.hint}"</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full a-up" style={{ animationDelay: "120ms" }}>
          <p className="label text-center mb-3">Everyone</p>
          <div className="grid grid-cols-2 gap-2">
            {players.map(pl => (
              <div key={pl.id} className={`panel p-3.5 text-center ring-1 ${pl.isImposter ? "ring-[var(--color-danger)]/12" : "ring-[var(--color-safe)]/10"}`}>
                <div className={`w-8 h-8 rounded-full mx-auto mb-2 flex items-center justify-center font-head text-xs ${
                  pl.isImposter ? "bg-[var(--color-danger-soft)] text-[var(--color-danger)]" : "bg-[var(--color-safe-soft)] text-[var(--color-safe)]"
                }`}>{pl.id + 1}</div>
                <p className="text-xs text-[var(--color-text-1)] break-words">{pl.name}</p>
                <p className={`label text-[9px] mt-1 ${pl.isImposter ? "text-[var(--color-danger)] opacity-60" : "text-[var(--color-safe)] opacity-60"}`}>
                  {pl.isImposter ? "Imposter" : "Crew"}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-4 pb-5 sa-b space-y-2.5">
        <button onClick={onPlayAgain} className="liq w-full">Play Again</button>
        <button onClick={onHome} className="liq-ghost w-full text-xs">Back to Home</button>
      </div>
    </div>
  );
}
