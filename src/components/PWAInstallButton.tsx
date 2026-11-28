import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C69C4A]/50 bg-[#FAF6F0] px-4 py-2 text-xs font-medium text-[#7A1E2E] transition-colors hover:bg-[#F1E9DC] whitespace-nowrap shrink-0"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>Instalar app</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#C69C4A]/50 bg-[#FAF6F0] px-3.5 py-2 text-xs font-medium text-[#7A1E2E] transition-colors hover:bg-[#F1E9DC] whitespace-nowrap shrink-0"
        >
          <Share className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Instalar</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#241916]/50 p-4 backdrop-blur-sm sm:items-center"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-3xl border border-[#C69C4A]/30 bg-[#FAF6F0] p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <h3 id="ios-install-title" className="font-display text-2xl font-semibold text-[#7A1E2E]">
                  Guardar en tu iPhone
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Cerrar instrucciones"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#6C5B53] hover:bg-[#F1E9DC]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#241916]">
                <li>
                  1. Toca el botón <strong>Compartir</strong> en la barra inferior de Safari.
                </li>
                <li>
                  2. Desliza hacia abajo y elige <strong>Agregar a inicio</strong>.
                </li>
                <li>
                  3. Pulsa <strong>Agregar</strong> para abrir Nuestro Diciembre como app.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[#7A1E2E] px-4 py-2.5 text-sm font-medium text-[#FAF6F0] transition-colors hover:bg-[#5C1320]"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
