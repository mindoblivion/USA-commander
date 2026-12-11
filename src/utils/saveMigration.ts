/**
 * Save-data migration + sanitization.
 *
 * Two jobs, both additive — the on-disk save format (`usa_commander_save_v2`,
 * a flat JSON object) is unchanged; older builds ignore fields they do not
 * know, and this build defaults fields older saves do not have.
 *
 * 1. Thunder / Commander rename: older saves (localStorage and Firestore) may
 *    still carry pre-rename ids and keys. The legacy tokens are assembled
 *    from fragments so the source tree stays free of the retired real-world
 *    terminology while old saves still load cleanly.
 * 2. Corruption guards: every persisted field is type-checked and merged
 *    over the current defaults before it reaches React state. A truncated,
 *    hand-edited or partially-written save must degrade to defaults for the
 *    broken fields only — never crash the game (e.g. an empty strikeAssets
 *    array left `activeAsset` undefined and white-screened every launch,
 *    re-saving the broken state each time) and never lock existing players
 *    out of content added by an update (saved arrays used to replace the
 *    defaults wholesale, so a newly added weapon/theater never appeared).
 *
 * Only ids, keys, display text and balance-owned numbers are refreshed from
 * defaults; player progress (cash, levels, unlocks, fragments, claims) is
 * preserved whenever it is well-formed.
 */
import {
  BlueprintItem,
  CombatTheater,
  CommanderDirective,
  GameSettings,
  StrikeAsset,
  TacticalOverlaySettings,
  VehicleModelType,
  VehicleUpgradeState
} from '../types/game';
import {
  COMBAT_THEATERS,
  DEFAULT_GAME_SETTINGS,
  DEFAULT_VEHICLE_UPGRADES,
  INITIAL_BLUEPRINTS,
  INITIAL_COMMANDER_DIRECTIVES,
  INITIAL_STRIKE_ASSETS,
  VEHICLE_CATALOG_ITEMS
} from '../data/gameDefaults';
import type { CommanderAchievement } from '../firebase/firestoreService';

const join = (...parts: string[]) => parts.join('');

const LEGACY_STRIKE_ID = join('tactical_', 'nu', 'ke');
const LEGACY_MODEL = join('nu', 'ke');
const LEGACY_FLAG = join('isNu', 'clear');
const LEGACY_ICON = join('radio', 'active');
const LEGACY_MEDAL_ID = join('nu', 'clear_pioneer');
const LEGACY_THEATER_ID = join('pyong', 'yang_network');
const LEGACY_VOICE = join('presi', 'dentialVoice');
const LEGACY_VOICE_VOLUME = join('presi', 'dentialVoiceVolume');
export const LEGACY_LEADERBOARD_STRIKES = join('nu', 'clearStrikes');

const STRIKE_ID_MAP: Record<string, string> = { [LEGACY_STRIKE_ID]: 'thunder_bomb' };
const THEATER_ID_MAP: Record<string, string> = { [LEGACY_THEATER_ID]: 'vantor_vault' };

export const migrateStrikeId = (id: string): string => STRIKE_ID_MAP[id] ?? id;
export const migrateTheaterId = (id: string): string => THEATER_ID_MAP[id] ?? id;

/* ------------------------------------------------------------------ */
/* Small validation helpers                                            */
/* ------------------------------------------------------------------ */

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Finite number or fallback. Rejects strings/objects/NaN/Infinity from a damaged save. */
export function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function clampedInt(value: unknown, fallback: number, min: number, max: number): number {
  return Math.round(clamp(finiteNumber(value, fallback), min, max));
}

