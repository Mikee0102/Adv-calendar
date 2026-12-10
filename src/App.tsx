import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { CalendarDays, Eye, Heart, Lock, RefreshCw, ShieldCheck, Sparkles } from 'lucide-react';
import {
  CONFIG_CALENDARIO,
  DIAS_CALENDARIO,
  DiaCalendario,
  STORAGE_KEYS,
} from './data/calendario';
import { CalendarCard } from './components/CalendarCard';
import { CelestialBackdrop } from './components/CelestialAccents';
import { CountdownBanner } from './components/CountdownBanner';
import { DayModal } from './components/DayModal';
import { LockScreen } from './components/LockScreen';
import { MidnightGiftNotice } from './components/MidnightGiftNotice';
import { NotificationButton } from './components/NotificationButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { useLocalNotifications } from './hooks/useLocalNotifications';
import { refreshAndUpdateApp } from './utils/appUpdate';
import { getCalendarDateState, isDayUnlocked, isPreviewMode } from './utils/dateLogic';

function loadNumberArray(key: string): number[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((n): n is number => typeof n === 'number');
    }
    return [];
  } catch {
    return [];
  }
}

const SESSION_TIMEOUT_MS = 2 * 60 * 1000; // 2 minutos tras interacción

function isSessionValid(): boolean {
  try {
    if (window.localStorage.getItem(STORAGE_KEYS.AUTH) !== 'true') {
      return false;
    }
    const lastRaw = window.localStorage.getItem(STORAGE_KEYS.LAST_ACTIVITY);
    if (!lastRaw) return false;
    const lastActive = Number(lastRaw);
    if (!Number.isFinite(lastActive)) return false;
    return Date.now() - lastActive < SESSION_TIMEOUT_MS;
  } catch {
    return false;
  }
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const valid = isSessionValid();
    if (!valid) {
      try {
        window.localStorage.removeItem(STORAGE_KEYS.AUTH);
        window.localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
        window.localStorage.removeItem(STORAGE_KEYS.LAST_ACTIVITY);
      } catch {
        // Ignorar
      }
    }
    return valid;
  });
  const [isAdminMode, setIsAdminMode] = useState<boolean>(() => {
    if (!isSessionValid()) return false;
    try {
      return window.localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'true';
    } catch {
      return false;
    }
  });

  const [openedDays, setOpenedDays] = useState<number[]>(() =>
    loadNumberArray(STORAGE_KEYS.OPENED)
  );
  const [redeemedCoupons, setRedeemedCoupons] = useState<number[]>(() =>
    loadNumberArray(STORAGE_KEYS.REDEEMED)
  );
  const [selectedDay, setSelectedDay] = useState<DiaCalendario | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());
  const [isRefreshingApp, setIsRefreshingApp] = useState(false);

  const previewMode = useMemo(() => isPreviewMode(), []);
  const fullUnlockMode = previewMode || isAdminMode;
  const dateState = useMemo(
    () => getCalendarDateState(now, fullUnlockMode),
    [now, fullUnlockMode]
  );

  const {
    isSupported: isNotifSupported,
    permission: notifPermission,
    midnightNoticeDay,
    requestPermission: requestNotifPermission,
    dismissMidnightNotice,
    triggerTestMidnightNotice,
  } = useLocalNotifications({
    isAuthenticated,
    now,
    openedDays,
  });

  // Refresca la fecha del dispositivo cada 30s para transiciones exactas de medianoche
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 30000);
    return () => window.clearInterval(id);
  }, []);

  const lastActivityWriteRef = useRef<number>(0);

  const recordActivity = useCallback((force = false) => {
    const currentTs = Date.now();
    if (!force && currentTs - lastActivityWriteRef.current < 4000) return;
    lastActivityWriteRef.current = currentTs;
    try {
      window.localStorage.setItem(STORAGE_KEYS.LAST_ACTIVITY, String(currentTs));
    } catch {
      // Ignorar
    }
  }, []);

  const handleLogout = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.AUTH);
      window.localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
      window.localStorage.removeItem(STORAGE_KEYS.LAST_ACTIVITY);
    } catch {
      // Ignorar
    }
    setIsAdminMode(false);
    setIsAuthenticated(false);
    setSelectedDay(null);
  }, []);

  // Cierra la sesión automáticamente tras 2 minutos de inactividad o al regresar tras ese tiempo
  useEffect(() => {
    if (!isAuthenticated) return;

    recordActivity(true);

    const onUserInteraction = () => recordActivity(false);
    const events: Array<keyof WindowEventMap> = [
      'pointerdown',
      'touchstart',
      'keydown',
      'scroll',
      'click',
    ];

    events.forEach((evt) => window.addEventListener(evt, onUserInteraction, { passive: true }));

    const checkExpiration = () => {
      if (!isSessionValid()) {
        handleLogout();
      }
    };

    const intervalId = window.setInterval(checkExpiration, 5000);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkExpiration();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', checkExpiration);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, onUserInteraction));
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', checkExpiration);
    };
  }, [isAuthenticated, recordActivity, handleLogout]);

  const handleUnlockAuth = async (role: 'user' | 'admin') => {
    const admin = role === 'admin';
    try {
      window.localStorage.setItem(STORAGE_KEYS.AUTH, 'true');
      window.localStorage.setItem(STORAGE_KEYS.LAST_ACTIVITY, String(Date.now()));
      if (admin) {
        window.localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
      }
    } catch {
      // Ignorar si almacenamiento está bloqueado
    }
    await refreshAndUpdateApp();
    setIsAdminMode(admin);
    setIsAuthenticated(true);
  };

  const handleManualRefresh = async () => {
    if (isRefreshingApp) return;
    recordActivity(true);
    setIsRefreshingApp(true);
    await refreshAndUpdateApp();
    setIsRefreshingApp(false);
  };

  const handleExitAdminMode = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
    } catch {
      // Ignorar
    }
    setIsAdminMode(false);
  };

  const handleSelectDay = (item: DiaCalendario) => {
    if (!isDayUnlocked(item.dia, now, fullUnlockMode)) {
      return;
    }

    if (midnightNoticeDay === item.dia) {
      dismissMidnightNotice();
    }

    const isFirstOpen = !openedDays.includes(item.dia);
    if (isFirstOpen) {
      const nextOpened = [...openedDays, item.dia];
      setOpenedDays(nextOpened);
      try {
        window.localStorage.setItem(STORAGE_KEYS.OPENED, JSON.stringify(nextOpened));
      } catch {
        // Ignorar
      }

      confetti({
        particleCount: item.categoriaEspecial === 'normal' ? 60 : 95,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#7A1E2E', '#C69C4A', '#1E4332', '#FAF6F0'],
      });
    }

    setSelectedDay(item);
  };

  const handleRedeemCoupon = (dia: number) => {
    if (redeemedCoupons.includes(dia)) return;
    const nextRedeemed = [...redeemedCoupons, dia];
    setRedeemedCoupons(nextRedeemed);
    try {
      window.localStorage.setItem(STORAGE_KEYS.REDEEMED, JSON.stringify(nextRedeemed));
    } catch {
      // Ignorar
    }
  };

  if (!isAuthenticated) {
    return (
      <>
        <LockScreen onUnlock={handleUnlockAuth} />
        <OfflineIndicator />
      </>
    );
  }

  const unlockedCount = DIAS_CALENDARIO.filter((d) =>
    isDayUnlocked(d.dia, now, fullUnlockMode)
  ).length;

  const midnightNoticeItem =
    midnightNoticeDay !== null
      ? DIAS_CALENDARIO.find((d) => d.dia === midnightNoticeDay) ?? null
      : null;

  return (
    <div className="relative min-h-[100dvh] bg-[#FAF6F0] text-[#241916]">
      <CelestialBackdrop />
      {/* Barra superior compacta (<= 15% móvil) */}
      <header className="sticky top-0 z-30 border-b border-[#C69C4A]/25 bg-[#FAF6F0]/90 backdrop-blur-md pt-safe">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <Heart className="h-4 w-4 shrink-0 fill-[#7A1E2E] text-[#7A1E2E]" aria-hidden="true" />
            <span className="font-display truncate text-xl font-semibold text-[#7A1E2E] whitespace-nowrap">
              {CONFIG_CALENDARIO.titulo}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <NotificationButton
              isSupported={isNotifSupported}
              permission={notifPermission}
              onRequestPermission={requestNotifPermission}
            />
            <PWAInstallButton />
            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={isRefreshingApp}
              aria-label="Actualizar aplicación"
              title="Actualizar aplicación"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#6C5B53] transition-colors hover:bg-[#F1E9DC] hover:text-[#7A1E2E] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshingApp ? 'animate-spin text-[#7A1E2E]' : ''}`}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Bloquear calendario"
              title="Bloquear calendario"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#6C5B53] transition-colors hover:bg-[#F1E9DC] hover:text-[#7A1E2E]"
            >
              <Lock className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8">
        {/* Encabezado editorial */}
        <section className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium text-[#1E4332]">
              Para {CONFIG_CALENDARIO.nombreDestinatario}
              <span className="mx-2" aria-hidden="true">
                ·
              </span>
              <span className="tabular-nums">
                {openedDays.length} de 31 abiertos
              </span>
            </p>
            <h1 className="font-display mt-1 text-3xl font-semibold tracking-tight text-[#241916] text-balance sm:text-4xl">
              {CONFIG_CALENDARIO.subtitulo}
            </h1>
          </div>

          {isAdminMode ? (
            <div className="inline-flex items-center gap-2 self-start text-xs font-medium text-[#7A1E2E] sm:self-auto">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Modo administrador · 31 días desbloqueados</span>
            </div>
          ) : previewMode ? (
            <div className="inline-flex items-center gap-2 self-start text-xs font-medium text-[#7A1E2E] sm:self-auto">
              <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Modo vista previa · Todos los días desbloqueados</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 self-start text-xs font-medium text-[#6C5B53] sm:self-auto">
              <CalendarDays className="h-4 w-4 shrink-0 text-[#C69C4A]" aria-hidden="true" />
              <span className="tabular-nums">
                {dateState.isDecember
                  ? `${unlockedCount} días disponibles hasta hoy`
                  : 'Disponible a partir del 1 de diciembre'}
              </span>
            </div>
          )}
        </section>

        {/* Barra de desarrollador en modo administrador (2810) */}
        {isAdminMode && (
          <section
            aria-label="Controles de administrador"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#7A1E2E]/25 bg-[#FFFEFA] px-4 py-3"
          >
            <p className="text-xs text-[#6C5B53]">
              Vista de desarrollador activa: puedes abrir y revisar cualquiera de los 31 días sin restricción de fecha.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const demoDay =
                    dateState.isDecember && dateState.currentDay >= 1
                      ? dateState.currentDay
                      : 1;
                  void triggerTestMidnightNotice(demoDay);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#C69C4A]/50 bg-[#FAF6F0] px-3.5 py-1.5 text-xs font-medium text-[#7A1E2E] transition-colors hover:bg-[#F1E9DC]"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Probar aviso 00:00</span>
              </button>
              <button
                type="button"
                onClick={handleExitAdminMode}
                className="inline-flex min-h-[40px] items-center rounded-xl bg-[#7A1E2E] px-3.5 py-1.5 text-xs font-medium text-[#FAF6F0] transition-colors hover:bg-[#5C1320]"
              >
                Salir de admin
              </button>
            </div>
          </section>
        )}

        {/* Aviso elegante después de las 00:00 cuando hay regalo nuevo disponible */}
        {midnightNoticeItem && (fullUnlockMode || isDayUnlocked(midnightNoticeItem.dia, now, false)) && (
          <MidnightGiftNotice
            dayItem={midnightNoticeItem}
            onOpenGift={(item) => handleSelectDay(item)}
            onDismiss={dismissMidnightNotice}
          />
        )}

        {/* Cuenta regresiva si aún no es 1 de diciembre (y no está ?preview=true ni modo admin) */}
        {!fullUnlockMode && dateState.isBeforeDecember && (
          <div className="mb-7">
            <CountdownBanner targetDate={dateState.targetDecemberStart} />
          </div>
        )}

        {/* Cuadrícula de 31 días */}
        <section aria-label="Calendario de diciembre">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 lg:grid-cols-6">
            {DIAS_CALENDARIO.map((item) => {
              const unlocked = isDayUnlocked(item.dia, now, fullUnlockMode);
              const isOpened = openedDays.includes(item.dia);
              const isRedeemed = redeemedCoupons.includes(item.dia);
              const isToday =
                !fullUnlockMode && dateState.isDecember && item.dia === dateState.currentDay;

              return (
                <CalendarCard
                  key={item.dia}
                  item={item}
                  unlocked={unlocked}
                  isOpened={isOpened}
                  isRedeemed={isRedeemed}
                  isToday={isToday}
                  onSelect={handleSelectDay}
                />
              );
            })}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-[#C69C4A]/20 px-4 py-6 text-center text-xs text-[#6C5B53]">
        Hecho con amor para nuestro diciembre
      </footer>

      <DayModal
        item={selectedDay}
        isRedeemed={selectedDay ? redeemedCoupons.includes(selectedDay.dia) : false}
        onRedeemCoupon={handleRedeemCoupon}
        onClose={() => setSelectedDay(null)}
      />

      <OfflineIndicator />
    </div>
  );
}
