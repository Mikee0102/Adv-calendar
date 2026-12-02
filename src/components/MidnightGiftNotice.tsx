import React from 'react';
import { Gift, Sparkles, X } from 'lucide-react';
import { DiaCalendario } from '../data/calendario';
import { CardCelestialSparkle } from './CelestialAccents';

interface MidnightGiftNoticeProps {
  dayItem: DiaCalendario;
  onOpenGift: (item: DiaCalendario) => void;
  onDismiss: () => void;
}

export const MidnightGiftNotice: React.FC<MidnightGiftNoticeProps> = ({
  dayItem,
  onOpenGift,
  onDismiss,
}) => {
  return (
    <section
      role="status"
      aria-live="polite"
      className="relative mb-6 overflow-hidden rounded-3xl border border-[#C69C4A] bg-gradient-to-r from-[#FFFEFA] via-[#FAF3E6] to-[#F5E8CE] p-4 shadow-sm sm:p-5"
    >
      <CardCelestialSparkle
        variant="wine"
        className="pointer-events-none absolute bottom-1 right-3 h-14 w-16 opacity-65"
      />
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#7A1E2E] text-[#D9B462] shadow-xs">
            <Gift className="h-5 w-5" aria-hidden="true" />
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8F651A]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Después de medianoche · Nuevo regalo disponible</span>
            </div>
            <h2 className="font-display mt-0.5 text-2xl font-semibold leading-tight text-[#7A1E2E]">
              Ya puedes abrir el Día {dayItem.dia}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#6C5B53] sm:text-sm">
              “{dayItem.titulo}” te está esperando hoy en nuestro calendario.
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenGift(dayItem)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#7A1E2E] px-4 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#5C1320] active:scale-[0.98]"
              >
                <Gift className="h-4 w-4" aria-hidden="true" />
                <span>Abrir regalo del Día {dayItem.dia}</span>
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Cerrar aviso"
          className="flex min-h-[44px] min-w-[44px] -mr-1 -mt-1 shrink-0 items-center justify-center rounded-full text-[#6C5B53] transition-colors hover:bg-[#EBDCC3] hover:text-[#241916]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
};
