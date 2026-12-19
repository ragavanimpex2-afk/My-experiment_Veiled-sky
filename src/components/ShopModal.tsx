import { SHOP_ITEMS, ShopItem } from '../data/vetriNagar';

interface ShopModalProps {
  open: boolean;
  cash: number;
  hp: number;
  armor: number;
  ammo: number;
  inVehicle: boolean;
  onBuy: (itemId: ShopItem['id']) => void;
  onClose: () => void;
}

export function ShopModal({
  open,
  cash,
  hp,
  armor,
  ammo,
  inVehicle,
  onBuy,
  onClose,
}: ShopModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dim/90 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Star Armory & General Shop"
    >
      <div className="w-full max-w-2xl rounded-md bg-surface-container border border-primary overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between px-5 py-3.5 bg-surface-container-lowest border-b border-outline-variant">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-headline-md" aria-hidden="true">
              storefront
            </span>
            <div>
              <h2 className="font-display text-title-lg text-on-surface leading-none">
                Star Armory &amp; Custom Shop
              </h2>
              <p className="font-body text-[12px] text-on-surface-variant mt-0.5">
                HP {hp}% · Armor {armor}% · Ammo {ammo} {inVehicle ? '· Vehicle Ready' : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded bg-primary-container text-on-primary-container font-mono text-mono-md font-bold border border-primary">
              ₹{cash.toLocaleString()}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded bg-surface-container-high border border-outline text-label-sm font-label text-on-surface cursor-pointer hover:bg-surface-bright"
            >
              Close [B]
            </button>
          </div>
        </div>

        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-auto">
          {SHOP_ITEMS.map((item) => {
            const affordable = cash >= item.price;
            return (
              <button
                key={item.id}
                type="button"
                disabled={!affordable}
                onClick={() => onBuy(item.id)}
                className={`flex items-center justify-between gap-3 p-3 rounded border text-left transition-colors ${
                  affordable
                    ? 'bg-surface-container-low border-outline-variant hover:border-primary hover:bg-surface-container-high cursor-pointer'
                    : 'bg-surface-container-lowest border-outline-variant/40 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="material-symbols-outlined text-secondary text-title-lg shrink-0" aria-hidden="true">
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="font-label text-label-md text-on-surface truncate">
                      {item.label}
                    </div>
                    <div className="font-body text-[11px] text-on-surface-variant truncate">
                      {item.desc}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-mono-sm text-primary font-bold shrink-0">
                  ₹{item.price}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
