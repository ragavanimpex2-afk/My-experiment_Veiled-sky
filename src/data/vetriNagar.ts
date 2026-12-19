export type WeatherMode =
  | 'DAY'
  | 'SUNSET'
  | 'NIGHT'
  | 'LIGHT_RAIN'
  | 'HEAVY_RAIN'
  | 'FOG';

export type GraphicsQuality = 'LOW' | 'MEDIUM' | 'HIGH';

export type EndingPath = 'TRUTH' | 'BETRAYAL' | 'UNKNOWN';

export type DistrictId =
  | 'OLD_TOWN'
  | 'CENTRAL_CITY'
  | 'RESIDENTIAL_COLONY'
  | 'INDUSTRIAL_ZONE'
  | 'COASTAL_DISTRICT'
  | 'OUTSKIRTS';

export interface DistrictSpec {
  id: DistrictId;
  name: string;
  tagline: string;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
}

export interface CharacterProfile {
  id: 'arjun' | 'meera' | 'mani' | 'devan' | 'rudra' | 'selvam';
  name: string;
  role: string;
  personality: string;
  backstory: string;
  shirtHex: number;
  bottomHex: number;
  skinHex: number;
  hasBeard?: boolean;
  hasSunglasses?: boolean;
  hasCap?: boolean;
  hasScarf?: boolean;
  defaultTrust: number;
}

export interface EvidenceClue {
  id: string;
  title: string;
  locationLabel: string;
  summary: string;
  x: number;
  z: number;
}

export interface StoryChapter {
  number: number;
  id: string;
  title: string;
  category: 'Driving' | 'Investigation' | 'Technical' | 'Stealth' | 'Finale';
  playable: boolean;
  summary: string;
  objective: string;
}

export interface SabotageEvent {
  id: 'power' | 'traffic' | 'market' | 'comms' | 'warehouse' | 'alarm';
  label: string;
  shortLabel: string;
  description: string;
  x: number;
  z: number;
}

export interface PhoneMessage {
  id: string;
  sender: string;
  role: string;
  time: string;
  text: string;
  tag: 'STORY' | 'CLUE' | 'ALERT';
}

export interface SavedStoryData {
  activeChapter: number;
  completedChapters: string[];
  collectedClues: string[];
  trust: Record<string, number>;
  lastChoice: string | null;
  weather: WeatherMode;
  repairedCount: number;
  updatedAt: string;
}

export const VETRI_NAGAR_DISTRICTS: DistrictSpec[] = [
  {
    id: 'COASTAL_DISTRICT',
    name: 'Coastal District',
    tagline: 'Marina beach, wooden harbor pier & fishing boats',
    bounds: { minX: -40, maxX: 8, minZ: -44, maxZ: 82 },
  },
  {
    id: 'OLD_TOWN',
    name: 'Old Town',
    tagline: 'Tea shops, narrow bazaar lanes, Mani’s Garage & Police Station',
    bounds: { minX: 8, maxX: 44, minZ: -44, maxZ: 44 },
  },
  {
    id: 'CENTRAL_CITY',
    name: 'Central City',
    tagline: 'Commercial towers, hotel skyline & busy signal junctions',
    bounds: { minX: 44, maxX: 90, minZ: -20, maxZ: 40 },
  },
  {
    id: 'INDUSTRIAL_ZONE',
    name: 'Industrial Zone',
    tagline: 'Closed warehouse, power substation & freight yard',
    bounds: { minX: 44, maxX: 88, minZ: -86, maxZ: -20 },
  },
  {
    id: 'RESIDENTIAL_COLONY',
    name: 'Residential Colony',
    tagline: 'Courtyard homes, school block & evening promenade',
    bounds: { minX: 8, maxX: 88, minZ: 40, maxZ: 88 },
  },
  {
    id: 'OUTSKIRTS',
    name: 'Outskirts & Highway',
    tagline: 'Elevated flyover, lighthouse road & coastal ridge',
    bounds: { minX: -40, maxX: 88, minZ: -95, maxZ: -44 },
  },
];

