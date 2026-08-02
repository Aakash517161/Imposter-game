import { useState, useEffect, useRef } from "react";
interface Props { playerCount: number; onConfirm: (names: string[], forcedIds: number[]) => void; onBack: () => void; }

const vibrate = (ms: number | number[]) => { try { window.navigator?.vibrate?.(ms); } catch {} };

export default function PlayerSetup({ playerCount, onConfirm, onBack }: Props) {
  const [names, setNames] = useState(Array.from({ length: playerCount }, (_, i) => `Player ${i + 1}`));
  const [edit, setEdit] = useState(false);
  const [forcedImposterIds, setForcedImposterIds] = useState<number[]>([]);
  const [activeFeedbackId, setActiveFeedbackId] = useState<number | null>(null);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => { setNames(Array.from({ length: playerCount }, (_, i) => `Player ${i + 1}`)); }, [playerCount]);

  const handlePointerDown = (id: number) => {
    pressTimer.current = setTimeout(() => {
      setForcedImposterIds(prev => {
        const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
        setActiveFeedbackId(id);
        if (feedbackTimer.current) clearTimeout(feedbackTimer.current);
        feedbackTimer.current = setTimeout(() => setActiveFeedbackId(null), 1000);
        if (window.navigator.vibrate) window.navigator.vibrate(40);
        return next;
      });
    }, 700);
  };
  const handlePointerUp = () => { if (pressTimer.current) clearTimeout(pressTimer.current); };

  return (
    <div className="min-h-dvh flex flex-col sa-t max-w-[420px] mx-auto w-full">
      <div className="flex items-center gap-4 pt-6 pb-4 a-sd">
        <button onClick={() => { vibrate(10); onBack(); }} className="liq-ghost !p-0 w-11 h-11 !min-h-0 flex items-center justify-center !rounded-xl">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
        </button>
        <h2 className="font-head text-lg text-[var(--color-text-1)]">Players</h2>
      </div>

      {/* Big edit toggle */}
      <div className="pt-1 pb-4 a-fi">
        <button onClick={() => { vibrate(10); setEdit(!edit); }} className={`ch w-full py-4 text-[13px] font-semibold !rounded-xl ${edit ? "ch-on" : "ch-off"}`}>
          <div className="flex items-center justify-center gap-3">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            <span>{edit ? "Done Editing" : "Edit Names"}</span>
          </div>
        </button>
      </div>

      <div className="flex-1 py-1 space-y-2.5 overflow-y-auto sg">
        {names.map((name, i) => (
          <div key={i} className="panel p-4 flex items-center gap-4 a-up relative"
            onPointerDown={() => handlePointerDown(i)} onPointerUp={handlePointerUp} onPointerLeave={handlePointerUp}
            style={{ touchAction: 'none' }}>
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-dark)] flex items-center justify-center text-[#1a1a12] font-head text-sm shrink-0">{i + 1}</div>
            {edit ? (
              <input type="text" value={name} onChange={(e) => { const u = [...names]; u[i] = e.target.value; setNames(u); }}
                placeholder={`Player ${i + 1}`} maxLength={20}
                className="flex-1 min-w-0 bg-white/[0.04] border border-white/[0.06] rounded-xl px-4 py-3 text-[var(--color-text-1)] text-[14px] placeholder-[var(--color-text-4)] focus:outline-none focus:border-[var(--color-accent)]/30 transition-colors" />
            ) : (
              <span className="flex-1 text-[var(--color-text-1)] text-[14px] min-w-0 break-words">{name}</span>
            )}
            {activeFeedbackId === i && (
              <div className={`w-2.5 h-2.5 rounded-full absolute right-5 top-1/2 -translate-y-1/2 ${forcedImposterIds.includes(i) ? 'bg-[var(--color-accent)]' : 'bg-white/10'}`}
                   style={{ boxShadow: forcedImposterIds.includes(i) ? '0 0 8px var(--color-accent)' : 'none' }} />
            )}
          </div>
        ))}
      </div>

      <div className="pt-4 pb-6 sa-b">
        <button onClick={() => { vibrate(15); onConfirm(names.map((n, i) => n.trim() || `Player ${i + 1}`), forcedImposterIds); }} className="liq w-full">Continue</button>
      </div>
    </div>
  );
}