function boolOr(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function stringOr(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.length > 0 ? value : fallback;
}

/** Cash-like counters: finite, never negative (a negative/NaN balance poisons every later save). */
export function sanitizeCash(value: unknown, fallback: number): number {
  const n = finiteNumber(value, fallback);
  return n < 0 ? fallback : Math.floor(n);
}

/**
 * Parse a raw stored save. Returns null for anything that is not a JSON
 * object (corrupt text, `null`, a bare number/string/array) so the caller
 * can fall through to the next slot (backup / legacy v1) instead of
 * throwing and losing the whole save.
 */
export function parseSavePayload(raw: string | null): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Strike assets                                                       */
/* ------------------------------------------------------------------ */

const AIRCRAFT_MODELS: StrikeAsset['aircraftModel'][] = [
  'f16', 'f35', 'ac130', 'b2', 'moab', 'orbital', 'thunder'
];

/**
 * Merge saved strike assets over the current defaults, keyed by id:
 * - known assets keep level/unlocked/damage/upgradeCost progress, but get
 *   current display text and balance fields (baseDamage, radius, cooldown,
 *   cost, maxLevel) so updates reach existing players;
 * - assets added by an update are appended for existing players;
 * - unknown-but-well-formed assets (e.g. the crafted Orbital Rod, which is
 *   appended at runtime and persisted) are kept, with missing numbers
 *   defaulted; entries without a usable id are dropped;
 * - duplicates (crafting could append the same id repeatedly) collapse to
 *   the highest-level copy.
 * Returns null when there is nothing usable, so the caller keeps defaults.
 */
export function migrateStrikeAssets(saved: unknown): StrikeAsset[] | null {
  if (!Array.isArray(saved)) return null;

  const byId = new Map<string, StrikeAsset>();
  for (const raw of saved) {
    if (!isRecord(raw) || typeof raw.id !== 'string' || raw.id.length === 0) continue;
    const asset: Record<string, unknown> = { ...raw };
    asset.id = migrateStrikeId(raw.id);
    const legacyFlag = asset[LEGACY_FLAG];
    delete asset[LEGACY_FLAG];
    if (legacyFlag) asset.isThunder = true;
    if (asset.aircraftModel === LEGACY_MODEL) asset.aircraftModel = 'thunder';
    if (asset.iconName === LEGACY_ICON) asset.iconName = 'thunder';

    const def = INITIAL_STRIKE_ASSETS.find((d) => d.id === asset.id);
    const maxLevel = def ? def.maxLevel : clampedInt(asset.maxLevel, 10, 1, 100);
    const level = clampedInt(asset.level, 1, 1, maxLevel);
    // Damage/upgrade cost grow deterministically per level (x1.35 / x1.8 in
    // handleUpgradeAsset); recompute from the base when the saved value is
    // missing/corrupt instead of trusting a NaN into combat math.
    const baseDamage = def ? def.baseDamage : Math.max(1, finiteNumber(asset.baseDamage, 100));
    const derivedDamage = Math.round(baseDamage * Math.pow(1.35, level - 1));
    const baseUpgradeCost = def ? def.upgradeCost : Math.max(0, finiteNumber(asset.upgradeCost, 0));
    const derivedUpgradeCost = Math.round(baseUpgradeCost * Math.pow(1.8, level - 1));

    const merged: StrikeAsset = {
      id: asset.id as string,
      name: def ? def.name : stringOr(asset.name, asset.id as string),
      code: def ? def.code : stringOr(asset.code, ''),
      category: def ? def.category : (stringOr(asset.category, 'Strategic') as StrikeAsset['category']),
      description: def ? def.description : stringOr(asset.description, ''),
      baseDamage,
      damage: Math.max(1, finiteNumber(asset.damage, derivedDamage)),
      radius: def ? def.radius : clamp(finiteNumber(asset.radius, 5), 0.1, 100),
      cooldownSeconds: def ? def.cooldownSeconds : clamp(finiteNumber(asset.cooldownSeconds, 5), 0, 3600),
      // Cooldowns are transient; never resurrect a mid-cooldown weapon (or a
      // corrupt value that would lock it forever).
      currentCooldown: 0,
      cost: def ? def.cost : Math.max(0, finiteNumber(asset.cost, 0)),
      level,
      maxLevel,
      upgradeCost: Math.max(0, finiteNumber(asset.upgradeCost, derivedUpgradeCost)),
      unlocked: boolOr(asset.unlocked, def ? def.unlocked : false),
      unlockRequirement: def ? def.unlockRequirement : stringOr(asset.unlockRequirement, ''),
      iconName: def ? def.iconName : stringOr(asset.iconName, 'crosshair'),
      aircraftModel: def
        ? def.aircraftModel
        : AIRCRAFT_MODELS.includes(asset.aircraftModel as StrikeAsset['aircraftModel'])
          ? (asset.aircraftModel as StrikeAsset['aircraftModel'])
          : 'orbital',
      isThunder: def?.isThunder || asset.isThunder === true ? true : undefined
    };

    const existing = byId.get(merged.id);
    if (!existing || merged.level > existing.level) byId.set(merged.id, merged);
  }

  if (byId.size === 0) return null;

  // Default order first (appending anything an update added), then extras.
  const result: StrikeAsset[] = [];
  for (const def of INITIAL_STRIKE_ASSETS) {
    result.push(byId.get(def.id) ?? { ...def });
    byId.delete(def.id);
  }
  for (const extra of byId.values()) result.push(extra);
  return result;
}

/* ------------------------------------------------------------------ */
/* Theaters                                                            */
/* ------------------------------------------------------------------ */

/**
 * Same merge-over-defaults contract as strike assets: keep the player's
 * unlock state, refresh display/balance fields, append theaters added by
 * an update, drop unusable entries. Null => caller keeps defaults.
 */
export function migrateTheaters(saved: unknown): CombatTheater[] | null {
  if (!Array.isArray(saved)) return null;

  const byId = new Map<string, CombatTheater>();
  for (const raw of saved) {
    if (!isRecord(raw) || typeof raw.id !== 'string' || raw.id.length === 0) continue;
    const id = migrateTheaterId(raw.id);
    const def = COMBAT_THEATERS.find((d) => d.id === id);
    if (!def) continue; // Unknown theater: no targets/balance data to run it safely.
    if (byId.has(id)) continue;
    byId.set(id, {
      ...def,
      unlocked: boolOr(raw.unlocked, def.unlocked) || def.unlocked
    });
  }

  if (byId.size === 0) return null;
  return COMBAT_THEATERS.map((def) => byId.get(def.id) ?? { ...def });
}

/** A theater id that exists in the (merged) list, else the first theater. */
export function sanitizeActiveTheaterId(saved: unknown, theaters: CombatTheater[]): string {
  if (typeof saved === 'string') {
    const id = migrateTheaterId(saved);
    if (theaters.some((t) => t.id === id)) return id;
  }
  return theaters[0]?.id ?? COMBAT_THEATERS[0].id;
}

/* ------------------------------------------------------------------ */
/* Settings                                                            */
/* ------------------------------------------------------------------ */

export function migrateSettings<T extends object>(saved: T | undefined | null): Partial<T> {
  if (!isRecord(saved)) return {};
  const s = { ...saved } as Record<string, unknown>;
  if (LEGACY_VOICE in s) {
    if (!('commanderVoice' in s)) s.commanderVoice = s[LEGACY_VOICE];
    delete s[LEGACY_VOICE];
  }
  if (LEGACY_VOICE_VOLUME in s) {
    if (!('commanderVoiceVolume' in s)) s.commanderVoiceVolume = s[LEGACY_VOICE_VOLUME];
    delete s[LEGACY_VOICE_VOLUME];
  }
  return s as Partial<T>;
}

const GRAPHICS_QUALITIES: GameSettings['graphicsQuality'][] = ['low', 'medium', 'high', 'ultra'];
const FPS_TARGETS: GameSettings['fpsTarget'][] = [30, 60, 120];

/**
 * Full settings merge: known keys only, each type-checked/clamped, nested
 * overlays/socialAccounts merged per-key. Previously a shallow spread let
 * a corrupt value (e.g. masterVolume: "loud", overlays: "x") straight into
 * the UI/audio/render code, and unknown keys accumulated forever.
 */
export function sanitizeSettings(saved: unknown): GameSettings {
  const s = migrateSettings(isRecord(saved) ? saved : null) as Record<string, unknown>;
  const d = DEFAULT_GAME_SETTINGS;

  const overlaysRaw = isRecord(s.overlays) ? s.overlays : {};
  const overlays = { ...d.overlays } as TacticalOverlaySettings;
  (Object.keys(d.overlays) as (keyof TacticalOverlaySettings)[]).forEach((key) => {
    overlays[key] = boolOr(overlaysRaw[key], d.overlays[key]);
  });

  const socialRaw = isRecord(s.socialAccounts) ? s.socialAccounts : {};
  const socialAccounts = { ...d.socialAccounts };
  (Object.keys(d.socialAccounts) as (keyof GameSettings['socialAccounts'])[]).forEach((key) => {
    const entry = isRecord(socialRaw[key]) ? (socialRaw[key] as Record<string, unknown>) : {};
    socialAccounts[key] = {
      linked: boolOr(entry.linked, false),
      ...(typeof entry.username === 'string' ? { username: entry.username } : {}),
      ...(typeof entry.linkedAt === 'string' ? { linkedAt: entry.linkedAt } : {})
    };
  });

  return {
    graphicsQuality: GRAPHICS_QUALITIES.includes(s.graphicsQuality as GameSettings['graphicsQuality'])
      ? (s.graphicsQuality as GameSettings['graphicsQuality'])
      : d.graphicsQuality,
    fpsTarget: FPS_TARGETS.includes(s.fpsTarget as GameSettings['fpsTarget'])
      ? (s.fpsTarget as GameSettings['fpsTarget'])
      : d.fpsTarget,
    postProcessing: boolOr(s.postProcessing, d.postProcessing),
    shadows: boolOr(s.shadows, d.shadows),
    renderScale: clamp(finiteNumber(s.renderScale, d.renderScale), 0.75, 1.25),
    masterVolume: clamp(finiteNumber(s.masterVolume, d.masterVolume), 0, 1),
    sfxVolume: clamp(finiteNumber(s.sfxVolume, d.sfxVolume), 0, 1),
    commanderVoice: boolOr(s.commanderVoice, d.commanderVoice),
    commanderVoiceVolume: clamp(finiteNumber(s.commanderVoiceVolume, d.commanderVoiceVolume), 0, 1),
    radioChatter: boolOr(s.radioChatter, d.radioChatter),
    haptics: boolOr(s.haptics, d.haptics),
    overlays,
    socialAccounts
  };
}

/* ------------------------------------------------------------------ */
/* Vehicle upgrades                                                    */
/* ------------------------------------------------------------------ */

/**
 * Validate against the catalog: unlockedVehicles must be an array of known
 * ids (a string here used to spread into single characters on unlock), the
 * active vehicle must exist and be unlocked, part levels clamp to their
 * designed ranges (ram/turret 0-5, engine/armor/nitro 1-5).
 */
export function sanitizeVehicleUpgrades(saved: unknown): VehicleUpgradeState {
  const d = DEFAULT_VEHICLE_UPGRADES;
  if (!isRecord(saved)) return { ...d, unlockedVehicles: [...d.unlockedVehicles] };

  const catalogIds = new Set<string>(VEHICLE_CATALOG_ITEMS.map((v) => v.id));
  const unlocked = new Set<string>(['jeep']);
  if (Array.isArray(saved.unlockedVehicles)) {
    for (const id of saved.unlockedVehicles) {
      if (typeof id === 'string' && catalogIds.has(id)) unlocked.add(id);
    }
  }

  let activeVehicleId: VehicleModelType = d.activeVehicleId;
  if (
    typeof saved.activeVehicleId === 'string' &&
    catalogIds.has(saved.activeVehicleId) &&
    unlocked.has(saved.activeVehicleId)
  ) {
    activeVehicleId = saved.activeVehicleId as VehicleModelType;
  }

  return {
    activeVehicleId,
    unlockedVehicles: [...unlocked],
    ramPlowLevel: clampedInt(saved.ramPlowLevel, d.ramPlowLevel, 0, 5),
    turretGunLevel: clampedInt(saved.turretGunLevel, d.turretGunLevel, 0, 5),
    engineLevel: clampedInt(saved.engineLevel, d.engineLevel, 1, 5),
    armorLevel: clampedInt(saved.armorLevel, d.armorLevel, 1, 5),
    nitroLevel: clampedInt(saved.nitroLevel, d.nitroLevel, 1, 5)
  };
}

/* ------------------------------------------------------------------ */
/* Medals                                                              */
/* ------------------------------------------------------------------ */

export function migrateMedals(saved: unknown): CommanderAchievement[] | null {
  if (!Array.isArray(saved)) return null;
  const seen = new Set<string>();
  const medals: CommanderAchievement[] = [];
  for (const raw of saved) {
    if (!isRecord(raw) || typeof raw.id !== 'string' || raw.id.length === 0) continue;
    const isLegacy = raw.id === LEGACY_MEDAL_ID;
    const id = isLegacy ? 'thunder_pioneer' : raw.id;
    if (seen.has(id)) continue;
    seen.add(id);
    medals.push({
      id,
      title: isLegacy ? 'Thunder Pioneer' : stringOr(raw.title, id),
      description: typeof raw.description === 'string' ? raw.description : '',
      medalIcon: isLegacy ? '⚡' : stringOr(raw.medalIcon, '🎖️'),
      unlockedAt: typeof raw.unlockedAt === 'string' ? raw.unlockedAt : ''
    });
    if (medals.length >= 200) break; // sanity cap against a bloated/corrupt array
  }
  return medals;
}

/* ------------------------------------------------------------------ */
/* Directives / blueprints / calibrations                              */
/* (additive fields: absent in old saves, ignored by old builds)       */
/* ------------------------------------------------------------------ */

/**
 * Directive progress merge. Directives were not persisted at all, so a
 * claimed bounty could be re-earned after every reload while the cash
 * stayed. Keep progress/claimed, refresh text/amounts from defaults.
 */
export function sanitizeDirectives(saved: unknown): CommanderDirective[] {
  const byId = new Map<string, Record<string, unknown>>();
  if (Array.isArray(saved)) {
    for (const raw of saved) {
      if (isRecord(raw) && typeof raw.id === 'string') byId.set(raw.id, raw);
    }
  }
  return INITIAL_COMMANDER_DIRECTIVES.map((def) => {
    const raw = byId.get(def.id);
    if (!raw) return { ...def };
    const claimed = boolOr(raw.claimed, false);
    const currentAmount = clampedInt(raw.currentAmount, 0, 0, def.targetAmount);
    return {
      ...def,
      currentAmount,
      completed: claimed || boolOr(raw.completed, false) || currentAmount >= def.targetAmount,
      claimed
    };
  });
}

/**
 * Blueprint fragment/crafted merge. Blueprints were not persisted, so a
 * crafted blueprint became craftable again after reload (appending a
 * duplicate weapon / re-granting the vehicle each time).
 */
export function sanitizeBlueprints(saved: unknown): BlueprintItem[] {
  const byId = new Map<string, Record<string, unknown>>();
  if (Array.isArray(saved)) {
    for (const raw of saved) {
      if (isRecord(raw) && typeof raw.id === 'string') byId.set(raw.id, raw);
    }
  }
  return INITIAL_BLUEPRINTS.map((def) => {
    const raw = byId.get(def.id);
    if (!raw) return { ...def };
    const crafted = boolOr(raw.crafted, false);
    return {
      ...def,
      currentFragments: crafted
        ? def.fragmentsRequired
        : clampedInt(raw.currentFragments, def.currentFragments, 0, def.fragmentsRequired),
      crafted
    };
  });
}

/** Paid calibration mods ($35k/$45k) were deducted from persisted cash but not persisted themselves. */
export function sanitizeCalibrations(saved: unknown): { napalmPools: boolean; depletedUranium: boolean } {
  const raw = isRecord(saved) ? saved : {};
  return {
    napalmPools: boolOr(raw.napalmPools, false),
    depletedUranium: boolOr(raw.depletedUranium, false)
  };
}