export const VETRI_NAGAR_CAST: CharacterProfile[] = [
  {
    id: 'arjun',
    name: 'Arjun',
    role: 'Protagonist · Mechanic',
    personality: 'Observant, loyal, street-smart',
    backstory:
      'Returns to Vetri Nagar after receiving a half-burned photograph from his missing friend Meera.',
    shirtHex: 0x7c2d2d,
    bottomHex: 0x222933,
    skinHex: 0xb98055,
    hasBeard: true,
    hasSunglasses: true,
    defaultTrust: 100,
  },
  {
    id: 'selvam',
    name: 'Selvam',
    role: 'Old Town Tea Shop Owner',
    personality: 'Warm, sharp-eared, knows every rumour',
    backstory:
      'Runs the late-night Malabar Tea Stall where dockworkers and constables swap whispers.',
    shirtHex: 0xf4b41a,
    bottomHex: 0x2f3640,
    skinHex: 0xb0764a,
    hasBeard: true,
    defaultTrust: 60,
  },
  {
    id: 'mani',
    name: 'Mani',
    role: 'Garage Owner · Old Friend',
    personality: 'Resourceful, guarded, fiercely protective',
    backstory:
      'Arjun’s childhood friend running the coastal garage bay—recently pressured by Rudra Varma’s crew.',
    shirtHex: 0x0f766e,
    bottomHex: 0x1e293b,
    skinHex: 0xb57b50,
    hasBeard: true,
    defaultTrust: 65,
  },
  {
    id: 'devan',
    name: 'Inspector Devan',
    role: 'Vetri Nagar Police',
    personality: 'By-the-book, skeptical, quietly investigating',
    backstory:
      'Tracks altered redevelopment permits while keeping an eye on midnight power failures.',
    shirtHex: 0xc2a878,
    bottomHex: 0x8b734b,
    skinHex: 0xa66e44,
    hasCap: true,
    hasSunglasses: true,
    defaultTrust: 50,
  },
  {
    id: 'rudra',
    name: 'Rudra Varma',
    role: 'Redevelopment Director',
    personality: 'Charming, calculating, ruthless',
    backstory:
      'Promises to modernise Vetri Nagar while hiding missing land records behind closed warehouse doors.',
    shirtHex: 0x1e2430,
    bottomHex: 0x11151d,
    skinHex: 0xc28a60,
    hasSunglasses: true,
    defaultTrust: 25,
  },
  {
    id: 'meera',
    name: 'Meera',
    role: 'Investigative Journalist',
    personality: 'Brave, meticulous, uncompromising',
    backstory:
      'Vanished the night she traced the last radio signal from the harbor warehouse tower.',
    shirtHex: 0x2b9e8f,
    bottomHex: 0x3b2f2a,
    skinHex: 0xc48b63,
    hasScarf: true,
    defaultTrust: 80,
  },
];

