import type { AllVehicleType, EndingPath, GraphicsQuality, PhoneMessage, WeatherMode } from '../data/vetriNagar';

export type AppScreen = 'MENU' | 'WORLD';

export type LaunchMode = 'STORY' | 'CONTINUE' | 'FREEROAM';

export type ControlMode = 'NORMAL' | 'JOYSTICK';

export interface GameSettings {
  playerName: string;
  graphicsQuality: GraphicsQuality;
  controlMode: ControlMode;
  audioEnabled: boolean;
  volume: number; // 0..1
}

export type TimeOfDay = 'DAY' | 'SUNSET' | 'NIGHT';

export interface MissionItem {
  id: string;
  step: number;
  title: string;
  shortTitle: string;
  hint: string;
  completed: boolean;
  active: boolean;
}

export interface RewardTelemetry {
  district: string;
  latitudeLabel: string;
  mode: string;
  movementState: string;
  speedKmh: number;
  altitudeM: number;
  playerX: number;
  playerZ: number;
  playerRotY: number;
  timeOfDay: TimeOfDay;
  weatherMode: WeatherMode;
  graphicsQuality: GraphicsQuality;
  wantedStars: number;
  wantedCooling: boolean;
  turboCharge: number; // 0..100
  vehicleHealth: number; // 0..100
  wetRoadSlip: boolean;
  playerHp: number; // 0..100
  playerArmor: number; // 0..100
  cash: number; // Rupees
  isSwimming: boolean;
  swimStamina: number; // 0..100
  weapon: 'FISTS' | 'PISTOL';
  ammo: number;
  maxAmmo: number;
  targetsHit: number;
  targetsTotal: number;
  miniGameActive: boolean;
  miniGameTimer: number;
  nearbyShop: boolean;
  nearbyVehicle: {
    id: string;
    name: string;
    subtitle: string;
  } | null;
  nearbyNpc: {
    id: string;
    name: string;
    role: string;
    aiState?: string;
  } | null;
  activeDialogue: {
    speaker: string;
    role: string;
    line: string;
    choices?: { id: string; label: string }[];
  } | null;
  inVehicleId: string | null;
  inVehicleType: AllVehicleType | null;
  inVehicleName: string | null;
  nearbyVehicleCount: number;
  vehicles: {
    id: string;
    type: AllVehicleType;
    x: number;
    z: number;
    isAi?: boolean;
  }[];
  missionTitle: string;
  missionHint: string;
  missionProgress: string;
  missionsCompleted: number;
  totalMissions: number;
  missionTarget: { x: number; z: number; label: string } | null;
  missionDistanceM: number;
  missions: MissionItem[];
  skyRingsHit: number;
  skyRingsTotal: number;
  stuntJumps: number;
  bestAirMeters: number;
  districtsVisited: number;
  totalDistricts: number;
  cluesCollected: string[];
  totalClues: number;
  storyChaptersDone: string[];
  activeChapterNum: number;
  trustScores: Record<string, number>;
  endingPath: EndingPath;
  repairedCount: number;
  phoneMessages: PhoneMessage[];
  missionToast: { title: string; subtitle: string; tone: 'gold' | 'teal' | 'error' } | null;
  rank: 'S' | 'A' | 'B' | 'C';
  distanceMeters: number;
  topSpeedKmh: number;
  vehiclesDriven: string[];
  cameraMode: 'CHASE' | 'WIDE' | 'OVERHEAD';
}
