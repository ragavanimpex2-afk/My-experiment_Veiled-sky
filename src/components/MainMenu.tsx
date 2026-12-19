import { useState } from 'react';
import { GraphicsQuality, SavedStoryData, VETRI_NAGAR_DISTRICTS } from '../data/vetriNagar';
import { ControlMode, GameSettings, LaunchMode } from '../types/game';

interface MainMenuProps {
  settings: GameSettings;
  savedStory: SavedStoryData | null;
  onLaunch: (mode: LaunchMode) => void;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onOpenSettings: () => void;
}

const HERO_ART = '/src/assets/images/coastal_city_3d_1797673973942.jpg';

export function MainMenu({
  settings,
  savedStory,
  onLaunch,
  onUpdateSettings,
  onOpenSettings,
}: MainMenuProps) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0a0f18] text-on-surface flex flex-col justify-between">
      {/* Full-bleed hero artwork backdrop */}
      {!imgErr ? (
        <img
          src={HERO_ART}
          alt="Vetri Nagar coastal skyline at twilight"
          referrerPolicy="no-referrer"
          onError={() => setImgErr(true)}
          className="absolute inset-0 w-full h-full object-cover opacity-55 scale-[1.03]"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-[#0e1b2d] via-[#1b2434] to-[#0a0d14]" />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-[#070b12]/95 via-[#070b12]/72 to-[#070b12]/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#070b12]/95 via-transparent to-[#070b12]/65" />

      {/* Top Bar */}
      <header className="relative z-10 flex items-center justify-between gap-4 px-6 sm:px-10 py-5">
        <div className="flex items-center gap-3">
          <span className="w-9 h-9 rounded bg-primary-container text-on-primary-container border border-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              auto_awesome
            </span>
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-label text-[11px] text-primary tracking-[0.22em] uppercase">
              Vetri Nagar Open World
            </span>
            <span className="font-mono text-[11px] text-on-surface-variant mt-1">
              6 Districts · Story &amp; Free Roam
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onUpdateSettings({ audioEnabled: !settings.audioEnabled })}
            aria-label={settings.audioEnabled ? 'Mute audio' : 'Enable audio'}
            className="inline-flex items-center justify-center w-10 h-10 rounded bg-surface-container-high border border-outline-variant hover:border-outline text-on-surface cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {settings.audioEnabled ? 'volume_up' : 'volume_off'}
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 px-3.5 h-10 rounded bg-surface-container-high border border-outline-variant hover:border-primary text-on-surface font-label text-label-sm cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              tune
            </span>
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>
      </header>

      {/* Main Title & Actions */}
      <main className="relative z-10 flex-1 flex items-center px-6 sm:px-10 py-6">
        <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          {/* Left Hero Column */}
          <div className="lg:col-span-7 flex flex-col gap-5 animate-surface-enter">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-surface-container-highest/90 border border-primary/60 text-primary font-label text-[11px] uppercase tracking-[0.2em]">
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                public
              </span>
              <span>Open-World Action Mystery</span>
            </div>

            <div>
              <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[0.96]">
                THE VEILED SKY
              </h1>
              <p className="font-headline text-xl sm:text-2xl text-primary tracking-[0.12em] uppercase mt-2">
                Rise of the Star King
              </p>
              <p className="font-body text-sm sm:text-base text-on-surface-variant max-w-xl mt-3 leading-relaxed">
                Explore Vetri Nagar — six connected South Indian coastal districts with a live city bus, police pursuits, helicopter flight, dynamic weather, branching trust choices, and an interactive street map.
              </p>
            </div>

            {/* Primary Launch Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onLaunch('STORY')}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded bg-primary-container text-on-primary-container border border-primary hover:bg-primary font-label text-label-lg uppercase tracking-wider cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  play_arrow
                </span>
                <span>Play Story Mode</span>
              </button>

              {savedStory && (
                <button
                  type="button"
                  onClick={() => onLaunch('CONTINUE')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded bg-secondary-container text-on-secondary-container border border-secondary hover:bg-secondary font-label text-label-lg uppercase tracking-wider cursor-pointer transition-colors"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    restore
                  </span>
                  <span>
                    Continue (Ch {savedStory.activeChapter} · {savedStory.collectedClues.length}/3 Clues)
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onLaunch('FREEROAM')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded bg-surface-container-high text-on-surface border border-outline hover:border-secondary hover:text-secondary font-label text-label-lg uppercase tracking-wider cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  directions_car
                </span>
                <span>Free Roam</span>
              </button>
            </div>

            {/* Quick In-Menu Setup Row */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <div className="flex items-center gap-1.5 bg-surface-dim/90 border border-outline-variant rounded p-1">
                <span className="px-2 font-label text-[10px] uppercase tracking-wider text-on-surface-variant">
                  Graphics
                </span>
                {(['LOW', 'MEDIUM', 'HIGH'] as GraphicsQuality[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onUpdateSettings({ graphicsQuality: q })}
                    className={`px-2.5 py-1 rounded text-[11px] font-label cursor-pointer transition-colors ${
                      settings.graphicsQuality === q
                        ? 'bg-secondary-container text-on-secondary-container border border-secondary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 bg-surface-dim/90 border border-outline-variant rounded p-1">
                <span className="px-2 font-label text-[10px] uppercase tracking-wider text-on-surface-variant">
                  Controls
                </span>
                {(['NORMAL', 'JOYSTICK'] as ControlMode[]).map((cm) => (
                  <button
                    key={cm}
                    type="button"
                    onClick={() => onUpdateSettings({ controlMode: cm })}
                    className={`px-2.5 py-1 rounded text-[11px] font-label cursor-pointer transition-colors ${
                      settings.controlMode === cm
                        ? 'bg-primary-container text-on-primary-container border border-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {cm === 'NORMAL' ? 'Keyboard' : 'Joystick'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Compact Feature Card */}
          <aside className="lg:col-span-5 bg-surface-dim/90 border border-outline-variant rounded-md p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-outline-variant pb-2.5">
              <span className="font-label text-label-sm text-primary uppercase tracking-wider">
                World · Vetri Nagar
              </span>
              <span className="font-mono text-[11px] text-secondary">WebGL 2 · 3D</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[12px]">
              {VETRI_NAGAR_DISTRICTS.map((d) => (
                <div
                  key={d.id}
                  className="rounded bg-surface-container-low border border-outline-variant/80 px-2.5 py-2"
                >
                  <div className="font-title text-[12px] text-on-surface truncate">{d.name}</div>
                  <div className="font-body text-[10px] text-on-surface-variant truncate mt-0.5">
                    {d.tagline}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono text-[11px]">
              <div className="rounded bg-surface-container-high border border-outline-variant py-1.5">
                <div className="text-primary font-bold">[TAB]</div>
                <div className="text-[10px] text-on-surface-variant font-body">City Map</div>
              </div>
              <div className="rounded bg-surface-container-high border border-outline-variant py-1.5">
                <div className="text-secondary font-bold">[P]</div>
                <div className="text-[10px] text-on-surface-variant font-body">VetriLink Phone</div>
              </div>
              <div className="rounded bg-surface-container-high border border-outline-variant py-1.5">
                <div className="text-warning font-bold">[E] / [F]</div>
                <div className="text-[10px] text-on-surface-variant font-body">Drive / Talk</div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="relative z-10 px-6 sm:px-10 py-3.5 border-t border-outline-variant/40 flex flex-wrap items-center justify-between gap-2 text-[11px] font-body text-on-surface-variant">
        <span>The Veiled Sky: Rise of the Star King · Standalone Open-World Browser Edition</span>
        <span>Built with React 19, Vite, TypeScript &amp; Three.js (WebGL 2)</span>
      </footer>
    </div>
  );
}
