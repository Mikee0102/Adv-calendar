export interface CalendarDateState {
  isBeforeDecember: boolean;
  isDecember: boolean;
  currentDay: number;
  targetDecemberStart: Date;
  isPreview: boolean;
}

export function isPreviewMode(search: string = typeof window !== 'undefined' ? window.location.search : ''): boolean {
  try {
    const params = new URLSearchParams(search);
    return params.get('preview') === 'true';
  } catch {
    return false;
  }
}

export function isAdminPanelQuery(
  search: string = typeof window !== 'undefined' ? window.location.search : ''
): boolean {
  try {
    const params = new URLSearchParams(search);
    return params.get('admin') === 'true';
  } catch {
    return false;
  }
}

/**
 * Evalúa la fecha estricta del dispositivo (sin depender de localStorage).
 * - Antes del 1 de diciembre (month < 11): bloqueo total + cuenta regresiva.
 * - En diciembre (month === 11): desbloquea donde dia <= currentDay.
 * - ?preview=true: desbloquea todos los días en modo prueba.
 */
export function getCalendarDateState(
  now: Date = new Date(),
  preview: boolean = isPreviewMode()
): CalendarDateState {
  const month = now.getMonth(); // 0 = enero ... 11 = diciembre
  const year = now.getFullYear();
  const currentDay = now.getDate();

  const isBeforeDecember = month < 11;
  const isDecember = month === 11;
  const targetDecemberStart = new Date(year, 11, 1, 0, 0, 0, 0);

  return {
    isBeforeDecember,
    isDecember,
    currentDay,
    targetDecemberStart,
    isPreview: preview,
  };
}

export function isDayUnlocked(
  dia: number,
  now: Date = new Date(),
  preview: boolean = isPreviewMode()
): boolean {
  if (preview) return true;
  const month = now.getMonth();
  if (month < 11) return false;
  if (month === 11) {
    return dia <= now.getDate();
  }
  return false;
}

export function getCountdownParts(target: Date, now: Date = new Date()) {
  const diff = Math.max(0, target.getTime() - now.getTime());
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, completed: diff === 0 };
}
