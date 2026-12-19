import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createAirportHangar,
  createAirportPlane,
  createAirportTerminal,
  createAtcTower,
  createAutoRickshaw,
  createBazaarStall,
  createBeachUmbrella,
  createBrassLampPost,
  createCityBus,
  createCityTower,
  createCloudPuff,
  createCoconutPalm,
  createColonialBuilding,
  createCommsTower,
  createDrivableShip,
  createElectricalPanel,
  createEnterableCafe,
  createEnterableGarage,
  createEvidencePickup,
  createFishingBoat,
  createGpsArrow,
  createHarborPier,
  createHelicopter,
  createHelipad,
  createHeritageSedan,
  createHighwayFlyover,
  createIndustrialWarehouse,
  createLifeguardTower,
  createLighthouse,
  createMissionBeacon,
  createNamedCharacter,
  createNpcPedestrian,
  createOilDrumCluster,
  createOverheadUtilitySpan,
  createPlayerAvatar,
  createPoliceCruiser,
  createPoliceStation,
  createPowerSubstation,
  createRainPuddle,
  createRoadsideShrub,
  createScooter,
  createSeagull,
  createShootingTarget,
  createSignBoard,
  createSkyDome,
  createSkyRing,
  createSouthIndianHouse,
  createSportMotorcycle,
  createStarArmoryShop,
  createStreetBillboard,
  createStreetDog,
  createStuntRamp,
  createTrafficSignal,
  createWelcomeArch,
  createZebraCrossing,
} from '../three/malabarModels';
import { createMalabarTextures } from '../three/malabarTextures';
import {
  AllVehicleType,
  EVIDENCE_CLUES,
  GraphicsQuality,
  INITIAL_MESSAGES,
  PhoneMessage,
  SABOTAGE_EVENTS,
  SHOP_ITEMS,
  ShopItem,
  VEHICLE_HANDLING_PROFILES,
  VETRI_NAGAR_CAST,
  WEATHER_MODES,
  WeatherMode,
  computeEndingPath,
  loadStorySave,
  saveStoryData,
} from '../data/vetriNagar';
import { ControlMode, LaunchMode, MissionItem, RewardTelemetry, TimeOfDay } from '../types/game';
import { sound } from '../utils/sound';
import { CheatModal } from './CheatModal';
import { ShopModal } from './ShopModal';
import { VetriCityMap } from './VetriCityMap';
import { VetriPhone } from './VetriPhone';
import { VirtualControls, VirtualInputState } from './VirtualControls';

const FALLBACK_CITY_IMG = '/src/assets/images/coastal_city_3d_1797673973942.jpg';

interface MalabarCoveWorldProps {
  winnerName: string;
  launchMode?: LaunchMode;
  initialQuality?: GraphicsQuality;
  onChangeQuality?: (q: GraphicsQuality) => void;
  audioEnabled: boolean;
  controlMode: ControlMode;
  onChangeControlMode: (mode: ControlMode) => void;
  onToggleAudio: () => void;
  onReturnToLobby: () => void;
}

type VehicleType = AllVehicleType;

interface VehicleState {
  id: string;
  type: VehicleType;
  name: string;
  subtitle: string;
  x: number;
  y: number;
  z: number;
  rotY: number;
  speed: number;
  lateralVel: number;
  vertVel: number;
  airTime: number;
  airStartX: number;
  airStartZ: number;
  onStuntLaunch: boolean;
  steerVisual: number;
  health: number; // 0..100 collision damage state
  suspY: number; // spring-damper vertical body bounce
  suspVel: number;
  lastSpeed: number;
  maxSpeed: number;
  accel: number;
  turnRate: number;
  radius: number;
  isAi?: boolean;
  aiRole?: 'traffic' | 'police';
  waypointIdx?: number;
  group: THREE.Group;
  wheels: THREE.Object3D[];
  frontPivots?: THREE.Object3D[];
  brakeMeshes?: THREE.Mesh[];
  sirenRed?: THREE.Mesh;
  sirenBlue?: THREE.Mesh;
  mainRotor?: THREE.Object3D;
  tailRotor?: THREE.Object3D;
  homeX: number;
  homeY: number;
  homeZ: number;
  homeRotY: number;
}

interface ObstacleBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

interface DialogueChoice {
  id: string;
  label: string;
  reply: string;
  action?: 'turbo' | 'clearHeat' | 'repair' | 'trustMani' | 'trustDevan' | 'dealRudra' | 'hintPier' | 'hintRings';
}

interface NpcActor {
  id: string;
  name: string;
  role: string;
  aiState: 'Idle' | 'Walking' | 'Working' | 'Observing' | 'Investigating' | 'Fleeing';
  x: number;
  z: number;
  rotY: number;
  walkMinZ: number;
  walkMaxZ: number;
  dir: number;
  speed: number;
  phase: number;
  lines: string[];
  lineIdx: number;
  choices?: DialogueChoice[];
  group: THREE.Group;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
}

interface RampSpec {
  x: number;
  z: number;
  halfW: number;
  halfL: number;
  height: number;
  launchDirZ: number; // -1 north, +1 south
}

interface MissionDef {
  id: string;
  title: string;
  shortTitle: string;
  hint: string;
  target: { x: number; z: number; label: string };
}

const HELIPAD_X = 21;
const HELIPAD_Z = -54;
const CAFE_X = 17.5;
const CAFE_Z = 10.5;
const GARAGE_X = 17.5;
const GARAGE_Z = 29;
const PIER_DROP_X = -26.5;
const PIER_DROP_Z = 46;

const MISSIONS: MissionDef[] = [
  {
    id: 'cafe',
    title: 'Coffee Intel: Talk to Ravi in Malabar Cafe',
    shortTitle: 'Coffee Intel',
    hint: 'Walk through the open cafe doorway and press [F]',
    target: { x: CAFE_X, z: CAFE_Z, label: 'Malabar Cafe' },
  },
  {
    id: 'stunt',
    title: 'Coastal Launch: Hit a Stunt Ramp in any vehicle',
    shortTitle: 'Stunt Jump',
    hint: 'Boost up the striped amber ramp on Beach or Market Road',
    target: { x: -3.2, z: -26, label: 'Stunt Ramp' },
  },
  {
    id: 'garage',
    title: 'Harbor Tune-Up: Visit Vikram in Harbor Garage',
    shortTitle: 'Garage Boost',
    hint: 'Enter the teal garage bay & press [F] for Turbo / Respray',
    target: { x: GARAGE_X, z: GARAGE_Z, label: 'Harbor Garage' },
  },
  {
    id: 'pier',
    title: 'Spice Delivery: Reach the Harbor Pier tip',
    shortTitle: 'Harbor Pier',
    hint: 'Drive west through the seawall gap over the Arabian Sea',
    target: { x: PIER_DROP_X, z: PIER_DROP_Z, label: 'Harbor Pier' },
  },
  {
    id: 'escape',
    title: 'Wanted Heat: Trigger & lose a Police pursuit',
    shortTitle: 'Lose Police',
    hint: 'Bump/speed past patrol or ask Vikram to respray!',
    target: { x: 42, z: 0, label: 'Patrol Loop' },
  },
  {
    id: 'sky',
    title: 'Sky Recon: Fly the Helicopter through 3 Sky Rings',
    shortTitle: 'Sky Recon',
    hint: 'Take off north at the Helipad (SPACE climb, Q descend)',
    target: { x: HELIPAD_X, z: HELIPAD_Z, label: 'Helipad' },
  },
];

const SKY_RING_SPECS: { x: number; y: number; z: number; rotY: number }[] = [
  { x: 0, y: 18, z: -48, rotY: 0 },
  { x: -16, y: 21, z: -8, rotY: 0.35 },
  { x: 24, y: 19, z: 22, rotY: -0.45 },
];

const STUNT_RAMPS: RampSpec[] = [
  { x: -3.2, z: -26, halfW: 2.55, halfL: 4.5, height: 2.35, launchDirZ: -1 },
  { x: 42, z: 8, halfW: 2.55, halfL: 4.5, height: 2.35, launchDirZ: -1 },
];

const LOOP_WAYPOINTS: [number, number][] = [
  [0, -68],
  [42, -68],
  [42, 68],
  [0, 68],
];

const ALL_DISTRICTS = [
  'Coastal District',
  'Old Town',
  'Central City',
  'Industrial Zone',
  'Residential Colony',
  'Outskirts',
];

const SHOP_X = 14;
const SHOP_Z = -12;
const AIRPORT_RWY_X = 125;
const RANGE_X = 108;
const RANGE_Z = -54;

function getDistrict(x: number, z: number): string {
  if (x >= 90) return 'Vetri Airport';
  if (x > 11.5 && x < 23.5 && z > 5 && z < 16) return 'Old Town';
  if (x > 11.5 && x < 23.5 && z > 23.5 && z < 34.5) return 'Old Town';
  if (x < -12 && z > 41 && z < 51) return 'Coastal District';
  if (z < -44) return 'Outskirts';
  if (x > 44 && z >= -44 && z < -18) return 'Industrial Zone';
  if (x > 44 && z >= -18 && z <= 40) return 'Central City';
  if (x > 8 && z > 40) return 'Residential Colony';
  if (x <= 8) return 'Coastal District';
  return 'Old Town';
}

