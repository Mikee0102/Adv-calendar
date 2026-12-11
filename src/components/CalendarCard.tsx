import React from 'react';
import {
  Camera,
  Check,
  Gift,
  Heart,
  Lock,
  Music,
  Sparkles,
  Ticket,
  Video,
} from 'lucide-react';
import { DiaCalendario } from '../data/calendario';
import { CardCelestialSparkle } from './CelestialAccents';

interface CalendarCardProps {
  item: DiaCalendario;
  unlocked: boolean;
  isOpened: boolean;
  isRedeemed: boolean;
  isToday: boolean;
  reaction?: string;
  onSelect: (item: DiaCalendario) => void;
}

function getGridSpanClass(item: DiaCalendario): string {
  if (item.dia === 1) {
    return 'col-span-2 md:col-span-4 lg:col-span-6';
  }
  if (item.dia === 12) {
    return 'col-span-1 md:col-span-2 lg:col-span-2';
  }
  if (item.dia === 13) {
    return 'col-span-1 md:col-span-2 lg:col-span-2';
  }
  if (item.dia === 24 || item.dia === 25) {
    return 'col-span-2 md:col-span-2 lg:col-span-3';
  }
  if (item.dia === 30) {
    return 'col-span-2 md:col-span-2 lg:col-span-2';
  }
  if (item.dia === 31) {
    return 'col-span-2 md:col-span-2 lg:col-span-6';
  }
  return 'col-span-1';
}

function InteractionIcon({
  interaccion,
  hasVideo,
  className,
}: {
  interaccion: DiaCalendario['interaccion'];
  hasVideo?: boolean;
  className?: string;
}) {
  switch (interaccion) {
    case 'mensaje':
      return hasVideo ? (
        <Video className={className} aria-hidden="true" />
      ) : (
        <Camera className={className} aria-hidden="true" />
      );
    case 'cupon':
      return <Ticket className={className} aria-hidden="true" />;
    case 'rasca_gana':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'musica':
      return <Music className={className} aria-hidden="true" />;
    case 'regalo_fisico':
      return <Gift className={className} aria-hidden="true" />;
  }
}

