import React from 'react';
import {
  Compass,
  Globe,
  Settings,
  Zap,
  Volume2,
  VolumeX,
  Flame,
  Car,
  Eye,
  CloudRain,
  Plane,
  Crosshair,
  Trophy,
  Pause
} from 'lucide-react';
import { CombatTheater, VisionMode, TacticalWeather } from '../types/game';

interface TacticalTopBarProps {
  cash: number;
  theater: CombatTheater;
  destructionPct: number;
  compassAngle: number;
  onResetCompass: () => void;
  onOpenTheaters: () => void;
  onOpenHangar: () => void;
  onOpenSettings: () => void;
  onOpenAchievements: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  fps: number;
  showFps: boolean;
  visionMode: VisionMode;
  onToggleVisionMode: () => void;
  weather: TacticalWeather;
  onCycleWeather: () => void;
  isFlightMode: boolean;
  onToggleFlightMode: () => void;
  isAerialVehicle: boolean;
  onPause?: () => void;
}

export const TacticalTopBar: React.FC<TacticalTopBarProps> = ({
  cash,
  theater,
  destructionPct,
  compassAngle,
  onResetCompass,
  onOpenTheaters,
  onOpenHangar,
  onOpenSettings,
  onOpenAchievements,
  isMuted,
  onToggleMute,
  fps,
  showFps,
  visionMode,
  onToggleVisionMode,
  weather,
  onCycleWeather,
  isFlightMode,
  onToggleFlightMode,
  isAerialVehicle,
  onPause
}) => {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-md sm:backdrop-blur-xl border-b border-slate-800/90 px-2 sm:px-6 pb-2 flex items-center justify-between gap-1 sm:gap-3 shadow-2xl pointer-events-auto select-none" style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))', paddingLeft: 'max(0.5rem, env(safe-area-inset-left))', paddingRight: 'max(0.5rem, env(safe-area-inset-right))' }}>
      {/* Zone 1: Wordmark & Classified Clearance */}
      <div className="flex items-center gap-2 sm:gap-3">
        <span className="hidden min-[420px]:flex text-sm sm:text-base font-display font-black tracking-tight text-white items-center gap-1.5 shrink-0" aria-label="USA Commander">
          <span className="text-red-500 font-black">USA</span>
          <span className="hidden sm:inline">COMMANDER</span>
        </span>

        {/* Classified Clearance Tag */}
        <span className="hidden md:inline-flex text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-red-950/90 border border-red-600/60 text-red-400 uppercase tracking-widest shrink-0">
          TS // SCI
        </span>

        {/* Current Active Theater Button */}
        <button
          onClick={onOpenTheaters}
          aria-label={`Switch combat theater, current ${theater.codename}`} className="hidden lg:flex min-h-11 items-center gap-1.5 py-1 px-2.5 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-300 text-xs font-tactical font-semibold transition-colors cursor-pointer shrink-0"
          title="Switch Combat Theater"
        >
          <Globe className="w-3.5 h-3.5 text-sky-400 shrink-0" />
          <span className="truncate max-w-[130px]">{theater.codename}</span>
        </button>

        {/* Tactical Weather Toggle */}
        <button
          onClick={onCycleWeather}
          aria-label={`Cycle weather, current ${weather.replace('_', ' ')}`} className="hidden lg:flex min-h-11 items-center gap-1.5 py-1 px-2 rounded-lg bg-slate-900/90 border border-slate-700 text-slate-300 hover:text-amber-300 text-xs font-mono transition-colors cursor-pointer"
          title="Cycle Tactical Weather Conditions"
        >
          <CloudRain className="w-3.5 h-3.5 text-sky-400" />
          <span className="uppercase text-[10px] font-bold">{weather.replace('_', ' ')}</span>
        </button>
      </div>

      {/* Zone 2: Destruction Meter & War Chest */}
      <div className="flex items-center gap-2 sm:gap-5 shrink-0">
        {/* City Destruction Metric */}
        <div className="hidden lg:flex items-center gap-2">
          <div className="text-right">
            <div className="text-[10px] uppercase font-mono text-slate-400 flex items-center justify-end gap-1">
              <Flame className="w-2.5 h-2.5 text-amber-500" /> Devastation
            </div>
            <div className="text-xs font-mono font-bold text-amber-400 leading-none">
              {destructionPct.toFixed(1)}%
            </div>
          </div>

          <div role="progressbar" aria-label="Theater devastation" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(destructionPct)} className="w-14 sm:w-24 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800 shrink-0">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-red-500 transition-all duration-300"
              style={{ width: `${Math.min(100, destructionPct)}%` }}
            />
          </div>
        </div>

        {/* War Chest Cash */}
        <div className="flex items-center gap-2 bg-slate-900 border border-emerald-500/40 px-2.5 sm:px-3 py-1 rounded-xl shadow-inner shrink-0">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <div>
            <div className="text-[10px] font-mono uppercase text-slate-400 leading-none">War Chest</div>
            <div className="text-xs sm:text-sm font-mono font-bold text-emerald-400 leading-tight">
              ${cash.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Zone 3: Vision Modes, Flight Pilot & Actions */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* NVG / FLIR Vision Mode Switch */}
        <button
          onClick={onToggleVisionMode}
          aria-label={`Vision mode: ${visionMode === 'normal' ? 'optical' : visionMode === 'nvg' ? 'night vision' : 'thermal'}. Activate to change.`}
          aria-pressed={visionMode !== 'normal'}
          className={`min-w-11 min-h-11 flex items-center justify-center gap-1 px-2 py-1 rounded-lg border text-xs font-mono font-bold transition-all cursor-pointer ${
            visionMode === 'nvg'
              ? 'bg-emerald-950 border-emerald-500 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.4)]'
              : visionMode === 'flir_thermal'
              ? 'bg-sky-950 border-sky-400 text-sky-200 shadow-[0_0_10px_rgba(56,189,248,0.4)]'
              : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
          }`}
          title="Toggle NVG (Night Vision) / FLIR Thermal Camera"
        >
          <Eye className="w-3.5 h-3.5" />
          <span className="hidden lg:inline uppercase text-[10px]">
            {visionMode === 'normal' ? 'OPTICAL' : visionMode === 'nvg' ? 'NVG GREEN' : 'FLIR THERMAL'}
          </span>
        </button>

        {/* Pilot Flight Mode Button (If Aerial Craft Active) */}
        {isAerialVehicle && (
          <button
            onClick={onToggleFlightMode}
            aria-label={isFlightMode ? 'Pilot controls active. Activate to return to gunner controls.' : 'Take off: enable direct pilot controls'}
            aria-pressed={isFlightMode}
            className={`min-w-11 min-h-11 flex items-center justify-center gap-1 px-2.5 py-1 rounded-lg border text-xs font-mono font-bold transition-all cursor-pointer ${
              isFlightMode
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.5)] animate-pulse'
                : 'bg-amber-950/80 border-amber-500/60 text-amber-300 hover:bg-amber-900/80'
            }`}
            title="Toggle Direct Pilot / Gunner Controls"
          >
            <Plane className="w-3.5 h-3.5" />
            <span className="hidden lg:inline uppercase text-[10px]">{isFlightMode ? 'PILOT ACTIVE' : 'TAKEOFF'}</span>
          </button>
        )}

        {/* Vehicle Arsenal & Upgrades Store Catalog Button */}
        <button
          onClick={onOpenHangar}
          aria-label="Open hangar and upgrades"
          className="min-w-11 min-h-11 flex items-center justify-center gap-1.5 py-1 px-2 sm:px-2.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 border border-red-500/60 text-red-300 text-xs font-tactical font-bold transition-all cursor-pointer shadow-[0_0_12px_rgba(239,68,68,0.25)]"
          title="Vehicle Garage & Blueprint Crafting Lab"
        >
          <Car className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">HANGAR & UPGRADES</span>
        </button>

        {/* Tactical Compass */}
        <button
          onClick={onResetCompass}
          aria-label="Reset camera to face north"
          title="Reset Camera Azimuth (Face North)"
          className="relative hidden min-[420px]:flex w-11 h-11 rounded-full bg-slate-900 border border-slate-700 hover:border-amber-400 items-center justify-center transition-all cursor-pointer group shadow"
        >
          <div
            className="transition-transform duration-150"
            style={{ transform: `rotate(${-compassAngle}deg)` }}
          >
            <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-300 group-hover:text-amber-400" />
          </div>
          <span aria-hidden="true" className="absolute top-0.5 font-mono text-[9px] font-bold text-red-400">N</span>
        </button>

        {/* Mute Button */}
        <button
          onClick={onToggleMute}
          aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
          aria-pressed={isMuted}
          className="hidden min-[420px]:flex min-w-11 min-h-11 items-center justify-center rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
          title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
        >
          {isMuted ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
        </button>

        {/* Settings Cog Button */}
        <button
          onClick={onOpenSettings}
          aria-label="Open settings"
          className="min-w-11 min-h-11 flex items-center justify-center rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
          title="Video Quality & System Settings"
        >
          <Settings className="w-4 h-4 hover:rotate-45 transition-transform" />
        </button>

        {/* Achievements (previously wired in App but never rendered) */}
        <button
          onClick={onOpenAchievements}
          aria-label="Open achievements"
          title="Achievements"
          className="hidden min-[420px]:flex min-w-11 min-h-11 items-center justify-center rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-amber-300 hover:text-amber-200 transition-colors cursor-pointer"
        >
          <Trophy className="w-4 h-4" />
        </button>

        {/* Pause: the only pause path on touch (Esc/P are keyboard-only) */}
        {onPause && (
          <button
            onClick={onPause}
            aria-label="Pause game"
            title="Pause"
            className="min-w-11 min-h-11 flex items-center justify-center rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
        )}

        {showFps && (
          <span className="hidden lg:inline-flex min-h-11 items-center px-2 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono font-bold text-emerald-300" aria-label={`${fps} frames per second`}>
            {fps} FPS
          </span>
        )}
      </div>
    </header>
  );
};
