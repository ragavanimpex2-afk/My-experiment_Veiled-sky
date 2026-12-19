import { MouseEvent } from 'react';
import { EVIDENCE_CLUES, VETRI_NAGAR_DISTRICTS } from '../data/vetriNagar';
import { RewardTelemetry } from '../types/game';

interface VetriCityMapProps {
  open: boolean;
  onClose: () => void;
  telemetry: RewardTelemetry;
  customWaypoint: { x: number; z: number; label: string } | null;
  sabotageTarget: { x: number; z: number; label: string } | null;
  onSetWaypoint: (x: number, z: number, label: string) => void;
  onClearWaypoint: () => void;
  onFastTravel: (x: number, z: number, label: string) => void;
}

const WORLD_MIN_X = -110;
const WORLD_MAX_X = 176;
const WORLD_MIN_Z = -95;
const WORLD_MAX_Z = 95;

function toPct(x: number, z: number): { left: number; top: number } {
  const u = (x - WORLD_MIN_X) / (WORLD_MAX_X - WORLD_MIN_X);
  const v = (z - WORLD_MIN_Z) / (WORLD_MAX_Z - WORLD_MIN_Z);
  return {
    left: Math.max(1, Math.min(99, u * 100)),
    top: Math.max(1, Math.min(99, v * 100)),
  };
}

interface MapLandmark {
  id: string;
  label: string;
  short: string;
  x: number;
  z: number;
  color: string;
}

const LANDMARKS: MapLandmark[] = [
  { id: 'tea', label: 'Malabar Tea Shop', short: 'Tea Shop', x: 11, z: 10.5, color: 'bg-primary border-on-primary text-on-primary-container' },
  { id: 'garage', label: 'Mani’s Garage', short: 'Garage', x: 11, z: 29, color: 'bg-secondary border-on-secondary text-on-secondary-container' },
  { id: 'pier', label: 'Harbor Pier', short: 'Pier', x: -24.5, z: 46, color: 'bg-warning border-on-warning text-surface-dim' },
  { id: 'heli', label: 'Coastal Helipad', short: 'Helipad', x: 21, z: -53, color: 'bg-primary-container border-primary text-on-primary-container' },
  { id: 'lighthouse', label: 'Lighthouse', short: 'Lighthouse', x: -24, z: -74, color: 'bg-error border-on-error text-on-error' },
  { id: 'police', label: 'Police Station', short: 'Police', x: 52, z: -52, color: 'bg-tertiary-container border-tertiary text-on-tertiary-container' },
  { id: 'warehouse', label: 'Industrial Warehouse', short: 'Warehouse', x: 52, z: -32, color: 'bg-warning border-on-warning text-surface-dim' },
  { id: 'substation', label: 'Power Substation', short: 'Power', x: 56, z: -70, color: 'bg-error-container border-error text-on-error-container' },
  { id: 'central', label: 'Central City Towers', short: 'Central', x: 64, z: 14, color: 'bg-secondary-container border-secondary text-on-secondary-container' },
  { id: 'colony', label: 'Residential Colony', short: 'Colony', x: 32, z: 74, color: 'bg-surface-container-highest border-outline text-on-surface' },
  { id: 'comms', label: 'Comms Radio Tower', short: 'Comms', x: 34, z: -76, color: 'bg-error-container border-error text-on-error-container' },
  { id: 'shop', label: 'Star Armory Shop', short: 'Shop', x: 14, z: -12, color: 'bg-primary border-white text-on-primary-container' },
  { id: 'ship', label: 'Harbor Ship Dock', short: 'Ship', x: -38, z: 46, color: 'bg-secondary border-white text-on-secondary-container' },
  { id: 'airport', label: 'Vetri Airport & Plane', short: 'Airport', x: 126, z: 0, color: 'bg-tertiary border-white text-on-tertiary-container' },
  { id: 'range', label: 'Shooting Range', short: 'Range', x: 108, z: -54, color: 'bg-warning border-white text-surface-dim' },
];