export const EVIDENCE_CLUES: EvidenceClue[] = [
  {
    id: 'clue-photo',
    title: 'Torn Harbor Photograph',
    locationLabel: 'Harbor Pier Tip',
    summary:
      'Shows Rudra Varma’s freight truck unloading unlabeled crates at 2:10 AM under a dead streetlight.',
    x: -24.5,
    z: 46,
  },
  {
    id: 'clue-ledger',
    title: 'Altered Power Ledger',
    locationLabel: 'Industrial Power Station',
    summary:
      'Logs manual breaker shutoffs timed exactly to the nights when Meera’s witnesses disappeared.',
    x: 49.5,
    z: -32,
  },
  {
    id: 'clue-tape',
    title: 'Damaged Cassette Tape',
    locationLabel: 'Police Station Yard',
    summary:
      'A half-erased recording of "The Last Signal"—a warning pointing to the north Comms Tower.',
    x: 49.5,
    z: -52,
  },
];

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    number: 1,
    id: 'ch1-return',
    title: 'Return to Vetri Nagar',
    category: 'Investigation',
    playable: true,
    summary: 'Meet Selvam at the Old Town tea shop to uncover who last saw Meera.',
    objective: 'Talk to Selvam inside Malabar Tea Shop ([F]).',
  },
  {
    number: 2,
    id: 'ch2-photo',
    title: 'The Missing Photograph',
    category: 'Stealth',
    playable: true,
    summary: 'Search the harbor & industrial zone to collect Meera’s hidden evidence clues.',
    objective: 'Collect at least 1 glowing cyan Evidence Clue envelope.',
  },
  {
    number: 3,
    id: 'ch3-mani',
    title: 'Mani’s Garage',
    category: 'Technical',
    playable: true,
    summary: 'Repair an active sabotage or meet Mani in the garage and decide whom to trust.',
    objective: 'Talk to Mani ([F]) and choose who receives the evidence.',
  },
  {
    number: 4,
    id: 'ch4-warehouse',
    title: 'The Closed Warehouse',
    category: 'Stealth',
    playable: false,
    summary: 'Planned: Infiltrate the freight yard manifest vault after midnight.',
    objective: 'Design specification ready in DEVELOPMENT_ROADMAP.md.',
  },
  {
    number: 5,
    id: 'ch5-power',
    title: 'The Power Failure',
    category: 'Technical',
    playable: false,
    summary: 'Planned: Restore city substations while dodging patrol squads.',
    objective: 'Design specification ready in DEVELOPMENT_ROADMAP.md.',
  },
  {
    number: 6,
    id: 'ch6-watching',
    title: 'Someone Is Watching',
    category: 'Stealth',
    playable: false,
    summary: 'Planned: Tail an unmarked sedan across Central City junctions.',
    objective: 'Design specification ready in DEVELOPMENT_ROADMAP.md.',
  },
  {
    number: 7,
    id: 'ch7-witness',
    title: 'The False Witness',
    category: 'Investigation',
    playable: false,
    summary: 'Planned: Cross-check Inspector Devan’s testimony against harbor logs.',
    objective: 'Design specification ready in DEVELOPMENT_ROADMAP.md.',
  },
  {
    number: 8,
    id: 'ch8-midnight',
    title: 'Midnight Delivery',
    category: 'Driving',
    playable: false,
    summary: 'Planned: Outrun Rudra’s interceptors along the coastal flyover.',
    objective: 'Design specification ready in DEVELOPMENT_ROADMAP.md.',
  },
  {
    number: 9,
    id: 'ch9-recording',
    title: 'The Last Recording',
    category: 'Investigation',
    playable: false,
    summary: 'Planned: Reconstruct the damaged cassette audio inside the safe house.',
    objective: 'Design specification ready in DEVELOPMENT_ROADMAP.md.',
  },
  {
    number: 10,
    id: 'ch10-signal',
    title: 'The Last Signal',
    category: 'Finale',
    playable: false,
    summary: 'Planned: Broadcast the truth—leading to Truth, Betrayal, or Unknown ending.',
    objective: 'Design specification ready in DEVELOPMENT_ROADMAP.md.',
  },
];

export const SABOTAGE_EVENTS: SabotageEvent[] = [
  {
    id: 'power',
    label: 'Power Failure',
    shortLabel: 'Power',
    description: 'Old Town streetlights cut out—restore the electrical panel!',
    x: 7.6,
    z: 10.5,
  },
  {
    id: 'traffic',
    label: 'Traffic Signal Failure',
    shortLabel: 'Traffic',
    description: 'Central junctions locked on flashing amber—reset controller!',
    x: 6.2,
    z: 0,
  },
  {
    id: 'market',
    label: 'Market Blackout',
    shortLabel: 'Market',
    description: 'Bazaar stalls plunged into dark—reset the distribution box!',
    x: 48.5,
    z: -4,
  },
  {
    id: 'comms',
    label: 'Communication Failure',
    shortLabel: 'Comms',
    description: 'Radio tower offline—reboot the northern relay mast!',
    x: 34,
    z: -76,
  },
  {
    id: 'warehouse',
    label: 'Warehouse Malfunction',
    shortLabel: 'Warehouse',
    description: 'Industrial pressure valve tripped—vent the bay panel!',
    x: 48.5,
    z: -32,
  },
  {
    id: 'alarm',
    label: 'False Emergency Alarm',
    shortLabel: 'Alarm',
    description: 'Decoy siren triggered at the Police Station—override it!',
    x: 49.0,
    z: -52,
  },
];

