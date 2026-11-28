import React, { useState } from 'react';
import { Bell, BellOff, BellRing, X } from 'lucide-react';

interface NotificationButtonProps {
  isSupported: boolean;
  permission: NotificationPermission;
  onRequestPermission: () => Promise<NotificationPermission>;
}

export const NotificationButton: React.FC<NotificationButtonProps> = ({
  isSupported,
  permission,
  onRequestPermission,
}) => {
  const [showInfo, setShowInfo] = useState(false);

  if (!isSupported) return null;

  const handleClick = async () => {
    if (permission === 'default') {
      await onRequestPermission();
      return;
    }
    setShowInfo(true);
  };

  const label =
    permission === 'granted'
      ? 'Notificaciones locales activas'
      : permission === 'denied'
        ? 'Notificaciones bloqueadas'
        : 'Activar avisos a medianoche';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={label}
        title={label}
        className={`flex min-h-[44px] items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
          permission === 'granted'
            ? 'bg-[#1E4332]/10 text-[#1E4332] hover:bg-[#1E4332]/15'
            : permission === 'denied'
              ? 'text-[#6C5B53]/70 hover:bg-[#F1E9DC]'
              : 'border border-[#C69C4A]/45 bg-[#FFFEFA] text-[#7A1E2E] hover:bg-[#F1E9DC]'
        }`}
      >
        {permission === 'granted' ? (
          <BellRing className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : permission === 'denied' ? (
          <BellOff className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">
          {permission === 'granted'
            ? 'Avisos activos'
            : permission === 'denied'
              ? 'Sin permisos'
              : 'Avisos 00:00'}
        </span>
      </button>

      {showInfo && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#241916]/50 p-4 backdrop-blur-sm sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="notif-info-title"
          onClick={() => setShowInfo(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-3xl border border-[#C69C4A]/35 bg-[#FAF6F0] p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 id="notif-info-title" className="font-display text-2xl font-semibold text-[#7A1E2E]">
                {permission === 'granted'
                  ? 'Avisos de medianoche activos'
                  : 'Permiso de notificaciones'}
              </h3>
              <button
                type="button"
                onClick={() => setShowInfo(false)}
                aria-label="Cerrar"
                className="flex min-h-[44px] min-w-[44px] -mr-2 -mt-2 items-center justify-center rounded-full text-[#6C5B53] hover:bg-[#F1E9DC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[#241916]">
              {permission === 'granted'
                ? 'Cuando abras Nuestro Diciembre después de las 00:00 en un nuevo día de diciembre, recibirás una notificación local y un aviso en pantalla para abrir tu regalo del día.'
                : 'Las notificaciones están bloqueadas en este navegador. Si deseas activarlas, habilita el permiso de notificaciones para este sitio en la configuración de tu navegador.'}
            </p>
            <button
              type="button"
              onClick={() => setShowInfo(false)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-[#7A1E2E] px-4 py-2.5 text-sm font-medium text-[#FAF6F0] hover:bg-[#5C1320]"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};
