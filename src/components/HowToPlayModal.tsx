import React from 'react';
import { useModalA11y, backdropClose } from './useModalA11y';
import { X, Crosshair, Truck, ShieldAlert, Trophy } from 'lucide-react';

interface Props { isOpen: boolean; onClose: () => void; }

export const HowToPlayModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const dialogRef = useModalA11y<HTMLDivElement>(isOpen, onClose);
  if (!isOpen) return null;
  const rows = [
    { icon: <Truck className="w-5 h-5 text-amber-400" />, title: 'Drive & ram',
      body: 'WASD / arrow keys or the on-screen joystick. Space (or NITRO) boosts. Ram Iron Legion structures, sentries and convoys to earn War Chest cash.' },
    { icon: <Crosshair className="w-5 h-5 text-cyan-400" />, title: 'Call strikes',
      body: 'Tap a target in the 3D view (or press FIRE) to launch the selected strike asset. Watch its cooldown ring. Unlock stronger assets in the Hangar.' },
    { icon: <ShieldAlert className="w-5 h-5 text-red-400" />, title: 'Protect your hull',
      body: 'Hostile convoys and SAM sites shoot back. Break contact for a few seconds to field-repair. At zero hull the mission fails and recovery costs 10% of your War Chest (max $50,000).' },
    { icon: <Trophy className="w-5 h-5 text-emerald-400" />, title: 'Win the theater',
      body: 'Destroy 100% of a theater to pacify it, claim the victory bonus, then deploy to the next theater. Complete Commander directives for extra bounties. Progress saves automatically on this device.' },
  ];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/85 backdrop-blur-md" onClick={backdropClose(onClose)}>
      <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="howto-title" className="w-full max-w-lg rounded-2xl border border-amber-500/40 bg-slate-900 shadow-2xl overflow-hidden max-h-[92dvh] overflow-y-auto outline-none">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <h2 id="howto-title" className="font-display font-black uppercase tracking-wide text-slate-100">How to Play</h2>
          <button onClick={onClose} aria-label="Close how to play" className="min-w-11 min-h-11 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 space-y-4">
          {rows.map((r) => (
            <div key={r.title} className="flex gap-3">
              <div className="shrink-0 p-2 rounded-xl bg-slate-950/60 border border-slate-800 h-fit">{r.icon}</div>
              <div>
                <div className="text-sm font-bold text-slate-100">{r.title}</div>
                <p className="text-xs leading-relaxed text-slate-400 mt-0.5">{r.body}</p>
              </div>
            </div>
          ))}
          <p className="text-[11px] text-slate-400">Pause with Esc, P, or the pause button in the top bar. Fictional conflict: the Iron Legion, its theaters and the Thunder Bomb are invented; no real unit or agency endorses this game.</p>
          <button onClick={onClose} autoFocus className="w-full rounded-xl bg-amber-500 px-4 py-3 text-sm font-black uppercase tracking-wider text-slate-950 hover:bg-amber-400 cursor-pointer">Got it — deploy</button>
        </div>
      </div>
    </div>
  );
};
