import { GraphicsQuality } from '../data/vetriNagar';
import { GameSettings } from '../types/game';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: GameSettings;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onLaunchWorld: () => void;
  onClearSave?: () => void;
  inWorld?: boolean;
  onReturnToMenu?: () => void;
}

export function SettingsModal({
  open,
  onClose,
  settings,
  onUpdateSettings,
  onLaunchWorld,
  onClearSave,
  inWorld,
  onReturnToMenu,
}: SettingsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dim/88 p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-md bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-lg animate-surface-enter">
        <header className="flex items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
          <div>
            <h2 id="settings-title" className="font-headline text-headline-md text-on-surface">
              Game Settings
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              The Veiled Sky: Rise of the Star King
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-surface-container-high text-on-surface-variant border border-outline-variant hover:border-outline hover:text-on-surface transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="flex flex-col gap-gutter-md">
          {/* Player Callsign */}
          <div className="flex flex-col gap-gutter-xs">
            <label htmlFor="player-callsign" className="font-title text-title-lg text-on-surface">
              Protagonist Name
            </label>
            <input
              id="player-callsign"
              type="text"
              maxLength={20}
              value={settings.playerName}
              onChange={(e) => onUpdateSettings({ playerName: e.target.value || 'Arjun' })}
              className="bg-surface-container-lowest border border-outline-variant focus:border-primary rounded px-gutter-md py-gutter-sm font-body text-body-md text-on-surface focus:outline-none"
            />
          </div>

          {/* Graphics Quality */}
          <div className="flex flex-col gap-gutter-sm">
            <div className="font-title text-title-lg text-on-surface">Graphics Quality</div>
            <div className="grid grid-cols-3 gap-gutter-sm">
              {(
                [
                  ['LOW', 'Low', 'Fastest FPS, no shadows'],
                  ['MEDIUM', 'Medium', 'Balanced shadows & fog'],
                  ['HIGH', 'High', '2K shadows & crisp detail'],
                ] as [GraphicsQuality, string, string][]
              ).map(([q, label, desc]) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onUpdateSettings({ graphicsQuality: q })}
                  className={`p-gutter-sm rounded border text-left transition-colors cursor-pointer ${
                    settings.graphicsQuality === q
                      ? 'bg-secondary-container text-on-secondary-container border-secondary'
                      : 'bg-surface-container-low text-on-surface-variant border-outline-variant hover:border-outline'
                  }`}
                >
                  <div className="font-label text-label-lg">{label}</div>
                  <div className="font-body text-[11px] opacity-85 mt-0.5">{desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 3D World Controls */}
          <div className="flex flex-col gap-gutter-sm">
            <div className="font-title text-title-lg text-on-surface">Control Mode</div>
            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => onUpdateSettings({ controlMode: 'NORMAL' })}
                className={`p-gutter-sm rounded border text-left transition-colors cursor-pointer ${
                  settings.controlMode === 'NORMAL'
                    ? 'bg-surface-container-high border-primary text-on-surface'
                    : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-outline'
                }`}
              >
                <div className="font-label text-label-lg">Normal (Keyboard)</div>
                <div className="font-body text-body-md text-on-surface-variant">
                  WASD / Arrows + hotkeys
                </div>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ controlMode: 'JOYSTICK' })}
                className={`p-gutter-sm rounded border text-left transition-colors cursor-pointer ${
                  settings.controlMode === 'JOYSTICK'
                    ? 'bg-surface-container-high border-primary text-on-surface'
                    : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-outline'
                }`}
              >
                <div className="font-label text-label-lg">Joystick (GTA / PS)</div>
                <div className="font-body text-body-md text-on-surface-variant">
                  Transparent touch stick &amp; pedals
                </div>
              </button>
            </div>
          </div>

          {/* Sound Volume */}
          <div className="flex items-center justify-between gap-gutter-md">
            <div>
              <div className="font-title text-title-lg text-on-surface">Sound Volume</div>
              <div className="font-body text-body-md text-on-surface-variant">
                Vehicle horns, impacts, clues &amp; cues
              </div>
            </div>
            <div className="flex items-center gap-gutter-sm w-44">
              <input
                type="range"
                min={0}
                max={100}
                value={settings.audioEnabled ? Math.round(settings.volume * 100) : 0}
                onChange={(e) => {
                  const val = Number(e.target.value) / 100;
                  onUpdateSettings({ volume: val, audioEnabled: val > 0 });
                }}
                className="w-full accent-primary-container cursor-pointer"
                aria-label="Sound volume"
              />
              <span className="font-mono text-mono-sm text-primary w-10 text-right tabular-nums">
                {settings.audioEnabled ? Math.round(settings.volume * 100) : 0}%
              </span>
            </div>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-outline-variant pt-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            {!inWorld && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLaunchWorld();
                }}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-secondary-container text-on-secondary-container border border-secondary hover:bg-secondary transition-colors cursor-pointer whitespace-nowrap font-label text-label-sm"
              >
                <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
                  directions_car
                </span>
                <span>Enter Vetri Nagar</span>
              </button>
            )}

            {inWorld && onReturnToMenu && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onReturnToMenu();
                }}
                className="px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-outline transition-colors cursor-pointer whitespace-nowrap font-label text-label-sm"
              >
                Main Menu
              </button>
            )}

            {onClearSave && (
              <button
                type="button"
                onClick={onClearSave}
                className="px-gutter-md py-gutter-sm rounded bg-error-container text-on-error-container border border-error hover:bg-error hover:text-on-error transition-colors cursor-pointer whitespace-nowrap font-label text-label-sm"
              >
                Reset Save
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-gutter-lg py-gutter-sm rounded bg-primary-container text-on-primary-container border border-primary hover:bg-primary transition-colors cursor-pointer font-label text-label-lg"
          >
            Done
          </button>
        </footer>
      </div>
    </div>
  );
}
