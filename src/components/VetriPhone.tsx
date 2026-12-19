import { useState } from 'react';
import {
  EVIDENCE_CLUES,
  EndingPath,
  GraphicsQuality,
  PhoneMessage,
  SABOTAGE_EVENTS,
  STORY_CHAPTERS,
  VETRI_NAGAR_CAST,
  WEATHER_MODES,
  WeatherMode,
} from '../data/vetriNagar';

interface VetriPhoneProps {
  open: boolean;
  onClose: () => void;
  weatherMode: WeatherMode;
  onSelectWeather: (mode: WeatherMode) => void;
  graphicsQuality: GraphicsQuality;
  onSelectQuality: (q: GraphicsQuality) => void;
  sabotageLabel: string | null;
  onTriggerSabotage: (id?: string) => void;
  messages: PhoneMessage[];
  trustScores: Record<string, number>;
  cluesCollected: string[];
  storyChaptersDone: string[];
  activeChapterNum: number;
  endingPath: EndingPath;
  repairedCount: number;
  onSaveStory: () => void;
  onLoadStory: () => void;
}

type PhoneTab = 'MSG' | 'CAST' | 'STORY' | 'SYS';

const ENDING_META: Record<EndingPath, { label: string; color: string; desc: string }> = {
  TRUTH: {
    label: 'Truth Ending',
    color: 'text-secondary border-secondary bg-secondary-container/40',
    desc: 'Evidence & police alliance ready to expose the redevelopment cover-up.',
  },
  BETRAYAL: {
    label: 'Betrayal Ending',
    color: 'text-error border-error bg-error-container/40',
    desc: 'Aligning with Rudra Varma buries Meera’s last recording.',
  },
  UNKNOWN: {
    label: 'Unknown Ending',
    color: 'text-primary border-primary bg-primary-container/30',
    desc: 'Collect clues & pick whom to trust at Mani’s Garage to lock your fate.',
  },
};

