import React, { useState, useEffect, useRef } from 'react';
import { useModalA11y, backdropClose } from './useModalA11y';
import {
  X,
  Sliders,
  Volume2,
  Tv,
  Crosshair,
  Share2,
  ShieldCheck,
  Check,
  RotateCcw,
  Sparkles,
  Link as LinkIcon,
  CheckCircle2,
  Cloud,
  CloudUpload,
  Trophy,
  LogIn,
  LogOut,
  User as UserIcon,
  Car
} from 'lucide-react';
import { GameSettings, TacticalOverlaySettings } from '../types/game';
import { soundEngine } from '../audio/soundEngine';
import { auth } from '../firebase/config';
import {
  signInWithGoogle,
  logOutUser,
  fetchGlobalLeaderboard,
  LeaderboardItem
} from '../firebase/firestoreService';
import { onAuthStateChanged, User } from 'firebase/auth';
import { isNativeApp } from '../utils/platform';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (newSettings: Partial<GameSettings>) => void;
  onResetProgress: () => void;
  onManualCloudSync?: () => Promise<boolean>;
  isSyncing?: boolean;
}

type TabType = 'video' | 'audio' | 'overlays' | 'social' | 'leaderboard' | 'compliance';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onResetProgress,
  onManualCloudSync,
  isSyncing = false
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('video');
  const [resetConfirmOpen, setResetConfirmOpen] = useState<boolean>(false);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [leaderboardList, setLeaderboardList] = useState<LeaderboardItem[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState<boolean>(false);
  const [leaderboardError, setLeaderboardError] = useState<boolean>(false);
  const dialogRef = useModalA11y<HTMLDivElement>(isOpen, onClose);
  const notifyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const nativeApp = isNativeApp();
  useEffect(() => {
    if (nativeApp) return;
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (nativeApp) return;
    if (activeTab === 'leaderboard') {
      setLoadingLeaderboard(true);
      setLeaderboardError(false);
      fetchGlobalLeaderboard()
        .then((items) => {
          setLeaderboardList(items);
        })
        .catch(() => setLeaderboardError(true))
        .finally(() => setLoadingLeaderboard(false));
    }
  }, [activeTab]);

  if (!isOpen) return null;

  const showNotification = (msg: string) => {
    setNotificationMsg(msg);
    if (notifyTimer.current) clearTimeout(notifyTimer.current);
    notifyTimer.current = setTimeout(() => setNotificationMsg(null), 3500);
  };

  const updateOverlay = (key: keyof TacticalOverlaySettings, value: boolean) => {
    soundEngine.playRadioClick();
    onUpdateSettings({
      overlays: {
        ...settings.overlays,
        [key]: value
      }
    });
  };

  const handleGoogleAuth = async () => {
    try {
    if (currentUser) {
      await logOutUser();
      showNotification('Signed out from Google Firebase.');
    } else {
      const user = await signInWithGoogle();
      if (user) {
        showNotification(`Welcome, Commander ${user.displayName || 'Authorized User'}!`);
      } else {
        showNotification('Google Sign-In canceled or running in offline mode.');
      }
    }
    } catch {
      showNotification('Sign-in failed. Check your connection and try again.');
    }
  };

  const handleCloudSync = async () => {
    if (!onManualCloudSync) return;
    let ok = false;
    try {
      ok = await onManualCloudSync();
    } catch {
      showNotification('Cloud sync failed. Your local save is unchanged.');
      return;
    }
    if (ok) {
      showNotification('Tactical campaign successfully backed up to Firestore!');
    } else {
      showNotification('Cloud sync complete (local fallback active).');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in" onClick={backdropClose(onClose)}>
      <div ref={dialogRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="settings-title" className="relative w-full max-w-3xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] outline-none">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-slate-800 bg-slate-900/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 id="settings-title" className="text-base sm:text-lg font-display font-black text-slate-100 uppercase tracking-wide">
                Tactical Command Settings
              </h2>
              <p className="text-[11px] text-slate-400">
                Configure graphics, telemetry and audio
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close settings"
            className="min-w-11 min-h-11 flex items-center justify-center shrink-0 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notification Toast */}
        {notificationMsg && (
          <div role="status" aria-live="polite" className="mx-4 sm:mx-6 mt-3 px-4 py-2 rounded-xl bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 text-xs font-mono flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{notificationMsg}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div role="tablist" aria-label="Settings sections" className="flex items-center gap-1 px-3 sm:px-6 pt-3 border-b border-slate-800 bg-slate-950/40 overflow-x-auto no-scrollbar shrink-0">
          <button
            role="tab" aria-selected={activeTab === 'video'} onClick={() => setActiveTab('video')}
            className={`min-h-11 px-4 py-2.5 text-xs font-tactical font-bold rounded-t-xl transition-all cursor-pointer flex items-center gap-2 border-b-2 whitespace-nowrap ${
              activeTab === 'video'
                ? 'border-amber-400 text-amber-400 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Tv className="w-4 h-4" /> Video Quality
          </button>
          <button
            role="tab" aria-selected={activeTab === 'audio'} onClick={() => setActiveTab('audio')}
            className={`min-h-11 px-4 py-2.5 text-xs font-tactical font-bold rounded-t-xl transition-all cursor-pointer flex items-center gap-2 border-b-2 whitespace-nowrap ${
              activeTab === 'audio'
                ? 'border-amber-400 text-amber-400 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Volume2 className="w-4 h-4" /> Audio & Radio
          </button>
          <button
            role="tab" aria-selected={activeTab === 'overlays'} onClick={() => setActiveTab('overlays')}
            className={`min-h-11 px-4 py-2.5 text-xs font-tactical font-bold rounded-t-xl transition-all cursor-pointer flex items-center gap-2 border-b-2 whitespace-nowrap ${
              activeTab === 'overlays'
                ? 'border-amber-400 text-amber-400 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Crosshair className="w-4 h-4" /> Tactical HUD & Sensors
          </button>
          {!nativeApp && (<button
            role="tab" aria-selected={activeTab === 'leaderboard'} onClick={() => setActiveTab('leaderboard')}
            className={`min-h-11 px-4 py-2.5 text-xs font-tactical font-bold rounded-t-xl transition-all cursor-pointer flex items-center gap-2 border-b-2 whitespace-nowrap ${
              activeTab === 'leaderboard'
                ? 'border-amber-400 text-amber-400 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Trophy className="w-4 h-4" /> Leaderboard
          </button>)}
          {!nativeApp && (<button
            role="tab" aria-selected={activeTab === 'social'} onClick={() => setActiveTab('social')}
            className={`min-h-11 px-4 py-2.5 text-xs font-tactical font-bold rounded-t-xl transition-all cursor-pointer flex items-center gap-2 border-b-2 whitespace-nowrap ${
              activeTab === 'social'
                ? 'border-amber-400 text-amber-400 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cloud className="w-4 h-4" /> Cloud Sync
          </button>)}
          <button
            role="tab" aria-selected={activeTab === 'compliance'} onClick={() => setActiveTab('compliance')}
            className={`min-h-11 px-4 py-2.5 text-xs font-tactical font-bold rounded-t-xl transition-all cursor-pointer flex items-center gap-2 border-b-2 whitespace-nowrap ${
              activeTab === 'compliance'
                ? 'border-amber-400 text-amber-400 bg-slate-900'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" /> Compliance & Legal
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 min-h-0 space-y-6">
          {/* TAB 1: VIDEO QUALITY */}
          {activeTab === 'video' && (
            <div className="space-y-5">
              {/* Presets */}
              <div>
                <label className="block text-xs font-tactical font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Graphics Preset Quality
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['low', 'medium', 'high', 'ultra'] as const).map((level) => (
                    <button
                      key={level}
                      aria-pressed={settings.graphicsQuality === level} onClick={() => onUpdateSettings({ graphicsQuality: level })}
                      className={`min-h-11 py-2 px-3 rounded-xl border text-xs font-tactical font-bold capitalize transition-all cursor-pointer ${
                        settings.graphicsQuality === level
                          ? 'bg-amber-500/20 border-amber-500 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                          : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Target FPS */}
              <div>
                <label className="block text-xs font-tactical font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Target FPS Frame Rate
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {([30, 60, 120] as const).map((rate) => (
                    <button
                      key={rate}
                      aria-pressed={settings.fpsTarget === rate} onClick={() => onUpdateSettings({ fpsTarget: rate })}
                      className={`min-h-11 py-2 px-3 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer ${
                        settings.fpsTarget === rate
                          ? 'bg-sky-500/20 border-sky-500 text-sky-300'
                          : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {rate} FPS
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-tactical font-bold text-slate-200">Dynamic Shadows</div>
                    <div className="text-[10px] text-slate-400">Directional shadow maps on 3D buildings</div>
                  </div>
                  <label className="min-w-11 min-h-11 flex items-center justify-center cursor-pointer shrink-0"><input
                    type="checkbox"
                    aria-label="Dynamic Shadows" checked={settings.shadows}
                    onChange={(e) => onUpdateSettings({ shadows: e.target.checked })}
                    className="w-6 h-6 shrink-0 accent-amber-500 rounded cursor-pointer"
                  /></label>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-tactical font-bold text-slate-200">Post-Processing Bloom</div>
                    <div className="text-[10px] text-slate-400">Explosion glow and thunder flash bloom</div>
                  </div>
                  <label className="min-w-11 min-h-11 flex items-center justify-center cursor-pointer shrink-0"><input
                    type="checkbox"
                    aria-label="Post-Processing Bloom" checked={settings.postProcessing}
                    onChange={(e) => onUpdateSettings({ postProcessing: e.target.checked })}
                    className="w-6 h-6 shrink-0 accent-amber-500 rounded cursor-pointer"
                  /></label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: AUDIO */}
          {activeTab === 'audio' && (
            <div className="space-y-5">
              {/* Master Volume */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="setting-masterVolume" className="text-xs font-tactical font-bold text-slate-300 uppercase tracking-wider">
                    Master Volume
                  </label>
                  <span className="text-xs font-mono text-amber-400">
                    {Math.round(settings.masterVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  id="setting-masterVolume" value={settings.masterVolume}
                  onChange={(e) => onUpdateSettings({ masterVolume: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* SFX Volume */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="setting-sfxVolume" className="text-xs font-tactical font-bold text-slate-300 uppercase tracking-wider">
                    Sound Effects & Explosions
                  </label>
                  <span className="text-xs font-mono text-amber-400">
                    {Math.round(settings.sfxVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  id="setting-sfxVolume" value={settings.sfxVolume}
                  onChange={(e) => onUpdateSettings({ sfxVolume: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Commander Voiceover Volume */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="setting-commanderVoiceVolume" className="text-xs font-tactical font-bold text-slate-300 uppercase tracking-wider">
                    Commander Directives Voiceover
                  </label>
                  <span className="text-xs font-mono text-amber-400">
                    {Math.round(settings.commanderVoiceVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  id="setting-commanderVoiceVolume" value={settings.commanderVoiceVolume}
                  onChange={(e) =>
                    onUpdateSettings({ commanderVoiceVolume: parseFloat(e.target.value) })
                  }
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Audio Toggles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-tactical font-bold text-slate-200">Commander Audio Voice</div>
                    <div className="text-[10px] text-slate-400">Synthesize verbal orders from the Commander</div>
                  </div>
                  <label className="min-w-11 min-h-11 flex items-center justify-center cursor-pointer shrink-0"><input
                    type="checkbox"
                    aria-label="Commander Audio Voice" checked={settings.commanderVoice}
                    onChange={(e) => onUpdateSettings({ commanderVoice: e.target.checked })}
                    className="w-6 h-6 shrink-0 accent-amber-500 rounded cursor-pointer"
                  /></label>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-tactical font-bold text-slate-200">Tactical Radio Chatter</div>
                    <div className="text-[10px] text-slate-400">Pilot confirmations & radio clicks</div>
                  </div>
                  <label className="min-w-11 min-h-11 flex items-center justify-center cursor-pointer shrink-0"><input
                    type="checkbox"
                    aria-label="Tactical Radio Chatter" checked={settings.radioChatter}
                    onChange={(e) => onUpdateSettings({ radioChatter: e.target.checked })}
                    className="w-6 h-6 shrink-0 accent-amber-500 rounded cursor-pointer"
                  /></label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TACTICAL HUD & SENSORS */}
          {activeTab === 'overlays' && (
            <div className="space-y-4">
              <div className="p-3 rounded-xl bg-sky-950/30 border border-sky-500/30 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-tactical font-bold text-sky-200 uppercase tracking-wide flex items-center gap-1.5">
                    <Crosshair className="w-4 h-4 text-sky-400" /> MIL-SPEC TACTICAL SENSOR SUITE
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Real-time command telemetry, damage tracking, and target diagnostics
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Camera Follow Jeep */}
                <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-tactical font-bold text-amber-300 flex items-center gap-1.5">
                      <Car className="w-3.5 h-3.5" /> Follow-Cam Lock to Vehicle
                    </div>
                    <div className="text-[10px] text-slate-400">Camera tracks behind the player vehicle</div>
                  </div>
                  <label className="min-w-11 min-h-11 flex items-center justify-center cursor-pointer shrink-0"><input
                    type="checkbox"
                    aria-label="Follow-Cam Lock to Vehicle" checked={settings.overlays.cameraFollowJeep}
                    onChange={(e) => updateOverlay('cameraFollowJeep', e.target.checked)}
                    className="w-6 h-6 shrink-0 accent-amber-500 rounded cursor-pointer"
                  /></label>
                </div>

                {/* Target Reticle */}
                <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-tactical font-bold text-slate-200">Target Reticle & Blast Ring</div>
                    <div className="text-[10px] text-slate-400">Airstrike laser designator and tactical radius zone</div>
                  </div>
                  <label className="min-w-11 min-h-11 flex items-center justify-center cursor-pointer shrink-0"><input
                    type="checkbox"
                    aria-label="Target Reticle and Blast Ring" checked={settings.overlays.targetReticle}
                    onChange={(e) => updateOverlay('targetReticle', e.target.checked)}
                    className="w-6 h-6 shrink-0 accent-sky-500 rounded cursor-pointer"
                  /></label>
                </div>

                {/* Combat Damage Readouts */}
                <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-tactical font-bold text-slate-200">Combat Damage Readouts</div>
                    <div className="text-[10px] text-slate-400">Live military strike hit numbers & kinetic damage</div>
                  </div>
                  <label className="min-w-11 min-h-11 flex items-center justify-center cursor-pointer shrink-0"><input
                    type="checkbox"
                    aria-label="Combat Damage Readouts" checked={settings.overlays.targetTelemetry}
                    onChange={(e) => updateOverlay('targetTelemetry', e.target.checked)}
                    className="w-6 h-6 shrink-0 accent-sky-500 rounded cursor-pointer"
                  /></label>
                </div>

                {/* Target Structural Integrity */}
                <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-tactical font-bold text-slate-200">Target Structural Integrity Bars</div>
                    <div className="text-[10px] text-slate-400">Live HP bars over hovered buildings & targets</div>
                  </div>
                  <label className="min-w-11 min-h-11 flex items-center justify-center cursor-pointer shrink-0"><input
                    type="checkbox"
                    aria-label="Target Structural Integrity Bars" checked={settings.overlays.targetHealthBars}
                    onChange={(e) => updateOverlay('targetHealthBars', e.target.checked)}
                    className="w-6 h-6 shrink-0 accent-sky-500 rounded cursor-pointer"
                  /></label>
                </div>

                {/* Auto Salvage Drone */}
                <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-tactical font-bold text-slate-200">Automated Salvage Drone</div>
                    <div className="text-[10px] text-slate-400">Instantly recovers scrap and intel for war chest cash</div>
                  </div>
                  <label className="min-w-11 min-h-11 flex items-center justify-center cursor-pointer shrink-0"><input
                    type="checkbox"
                    aria-label="Automated Salvage Drone" checked={settings.overlays.autoScrapRecovery}
                    onChange={(e) => updateOverlay('autoScrapRecovery', e.target.checked)}
                    className="w-6 h-6 shrink-0 accent-sky-500 rounded cursor-pointer"
                  /></label>
                </div>

                {/* Low Detail Mode */}
                <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-tactical font-bold text-slate-200">Low Detail Optimization</div>
                    <div className="text-[10px] text-slate-400">Reduces particle counts for peak mobile performance</div>
                  </div>
                  <label className="min-w-11 min-h-11 flex items-center justify-center cursor-pointer shrink-0"><input
                    type="checkbox"
                    aria-label="Low Detail Optimization" checked={settings.overlays.lowDetailMode}
                    onChange={(e) => updateOverlay('lowDetailMode', e.target.checked)}
                    className="w-6 h-6 shrink-0 accent-sky-500 rounded cursor-pointer"
                  /></label>
                </div>

                {/* Entity Hider */}
                <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-tactical font-bold text-slate-200">Suppress Debris Physics</div>
                    <div className="text-[10px] text-slate-400">Hides falling debris physics for maximum frame rate</div>
                  </div>
                  <label className="min-w-11 min-h-11 flex items-center justify-center cursor-pointer shrink-0"><input
                    type="checkbox"
                    aria-label="Suppress Debris Physics" checked={settings.overlays.entityHider}
                    onChange={(e) => updateOverlay('entityHider', e.target.checked)}
                    className="w-6 h-6 shrink-0 accent-sky-500 rounded cursor-pointer"
                  /></label>
                </div>

                {/* FPS Counter */}
                <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-tactical font-bold text-slate-200">FPS Monitor</div>
                    <div className="text-[10px] text-slate-400">Display live frame rate counter in corner</div>
                  </div>
                  <label className="min-w-11 min-h-11 flex items-center justify-center cursor-pointer shrink-0"><input
                    type="checkbox"
                    aria-label="FPS Monitor" checked={settings.overlays.showFpsCounter}
                    onChange={(e) => updateOverlay('showFpsCounter', e.target.checked)}
                    className="w-6 h-6 shrink-0 accent-sky-500 rounded cursor-pointer"
                  /></label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: LEADERBOARD */}
          {activeTab === 'leaderboard' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-display font-black text-amber-300 uppercase tracking-wide flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-amber-400" /> Top Commanders Worldwide
                  </h4>
                  <p className="text-xs text-slate-400">
                    Highest global total destruction cash recorded in Firebase Firestore
                  </p>
                </div>
                <button
                  onClick={() => {
                    setLoadingLeaderboard(true);
                    setLeaderboardError(false);
                    fetchGlobalLeaderboard()
                      .then((items) => setLeaderboardList(items))
                      .catch(() => setLeaderboardError(true))
                      .finally(() => setLoadingLeaderboard(false));
                  }}
                  disabled={loadingLeaderboard}
                  aria-busy={loadingLeaderboard}
                  className="min-h-11 px-3 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold cursor-pointer disabled:opacity-50"
                >
                  Refresh
                </button>
              </div>

              {loadingLeaderboard ? (
                <div role="status" className="py-12 text-center text-xs font-mono text-slate-400 animate-pulse">
                  Querying Firebase Firestore global records...
                </div>
              ) : leaderboardError ? (
                <div role="alert" className="py-12 text-center text-xs font-mono text-rose-300">
                  Could not load the leaderboard. Check your connection, then tap Refresh.
                </div>
              ) : leaderboardList.length === 0 ? (
                <div className="py-12 text-center text-xs font-mono text-slate-400">
                  No public leaderboard entries yet. Be the first commander to sync your score!
                </div>
              ) : (
                <div className="space-y-2">
                  {leaderboardList.map((entry, idx) => (
                    <div
                      key={entry.userId || idx}
                      className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 flex items-center justify-between text-xs font-mono"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-6 text-center font-bold ${
                            idx === 0
                              ? 'text-amber-400'
                              : idx === 1
                              ? 'text-slate-300'
                              : idx === 2
                              ? 'text-amber-600'
                              : 'text-slate-400'
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <div>
                          <div className="font-bold text-slate-200">
                            {entry.commanderName || 'Anonymous Commander'}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {entry.highestTheater || 'metropolis_alpha'} · {entry.thunderStrikes ? '⚡ Thunder Certified' : 'Conventional'}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-amber-400">
                          ${(entry.devastationScore || 0).toLocaleString()}
                        </div>
                        <div className="text-[10px] text-slate-400">Total Devastation</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: FIREBASE CLOUD SYNC */}
          {activeTab === 'social' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden shrink-0">
                    {currentUser?.photoURL ? (
                      <img src={currentUser.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <UserIcon className="w-6 h-6 text-slate-400" />
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-200">
                      {currentUser ? currentUser.displayName || 'Authorized User' : 'Guest Commander'}
                    </div>
                    <div className="text-xs text-slate-400">
                      {currentUser ? currentUser.email : 'Local device storage active (Sign in to sync)'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    onClick={handleGoogleAuth}
                    className={`min-h-11 py-2 px-4 rounded-xl text-xs font-tactical font-bold flex items-center gap-2 cursor-pointer transition-all ${
                      currentUser
                        ? 'bg-rose-950/60 hover:bg-rose-900/60 border border-rose-600/50 text-rose-300'
                        : 'bg-emerald-600 hover:bg-emerald-500 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                    }`}
                  >
                    {currentUser ? <LogOut className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
                    {currentUser ? 'Sign Out' : 'Sign in with Google'}
                  </button>

                  <button
                    onClick={handleCloudSync}
                    disabled={isSyncing}
                    className="min-h-11 py-2 px-4 rounded-xl text-xs font-tactical font-bold bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                  >
                    <CloudUpload className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                    {isSyncing ? 'Syncing...' : 'Sync Cloud Save'}
                  </button>
                </div>
              </div>

              {/* Reset Game Section */}
              <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-900/30 flex items-center justify-between">
                <div>
                  <div className="text-xs font-tactical font-bold text-rose-300">
                    Reset War Campaign Progress
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Clear local cash, weapon upgrades, and reset back to the initial alert state
                  </div>
                </div>
                {resetConfirmOpen ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setResetConfirmOpen(false)}
                      className="min-h-11 px-3 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-mono cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        onResetProgress();
                        setResetConfirmOpen(false);
                        showNotification('Campaign state reset to initial.');
                      }}
                      className="min-h-11 px-3 py-2 rounded-lg bg-rose-600 text-white text-xs font-mono font-bold cursor-pointer"
                    >
                      Confirm Reset
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setResetConfirmOpen(true)}
                    className="min-h-11 px-3 py-2 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-700 text-rose-300 text-xs font-tactical font-bold cursor-pointer transition-colors"
                  >
                    Reset Data
                  </button>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: COMPLIANCE & LEGAL */}
          {activeTab === 'compliance' && (
            <div className="space-y-4 text-xs text-slate-400 font-mono">
              <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800">
                <div className="font-bold text-slate-200 mb-1">USA Commander: Tactical Strike 3D</div>
                <div>Fictional tactical action game. The Iron Legion, its theaters and the Thunder Bomb are invented; no real military unit or agency endorses this game.</div>
<div className="mt-2 text-[10px] text-slate-400">
                  Android version: progress is stored only on this device. No account, ads, purchases, chat or analytics. Reset progress below to erase the local save. War Chest cash is fictional in-game currency — it cannot be bought with real money.
                </div>
                <div className="mt-2 text-[10px] text-slate-400">
                  Privacy policy: https://mindoblivion.github.io/game-privacy/usa-commander/ · Contact: phatass731@gmail.com
                </div>
                <div className="mt-2 text-[10px] text-slate-400">
                  Open-source software: React, React DOM, Three.js and Capacitor (MIT License); Lucide icons and canvas-confetti (ISC License); tslib (0BSD License). Full license ledger: LICENSES.md in the project repository.
                </div>
              </div>
              <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-900/30 flex items-center justify-between">
                <div>
                  <div className="text-xs font-tactical font-bold text-rose-300">Reset Campaign Progress</div>
                  <div className="text-[11px] text-slate-400">Erase the local save on this device and start over.</div>
                </div>
                {resetConfirmOpen ? (
                  <div className="flex items-center gap-2">
                    <button onClick={() => setResetConfirmOpen(false)} className="min-h-11 px-3 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-mono cursor-pointer">Cancel</button>
                    <button onClick={() => { onResetProgress(); setResetConfirmOpen(false); showNotification('Campaign reset.'); }} className="min-h-11 px-3 py-2 rounded-lg bg-rose-600 text-white text-xs font-mono font-bold cursor-pointer">Confirm Reset</button>
                  </div>
                ) : (
                  <button onClick={() => setResetConfirmOpen(true)} className="min-h-11 px-3 py-2 rounded-lg bg-rose-950/60 hover:bg-rose-900 border border-rose-700 text-rose-300 text-xs font-tactical font-bold cursor-pointer">Reset Data</button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3 border-t border-slate-800 bg-slate-900/40 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 shrink-0">
          <span>USA Commander: Tactical Strike 3D</span>
          <button
            onClick={onClose}
            className="min-h-11 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-tactical font-bold cursor-pointer transition-colors"
          >
            Close Settings
          </button>
        </div>
      </div>
    </div>
  );
};