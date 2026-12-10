import { registerSW } from 'virtual:pwa-register';

let swRegistration: ServiceWorkerRegistration | undefined;
let initialized = false;
let isReloading = false;

function triggerSafeReload() {
  if (isReloading || typeof window === 'undefined') return;
  isReloading = true;
  window.location.reload();
}

export function initPWAUpdater() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  if (!('serviceWorker' in navigator)) return;

  const hadController = Boolean(navigator.serviceWorker.controller);

  // Si ya existía un Service Worker activo y cambia a una nueva versión, recarga automáticamente
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController) {
      triggerSafeReload();
    }
  });

  try {
    registerSW({
      immediate: true,
      onRegisteredSW(_swUrl, registration) {
        if (!registration) return;
        swRegistration = registration;

        // Al iniciar la app online, buscar actualizaciones de inmediato
        if (navigator.onLine) {
          void registration.update().catch(() => undefined);
        }
      },
    });
  } catch {
    // Ignorar si el entorno no soporta Service Worker
  }
}

function waitForWorkerActivation(worker: ServiceWorker, timeoutMs: number): Promise<void> {
  return new Promise((resolve) => {
    const timer = window.setTimeout(resolve, timeoutMs);
    const onStateChange = () => {
      if (worker.state === 'installed' || worker.state === 'activated' || worker.state === 'redundant') {
        worker.removeEventListener('statechange', onStateChange);
        window.clearTimeout(timer);
        resolve();
      }
    };
    worker.addEventListener('statechange', onStateChange);
  });
}

/**
 * Busca actualizaciones del Service Worker de la PWA, activa la nueva versión
 * si está disponible y recarga la página para aplicar los últimos cambios.
 */
export async function refreshAndUpdateApp(): Promise<void> {
  const isOnline = typeof navigator === 'undefined' || navigator.onLine;

  if (isOnline && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const reg = swRegistration || (await navigator.serviceWorker.getRegistration());
      if (reg) {
        swRegistration = reg;

        await Promise.race([
          reg.update().catch(() => undefined),
          new Promise((resolve) => window.setTimeout(resolve, 1600)),
        ]);

        if (reg.installing) {
          await waitForWorkerActivation(reg.installing, 1600);
        }

        if (reg.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          await new Promise((resolve) => window.setTimeout(resolve, 250));
        }
      }
    } catch {
      // Continuar con recarga estándar si falla la comprobación de SW
    }
  }

  if (isOnline) {
    triggerSafeReload();
  }
}