export function VetriPhone({
  open,
  onClose,
  weatherMode,
  onSelectWeather,
  graphicsQuality,
  onSelectQuality,
  sabotageLabel,
  onTriggerSabotage,
  messages,
  trustScores,
  cluesCollected,
  storyChaptersDone,
  activeChapterNum,
  endingPath,
  repairedCount,
  onSaveStory,
  onLoadStory,
}: VetriPhoneProps) {
  const [tab, setTab] = useState<PhoneTab>('MSG');
  if (!open) return null;

  const endMeta = ENDING_META[endingPath];
  const castList = VETRI_NAGAR_CAST.filter((c) => c.id !== 'arjun');

  return (
    <div className="fixed right-4 top-20 bottom-20 w-80 max-w-[calc(100vw-2rem)] z-30 bg-surface-dim/95 border border-primary rounded-lg flex flex-col overflow-hidden pointer-events-auto animate-surface-enter">
      {/* Phone Top Notch / Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-surface-container-low border-b border-outline-variant">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
            smartphone
          </span>
          <div className="flex flex-col leading-tight">
            <span className="font-label text-label-sm text-primary uppercase tracking-wider">
              VetriLink · The Veiled Sky
            </span>
            <span className="font-mono text-[10px] text-on-surface-variant">
              Ch {activeChapterNum}/10 · {cluesCollected.length}/{EVIDENCE_CLUES.length} clues
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="px-2 py-0.5 rounded border border-outline-variant text-on-surface-variant hover:text-on-surface text-label-sm cursor-pointer"
        >
          [P]
        </button>
      </div>

      {/* Tab Bar */}
      <div className="grid grid-cols-4 border-b border-outline-variant bg-surface-container-lowest">
        {(
          [
            ['MSG', 'Chats'],
            ['CAST', 'Cast'],
            ['STORY', 'Story'],
            ['SYS', 'World'],
          ] as [PhoneTab, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`py-2 font-label text-label-sm uppercase tracking-wider cursor-pointer transition-colors ${
              tab === id
                ? 'bg-primary-container text-on-primary-container'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2.5">
        {tab === 'MSG' && (
          <>
            <div className={`rounded border px-3 py-2 ${endMeta.color}`}>
              <div className="font-label text-label-sm uppercase tracking-wider">
                Path: {endMeta.label}
              </div>
              <p className="font-body text-[11px] text-on-surface mt-0.5 leading-snug">
                {endMeta.desc}
              </p>
            </div>
            {messages.map((m) => (
              <div
                key={m.id}
                className="rounded border border-outline-variant bg-surface-container-high p-2.5 flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title text-label-sm text-primary">
                    {m.sender}{' '}
                    <span className="text-on-surface-variant font-body">· {m.role}</span>
                  </span>
                  <span className="font-mono text-[10px] text-on-surface-variant">{m.time}</span>
                </div>
                <p className="font-body text-[12px] text-on-surface leading-snug">{m.text}</p>
              </div>
            ))}
          </>
        )}

        {tab === 'CAST' && (
          <>
            {castList.map((c) => {
              const score = trustScores[c.id] ?? c.defaultTrust;
              return (
                <div
                  key={c.id}
                  className="rounded border border-outline-variant bg-surface-container-high p-2.5 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-title text-label-sm text-on-surface">{c.name}</span>
                    <span className="font-mono text-[11px] text-secondary">Trust {score}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-surface-container-lowest overflow-hidden">
                    <div
                      className="h-full bg-secondary transition-transform origin-left"
                      style={{ transform: `scaleX(${Math.max(0.04, Math.min(1, score / 100))})` }}
                    />
                  </div>
                  <span className="font-label text-[10px] text-primary uppercase">{c.role}</span>
                  <p className="font-body text-[11px] text-on-surface-variant leading-snug">
                    {c.backstory}
                  </p>
                </div>
              );
            })}
          </>
        )}

        {tab === 'STORY' && (
          <>
            <div className="font-label text-[10px] uppercase tracking-wider text-secondary">
              Collected Evidence ({cluesCollected.length}/{EVIDENCE_CLUES.length})
            </div>
            {EVIDENCE_CLUES.map((clue) => {
              const found = cluesCollected.includes(clue.id);
              return (
                <div
                  key={clue.id}
                  className={`rounded border p-2 ${
                    found
                      ? 'border-secondary bg-secondary-container/25'
                      : 'border-outline-variant bg-surface-container-low opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={found ? 'text-secondary font-title' : 'text-on-surface-variant'}>
                      {found ? '✓ ' : '○ '}
                      {clue.title}
                    </span>
                    <span className="font-mono text-[10px] text-outline">{clue.locationLabel}</span>
                  </div>
                  {found && (
                    <p className="font-body text-[11px] text-on-surface mt-1 leading-snug">
                      {clue.summary}
                    </p>
                  )}
                </div>
              );
            })}

            <div className="font-label text-[10px] uppercase tracking-wider text-primary mt-2">
              The Last Signal · Chapters 1–10
            </div>
            {STORY_CHAPTERS.map((ch) => {
              const done = storyChaptersDone.includes(ch.id);
              return (
                <div
                  key={ch.id}
                  className={`rounded border p-2 ${
                    done
                      ? 'border-primary bg-primary-container/20'
                      : ch.playable
                      ? 'border-outline bg-surface-container-high'
                      : 'border-outline-variant/60 bg-surface-container-lowest opacity-70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-title text-on-surface">
                      {done ? '✓ ' : ''}Ch {ch.number}: {ch.title}
                    </span>
                    <span className="font-mono text-[9px] uppercase text-primary">
                      {ch.playable ? ch.category : 'Planned'}
                    </span>
                  </div>
                  <p className="font-body text-[11px] text-on-surface-variant mt-0.5 leading-snug">
                    {ch.objective}
                  </p>
                </div>
              );
            })}
          </>
        )}

        {tab === 'SYS' && (
          <>
            <div className="font-label text-[10px] uppercase tracking-wider text-primary">
              Weather & Atmosphere
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {WEATHER_MODES.map((w) => (
                <button
                  key={w.mode}
                  type="button"
                  onClick={() => onSelectWeather(w.mode)}
                  className={`py-1.5 px-1 rounded border text-[11px] font-label cursor-pointer transition-colors ${
                    weatherMode === w.mode
                      ? 'bg-primary-container text-on-primary-container border-primary'
                      : 'bg-surface-container-high text-on-surface border-outline-variant hover:border-outline'
                  }`}
                >
                  {w.short}
                </button>
              ))}
            </div>

            <div className="font-label text-[10px] uppercase tracking-wider text-error mt-2">
              Sabotage Simulator (Repaired: {repairedCount})
            </div>
            {sabotageLabel ? (
              <button
                type="button"
                onClick={() => onTriggerSabotage()}
                className="w-full py-2 rounded border border-error bg-error-container text-on-error-container font-label text-label-sm cursor-pointer"
              >
                Repair Active: {sabotageLabel}
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-1.5">
                {SABOTAGE_EVENTS.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => onTriggerSabotage(ev.id)}
                    className="py-1.5 px-2 rounded border border-outline-variant bg-surface-container-high hover:border-error text-[11px] font-label text-on-surface cursor-pointer text-left truncate"
                  >
                    {ev.shortLabel}
                  </button>
                ))}
              </div>
            )}

            <div className="font-label text-[10px] uppercase tracking-wider text-secondary mt-2">
              Graphics Quality Preset
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(['LOW', 'MEDIUM', 'HIGH'] as GraphicsQuality[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onSelectQuality(q)}
                  className={`py-1.5 rounded border text-[11px] font-label cursor-pointer ${
                    graphicsQuality === q
                      ? 'bg-secondary-container text-on-secondary-container border-secondary'
                      : 'bg-surface-container-high text-on-surface border-outline-variant'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="font-label text-[10px] uppercase tracking-wider text-primary mt-2">
              Story Save / Load
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onSaveStory}
                className="py-2 rounded border border-primary bg-surface-container-high hover:bg-primary-container hover:text-on-primary-container font-label text-label-sm text-primary cursor-pointer transition-colors"
              >
                Save Progress
              </button>
              <button
                type="button"
                onClick={onLoadStory}
                className="py-2 rounded border border-secondary bg-surface-container-high hover:bg-secondary-container hover:text-on-secondary-container font-label text-label-sm text-secondary cursor-pointer transition-colors"
              >
                Load Save
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