export const INITIAL_MESSAGES: PhoneMessage[] = [
  {
    id: 'm1',
    sender: 'Meera',
    role: 'Journalist',
    time: '21:14',
    text: 'Arjun, if you get this, meet Selvam at the tea shop first. Don’t trust the redevelopment permits.',
    tag: 'STORY',
  },
  {
    id: 'm2',
    sender: 'Mani',
    role: 'Garage',
    time: '21:28',
    text: 'Bay door is open. If your ride takes collision damage or loses grip in rain, roll in for a repair.',
    tag: 'STORY',
  },
  {
    id: 'm3',
    sender: 'Inspector Devan',
    role: 'Police',
    time: '21:40',
    text: 'Unusual outages reported across Vetri Nagar. If a red sabotage alarm fires, check the beacon.',
    tag: 'ALERT',
  },
];

export const WEATHER_MODES: { mode: WeatherMode; label: string; short: string }[] = [
  { mode: 'DAY', label: 'Clear Day', short: 'Day' },
  { mode: 'SUNSET', label: 'Sunset', short: 'Sunset' },
  { mode: 'NIGHT', label: 'Night', short: 'Night' },
  { mode: 'LIGHT_RAIN', label: 'Light Rain', short: 'L.Rain' },
  { mode: 'HEAVY_RAIN', label: 'Heavy Rain', short: 'H.Rain' },
  { mode: 'FOG', label: 'Coastal Fog', short: 'Fog' },
];

export const STORY_SAVE_KEY = 'veiled_sky_save_v3';
const LEGACY_SAVE_KEY_V2 = 'vetri_nagar_last_signal_save_v2';

export interface VehicleHandlingProfile {
  brakeDecel: number;
  coastDrag: number;
  driftTurnBoost: number;
  leanRoll: number;
  suspStiffness: number;
  suspDamping: number;
  wallDamageScale: number;
}

export type AllVehicleType =
  | 'auto'
  | 'scooter'
  | 'motorcycle'
  | 'sedan'
  | 'police'
  | 'bus'
  | 'heli'
  | 'plane'
  | 'ship';

export const VEHICLE_HANDLING_PROFILES: Record<AllVehicleType, VehicleHandlingProfile> = {
  auto: {
    brakeDecel: 4.9,
    coastDrag: 3.1,
    driftTurnBoost: 1.56,
    leanRoll: 0.14,
    suspStiffness: 165,
    suspDamping: 14,
    wallDamageScale: 0.55,
  },
  scooter: {
    brakeDecel: 6.4,
    coastDrag: 2.6,
    driftTurnBoost: 1.55,
    leanRoll: 0.44,
    suspStiffness: 185,
    suspDamping: 16,
    wallDamageScale: 0.5,
  },
  motorcycle: {
    brakeDecel: 7.4,
    coastDrag: 2.1,
    driftTurnBoost: 1.68,
    leanRoll: 0.56,
    suspStiffness: 205,
    suspDamping: 17,
    wallDamageScale: 0.45,
  },
  sedan: {
    brakeDecel: 5.2,
    coastDrag: 2.7,
    driftTurnBoost: 1.5,
    leanRoll: 0.085,
    suspStiffness: 150,
    suspDamping: 15,
    wallDamageScale: 0.42,
  },
  police: {
    brakeDecel: 5.8,
    coastDrag: 2.8,
    driftTurnBoost: 1.54,
    leanRoll: 0.09,
    suspStiffness: 162,
    suspDamping: 16,
    wallDamageScale: 0.36,
  },
  bus: {
    brakeDecel: 2.9, // heavier mass -> longer braking distance
    coastDrag: 1.75,
    driftTurnBoost: 1.18,
    leanRoll: 0.065,
    suspStiffness: 112,
    suspDamping: 11.5,
    wallDamageScale: 0.2,
  },
  heli: {
    brakeDecel: 3.0,
    coastDrag: 2.4,
    driftTurnBoost: 1.0,
    leanRoll: 0.26,
    suspStiffness: 100,
    suspDamping: 14,
    wallDamageScale: 0.3,
  },
  plane: {
    brakeDecel: 4.5,
    coastDrag: 0.85,
    driftTurnBoost: 1.0,
    leanRoll: 0.52,
    suspStiffness: 140,
    suspDamping: 16,
    wallDamageScale: 0.4,
  },
  ship: {
    brakeDecel: 2.1,
    coastDrag: 1.15,
    driftTurnBoost: 1.25,
    leanRoll: 0.14,
    suspStiffness: 80,
    suspDamping: 9,
    wallDamageScale: 0.15,
  },
};