function computeRank(done: number, jumps: number, rings: number): 'S' | 'A' | 'B' | 'C' {
  const score = done * 2 + jumps + rings;
  if (score >= 14) return 'S';
  if (score >= 9) return 'A';
  if (score >= 4) return 'B';
  return 'C';
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function worldToRadar(x: number, z: number): { left: number; top: number } {
  const u = THREE.MathUtils.clamp((x + 110) / 280, 0.04, 0.96);
  const v = THREE.MathUtils.clamp((z + 94) / 188, 0.04, 0.96);
  return { left: u * 100, top: v * 100 };
}

const _camDesiredPos = new THREE.Vector3();
const _camDesiredLook = new THREE.Vector3();
const _camCurrentLook = new THREE.Vector3();

export function MalabarCoveWorld({
  winnerName,
  launchMode = 'STORY',
  initialQuality = 'MEDIUM',
  onChangeQuality,
  audioEnabled,
  controlMode,
  onChangeControlMode,
  onToggleAudio,
  onReturnToLobby,
}: MalabarCoveWorldProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [missionLogOpen, setMissionLogOpen] = useState(false);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [cheatOpen, setCheatOpen] = useState(false);
  const [hudHidden, setHudHidden] = useState(false);
  const [introActive, setIntroActive] = useState(launchMode === 'STORY');
  const introActiveRef = useRef(launchMode === 'STORY');
  const [customWaypoint, setCustomWaypoint] = useState<{ x: number; z: number; label: string } | null>(null);
  const [sabotageTarget, setSabotageTarget] = useState<{ x: number; z: number; label: string } | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timeUp, setTimeUp] = useState(false);

  const pausedRef = useRef(false);
  const timeUpRef = useRef(false);
  const virtualInputRef = useRef<VirtualInputState>({
    stickX: 0,
    stickY: 0,
    gas: false,
    brake: false,
    boost: false,
    space: false,
    descend: false,
  });

  const resetActionRef = useRef<((fullReset?: boolean) => void) | null>(null);
  const enterExitActionRef = useRef<(() => void) | null>(null);
  const talkActionRef = useRef<(() => void) | null>(null);
  const chooseDialogueRef = useRef<((choiceId: string) => void) | null>(null);
  const cycleCamActionRef = useRef<(() => void) | null>(null);
  const cycleTimeActionRef = useRef<(() => void) | null>(null);
  const setWeatherActionRef = useRef<((mode: WeatherMode) => void) | null>(null);
  const setQualityActionRef = useRef<((q: GraphicsQuality) => void) | null>(null);
  const toggleRainActionRef = useRef<(() => void) | null>(null);
  const triggerSabotageRef = useRef<((sabId?: string) => void) | null>(null);
  const saveStoryRef = useRef<(() => void) | null>(null);
  const loadStoryRef = useRef<(() => void) | null>(null);
  const hornActionRef = useRef<(() => void) | null>(null);
  const dismissDialogRef = useRef<(() => void) | null>(null);
  const customWaypointRef = useRef<{ x: number; z: number; label: string } | null>(null);
  const fastTravelRef = useRef<((x: number, z: number, label: string) => void) | null>(null);
  const fireActionRef = useRef<(() => void) | null>(null);
  const switchWeaponRef = useRef<((w: 'FISTS' | 'PISTOL') => void) | null>(null);
  const reloadActionRef = useRef<(() => void) | null>(null);
  const buyShopItemRef = useRef<((id: ShopItem['id']) => void) | null>(null);
  const applyCheatRef = useRef<((code: string) => boolean) | null>(null);
  const startMiniGameRef = useRef<(() => void) | null>(null);
  const [rainOn, setRainOn] = useState(false);
  const [sabotageLabel, setSabotageLabel] = useState<string | null>(null);

  const [telemetry, setTelemetry] = useState<RewardTelemetry>({
    district: 'Coastal District',
    latitudeLabel: 'N 11.25°',
    mode: 'On Foot',
    movementState: 'Idle',
    speedKmh: 0,
    altitudeM: 0,
    playerX: 0,
    playerZ: 6,
    playerRotY: 0,
    timeOfDay: 'DAY',
    weatherMode: 'DAY',
    graphicsQuality: 'MEDIUM',
    wantedStars: 0,
    wantedCooling: false,
    turboCharge: 100,
    vehicleHealth: 100,
    wetRoadSlip: false,
    playerHp: 100,
    playerArmor: 40,
    cash: 1500,
    isSwimming: false,
    swimStamina: 100,
    weapon: 'PISTOL',
    ammo: 24,
    maxAmmo: 120,
    targetsHit: 0,
    targetsTotal: 8,
    miniGameActive: false,
    miniGameTimer: 0,
    nearbyShop: false,
    nearbyVehicle: {
      id: 'auto-1',
      name: 'Auto-Rickshaw',
      subtitle: '3-Wheeler · Vetri Taxi',
    },
    nearbyNpc: null,
    activeDialogue: null,
    inVehicleId: null,
    inVehicleType: null,
    inVehicleName: null,
    nearbyVehicleCount: 3,
    vehicles: [],
    missionTitle: MISSIONS[0].title,
    missionHint: MISSIONS[0].hint,
    missionProgress: `0 / ${MISSIONS.length}`,
    missionsCompleted: 0,
    totalMissions: MISSIONS.length,
    missionTarget: MISSIONS[0].target,
    missionDistanceM: 18,
    missions: MISSIONS.map((m, i) => ({
      id: m.id,
      step: i + 1,
      title: m.title,
      shortTitle: m.shortTitle,
      hint: m.hint,
      completed: false,
      active: i === 0,
    })),
    skyRingsHit: 0,
    skyRingsTotal: SKY_RING_SPECS.length,
    stuntJumps: 0,
    bestAirMeters: 0,
    districtsVisited: 1,
    totalDistricts: ALL_DISTRICTS.length,
    cluesCollected: [],
    totalClues: EVIDENCE_CLUES.length,
    storyChaptersDone: [],
    activeChapterNum: 1,
    trustScores: Object.fromEntries(VETRI_NAGAR_CAST.map((c) => [c.id, c.defaultTrust])),
    endingPath: 'UNKNOWN',
    repairedCount: 0,
    phoneMessages: INITIAL_MESSAGES,
    missionToast: null,
    rank: 'C',
    distanceMeters: 0,
    topSpeedKmh: 0,
    vehiclesDriven: [],
    cameraMode: 'CHASE',
  });

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    timeUpRef.current = timeUp;
  }, [timeUp]);

  useEffect(() => {
    if (paused || timeUp || controlMode !== 'JOYSTICK') {
      virtualInputRef.current.stickX = 0;
      virtualInputRef.current.stickY = 0;
      virtualInputRef.current.gas = false;
      virtualInputRef.current.brake = false;
      virtualInputRef.current.boost = false;
      virtualInputRef.current.space = false;
      virtualInputRef.current.descend = false;
    }
  }, [paused, timeUp, controlMode]);

  useEffect(() => {
    if (paused || timeUp) return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [paused, timeUp]);

  const skipIntro = () => {
    introActiveRef.current = false;
    setIntroActive(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (introActiveRef.current && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        skipIntro();
        return;
      }
      if (e.code === 'Tab' && !pausedRef.current && !timeUpRef.current) {
        e.preventDefault();
        setMapOpen((o) => !o);
        setPhoneOpen(false);
        setMissionLogOpen(false);
        setShopOpen(false);
        setCheatOpen(false);
      }
      if (e.code === 'KeyB' && !e.repeat && !pausedRef.current && !timeUpRef.current) {
        setShopOpen((o) => !o);
        setPhoneOpen(false);
        setMapOpen(false);
        setCheatOpen(false);
        sound.click();
      }
      if (e.code === 'KeyK' && !e.repeat && !pausedRef.current && !timeUpRef.current) {
        setCheatOpen((o) => !o);
        setPhoneOpen(false);
        setMapOpen(false);
        setShopOpen(false);
        sound.click();
      }
      if (e.code === 'Digit1' && !e.repeat && !pausedRef.current) {
        switchWeaponRef.current?.('FISTS');
      }
      if (e.code === 'Digit2' && !e.repeat && !pausedRef.current) {
        switchWeaponRef.current?.('PISTOL');
      }
      if (e.code === 'KeyJ' && !e.repeat && !pausedRef.current && !timeUpRef.current) {
        fireActionRef.current?.();
      }
      if (e.code === 'KeyU' && !e.repeat && !pausedRef.current) {
        reloadActionRef.current?.();
      }
      if (e.code === 'KeyM' && !e.repeat && !pausedRef.current && !timeUpRef.current) {
        setMissionLogOpen((o) => !o);
        setPhoneOpen(false);
        setMapOpen(false);
        setShopOpen(false);
        setCheatOpen(false);
      }
      if (e.code === 'KeyP' && !e.repeat && !pausedRef.current && !timeUpRef.current) {
        setPhoneOpen((o) => !o);
        setMissionLogOpen(false);
        setMapOpen(false);
        setShopOpen(false);
        setCheatOpen(false);
        sound.phonePing();
      }
      if (e.key === 'Escape' && !timeUpRef.current) {
        if (introActiveRef.current) {
          skipIntro();
        } else if (shopOpen) {
          setShopOpen(false);
        } else if (cheatOpen) {
          setCheatOpen(false);
        } else if (mapOpen) {
          setMapOpen(false);
        } else if (phoneOpen) {
          setPhoneOpen(false);
        } else if (missionLogOpen) {
          setMissionLogOpen(false);
        } else if (telemetry.activeDialogue) {
          dismissDialogRef.current?.();
        } else {
          setPaused((p) => !p);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [telemetry.activeDialogue, missionLogOpen, phoneOpen, mapOpen, shopOpen, cheatOpen]);

  // Three.js Open World Setup
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight
    );
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => setWebglFailed(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(0xc4dde2, 0.0041);
    scene.background = new THREE.Color(0x88cde0);
    scene.fog = fog;

    // Realistic GLSL Gradient Sky Dome (Day / Sunset / Night stars)
    const skyDome = createSkyDome();
    scene.add(skyDome.mesh);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      60,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.2,
      460
    );
    camera.position.set(0, 5.2, 16);
    _camCurrentLook.set(0, 1.8, -6);

    const hemi = new THREE.HemisphereLight(0xa3e4f5, 0x8b6f4e, 0.88);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xffdf9e, 1.85);
    sun.position.set(-55, 68, 42);
    sun.castShadow = !isSoftwareGl;
    sun.shadow.mapSize.width = 1024;
    sun.shadow.mapSize.height = 1024;
    sun.shadow.camera.near = 10;
    sun.shadow.camera.far = 200;
    sun.shadow.camera.left = -64;
    sun.shadow.camera.right = 64;
    sun.shadow.camera.top = 64;
    sun.shadow.camera.bottom = -64;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.025;
    scene.add(sun);
    scene.add(sun.target);

    const rim = new THREE.DirectionalLight(0x88d4e8, 0.4);
    rim.position.set(40, 25, -50);
    scene.add(rim);

    const textures = createMalabarTextures(renderer.capabilities.getMaxAnisotropy());

    // Terrain
    const grassGround = new THREE.Mesh(
      new THREE.PlaneGeometry(360, 400),
      new THREE.MeshStandardMaterial({ map: textures.grass, roughness: 0.94 })
    );
    grassGround.rotation.x = -Math.PI / 2;
    grassGround.position.set(150, -0.08, 0);
    grassGround.receiveShadow = true;
    scene.add(grassGround);

    const sandBeach = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 400),
      new THREE.MeshStandardMaterial({
        map: textures.sand,
        bumpMap: textures.sandBump,
        bumpScale: 0.14,
        roughness: 0.9,
      })
    );
    sandBeach.rotation.x = -Math.PI / 2;
    sandBeach.position.set(-14, -0.04, 0);
    sandBeach.receiveShadow = true;
    scene.add(sandBeach);

    const waterMat = new THREE.MeshStandardMaterial({
      map: textures.water,
      bumpMap: textures.waterBump,
      bumpScale: 0.2,
      roughness: 0.16,
      metalness: 0.36,
    });
    const waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(340, 440), waterMat);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.set(-188, -0.35, 0);
    scene.add(waterMesh);

    const foamStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 380),
      new THREE.MeshBasicMaterial({ color: 0xeafbff, transparent: true, opacity: 0.58 })
    );
    foamStrip.rotation.x = -Math.PI / 2;
    foamStrip.position.set(-19.5, -0.25, 0);
    const foamStrip2 = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 380),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.32 })
    );
    foamStrip2.rotation.x = -Math.PI / 2;
    foamStrip2.position.set(-23.2, -0.26, 0);
    scene.add(foamStrip, foamStrip2);

    // Realistic Beach Props: Umbrellas, Wooden Loungers & Lifeguard Tower
    const beachUmbrellaSpots: [number, number, number][] = [
      [-15.8, -14, 0xd9480f],
      [-16.2, 4, 0x0f766e],
      [-15.6, 22, 0xf59f00],
      [-16.1, -30, 0xb91c1c],
      [-15.9, 60, 0x1d4ed8],
    ];
    beachUmbrellaSpots.forEach(([ux, uz, hex]) => {
      const umb = createBeachUmbrella(hex);
      umb.position.set(ux, -0.02, uz);
      umb.rotation.y = (uz * 0.27) % Math.PI;
      scene.add(umb);
    });
    const lifeguard = createLifeguardTower();
    lifeguard.position.set(-15.5, -0.02, -4);
    lifeguard.rotation.y = -Math.PI / 2;
    scene.add(lifeguard);

    // Coastal Rain Particle Field (single fast BufferGeometry draw call!)
    const RAIN_COUNT = 650;
    const rainPos = new Float32Array(RAIN_COUNT * 6);
    for (let i = 0; i < RAIN_COUNT; i++) {
      const rx = (Math.random() - 0.5) * 90;
      const ry = Math.random() * 34;
      const rz = (Math.random() - 0.5) * 90;
      rainPos[i * 6] = rx;
      rainPos[i * 6 + 1] = ry;
      rainPos[i * 6 + 2] = rz;
      rainPos[i * 6 + 3] = rx - 0.25;
      rainPos[i * 6 + 4] = ry - 1.8;
      rainPos[i * 6 + 5] = rz;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainLines = new THREE.LineSegments(
      rainGeo,
      new THREE.LineBasicMaterial({ color: 0xcfe8f7, transparent: true, opacity: 0.45 })
    );
    rainLines.visible = false;
    scene.add(rainLines);

    // Subtle Headlight Beam Cone attached to active ground vehicle at night/sunset/rain
    const headlightBeam = new THREE.Mesh(
      new THREE.ConeGeometry(3.8, 12, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffeab3,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    headlightBeam.rotation.order = 'YXZ';
    headlightBeam.rotation.x = -Math.PI / 2;
    headlightBeam.visible = false;
    scene.add(headlightBeam);

    // Pooled Drift / Boost / Dust Puff Particles (zero GC!)
    const puffMat = new THREE.MeshBasicMaterial({ color: 0xe6d7be, transparent: true, opacity: 0.42, depthWrite: false });
    const puffGeo = new THREE.SphereGeometry(0.38, 6, 6);
    const puffs = Array.from({ length: 14 }, () => {
      const m = new THREE.Mesh(puffGeo, puffMat.clone());
      m.visible = false;
      scene.add(m);
      return { mesh: m, life: 0, maxLife: 0.45, vy: 0.6 };
    });
    let puffIdx = 0;
    let puffCooldown = 0;

    // Pooled Rubber Drift / Wet-Brake Skid Marks on Asphalt (zero GC!)
    const skidGeo = new THREE.PlaneGeometry(0.32, 1.35);
    skidGeo.rotateX(-Math.PI / 2);
    const skidMarks = Array.from({ length: 48 }, () => {
      const m = new THREE.Mesh(
        skidGeo,
        new THREE.MeshBasicMaterial({
          color: 0x111010,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
        })
      );
      m.visible = false;
      scene.add(m);
      return { mesh: m, life: 0 };
    });
    let skidIdx = 0;
    let skidCooldown = 0;

    // Drifting Horizon Cloud Layer for instant sky depth
    const clouds = [
      [-65, 56, -125, 1.5],
      [18, 62, -135, 1.85],
      [82, 52, -110, 1.4],
      [-28, 68, -60, 1.25],
      [75, 60, 20, 1.55],
    ].map(([cx, cy, cz, cs]) => {
      const c = createCloudPuff(cs);
      c.position.set(cx, cy, cz);
      scene.add(c);
      return c;
    });

    const sunDisc = new THREE.Mesh(
      new THREE.SphereGeometry(12, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe6a6, fog: false })
    );
    sunDisc.position.set(-180, 62, -160);
    scene.add(sunDisc);

    // Road Loop with PBR asphalt micro-aggregate bump map
    const roadMat = new THREE.MeshStandardMaterial({
      map: textures.asphalt,
      bumpMap: textures.asphaltBump,
      bumpScale: 0.08,
      roughness: 0.86,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const beachRoad = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 160), roadMat);
    beachRoad.rotation.x = -Math.PI / 2;
    beachRoad.position.set(0, 0.01, 0);
    beachRoad.receiveShadow = true;
    scene.add(beachRoad);

    const marketRoad = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 160), roadMat);
    marketRoad.rotation.x = -Math.PI / 2;
    marketRoad.position.set(42, 0.01, 0);
    marketRoad.receiveShadow = true;
    scene.add(marketRoad);

    const crossMat = new THREE.MeshStandardMaterial({
      map: textures.crossroadAsphalt,
      roughness: 0.88,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    [-68, 0, 68].forEach((cz) => {
      const cross = new THREE.Mesh(new THREE.PlaneGeometry(52, 9.5), crossMat);
      cross.rotation.x = -Math.PI / 2;
      cross.position.set(21, 0.02, cz);
      cross.receiveShadow = true;
      scene.add(cross);
    });

    // Raised Concrete Sidewalks & Curbs flanking main roads
    const sidewalkMat = new THREE.MeshStandardMaterial({
      map: textures.sidewalkConcrete,
      roughness: 0.86,
    });
    [
      [6.9, 160, 0],
      [35.4, 160, 0],
      [48.5, 160, 0],
    ].forEach(([sx, len, sz]) => {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, len), sidewalkMat);
      sw.position.set(sx, 0.06, sz);
      sw.receiveShadow = true;
      scene.add(sw);
    });

    // Overhead Wooden Utility Poles & Sagging Power Cables (unmistakable street atmosphere!)
    [-46, -24, -4, 16, 36].forEach((uz) => {
      const span = createOverheadUtilitySpan(14.8);
      span.position.set(0, 0, uz);
      scene.add(span);
    });

    // Pedestrian Zebra Crossings at main intersections
    [
      [0, -6],
      [0, 6],
      [42, -6],
      [42, 6],
      [0, -61],
    ].forEach(([zx, zz]) => {
      const zc = createZebraCrossing();
      zc.position.set(zx, 0, zz);
      scene.add(zc);
    });

    // Reflective Rain Puddles on roads (visible during Light Rain & Heavy Rain)
    const rainPuddles = [
      [0, -14, 2.7],
      [0.8, 12, 3.1],
      [-0.6, 34, 2.5],
      [42, -26, 2.8],
      [41.2, 18, 3.2],
      [21, 0, 2.9],
    ].map(([px, pz, pr]) => {
      const p = createRainPuddle(pr);
      p.position.set(px, 0.04, pz);
      scene.add(p);
      return p;
    });

    // Tiled Coastal Promenade & split seawall (open gateway to Harbor Pier at z=46!)
    const promenade = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 0.16, 160),
      new THREE.MeshStandardMaterial({ map: textures.promenadeTile, roughness: 0.85 })
    );
    promenade.position.set(-8.5, 0.05, 0);
    promenade.receiveShadow = true;
    scene.add(promenade);

    const seawallMat = new THREE.MeshStandardMaterial({ color: 0xb7a089, roughness: 0.88 });
    const seawallNorth = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.85, 121), seawallMat);
    seawallNorth.position.set(-11.1, 0.44, -18.5);
    seawallNorth.castShadow = true;
    const seawallSouth = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.85, 29), seawallMat);
    seawallSouth.position.set(-11.1, 0.44, 64.5);
    seawallSouth.castShadow = true;
    scene.add(seawallNorth, seawallSouth);

    // Wooden Harbor Pier extending over the ocean
    const pier = createHarborPier();
    pier.position.set(-10.8, 0, PIER_DROP_Z);
    scene.add(pier);

    // Coastal Welcome Arch spanning Beach Road with glowing VETRI NAGAR signboard
    const welcomeArch = createWelcomeArch();
    welcomeArch.position.set(0, 0, -38);
    scene.add(welcomeArch);
    const archSign = createSignBoard(textures.signWelcome, 7.6, 2.0, 0.55);
    archSign.position.set(0, 7.55, -38);
    scene.add(archSign);

    // Prominent Roadside Billboard & Visible Frame-1 Skyline Towers behind the arch!
    const heroBillboard = createStreetBillboard(textures.signBillboard);
    heroBillboard.position.set(10.5, 0, -28);
    heroBillboard.rotation.y = -0.35;
    scene.add(heroBillboard);

    [
      [-3, -96, 30, 0xd97706],
      [18, -104, 42, 0x0f766e],
      [38, -98, 28, 0x2563eb],
    ].forEach(([tx, tz, th, acc]) => {
      const nt = createCityTower(th, acc);
      nt.position.set(tx, 0, tz);
      scene.add(nt);
    });

    // =========================================================================
    // V4 EXPANSION: VETRI INTERNATIONAL AIRPORT, SHOP, RANGE & DENSE CROWDS
    // =========================================================================
    const airportConnector = new THREE.Mesh(
      new THREE.PlaneGeometry(78, 9.5),
      crossMat
    );
    airportConnector.rotation.x = -Math.PI / 2;
    airportConnector.position.set(80, 0.02, 0);
    airportConnector.receiveShadow = true;
    scene.add(airportConnector);

    // Painted Airport Runway (East expansion)
    const runwayMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 146),
      new THREE.MeshStandardMaterial({
        map: textures.runwayAsphalt,
        bumpMap: textures.asphaltBump,
        bumpScale: 0.06,
        roughness: 0.82,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      })
    );
    runwayMesh.rotation.x = -Math.PI / 2;
    runwayMesh.position.set(AIRPORT_RWY_X, 0.03, 0);
    runwayMesh.receiveShadow = true;
    scene.add(runwayMesh);

    // Runway edge lights
    const edgeLightMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    for (let lz = -64; lz <= 64; lz += 16) {
      [-10.6, 10.6].forEach((ox) => {
        const lm = new THREE.Mesh(new THREE.SphereGeometry(0.26, 6, 6), edgeLightMat);
        lm.position.set(AIRPORT_RWY_X + ox, 0.24, lz);
        scene.add(lm);
      });
    }

    const airportTerminal = createAirportTerminal(textures.signAirport);
    airportTerminal.position.set(150, 0, 26);
    scene.add(airportTerminal);
    const atcTower = createAtcTower();
    atcTower.position.set(150, 0, -24);
    scene.add(atcTower);
    const hangar = createAirportHangar();
    hangar.position.set(148, 0, -52);
    scene.add(hangar);

    // Interactive Star Armory & General Shop in Old Town
    const starShop = createStarArmoryShop(textures.signShop);
    starShop.position.set(SHOP_X, 0, SHOP_Z);
    starShop.rotation.y = -Math.PI / 2;
    scene.add(starShop);

    // Harbor Dock Signboard
    const harborSign = createSignBoard(textures.signHarbor, 5.2, 1.4, 0.5);
    harborSign.position.set(-22, 3.8, 42.2);
    harborSign.rotation.y = Math.PI / 2;
    scene.add(harborSign);

    // Shooting Range Mini-Game Zone near Airport North
    const rangeSign = createSignBoard(textures.signRange, 6.2, 1.65, 0.6);
    rangeSign.position.set(RANGE_X, 4.2, RANGE_Z - 14);
    scene.add(rangeSign);

    const rangeTargetPositions: [number, number][] = [
      [RANGE_X - 7, RANGE_Z - 9],
      [RANGE_X - 3, RANGE_Z - 9],
      [RANGE_X + 1, RANGE_Z - 9],
      [RANGE_X + 5, RANGE_Z - 9],
      [RANGE_X - 6, RANGE_Z - 12],
      [RANGE_X - 2, RANGE_Z - 12],
      [RANGE_X + 2, RANGE_Z - 12],
      [RANGE_X + 6, RANGE_Z - 12],
    ];
    const shootingTargets = rangeTargetPositions.map(([tx, tz]) => {
      const m = createShootingTarget();
      m.position.set(tx, 0, tz);
      scene.add(m);
      return { mesh: m, x: tx, z: tz, hit: false };
    });

    // Pooled Bullet Tracer Beams (zero GC!)
    const tracerGeo = new THREE.BoxGeometry(0.055, 0.055, 1.0);
    const tracers = Array.from({ length: 12 }, () => {
      const m = new THREE.Mesh(
        tracerGeo,
        new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.9 })
      );
      m.visible = false;
      scene.add(m);
      return { mesh: m, life: 0 };
    });
    let tracerIdx = 0;

    // 4 Roaming Friendly Street Dogs
    const dogCoords: [number, number, number, number][] = [
      [6.4, 24, 0xb5835a, 1],
      [-9.5, -10, 0xd4a373, -1],
      [35.2, -12, 0x3b2f2f, 1],
      [48.5, 18, 0x9c6644, -1],
    ];
    const streetDogs = dogCoords.map(([dx, dz, hex, dir], idx) => {
      const mesh = createStreetDog(hex);
      mesh.position.set(dx, 0, dz);
      scene.add(mesh);
      return { mesh, x: dx, z: dz, minZ: dz - 12, maxZ: dz + 12, dir, speed: 1.65 + (idx % 2) * 0.4 };
    });

    // Central City Glass Curtain Wall Office Towers
    [
      [66, 8, 12, 28, 12],
      [68, 28, 11, 22, 11],
      [66, -12, 12, 24, 10],
    ].forEach(([bx, bz, bw, bh, bd]) => {
      const tower = new THREE.Mesh(
        new THREE.BoxGeometry(bw, bh, bd),
        new THREE.MeshStandardMaterial({
          map: textures.glassTowerFacade,
          roughness: 0.22,
          metalness: 0.62,
        })
      );
      tower.position.set(bx, bh / 2, bz);
      tower.castShadow = true;
      tower.receiveShadow = true;
      scene.add(tower);
    });

    // Stunt Launch Ramps
    STUNT_RAMPS.forEach((r) => {
      const ramp = createStuntRamp();
      ramp.position.set(r.x, 0, r.z);
      ramp.rotation.y = r.launchDirZ < 0 ? Math.PI : 0;
      scene.add(ramp);
    });

    // Brass streetlamps + dynamic night glow point lights (subtle budget of 3 pools!)
    for (let z = -66; z <= 66; z += 22) {
      const lamp = createBrassLampPost();
      lamp.position.set(-10.2, 0.12, z);
      scene.add(lamp);
      const lampEast = createBrassLampPost();
      lampEast.position.set(6.8, 0, z + 10);
      scene.add(lampEast);
    }
    const nightPools: THREE.PointLight[] = [
      new THREE.PointLight(0xffb85c, 0, 26, 1.5),
      new THREE.PointLight(0xffb85c, 0, 26, 1.5),
      new THREE.PointLight(0xffb85c, 0, 28, 1.5),
    ];
    nightPools[0].position.set(0, 5.2, -38);
    nightPools[1].position.set(-6, 5.2, 10);
    nightPools[2].position.set(-22, 4.5, PIER_DROP_Z);
    nightPools.forEach((l) => scene.add(l));

    // Enterable Building #1: Malabar Tea Shop with backlit signboard
    const cafe = createEnterableCafe(textures.terracottaRoof);
    cafe.position.set(CAFE_X, 0, CAFE_Z);
    cafe.rotation.y = -Math.PI / 2;
    scene.add(cafe);
    const cafeSign = createSignBoard(textures.signTea, 5.2, 1.45, 0.55);
    cafeSign.position.set(CAFE_X - 5.15, 4.9, CAFE_Z);
    cafeSign.rotation.y = -Math.PI / 2;
    scene.add(cafeSign);

    // Enterable Building #2: Mani's Garage (hollow drive-in bay + signboard + oil drums!)
    const garage = createEnterableGarage();
    garage.position.set(GARAGE_X, 0, GARAGE_Z);
    garage.rotation.y = -Math.PI / 2;
    scene.add(garage);
    const garageSign = createSignBoard(textures.signGarage, 5.8, 1.55, 0.58);
    garageSign.position.set(GARAGE_X - 5.3, 5.2, GARAGE_Z);
    garageSign.rotation.y = -Math.PI / 2;
    scene.add(garageSign);
    const drums1 = createOilDrumCluster();
    drums1.position.set(GARAGE_X - 6.2, 0, GARAGE_Z - 6.4);
    const drums2 = createOilDrumCluster();
    drums2.position.set(GARAGE_X - 6.2, 0, GARAGE_Z + 6.4);
    drums2.rotation.y = 1.4;
    scene.add(drums1, drums2);

    // Lush Tropical Roadside Shrubs along spawn corridor & promenade
    [
      [-7.2, -2, 0.9],
      [-7.4, -18, 1.1],
      [-7.1, 18, 1.0],
      [7.4, -6, 1.05],
      [7.6, 2, 0.85],
      [7.4, 21, 0.95],
      [7.5, -24, 1.15],
    ].forEach(([bx, bz, bs]) => {
      const shrub = createRoadsideShrub(bs);
      shrub.position.set(bx, 0, bz);
      scene.add(shrub);
    });

    const obstacles: ObstacleBox[] = [
      // Malabar Cafe walls (west doorway open!)
      { minX: CAFE_X + 4.3, maxX: CAFE_X + 5.1, minZ: CAFE_Z - 5.3, maxZ: CAFE_Z + 5.3 },
      { minX: CAFE_X - 5.0, maxX: CAFE_X + 5.0, minZ: CAFE_Z - 5.5, maxZ: CAFE_Z - 4.7 },
      { minX: CAFE_X - 5.0, maxX: CAFE_X + 5.0, minZ: CAFE_Z + 4.7, maxZ: CAFE_Z + 5.5 },
      { minX: CAFE_X - 5.0, maxX: CAFE_X - 4.2, minZ: CAFE_Z - 5.3, maxZ: CAFE_Z - 2.2 },
      { minX: CAFE_X - 5.0, maxX: CAFE_X - 4.2, minZ: CAFE_Z + 2.2, maxZ: CAFE_Z + 5.3 },
      { minX: CAFE_X + 1.5, maxX: CAFE_X + 3.0, minZ: CAFE_Z - 3.2, maxZ: CAFE_Z + 3.2 },
      // Harbor Garage walls (wide west bay open!)
      { minX: GARAGE_X + 4.8, maxX: GARAGE_X + 5.6, minZ: GARAGE_Z - 5.7, maxZ: GARAGE_Z + 5.7 },
      { minX: GARAGE_X - 5.5, maxX: GARAGE_X + 5.5, minZ: GARAGE_Z - 5.8, maxZ: GARAGE_Z - 5.0 },
      { minX: GARAGE_X - 5.5, maxX: GARAGE_X + 5.5, minZ: GARAGE_Z + 5.0, maxZ: GARAGE_Z + 5.8 },
      { minX: GARAGE_X - 5.5, maxX: GARAGE_X - 4.7, minZ: GARAGE_Z - 5.7, maxZ: GARAGE_Z - 3.6 },
      { minX: GARAGE_X - 5.5, maxX: GARAGE_X - 4.7, minZ: GARAGE_Z + 3.6, maxZ: GARAGE_Z + 5.7 },
    ];

    // Vetri Nagar Key Landmarks: Police Station, Industrial Warehouse, Highway Flyover, Traffic Signals, Comms Tower, Electrical Panel
    const policeStation = createPoliceStation();
    policeStation.position.set(56, 0, -52);
    policeStation.rotation.y = -Math.PI / 2;
    scene.add(policeStation);
    obstacles.push({ minX: 50, maxX: 62, minZ: -59, maxZ: -45 });

    const warehouse = createIndustrialWarehouse(textures.warehouseMetal);
    warehouse.position.set(56, 0, -32);
    warehouse.rotation.y = -Math.PI / 2;
    scene.add(warehouse);
    obstacles.push({ minX: 49, maxX: 63, minZ: -41, maxZ: -23 });

    const flyover = createHighwayFlyover();
    flyover.position.set(78, 0, 0);
    scene.add(flyover);

    const trafficSignals = [
      { x: -6.2, z: -68, rotY: 0 },
      { x: 6.2, z: 0, rotY: Math.PI },
      { x: 36.2, z: 0, rotY: 0 },
    ].map((spec) => {
      const sig = createTrafficSignal();
      sig.group.position.set(spec.x, 0, spec.z);
      sig.group.rotation.y = spec.rotY;
      scene.add(sig.group);
      return sig;
    });

    const commsTower = createCommsTower();
    commsTower.group.position.set(34, 0, -76);
    scene.add(commsTower.group);

    // Industrial Zone Power Substation
    const powerSubstation = createPowerSubstation();
    powerSubstation.position.set(56, 0, -70);
    scene.add(powerSubstation);
    obstacles.push({ minX: 50.5, maxX: 61.5, minZ: -74.5, maxZ: -65.5 });

    // Central City Commercial Skyline Towers
    [
      [68, -6, 26, 0x0f766e],
      [68, 14, 34, 0xd97706],
      [68, 34, 22, 0x1d4ed8],
    ].forEach(([tx, tz, th, accent]) => {
      const tower = createCityTower(th, accent);
      tower.position.set(tx, 0, tz);
      scene.add(tower);
    });

    // Residential Colony South Indian Courtyard Houses
    [
      [24, 60, 0xe9d3b4, 0xa84a2a],
      [32, 74, 0xdde5d9, 0x9a3412],
      [56, 72, 0xf2dfc4, 0x0f766e],
      [18, 76, 0xe6d6c3, 0xb45309],
    ].forEach(([hx, hz, wall, roof]) => {
      const house = createSouthIndianHouse(wall, roof);
      house.position.set(hx, 0, hz);
      house.rotation.y = hz > 68 ? Math.PI : 0;
      scene.add(house);
    });

    const elecPanel = createElectricalPanel();
    elecPanel.group.position.set(7.6, 0, 10.5);
    elecPanel.group.rotation.y = -Math.PI / 2;
    scene.add(elecPanel.group);

    // Red Sabotage Repair Beacon (hidden until Sabotage [G] is active!)
    const sabotageBeacon = createMissionBeacon(0xff3b30);
    sabotageBeacon.group.visible = false;
    scene.add(sabotageBeacon.group);

    // Evidence Clue Pickups for THE LAST SIGNAL (Chapters 1–3)
    const cluePickups = EVIDENCE_CLUES.map((clue) => {
      const mesh = createEvidencePickup();
      mesh.position.set(clue.x, 0, clue.z);
      scene.add(mesh);
      return { ...clue, mesh, collected: false };
    });

    // Colonial Buildings around the loop
    const facades = [textures.facadeWarm, textures.facadeTeal, textures.facadeTerracotta];
    const awnings = [0xd97706, 0x0f766e, 0xb91c1c, 0xc2410c, 0x1d4ed8];
    const buildingSpecs: { x: number; z: number; w: number; h: number; d: number; f: number; a: number; rotY?: number }[] = [
      { x: 18, z: -20, w: 12, h: 7.5, d: 10, f: 0, a: 0, rotY: -Math.PI / 2 },
      { x: 18, z: -34, w: 11, h: 6.5, d: 9.5, f: 1, a: 1, rotY: -Math.PI / 2 },
      { x: 18, z: 48, w: 12, h: 7.5, d: 10, f: 1, a: 4, rotY: -Math.PI / 2 },
      { x: 56, z: -14, w: 12, h: 9.0, d: 10, f: 1, a: 1, rotY: -Math.PI / 2 },
      { x: 56, z: 16, w: 13, h: 7.6, d: 11, f: 0, a: 3, rotY: -Math.PI / 2 },
      { x: 56, z: 34, w: 12, h: 8.2, d: 10, f: 1, a: 2, rotY: -Math.PI / 2 },
      { x: 56, z: 52, w: 12, h: 7.0, d: 10, f: 2, a: 4, rotY: -Math.PI / 2 },
    ];
    buildingSpecs.forEach((b) => {
      const mesh = createColonialBuilding(
        b.w,
        b.h,
        b.d,
        facades[b.f % facades.length],
        textures.terracottaRoof,
        awnings[b.a % awnings.length]
      );
      mesh.position.set(b.x, 0, b.z);
      if (b.rotY) mesh.rotation.y = b.rotY;
      scene.add(mesh);
      const halfX = b.rotY ? b.d / 2 : b.w / 2;
      const halfZ = b.rotY ? b.w / 2 : b.d / 2;
      obstacles.push({
        minX: b.x - halfX - 0.85,
        maxX: b.x + halfX + 0.85,
        minZ: b.z - halfZ - 0.85,
        maxZ: b.z + halfZ + 0.85,
      });
    });

    // Colorful Spice Bazaar Stalls along Market Road edge
    [
      [48.5, -22, 0xd97706],
      [48.5, -4, 0x0f766e],
      [48.5, 25, 0xb91c1c],
    ].forEach(([sx, sz, color]) => {
      const stall = createBazaarStall(color);
      stall.position.set(sx, 0, sz);
      stall.rotation.y = -Math.PI / 2;
      scene.add(stall);
    });

    // Helipad Plaza
    const helipad = createHelipad();
    helipad.position.set(HELIPAD_X, 0, HELIPAD_Z);
    scene.add(helipad);

    // Lighthouse
    const { group: lighthouse, beaconPivot } = createLighthouse(textures);
    lighthouse.position.set(-24, -0.2, -74);
    scene.add(lighthouse);

    // Circling Coastal Seagulls around Lighthouse
    const gulls = Array.from({ length: 5 }, (_, i) => {
      const g = createSeagull();
      scene.add(g.group);
      return { ...g, angle: (i / 5) * Math.PI * 2, radius: 14 + (i % 3) * 7, alt: 16 + i * 2.4 };
    });

    // Coconut Palms
    const palmSpots: [number, number, number, number][] = [
      [-14.5, -52, 10.2, 0.3],
      [-15.2, -36, 9.2, -0.22],
      [-14.2, -20, 10.6, 0.25],
      [-15.4, -4, 9.5, 0.22],
      [-14.6, 12, 10.0, -0.26],
      [-15.5, 28, 9.4, 0.2],
      [-15.2, 60, 9.6, -0.24],
      [30, -34, 10.5, 0.18],
      [30, 18, 10.2, 0.22],
      [70, -40, 11.0, 0.2],
      [70, -10, 10.0, -0.22],
      [70, 22, 10.8, 0.18],
      [70, 52, 9.5, -0.2],
    ];
    palmSpots.forEach(([x, z, h, lean]) => {
      const palm = createCoconutPalm(h, lean);
      palm.position.set(x, 0, z);
      palm.rotation.y = (x * 1.7 + z * 0.9) % (Math.PI * 2);
      scene.add(palm);
    });

    // Distant tropical hills
    const hillMat = new THREE.MeshStandardMaterial({ color: 0x3b6e3c, roughness: 0.96 });
    [
      [108, -62, 34, 20],
      [116, 0, 40, 24],
      [110, 64, 35, 18],
      [62, -114, 38, 16],
      [58, 114, 38, 18],
    ].forEach(([hx, hz, r, h]) => {
      const hill = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), hillMat);
      hill.position.set(hx, h / 2 - 2, hz);
      scene.add(hill);
    });

    // Fishing boats
    const boat1 = createFishingBoat(0x1f6b99);
    boat1.position.set(-22.5, -0.12, 14);
    boat1.rotation.y = 0.25;
    const boat2 = createFishingBoat(0xb8402e);
    boat2.position.set(-23.2, -0.12, 30);
    boat2.rotation.y = -0.18;
    const boat3 = createFishingBoat(0x237a57);
    boat3.position.set(-34, -0.2, -10);
    boat3.rotation.y = 0.4;
    scene.add(boat1, boat2, boat3);

    // 3D Active Mission Waypoint Beacon + 3 Aerial Sky Rings + Floating 3D GPS Arrow
    const activeBeacon = createMissionBeacon(0xffb020);
    scene.add(activeBeacon.group);

    const skyRings = SKY_RING_SPECS.map((s) => {
      const mesh = createSkyRing();
      mesh.position.set(s.x, s.y, s.z);
      mesh.rotation.y = s.rotY;
      scene.add(mesh);
      return { ...s, mesh, collected: false };
    });

    const gpsArrow = createGpsArrow();
    scene.add(gpsArrow);

    // Living City Cast & Deterministic AI NPCs (The Last Signal)
    const npcSpecs: (Omit<NpcActor, 'group' | 'leftLeg' | 'rightLeg' | 'phase'> & {
      castId?: string;
    })[] = [
      {
        id: 'npc-ravi',
        castId: 'selvam',
        name: 'Selvam',
        role: 'Old Town Tea Shop Owner',
        aiState: 'Working',
        x: CAFE_X + 0.5,
        z: CAFE_Z,
        rotY: -Math.PI / 2,
        walkMinZ: CAFE_Z,
        walkMaxZ: CAFE_Z,
        dir: 0,
        speed: 0,
        lines: [
          'Arjun! Meera left a torn photo near the Harbor Pier before she vanished. Keep an eye on the cyan clue glow.',
        ],
        choices: [
          {
            id: 'pier',
            label: 'Where is Meera’s photograph?',
            reply: 'Go south, turn west through the seawall onto Harbor Pier. Collect the glowing cyan envelope!',
            action: 'hintPier',
          },
          {
            id: 'rings',
            label: 'How do I reach the Comms Tower?',
            reply: 'Head north past the Welcome Arch to the Lighthouse Helipad. You can spot every district from above!',
            action: 'hintRings',
          },
        ],
        lineIdx: 0,
      },
      {
        id: 'npc-vikram',
        castId: 'mani',
        name: 'Mani',
        role: 'Garage Owner · Old Friend',
        aiState: 'Working',
        x: GARAGE_X + 1.2,
        z: GARAGE_Z,
        rotY: -Math.PI / 2,
        walkMinZ: GARAGE_Z,
        walkMaxZ: GARAGE_Z,
        dir: 0,
        speed: 0,
        lines: ['Good to see you back, Arjun. Who do you trust with Meera’s evidence?'],
        choices: [
          {
            id: 'repair',
            label: 'Repair Vehicle & Refill Nitro',
            reply: 'Chassis welded back to 100% and nitro topped off. Watch your grip when it rains!',
            action: 'repair',
          },
          {
            id: 'respray',
            label: 'Respray & Clear Police Heat',
            reply: 'Fresh coastal coat applied—Inspector Devan’s patrol units lost your trail.',
            action: 'clearHeat',
          },
          {
            id: 'trustMani',
            label: 'Trust Mani (Keep evidence safe)',
            reply: 'I’ve got your back. I’ll guard the harbor logs until Rudra slips up.',
            action: 'trustMani',
          },
          {
            id: 'trustDevan',
            label: 'Give copy to Inspector Devan',
            reply: 'Risky move—but if Devan stays clean, that locks us on the Truth Ending!',
            action: 'trustDevan',
          },
        ],
        lineIdx: 0,
      },
      {
        id: 'npc-devan',
        castId: 'devan',
        name: 'Inspector Devan',
        role: 'Vetri Nagar Police',
        aiState: 'Observing',
        x: 47.6,
        z: -52,
        rotY: -Math.PI / 2,
        walkMinZ: -52,
        walkMaxZ: -52,
        dir: 0,
        speed: 0,
        lines: ['Six sabotage alerts across Vetri Nagar tonight. Bring me solid clues—not rumours.'],
        choices: [
          {
            id: 'trustDevan',
            label: 'Share evidence with Police',
            reply: 'Good work, Arjun. With verified clues we can shut down Rudra Varma legally.',
            action: 'trustDevan',
          },
          {
            id: 'respray',
            label: 'Ask patrol to stand down',
            reply: 'Keep your speed down near the junctions and I’ll call off the cruisers.',
            action: 'clearHeat',
          },
        ],
        lineIdx: 0,
      },
      {
        id: 'npc-rudra',
        castId: 'rudra',
        name: 'Rudra Varma',
        role: 'Redevelopment Director',
        aiState: 'Observing',
        x: 48.2,
        z: 14,
        rotY: -Math.PI / 2,
        walkMinZ: 14,
        walkMaxZ: 14,
        dir: 0,
        speed: 0,
        lines: ['Vetri Nagar is moving forward, Arjun. Hand over Meera’s file and walk away wealthy.'],
        choices: [
          {
            id: 'dealRudra',
            label: 'Take Rudra’s deal (Betrayal)',
            reply: 'Smart choice. Sometimes burying a recording saves everyone.',
            action: 'dealRudra',
          },
          {
            id: 'trustDevan',
            label: 'Refuse — Expose the truth',
            reply: 'You’ll regret testing me when the lights go out tonight.',
            action: 'trustDevan',
          },
        ],
        lineIdx: 0,
      },
      {
        id: 'npc-meera',
        name: 'Priya',
        role: 'Coastal Witness',
        aiState: 'Walking',
        x: -8.6,
        z: -12,
        rotY: 0,
        walkMinZ: -42,
        walkMaxZ: 34,
        dir: 1,
        speed: 1.5,
        lines: [
          'Press [P] to open your VetriLink phone—check Trust scores, Weather presets & Chapters!',
          'In heavy rain, wet asphalt lowers tyre grip—slow down before turning!',
        ],
        lineIdx: 0,
      },
      {
        id: 'npc-karthik',
        name: 'Karthik',
        role: 'Old Town Local',
        aiState: 'Walking',
        x: -8.0,
        z: 18,
        rotY: Math.PI,
        walkMinZ: -26,
        walkMaxZ: 40,
        dir: -1,
        speed: 1.35,
        lines: [
          'The Vetri Nagar City Bus cruises the main loop—you can even hop aboard and drive it!',
          'Notice the glowing cyan clues near the Pier, Power Station, and Police Yard.',
        ],
        lineIdx: 0,
      },
    ];
    const npcs: NpcActor[] = npcSpecs.map((spec, i) => {
      const cast = spec.castId ? VETRI_NAGAR_CAST.find((c) => c.id === spec.castId) : null;
      const bundle = cast
        ? createNamedCharacter({
            shirtHex: cast.shirtHex,
            bottomHex: cast.bottomHex,
            skinHex: cast.skinHex,
            hasBeard: cast.hasBeard,
            hasSunglasses: cast.hasSunglasses,
            hasCap: cast.hasCap,
            hasScarf: cast.hasScarf,
          })
        : createNpcPedestrian(i % 2 === 0 ? 0x2b9e8f : 0xc24b3a, 0x1e293b);
      bundle.group.position.set(spec.x, 0, spec.z);
      bundle.group.rotation.y = spec.rotY;
      scene.add(bundle.group);
      return { ...spec, group: bundle.group, leftLeg: bundle.leftLeg, rightLeg: bundle.rightLeg, phase: i * 1.4 };
    });

    // Denser Sidewalk Crowd (+20 lightweight ambient pedestrians across all districts!)
    const crowdSpecs: [number, number, number, number, number, number][] = [
      [6.9, -42, -58, -16, 0xe11d48, 0x1e293b],
      [6.9, -24, -46, 0, 0x0284c7, 0x334155],
      [6.9, -6, -24, 24, 0xf59e0b, 0x1f2937],
      [6.9, 14, -8, 38, 0x10b981, 0x292524],
      [6.9, 32, 6, 56, 0x8b5cf6, 0x1e293b],
      [6.9, 48, 24, 68, 0xd97706, 0x0f172a],
      [35.4, -48, -62, -18, 0x0ea5e9, 0x1e293b],
      [35.4, -22, -48, 12, 0xf97316, 0x27272a],
      [35.4, 2, -26, 28, 0x14b8a6, 0x1e293b],
      [35.4, 24, -4, 48, 0xec4899, 0x334155],
      [35.4, 46, 22, 66, 0x84cc16, 0x1f2937],
      [48.5, -42, -62, -14, 0x6366f1, 0x1e293b],
      [48.5, -18, -42, 16, 0xeab308, 0x292524],
      [48.5, 6, -22, 34, 0xef4444, 0x1e293b],
      [48.5, 30, 8, 56, 0x06b6d4, 0x0f172a],
      [48.5, 52, 28, 70, 0xa855f7, 0x1f2937],
      [-10.2, -32, -56, -4, 0x14b8a6, 0x1e293b],
      [-10.2, 4, -18, 32, 0xf59e0b, 0x27272a],
      [-10.2, 30, 8, 54, 0x0284c7, 0x1e293b],
      [104, -36, -54, -18, 0x38bdf8, 0x1e293b],
    ];
    const crowdActors = crowdSpecs.map(([cx, cz, minZ, maxZ, shirt, bottom], ci) => {
      const b = createNpcPedestrian(shirt, bottom);
      b.group.position.set(cx, 0.14, cz);
      scene.add(b.group);
      return {
        group: b.group,
        leftLeg: b.leftLeg,
        rightLeg: b.rightLeg,
        x: cx,
        z: cz,
        minZ,
        maxZ,
        dir: ci % 2 === 0 ? 1 : -1,
        speed: 1.35 + (ci % 4) * 0.25,
        phase: ci * 0.9,
      };
    });

    // Full Vehicle Fleet + Sport Motorcycle, Airport Plane & Drivable Ship!
    const auto1 = createAutoRickshaw(0xf4b41a, 0x126e4d);
    const scooter1 = createScooter();
    const moto1 = createSportMotorcycle();
    const sedan1 = createHeritageSedan();
    const policePlayer = createPoliceCruiser();
    const heli1 = createHelicopter();
    const plane1 = createAirportPlane();
    const ship1 = createDrivableShip();
    const bus1 = createCityBus();
    const aiAuto = createAutoRickshaw(0xffd166, 0x0e6b78);
    const aiSedan = createHeritageSedan();
    const aiPolice1 = createPoliceCruiser();
    const aiPolice2 = createPoliceCruiser();

    const makeV = (
      id: string,
      type: VehicleType,
      name: string,
      subtitle: string,
      x: number,
      y: number,
      z: number,
      rotY: number,
      maxSpeed: number,
      accel: number,
      turnRate: number,
      radius: number,
      bundle: ReturnType<typeof createAutoRickshaw>,
      extra?: Partial<VehicleState>
    ): VehicleState => ({
      id,
      type,
      name,
      subtitle,
      x,
      y,
      z,
      rotY,
      speed: 0,
      lateralVel: 0,
      vertVel: 0,
      airTime: 0,
      airStartX: x,
      airStartZ: z,
      onStuntLaunch: false,
      steerVisual: 0,
      health: 100,
      suspY: 0,
      suspVel: 0,
      lastSpeed: 0,
      maxSpeed,
      accel,
      turnRate,
      radius,
      homeX: x,
      homeY: y,
      homeZ: z,
      homeRotY: rotY,
      ...bundle,
      ...extra,
    });

    const vehicles: VehicleState[] = [
      makeV('auto-1', 'auto', 'Auto-Rickshaw', '3-Wheeler · Vetri Taxi', -2.8, 0, 1.5, Math.PI, 25, 19, 2.6, 2.9, auto1),
      makeV('scooter-1', 'scooter', 'Coastal Scooter', '2-Wheeler · Vintage Red', 2.9, 0, -8.5, Math.PI, 32, 28, 3.3, 2.6, scooter1),
      makeV('moto-1', 'motorcycle', 'Vetri Interceptor Bike', 'Superbike · High Lean & Nitro', -3.0, 0, -14.5, Math.PI, 44, 34, 3.65, 2.8, moto1),
      makeV('sedan-1', 'sedan', 'Heritage Sedan', '4-Wheeler · Ivory Cruiser', 2.6, 0, -21, Math.PI, 35, 20, 2.15, 3.6, sedan1),
      makeV('police-1', 'police', 'Police Patrol Jeep', '4x4 · Vetri Squad', 21, 0, -68, -Math.PI / 2, 36, 22, 2.25, 3.7, policePlayer),
      makeV('heli-1', 'heli', 'Coastal Helicopter', 'Rotorcraft · Helipad', HELIPAD_X, 0.28, HELIPAD_Z, -Math.PI / 2, 36, 24, 1.9, 4.8, heli1),
      makeV('plane-1', 'plane', 'Star King Turboprop', 'Aircraft · Vetri Airport Runway', AIRPORT_RWY_X, 0, 42, Math.PI, 58, 28, 1.45, 7.6, plane1),
      makeV('ship-1', 'ship', 'Malabar Cargo Ship', 'Ocean Vessel · Harbor Dock', -38, -0.35, 46, Math.PI, 24, 12, 1.15, 8.2, ship1),
      makeV('ai-bus-1', 'bus', 'Vetri City Bus', 'Transit · Route 14 Coastal', 0, 0, 24, 0, 18, 11, 1.5, 4.9, bus1, {
        isAi: true,
        aiRole: 'traffic',
        waypointIdx: 3,
      }),
      makeV('ai-traffic-1', 'auto', 'Traffic Auto', '3-Wheeler · City Taxi', 42, 0, -18, 0, 11, 10, 2.1, 2.9, aiAuto, {
        isAi: true,
        aiRole: 'traffic',
        waypointIdx: 2,
      }),
      makeV('ai-traffic-2', 'sedan', 'Cruising Sedan', '4-Wheeler · Local', 0, 0, 48, Math.PI, 13, 12, 2.1, 3.6, aiSedan, {
        isAi: true,
        aiRole: 'traffic',
        waypointIdx: 0,
      }),
      makeV('ai-police-1', 'police', 'Patrol Cruiser', 'Police AI · Unit 01', 42, 0, 32, Math.PI, 23, 17, 2.3, 3.7, aiPolice1, {
        isAi: true,
        aiRole: 'police',
        waypointIdx: 0,
      }),
      makeV('ai-police-2', 'police', 'Patrol Interceptor', 'Police AI · Unit 02', 42, 0, -56, -Math.PI / 2, 25, 19, 2.4, 3.7, aiPolice2, {
        isAi: true,
        aiRole: 'police',
        waypointIdx: 1,
      }),
    ];

    vehicles.forEach((v) => {
      v.group.position.set(v.x, v.y, v.z);
      v.group.rotation.y = v.rotY;
      scene.add(v.group);
    });

    // Player & Game State
    const playerAvatar = createPlayerAvatar();
    let playerX = 0;
    let playerY = 0;
    let playerZ = 5.5;
    let playerVelY = 0;
    let playerRotY = Math.PI;
    let activeVehicle: VehicleState | null = null;
    let walkPhase = 0;
    let movementState = 'Idle';
    let cameraMode: 'CHASE' | 'WIDE' | 'OVERHEAD' = 'CHASE';
    let camYawOffset = 0;
    let camIdleTime = 0;
    let camShake = 0;
    let draggingCam = false;
    let lastMouseX = 0;
    let timeOfDay: TimeOfDay = 'DAY';

    let turboCharge = 100;
    let wasBoosting = false;
    let wantedStars = 0;
    let wantedTimer = 0;
    let policeLineLostTimer = 0;
    let sirenTick = 0;
    let hadPursuit = false;
    let skyRingsHit = 0;
    let stuntJumps = 0;
    let bestAirMeters = 0;
    let toastTimer = 0;
    let missionToast: { title: string; subtitle: string; tone: 'gold' | 'teal' | 'error' } | null = null;
    const completedMissions = new Set<string>();
    const visitedDistricts = new Set<string>(['Coastal District']);
    const cluesCollectedSet = new Set<string>();
    const storyChaptersDoneSet = new Set<string>();
    let trustScores: Record<string, number> = Object.fromEntries(
      VETRI_NAGAR_CAST.map((c) => [c.id, c.defaultTrust])
    );
    let lastStoryChoice: string | null = null;
    let repairedCount = 0;
    let phoneMessages: PhoneMessage[] = [...INITIAL_MESSAGES];
    let weatherMode: WeatherMode = 'DAY';
    let graphicsQuality: GraphicsQuality = 'MEDIUM';

    // V4 RPG, Swimming, Combat, Shop & Mini-Game State
    let playerHp = 100;
    let playerArmor = 40;
    let cash = 1500;
    let isSwimming = false;
    let swimStamina = 100;
    let activeWeapon: 'FISTS' | 'PISTOL' = 'PISTOL';
    let ammo = 24;
    const maxAmmo = 120;
    let fireCooldown = 0;
    let muzzleTimer = 0;
    let miniGameActive = false;
    let miniGameTimer = 0;
    let targetsHit = 0;

    playerAvatar.gunMesh.visible = true;

    const pushPhoneMessage = (sender: string, role: string, text: string, tag: PhoneMessage['tag']) => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      phoneMessages = [
        { id: `pm-${Date.now()}-${Math.random()}`, sender, role, time: `${hh}:${mm}`, text, tag },
        ...phoneMessages.slice(0, 14),
      ];
      sound.phonePing();
    };

    const getActiveChapterNum = () => {
      if (!storyChaptersDoneSet.has('ch1-return')) return 1;
      if (!storyChaptersDoneSet.has('ch2-photo')) return 2;
      if (!storyChaptersDoneSet.has('ch3-mani')) return 3;
      return 4;
    };

    let activeDialogue: {
      speaker: string;
      role: string;
      line: string;
      choices?: { id: string; label: string }[];
    } | null = null;
    let activeDialogueNpcId: string | null = null;
    let distanceMeters = 0;
    let topSpeedKmh = 0;
    const drivenSet = new Set<string>();

    playerAvatar.group.position.set(playerX, playerY, playerZ);
    playerAvatar.group.rotation.y = playerRotY;
    scene.add(playerAvatar.group);

    const showToast = (title: string, subtitle: string, tone: 'gold' | 'teal' | 'error' = 'gold') => {
      missionToast = { title, subtitle, tone };
      toastTimer = 3.2;
    };

    const completeMission = (id: string) => {
      if (completedMissions.has(id)) return;
      completedMissions.add(id);
      const def = MISSIONS.find((m) => m.id === id);
      if (completedMissions.size === MISSIONS.length) {
        sound.grandFinale();
        showToast('HEIST FINALE COMPLETE!', 'All 6 Vetri Nagar missions passed — Rank S ready!', 'gold');
      } else {
        sound.missionComplete();
        showToast('MISSION PASSED', def ? def.shortTitle : 'Objective complete', 'gold');
      }
    };

    const raiseWanted = (stars: number) => {
      const prev = wantedStars;
      if (stars > wantedStars) {
        wantedStars = Math.min(5, stars);
        hadPursuit = true;
      }
      if (prev === 0 && wantedStars > 0) {
        showToast('WANTED LEVEL ACTIVE', 'Shake patrol units or visit Mani’s Garage!', 'error');
      }
      wantedTimer = Math.max(wantedTimer, 12);
      policeLineLostTimer = 0;
    };

    // 6-Mode Scalable Weather & 6 Sabotage Events
    let isRaining = false;
    let isHeavyRain = false;
    let sabIdx = 0;
    let activeSabotage: (typeof SABOTAGE_EVENTS)[number] | null = null;

    const applyWeather = (mode: WeatherMode) => {
      weatherMode = mode;
      isRaining = mode === 'LIGHT_RAIN' || mode === 'HEAVY_RAIN';
      isHeavyRain = mode === 'HEAVY_RAIN';
      rainLines.visible = isRaining;
      setRainOn(isRaining);
      rainPuddles.forEach((p) => {
        p.visible = isRaining;
        (p.material as THREE.MeshStandardMaterial).opacity = isHeavyRain ? 0.68 : 0.44;
      });
      const rainDim = isHeavyRain ? 0.56 : isRaining ? 0.72 : 1.0;

      if (mode === 'DAY') {
        timeOfDay = 'DAY';
        scene.background = new THREE.Color(0x88cde0);
        fog.color.setHex(0xc4dde2);
        fog.density = 0.0041;
        skyDome.uniforms.topColor.value.setHex(0x2675b8);
        skyDome.uniforms.horizonColor.value.setHex(0xc2ebef);
        skyDome.uniforms.sunColor.value.setHex(0xffe7ad);
        skyDome.uniforms.sunDir.value.set(-0.6, 0.3, -0.5).normalize();
        skyDome.uniforms.starAlpha.value = 0.0;
        sun.color.setHex(0xffdf9e);
        sun.intensity = 1.85;
        hemi.color.setHex(0xa3e4f5);
        hemi.groundColor.setHex(0x8b6f4e);
        hemi.intensity = 0.88;
        rim.intensity = 0.4;
        sunDisc.position.set(-180, 62, -160);
        (sunDisc.material as THREE.MeshBasicMaterial).color.setHex(0xffe6a6);
        nightPools.forEach((l) => (l.intensity = activeSabotage?.id === 'power' ? 0 : 0));
        renderer.toneMappingExposure = 1.08;
      } else if (mode === 'SUNSET') {
        timeOfDay = 'SUNSET';
        scene.background = new THREE.Color(0xd98a5f);
        fog.color.setHex(0xc77d56);
        fog.density = 0.0052;
        skyDome.uniforms.topColor.value.setHex(0x4a2f59);
        skyDome.uniforms.horizonColor.value.setHex(0xf49d62);
        skyDome.uniforms.sunColor.value.setHex(0xffbe6b);
        skyDome.uniforms.sunDir.value.set(-0.7, 0.14, -0.45).normalize();
        skyDome.uniforms.starAlpha.value = 0.12;
        sun.color.setHex(0xff9e54);
        sun.intensity = 1.7;
        hemi.color.setHex(0xffbe88);
        hemi.groundColor.setHex(0x4a3326);
        hemi.intensity = 0.65;
        rim.intensity = 0.32;
        sunDisc.position.set(-190, 22, -135);
        (sunDisc.material as THREE.MeshBasicMaterial).color.setHex(0xffa952);
        nightPools.forEach((l) => (l.intensity = activeSabotage?.id === 'power' ? 0 : 1.6));
        renderer.toneMappingExposure = 1.0;
      } else if (mode === 'NIGHT') {
        timeOfDay = 'NIGHT';
        scene.background = new THREE.Color(0x0d1526);
        fog.color.setHex(0x131d30);
        fog.density = 0.006;
        skyDome.uniforms.topColor.value.setHex(0x090f20);
        skyDome.uniforms.horizonColor.value.setHex(0x1f314d);
        skyDome.uniforms.sunColor.value.setHex(0xcce0ff);
        skyDome.uniforms.sunDir.value.set(-0.6, 0.32, -0.5).normalize();
        skyDome.uniforms.starAlpha.value = 0.85;
        sun.color.setHex(0x7ca2d6);
        sun.intensity = 0.65;
        hemi.color.setHex(0x3a547a);
        hemi.groundColor.setHex(0x1a1714);
        hemi.intensity = 0.45;
        rim.intensity = 0.25;
        sunDisc.position.set(-180, 58, -155);
        (sunDisc.material as THREE.MeshBasicMaterial).color.setHex(0xdde8ff);
        nightPools.forEach((l) => (l.intensity = activeSabotage?.id === 'power' ? 0 : 2.9));
        renderer.toneMappingExposure = 0.96;
      } else if (mode === 'FOG') {
        timeOfDay = 'DAY';
        scene.background = new THREE.Color(0x9aaeb8);
        fog.color.setHex(0x9fb2bc);
        fog.density = 0.017;
        skyDome.uniforms.topColor.value.setHex(0x6e8591);
        skyDome.uniforms.horizonColor.value.setHex(0xb8c8cf);
        skyDome.uniforms.starAlpha.value = 0.0;
        sun.color.setHex(0xdde4e8);
        sun.intensity = 1.05;
        hemi.color.setHex(0xc2d1d9);
        hemi.intensity = 0.82;
        nightPools.forEach((l) => (l.intensity = activeSabotage?.id === 'power' ? 0 : 1.1));
        renderer.toneMappingExposure = 1.0;
      } else {
        // LIGHT_RAIN / HEAVY_RAIN (moody rain-slicked street glow!)
        timeOfDay = isHeavyRain ? 'NIGHT' : 'DAY';
        scene.background = new THREE.Color(isHeavyRain ? 0x162230 : 0x566f7d);
        fog.color.setHex(isHeavyRain ? 0x1f2f40 : 0x6f8794);
        fog.density = isHeavyRain ? 0.013 : 0.0086;
        skyDome.uniforms.topColor.value.setHex(isHeavyRain ? 0x0f1826 : 0x3b4d5a);
        skyDome.uniforms.horizonColor.value.setHex(isHeavyRain ? 0x2c3f52 : 0x8da1ad);
        skyDome.uniforms.starAlpha.value = 0.0;
        sun.color.setHex(isHeavyRain ? 0x86a7cc : 0xcddce6);
        sun.intensity = 1.5 * rainDim;
        hemi.color.setHex(isHeavyRain ? 0x456080 : 0x99b3c2);
        hemi.intensity = isHeavyRain ? 0.56 : 0.78;
        nightPools.forEach((l) => (l.intensity = activeSabotage?.id === 'power' ? 0 : isHeavyRain ? 3.2 : 1.2));
        renderer.toneMappingExposure = isHeavyRain ? 0.95 : 1.02;
      }

      roadMat.roughness = isHeavyRain ? 0.19 : isRaining ? 0.3 : 0.88;
      roadMat.metalness = isHeavyRain ? 0.36 : isRaining ? 0.22 : 0.0;
      crossMat.roughness = roadMat.roughness;
      crossMat.metalness = roadMat.metalness;
    };

    const applyTimeOfDay = (mode: TimeOfDay) => {
      applyWeather(mode);
    };

    setWeatherActionRef.current = (mode: WeatherMode) => {
      applyWeather(mode);
      const meta = WEATHER_MODES.find((w) => w.mode === mode);
      sound.click();
      showToast(
        meta ? meta.label.toUpperCase() : mode,
        mode === 'LIGHT_RAIN' || mode === 'HEAVY_RAIN'
          ? 'Wet-road sheen, puddles & slip grip active!'
          : 'Atmosphere updated across Vetri Nagar',
        'teal'
      );
    };

    const applyQuality = (q: GraphicsQuality, notify = true) => {
      graphicsQuality = q;
      onChangeQuality?.(q);
      // Adjust rain draw range on ALL hardware so presets genuinely change particle load
      rainGeo.setDrawRange(0, (q === 'LOW' ? 220 : q === 'MEDIUM' ? 460 : RAIN_COUNT) * 2);
      if (!isSoftwareGl) {
        if (q === 'LOW') {
          renderer.setPixelRatio(1);
          renderer.shadowMap.enabled = false;
        } else if (q === 'MEDIUM') {
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
          renderer.shadowMap.enabled = true;
          sun.shadow.mapSize.set(1024, 1024);
          sun.shadow.map?.dispose();
          sun.shadow.map = null;
        } else {
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          renderer.shadowMap.enabled = true;
          sun.shadow.mapSize.set(2048, 2048);
          sun.shadow.map?.dispose();
          sun.shadow.map = null;
        }
      }
      if (notify) {
        sound.click();
        showToast(`GRAPHICS: ${q}`, 'Quality preset applied live', 'teal');
      }
    };

    setQualityActionRef.current = (q: GraphicsQuality) => applyQuality(q, true);

    toggleRainActionRef.current = () => {
      const next: WeatherMode =
        weatherMode === 'LIGHT_RAIN'
          ? 'HEAVY_RAIN'
          : weatherMode === 'HEAVY_RAIN'
          ? 'DAY'
          : 'LIGHT_RAIN';
      setWeatherActionRef.current?.(next);
    };

    triggerSabotageRef.current = (sabId?: string) => {
      if (activeSabotage && !sabId) {
        const fixedLabel = activeSabotage.label;
        activeSabotage = null;
        repairedCount++;
        sabotageBeacon.group.visible = false;
        setSabotageLabel(null);
        setSabotageTarget(null);
        applyWeather(weatherMode);
        sound.repairDone();
        pushPhoneMessage('System Alert', 'VetriLink', `Repaired: ${fixedLabel} (${repairedCount} total fixed).`, 'ALERT');
        showToast('SABOTAGE REPAIRED', `${fixedLabel} restored!`, 'teal');
      } else {
        const s = sabId
          ? SABOTAGE_EVENTS.find((ev) => ev.id === sabId) || SABOTAGE_EVENTS[0]
          : SABOTAGE_EVENTS[sabIdx++ % SABOTAGE_EVENTS.length];
        activeSabotage = s;
        sabotageBeacon.group.visible = true;
        sabotageBeacon.group.position.set(s.x, 0, s.z);
        setSabotageLabel(s.label);
        setSabotageTarget({ x: s.x, z: s.z, label: s.label });
        applyWeather(weatherMode);
        sound.imposterReveal();
        pushPhoneMessage('Sabotage Alert', s.shortLabel, s.description, 'ALERT');
        showToast(`SABOTAGE: ${s.label.toUpperCase()}`, 'Race to the red beacon to repair!', 'error');
      }
    };

    saveStoryRef.current = () => {
      const ok = saveStoryData({
        activeChapter: getActiveChapterNum(),
        completedChapters: Array.from(storyChaptersDoneSet),
        collectedClues: Array.from(cluesCollectedSet),
        trust: trustScores,
        lastChoice: lastStoryChoice,
        weather: weatherMode,
        repairedCount,
        updatedAt: new Date().toISOString(),
      });
      if (ok) {
        sound.clueFound();
        showToast('PROGRESS SAVED', 'Story chapters, clues & trust saved locally', 'teal');
      }
    };

    loadStoryRef.current = () => {
      const saved = loadStorySave();
      if (!saved) {
        showToast('NO SAVE FOUND', 'Save progress inside VetriLink first', 'error');
        return;
      }
      storyChaptersDoneSet.clear();
      saved.completedChapters.forEach((id) => storyChaptersDoneSet.add(id));
      cluesCollectedSet.clear();
      saved.collectedClues.forEach((id) => cluesCollectedSet.add(id));
      cluePickups.forEach((cp) => {
        cp.collected = cluesCollectedSet.has(cp.id);
        cp.mesh.visible = !cp.collected;
      });
      trustScores = { ...trustScores, ...saved.trust };
      lastStoryChoice = saved.lastChoice;
      repairedCount = saved.repairedCount || 0;
      applyWeather(saved.weather || 'DAY');
      sound.missionComplete();
      showToast('SAVE LOADED', `Restored Ch ${saved.activeChapter} · ${saved.collectedClues.length} clues`, 'teal');
    };

    let lightningFlash = 0;
    let nextLightningAt = 5.5;
    let introTimer = 0;

    applyQuality(initialQuality, false);
    if (launchMode === 'CONTINUE') {
      loadStoryRef.current?.();
    } else {
      applyWeather(launchMode === 'FREEROAM' ? 'SUNSET' : 'DAY');
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const keys = new Set<string>();
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }
      if (!e.repeat) {
        if (code === 'KeyE') enterExitActionRef.current?.();
        if (code === 'KeyF') talkActionRef.current?.();
        if (code === 'KeyH') hornActionRef.current?.();
        if (code === 'KeyC') cycleCamActionRef.current?.();
        if (code === 'KeyT') cycleTimeActionRef.current?.();
        if (code === 'KeyR') toggleRainActionRef.current?.();
        if (code === 'KeyG') triggerSabotageRef.current?.();
      }
      keys.add(code);
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 0 && e.target === renderer.domElement) {
        draggingCam = true;
        lastMouseX = e.clientX;
      }
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!draggingCam) return;
      const dx = e.clientX - lastMouseX;
      lastMouseX = e.clientX;
      camYawOffset -= dx * 0.006;
      camIdleTime = 0;
    };
    const onMouseUp = () => {
      draggingCam = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    const resolvePosition = (nx: number, nz: number, pad: number): [number, number] => {
      // Allow swimming west into Arabian Sea (-110) and driving east to Vetri Airport (162)!
      const isGroundCar = activeVehicle && activeVehicle.type !== 'ship' && activeVehicle.type !== 'plane' && activeVehicle.type !== 'heli';
      const onPierLane = nz >= 42.6 && nz <= 49.4 && nx < -11;
      const minBoundX = isGroundCar ? (onPierLane ? -36 : -15.5) : -110;
      let rx = THREE.MathUtils.clamp(nx, minBoundX, 162);
      let rz = THREE.MathUtils.clamp(nz, -82, 82);
      for (let i = 0; i < obstacles.length; i++) {
        const b = obstacles[i];
        if (rx > b.minX - pad && rx < b.maxX + pad && rz > b.minZ - pad && rz < b.maxZ + pad) {
          const dLeft = Math.abs(rx - (b.minX - pad));
          const dRight = Math.abs(b.maxX + pad - rx);
          const dFront = Math.abs(rz - (b.minZ - pad));
          const dBot = Math.abs(b.maxZ + pad - rz);
          const m = Math.min(dLeft, dRight, dFront, dBot);
          if (m === dLeft) rx = b.minX - pad;
          else if (m === dRight) rx = b.maxX + pad;
          else if (m === dFront) rz = b.minZ - pad;
          else rz = b.maxZ + pad;
        }
      }
      return [rx, rz];
    };

    const getRampSurface = (x: number, z: number): { height: number; ramp: RampSpec } | null => {
      for (let i = 0; i < STUNT_RAMPS.length; i++) {
        const r = STUNT_RAMPS[i];
        if (Math.abs(x - r.x) <= r.halfW && Math.abs(z - r.z) <= r.halfL) {
          const localZ = (z - r.z) * r.launchDirZ; // -halfL (bottom) .. +halfL (top lip)
          const t = THREE.MathUtils.clamp((localZ + r.halfL) / (r.halfL * 2), 0, 1);
          return { height: t * r.height, ramp: r };
        }
      }
      return null;
    };

    switchWeaponRef.current = (w: 'FISTS' | 'PISTOL') => {
      activeWeapon = w;
      playerAvatar.gunMesh.visible = w === 'PISTOL' && !activeVehicle && !isSwimming;
      sound.click();
      showToast(w === 'PISTOL' ? 'PISTOL EQUIPPED' : 'FISTS READY', w === 'PISTOL' ? `${ammo} rounds · [J] Fire · [U] Reload` : '[J] Melee punch combo', 'teal');
    };

    reloadActionRef.current = () => {
      if (activeWeapon !== 'PISTOL') return;
      ammo = Math.min(maxAmmo, ammo + 18);
      sound.reload();
      showToast('RELOADED', `${ammo} rounds ready`, 'teal');
    };

    fireActionRef.current = () => {
      if (activeVehicle || isSwimming || fireCooldown > 0) return;
      if (activeWeapon === 'FISTS') {
        fireCooldown = 0.28;
        playerAvatar.rightArm.rotation.x = -1.6;
        sound.punch();
        for (let i = 0; i < shootingTargets.length; i++) {
          const t = shootingTargets[i];
          if (t.hit) continue;
          if (Math.hypot(t.x - playerX, t.z - playerZ) < 3.6) {
            t.hit = true;
            t.mesh.visible = false;
            targetsHit++;
            cash += 150;
            sound.targetPing();
            if (!miniGameActive) {
              miniGameActive = true;
              miniGameTimer = 45;
            }
          }
        }
        return;
      }
      if (ammo <= 0) {
        sound.reload();
        ammo = 18;
        showToast('AUTO-RELOAD', '18 rounds loaded', 'teal');
        return;
      }
      ammo--;
      fireCooldown = 0.17;
      muzzleTimer = 0.065;
      camShake = Math.min(0.6, camShake + 0.14);
      playerAvatar.muzzleFlash.visible = true;
      playerAvatar.rightArm.rotation.x = -1.55;
      sound.gunshot();

      const dx = Math.sin(playerRotY);
      const dz = Math.cos(playerRotY);
      const tr = tracers[tracerIdx++ % tracers.length];
      tr.life = 0.11;
      tr.mesh.visible = true;
      tr.mesh.scale.set(1, 1, 24);
      tr.mesh.position.set(playerX + dx * 12.8, playerY + 1.38, playerZ + dz * 12.8);
      tr.mesh.rotation.y = playerRotY;

      // Hit check against Shooting Range targets!
      for (let i = 0; i < shootingTargets.length; i++) {
        const t = shootingTargets[i];
        if (t.hit) continue;
        const rx = t.x - playerX;
        const rz = t.z - playerZ;
        const along = rx * dx + rz * dz;
        const perp = Math.abs(rx * dz - rz * dx);
        if (along > 0 && along < 36 && perp < 1.35) {
          t.hit = true;
          t.mesh.visible = false;
          targetsHit++;
          cash += 200;
          sound.targetPing();
          if (!miniGameActive) {
            miniGameActive = true;
            miniGameTimer = 45;
            showToast('RANGE STARTED!', 'Hit all 8 targets for ₹2,500 bonus!', 'gold');
          } else if (targetsHit >= shootingTargets.length) {
            miniGameActive = false;
            cash += 2500;
            sound.grandFinale();
            showToast('SHARPSHOOTER WIN!', '+₹2,500 Star King Bonus!', 'gold');
          } else {
            showToast(`TARGET ${targetsHit}/${shootingTargets.length}`, '+₹200 Rupees!', 'teal');
          }
          break;
        }
      }

      // Shooting near police raises wanted heat
      const nearCop = vehicles.find((v) => v.aiRole === 'police' && Math.hypot(v.x - playerX, v.z - playerZ) < 28);
      if (nearCop) raiseWanted(1);
    };

    buyShopItemRef.current = (id: ShopItem['id']) => {
      const item = SHOP_ITEMS.find((i) => i.id === id);
      if (!item || cash < item.price) return;
      cash -= item.price;
      sound.cash();
      if (id === 'medkit') playerHp = 100;
      else if (id === 'armor') playerArmor = 100;
      else if (id === 'ammo') {
        ammo = Math.min(maxAmmo, ammo + 36);
        activeWeapon = 'PISTOL';
        playerAvatar.gunMesh.visible = !activeVehicle && !isSwimming;
      } else if (id === 'nitro') turboCharge = 100;
      else if (id === 'repair' && activeVehicle) activeVehicle.health = 100;
      else if ((id === 'resprayGold' || id === 'resprayTeal' || id === 'resprayCrimson') && activeVehicle) {
        const hex = id === 'resprayGold' ? 0xf59e0b : id === 'resprayTeal' ? 0x0d9488 : 0xdc2626;
        activeVehicle.group.traverse((obj) => {
          if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshPhysicalMaterial && obj.material.clearcoat > 0.5) {
            obj.material.color.setHex(hex);
          }
        });
        activeVehicle.health = 100;
        wantedStars = 0;
      }
      showToast('PURCHASED', `${item.label} · -₹${item.price}`, 'teal');
    };

    startMiniGameRef.current = () => {
      targetsHit = 0;
      miniGameActive = true;
      miniGameTimer = 45;
      shootingTargets.forEach((t) => {
        t.hit = false;
        t.mesh.visible = true;
      });
      fastTravelRef.current?.(RANGE_X, RANGE_Z + 2, 'Shooting Range');
      showToast('TARGET CHALLENGE', 'Equip [2] Pistol & press [J] to shoot 8 targets!', 'gold');
    };

    applyCheatRef.current = (raw: string): boolean => {
      const code = raw.trim().toUpperCase();
      if (code === 'STARMAN') {
        playerHp = 100; playerArmor = 100; turboCharge = 100;
      } else if (code === 'ARMORY') {
        activeWeapon = 'PISTOL'; ammo = 99;
        playerAvatar.gunMesh.visible = !activeVehicle && !isSwimming;
      } else if (code === 'CASHKING') {
        cash += 5000;
      } else if (code === 'CLEARHEAT') {
        wantedStars = 0; wantedTimer = 0;
      } else if (code === 'SKYJET') {
        fastTravelRef.current?.(AIRPORT_RWY_X - 9, 42, 'Airport Plane');
      } else if (code === 'CAPTAIN') {
        fastTravelRef.current?.(-24, 46, 'Harbor Ship');
      } else if (code === 'BIKEGOD') {
        fastTravelRef.current?.(-5.5, -14.5, 'Sport Motorcycle');
      } else if (code === 'NIGHTLIFE') {
        applyWeather('NIGHT');
      } else if (code === 'GOLDHOUR') {
        applyWeather('SUNSET');
      } else if (code === 'STORM') {
        applyWeather('HEAVY_RAIN');
      } else {
        return false;
      }
      sound.cheatOk();
      showToast(`CHEAT: ${code}`, 'Activated successfully!', 'gold');
      return true;
    };

    const findNearestVehicle = (): VehicleState | null => {
      let best: VehicleState | null = null;
      let bestDist = Infinity;
      for (let i = 0; i < vehicles.length; i++) {
        const v = vehicles[i];
        if (v.isAi && v.aiRole === 'police' && wantedStars === 0 && Math.hypot(v.x - playerX, v.z - playerZ) > 5) {
          continue;
        }
        const d = Math.hypot(v.x - playerX, v.z - playerZ);
        if (d < v.radius + 2.8 && d < bestDist) {
          bestDist = d;
          best = v;
        }
      }
      return best;
    };

    const findNearestNpc = (): NpcActor | null => {
      let best: NpcActor | null = null;
      let bestDist = 4.6;
      for (let i = 0; i < npcs.length; i++) {
        const n = npcs[i];
        const d = Math.hypot(n.x - playerX, n.z - playerZ);
        if (d < bestDist) {
          bestDist = d;
          best = n;
        }
      }
      return best;
    };

    enterExitActionRef.current = () => {
      if (pausedRef.current || timeUpRef.current) return;
      activeDialogue = null;
      activeDialogueNpcId = null;
      if (activeVehicle) {
        const sideX = Math.cos(activeVehicle.rotY) * 2.2;
        const sideZ = -Math.sin(activeVehicle.rotY) * 2.2;
        const [ex, ez] = resolvePosition(activeVehicle.x + sideX, activeVehicle.z + sideZ, 0.55);
        playerX = ex;
        playerZ = ez;
        playerY = activeVehicle.type === 'heli' ? activeVehicle.y : 0;
        playerVelY = 0;
        playerRotY = activeVehicle.rotY;
        activeVehicle.speed *= 0.2;
        activeVehicle.lateralVel = 0;
        activeVehicle = null;
        playerAvatar.group.visible = true;
        sound.click();
      } else {
        const near = findNearestVehicle();
        if (near) {
          activeVehicle = near;
          near.isAi = false;
          playerAvatar.group.visible = false;
          drivenSet.add(near.name);
          sound.enterVehicle();
          if (near.type === 'police') {
            raiseWanted(2);
          } else if (near.type === 'heli') {
            raiseWanted(1);
            showToast('ROTORCRAFT ACTIVE', 'Fly through the 3 golden Sky Rings!', 'teal');
          }
        }
      }
    };

    talkActionRef.current = () => {
      if (pausedRef.current || timeUpRef.current || activeVehicle) return;
      const npc = findNearestNpc();
      if (!npc) {
        activeDialogue = null;
        activeDialogueNpcId = null;
        return;
      }
      const line = npc.lines[npc.lineIdx % npc.lines.length];
      npc.lineIdx++;
      activeDialogueNpcId = npc.id;
      activeDialogue = {
        speaker: npc.name,
        role: npc.role,
        line,
        choices: npc.choices?.map((c) => ({ id: c.id, label: c.label })),
      };
      sound.reveal();
      if (npc.id === 'npc-ravi') {
        completeMission('cafe');
        if (!storyChaptersDoneSet.has('ch1-return')) {
          storyChaptersDoneSet.add('ch1-return');
          pushPhoneMessage('Selvam', 'Tea Shop', 'Check Harbor Pier west of the seawall for Meera’s torn photograph!', 'STORY');
          showToast('CHAPTER 1 COMPLETE', 'Return to Vetri Nagar · Find a cyan Evidence Clue!', 'gold');
        }
      }
      if (npc.id === 'npc-vikram') completeMission('garage');
    };

    chooseDialogueRef.current = (choiceId: string) => {
      const npc = npcs.find((n) => n.id === activeDialogueNpcId);
      const choice = npc?.choices?.find((c) => c.id === choiceId);
      if (!npc || !choice) return;
      sound.pickup();
      if (choice.action === 'turbo') {
        turboCharge = 100;
        showToast('TURBO REFILLED', '100% Nitro ready for stunt jumps!', 'teal');
      } else if (choice.action === 'repair') {
        turboCharge = 100;
        vehicles.forEach((vv) => {
          vv.health = 100;
        });
        sound.repairDone();
        showToast('VEHICLE REPAIRED', 'All chassis restored to 100% & Nitro full!', 'teal');
      } else if (choice.action === 'trustMani') {
        trustScores.mani = Math.min(100, (trustScores.mani ?? 65) + 20);
        lastStoryChoice = 'mani';
        storyChaptersDoneSet.add('ch3-mani');
        pushPhoneMessage('Mani', 'Garage', 'I’ll keep Meera’s evidence hidden inside bay 2.', 'STORY');
        showToast('CHAPTER 3 COMPLETE', 'Trusted Mani · Ending path updated in [P] Phone', 'gold');
      } else if (choice.action === 'trustDevan') {
        trustScores.devan = Math.min(100, (trustScores.devan ?? 50) + 25);
        trustScores.rudra = Math.max(0, (trustScores.rudra ?? 25) - 15);
        lastStoryChoice = 'devan';
        storyChaptersDoneSet.add('ch3-mani');
        pushPhoneMessage('Inspector Devan', 'Police', 'Received copy. Building warrant against Rudra Varma.', 'STORY');
        showToast('TRUTH ALIGNMENT UP', 'Shared evidence with Inspector Devan!', 'teal');
      } else if (choice.action === 'dealRudra') {
        trustScores.rudra = Math.min(100, (trustScores.rudra ?? 25) + 50);
        trustScores.devan = Math.max(0, (trustScores.devan ?? 50) - 25);
        lastStoryChoice = 'rudra';
        storyChaptersDoneSet.add('ch3-mani');
        pushPhoneMessage('Rudra Varma', 'Redevelopment', 'Wise choice, Arjun. Consider your record clean.', 'ALERT');
        showToast('BETRAYAL PATH LOCKED', 'Accepted Rudra Varma’s deal!', 'error');
      } else if (choice.action === 'clearHeat') {
        if (wantedStars > 0) {
          wantedStars = 0;
          wantedTimer = 0;
          policeLineLostTimer = 0;
          completeMission('escape');
          showToast('HEAT CLEARED', 'Respray complete — cops called off!', 'teal');
        } else {
          showToast('ALL CLEAR', 'No active wanted level right now.', 'teal');
        }
      }
      activeDialogue = {
        speaker: npc.name,
        role: npc.role,
        line: choice.reply,
        choices: npc.choices?.map((c) => ({ id: c.id, label: c.label })),
      };
    };

    dismissDialogRef.current = () => {
      activeDialogue = null;
      activeDialogueNpcId = null;
    };

    hornActionRef.current = () => {
      if (pausedRef.current || timeUpRef.current) return;
      sound.horn(activeVehicle ? activeVehicle.type : 'auto');
    };

    cycleCamActionRef.current = () => {
      cameraMode =
        cameraMode === 'CHASE' ? 'WIDE' : cameraMode === 'WIDE' ? 'OVERHEAD' : 'CHASE';
      camYawOffset = 0;
      sound.click();
    };

    cycleTimeActionRef.current = () => {
      const next: TimeOfDay =
        timeOfDay === 'DAY' ? 'SUNSET' : timeOfDay === 'SUNSET' ? 'NIGHT' : 'DAY';
      applyTimeOfDay(next);
      sound.click();
    };

    resetActionRef.current = (fullReset = false) => {
      activeVehicle = null;
      activeDialogue = null;
      activeDialogueNpcId = null;
      playerAvatar.group.visible = true;
      playerX = 0;
      playerY = 0;
      playerZ = 5.5;
      playerVelY = 0;
      playerRotY = Math.PI;
      camYawOffset = 0;
      wantedStars = 0;
      wantedTimer = 0;
      policeLineLostTimer = 0;
      turboCharge = 100;
      if (fullReset) {
        completedMissions.clear();
        visitedDistricts.clear();
        visitedDistricts.add('Palm Promenade');
        hadPursuit = false;
        skyRingsHit = 0;
        stuntJumps = 0;
        bestAirMeters = 0;
        distanceMeters = 0;
        topSpeedKmh = 0;
        drivenSet.clear();
        missionToast = null;
        toastTimer = 0;
        skyRings.forEach((r) => {
          r.collected = false;
          r.mesh.visible = true;
        });
        activeSabotage = null;
        sabotageBeacon.group.visible = false;
        setSabotageLabel(null);
        setSabotageTarget(null);
        customWaypointRef.current = null;
        setCustomWaypoint(null);
        applyTimeOfDay(timeOfDay);
      }
      vehicles.forEach((v) => {
        v.x = v.homeX;
        v.y = v.homeY;
        v.z = v.homeZ;
        v.rotY = v.homeRotY;
        v.speed = 0;
        v.lateralVel = 0;
        v.vertVel = 0;
        v.airTime = 0;
        v.suspY = 0;
        v.suspVel = 0;
        v.lastSpeed = 0;
        v.onStuntLaunch = false;
        if (v.id.startsWith('ai-')) v.isAi = true;
        v.group.position.set(v.x, v.y, v.z);
        v.group.rotation.set(0, v.rotY, 0);
      });
      setPaused(false);
    };

    fastTravelRef.current = (tx: number, tz: number, label: string) => {
      const [fx, fz] = resolvePosition(tx, tz, 1.0);
      if (activeVehicle) {
        activeVehicle.x = fx;
        activeVehicle.z = fz;
        activeVehicle.speed = 0;
        activeVehicle.lateralVel = 0;
        activeVehicle.group.position.set(fx, activeVehicle.y, fz);
      } else {
        playerX = fx;
        playerZ = fz;
        playerY = 0;
        playerVelY = 0;
        playerAvatar.group.position.set(fx, 0, fz);
      }
      camYawOffset = 0;
      sound.skyRing();
      showToast('FAST TRAVEL', `Arrived at ${label}`, 'teal');
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let telemetryTimer = 0;
    let elapsedTotal = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function getActiveMissionTarget(): { x: number; z: number; label: string } | null {
      if (customWaypointRef.current) return customWaypointRef.current;
      const next = MISSIONS.find((m) => !completedMissions.has(m.id));
      if (!next) return null;
      if (next.id === 'sky' && activeVehicle?.type === 'heli') {
        const ring = skyRings.find((r) => !r.collected);
        if (ring) return { x: ring.x, z: ring.z, label: 'Sky Ring' };
      }
      return next.target;
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!pausedRef.current && !timeUpRef.current) {
        elapsedTotal += dt;

        // Ambient world motion (ocean waves, double surf breakers, comms beacon, traffic signals, rain)
        beaconPivot.rotation.y += dt * 0.65;
        textures.water.offset.y += dt * 0.04;
        textures.water.offset.x += dt * 0.015;
        textures.waterBump.offset.y -= dt * 0.06;
        textures.waterBump.offset.x += dt * 0.025;
        foamStrip.position.x = -19.5 + Math.sin(elapsedTotal * 1.4) * 0.85;
        foamStrip2.position.x = -23.0 + Math.sin(elapsedTotal * 1.4 + 1.8) * 1.05;
        boat3.position.y = -0.2 + Math.sin(elapsedTotal * 1.8) * 0.08;
        for (let ci = 0; ci < clouds.length; ci++) {
          clouds[ci].position.x += dt * (0.45 + ci * 0.08);
          if (clouds[ci].position.x > 130) clouds[ci].position.x = -130;
        }

        // Comms Tower blinking red aviation beacon & Electrical Panel LED
        const blink = Math.sin(elapsedTotal * 6) > 0;
        (commsTower.beacon.material as THREE.MeshStandardMaterial).emissiveIntensity = blink ? 2.8 : 0.3;
        const elecLedMat = elecPanel.led.material as THREE.MeshStandardMaterial;
        if (activeSabotage?.id === 'power') {
          elecLedMat.color.setHex(0xff3b30);
          elecLedMat.emissive.setHex(0xd9261c);
          elecLedMat.emissiveIntensity = blink ? 3.0 : 0.3;
        } else {
          elecLedMat.color.setHex(0x4ade80);
          elecLedMat.emissive.setHex(0x22c55e);
          elecLedMat.emissiveIntensity = 1.6;
        }

        // Animate & check Evidence Clue pickups for THE LAST SIGNAL
        for (let i = 0; i < cluePickups.length; i++) {
          const cp = cluePickups[i];
          if (cp.collected) continue;
          cp.mesh.rotation.y += dt * 1.4;
          cp.mesh.children[0].position.y = 1.05 + Math.sin(elapsedTotal * 3 + i) * 0.16;
          if (Math.hypot(playerX - cp.x, playerZ - cp.z) < 3.6) {
            cp.collected = true;
            cp.mesh.visible = false;
            cluesCollectedSet.add(cp.id);
            sound.clueFound();
            pushPhoneMessage('Evidence Logged', cp.locationLabel, cp.summary, 'CLUE');
            if (!storyChaptersDoneSet.has('ch2-photo')) {
              storyChaptersDoneSet.add('ch2-photo');
              showToast('CHAPTER 2 COMPLETE', `Clue found: ${cp.title}`, 'teal');
            } else {
              showToast('EVIDENCE COLLECTED', `${cp.title} (${cluesCollectedSet.size}/${EVIDENCE_CLUES.length})`, 'teal');
            }
          }
        }

        // Intersection Traffic Signals cycle (or flash amber during Traffic Sabotage!)
        const sigCycle = Math.floor(elapsedTotal / 3.5) % 3;
        for (let i = 0; i < trafficSignals.length; i++) {
          const ts = trafficSignals[i];
          const rM = ts.red.material as THREE.MeshStandardMaterial;
          const aM = ts.amber.material as THREE.MeshStandardMaterial;
          const gM = ts.green.material as THREE.MeshStandardMaterial;
          if (activeSabotage?.id === 'traffic') {
            rM.emissiveIntensity = 0.1;
            gM.emissiveIntensity = 0.1;
            aM.emissiveIntensity = blink ? 2.8 : 0.1;
          } else {
            rM.emissiveIntensity = sigCycle === 0 ? 2.2 : 0.15;
            aM.emissiveIntensity = sigCycle === 1 ? 2.2 : 0.15;
            gM.emissiveIntensity = sigCycle === 2 ? 2.2 : 0.15;
          }
        }

        // Update Coastal Rain streaks centered around player + Heavy Rain lightning flashes
        if (isRaining) {
          rainLines.position.set(playerX, 0, playerZ);
          const posArr = rainGeo.attributes.position.array as Float32Array;
          for (let i = 0; i < RAIN_COUNT; i++) {
            posArr[i * 6 + 1] -= 32 * dt;
            posArr[i * 6 + 4] -= 32 * dt;
            if (posArr[i * 6 + 1] < 0) {
              posArr[i * 6 + 1] = 32;
              posArr[i * 6 + 4] = 30.2;
            }
          }
          rainGeo.attributes.position.needsUpdate = true;
          if (isHeavyRain) {
            nextLightningAt -= dt;
            if (nextLightningAt <= 0) {
              lightningFlash = 1.0;
              sound.thunder();
              nextLightningAt = 6 + Math.random() * 7;
            }
            if (lightningFlash > 0.01) {
              lightningFlash *= Math.exp(-9 * dt);
              hemi.intensity = 0.56 + lightningFlash * 2.2;
              renderer.toneMappingExposure = 0.95 + lightningFlash * 0.45;
            }
          }
        }

        // Combat cooldowns, bullet tracer fade & shooting range timer
        if (fireCooldown > 0) fireCooldown -= dt;
        if (muzzleTimer > 0) {
          muzzleTimer -= dt;
          if (muzzleTimer <= 0) playerAvatar.muzzleFlash.visible = false;
        }
        for (let i = 0; i < tracers.length; i++) {
          const tr = tracers[i];
          if (tr.life > 0) {
            tr.life -= dt;
            (tr.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, tr.life / 0.11);
            if (tr.life <= 0) tr.mesh.visible = false;
          }
        }
        if (miniGameActive) {
          miniGameTimer -= dt;
          if (miniGameTimer <= 0) {
            miniGameActive = false;
            showToast('TIME UP', `Hit ${targetsHit}/${shootingTargets.length} targets — try again!`, 'error');
            shootingTargets.forEach((t) => {
              t.hit = false;
              t.mesh.visible = true;
            });
            targetsHit = 0;
          }
        }

        // Distance-culled ambient crowd & roaming street dogs (stays silky fast!)
        for (let i = 0; i < crowdActors.length; i++) {
          const c = crowdActors[i];
          if (Math.hypot(c.x - playerX, c.z - playerZ) > 90) continue;
          c.z += c.dir * c.speed * (activeSabotage ? 1.7 : 1.0) * dt;
          if (c.z >= c.maxZ) c.dir = -1;
          if (c.z <= c.minZ) c.dir = 1;
          c.phase += dt * 6.8;
          c.leftLeg.rotation.x = Math.sin(c.phase) * 0.48;
          c.rightLeg.rotation.x = -Math.sin(c.phase) * 0.48;
          c.group.position.set(c.x, 0.14, c.z);
          c.group.rotation.y = c.dir > 0 ? 0 : Math.PI;
        }
        for (let i = 0; i < streetDogs.length; i++) {
          const d = streetDogs[i];
          d.z += d.dir * d.speed * dt;
          if (d.z >= d.maxZ) d.dir = -1;
          if (d.z <= d.minZ) d.dir = 1;
          d.mesh.position.set(d.x, 0, d.z);
          d.mesh.rotation.y = d.dir > 0 ? 0 : Math.PI;
        }

        // Update Sabotage Beacon pulse & auto-repair proximity!
        if (activeSabotage) {
          const sp = 1 + Math.sin(elapsedTotal * 7) * 0.22;
          sabotageBeacon.ring.scale.set(sp, sp, 1);
          if (Math.hypot(playerX - activeSabotage.x, playerZ - activeSabotage.z) < 5.5) {
            triggerSabotageRef.current?.();
          }
        }

        // Update pooled drift/boost dust puffs
        for (let i = 0; i < puffs.length; i++) {
          const pf = puffs[i];
          if (pf.life > 0) {
            pf.life -= dt;
            pf.mesh.position.y += pf.vy * dt;
            const t = Math.max(0, pf.life / pf.maxLife);
            const sc = 1 + (1 - t) * 1.4;
            pf.mesh.scale.set(sc, sc, sc);
            (pf.mesh.material as THREE.MeshBasicMaterial).opacity = t * 0.36;
            if (pf.life <= 0) pf.mesh.visible = false;
          }
        }

        // Fade pooled tire skid marks gradually
        for (let i = 0; i < skidMarks.length; i++) {
          const sk = skidMarks[i];
          if (sk.life > 0) {
            sk.life -= dt;
            (sk.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (sk.life / 8.0) * 0.42);
            if (sk.life <= 0) sk.mesh.visible = false;
          }
        }

        // Circling seagulls
        for (let i = 0; i < gulls.length; i++) {
          const gl = gulls[i];
          gl.angle += dt * (0.28 + i * 0.03);
          const gx = -20 + Math.cos(gl.angle) * gl.radius;
          const gz = -62 + Math.sin(gl.angle) * gl.radius;
          gl.group.position.set(gx, gl.alt + Math.sin(elapsedTotal * 1.8 + i) * 0.6, gz);
          gl.group.rotation.y = -gl.angle;
          const flap = Math.sin(elapsedTotal * 7 + i * 1.5) * 0.35;
          gl.wingL.rotation.z = flap;
          gl.wingR.rotation.z = -flap;
        }

        // Toast countdown
        if (toastTimer > 0) {
          toastTimer -= dt;
          if (toastTimer <= 0) missionToast = null;
        }

        // Update NPC pedestrians (walk faster if sabotage alarm active!)
        const npcMult = activeSabotage ? 1.85 : 1.0;
        for (let i = 0; i < npcs.length; i++) {
          const n = npcs[i];
          if (n.speed > 0) {
            n.z += n.dir * n.speed * npcMult * dt;
            if (n.z >= n.walkMaxZ) n.dir = -1;
            if (n.z <= n.walkMinZ) n.dir = 1;
            n.rotY = n.dir > 0 ? 0 : Math.PI;
            n.phase += dt * 6.5 * npcMult;
            n.leftLeg.rotation.x = Math.sin(n.phase) * 0.45;
            n.rightLeg.rotation.x = -Math.sin(n.phase) * 0.45;
            n.group.position.set(n.x, 0, n.z);
            n.group.rotation.y = n.rotY;
          }
        }

        // Flashing police sirens
        const flashPhase = Math.floor(elapsedTotal * 8) % 2 === 0;
        for (let i = 0; i < vehicles.length; i++) {
          const v = vehicles[i];
          if (v.sirenRed && v.sirenBlue) {
            const activeAlert = wantedStars > 0 || activeVehicle === v;
            const rm = v.sirenRed.material as THREE.MeshStandardMaterial;
            const bm = v.sirenBlue.material as THREE.MeshStandardMaterial;
            rm.emissiveIntensity = activeAlert ? (flashPhase ? 2.6 : 0.25) : 0.4;
            bm.emissiveIntensity = activeAlert ? (!flashPhase ? 2.6 : 0.25) : 0.4;
          }
        }

        // Animate Sky Rings
        for (let i = 0; i < skyRings.length; i++) {
          const r = skyRings[i];
          if (r.collected) continue;
          r.mesh.rotation.z += dt * 0.9;
          r.mesh.position.y = r.y + Math.sin(elapsedTotal * 2 + i) * 0.55;
        }

        // Merge Keyboard + Virtual PS/GTA Controls
        const vi = virtualInputRef.current;
        const stickFwd = Math.abs(vi.stickY) > 0.16 ? vi.stickY : 0;
        const stickTurn = Math.abs(vi.stickX) > 0.14 ? -vi.stickX : 0;
        const keyFwd =
          (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
          (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);
        const keyTurn =
          (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) -
          (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0);
        const pedalFwd = (vi.gas ? 1 : 0) - (vi.brake ? 1 : 0);
        const fwd = THREE.MathUtils.clamp(keyFwd + pedalFwd + stickFwd, -1, 1);
        const turn = THREE.MathUtils.clamp(keyTurn + stickTurn, -1, 1);
        const wantBoost = keys.has('ShiftLeft') || keys.has('ShiftRight') || vi.boost;
        const boost = wantBoost && (activeVehicle ? turboCharge > 2 : true);
        const space = keys.has('Space') || vi.space;
        const descend = keys.has('KeyQ') || keys.has('KeyZ') || vi.descend;

        if (activeVehicle && boost && Math.abs(fwd) > 0.1) {
          if (!wasBoosting) sound.turboBoost();
          turboCharge = Math.max(0, turboCharge - dt * 26);
          wasBoosting = true;
        } else {
          turboCharge = Math.min(100, turboCharge + dt * 11);
          wasBoosting = false;
        }

        let speedKmh = 0;

        if (activeVehicle) {
          const v = activeVehicle;

          if (v.type === 'heli') {
            headlightBeam.visible = false;
            movementState = v.y > 0.6 ? 'Flying' : 'Idle Rotor';
            const climb = (space ? 1 : 0) - (descend ? 1 : 0);
            const targetVert = climb * (boost ? 14 : 9.5);
            v.vertVel = THREE.MathUtils.damp(v.vertVel, targetVert, 5, dt);
            v.y = THREE.MathUtils.clamp(v.y + v.vertVel * dt, 0.28, 44);

            const airFactor = v.y > 0.6 ? 1 : 0;
            const maxFly = v.maxSpeed * (boost ? 1.32 : 1);
            if (fwd !== 0 && airFactor > 0) {
              v.speed += fwd * v.accel * dt;
            } else {
              v.speed = THREE.MathUtils.damp(v.speed, 0, 2.4, dt);
            }
            v.speed = THREE.MathUtils.clamp(v.speed, -maxFly * 0.5, maxFly);
            if (airFactor > 0) {
              v.rotY += turn * v.turnRate * dt;
            }
            const nx = THREE.MathUtils.clamp(v.x + Math.sin(v.rotY) * v.speed * dt, -90, 95);
            const nz = THREE.MathUtils.clamp(v.z + Math.cos(v.rotY) * v.speed * dt, -100, 100);
            distanceMeters += Math.hypot(nx - v.x, nz - v.z);
            v.x = nx;
            v.z = nz;

            v.group.rotation.order = 'YXZ';
            v.group.rotation.y = v.rotY;
            v.group.rotation.x = THREE.MathUtils.damp(v.group.rotation.x, (v.speed / maxFly) * 0.24, 5, dt);
            v.group.rotation.z = THREE.MathUtils.damp(v.group.rotation.z, -turn * airFactor * 0.26, 5, dt);
            v.group.position.set(v.x, v.y, v.z);

            if (v.mainRotor) v.mainRotor.rotation.y += dt * (v.y > 0.6 ? 26 : 14);
            if (v.tailRotor) v.tailRotor.rotation.x += dt * 32;

            // Check aerial Sky Rings!
            for (let i = 0; i < skyRings.length; i++) {
              const r = skyRings[i];
              if (r.collected) continue;
              const d = Math.hypot(v.x - r.x, v.y - r.mesh.position.y, v.z - r.z);
              if (d < 8.2) {
                r.collected = true;
                r.mesh.visible = false;
                skyRingsHit++;
                turboCharge = 100;
                sound.skyRing();
                showToast(`SKY RING ${skyRingsHit}/${skyRings.length}`, 'Nitro refilled to 100%!', 'teal');
                if (skyRingsHit >= skyRings.length) completeMission('sky');
              }
            }

            speedKmh = Math.round(Math.hypot(v.speed, v.vertVel) * 3.8);
          } else if (v.type === 'plane') {
            headlightBeam.visible = false;
            const maxAir = v.maxSpeed * (boost ? 1.28 : 1.0);
            if (fwd !== 0) v.speed += fwd * v.accel * (boost ? 1.3 : 1.0) * dt;
            else v.speed = THREE.MathUtils.damp(v.speed, 0, 0.75, dt);
            v.speed = THREE.MathUtils.clamp(v.speed, -10, maxAir);
            const airborne = v.y > 0.35;
            const canLiftoff = v.speed > 20;
            const pitchCmd = (space && canLiftoff ? 1 : 0) - (descend && airborne ? 1 : 0);
            v.vertVel = THREE.MathUtils.damp(v.vertVel, pitchCmd * 16, 3.6, dt);
            v.y = THREE.MathUtils.clamp(v.y + v.vertVel * dt, 0, 62);
            v.rotY += turn * v.turnRate * (airborne ? 1.1 : 0.7) * dt;
            v.x = THREE.MathUtils.clamp(v.x + Math.sin(v.rotY) * v.speed * dt, -140, 170);
            v.z = THREE.MathUtils.clamp(v.z + Math.cos(v.rotY) * v.speed * dt, -110, 110);
            v.group.rotation.order = 'YXZ';
            v.group.rotation.y = v.rotY;
            v.group.rotation.x = THREE.MathUtils.damp(v.group.rotation.x, -v.vertVel * 0.025, 5, dt);
            v.group.rotation.z = THREE.MathUtils.damp(v.group.rotation.z, -turn * (airborne ? 0.45 : 0.08), 5, dt);
            v.group.position.set(v.x, v.y, v.z);
            if (v.mainRotor) v.mainRotor.rotation.z += dt * (12 + Math.abs(v.speed) * 0.8);
            for (let wi = 0; wi < v.wheels.length; wi++) {
              if (v.y < 0.2) v.wheels[wi].rotation.x += v.speed * dt * 2.2;
            }
            speedKmh = Math.round(Math.abs(v.speed) * 4.4);
            movementState = v.y > 0.5 ? 'Flying Jet' : v.speed > 14 ? 'Takeoff Roll' : 'Taxiing';
          } else if (v.type === 'ship') {
            headlightBeam.visible = false;
            const maxKnots = v.maxSpeed * (boost ? 1.25 : 1.0);
            if (fwd !== 0) v.speed += fwd * v.accel * dt;
            else v.speed = THREE.MathUtils.damp(v.speed, 0, 1.15, dt);
            v.speed = THREE.MathUtils.clamp(v.speed, -maxKnots * 0.45, maxKnots);
            v.rotY += turn * v.turnRate * (Math.abs(v.speed) > 1 ? 1 : 0.35) * dt;
            const nx = THREE.MathUtils.clamp(v.x + Math.sin(v.rotY) * v.speed * dt, -145, -24);
            const nz = THREE.MathUtils.clamp(v.z + Math.cos(v.rotY) * v.speed * dt, -86, 86);
            distanceMeters += Math.hypot(nx - v.x, nz - v.z);
            v.x = nx;
            v.z = nz;
            v.group.rotation.order = 'YXZ';
            v.group.rotation.y = v.rotY;
            v.group.rotation.z = THREE.MathUtils.damp(v.group.rotation.z, Math.sin(elapsedTotal * 1.9) * 0.045 - turn * 0.08, 4, dt);
            v.group.rotation.x = Math.cos(elapsedTotal * 1.6) * 0.025;
            v.group.position.set(v.x, -0.35 + Math.sin(elapsedTotal * 2.1) * 0.14, v.z);
            if (v.mainRotor) v.mainRotor.rotation.y += dt * 3.2;
            speedKmh = Math.round(Math.abs(v.speed) * 2.5);
            movementState = speedKmh > 1 ? 'Sailing' : 'Moored';
          } else {
            // Ground Vehicle Physics + Per-Vehicle Handling Profile + Wet-Road Tire Grip + Collision Damage!
            const profile = VEHICLE_HANDLING_PROFILES[v.type];
            const wetGrip = isHeavyRain ? 0.56 : isRaining ? 0.74 : 1.0;
            const dmgScale = v.health < 35 ? 0.76 : v.health < 65 ? 0.9 : 1.0;
            const isDrifting = space && Math.abs(v.speed) > 6 && v.y <= 0.15;
            const targetMax = v.maxSpeed * dmgScale * (boost ? 1.32 : 1.0);
            if (fwd !== 0) {
              v.speed += fwd * v.accel * (isRaining ? 0.9 : 1.0) * (boost ? 1.35 : 1.0) * dt;
            } else {
              v.speed = THREE.MathUtils.damp(v.speed, 0, profile.coastDrag * wetGrip, dt);
            }
            if (space && v.y <= 0.15) {
              v.speed = THREE.MathUtils.damp(v.speed, 0, profile.brakeDecel * wetGrip, dt);
            }
            v.speed = THREE.MathUtils.clamp(v.speed, -targetMax * 0.48, targetMax);

            const speedNorm = Math.min(Math.abs(v.speed) / 14, 1);
            if (Math.abs(v.speed) > 0.35) {
              const steerDir = v.speed >= 0 ? 1 : -1;
              const driftBoost = isDrifting ? profile.driftTurnBoost : isRaining ? 1.12 : 1.0;
              v.rotY += turn * v.turnRate * driftBoost * (0.45 + 0.55 * speedNorm) * steerDir * dt;
            }

            const slipMul = isDrifting ? 0.38 : isHeavyRain ? 0.24 : isRaining ? 0.13 : 0;
            const targetLat = -turn * v.speed * slipMul;
            v.lateralVel = THREE.MathUtils.damp(
              v.lateralVel,
              targetLat,
              isDrifting ? 4.2 : 8.2 * wetGrip,
              dt
            );

            const dx = (Math.sin(v.rotY) * v.speed + Math.cos(v.rotY) * v.lateralVel) * dt;
            const dz = (Math.cos(v.rotY) * v.speed - Math.sin(v.rotY) * v.lateralVel) * dt;
            const [nx, nz] = resolvePosition(v.x + dx, v.z + dz, v.type === 'scooter' ? 0.65 : v.type === 'bus' ? 1.55 : 1.15);
            // Solid wall collision damage + suspension slam + camera shake!
            if (Math.hypot(nx - (v.x + dx), nz - (v.z + dz)) > 0.15 && Math.abs(v.speed) > 9) {
              const hitSpd = Math.abs(v.speed);
              v.health = Math.max(12, v.health - Math.round(hitSpd * profile.wallDamageScale));
              v.speed *= -0.28;
              v.suspVel -= Math.min(8.5, hitSpd * 0.28);
              camShake = Math.min(1.0, camShake + hitSpd * 0.032);
              sound.crashImpact();
            }
            distanceMeters += Math.hypot(nx - v.x, nz - v.z);
            v.x = nx;
            v.z = nz;

            // Smoke puffs if chassis damaged below 55%
            if (v.health < 55 && Math.random() < dt * 8) {
              const pf = puffs[puffIdx++ % puffs.length];
              pf.life = pf.maxLife;
              pf.mesh.visible = true;
              pf.mesh.position.set(v.x + Math.sin(v.rotY) * 1.4, 1.05, v.z + Math.cos(v.rotY) * 1.4);
              pf.mesh.scale.set(0.85, 0.85, 0.85);
            }

            // Ramp height & real Stunt Jump launch!
            const rampInfo = getRampSurface(v.x, v.z);
            if (rampInfo && v.y <= rampInfo.height + 0.35) {
              v.y = rampInfo.height;
              v.vertVel = 0;
              const movingUp = Math.cos(v.rotY) * rampInfo.ramp.launchDirZ * v.speed > 10;
              if (movingUp && rampInfo.height > 1.75 && !v.onStuntLaunch) {
                v.onStuntLaunch = true;
                v.vertVel = Math.min(13.5, Math.abs(v.speed) * 0.42);
                v.airStartX = v.x;
                v.airStartZ = v.z;
                v.airTime = 0.01;
                sound.stuntLaunch();
              }
            } else if (v.y > 0 || v.vertVel > 0) {
              v.vertVel -= 19.6 * dt;
              v.y += v.vertVel * dt;
              v.airTime += dt;
              if (v.y <= 0) {
                const impactVel = Math.abs(v.vertVel);
                v.y = 0;
                v.vertVel = 0;
                if (impactVel > 2.2) {
                  v.suspVel -= Math.min(11, impactVel * 0.72);
                  camShake = Math.min(1.0, camShake + impactVel * 0.055);
                }
                if (v.onStuntLaunch && v.airTime > 0.35) {
                  const jumpDist = Math.round(Math.hypot(v.x - v.airStartX, v.z - v.airStartZ));
                  stuntJumps++;
                  if (jumpDist > bestAirMeters) bestAirMeters = jumpDist;
                  turboCharge = 100;
                  showToast('STUNT JUMP LANDED!', `${jumpDist}m air · Nitro refilled!`, 'teal');
                  completeMission('stunt');
                }
                v.onStuntLaunch = false;
                v.airTime = 0;
              }
            }

            v.steerVisual = THREE.MathUtils.damp(v.steerVisual, turn * 0.46, 12, dt);
            if (v.frontPivots) {
              for (let fi = 0; fi < v.frontPivots.length; fi++) {
                v.frontPivots[fi].rotation.y = v.steerVisual;
              }
            }
            for (let wi = 0; wi < v.wheels.length; wi++) {
              v.wheels[wi].rotation.x += v.speed * dt * 2.55;
            }

            const braking = space || (fwd < 0 && v.speed > 1);
            if (v.brakeMeshes) {
              for (let bi = 0; bi < v.brakeMeshes.length; bi++) {
                (v.brakeMeshes[bi].material as THREE.MeshStandardMaterial).emissiveIntensity = braking
                  ? 2.8
                  : timeOfDay === 'NIGHT'
                  ? 1.15
                  : 0.65;
              }
            }

            // Spring-damper suspension using per-vehicle profile!
            const suspProfile = VEHICLE_HANDLING_PROFILES[v.type];
            const accelDelta = (v.speed - v.lastSpeed) / Math.max(dt, 0.001);
            v.lastSpeed = v.speed;
            if (v.y <= 0.1 && Math.abs(v.speed) > 4) {
              v.suspVel += Math.sin(elapsedTotal * 18 + v.x * 0.8) * Math.min(0.6, Math.abs(v.speed) * 0.02);
            }
            const suspForce = -suspProfile.suspStiffness * v.suspY - suspProfile.suspDamping * v.suspVel;
            v.suspVel += suspForce * dt;
            v.suspY = THREE.MathUtils.clamp(v.suspY + v.suspVel * dt, -0.26, 0.24);

            v.group.rotation.order = 'YXZ';
            v.group.rotation.y = v.rotY;
            const airPitch = v.y > 0.2 ? THREE.MathUtils.clamp(-v.vertVel * 0.032, -0.34, 0.28) : 0;
            const targetRoll = -turn * speedNorm * (isDrifting ? suspProfile.leanRoll * 1.4 : suspProfile.leanRoll);
            const targetPitch = v.y > 0.2 ? airPitch : THREE.MathUtils.clamp(-accelDelta * 0.0022 + (braking ? 0.048 : 0), -0.06, 0.075);
            v.group.rotation.z = THREE.MathUtils.damp(v.group.rotation.z, targetRoll, 10, dt);
            v.group.rotation.x = THREE.MathUtils.damp(v.group.rotation.x, targetPitch, 9, dt);
            v.group.position.set(v.x, v.y + v.suspY, v.z);

            speedKmh = Math.round(Math.abs(v.speed) * 3.2);
            movementState =
              v.y > 0.45 ? 'Airborne' : isDrifting ? 'Drifting' : isHeavyRain && Math.abs(turn) > 0.2 && speedKmh > 25 ? 'Wet Slip' : speedKmh > 1 ? 'Driving' : 'Parked';

            // Headlight beam cone at Sunset / Night / Rain
            const showBeams = timeOfDay !== 'DAY' || isRaining;
            headlightBeam.visible = showBeams;
            if (showBeams) {
              headlightBeam.position.set(
                v.x + Math.sin(v.rotY) * 7.2,
                0.7,
                v.z + Math.cos(v.rotY) * 7.2
              );
              headlightBeam.rotation.y = v.rotY;
            }

            // Stamp rubber skid marks on asphalt during drift, hard brake, or heavy-rain slide
            skidCooldown -= dt;
            if ((isDrifting || (braking && speedKmh > 24)) && skidCooldown <= 0 && v.y < 0.18) {
              skidCooldown = 0.035;
              const lateralOff = v.type === 'scooter' ? [0] : [-0.72, 0.72];
              for (let li = 0; li < lateralOff.length; li++) {
                const sk = skidMarks[skidIdx++ % skidMarks.length];
                sk.life = 8.0;
                sk.mesh.visible = true;
                sk.mesh.position.set(
                  v.x - Math.sin(v.rotY) * 1.1 + Math.cos(v.rotY) * lateralOff[li],
                  0.045,
                  v.z - Math.cos(v.rotY) * 1.1 - Math.sin(v.rotY) * lateralOff[li]
                );
                sk.mesh.rotation.y = v.rotY;
                (sk.mesh.material as THREE.MeshBasicMaterial).opacity = 0.42;
              }
            }

            // Spawn pooled dust/boost puffs when drifting or using nitro
            puffCooldown -= dt;
            if ((isDrifting || (boost && Math.abs(v.speed) > 8)) && puffCooldown <= 0 && v.y < 0.4) {
              puffCooldown = 0.055;
              const pf = puffs[puffIdx++ % puffs.length];
              pf.life = pf.maxLife;
              pf.mesh.visible = true;
              pf.mesh.position.set(
                v.x - Math.sin(v.rotY) * 1.65 + (Math.random() - 0.5) * 0.7,
                0.28,
                v.z - Math.cos(v.rotY) * 1.65 + (Math.random() - 0.5) * 0.7
              );
              pf.mesh.scale.set(1, 1, 1);
            }

            if (speedKmh > 68) {
              const cop = vehicles.find((cv) => cv.aiRole === 'police');
              if (cop && Math.hypot(cop.x - v.x, cop.z - v.z) < 28) {
                raiseWanted(1);
              }
            }
          }

          playerX = v.x;
          playerY = v.y;
          playerZ = v.z;
          playerRotY = v.rotY;
        } else {
          headlightBeam.visible = false;
          // Third-Person On-Foot Controller
          const moveSpeed = boost ? 11.4 : 6.4;
          if (turn !== 0) {
            playerRotY += turn * 2.75 * dt;
          }
          const forwardStep = fwd * moveSpeed * dt;
          const [nx, nz] = resolvePosition(
            playerX + Math.sin(playerRotY) * forwardStep,
            playerZ + Math.cos(playerRotY) * forwardStep,
            0.5
          );
          const moved = Math.hypot(nx - playerX, nz - playerZ);
          distanceMeters += moved;
          playerX = nx;
          playerZ = nz;

          const rampInfo = getRampSurface(playerX, playerZ);
          const onPierWalk = playerZ >= 42.4 && playerZ <= 49.6 && playerX >= -38;
          const enteredWater = playerX < -19.2 && !onPierWalk;
          if (enteredWater && !isSwimming) {
            isSwimming = true;
            sound.splash();
            showToast('SWIMMING', 'Arabian Sea · [SHIFT] Fast Swim · Head east for beach', 'teal');
          } else if (!enteredWater && isSwimming) {
            isSwimming = false;
            playerY = 0;
          }
          playerAvatar.gunMesh.visible = activeWeapon === 'PISTOL' && !isSwimming;

          if (isSwimming) {
            movementState = Math.abs(fwd) > 0 ? 'Swimming' : 'Treading Water';
            swimStamina = Math.max(20, Math.min(100, swimStamina + (boost && Math.abs(fwd) > 0 ? -10 : 12) * dt));
            const bob = Math.sin(elapsedTotal * 3.2) * 0.09;
            playerY = -0.68 + bob;
            playerVelY = 0;
            walkPhase += dt * (boost ? 8.5 : 5.5);
            playerAvatar.bodyGroup.rotation.x = THREE.MathUtils.damp(playerAvatar.bodyGroup.rotation.x, Math.abs(fwd) > 0 ? 1.15 : 0.35, 8, dt);
            playerAvatar.leftArm.rotation.x = Math.sin(walkPhase) * 1.1 - 0.5;
            playerAvatar.rightArm.rotation.x = -Math.sin(walkPhase) * 1.1 - 0.5;
            playerAvatar.leftLeg.rotation.x = Math.sin(walkPhase * 1.4) * 0.65;
            playerAvatar.rightLeg.rotation.x = -Math.sin(walkPhase * 1.4) * 0.65;
            playerAvatar.group.position.set(playerX, playerY, playerZ);
            playerAvatar.group.rotation.y = playerRotY;
            speedKmh = Math.round((moved / Math.max(dt, 0.001)) * 2.2);
          } else {
            const groundH = rampInfo ? rampInfo.height : 0;
            const wasAirborne = playerY > groundH + 0.15;
            if (space && playerY <= groundH + 0.05) {
              playerVelY = 7.8;
            }
            playerVelY -= 19.6 * dt;
            playerY = Math.max(groundH, playerY + playerVelY * dt);
            if (playerY <= groundH) {
              if (wasAirborne && Math.abs(playerVelY) > 4.2) {
                for (let k = 0; k < 2; k++) {
                  const pf = puffs[puffIdx++ % puffs.length];
                  pf.life = pf.maxLife;
                  pf.mesh.visible = true;
                  pf.mesh.position.set(playerX + (k - 0.5) * 0.5, groundH + 0.18, playerZ);
                  pf.mesh.scale.set(0.8, 0.5, 0.8);
                }
                playerAvatar.bodyGroup.scale.set(1.08, 0.88, 1.08);
              }
              playerVelY = 0;
            }
            playerAvatar.bodyGroup.scale.x = THREE.MathUtils.damp(playerAvatar.bodyGroup.scale.x, 1, 12, dt);
            playerAvatar.bodyGroup.scale.y = THREE.MathUtils.damp(playerAvatar.bodyGroup.scale.y, 1, 12, dt);
            playerAvatar.bodyGroup.scale.z = THREE.MathUtils.damp(playerAvatar.bodyGroup.scale.z, 1, 12, dt);

            if (playerY > groundH + 0.1) {
              movementState = 'Airborne';
              playerAvatar.bodyGroup.rotation.x = THREE.MathUtils.damp(playerAvatar.bodyGroup.rotation.x, 0.12, 10, dt);
            } else if (Math.abs(fwd) > 0) {
              movementState = boost ? 'Sprinting' : 'Walking';
              walkPhase += dt * (boost ? 14.5 : 9.8);
              const swing = Math.sin(walkPhase) * (boost ? 0.7 : 0.56);
              playerAvatar.leftLeg.rotation.x = swing;
              playerAvatar.rightLeg.rotation.x = -swing;
              playerAvatar.leftArm.rotation.x = -swing * 0.76;
              if (fireCooldown <= 0) playerAvatar.rightArm.rotation.x = activeWeapon === 'PISTOL' ? -1.3 : swing * 0.76;
              playerAvatar.bodyGroup.position.y = Math.abs(Math.sin(walkPhase)) * 0.06;
              playerAvatar.bodyGroup.rotation.x = THREE.MathUtils.damp(
                playerAvatar.bodyGroup.rotation.x,
                (boost ? 0.16 : 0.06) * Math.sign(fwd),
                10,
                dt
              );
            } else {
              movementState = 'Idle';
              playerAvatar.leftLeg.rotation.x = THREE.MathUtils.damp(playerAvatar.leftLeg.rotation.x, 0, 10, dt);
              playerAvatar.rightLeg.rotation.x = THREE.MathUtils.damp(playerAvatar.rightLeg.rotation.x, 0, 10, dt);
              playerAvatar.leftArm.rotation.x = THREE.MathUtils.damp(playerAvatar.leftArm.rotation.x, 0, 10, dt);
              if (fireCooldown <= 0) {
                playerAvatar.rightArm.rotation.x = THREE.MathUtils.damp(
                  playerAvatar.rightArm.rotation.x,
                  activeWeapon === 'PISTOL' ? -1.25 : 0,
                  10,
                  dt
                );
              }
              playerAvatar.bodyGroup.position.y = Math.sin(elapsedTotal * 2.4) * 0.02;
              playerAvatar.bodyGroup.rotation.x = THREE.MathUtils.damp(playerAvatar.bodyGroup.rotation.x, 0, 10, dt);
            }

            playerAvatar.group.position.set(playerX, playerY, playerZ);
            playerAvatar.group.rotation.y = playerRotY;
            speedKmh = Math.round((moved / Math.max(dt, 0.001)) * 2.2);
          }
        }

        if (speedKmh > topSpeedKmh) topSpeedKmh = speedKmh;

        // Track districts discovered & Harbor Pier drop-off mission
        const curDistrict = getDistrict(playerX, playerZ);
        if (ALL_DISTRICTS.includes(curDistrict)) {
          visitedDistricts.add(curDistrict);
        }
        if (Math.hypot(playerX - PIER_DROP_X, playerZ - PIER_DROP_Z) < 6.5) {
          completeMission('pier');
        }

        // Update Active 3D Mission Waypoint Beacon & Floating GPS Arrow
        const missionTarget = getActiveMissionTarget();
        if (missionTarget) {
          activeBeacon.group.visible = true;
          activeBeacon.group.position.set(missionTarget.x, 0, missionTarget.z);
          const pulse = 1 + Math.sin(elapsedTotal * 4) * 0.14;
          activeBeacon.ring.scale.set(pulse, pulse, 1);

          gpsArrow.visible = true;
          const arrowHeight = activeVehicle?.type === 'heli' ? playerY + 4.2 : activeVehicle ? playerY + 3.2 : playerY + 2.85;
          gpsArrow.position.set(playerX, arrowHeight + Math.sin(elapsedTotal * 3.8) * 0.18, playerZ);
          gpsArrow.rotation.y = Math.atan2(missionTarget.x - playerX, missionTarget.z - playerZ);
        } else {
          activeBeacon.group.visible = false;
          gpsArrow.visible = false;
        }

        // Update AI Traffic & Multi-Unit Police Pursuit
        let activeCops = 0;
        for (let i = 0; i < vehicles.length; i++) {
          const av = vehicles[i];
          if (!av.isAi || av === activeVehicle) continue;

          const shouldChase =
            av.aiRole === 'police' &&
            wantedStars > 0 &&
            (activeCops === 0 || wantedStars >= 3);

          if (shouldChase) {
            activeCops++;
            const dx = playerX - av.x;
            const dz = playerZ - av.z;
            const dist = Math.hypot(dx, dz);
            const desiredAngle = Math.atan2(dx, dz);
            let diff = desiredAngle - av.rotY;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            av.rotY += THREE.MathUtils.clamp(diff, -2.15 * dt, 2.15 * dt);
            const targetSpd = dist > 7 ? 18 + wantedStars * 2 : 0;
            av.speed = THREE.MathUtils.damp(av.speed, targetSpd, 2.6, dt);
            const [nx, nz] = resolvePosition(
              av.x + Math.sin(av.rotY) * av.speed * dt,
              av.z + Math.cos(av.rotY) * av.speed * dt,
              1.15
            );
            av.x = nx;
            av.z = nz;
            av.group.position.set(av.x, 0, av.z);
            av.group.rotation.y = av.rotY;
            for (let wi = 0; wi < av.wheels.length; wi++) {
              av.wheels[wi].rotation.x += av.speed * dt * 2.5;
            }
            if (dist < 48) {
              policeLineLostTimer = 0;
              sirenTick += dt;
              if (sirenTick > 1.8) {
                sirenTick = 0;
                sound.sirenBlip();
              }
            } else {
              policeLineLostTimer += dt;
            }
          } else {
            const wp = LOOP_WAYPOINTS[av.waypointIdx ?? 0];
            const dx = wp[0] - av.x;
            const dz = wp[1] - av.z;
            const dist = Math.hypot(dx, dz);
            if (dist < 5) {
              av.waypointIdx = ((av.waypointIdx ?? 0) + 1) % LOOP_WAYPOINTS.length;
            } else {
              const desiredAngle = Math.atan2(dx, dz);
              let diff = desiredAngle - av.rotY;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              av.rotY += THREE.MathUtils.clamp(diff, -2.2 * dt, 2.2 * dt);
              av.speed = THREE.MathUtils.damp(av.speed, av.maxSpeed * 0.85, 2.5, dt);
              av.x += Math.sin(av.rotY) * av.speed * dt;
              av.z += Math.cos(av.rotY) * av.speed * dt;
              av.group.position.set(av.x, 0, av.z);
              av.group.rotation.y = av.rotY;
              for (let wi = 0; wi < av.wheels.length; wi++) {
                av.wheels[wi].rotation.x += av.speed * dt * 2.4;
              }
            }
          }

          if (activeVehicle && activeVehicle.type !== 'heli' && activeVehicle.y < 1.2) {
            const d = Math.hypot(activeVehicle.x - av.x, activeVehicle.z - av.z);
            if (d < 3.4) {
              const pushAngle = Math.atan2(activeVehicle.x - av.x, activeVehicle.z - av.z);
              activeVehicle.x += Math.sin(pushAngle) * 0.55;
              activeVehicle.z += Math.cos(pushAngle) * 0.55;
              activeVehicle.speed *= -0.35;
              activeVehicle.suspVel -= 6.5;
              camShake = Math.min(1.0, camShake + 0.55);
              sound.crashImpact();
              raiseWanted(av.aiRole === 'police' ? 3 : 1);
            }
          }
        }

        if (wantedStars > 0) {
          if (policeLineLostTimer > 2 || (activeVehicle?.type === 'heli' && activeVehicle.y > 14)) {
            wantedTimer -= dt;
            if (wantedTimer <= 0) {
              wantedStars = 0;
              policeLineLostTimer = 0;
              if (hadPursuit) completeMission('escape');
            }
          }
        }

        sun.target.position.set(playerX, 0, playerZ);
        sun.position.set(playerX - 44, timeOfDay === 'SUNSET' ? 32 : 62, playerZ + 38);

        // Smooth GTA-style auto-recentering chase camera when mouse isn't dragged
        if (!draggingCam && (activeVehicle || Math.abs(fwd) > 0.1)) {
          camIdleTime += dt;
          if (camIdleTime > 1.35) {
            camYawOffset = THREE.MathUtils.damp(camYawOffset, 0, 2.5, dt);
          }
        }
        camShake *= Math.exp(-8.5 * dt);
        const shakeX = camShake > 0.01 ? (Math.random() - 0.5) * camShake * 0.9 : 0;
        const shakeY = camShake > 0.01 ? (Math.random() - 0.5) * camShake * 0.75 : 0;

        const camYaw = playerRotY + camYawOffset;
        const sinY = Math.sin(camYaw);
        const cosY = Math.cos(camYaw);
        if (introActiveRef.current) {
          introTimer += dt;
          const t = Math.min(1, introTimer / 4.8);
          const ease = 1 - Math.pow(1 - t, 3);
          _camDesiredPos.set(
            THREE.MathUtils.lerp(-18, playerX, ease),
            THREE.MathUtils.lerp(24, playerY + 3.2, ease),
            THREE.MathUtils.lerp(-68, playerZ + 6.8, ease)
          );
          _camDesiredLook.set(
            THREE.MathUtils.lerp(4, playerX, ease),
            THREE.MathUtils.lerp(5.5, playerY + 1.5, ease),
            THREE.MathUtils.lerp(-32, playerZ - 6, ease)
          );
          camera.position.copy(_camDesiredPos);
          camera.lookAt(_camDesiredLook);
          if (t >= 1) {
            introActiveRef.current = false;
            setIntroActive(false);
          }
        } else {
          if (cameraMode === 'CHASE') {
            const isHeli = activeVehicle?.type === 'heli';
            const dist = isHeli ? 14 : activeVehicle ? 9.6 : 6.8;
            const height = isHeli ? 6.2 : activeVehicle ? 4.4 : 3.2;
            _camDesiredPos.set(playerX - sinY * dist, playerY + height, playerZ - cosY * dist);
            _camDesiredLook.set(playerX + sinY * 6, playerY + 1.5, playerZ + cosY * 6);
          } else if (cameraMode === 'WIDE') {
            const dist = activeVehicle ? 18 : 13;
            const height = activeVehicle ? 10 : 7;
            _camDesiredPos.set(playerX - sinY * dist, playerY + height, playerZ - cosY * dist);
            _camDesiredLook.set(playerX + sinY * 8, playerY + 1.0, playerZ + cosY * 8);
          } else {
            _camDesiredPos.set(playerX - sinY * 4, Math.max(32, playerY + 28), playerZ - cosY * 4);
            _camDesiredLook.set(playerX, playerY, playerZ);
          }

          camera.position.x = THREE.MathUtils.damp(camera.position.x, _camDesiredPos.x, 7.5, dt) + shakeX;
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _camDesiredPos.y, 7.5, dt) + shakeY;
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _camDesiredPos.z, 7.5, dt);
          _camCurrentLook.x = THREE.MathUtils.damp(_camCurrentLook.x, _camDesiredLook.x, 10, dt);
          _camCurrentLook.y = THREE.MathUtils.damp(_camCurrentLook.y, _camDesiredLook.y, 10, dt);
          _camCurrentLook.z = THREE.MathUtils.damp(_camCurrentLook.z, _camDesiredLook.z, 10, dt);
          camera.lookAt(_camCurrentLook);
        }

        const targetFov = introActiveRef.current
          ? 56
          : activeVehicle
          ? 60 + Math.min(speedKmh * 0.16, 14) + (wasBoosting ? 5 : 0)
          : 60;
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 5, dt);
        camera.updateProjectionMatrix();

        telemetryTimer += dt;
        if (telemetryTimer >= 0.1) {
          telemetryTimer = 0;
          const nearV = activeVehicle ? null : findNearestVehicle();
          const nearN = activeVehicle ? null : findNearestNpc();
          if (!nearN && activeDialogue) {
            activeDialogue = null;
            activeDialogueNpcId = null;
          }
          const nextDef = MISSIONS.find((m) => !completedMissions.has(m.id));
          const activeTarget = getActiveMissionTarget();
          const missionList: MissionItem[] = MISSIONS.map((m, idx) => ({
            id: m.id,
            step: idx + 1,
            title: m.title,
            shortTitle: m.shortTitle,
            hint: m.hint,
            completed: completedMissions.has(m.id),
            active: nextDef?.id === m.id,
          }));

          setTelemetry({
            district: curDistrict,
            latitudeLabel: `N ${(11.25 - playerZ * 0.0005).toFixed(2)}°`,
            mode: activeVehicle ? activeVehicle.name : 'On Foot',
            movementState,
            speedKmh,
            altitudeM: activeVehicle?.type === 'heli' ? Math.max(0, Math.round(activeVehicle.y - 0.28)) : 0,
            playerX,
            playerZ,
            playerRotY,
            timeOfDay,
            weatherMode,
            graphicsQuality,
            wantedStars,
            wantedCooling: wantedStars > 0 && (policeLineLostTimer > 2 || (activeVehicle?.type === 'heli' && activeVehicle.y > 14)),
            turboCharge: Math.round(turboCharge),
            vehicleHealth: activeVehicle ? Math.round(activeVehicle.health) : 100,
            wetRoadSlip: isRaining,
            playerHp: Math.round(playerHp),
            playerArmor: Math.round(playerArmor),
            cash,
            isSwimming,
            swimStamina: Math.round(swimStamina),
            weapon: activeWeapon,
            ammo,
            maxAmmo,
            targetsHit,
            targetsTotal: shootingTargets.length,
            miniGameActive,
            miniGameTimer: Math.max(0, Math.ceil(miniGameTimer)),
            nearbyShop: Math.hypot(playerX - SHOP_X, playerZ - SHOP_Z) < 11,
            nearbyVehicle: nearV ? { id: nearV.id, name: nearV.name, subtitle: nearV.subtitle } : null,
            nearbyNpc: nearN
              ? {
                  id: nearN.id,
                  name: nearN.name,
                  role: nearN.role,
                  aiState: activeSabotage ? 'Fleeing' : nearN.aiState,
                }
              : null,
            activeDialogue,
            inVehicleId: activeVehicle ? activeVehicle.id : null,
            inVehicleType: activeVehicle ? activeVehicle.type : null,
            inVehicleName: activeVehicle ? activeVehicle.name : null,
            nearbyVehicleCount: vehicles.filter((v) => Math.hypot(v.x - playerX, v.z - playerZ) < 42).length,
            vehicles: vehicles.map((v) => ({ id: v.id, type: v.type, x: v.x, z: v.z, isAi: v.isAi })),
            missionTitle: nextDef ? nextDef.title : 'All 6 Heist Missions Complete!',
            missionHint: nextDef ? nextDef.hint : 'Free roam Vetri Nagar & explore The Last Signal!',
            missionProgress: `${completedMissions.size} / ${MISSIONS.length}`,
            missionsCompleted: completedMissions.size,
            totalMissions: MISSIONS.length,
            missionTarget: activeTarget,
            missionDistanceM: activeTarget
              ? Math.round(Math.hypot(activeTarget.x - playerX, activeTarget.z - playerZ))
              : 0,
            missions: missionList,
            skyRingsHit,
            skyRingsTotal: skyRings.length,
            stuntJumps,
            bestAirMeters,
            districtsVisited: visitedDistricts.size,
            totalDistricts: ALL_DISTRICTS.length,
            cluesCollected: Array.from(cluesCollectedSet),
            totalClues: EVIDENCE_CLUES.length,
            storyChaptersDone: Array.from(storyChaptersDoneSet),
            activeChapterNum: getActiveChapterNum(),
            trustScores: { ...trustScores },
            endingPath: computeEndingPath(trustScores, cluesCollectedSet.size, lastStoryChoice),
            repairedCount,
            phoneMessages: [...phoneMessages],
            missionToast,
            rank: computeRank(completedMissions.size, stuntJumps, skyRingsHit),
            distanceMeters: Math.round(distanceMeters),
            topSpeedKmh,
            vehiclesDriven: Array.from(drivenSet),
            cameraMode,
          });
        }
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      textures.dispose();
      envTex.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const playerRadar = worldToRadar(telemetry.playerX, telemetry.playerZ);
  const missionRadar = telemetry.missionTarget
    ? worldToRadar(telemetry.missionTarget.x, telemetry.missionTarget.z)
    : null;

  return (
    <div className="relative h-screen w-full overflow-hidden flex flex-col justify-between p-page-margin bg-surface-dim select-none">
      {/* Live 3D WebGL Viewport */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />

      {webglFailed && (
        <img
          src={FALLBACK_CITY_IMG}
          alt="Malabar Cove 3D coastal city open-world reward"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-surface-dim/35 via-transparent to-surface-dim/45" />

      {/* Cinematic Opening Flyover Letterbox Overlay */}
      {introActive && !paused && (
        <div
          className="fixed inset-0 z-40 flex flex-col justify-between pointer-events-auto cursor-pointer"
          onClick={skipIntro}
          role="button"
          tabIndex={0}
          aria-label="Skip opening cinematic"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') skipIntro();
          }}
        >
          <div className="h-[11vh] min-h-14 w-full bg-black border-b border-primary/40 flex items-center justify-between px-6">
            <span className="font-label text-[11px] uppercase tracking-[0.26em] text-primary/90">
              Vetri Nagar · Coastal Chapter
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                skipIntro();
              }}
              className="px-3.5 py-1 rounded border border-primary/70 bg-surface-dim text-primary font-label text-label-sm uppercase tracking-wider hover:bg-primary hover:text-on-primary-container transition-colors cursor-pointer"
            >
              Skip [Space]
            </button>
          </div>

          <div className="h-[15vh] min-h-20 w-full bg-black border-t border-primary/40 flex flex-col items-center justify-center px-6 text-center">
            <h1 className="font-display text-headline-lg md:text-display-lg-mobile uppercase tracking-[0.14em] text-primary leading-none">
              The Veiled Sky
            </h1>
            <p className="font-label text-label-sm md:text-label-md uppercase tracking-[0.3em] text-on-surface/90 mt-1.5">
              Rise of the Star King
            </p>
          </div>
        </div>
      )}

      {/* GTA Mission Passed / Alert Toast Banner */}
      {telemetry.missionToast && !paused && !timeUp && (
        <div
          className={`fixed top-28 left-1/2 -translate-x-1/2 z-30 pointer-events-none rounded-md border px-6 py-2.5 text-center animate-surface-enter ${
            telemetry.missionToast.tone === 'error'
              ? 'bg-error-container/95 border-error text-on-error-container'
              : telemetry.missionToast.tone === 'teal'
              ? 'bg-secondary-container/95 border-secondary text-on-secondary-container'
              : 'bg-surface-dim/95 border-primary text-primary'
          }`}
        >
          <div className="font-display text-headline-md tracking-wider uppercase leading-none">
            {telemetry.missionToast.title}
          </div>
          <div className="font-body text-label-sm opacity-90 mt-1">
            {telemetry.missionToast.subtitle}
          </div>
        </div>
      )}

      {/* Top HUD Bar (Clean V4 layout + HP/Armor/Cash/Weapon/Shop/Cheats!) */}
      {!hudHidden && (
      <header className="relative z-10 flex flex-wrap items-start justify-between gap-gutter-sm pointer-events-none">
        <div className="pointer-events-auto bg-surface-dim/90 border border-outline-variant rounded-md px-3.5 py-2.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-primary-container text-on-primary-container border border-primary flex items-center justify-center shrink-0">
            <span className="font-display text-headline-md font-extrabold" aria-hidden="true">
              {telemetry.rank}
            </span>
          </div>
          <div className="flex flex-col min-w-0 gap-0.5">
            <div className="flex items-center gap-2">
              <span className="font-headline text-label-lg text-on-surface truncate">
                {winnerName}
              </span>
              <span className="font-mono text-label-sm font-bold text-primary">
                ₹{telemetry.cash.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-mono">
              <span className="text-error">HP {telemetry.playerHp}%</span>
              <span className="text-secondary">ARM {telemetry.playerArmor}%</span>
              <span className="text-on-surface-variant truncate">{telemetry.district}</span>
            </div>
          </div>
        </div>

        {/* Center: Story + Active Weapon/Swim/Mini-Game readout */}
        <div className="pointer-events-auto bg-surface-dim/92 border border-primary/70 rounded-md px-5 py-2 flex flex-col items-center gap-0.5">
          <span className="font-label text-[10px] text-primary uppercase tracking-[0.18em]">
            THE VEILED SKY · {telemetry.isSwimming ? 'SWIMMING' : telemetry.miniGameActive ? `RANGE ${telemetry.miniGameTimer}s` : launchMode === 'FREEROAM' ? 'FREE ROAM' : `CH ${telemetry.activeChapterNum}`}
          </span>
          <span className="font-mono text-label-lg text-on-surface tabular-nums leading-tight">
            {telemetry.miniGameActive
              ? `${telemetry.targetsHit}/${telemetry.targetsTotal} TARGETS`
              : `${telemetry.weapon} ${telemetry.weapon === 'PISTOL' ? `· ${telemetry.ammo}` : ''} · ${formatTime(timeLeft)}`}
          </span>
        </div>

        {/* Right: Clean Compact Controls */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => fireActionRef.current?.()}
              title="Punch or Shoot (J)"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border bg-error-container text-on-error-container border-error hover:bg-error hover:text-white font-label text-label-sm cursor-pointer"
            >
              <span className="font-mono text-[10px]">[J]</span>
              <span>{telemetry.weapon === 'PISTOL' ? 'Fire' : 'Punch'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShopOpen((o) => !o);
                setCheatOpen(false);
                setMapOpen(false);
                setPhoneOpen(false);
              }}
              title="Open Star Armory Shop (B)"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border bg-primary-container text-on-primary-container border-primary font-label text-label-sm cursor-pointer"
            >
              <span className="font-mono text-[10px]">[B]</span>
              <span>Shop</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCheatOpen((o) => !o);
                setShopOpen(false);
                setMapOpen(false);
                setPhoneOpen(false);
              }}
              title="Cheat Code Console (K)"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border bg-surface-container-high text-on-surface border-outline-variant hover:border-secondary font-label text-label-sm cursor-pointer"
            >
              <span className="font-mono text-[10px]">[K]</span>
              <span className="hidden sm:inline">Cheats</span>
            </button>

            <button
              type="button"
              onClick={() => startMiniGameRef.current?.()}
              title="Start Shooting Range Challenge"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border bg-surface-container-high text-secondary border-secondary/60 hover:bg-secondary-container font-label text-label-sm cursor-pointer"
            >
              <span>Range</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMapOpen((o) => !o);
                setPhoneOpen(false);
                setMissionLogOpen(false);
                setShopOpen(false);
                setCheatOpen(false);
              }}
              title="Open Interactive Vetri Nagar City Map (TAB)"
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded border cursor-pointer ${
                mapOpen
                  ? 'bg-primary-container text-on-primary-container border-primary'
                  : 'bg-secondary-container text-on-secondary-container border-secondary'
              }`}
            >
              <span className="font-mono text-[10px]">[TAB]</span>
              <span className="font-label text-label-sm">Map</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPhoneOpen((o) => !o);
                setMissionLogOpen(false);
                setMapOpen(false);
                setShopOpen(false);
                setCheatOpen(false);
                sound.phonePing();
              }}
              title="Open VetriLink Phone (P)"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border bg-surface-container-high text-on-surface border-outline-variant font-label text-label-sm cursor-pointer"
            >
              <span className="font-mono text-[10px]">[P]</span>
              <span className="hidden sm:inline">Phone</span>
            </button>

            <button
              type="button"
              onClick={() => setHudHidden((h) => !h)}
              title="Toggle minimal HUD"
              className="px-2 py-1.5 rounded border bg-surface-container-high text-on-surface-variant border-outline-variant hover:text-on-surface font-mono text-[10px] cursor-pointer"
            >
              Zen
            </button>

            <button
              type="button"
              onClick={() => onChangeControlMode(controlMode === 'NORMAL' ? 'JOYSTICK' : 'NORMAL')}
              title="Toggle Normal keyboard vs PS/GTA Joystick controls"
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border transition-colors duration-state-change cursor-pointer ${
                controlMode === 'JOYSTICK'
                  ? 'bg-secondary-container text-on-secondary-container border-secondary'
                  : 'bg-surface-container-high text-on-surface border-outline-variant hover:border-outline hover:bg-surface-bright'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {controlMode === 'JOYSTICK' ? 'sports_esports' : 'keyboard'}
              </span>
              <span className="font-label text-label-sm hidden sm:inline">
                {controlMode === 'JOYSTICK' ? 'Joystick' : 'Normal'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => triggerSabotageRef.current?.()}
              title="Trigger or repair live Sabotage event (G)"
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border transition-colors duration-state-change cursor-pointer ${
                sabotageLabel
                  ? 'bg-error-container text-on-error-container border-error'
                  : 'bg-surface-container-high text-on-surface border-outline-variant hover:border-outline hover:bg-surface-bright'
              }`}
            >
              <span className="font-mono text-mono-sm">[G]</span>
              <span className="font-label text-label-sm hidden md:inline">
                {sabotageLabel ? 'Repair' : 'Sabotage'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleRainActionRef.current?.()}
              title="Toggle coastal rain weather (R)"
              className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border transition-colors duration-state-change cursor-pointer ${
                rainOn
                  ? 'bg-tertiary-container text-on-tertiary-container border-tertiary'
                  : 'bg-surface-container-high text-on-surface border-outline-variant hover:border-outline hover:bg-surface-bright'
              }`}
            >
              <span className="font-mono text-mono-sm">[R]</span>
              <span className="font-label text-label-sm hidden md:inline">
                {rainOn ? 'Rain' : 'Clear'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => cycleTimeActionRef.current?.()}
              title="Cycle time of day (T)"
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-outline hover:bg-surface-bright transition-colors duration-state-change cursor-pointer"
            >
              <span className="font-mono text-mono-sm text-primary">[T]</span>
              <span className="font-label text-label-sm hidden sm:inline">
                {telemetry.timeOfDay === 'DAY' ? 'Day' : telemetry.timeOfDay === 'SUNSET' ? 'Sunset' : 'Night'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => cycleCamActionRef.current?.()}
              title="Switch camera angle (C)"
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-outline hover:bg-surface-bright transition-colors duration-state-change cursor-pointer"
            >
              <span className="font-mono text-mono-sm text-secondary">[C]</span>
            </button>

            <button
              type="button"
              onClick={onToggleAudio}
              aria-label={audioEnabled ? 'Mute audio' : 'Unmute audio'}
              className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-outline hover:bg-surface-bright transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                {audioEnabled ? 'volume_up' : 'volume_off'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface border border-outline hover:bg-surface-bright transition-colors duration-state-change cursor-pointer"
            >
              <span className="font-mono text-mono-sm text-primary">[ESC]</span>
            </button>
          </div>

          <div
            className={`bg-surface-dim/90 border rounded-md px-gutter-md py-1.5 flex items-center gap-gutter-sm ${
              telemetry.wantedStars > 0 ? 'border-error' : 'border-outline-variant'
            }`}
          >
            <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
              {telemetry.wantedCooling ? 'Evading' : 'Wanted'}
            </span>
            <div className="flex items-center gap-0.5 font-mono text-title-lg leading-none">
              {[1, 2, 3, 4, 5].map((star) => (
                <span
                  key={star}
                  className={
                    star <= telemetry.wantedStars
                      ? telemetry.wantedCooling
                        ? 'text-primary'
                        : 'text-error'
                      : 'text-outline-variant'
                  }
                >
                  ★
                </span>
              ))}
            </div>
          </div>
        </div>
      </header>
      )}
      {hudHidden && (
        <button
          type="button"
          onClick={() => setHudHidden(false)}
          className="fixed top-4 right-4 z-30 px-3 py-1.5 rounded bg-surface-dim/85 border border-primary text-primary font-label text-label-sm cursor-pointer"
        >
          Show HUD
        </button>
      )}

      {/* Center Interactive Prompts & Branching NPC Dialogue */}
      <div className="relative z-10 flex flex-col items-center gap-gutter-sm my-auto pt-section pointer-events-none">
        {telemetry.activeDialogue && !paused && !timeUp && (
          <div className="pointer-events-auto max-w-md w-full bg-surface-dim/95 border border-primary rounded-md p-gutter-md flex flex-col gap-2.5 animate-surface-enter">
            <div className="flex items-center justify-between gap-4">
              <span className="font-title text-title-lg text-primary">
                {telemetry.activeDialogue.speaker}{' '}
                <span className="font-body text-label-sm text-on-surface-variant">
                  · {telemetry.activeDialogue.role}
                </span>
              </span>
              <button
                type="button"
                onClick={() => dismissDialogRef.current?.()}
                className="text-outline hover:text-on-surface cursor-pointer text-label-sm"
              >
                [ESC]
              </button>
            </div>
            <p className="font-body text-body-md text-on-surface">
              &ldquo;{telemetry.activeDialogue.line}&rdquo;
            </p>
            {telemetry.activeDialogue.choices && (
              <div className="flex flex-wrap gap-2 pt-1">
                {telemetry.activeDialogue.choices.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => chooseDialogueRef.current?.(c.id)}
                    className="px-3 py-1.5 rounded bg-secondary-container text-on-secondary-container border border-secondary hover:bg-secondary font-label text-label-sm cursor-pointer transition-colors"
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {!telemetry.activeDialogue && telemetry.nearbyNpc && !telemetry.inVehicleId && !paused && !timeUp && (
          <button
            type="button"
            onClick={() => talkActionRef.current?.()}
            className="pointer-events-auto bg-surface-dim/95 border border-primary rounded-md px-gutter-lg py-gutter-md flex items-center gap-gutter-md hover:bg-surface-container-high transition-colors duration-state-change cursor-pointer animate-surface-enter"
          >
            <span className="px-gutter-md py-gutter-xs rounded-full bg-primary-container text-on-primary-container font-mono text-mono-md font-bold">
              F
            </span>
            <div className="flex flex-col text-left">
              <span className="font-title text-title-lg text-on-surface">
                Talk to {telemetry.nearbyNpc.name}
              </span>
              <span className="font-body text-body-md text-primary">{telemetry.nearbyNpc.role}</span>
            </div>
          </button>
        )}

        {!telemetry.activeDialogue && !telemetry.nearbyNpc && telemetry.nearbyVehicle && !telemetry.inVehicleId && !paused && !timeUp && (
          <button
            type="button"
            onClick={() => enterExitActionRef.current?.()}
            className="pointer-events-auto bg-surface-dim/95 border border-secondary rounded-md px-gutter-lg py-gutter-md flex items-center gap-gutter-md hover:bg-surface-container-high transition-colors duration-state-change cursor-pointer animate-surface-enter"
          >
            <span className="px-gutter-md py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container font-mono text-mono-md font-bold">
              E
            </span>
            <div className="flex flex-col text-left">
              <span className="font-title text-title-lg text-on-surface">
                {telemetry.nearbyVehicle.id === 'heli-1' ? 'Fly' : 'Enter'} {telemetry.nearbyVehicle.name}
              </span>
              <span className="font-body text-body-md text-secondary">
                {telemetry.nearbyVehicle.subtitle}
              </span>
            </div>
          </button>
        )}
      </div>

      {/* Bottom HUD Row */}
      <footer
        className={`relative z-10 flex flex-wrap items-end gap-gutter-md pointer-events-none ${
          controlMode === 'JOYSTICK' ? 'justify-center pb-1' : 'justify-between'
        }`}
      >
        {controlMode === 'NORMAL' && (
          <div className="pointer-events-auto flex flex-col gap-gutter-sm">
            <button
              type="button"
              onClick={() => setMissionLogOpen((o) => !o)}
              className="text-left bg-surface-dim/90 border border-outline-variant hover:border-primary rounded-md px-gutter-md py-gutter-sm w-68 cursor-pointer transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-primary uppercase tracking-wider">
                  GPS · {telemetry.missionTarget ? `${telemetry.missionDistanceM}m` : 'DONE'}
                </span>
                <span className="font-mono text-mono-sm text-secondary tabular-nums">
                  {telemetry.missionProgress}
                </span>
              </div>
              <div className="font-body text-body-md text-on-surface mt-0.5 leading-snug">
                {telemetry.missionTitle}
              </div>
              <div className="font-body text-[11px] text-on-surface-variant mt-0.5 truncate">
                {telemetry.missionHint}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMapOpen(true)}
              title="Click to expand full Vetri Nagar City Map (TAB)"
              className="text-left bg-surface-dim/90 border border-outline-variant hover:border-secondary rounded-md p-gutter-md flex flex-col gap-gutter-sm w-68 cursor-pointer transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-secondary uppercase tracking-wider">
                  VETRI MAP [TAB]
                </span>
                <span className="font-mono text-mono-sm text-primary tabular-nums">
                  {telemetry.cluesCollected.length}/{telemetry.totalClues} Clues
                </span>
              </div>
              <div className="relative h-36 rounded bg-[#0f1d24] border border-outline-variant overflow-hidden">
                {/* Ocean & District tints */}
                <div className="absolute inset-y-0 left-0 w-7 bg-[#0b4b5c]" />
                <div className="absolute left-[70%] right-0 top-[40%] bottom-[28%] bg-tertiary-container/25" />
                <div className="absolute left-[70%] right-0 top-0 bottom-[60%] bg-error-container/20" />
                <div className="absolute left-[32%] right-0 bottom-0 h-[28%] bg-surface-container-highest/30" />

                {/* Roads */}
                <div className="absolute inset-y-0 left-[32%] w-1.5 -translate-x-1/2 bg-surface-bright" />
                <div className="absolute inset-y-0 left-[70%] w-1.5 -translate-x-1/2 bg-surface-bright" />
                <div className="absolute left-[32%] right-[30%] top-[10%] h-1 bg-surface-bright" />
                <div className="absolute left-[32%] right-[30%] top-[50%] h-1 bg-surface-bright" />
                <div className="absolute left-[32%] right-[30%] top-[90%] h-1 bg-surface-bright" />

                {/* Landmarks */}
                <div className="absolute h-1.5 w-6 bg-warning/80 -translate-y-1/2" style={{ left: '8%', top: '77%' }} title="Harbor Pier" />
                <div className="absolute w-2.5 h-2.5 rounded-sm bg-primary/90 -translate-x-1/2 -translate-y-1/2" style={{ left: '42%', top: '56%' }} title="Tea Shop" />
                <div className="absolute w-2.5 h-2.5 rounded-sm bg-secondary/90 -translate-x-1/2 -translate-y-1/2" style={{ left: '42%', top: '67%' }} title="Mani Garage" />
                <div className="absolute w-2.5 h-2.5 rounded-sm bg-tertiary -translate-x-1/2 -translate-y-1/2" style={{ left: '78%', top: '19%' }} title="Police Station" />
                <div className="absolute w-2.5 h-2.5 rounded-sm bg-error/85 -translate-x-1/2 -translate-y-1/2" style={{ left: '82%', top: '8%' }} title="Power Substation" />
                <div className="absolute w-2.5 h-2.5 rounded-full bg-warning -translate-x-1/2 -translate-y-1/2" style={{ left: '51%', top: '18%' }} title="Helipad" />
                <div className="absolute w-2 h-2 rounded-full bg-error -translate-x-1/2 -translate-y-1/2" style={{ left: '11%', top: '7%' }} title="Lighthouse" />

                {/* Cyan Evidence Clues */}
                {EVIDENCE_CLUES.map((clue) => {
                  if (telemetry.cluesCollected.includes(clue.id)) return null;
                  const cpos = worldToRadar(clue.x, clue.z);
                  return (
                    <div
                      key={clue.id}
                      className="absolute z-10 w-2.5 h-2.5 rounded-full bg-secondary border border-white -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${cpos.left}%`, top: `${cpos.top}%` }}
                    />
                  );
                })}

                {/* Active Sabotage Beacon */}
                {sabotageTarget && (
                  <div
                    className="absolute z-10 w-3.5 h-3.5 rounded-full border-2 border-error bg-error/35 -translate-x-1/2 -translate-y-1/2"
                    style={{
                      left: `${worldToRadar(sabotageTarget.x, sabotageTarget.z).left}%`,
                      top: `${worldToRadar(sabotageTarget.x, sabotageTarget.z).top}%`,
                    }}
                  />
                )}

                {/* Active GPS Mission Target Blip */}
                {missionRadar && (
                  <div
                    className="absolute z-10 w-3.5 h-3.5 rounded-full border-2 border-primary bg-primary/35 -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${missionRadar.left}%`, top: `${missionRadar.top}%` }}
                  />
                )}

                {telemetry.vehicles.map((v) => {
                  if (v.id === telemetry.inVehicleId) return null;
                  const pos = worldToRadar(v.x, v.z);
                  return (
                    <div
                      key={v.id}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                        v.type === 'police'
                          ? 'w-2.5 h-2.5 rounded-full bg-error border border-white'
                          : v.type === 'bus'
                          ? 'w-3 h-2 rounded-sm bg-warning border border-surface-dim'
                          : v.type === 'heli'
                          ? 'w-2.5 h-2.5 rounded-sm bg-primary border border-on-primary'
                          : 'w-2 h-2 rounded-sm bg-secondary border border-on-secondary'
                      }`}
                      style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
                    />
                  );
                })}

                <div
                  className="absolute z-20 w-3.5 h-3.5 rounded-full bg-white border-2 border-primary -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${playerRadar.left}%`, top: `${playerRadar.top}%` }}
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-body-md text-on-surface-variant">
                <span className="truncate">{telemetry.movementState}</span>
                <span className="font-mono text-mono-sm text-primary whitespace-nowrap tabular-nums">
                  {telemetry.districtsVisited}/{telemetry.totalDistricts} Zones · Expand
                </span>
              </div>
            </button>
          </div>
        )}

        {/* Speedometer, Nitro Turbo Gauge, Altitude & Keybinds */}
        <div
          className={`pointer-events-auto flex flex-col gap-gutter-sm ${
            controlMode === 'JOYSTICK' ? 'items-center' : 'items-end'
          }`}
        >
          <div className="bg-surface-dim/85 border border-outline-variant rounded-md px-gutter-lg py-gutter-sm flex flex-col gap-1.5">
            <div className="flex items-center gap-gutter-lg">
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-on-surface-variant">MODE</span>
                <span className="font-title text-title-lg text-secondary whitespace-nowrap">
                  {telemetry.mode}
                </span>
              </div>
              {telemetry.inVehicleType === 'heli' && (
                <>
                  <div className="h-9 w-px bg-outline-variant" />
                  <div className="flex items-baseline gap-gutter-xs">
                    <span className="font-mono text-mono-lg text-primary tabular-nums w-12 text-right">
                      {String(telemetry.altitudeM).padStart(2, '0')}
                    </span>
                    <span className="font-label text-label-sm text-on-surface-variant">ALT m</span>
                  </div>
                </>
              )}
              <div className="h-9 w-px bg-outline-variant" />
              <div className="flex items-baseline gap-gutter-xs">
                <span className="font-mono text-mono-lg text-on-surface tabular-nums w-12 text-right">
                  {String(telemetry.speedKmh).padStart(2, '0')}
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">KM/H</span>
              </div>
            </div>
            {telemetry.inVehicleId && (
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-secondary uppercase">Nitro</span>
                  <div className="flex-1 h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                    <div
                      className="h-full bg-secondary origin-left transition-transform duration-150"
                      style={{ transform: `scaleX(${telemetry.turboCharge / 100})` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-on-surface-variant tabular-nums w-8 text-right">
                    {telemetry.turboCharge}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] text-primary uppercase">Hull</span>
                  <div className="flex-1 h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                    <div
                      className={`h-full origin-left transition-transform duration-150 ${
                        telemetry.vehicleHealth < 45 ? 'bg-error' : 'bg-primary'
                      }`}
                      style={{ transform: `scaleX(${telemetry.vehicleHealth / 100})` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-on-surface-variant tabular-nums w-8 text-right">
                    {telemetry.vehicleHealth}%
                  </span>
                </div>
                {telemetry.wetRoadSlip && (
                  <span className="font-mono text-[9px] text-tertiary uppercase tracking-wider text-right">
                    Wet Asphalt · Reduced Grip
                  </span>
                )}
              </div>
            )}
          </div>

          {controlMode === 'NORMAL' && (
            <div className="bg-surface-dim/90 border border-outline-variant rounded-md px-gutter-md py-gutter-sm flex flex-wrap items-center gap-gutter-md">
              <span className="font-mono text-mono-sm text-on-surface-variant">
                <strong className="text-primary">WASD</strong> Move
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant">
                <strong className="text-primary">SHIFT</strong>{' '}
                {telemetry.inVehicleId ? 'Nitro' : 'Sprint'}
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant">
                <strong className="text-primary">SPACE</strong>{' '}
                {telemetry.inVehicleType === 'heli'
                  ? 'Climb'
                  : telemetry.inVehicleId
                  ? 'Drift'
                  : 'Jump'}
              </span>
              {telemetry.inVehicleType === 'heli' && (
                <span className="font-mono text-mono-sm text-on-surface-variant">
                  <strong className="text-primary">Q</strong> Descend
                </span>
              )}
              <button
                type="button"
                onClick={() => enterExitActionRef.current?.()}
                className="font-mono text-mono-sm text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <strong className="text-secondary">E</strong>{' '}
                {telemetry.inVehicleId ? 'Exit' : 'Vehicle'}
              </button>
              <button
                type="button"
                onClick={() => hornActionRef.current?.()}
                className="font-mono text-mono-sm text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <strong className="text-primary">H</strong> Horn
              </button>
            </div>
          )}
        </div>
      </footer>

      {/* Compact Top-Left Objective & Mini Radar when Joystick mode is active */}
      {controlMode === 'JOYSTICK' && !paused && !timeUp && (
        <div className="fixed left-4 top-22 sm:left-6 z-10 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setMissionLogOpen((o) => !o)}
            className="text-left bg-surface-dim/80 border border-outline-variant/80 rounded-md px-2.5 py-1.5 w-48 cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-[10px] text-primary uppercase tracking-wider">
                GPS · {telemetry.missionTarget ? `${telemetry.missionDistanceM}m` : 'DONE'}
              </span>
              <span className="font-mono text-[10px] text-secondary tabular-nums">
                {telemetry.missionProgress}
              </span>
            </div>
            <div className="font-body text-[11px] text-on-surface leading-tight mt-0.5 truncate">
              {telemetry.missionTitle}
            </div>
          </button>

          <div className="pointer-events-none bg-surface-dim/75 border border-outline-variant/80 rounded-md p-1.5 w-36">
            <div className="relative h-20 rounded bg-surface-container-lowest/90 border border-outline-variant/70 overflow-hidden">
              <div className="absolute inset-y-0 left-0 w-4 bg-secondary-container/40" />
              <div className="absolute inset-y-0 left-[32%] w-1 -translate-x-1/2 bg-surface-bright" />
              <div className="absolute inset-y-0 left-[70%] w-1 -translate-x-1/2 bg-surface-bright" />
              <div className="absolute left-[32%] right-[30%] top-[10%] h-0.5 bg-surface-bright" />
              <div className="absolute left-[32%] right-[30%] top-[50%] h-0.5 bg-surface-bright" />
              <div className="absolute left-[32%] right-[30%] top-[90%] h-0.5 bg-surface-bright" />
              {missionRadar && (
                <div
                  className="absolute z-10 w-2.5 h-2.5 rounded-full border border-primary bg-primary/40 -translate-x-1/2 -translate-y-1/2 animate-ping"
                  style={{ left: `${missionRadar.left}%`, top: `${missionRadar.top}%` }}
                />
              )}
              {telemetry.vehicles.map((v) => {
                if (v.id === telemetry.inVehicleId) return null;
                const pos = worldToRadar(v.x, v.z);
                return (
                  <div
                    key={v.id}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 ${
                      v.type === 'police'
                        ? 'w-2 h-2 rounded-full bg-error'
                        : 'w-1.5 h-1.5 rounded-sm bg-secondary'
                    }`}
                    style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
                  />
                );
              })}
              <div
                className="absolute z-20 w-2.5 h-2.5 rounded-full bg-primary-container border border-on-primary -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${playerRadar.left}%`, top: `${playerRadar.top}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Transparent PS / GTA Virtual Joystick & Action Buttons */}
      {controlMode === 'JOYSTICK' && !paused && !timeUp && (
        <VirtualControls
          inVehicle={Boolean(telemetry.inVehicleId)}
          isHeli={telemetry.inVehicleType === 'heli'}
          hasNearbyVehicle={Boolean(telemetry.nearbyVehicle)}
          hasNearbyNpc={Boolean(telemetry.nearbyNpc)}
          nearbyVehicleName={telemetry.nearbyVehicle?.name}
          nearbyNpcName={telemetry.nearbyNpc?.name}
          inputRef={virtualInputRef}
          onEnterExit={() => enterExitActionRef.current?.()}
          onTalk={() => talkActionRef.current?.()}
          onHorn={() => hornActionRef.current?.()}
        />
      )}

      {/* Mission Checklist Drawer ([M]) */}
      {missionLogOpen && !paused && !timeUp && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-surface-dim/75 p-gutter-md"
          onClick={() => setMissionLogOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-md bg-surface-container border border-primary p-gutter-lg flex flex-col gap-gutter-md animate-surface-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
              <div>
                <span className="font-label text-label-sm text-primary uppercase tracking-wider">
                  5-Minute Story Heist
                </span>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Vetri Nagar Missions ({telemetry.missionProgress})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMissionLogOpen(false)}
                className="text-outline hover:text-on-surface cursor-pointer font-mono text-mono-sm"
              >
                [ESC]
              </button>
            </header>

            <ul className="flex flex-col gap-2">
              {telemetry.missions.map((m) => (
                <li
                  key={m.id}
                  className={`rounded border p-gutter-sm flex items-start gap-3 ${
                    m.completed
                      ? 'bg-secondary-container/15 border-secondary'
                      : m.active
                      ? 'bg-primary-container/15 border-primary'
                      : 'bg-surface-container-low border-outline-variant'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-[11px] font-bold shrink-0 ${
                      m.completed
                        ? 'bg-secondary-container text-on-secondary-container'
                        : m.active
                        ? 'bg-primary-container text-on-primary-container'
                        : 'bg-surface-container-highest text-on-surface-variant'
                    }`}
                  >
                    {m.completed ? '✓' : m.step}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`font-title text-body-md font-semibold ${
                        m.completed ? 'text-secondary line-through' : 'text-on-surface'
                      }`}
                    >
                      {m.shortTitle}
                    </div>
                    <div className="font-body text-[12px] text-on-surface-variant leading-snug">
                      {m.hint}
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="bg-surface-container-low rounded p-2 border border-outline-variant">
                <div className="font-mono text-mono-sm text-primary">{telemetry.stuntJumps}</div>
                <div className="font-label text-[10px] text-on-surface-variant">STUNTS</div>
              </div>
              <div className="bg-surface-container-low rounded p-2 border border-outline-variant">
                <div className="font-mono text-mono-sm text-secondary">
                  {telemetry.skyRingsHit}/{telemetry.skyRingsTotal}
                </div>
                <div className="font-label text-[10px] text-on-surface-variant">SKY RINGS</div>
              </div>
              <div className="bg-surface-container-low rounded p-2 border border-outline-variant">
                <div className="font-mono text-mono-sm text-on-surface">
                  {telemetry.districtsVisited}/{telemetry.totalDistricts}
                </div>
                <div className="font-label text-[10px] text-on-surface-variant">ZONES</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VetriLink In-Game Smartphone UI ([P]) */}
      <VetriPhone
        open={phoneOpen && !paused && !timeUp}
        onClose={() => setPhoneOpen(false)}
        weatherMode={telemetry.weatherMode}
        onSelectWeather={(m) => setWeatherActionRef.current?.(m)}
        graphicsQuality={telemetry.graphicsQuality}
        onSelectQuality={(q) => setQualityActionRef.current?.(q)}
        sabotageLabel={sabotageLabel}
        onTriggerSabotage={(id) => triggerSabotageRef.current?.(id)}
        messages={telemetry.phoneMessages}
        trustScores={telemetry.trustScores}
        cluesCollected={telemetry.cluesCollected}
        storyChaptersDone={telemetry.storyChaptersDone}
        activeChapterNum={telemetry.activeChapterNum}
        endingPath={telemetry.endingPath}
        repairedCount={telemetry.repairedCount}
        onSaveStory={() => saveStoryRef.current?.()}
        onLoadStory={() => loadStoryRef.current?.()}
      />

      {/* Interactive Full-Screen Vetri Nagar City Map ([TAB]) */}
      <VetriCityMap
        open={mapOpen && !paused && !timeUp}
        onClose={() => setMapOpen(false)}
        telemetry={telemetry}
        customWaypoint={customWaypoint}
        sabotageTarget={sabotageTarget}
        onSetWaypoint={(x, z, label) => {
          const pin = { x, z, label };
          customWaypointRef.current = pin;
          setCustomWaypoint(pin);
          sound.click();
        }}
        onClearWaypoint={() => {
          customWaypointRef.current = null;
          setCustomWaypoint(null);
          sound.click();
        }}
        onFastTravel={(x, z, label) => fastTravelRef.current?.(x, z, label)}
      />

      {/* Star Armory & Custom Shop ([B]) */}
      <ShopModal
        open={shopOpen && !paused && !timeUp}
        cash={telemetry.cash}
        hp={telemetry.playerHp}
        armor={telemetry.playerArmor}
        ammo={telemetry.ammo}
        inVehicle={Boolean(telemetry.inVehicleId)}
        onBuy={(id) => buyShopItemRef.current?.(id)}
        onClose={() => setShopOpen(false)}
      />

      {/* Cheat Code Console ([K]) */}
      <CheatModal
        open={cheatOpen && !paused && !timeUp}
        onApply={(code) => applyCheatRef.current?.(code) ?? false}
        onClose={() => setCheatOpen(false)}
      />

      {/* Pause Modal */}
      {paused && !timeUp && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-surface-dim/85 p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pause-heading"
        >
          <div className="w-full max-w-md rounded-md bg-surface-container border border-outline-variant p-gutter-xl flex flex-col gap-gutter-lg animate-surface-enter">
            <header className="text-center">
              <span className="font-label text-label-sm text-primary uppercase tracking-wider">
                Vetri Nagar · Rank {telemetry.rank}
              </span>
              <h2 id="pause-heading" className="font-display text-headline-lg text-on-surface mt-1">
                Paused
              </h2>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                {formatTime(timeLeft)} played · {winnerName} · {telemetry.cluesCollected.length}/{telemetry.totalClues} clues found.
              </p>
            </header>

            <div className="grid grid-cols-3 gap-gutter-sm text-center">
              <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-sm">
                <div className="font-label text-[10px] text-on-surface-variant">MISSIONS</div>
                <div className="font-mono text-mono-md text-primary tabular-nums mt-1">
                  {telemetry.missionProgress}
                </div>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-sm">
                <div className="font-label text-[10px] text-on-surface-variant">STUNTS</div>
                <div className="font-mono text-mono-md text-secondary tabular-nums mt-1">
                  {telemetry.stuntJumps}
                </div>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-sm">
                <div className="font-label text-[10px] text-on-surface-variant">DISTANCE</div>
                <div className="font-mono text-mono-md text-on-surface tabular-nums mt-1">
                  {telemetry.distanceMeters}m
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                Control Style
              </span>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => onChangeControlMode('NORMAL')}
                  className={`py-gutter-sm rounded border font-label text-label-sm transition-colors cursor-pointer ${
                    controlMode === 'NORMAL'
                      ? 'bg-primary-container text-on-primary-container border-primary'
                      : 'bg-surface-container-low text-on-surface-variant border-outline-variant hover:border-outline'
                  }`}
                >
                  Normal (Keys)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeControlMode('JOYSTICK')}
                  className={`py-gutter-sm rounded border font-label text-label-sm transition-colors cursor-pointer ${
                    controlMode === 'JOYSTICK'
                      ? 'bg-secondary-container text-on-secondary-container border-secondary'
                      : 'bg-surface-container-low text-on-surface-variant border-outline-variant hover:border-outline'
                  }`}
                >
                  Joystick (PS/GTA)
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="w-full py-gutter-md rounded bg-primary-container text-on-primary-container border border-primary hover:bg-primary font-label text-label-lg cursor-pointer transition-colors duration-state-change"
              >
                Resume Free Roam
              </button>
              <button
                type="button"
                onClick={() => resetActionRef.current?.()}
                className="w-full py-gutter-sm rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-outline font-label text-label-lg cursor-pointer transition-colors duration-state-change"
              >
                Reset Position &amp; Vehicles
              </button>
              <button
                type="button"
                onClick={onReturnToLobby}
                className="w-full py-gutter-sm rounded bg-surface-container-lowest text-on-surface-variant border border-outline-variant hover:text-on-surface hover:border-outline font-label text-label-sm cursor-pointer transition-colors duration-state-change"
              >
                Return to Main Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Time-Up Celebration Summary with Grand Rank */}
      {timeUp && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-surface-dim/90 p-gutter-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="timeup-heading"
        >
          <div className="w-full max-w-lg rounded-md bg-surface-container border border-primary p-gutter-xl flex flex-col gap-gutter-lg text-center animate-surface-enter">
            <div>
              <span className="font-label text-label-sm text-primary uppercase tracking-wider">
                Session Summary · Rank {telemetry.rank}
              </span>
              <h2 id="timeup-heading" className="font-display text-display-lg-mobile text-on-surface mt-1">
                Vetri Nagar Wrapped!
              </h2>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Awesome run, {winnerName}! Best stunt air: {telemetry.bestAirMeters}m across {telemetry.districtsVisited} zones.
              </p>
            </div>

            <div className="grid grid-cols-4 gap-gutter-sm">
              <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-sm">
                <div className="font-label text-[10px] text-on-surface-variant">RANK</div>
                <div className="font-display text-headline-lg text-primary leading-none mt-1">
                  {telemetry.rank}
                </div>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-sm">
                <div className="font-label text-[10px] text-on-surface-variant">MISSIONS</div>
                <div className="font-mono text-mono-md text-secondary tabular-nums mt-1">
                  {telemetry.missionProgress}
                </div>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-sm">
                <div className="font-label text-[10px] text-on-surface-variant">STUNTS</div>
                <div className="font-mono text-mono-md text-on-surface tabular-nums mt-1">
                  {telemetry.stuntJumps}
                </div>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-sm">
                <div className="font-label text-[10px] text-on-surface-variant">TOP SPD</div>
                <div className="font-mono text-mono-md text-on-surface tabular-nums mt-1">
                  {telemetry.topSpeedKmh}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={onReturnToLobby}
                className="flex-1 py-gutter-md rounded bg-primary-container text-on-primary-container border border-primary hover:bg-primary font-label text-label-lg cursor-pointer transition-colors duration-state-change whitespace-nowrap"
              >
                Main Menu
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimeLeft(0);
                  setTimeUp(false);
                  resetActionRef.current?.(true);
                }}
                className="flex-1 py-gutter-md rounded bg-surface-container-high text-on-surface border border-outline hover:bg-surface-bright font-label text-label-lg cursor-pointer transition-colors duration-state-change whitespace-nowrap"
              >
                Restart Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
