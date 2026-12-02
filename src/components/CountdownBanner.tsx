import React, { useEffect, useState } from 'react';
import { CalendarHeart } from 'lucide-react';
import { getCountdownParts } from '../utils/dateLogic';
import { CardCelestialSparkle } from './CelestialAccents';

interface CountdownBannerProps {
  targetDate: Date;
}

export const CountdownBanner: React.FC<CountdownBannerProps> = ({ targetDate }) => {
  const [parts, setParts] = useState(() => getCountdownParts(targetDate));

  useEffect(() => {
    const id = window.setInterval(() => {
      setParts(getCountdownParts(targetDate));
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetDate]);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section
      aria-label="Cuenta regresiva hacia el 1 de diciembre"
      className="relative overflow-hidden rounded-3xl border border-[#C69C4A]/45 bg-[#FFFEFA] p-5 shadow-xs sm:p-7"
    >
      <CardCelestialSparkle
        variant="wine"
        className="pointer-events-none absolute left-2 top-2 h-14 w-16 opacity-55"
      />
      <CardCelestialSparkle
        variant="forest"
        className="pointer-events-none absolute bottom-2 right-2 h-14 w-16 -scale-x-100 opacity-55"
      />
      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="flex items-center gap-2 text-xs font-medium text-[#1E4332]">
          <CalendarHeart className="h-4 w-4 text-[#C69C4A]" aria-hidden="true" />
          <span>Cuenta regresiva hacia el 1 de diciembre</span>
        </div>

        <h2 className="font-display mt-2 text-2xl font-semibold text-[#7A1E2E] text-balance sm:text-3xl">
          Falta muy poco para abrir la primera puerta
        </h2>

        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#6C5B53] sm:text-sm">
          Cada sorpresa se desbloqueará automáticamente en su día correspondiente de diciembre.
        </p>

        <div className="mt-5 grid w-full max-w-md grid-cols-4 gap-2.5 sm:gap-3">
          {[
            { label: 'Días', value: pad(parts.days) },
            { label: 'Horas', value: pad(parts.hours) },
            { label: 'Min', value: pad(parts.minutes) },
            { label: 'Seg', value: pad(parts.seconds) },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-[#C69C4A]/30 bg-[#FAF6F0] px-2 py-3"
            >
              <div className="font-display text-3xl font-semibold text-[#7A1E2E] tabular-nums sm:text-4xl">
                {item.value}
              </div>
              <div className="mt-0.5 text-[11px] font-medium text-[#6C5B53]">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