export interface ShopItem {
  id: 'medkit' | 'armor' | 'ammo' | 'nitro' | 'repair' | 'resprayGold' | 'resprayTeal' | 'resprayCrimson';
  label: string;
  desc: string;
  price: number;
  icon: string;
}

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'medkit', label: 'First Aid Medkit', desc: 'Restore HP to 100%', price: 250, icon: 'medical_services' },
  { id: 'armor', label: 'Kevlar Armor Vest', desc: 'Full 100% body armor', price: 400, icon: 'shield' },
  { id: 'ammo', label: '9mm Ammo Box', desc: '+36 pistol rounds & equip', price: 200, icon: 'target' },
  { id: 'nitro', label: 'Nitro Cylinder', desc: 'Refill Turbo to 100%', price: 150, icon: 'bolt' },
  { id: 'repair', label: 'Express Repair', desc: 'Restore vehicle hull 100%', price: 300, icon: 'build' },
  { id: 'resprayGold', label: 'Star King Gold Paint', desc: 'Metallic gold respray', price: 350, icon: 'palette' },
  { id: 'resprayTeal', label: 'Malabar Teal Paint', desc: 'Coastal teal respray', price: 350, icon: 'format_paint' },
  { id: 'resprayCrimson', label: 'Kollywood Red Paint', desc: 'Gloss crimson respray', price: 350, icon: 'brush' },
];

export const CHEAT_CODES: { code: string; desc: string }[] = [
  { code: 'STARMAN', desc: 'Full HP, Armor & Nitro' },
  { code: 'ARMORY', desc: 'Unlock Pistol + 99 Ammo' },
  { code: 'CASHKING', desc: '+₹5,000 Rupees' },
  { code: 'CLEARHEAT', desc: 'Clear Wanted Stars' },
  { code: 'SKYJET', desc: 'Jump to Airport Plane' },
  { code: 'CAPTAIN', desc: 'Jump to Harbor Ship' },
  { code: 'BIKEGOD', desc: 'Jump to Sport Motorcycle' },
  { code: 'NIGHTLIFE', desc: 'Switch to Neon Night' },
  { code: 'GOLDHOUR', desc: 'Switch to Golden Sunset' },
  { code: 'STORM', desc: 'Trigger Heavy Rain & Lightning' },
];

export function computeEndingPath(
  trust: Record<string, number>,
  cluesCount: number,
  lastChoice: string | null
): EndingPath {
  if (lastChoice === 'rudra' || (trust.rudra ?? 25) >= 70) return 'BETRAYAL';
  if (cluesCount >= 2 && ((trust.devan ?? 50) >= 65 || lastChoice === 'devan')) {
    return 'TRUTH';
  }
  return 'UNKNOWN';
}

export function loadStorySave(): SavedStoryData | null {
  try {
    const raw =
      localStorage.getItem(STORY_SAVE_KEY) ||
      localStorage.getItem(LEGACY_SAVE_KEY_V2);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedStoryData>;
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      activeChapter: Number.isFinite(parsed.activeChapter) ? Number(parsed.activeChapter) : 1,
      completedChapters: Array.isArray(parsed.completedChapters) ? parsed.completedChapters : [],
      collectedClues: Array.isArray(parsed.collectedClues) ? parsed.collectedClues : [],
      trust: parsed.trust && typeof parsed.trust === 'object' ? parsed.trust : {},
      lastChoice: typeof parsed.lastChoice === 'string' ? parsed.lastChoice : null,
      weather: (parsed.weather as WeatherMode) || 'DAY',
      repairedCount: Number.isFinite(parsed.repairedCount) ? Number(parsed.repairedCount) : 0,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveStoryData(data: SavedStoryData): boolean {
  try {
    localStorage.setItem(STORY_SAVE_KEY, JSON.stringify({ ...data, version: 3 }));
    return true;
  } catch {
    return false;
  }
}

export function clearStorySave(): void {
  try {
    localStorage.removeItem(STORY_SAVE_KEY);
    localStorage.removeItem(LEGACY_SAVE_KEY_V2);
  } catch {
    // ignore storage errors
  }
}
