import { FormEvent, useState } from 'react';
import { CHEAT_CODES } from '../data/vetriNagar';

interface CheatModalProps {
  open: boolean;
  onApply: (code: string) => boolean;
  onClose: () => void;
}

export function CheatModal({ open, onApply, onClose }: CheatModalProps) {
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!open) return null;

  const submitCode = (raw: string) => {
    const code = raw.trim().toUpperCase();
    if (!code) return;
    const ok = onApply(code);
    setFeedback(ok ? `Activated: ${code}` : `Unknown code: ${code}`);
    if (ok) setInput('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitCode(input);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dim/90 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Cheat Codes Console"
    >
      <div className="w-full max-w-lg rounded-md bg-surface-container border border-secondary overflow-hidden flex flex-col max-h-[88vh]">
        <div className="flex items-center justify-between px-5 py-3 bg-surface-container-lowest border-b border-outline-variant">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-secondary text-title-lg" aria-hidden="true">
              terminal
            </span>
            <h2 className="font-display text-title-lg text-on-surface leading-none">
              Cheat Code Console
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded bg-surface-container-high border border-outline text-label-sm font-label text-on-surface cursor-pointer hover:bg-surface-bright"
          >
            Close [K]
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 flex gap-2 border-b border-outline-variant">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value.toUpperCase())}
            placeholder="Enter code (e.g. STARMAN)"
            className="flex-1 px-3 py-2 rounded bg-surface-container-lowest border border-outline text-on-surface font-mono text-mono-md uppercase focus:outline-none focus:border-primary"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded bg-primary-container text-on-primary-container border border-primary font-label text-label-sm uppercase cursor-pointer hover:bg-primary"
          >
            Activate
          </button>
        </form>

        {feedback && (
          <div className="px-4 py-2 text-[12px] font-mono text-primary bg-surface-container-lowest border-b border-outline-variant">
            {feedback}
          </div>
        )}

        <div className="p-4 grid grid-cols-2 gap-2 overflow-auto">
          {CHEAT_CODES.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => submitCode(c.code)}
              className="p-2.5 rounded bg-surface-container-low border border-outline-variant hover:border-secondary text-left cursor-pointer transition-colors"
            >
              <div className="font-mono text-mono-sm text-primary font-bold">{c.code}</div>
              <div className="font-body text-[11px] text-on-surface-variant">{c.desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