const DISTRICT_TINTS: Record<string, string> = {
  COASTAL_DISTRICT: 'bg-secondary-container/20 border-secondary/35',
  OLD_TOWN: 'bg-primary-container/18 border-primary/35',
  CENTRAL_CITY: 'bg-tertiary-container/20 border-tertiary/35',
  INDUSTRIAL_ZONE: 'bg-error-container/18 border-error/30',
  RESIDENTIAL_COLONY: 'bg-surface-container-highest/35 border-outline/30',
  OUTSKIRTS: 'bg-warning/12 border-warning/30',
};

export function VetriCityMap({
  open,
  onClose,
  telemetry,
  customWaypoint,
  sabotageTarget,
  onSetWaypoint,
  onClearWaypoint,
  onFastTravel,
}: VetriCityMapProps) {
  if (!open) return null;

  const handleMapClick = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const u = (e.clientX - rect.left) / rect.width;
    const v = (e.clientY - rect.top) / rect.height;
    const wx = Math.round(WORLD_MIN_X + u * (WORLD_MAX_X - WORLD_MIN_X));
    const wz = Math.round(WORLD_MIN_Z + v * (WORLD_MAX_Z - WORLD_MIN_Z));
    const clampedX = Math.max(-96, Math.min(162, wx));
    const clampedZ = Math.max(-84, Math.min(84, wz));
    onSetWaypoint(clampedX, clampedZ, `Custom Pin (${clampedX}, ${clampedZ})`);
  };

  const pPos = toPct(telemetry.playerX, telemetry.playerZ);
  const headingDeg = Math.round((-telemetry.playerRotY * 180) / Math.PI) + 180;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dim/92 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Vetri Nagar City Map"
    >
      <div className="w-full max-w-5xl max-h-[92vh] rounded-md bg-surface-container border border-outline flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-outline-variant bg-surface-container-lowest">
          <div className="flex items-center gap-3 min-w-0">
            <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">
              map
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-title-lg text-on-surface leading-tight truncate">
                Vetri Nagar City Map
              </h2>
              <p className="font-body text-[12px] text-on-surface-variant truncate">
                Click any road or landmark to set GPS · Fast travel to explore all 6 districts
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {customWaypoint && (
              <button
                type="button"
                onClick={onClearWaypoint}
                className="px-2.5 py-1.5 rounded bg-surface-container-high border border-outline-variant hover:border-outline text-label-sm font-label text-on-surface cursor-pointer"
              >
                Clear Pin
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded bg-primary-container text-on-primary-container border border-primary hover:bg-primary font-label text-label-sm cursor-pointer"
            >
              Close [TAB]
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Interactive Map Canvas */}
          <div className="lg:col-span-8 flex flex-col gap-2">
            <div
              onClick={handleMapClick}
              role="application"
              aria-label="Interactive Vetri Nagar street map"
              className="relative w-full aspect-[4/3] rounded border border-outline bg-[#0f1d24] overflow-hidden cursor-crosshair select-none"
            >
              {/* Arabian Sea West Band */}
              <div
                className="absolute inset-y-0 left-0 bg-[#0b4b5c]"
                style={{ width: `${toPct(-18, 0).left}%` }}
              />
              {/* Sandy Coastline Strip */}
              <div
                className="absolute inset-y-0 bg-[#9b8259]/70"
                style={{
                  left: `${toPct(-18, 0).left}%`,
                  width: `${toPct(-10, 0).left - toPct(-18, 0).left}%`,
                }}
              />

              {/* 6 Modular District Zones */}
              {VETRI_NAGAR_DISTRICTS.map((d) => {
                const tl = toPct(d.bounds.minX, d.bounds.minZ);
                const br = toPct(d.bounds.maxX, d.bounds.maxZ);
                return (
                  <div
                    key={d.id}
                    className={`absolute border pointer-events-none ${DISTRICT_TINTS[d.id] || 'border-outline/25'}`}
                    style={{
                      left: `${tl.left}%`,
                      top: `${tl.top}%`,
                      width: `${Math.max(4, br.left - tl.left)}%`,
                      height: `${Math.max(4, br.top - tl.top)}%`,
                    }}
                  >
                    <span className="absolute top-1 left-1.5 font-label text-[9px] sm:text-[10px] uppercase tracking-wider text-on-surface/75 font-semibold whitespace-nowrap">
                      {d.name}
                    </span>
                  </div>
                );
              })}

              {/* Main Roads */}
              <div
                className="absolute inset-y-[5%] w-2.5 -translate-x-1/2 bg-[#2d2b2a] border-x border-[#f0c766]/35 pointer-events-none"
                style={{ left: `${toPct(0, 0).left}%` }}
              />
              <div
                className="absolute inset-y-[5%] w-2.5 -translate-x-1/2 bg-[#2d2b2a] border-x border-[#f0c766]/35 pointer-events-none"
                style={{ left: `${toPct(42, 0).left}%` }}
              />
              {[-68, 0, 68].map((cz) => (
                <div
                  key={cz}
                  className="absolute h-2 -translate-y-1/2 bg-[#2d2b2a] border-y border-[#e6d7be]/25 pointer-events-none"
                  style={{
                    top: `${toPct(0, cz).top}%`,
                    left: `${toPct(-4, cz).left}%`,
                    width: `${toPct(46, cz).left - toPct(-4, cz).left}%`,
                  }}
                />
              ))}
              {/* Elevated Highway Flyover */}
              <div
                className="absolute inset-y-[6%] w-2 -translate-x-1/2 bg-[#4a5568] border-x border-[#cbd5e1]/45 pointer-events-none"
                style={{ left: `${toPct(78, 0).left}%` }}
              />
              {/* Harbor Wooden Pier */}
              <div
                className="absolute h-1.5 -translate-y-1/2 bg-[#b7793e] pointer-events-none"
                style={{
                  top: `${toPct(-20, 46).top}%`,
                  left: `${toPct(-38, 46).left}%`,
                  width: `${toPct(-10, 46).left - toPct(-38, 46).left}%`,
                }}
              />
              {/* Airport Runway Strip */}
              <div
                className="absolute bg-[#1f2937] border border-[#f8fafc]/45 pointer-events-none flex items-center justify-center"
                style={{
                  left: `${toPct(116, -68).left}%`,
                  top: `${toPct(116, -68).top}%`,
                  width: `${toPct(134, 68).left - toPct(116, -68).left}%`,
                  height: `${toPct(134, 68).top - toPct(116, -68).top}%`,
                }}
              >
                <span className="font-mono text-[8px] tracking-widest text-white/75 -rotate-90 whitespace-nowrap">
                  RWY 09/27
                </span>
              </div>

              {/* Landmarks (clickable to set GPS!) */}
              {LANDMARKS.map((lm) => {
                const pos = toPct(lm.x, lm.z);
                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      onSetWaypoint(lm.x, lm.z, lm.label);
                    }}
                    title={`Set GPS: ${lm.label}`}
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-0.5 cursor-pointer group z-10"
                    style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
                  >
                    <span className={`w-3 h-3 rounded-sm border transition-transform group-hover:scale-125 ${lm.color}`} />
                    <span className="px-1 py-px rounded bg-surface-dim/90 text-[9px] font-label text-on-surface whitespace-nowrap border border-outline-variant/60">
                      {lm.short}
                    </span>
                  </button>
                );
              })}

              {/* Cyan Evidence Clues */}
              {EVIDENCE_CLUES.map((clue) => {
                if (telemetry.cluesCollected.includes(clue.id)) return null;
                const pos = toPct(clue.x, clue.z);
                return (
                  <button
                    key={clue.id}
                    type="button"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      onSetWaypoint(clue.x, clue.z, `Clue: ${clue.title}`);
                    }}
                    title={`Evidence Clue: ${clue.title}`}
                    className="absolute z-20 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-secondary border-2 border-white cursor-pointer"
                    style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
                  />
                );
              })}

              {/* Live Vehicles incl. Bus & Police */}
              {telemetry.vehicles.map((v) => {
                if (v.id === telemetry.inVehicleId) return null;
                const pos = toPct(v.x, v.z);
                const cls =
                  v.type === 'police'
                    ? 'w-2.5 h-2.5 rounded-full bg-error border border-white'
                    : v.type === 'bus'
                    ? 'w-3.5 h-2.5 rounded-sm bg-warning border border-surface-dim'
                    : v.type === 'heli'
                    ? 'w-3 h-3 rounded-full bg-primary border border-white'
                    : 'w-2 h-2 rounded-sm bg-secondary/90 border border-surface-dim';
                return (
                  <span
                    key={v.id}
                    title={v.type === 'bus' ? 'Vetri City Bus' : v.type}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 ${cls}`}
                    style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
                  />
                );
              })}

              {/* Active Sabotage Beacon */}
              {sabotageTarget && (
                <div
                  className="absolute z-20 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-error bg-error/30 pointer-events-none"
                  style={{
                    left: `${toPct(sabotageTarget.x, sabotageTarget.z).left}%`,
                    top: `${toPct(sabotageTarget.x, sabotageTarget.z).top}%`,
                  }}
                />
              )}

              {/* Active Mission Target / Custom Waypoint Pin */}
              {(customWaypoint || telemetry.missionTarget) && (() => {
                const target = customWaypoint || telemetry.missionTarget!;
                const pos = toPct(target.x, target.z);
                return (
                  <div
                    className="absolute z-30 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center pointer-events-none"
                    style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
                  >
                    <span className="px-1.5 py-0.5 rounded bg-primary-container text-on-primary-container font-label text-[9px] font-bold border border-primary whitespace-nowrap">
                      GPS: {target.label}
                    </span>
                    <span className="w-3 h-3 rounded-full bg-primary border-2 border-surface-dim" />
                  </div>
                );
              })()}

              {/* Player Arrow */}
              <div
                className="absolute z-30 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                style={{
                  left: `${pPos.left}%`,
                  top: `${pPos.top}%`,
                  transform: `translate(-50%, -50%) rotate(${headingDeg}deg)`,
                }}
              >
                <div className="w-0 h-0 border-l-[6px] border-r-[6px] border-b-[13px] border-l-transparent border-r-transparent border-b-white drop-shadow" />
              </div>
            </div>

            {/* Compact Legend */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-body text-on-surface-variant px-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-white border border-surface-dim" /> You
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-2 rounded-sm bg-warning" /> City Bus
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-error" /> Police / Sabotage
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary border border-white" /> Evidence Clue
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-primary" /> GPS Waypoint
              </span>
            </div>
          </div>

          {/* Right Sidebar: Fast Travel & District Info */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <div className="rounded bg-surface-container-low border border-outline-variant p-3">
              <div className="font-label text-label-sm text-primary uppercase tracking-wider">
                Current Location
              </div>
              <div className="font-title text-title-lg text-on-surface mt-0.5">
                {telemetry.district}
              </div>
              <div className="font-mono text-[11px] text-on-surface-variant mt-0.5">
                Clues {telemetry.cluesCollected.length}/{telemetry.totalClues} · Zones {telemetry.districtsVisited}/{telemetry.totalDistricts} · Ch {telemetry.activeChapterNum}
              </div>
            </div>

            <div className="rounded bg-surface-container-low border border-outline-variant p-3 flex flex-col gap-2">
              <div className="font-label text-label-sm text-secondary uppercase tracking-wider">
                Fast Travel Jump
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { label: 'Old Town Tea', x: 3.5, z: 10.5 },
                  { label: 'Mani Garage', x: 3.5, z: 29 },
                  { label: 'Star Armory', x: 6, z: -12 },
                  { label: 'Vetri Airport', x: 112, z: 26 },
                  { label: 'Shooting Range', x: 104, z: -48 },
                  { label: 'Harbor Ship', x: -24, z: 46 },
                  { label: 'Central Towers', x: 42, z: 14 },
                  { label: 'Helipad', x: 14, z: -53 },
                ].map((ft) => (
                  <button
                    key={ft.label}
                    type="button"
                    onClick={() => {
                      onFastTravel(ft.x, ft.z, ft.label);
                      onClose();
                    }}
                    className="px-2 py-1.5 rounded bg-surface-container-high border border-outline-variant hover:border-secondary hover:bg-secondary-container hover:text-on-secondary-container font-label text-[11px] text-on-surface text-left cursor-pointer transition-colors truncate"
                  >
                    {ft.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded bg-surface-container-low border border-outline-variant p-3 flex flex-col gap-1.5">
              <div className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
                6 City Districts
              </div>
              {VETRI_NAGAR_DISTRICTS.map((d) => (
                <div key={d.id} className="text-[11px] leading-tight">
                  <span className="font-semibold text-on-surface">{d.name}:</span>{' '}
                  <span className="text-on-surface-variant">{d.tagline}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
