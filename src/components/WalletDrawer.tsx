import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Gift,
  MessageCircle,
  Sparkles,
  Ticket,
  X,
} from 'lucide-react';
import { CONFIG_CALENDARIO, DiaCalendario } from '../data/calendario';

interface WalletDrawerProps {
  isOpen: boolean;
  items: DiaCalendario[];
  redeemedCoupons: number[];
  redeemedDates: Record<number, string>;
  onRedeem: (dia: number) => void;
  onOpenDay: (item: DiaCalendario) => void;
  onClose: () => void;
}

function getRewardDescription(item: DiaCalendario): string {
  if (item.interaccion === 'cupon') {
    return item.descripcionCupon || item.subtitulo;
  }
  if (item.interaccion === 'rasca_gana') {
    return item.premioRasca
      ? `${item.premioRasca}${item.detalleRasca ? ` · ${item.detalleRasca}` : ''}`
      : item.subtitulo;
  }
  return item.pistaUbicacion || item.subtitulo;
}

function getRewardTypeLabel(item: DiaCalendario): string {
  if (item.interaccion === 'cupon') return 'Cupón';
  if (item.interaccion === 'rasca_gana') return 'Rasca y gana';
  return 'Regalo físico';
}

export const WalletDrawer: React.FC<WalletDrawerProps> = ({
  isOpen,
  items,
  redeemedCoupons,
  redeemedDates,
  onRedeem,
  onOpenDay,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'available' | 'redeemed'>('available');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const availableItems = items.filter((item) => !redeemedCoupons.includes(item.dia));
  const redeemedItems = items.filter((item) => redeemedCoupons.includes(item.dia));
  const visibleItems = activeTab === 'available' ? availableItems : redeemedItems;

  const buildWhatsAppHref = (item: DiaCalendario) => {
    const text =
      item.mensajeWhatsapp ||
      `¡Hola amor! Acabo de canjear el premio del Día ${item.dia}: ${item.titulo}.`;
    const phone = CONFIG_CALENDARIO.whatsappNumero.replace(/\D/g, '');
    return phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-[#241916]/60 backdrop-blur-sm sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wallet-drawer-title"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-3xl border-t border-[#C69C4A]/40 bg-[#FAF6F0] shadow-2xl sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:rounded-l-3xl sm:border-l sm:border-t-0"
      >
        {/* Cabecera */}
        <div className="border-b border-[#C69C4A]/25 px-5 pb-4 pt-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="wallet-drawer-title"
                className="font-display text-3xl font-semibold text-[#7A1E2E]"
              >
                Mis Vales 🎟️
              </h2>
              <p className="mt-0.5 text-xs text-[#6C5B53] tabular-nums">
                {items.length} {items.length === 1 ? 'premio ganado' : 'premios ganados'}
                <span className="mx-1.5" aria-hidden="true">·</span>
                {availableItems.length} por usar
                <span className="mx-1.5" aria-hidden="true">·</span>
                {redeemedItems.length} canjeados
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar billetera de vales"
              className="flex min-h-[44px] min-w-[44px] -mr-2 -mt-1 items-center justify-center rounded-full text-[#6C5B53] transition-colors hover:bg-[#F1E9DC] hover:text-[#241916]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Pestañas */}
          <div
            role="tablist"
            aria-label="Filtrar vales"
            className="mt-4 grid grid-cols-2 gap-1 rounded-2xl bg-[#EFE7D8] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'available'}
              onClick={() => setActiveTab('available')}
              className={`min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'available'
                  ? 'bg-[#FFFEFA] text-[#7A1E2E] shadow-xs'
                  : 'text-[#6C5B53] hover:text-[#241916]'
              }`}
            >
              Por usar ({availableItems.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'redeemed'}
              onClick={() => setActiveTab('redeemed')}
              className={`min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeTab === 'redeemed'
                  ? 'bg-[#FFFEFA] text-[#1E4332] shadow-xs'
                  : 'text-[#6C5B53] hover:text-[#241916]'
              }`}
            >
              Ya canjeados ({redeemedItems.length})
            </button>
          </div>
        </div>

        {/* Lista de boletos coleccionables */}
        <div className="flex-1 overflow-y-auto px-5 py-5 pb-safe">
          {visibleItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#C69C4A]/45 bg-[#FFFEFA] px-6 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FAF6F0] text-[#C69C4A]">
                {activeTab === 'available' ? (
                  <Ticket className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                )}
              </div>
              <p className="font-display mt-3 text-2xl font-semibold text-[#7A1E2E]">
                {activeTab === 'available'
                  ? 'No tienes vales pendientes'
                  : 'Aún no has canjeado vales'}
              </p>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#6C5B53]">
                {activeTab === 'available'
                  ? 'Cada cupón, rasca y gana o regalo físico que abras en diciembre aparecerá aquí para que lo uses cuando quieras.'
                  : 'Cuando marques un vale como canjeado, quedará guardado aquí junto con la fecha en que lo usaste.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleItems.map((item) => {
                const isRedeemed = redeemedCoupons.includes(item.dia);
                const redeemedDate = redeemedDates[item.dia];

                return (
                  <article
                    key={item.dia}
                    className="relative overflow-hidden rounded-2xl border-2 border-dashed border-[#C69C4A]/75 bg-[#FFFEFA] p-5 shadow-xs"
                  >
                    {/* Muescas laterales estilo boleto */}
                    <span
                      aria-hidden="true"
                      className="absolute -left-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border border-[#C69C4A]/45 bg-[#FAF6F0]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -right-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border border-[#C69C4A]/45 bg-[#FAF6F0]"
                    />

                    {/* Fila superior: Día · Tipo + Estado */}
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 font-medium text-[#6C5B53]">
                        {item.interaccion === 'cupon' ? (
                          <Ticket className="h-3.5 w-3.5 text-[#C69C4A]" aria-hidden="true" />
                        ) : item.interaccion === 'rasca_gana' ? (
                          <Sparkles className="h-3.5 w-3.5 text-[#C69C4A]" aria-hidden="true" />
                        ) : (
                          <Gift className="h-3.5 w-3.5 text-[#7A1E2E]" aria-hidden="true" />
                        )}
                        <span className="tabular-nums font-semibold text-[#241916]">
                          Día {String(item.dia).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{getRewardTypeLabel(item)}</span>
                      </div>

                      <span
                        className={`text-[11px] font-bold tracking-wider ${
                          isRedeemed ? 'text-[#7A1E2E]' : 'text-[#1E4332]'
                        }`}
                      >
                        {isRedeemed ? 'CANJEADO' : 'DISPONIBLE'}
                      </span>
                    </div>

                    {/* Título y descripción */}
                    <h3 className="font-display mt-2.5 text-xl font-semibold leading-snug text-[#7A1E2E]">
                      {item.titulo}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#6C5B53]">
                      {getRewardDescription(item)}
                    </p>

                    {isRedeemed && (
                      <p className="mt-2.5 text-[11px] font-medium text-[#1E4332]">
                        Usado el {redeemedDate || 'diciembre'}
                      </p>
                    )}

                    {/* Acciones */}
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#C69C4A]/20 pt-3">
                      {!isRedeemed ? (
                        <button
                          type="button"
                          onClick={() => onRedeem(item.dia)}
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7A1E2E] px-4 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#5C1320] active:scale-[0.98]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Marcar como canjeado</span>
                        </button>
                      ) : (
                        <a
                          href={buildWhatsAppHref(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1E4332] px-4 py-2 text-xs font-semibold text-[#FAF6F0] transition-colors hover:bg-[#153124] active:scale-[0.98]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Avisar por WhatsApp</span>
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenDay(item);
                        }}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#C69C4A]/45 bg-[#FAF6F0] px-3.5 py-2 text-xs font-medium text-[#241916] transition-colors hover:bg-[#F1E9DC]"
                      >
                        Ver día
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
