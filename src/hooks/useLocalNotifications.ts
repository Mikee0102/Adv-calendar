import { useCallback, useEffect, useState } from 'react';
import { CONFIG_CALENDARIO, STORAGE_KEYS } from '../data/calendario';

function getTodayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function dispatchPWANotification(title: string, body: string, tag: string) {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission !== 'granted') return false;

  try {
    if ('serviceWorker' in navigator) {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration && typeof registration.showNotification === 'function') {
        await registration.showNotification(title, {
          body,
          icon: './pwa-192x192.png',
          badge: './pwa-192x192.png',
          tag,
        });
        return true;
      }
    }
    new Notification(title, {
      body,
      icon: './pwa-192x192.png',
      tag,
    });
    return true;
  } catch {
    return false;
  }
}

interface UseLocalNotificationsOptions {
  isAuthenticated: boolean;
  now: Date;
  openedDays: number[];
}

export function useLocalNotifications({
  isAuthenticated,
  now,
  openedDays,
}: UseLocalNotificationsOptions) {
  const isSupported = typeof window !== 'undefined' && 'Notification' in window;
  const [permission, setPermission] = useState<NotificationPermission>(() =>
    isSupported ? Notification.permission : 'denied'
  );
  const [midnightNoticeDay, setMidnightNoticeDay] = useState<number | null>(null);

  const evaluateMidnightArrival = useCallback(() => {
    if (!isAuthenticated) return;

    const month = now.getMonth();
    const day = now.getDate();

    // Solo aplica en diciembre (month === 11) después de las 00:00
    if (month !== 11 || day < 1 || day > 31) {
      return;
    }

    const todayKey = getTodayKey(now);
    const alreadyOpenedToday = openedDays.includes(day);

    if (alreadyOpenedToday) {
      setMidnightNoticeDay((prev) => (prev === day ? null : prev));
      return;
    }

    let dismissedDay = '';
    let pushSentDay = '';
    try {
      dismissedDay = window.localStorage.getItem(STORAGE_KEYS.NOTIFIED_DAY) || '';
      pushSentDay = window.localStorage.getItem(STORAGE_KEYS.PUSH_SENT_DAY) || '';
    } catch {
      // Ignorar errores de almacenamiento
    }

    if (dismissedDay !== todayKey) {
      setMidnightNoticeDay(day);
    }

    if (permission === 'granted' && pushSentDay !== todayKey) {
      try {
        window.localStorage.setItem(STORAGE_KEYS.PUSH_SENT_DAY, todayKey);
      } catch {
        // Ignorar
      }
      void dispatchPWANotification(
        `${CONFIG_CALENDARIO.titulo} · Día ${day}`,
        'Ya pasó la medianoche. Ya puedes abrir el nuevo regalo del día.',
        `regalo-dia-${day}`
      );
    }
  }, [isAuthenticated, now, openedDays, permission]);

  useEffect(() => {
    evaluateMidnightArrival();
  }, [evaluateMidnightArrival]);

  // Programa un disparo exacto justo después de las 00:00 si la app sigue abierta
  useEffect(() => {
    if (!isAuthenticated) return;
    const nextMidnight = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
      0,
      0,
      2,
      0
    );
    const msUntilMidnight = Math.max(1000, nextMidnight.getTime() - Date.now());
    // Limitar setTimeout a 24h seguras
    if (msUntilMidnight > 86_400_000) return;

    const timer = window.setTimeout(() => {
      evaluateMidnightArrival();
    }, msUntilMidnight);

    return () => window.clearTimeout(timer);
  }, [isAuthenticated, now, evaluateMidnightArrival]);

  const requestPermission = async (): Promise<NotificationPermission> => {
    if (!isSupported) return 'denied';
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        await dispatchPWANotification(
          `${CONFIG_CALENDARIO.titulo}`,
          'Avisos activados: te recordaremos cuando llegue un nuevo regalo después de las 00:00.',
          'avisos-activados'
        );
      }
      return result;
    } catch {
      return 'denied';
    }
  };

  const dismissMidnightNotice = useCallback(() => {
    setMidnightNoticeDay(null);
    try {
      window.localStorage.setItem(STORAGE_KEYS.NOTIFIED_DAY, getTodayKey(now));
    } catch {
      // Ignorar
    }
  }, [now]);

  const triggerTestMidnightNotice = useCallback(
    async (demoDay: number = 1) => {
      setMidnightNoticeDay(demoDay);
      if (permission === 'granted') {
        await dispatchPWANotification(
          `${CONFIG_CALENDARIO.titulo} · Día ${demoDay}`,
          'Ya pasó la medianoche. Ya puedes abrir el nuevo regalo del día.',
          `demo-regalo-dia-${demoDay}`
        );
      }
    },
    [permission]
  );

  return {
    isSupported,
    permission,
    midnightNoticeDay,
    requestPermission,
    dismissMidnightNotice,
    triggerTestMidnightNotice,
  };
}
