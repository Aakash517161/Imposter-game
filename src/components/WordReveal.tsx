import { useState, useCallback, useEffect, useRef } from "react";
import { Player } from "../hooks/useGameState";

interface Props {
  players: Player[];
  currentIndex: number;
  onSeen: (i: number) => void;
  onNext: () => void;
  discussionStarter: number;
  actualWord: string;
}

type Phase = "enter" | "idle" | "exit";
const vibrate = (ms: number | number[]) => { try { window.navigator?.vibrate?.(ms); } catch {} };

export default function WordReveal({ players, currentIndex, onSeen, onNext, discussionStarter, actualWord }: Props) {
  const [holding, setHolding] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [phase, setPhase] = useState<Phase>("enter");
  const [showStarter, setShowStarter] = useState(false);
  const [seen, setSeen] = useState(false);
  const [footerCheat, setFooterCheat] = useState<string | null>(null);

  const revealTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const footerTapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const footerHideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const footerTapCount = useRef(0);

  const isLast = currentIndex === players.length - 1;
  if (currentIndex >= players.length) return null;
  const p = players[currentIndex];
  const pct = ((currentIndex + 1) / players.length) * 100;
  const sp = players[discussionStarter];
  const imposters = players.filter(x => x.isImposter);

  useEffect(() => {
    setPhase("enter"); setSeen(false); setHolding(false); setRevealed(false); setFooterCheat(null);
    const t = setTimeout(() => setPhase("idle"), 500);
    return () => clearTimeout(t);
  }, [currentIndex]);

  useEffect(() => () => {
    [revealTimer, footerTapTimer, footerHideTimer].forEach(r => { if (r.current) clearTimeout(r.current); });
  }, []);

  const handleHoldStart = useCallback(() => {
    setHolding(true);
    vibrate(10);
    revealTimer.current = setTimeout(() => {
      setRevealed(true);
      vibrate(20);
      if (!seen) { setSeen(true); onSeen(currentIndex); }
    }, 800);
  }, [seen, currentIndex, onSeen]);

  const handleHoldEnd = useCallback(() => {
    setHolding(false);
    setRevealed(false);
    if (revealTimer.current) { clearTimeout(revealTimer.current); revealTimer.current = null; }
  }, []);

  const handlePass = () => {
    if (phase === "exit") return;
    vibrate(15);
    setHolding(false); setRevealed(false); setPhase("exit");
    if (isLast && !showStarter) setTimeout(() => { setShowStarter(true); setPhase("enter"); setTimeout(() => setPhase("idle"), 500); }, 400);
    else setTimeout(() => { setShowStarter(false); onNext(); }, 400);
  };

  // Footer cheat — hidden 4 taps:
  // Normal player sees imposter player number(s)
  // Imposter sees the actual word
  const triggerFooterCheat = () => {
    const cheatText = p.isImposter
      ? actualWord
      : imposters.map(im => `Player ${im.id + 1}`).join(", ");

    setFooterCheat(cheatText);
    vibrate([10, 40, 10]);
    if (footerHideTimer.current) clearTimeout(footerHideTimer.current);
    footerHideTimer.current = setTimeout(() => setFooterCheat(null), 2000);
  };

  const handleFooterTap = () => {
    footerTapCount.current += 1;

    if (footerTapTimer.current) clearTimeout(footerTapTimer.current);

    if (footerTapCount.current >= 4) {
      footerTapCount.current = 0;
      triggerFooterCheat();
      return;
    }

    footerTapTimer.current = setTimeout(() => {
      footerTapCount.current = 0;
    }, 1200);
  };

  const ps = (): React.CSSProperties => {
    if (phase === "enter") return { opacity: 0, transform: "translateX(50px)", transition: "all 500ms cubic-bezier(0.22,1,0.36,1)" };
    if (phase === "exit") return { opacity: 0, transform: "translateX(-50px)", transition: "all 350ms cubic-bezier(0.22,1,0.36,1)" };
    return { opacity: 1, transform: "translateX(0)", transition: "all 500ms cubic-bezier(0.22,1,0.36,1)" };
  };

  const getBlur = () => revealed ? 0 : holding ? 12 : 28;
  const getOpacity = () => revealed ? 1 : holding ? 0.15 : 0.05;

  if (showStarter) return (
    <div className="min-h-dvh flex flex-col items-center justify-center sa-t sa-b max-w-[420px] mx-auto w-full">
      <div className="text-center w-full" style={ps()}>
        <div className="w-14 h-14 mx-auto mb-6 rounded-2xl bg-[var(--color-accent)]/10 flex items-center justify-center a-fl">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent-light)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
        </div>
        <h2 className="font-head text-3xl text-[var(--color-text-1)] mb-2">Everyone's Ready</h2>
        <p className="text-[13px] text-[var(--color-text-2)] mb-8 leading-relaxed">All players have seen their word.</p>
        <div className="panel p-6 mb-6">
          <p className="label mb-3 text-[var(--color-accent)]">Discussion starts with</p>
          <div className="flex items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-dark)] flex items-center justify-center text-[#1a1a12] font-head text-xl shadow-lg shadow-[var(--color-accent)]/20 shrink-0">{discussionStarter + 1}</div>
            <span className="font-head text-2xl text-[var(--color-text-1)] break-words min-w-0">{sp.name}</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="var(--color-accent)" stroke="none" className="shrink-0 opacity-80"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
          </div>
        </div>
        <p className="text-[11px] text-[var(--color-text-4)] mb-8">Describe your word, don't say it. Go clockwise.</p>
        <button onClick={() => { vibrate(15); onNext(); }} className="liq w-full">Start Discussion</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh flex flex-col sa-t max-w-[420px] mx-auto w-full relative">
      {/* Dimming */}
      <div className="fixed inset-0 bg-black pointer-events-none z-[90]"
        style={{ opacity: revealed ? 0.4 : holding ? 0.15 : 0, transition: "opacity 600ms ease" }} />

      {/* Footer cheat toast */}
      {footerCheat && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[100] w-[80%] a-si">
          <div className={`panel px-6 py-5 flex flex-col items-center gap-2 ${
            p.isImposter
              ? "border border-[var(--color-accent)]/30 bg-[rgba(10,8,5,0.95)]"
              : "border border-[var(--color-danger)]/25 bg-[rgba(10,5,15,0.95)]"
          }`}>
            <p className="text-[10px] uppercase tracking-widest" style={{ color: p.isImposter ? "var(--color-accent)" : "var(--color-danger)" }}>
              {p.isImposter ? "The word is" : "Imposter player"}
            </p>
            <p className="font-head text-2xl text-[var(--color-text-1)] text-center break-words w-full">{footerCheat}</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="pt-6 relative z-[91]">
        <div className="flex items-center justify-between mb-3">
          <span className="label text-[var(--color-text-3)]">Player {currentIndex + 1} of {players.length}</span>
          <span className="label text-[var(--color-accent)]">Private</span>
        </div>
        <div className="h-[3px] bg-white/[0.03] rounded-full overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "linear-gradient(90deg, var(--color-accent-dark), var(--color-accent-light))", transition: "width 600ms cubic-bezier(0.22,1,0.36,1)" }} />
        </div>
      </div>

      <div style={ps()} className="flex-1 flex flex-col relative z-[91]">
        {/* Name */}
        <div className="text-center mt-6 mb-4">
          <div className="inline-flex items-center gap-3 panel !rounded-full px-6 py-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-dark)] flex items-center justify-center text-[#1a1a12] font-head text-sm shrink-0">{currentIndex + 1}</div>
            <span className="font-head text-lg text-[var(--color-text-1)]">{p.name}</span>
          </div>
        </div>

        {/* Hold area */}
        <div className="flex-1 flex flex-col items-center justify-center"
          onPointerDown={handleHoldStart} onPointerUp={handleHoldEnd} onPointerLeave={handleHoldEnd} onPointerCancel={handleHoldEnd}
          style={{ touchAction: "none", userSelect: "none", WebkitUserSelect: "none", cursor: "pointer" }}>
          <div className="text-center w-full px-4 relative flex-1 flex flex-col justify-center">
            <div style={{
              filter: `blur(${getBlur()}px)`, opacity: getOpacity(),
              transition: revealed ? "filter 500ms cubic-bezier(0.22,1,0.36,1), opacity 500ms cubic-bezier(0.22,1,0.36,1)"
                : holding ? "filter 300ms ease, opacity 300ms ease" : "filter 200ms ease, opacity 200ms ease",
              pointerEvents: "none"
            }} className="flex flex-col items-center justify-center w-full">
              {p.isImposter ? (
                <div className="w-full flex flex-col items-center gap-5">
                  <div className="pill-badge bg-[var(--color-danger-soft)] border border-[var(--color-danger)]/25 px-6 py-2.5">
                    <span className="font-head text-base text-[var(--color-danger)]">Imposter</span>
                  </div>
                  <p className="text-[11px] text-[var(--color-text-3)] uppercase tracking-widest">Your Hint</p>
                  <p className="font-head text-6xl text-[var(--color-accent-light)] leading-none break-words">{p.hint}</p>
                  <p className="text-[11px] text-[var(--color-text-4)] mt-4">Blend in. Don't get caught.</p>
                </div>
              ) : (
                <div className="w-full flex flex-col items-center gap-5">
                  <div className="pill-badge bg-[var(--color-safe-soft)] border border-[var(--color-safe)]/25 px-6 py-2.5">
                    <span className="font-head text-base text-[var(--color-safe)]">Player</span>
                  </div>
                  <p className="text-[11px] text-[var(--color-text-3)] uppercase tracking-widest">Your Word</p>
                  <p className="font-head text-6xl text-[var(--color-text-1)] leading-none break-words">{p.word}</p>
                  <p className="text-[11px] text-[var(--color-text-4)] mt-4">Describe it. Find the fake.</p>
                </div>
              )}
            </div>

            {/* Prompt */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 pointer-events-none"
              style={{ opacity: holding ? 0 : 1, transition: "opacity 300ms ease" }}>
              <div className="w-16 h-16 rounded-2xl bg-white/[0.03] flex items-center justify-center a-br border border-white/[0.06]">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
                </svg>
              </div>
              <div className="text-center space-y-1.5">
                <p className="font-head text-xl text-[var(--color-text-1)]">Hold to Reveal</p>
                <p className="text-[10px] text-[var(--color-text-4)]">Keep holding for 1 second</p>
              </div>
            </div>

            {/* Loading spinner */}
            {holding && !revealed && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-16 h-16 rounded-full border-2 border-[var(--color-accent)]/30 border-t-[var(--color-accent)]"
                  style={{ animation: "spin 800ms linear infinite" }} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer — cheat zone is ABOVE the button, always visible and touchable */}
      <div className="relative z-[91]">
        {/* Cheat zone — 4 hidden taps */}
        <button
          type="button"
          onClick={handleFooterTap}
          className="pt-6 pb-5 flex items-center justify-center w-full bg-transparent border-none cursor-default select-none"
          style={{ minHeight: "60px", WebkitUserSelect: "none", userSelect: "none" }}
        >
          <div className="flex items-center gap-4 opacity-25 pointer-events-none">
            <div className="h-px w-10 bg-[var(--color-text-4)]" />
            <span className="font-head text-[12px] tracking-[0.3em] text-[var(--color-text-4)]">Find the Imposter</span>
            <div className="h-px w-10 bg-[var(--color-text-4)]" />
          </div>
        </button>

        {/* Pass button */}
        <div className="pb-8 sa-b">
          <button onClick={handlePass} disabled={phase === "exit"}
            className={`liq w-full ${phase === "exit" ? "opacity-0" : ""}`}
            style={{ transition: "opacity 300ms ease" }}>
            {isLast ? "Everyone's Done" : "Pass to Next Player"}
          </button>
        </div>
      </div>
    </div>
  );
}
