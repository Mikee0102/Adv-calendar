import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle2,
  Compass,
  ExternalLink,
  Gift,
  Heart,
  ImageOff,
  MessageCircle,
  Music,
  Pencil,
  Save,
  Ticket,
  X,
} from 'lucide-react';
import { CONFIG_CALENDARIO, DiaCalendario, NotaDia } from '../data/calendario';
import { CardCelestialSparkle } from './CelestialAccents';
import { ScratchCardView } from './interactions/ScratchCardView';

const REACTION_EMOJIS = ['💜', '🥺', '😍', '😂', '🔥', '🎟️'] as const;

interface DayModalProps {
  item: DiaCalendario | null;
  isRedeemed: boolean;
  reaction?: string;
  savedNote?: NotaDia;
  onRedeemCoupon: (dia: number) => void;
  onSelectReaction: (dia: number, emoji: string) => void;
  onSaveNote: (dia: number, texto: string) => void;
  onClose: () => void;
}

export const DayModal: React.FC<DayModalProps> = ({
  item,
  isRedeemed,
  reaction,
  savedNote,
  onRedeemCoupon,
  onSelectReaction,
  onSaveNote,
  onClose,
}) => {
  const [imgError, setImgError] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [showExtraClue, setShowExtraClue] = useState(false);
  const [noteDraft, setNoteDraft] = useState('');
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [noteSavedToast, setNoteSavedToast] = useState(false);

  useEffect(() => {
    setImgError(false);
    setVideoError(false);
    setShowExtraClue(false);
    setNoteDraft(savedNote?.texto ?? '');
    setIsEditingNote(!savedNote?.texto);
    setNoteSavedToast(false);
  }, [item?.dia, savedNote?.texto]);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const handleRedeem = () => {
    if (isRedeemed) return;
    onRedeemCoupon(item.dia);
    confetti({
      particleCount: 55,
      spread: 65,
      origin: { y: 0.65 },
      colors: ['#7A1E2E', '#C69C4A', '#1E4332', '#FAF6F0'],
    });
  };

  const buildWhatsAppHref = () => {
    const text =
      item.mensajeWhatsapp ||
      `¡Hola amor! Acabo de canjear el cupón del Día ${item.dia}: ${item.titulo}.`;
    const phone = CONFIG_CALENDARIO.whatsappNumero.replace(/\D/g, '');
    return phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  const handleSaveDiaryNote = () => {
    const trimmed = noteDraft.trim();
    if (!trimmed) return;
    onSaveNote(item.dia, trimmed);
    setIsEditingNote(false);
    setNoteSavedToast(true);
    window.setTimeout(() => setNoteSavedToast(false), 2200);
  };

  const buildReactionWhatsAppHref = () => {
    const currentNote = (isEditingNote ? noteDraft.trim() : savedNote?.texto || noteDraft.trim()) || 'Sin nota';
    const currentReaction = reaction || 'Sin reacción';
    const text = `Día ${item.dia} del calendario ✨ | Mi reacción: ${currentReaction} | Nota: ${currentNote}`;
    const phone = CONFIG_CALENDARIO.whatsappNumero.replace(/\D/g, '');
    return phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#241916]/60 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-day-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-[#C69C4A]/35 bg-[#FAF6F0] shadow-2xl sm:rounded-3xl"
      >
        {/* Barra superior de arrastre + cierre */}
        <div className="flex items-center justify-between border-b border-[#C69C4A]/20 px-6 pb-3 pt-4">
          <div className="flex items-center gap-2 text-xs font-medium text-[#6C5B53]">
            <span>{item.dia} de diciembre</span>
            {item.etiquetaEspecial && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#7A1E2E]">{item.etiquetaEspecial}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="flex min-h-[44px] min-w-[44px] -mr-2 items-center justify-center rounded-full text-[#6C5B53] transition-colors hover:bg-[#F1E9DC] hover:text-[#241916]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Contenido con scroll */}
        <div className="relative overflow-y-auto px-6 py-6 pb-safe">
          <CardCelestialSparkle
            variant="wine"
            className="pointer-events-none absolute right-4 top-3 h-14 w-16 opacity-65"
          />
          <h2
            id="modal-day-title"
            className="font-display pr-14 text-3xl font-semibold leading-tight text-[#7A1E2E] text-balance"
          >
            {item.titulo}
          </h2>
          <p className="mt-1 text-sm text-[#6C5B53]">{item.subtitulo}</p>

          <div className="mt-6">
            {/* 1. MENSAJE: Polaroid + Carta */}
            {item.interaccion === 'mensaje' && (
              <div className="space-y-6">
                <figure className="mx-auto max-w-[340px] -rotate-1 rounded-sm border border-[#E5DBC9] bg-[#FFFEFA] p-3 pb-5 shadow-md">
                  {item.video && !videoError ? (
                    <div className="w-full overflow-hidden bg-[#241916]">
                      <video
                        key={item.video}
                        src={item.video}
                        controls
                        playsInline
                        preload="metadata"
                        onError={() => setVideoError(true)}
                        className="max-h-[360px] w-full object-contain"
                      >
                        Tu navegador no soporta la reproducción de video.
                      </video>
                    </div>
                  ) : (
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#F1E9DC]">
                      {item.foto && !imgError ? (
                        <img
                          src={item.foto}
                          alt={item.pieFoto || item.titulo}
                          referrerPolicy="no-referrer"
                          onError={() => setImgError(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F1E9DC] to-[#E6D9C5] p-4 text-center text-[#6C5B53]">
                          <ImageOff className="h-6 w-6 opacity-60" aria-hidden="true" />
                          <span className="font-display text-base italic">
                            {item.pieFoto || 'Recuerdo de diciembre'}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                  <figcaption className="font-display mt-3 text-center text-lg italic text-[#241916]">
                    {item.pieFoto || item.titulo}
                  </figcaption>
                </figure>

                {item.carta && (
                  <div className="rounded-2xl border border-[#C69C4A]/30 bg-[#FFFEFA] p-5">
                    <p className="text-[15px] leading-relaxed text-[#241916]">
                      {item.carta}
                    </p>
                    <div className="mt-4 flex items-center justify-end gap-1.5 font-display text-lg italic text-[#7A1E2E]">
                      <Heart className="h-3.5 w-3.5 fill-[#7A1E2E]" aria-hidden="true" />
                      <span>{CONFIG_CALENDARIO.nombreRemitente}</span>
                    </div>
                  </div>
                )}

                {item.enlaceEspecial && /^https?:\/\//i.test(item.enlaceEspecial) && (
                  <div className="gift-shimmer rounded-3xl border-2 border-[#C69C4A] bg-gradient-to-br from-[#FFFEFA] via-[#FAF3E6] to-[#F3E5CA] p-5 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#7A1E2E] text-[#D9B462]">
                        <Gift className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold tracking-wide text-[#8F651A] uppercase">
                          Último regalo
                        </p>
                        <p className="text-sm leading-snug text-[#241916]">
                          {item.enlaceEspecialDescripcion || 'Hay una sorpresa final esperándote.'}
                        </p>
                      </div>
                    </div>

                    <a
                      href={item.enlaceEspecial}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#7A1E2E] px-6 py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#5C1320] active:scale-[0.99]"
                    >
                      <span>{item.enlaceEspecialTexto || 'Abrir regalo'}</span>
                      <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* 2. CUPÓN: Boleto canjeable + sello CANJEADO + WhatsApp */}
            {item.interaccion === 'cupon' && (
              <div className="space-y-5">
                <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-[#C69C4A] bg-[#FFFEFA] p-6">
                  {/* Muescas laterales estilo boleto */}
                  <span
                    aria-hidden="true"
                    className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border border-[#C69C4A]/40 bg-[#FAF6F0]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full border border-[#C69C4A]/40 bg-[#FAF6F0]"
                  />

                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#6C5B53]">
                    <span className="inline-flex items-center gap-1.5 text-[#1E4332]">
                      <Ticket className="h-4 w-4 text-[#C69C4A]" aria-hidden="true" />
                      <span>Cupón especial</span>
                    </span>
                    {item.codigoCupon && (
                      <span className="font-mono text-[11px] tracking-wider text-[#6C5B53] tabular-nums">
                        {item.codigoCupon}
                      </span>
                    )}
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#241916]">
                    {item.descripcionCupon}
                  </p>

                  {item.validezCupon && (
                    <p className="mt-3 text-xs text-[#6C5B53]">{item.validezCupon}</p>
                  )}

                  {/* Sello de CANJEADO */}
                  {isRedeemed && (
                    <div className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2">
                      <div className="animate-stamp rounded-lg border-[3px] border-[#7A1E2E] bg-[#FAF6F0]/90 px-3.5 py-1.5 text-center shadow-sm">
                        <span className="block text-sm font-bold tracking-[0.2em] text-[#7A1E2E]">
                          CANJEADO
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {!isRedeemed ? (
                  <button
                    type="button"
                    onClick={handleRedeem}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#7A1E2E] px-6 py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#5C1320] active:scale-[0.99]"
                  >
                    <Ticket className="h-4 w-4" aria-hidden="true" />
                    <span>Canjear cupón</span>
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-center gap-2 text-xs font-medium text-[#1E4332]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Este cupón ya quedó sellado para ti</span>
                    </div>

                    <a
                      href={buildWhatsAppHref()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#1E4332] px-6 py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#153124] active:scale-[0.99]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Avisar por WhatsApp</span>
                    </a>
                    <p className="text-center text-[11px] text-[#6C5B53] tabular-nums">
                      Mensaje precargado para +52 241 178 9123
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* 3. RASCA Y GANA: Lienzo dorado interactivo */}
            {item.interaccion === 'rasca_gana' && (
              <ScratchCardView
                premio={item.premioRasca || item.titulo}
                detalle={item.detalleRasca}
              />
            )}

            {/* 4. MÚSICA: Reproductor + Letra destacada + Link Spotify/YouTube */}
            {item.interaccion === 'musica' && (
              <div className="space-y-5">
                <div className="rounded-3xl bg-[#1E4332] p-6 text-[#FAF6F0] shadow-sm">
                  <div className="flex items-center gap-4">
                    {/* Vinilo animado */}
                    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-[#D9B462]/40 bg-[#13291E] shadow-inner animate-vinyl">
                      <div className="h-14 w-14 rounded-full border border-[#FAF6F0]/10" />
                      <div className="absolute flex h-7 w-7 items-center justify-center rounded-full bg-[#7A1E2E] text-[#D9B462]">
                        <Music className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium tracking-wider text-[#D9B462] uppercase">
                        Canción del día
                      </p>
                      <h3 className="font-display mt-0.5 truncate text-2xl font-semibold text-[#FAF6F0]">
                        {item.cancionTitulo}
                      </h3>
                      <p className="truncate text-sm text-[#FAF6F0]/80">{item.cancionArtista}</p>
                    </div>
                  </div>

                  {item.letraDestacada && (
                    <blockquote className="mt-5 border-t border-[#FAF6F0]/15 pt-4 font-display text-xl italic leading-relaxed text-[#FAF6F0]/95">
                      {item.letraDestacada}
                    </blockquote>
                  )}
                </div>

                {item.enlaceMusica && (
                  <a
                    href={item.enlaceMusica}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#7A1E2E] px-6 py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#5C1320] active:scale-[0.99]"
                  >
                    <span>Escuchar en {item.plataformaMusica || 'Spotify'}</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}

            {/* 5. REGALO FÍSICO: Búsqueda del tesoro con efecto brillante */}
            {item.interaccion === 'regalo_fisico' && (
              <div className="space-y-4">
                <div className="gift-shimmer rounded-3xl border-2 border-[#C69C4A] bg-gradient-to-br from-[#FFFEFA] via-[#FAF3E6] to-[#F3E5CA] p-6 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#7A1E2E] text-[#D9B462]">
                      <Gift className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-[#8F651A] uppercase">
                        Búsqueda del tesoro
                      </p>
                      <p className="text-sm font-medium text-[#241916]">
                        Hay un detalle físico esperándote
                      </p>
                    </div>
                  </div>

                  <p className="mt-5 text-[15px] leading-relaxed text-[#241916]">
                    {item.pistaUbicacion}
                  </p>

                  {item.pistaExtra && (
                    <div className="mt-5 border-t border-[#C69C4A]/30 pt-4">
                      {!showExtraClue ? (
                        <button
                          type="button"
                          onClick={() => setShowExtraClue(true)}
                          className="inline-flex min-h-[44px] items-center gap-2 text-xs font-semibold text-[#7A1E2E] hover:underline"
                        >
                          <Compass className="h-4 w-4" aria-hidden="true" />
                          <span>¿Necesitas una pista extra?</span>
                        </button>
                      ) : (
                        <p className="text-sm italic leading-relaxed text-[#6C5B53]">
                          {item.pistaExtra}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 2. REACCIONES RÁPIDAS Y 3. BITÁCORA PERSONAL */}
          <div className="mt-7 space-y-5 border-t border-[#C69C4A]/25 pt-6">
            {/* Reacciones rápidas */}
            <div>
              <h3 className="text-xs font-semibold tracking-wide text-[#1E4332] uppercase">
                Mi reacción del día
              </h3>
              <div className="mt-3 grid grid-cols-6 gap-2">
                {REACTION_EMOJIS.map((emoji) => {
                  const selected = reaction === emoji;
                  return (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => onSelectReaction(item.dia, emoji)}
                      aria-pressed={selected}
                      aria-label={`Reaccionar con ${emoji}`}
                      className={`flex min-h-[46px] items-center justify-center rounded-2xl border text-xl transition-all duration-150 active:scale-95 ${
                        selected
                          ? 'scale-105 border-[#7A1E2E] bg-[#7A1E2E]/10 shadow-xs ring-2 ring-[#7A1E2E]/25'
                          : 'border-[#C69C4A]/35 bg-[#FFFEFA] hover:border-[#C69C4A] hover:bg-[#FAF3E6]'
                      }`}
                    >
                      <span>{emoji}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bitácora / Nota adhesiva */}
            <div className="rounded-2xl border border-[#C69C4A]/45 bg-[#FFFDF4] p-4 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-semibold text-[#7A1E2E]">
                  Mi nota de hoy
                </h3>
                {savedNote && !isEditingNote && (
                  <button
                    type="button"
                    onClick={() => {
                      setNoteDraft(savedNote.texto);
                      setIsEditingNote(true);
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-[#7A1E2E] hover:bg-[#7A1E2E]/10"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Editar</span>
                  </button>
                )}
              </div>

              {savedNote && !isEditingNote ? (
                <div className="mt-2.5 space-y-2">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#241916]">
                    {savedNote.texto}
                  </p>
                  <p className="text-[11px] font-medium text-[#6C5B53]">
                    Guardado el {savedNote.fecha}
                  </p>
                </div>
              ) : (
                <div className="mt-2.5">
                  <textarea
                    rows={3}
                    maxLength={2000}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Escribe aquí lo que sentiste o pensaste hoy..."
                    className="w-full resize-none rounded-xl border border-[#C69C4A]/40 bg-[#FAF6F0] p-3 text-sm leading-relaxed text-[#241916] placeholder:text-[#6C5B53]/65 focus:border-[#7A1E2E] focus:outline-none focus:ring-2 focus:ring-[#7A1E2E]/15"
                  />
                </div>
              )}

              {noteSavedToast && (
                <p role="status" className="mt-2 text-xs font-medium text-[#1E4332]">
                  Nota guardada en tu diario local.
                </p>
              )}

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                {(isEditingNote || !savedNote) && (
                  <button
                    type="button"
                    onClick={handleSaveDiaryNote}
                    disabled={!noteDraft.trim()}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7A1E2E] px-4 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#5C1320] disabled:opacity-50"
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Guardar nota</span>
                  </button>
                )}

                <a
                  href={buildReactionWhatsAppHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    if (isEditingNote && noteDraft.trim()) {
                      onSaveNote(item.dia, noteDraft.trim());
                      setIsEditingNote(false);
                    }
                  }}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#1E4332]/35 bg-[#1E4332] px-4 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#153124] active:scale-[0.98]"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Enviarte mi reacción por WhatsApp 💌</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