export const CalendarCard: React.FC<CalendarCardProps> = ({
  item,
  unlocked,
  isOpened,
  isRedeemed,
  isToday,
  reaction,
  onSelect,
}) => {
  const spanClass = getGridSpanClass(item);
  const isMesversario = item.categoriaEspecial === 'mesversario';
  const isEvento = item.categoriaEspecial === 'evento';
  const isRegalo = item.categoriaEspecial === 'regalo' || item.interaccion === 'regalo_fisico';
  const dayLabel = String(item.dia).padStart(2, '0');

  const handleClick = () => {
    if (!unlocked) return;
    onSelect(item);
  };

  // Estilos base por categoría especial
  let surfaceStyle =
    'border-[#C69C4A]/30 bg-[#FFFEFA] text-[#241916] hover:border-[#7A1E2E]/45';
  if (!unlocked) {
    surfaceStyle =
      'border-[#C69C4A]/20 bg-[#F4EDE2]/85 text-[#6C5B53] cursor-not-allowed';
  } else if (isMesversario) {
    surfaceStyle =
      'border-2 border-[#C69C4A] bg-gradient-to-br from-[#FFFEFA] via-[#FAF3E6] to-[#F3E5CA] text-[#241916] shadow-sm hover:border-[#B68934]';
  } else if (isEvento) {
    surfaceStyle =
      item.dia === 24 || item.dia === 31
        ? 'border-[#7A1E2E]/45 bg-gradient-to-br from-[#7A1E2E] to-[#5C1320] text-[#FAF6F0] shadow-sm hover:brightness-105'
        : 'border-[#1E4332]/40 bg-gradient-to-br from-[#1E4332] to-[#153124] text-[#FAF6F0] shadow-sm hover:brightness-105';
  } else if (isRegalo) {
    surfaceStyle =
      'border-[#C69C4A]/65 bg-gradient-to-br from-[#FFFDF7] to-[#F6EBD6] text-[#241916] gift-shimmer hover:border-[#C69C4A]';
  } else if (isOpened) {
    surfaceStyle =
      'border-[#1E4332]/30 bg-[#F8F5EE] text-[#241916] hover:border-[#1E4332]/55';
  }

  const isDarkEventCard = unlocked && isEvento;

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={!unlocked}
      aria-disabled={!unlocked}
      aria-label={
        unlocked
          ? `Día ${item.dia} de diciembre: ${item.titulo}${isOpened ? ' (abierto)' : ''}`
          : `Día ${item.dia} de diciembre, bloqueado hasta su fecha`
      }
      className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7A1E2E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF6F0] ${
        unlocked ? 'active:scale-[0.98]' : 'opacity-85'
      } ${
        isMesversario || isEvento ? 'min-h-[136px] sm:min-h-[144px]' : 'min-h-[124px]'
      } ${spanClass} ${surfaceStyle}`}
    >
      <CardCelestialSparkle
        variant={
          !unlocked
            ? 'gold'
            : isDarkEventCard
              ? 'light'
              : isMesversario || isRegalo
                ? 'wine'
                : 'forest'
        }
        className={`pointer-events-none absolute -bottom-1 right-1 ${
          isMesversario || isEvento ? 'h-14 w-16 opacity-75' : 'h-11 w-14 opacity-55'
        } ${!unlocked ? 'opacity-30' : ''}`}
      />
      {/* Fila superior: etiqueta o número + estado */}
      <div className="flex w-full items-start justify-between gap-2">
        <div className="flex flex-col">
          {item.etiquetaEspecial ? (
            <span
              className={`text-[11px] font-semibold tracking-wide ${
                isDarkEventCard
                  ? 'text-[#D9B462]'
                  : isMesversario
                    ? 'text-[#8F651A]'
                    : 'text-[#7A1E2E]'
              }`}
            >
              {item.etiquetaEspecial}
            </span>
          ) : (
            <span
              className={`text-[11px] font-medium ${
                isDarkEventCard ? 'text-[#FAF6F0]/75' : 'text-[#6C5B53]'
              }`}
            >
              Dic
            </span>
          )}

          <span
            className={`font-display mt-0.5 text-3xl font-semibold leading-none tabular-nums sm:text-4xl ${
              !unlocked
                ? 'text-[#6C5B53]/75'
                : isDarkEventCard
                  ? 'text-[#FAF6F0]'
                  : isMesversario
                    ? 'text-[#7A1E2E]'
                    : 'text-[#241916]'
            }`}
          >
            {dayLabel}
          </span>
        </div>

        {/* Ícono de estado / tipo + insignia de reacción en esquina superior derecha */}
        <div className="relative shrink-0">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full ${
              !unlocked
                ? 'bg-[#E8DFD1] text-[#6C5B53]'
                : isDarkEventCard
                  ? 'bg-[#FAF6F0]/15 text-[#D9B462]'
                  : isMesversario
                    ? 'bg-[#C69C4A]/20 text-[#7A1E2E]'
                    : isRegalo
                      ? 'bg-[#7A1E2E]/10 text-[#7A1E2E]'
                      : isOpened
                        ? 'bg-[#1E4332]/12 text-[#1E4332]'
                        : 'bg-[#7A1E2E]/8 text-[#7A1E2E]'
            }`}
          >
            {!unlocked ? (
              <Lock className="h-4 w-4" aria-hidden="true" />
            ) : isMesversario ? (
              <Heart className="h-4 w-4 fill-[#7A1E2E]" aria-hidden="true" />
            ) : isRegalo ? (
              <Gift className="h-4 w-4" aria-hidden="true" />
            ) : (
              <InteractionIcon
                interaccion={item.interaccion}
                hasVideo={Boolean(item.video)}
                className="h-4 w-4"
              />
            )}
          </div>

          {unlocked && reaction && (
            <span
              title={`Tu reacción: ${reaction}`}
              aria-label={`Reacción guardada: ${reaction}`}
              className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-[#C69C4A]/65 bg-[#FFFEFA] text-xs shadow-xs"
            >
              {reaction}
            </span>
          )}
        </div>
      </div>

      {/* Fila inferior: título / estado limpio sin píldoras */}
      <div className="mt-3 w-full">
        {!unlocked ? (
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-[#6C5B53]">
              {item.etiquetaEspecial ? item.etiquetaEspecial : 'Sorpresa guardada'}
            </span>
          </div>
        ) : (
          <div>
            <p
              className={`line-clamp-2 text-xs font-semibold leading-snug sm:text-sm ${
                isDarkEventCard ? 'text-[#FAF6F0]' : 'text-[#241916]'
              }`}
            >
              {isOpened || isMesversario || isEvento || isRegalo
                ? item.titulo
                : 'Toca para abrir'}
            </p>

            <div
              className={`mt-1.5 flex items-center gap-1.5 text-[11px] font-medium ${
                isDarkEventCard ? 'text-[#FAF6F0]/80' : 'text-[#6C5B53]'
              }`}
            >
              {isToday && !isOpened && (
                <span className={isDarkEventCard ? 'text-[#D9B462]' : 'text-[#7A1E2E]'}>
                  Disponible hoy
                </span>
              )}
              {isOpened && (
                <>
                  <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{isRedeemed ? 'Canjeado' : 'Abierto'}</span>
                </>
              )}
              {!isToday && !isOpened && (
                <span>Disponible</span>
              )}
            </div>
          </div>
        )}
      </div>
    </button>
  );
};
