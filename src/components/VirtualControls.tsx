import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

export interface VirtualInputState {
  stickX: number; // -1 (left) .. +1 (right)
  stickY: number; // -1 (down) .. +1 (up)
  gas: boolean;
  brake: boolean;
  boost: boolean;
  space: boolean; // Jump (foot), Drift (ground vehicle), Climb (heli)
  descend: boolean; // Heli descend
}

interface VirtualControlsProps {
  inVehicle: boolean;
  isHeli: boolean;
  hasNearbyVehicle: boolean;
  hasNearbyNpc: boolean;
  nearbyVehicleName?: string;
  nearbyNpcName?: string;
  inputRef: { current: VirtualInputState };
  onEnterExit: () => void;
  onTalk: () => void;
  onHorn: () => void;
}

const STICK_MAX_PX = 34;

export function VirtualControls({
  inVehicle,
  isHeli,
  hasNearbyVehicle,
  hasNearbyNpc,
  nearbyVehicleName,
  nearbyNpcName,
  inputRef,
  onEnterExit,
  onTalk,
  onHorn,
}: VirtualControlsProps) {
  const padRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [stickDragging, setStickDragging] = useState(false);
  const [activeBtn, setActiveBtn] = useState<string | null>(null);

  useEffect(() => {
    inputRef.current.gas = false;
    inputRef.current.brake = false;
    inputRef.current.boost = false;
    inputRef.current.space = false;
    inputRef.current.descend = false;
    setActiveBtn(null);
  }, [inVehicle, isHeli, inputRef]);

  const updateStickFromPointer = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > STICK_MAX_PX) {
      dx = (dx / dist) * STICK_MAX_PX;
      dy = (dy / dist) * STICK_MAX_PX;
    }
    setKnobOffset({ x: dx, y: dy });
    inputRef.current.stickX = dx / STICK_MAX_PX;
    inputRef.current.stickY = -dy / STICK_MAX_PX; // up is positive
  };

  const resetStick = () => {
    pointerIdRef.current = null;
    setStickDragging(false);
    setKnobOffset({ x: 0, y: 0 });
    inputRef.current.stickX = 0;
    inputRef.current.stickY = 0;
  };

  const handleStickDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerIdRef.current = e.pointerId;
    setStickDragging(true);
    updateStickFromPointer(e.clientX, e.clientY);
  };

  const handleStickMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    updateStickFromPointer(e.clientX, e.clientY);
  };

  const handleStickUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    resetStick();
  };

  const holdHandlers = (
    field: 'gas' | 'brake' | 'boost' | 'space' | 'descend',
    label: string
  ) => ({
    onPointerDown: (e: ReactPointerEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture unsupported
      }
      inputRef.current[field] = true;
      setActiveBtn(label);
    },
    onPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      inputRef.current[field] = false;
      setActiveBtn((prev) => (prev === label ? null : prev));
    },
    onPointerCancel: (e: ReactPointerEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      inputRef.current[field] = false;
      setActiveBtn((prev) => (prev === label ? null : prev));
    },
  });

  const btnBase =
    'touch-none select-none flex flex-col items-center justify-center rounded-full border transition-colors cursor-pointer';
  const btnIdle = 'bg-surface-dim/35 border-on-surface/30 text-on-surface/90 hover:bg-surface-dim/55';
  const btnActive = 'bg-primary-container/70 border-primary text-on-primary-container';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between px-4 pb-4 sm:px-6 sm:pb-6">
      {/* Left Side: Transparent PS-Style Analog Joystick */}
      <div className="pointer-events-auto flex flex-col items-center gap-1.5">
        <div
          ref={padRef}
          onPointerDown={handleStickDown}
          onPointerMove={handleStickMove}
          onPointerUp={handleStickUp}
          onPointerCancel={handleStickUp}
          role="application"
          aria-label={inVehicle ? 'Steering joystick' : 'Movement joystick'}
          className="relative touch-none w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-surface-dim/28 border-2 border-on-surface/30 flex items-center justify-center cursor-grab active:cursor-grabbing"
        >
          {/* Subtle inner guide ring */}
          <div className="w-16 h-16 rounded-full border border-on-surface/15 pointer-events-none" />

          {/* Directional chevrons */}
          <span className="absolute top-1.5 text-[10px] text-on-surface/45 pointer-events-none">▲</span>
          <span className="absolute bottom-1.5 text-[10px] text-on-surface/45 pointer-events-none">▼</span>
          <span className="absolute left-2 text-[10px] text-on-surface/45 pointer-events-none">◄</span>
          <span className="absolute right-2 text-[10px] text-on-surface/45 pointer-events-none">►</span>

          {/* Draggable Thumbstick Knob */}
          <div
            style={{
              transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
            }}
            className={`absolute w-11 h-11 rounded-full border-2 pointer-events-none flex items-center justify-center ${
              stickDragging
                ? 'bg-primary-container/65 border-primary'
                : 'bg-on-surface/22 border-on-surface/45'
            }`}
          >
            <div className="w-4 h-4 rounded-full border border-on-surface/40" />
          </div>
        </div>
        <span className="font-mono text-[10px] tracking-wider uppercase text-on-surface/65 bg-surface-dim/35 px-2 py-0.5 rounded-full">
          {inVehicle ? 'Steer' : 'Move'}
        </span>
      </div>

      {/* Right Side: Transparent GTA/PS Action & Vehicle Pedals */}
      <div className="pointer-events-auto flex items-end gap-2.5 sm:gap-3">
        {/* Utility Cluster (Left of pedals) */}
        <div className="flex flex-col items-end gap-2 mb-1">
          <div className="flex items-center gap-2">
            {inVehicle && !isHeli && (
              <button
                type="button"
                aria-label="Horn"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onHorn();
                }}
                className={`${btnBase} ${btnIdle} w-10 h-10`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  campaign
                </span>
              </button>
            )}

            {!inVehicle && hasNearbyNpc && (
              <button
                type="button"
                aria-label={`Talk to ${nearbyNpcName || 'NPC'}`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onTalk();
                }}
                className={`${btnBase} bg-primary-container/60 border-primary text-on-primary-container w-11 h-11`}
              >
                <span className="font-mono text-[11px] font-bold leading-none">F</span>
                <span className="text-[9px] leading-none mt-0.5">Talk</span>
              </button>
            )}

            {(inVehicle || hasNearbyVehicle) && (
              <button
                type="button"
                aria-label={inVehicle ? 'Exit vehicle' : `Enter ${nearbyVehicleName || 'vehicle'}`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onEnterExit();
                }}
                className={`${btnBase} bg-secondary-container/60 border-secondary text-on-secondary-container w-11 h-11`}
              >
                <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                  {inVehicle ? 'logout' : 'directions_car'}
                </span>
                <span className="text-[8px] font-mono leading-none">
                  {inVehicle ? 'EXIT' : 'E'}
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={inVehicle ? 'Boost' : 'Sprint'}
              {...holdHandlers('boost', 'boost')}
              className={`${btnBase} ${activeBtn === 'boost' ? btnActive : btnIdle} w-11 h-11`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                bolt
              </span>
              <span className="text-[8px] font-mono leading-none">
                {inVehicle ? 'NOS' : 'RUN'}
              </span>
            </button>

            {inVehicle && !isHeli && (
              <button
                type="button"
                aria-label="Handbrake Drift"
                {...holdHandlers('space', 'drift')}
                className={`${btnBase} ${activeBtn === 'drift' ? btnActive : btnIdle} w-11 h-11`}
              >
                <span className="font-mono text-[10px] font-bold leading-none">HB</span>
                <span className="text-[8px] font-mono leading-none mt-0.5">DRIFT</span>
              </button>
            )}
          </div>
        </div>

        {/* Primary Pedals / Flight / Jump Buttons */}
        {inVehicle && !isHeli ? (
          <div className="flex items-end gap-2">
            {/* Back / Brake Pedal */}
            <button
              type="button"
              aria-label="Back / Reverse / Brake"
              {...holdHandlers('brake', 'brake')}
              className={`${btnBase} ${
                activeBtn === 'brake'
                  ? 'bg-error-container/80 border-error text-on-error-container'
                  : 'bg-surface-dim/35 border-on-surface/30 text-on-surface/90 hover:bg-surface-dim/55'
              } w-14 h-16 rounded-xl`}
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                arrow_downward
              </span>
              <span className="font-mono text-[9px] uppercase tracking-wider mt-0.5">
                Back
              </span>
            </button>

            {/* Front / Gas Pedal */}
            <button
              type="button"
              aria-label="Front / Accelerate"
              {...holdHandlers('gas', 'gas')}
              className={`${btnBase} ${
                activeBtn === 'gas'
                  ? 'bg-primary-container/80 border-primary text-on-primary-container'
                  : 'bg-surface-dim/35 border-primary/50 text-primary hover:bg-surface-dim/55'
              } w-14 h-22 rounded-xl`}
            >
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                arrow_upward
              </span>
              <span className="font-mono text-[9px] uppercase tracking-wider mt-0.5">
                Front
              </span>
            </button>
          </div>
        ) : isHeli ? (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-label="Helicopter Back"
              {...holdHandlers('brake', 'brake')}
              className={`${btnBase} ${activeBtn === 'brake' ? btnActive : btnIdle} w-12 h-12 rounded-xl`}
            >
              <span className="text-[11px] leading-none">▼</span>
              <span className="font-mono text-[8px]">BACK</span>
            </button>
            <button
              type="button"
              aria-label="Helicopter Forward"
              {...holdHandlers('gas', 'gas')}
              className={`${btnBase} ${activeBtn === 'gas' ? btnActive : btnIdle} w-12 h-12 rounded-xl`}
            >
              <span className="text-[11px] leading-none">▲</span>
              <span className="font-mono text-[8px]">FWD</span>
            </button>
            <button
              type="button"
              aria-label="Descend"
              {...holdHandlers('descend', 'descend')}
              className={`${btnBase} ${activeBtn === 'descend' ? btnActive : btnIdle} w-12 h-12 rounded-xl`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                south
              </span>
              <span className="font-mono text-[8px]">DOWN</span>
            </button>
            <button
              type="button"
              aria-label="Climb"
              {...holdHandlers('space', 'climb')}
              className={`${btnBase} ${activeBtn === 'climb' ? btnActive : btnIdle} w-12 h-12 rounded-xl`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                north
              </span>
              <span className="font-mono text-[8px]">UP</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            aria-label="Jump"
            {...holdHandlers('space', 'jump')}
            className={`${btnBase} ${activeBtn === 'jump' ? btnActive : btnIdle} w-16 h-16`}
          >
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              north
            </span>
            <span className="font-mono text-[9px] uppercase tracking-wider">Jump</span>
          </button>
        )}
      </div>
    </div>
  );
}
