import React from 'react';
import { CombatTheater, VehicleModelType } from '../types/game';
import { soundEngine } from '../audio/soundEngine';

interface BootSplashScreenProps {
  onStartGame: () => void;
  onOpenSettings: () => void;
  onOpenHangar?: () => void;
  onOpenTheaters?: () => void;
  onOpenHowTo?: () => void;
  cash?: number;
  activeTheater?: CombatTheater;
  activeVehicleId?: VehicleModelType;
  settings?: unknown;
}

export const BootSplashScreen: React.FC<BootSplashScreenProps> = ({
  onStartGame, onOpenSettings, onOpenHangar, onOpenTheaters, onOpenHowTo, cash, activeTheater,
}) => {
  const press = (fn?: () => void) => () => { soundEngine.playRadioClick(); fn?.(); };
  const btn = 'w-full min-h-11 rounded-xl border border-slate-600/70 bg-slate-950/75 px-4 py-3 text-xs font-black uppercase tracking-widest text-slate-100 backdrop-blur hover:border-amber-400 hover:text-amber-300 active:scale-[0.98] cursor-pointer';
  return (
    <div className="fixed inset-0 w-full h-[100dvh] flex flex-col justify-end items-center bg-black overflow-hidden select-none">
      <div className="absolute inset-0 z-0">
        <img src="/art/title_key_art.webp" alt="" aria-hidden="true" className="w-full h-full object-cover object-center" referrerPolicy="no-referrer" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
      </div>
      <div className="relative z-10 w-[min(92vw,380px)] max-h-full overflow-y-auto pt-4 flex flex-col items-center gap-2" style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}>
        <h1 className="font-display text-center text-3xl sm:text-4xl font-black uppercase tracking-wide text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">USA Commander</h1>
        <div className="font-tactical text-center text-[11px] font-bold uppercase tracking-[0.35em] text-amber-400">Tactical Strike 3D</div>
        {activeTheater && (
          <div className="text-center text-[11px] font-mono text-slate-300">
            {activeTheater.name} · War Chest ${(cash ?? 0).toLocaleString()}
          </div>
        )}
        <button onClick={press(onStartGame)} autoFocus className="mt-1 w-full rounded-xl bg-amber-500 px-4 py-3.5 text-sm font-black uppercase tracking-widest text-slate-950 shadow-[0_0_24px_rgba(245,158,11,0.45)] hover:bg-amber-400 active:scale-[0.98] cursor-pointer">Deploy</button>
        <div className="grid grid-cols-2 gap-2 w-full">
          <button onClick={press(onOpenHangar)} className={btn}>Hangar</button>
          <button onClick={press(onOpenTheaters)} className={btn}>Theaters</button>
          <button onClick={press(onOpenHowTo)} className={btn}>How to Play</button>
          <button onClick={press(onOpenSettings)} className={btn}>Settings</button>
        </div>
        <div className="text-[11px] font-mono text-slate-300">Progress saves on this device · Fictional conflict</div>
      </div>
    </div>
  );
};
