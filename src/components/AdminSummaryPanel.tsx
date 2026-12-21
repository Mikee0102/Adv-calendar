import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CalendarCheck2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  MessageSquareText,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Smile,
  TicketCheck,
  Trash2,
} from 'lucide-react';
import { ADMIN_PASSWORD, CONFIG_CALENDARIO, DIAS_CALENDARIO, DiaCalendario } from '../data/calendario';
import {
  ProgresoDiaDoc,
  eliminarNotaFirestore,
  leerResumenFirestore,
  reactivarCuponFirestore,
} from '../services/progresoService';
import { CardCelestialSparkle, CelestialBackdrop } from './CelestialAccents';

type PendingAction =
  | { dia: number; type: 'delete_note' }
  | { dia: number; type: 'reactivate_coupon' }
  | null;

interface ToastMessage {
  id: number;
  type: 'success' | 'error';
  text: string;
}

type SummaryFilter = 'all' | 'notes' | 'redeemed';

interface AdminSummaryRow {
  day: DiaCalendario;
  progress: ProgresoDiaDoc;
  hasReward: boolean;
  hasNote: boolean;
}

function exitAdminView() {
  try {
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    window.location.href = url.toString();
  } catch {
    window.location.search = '';
  }
}

interface AdminSummaryPanelProps {
  initialUnlocked?: boolean;
  onExit?: () => void;
}

export const AdminSummaryPanel: React.FC<AdminSummaryPanelProps> = ({
  initialUnlocked = false,
  onExit,
}) => {
  const [isUnlocked, setIsUnlocked] = useState(initialUnlocked);
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [shake, setShake] = useState(false);

  const [records, setRecords] = useState<ProgresoDiaDoc[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [lastUpdated, setLastUpdated] = useState<string>('');
  const [filter, setFilter] = useState<SummaryFilter>('all');
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    const id = Date.now();
    setToast({ id, type, text });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
      toastTimerRef.current = null;
    }, 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleConfirmDeleteNote = useCallback(
    async (dia: number) => {
      const actionKey = `note-${dia}`;
      setBusyKey(actionKey);
      try {
        await eliminarNotaFirestore(dia);
        setRecords((prev) =>
          prev.map((docItem) =>
            docItem.dia === dia ? { ...docItem, nota: undefined } : docItem
          )
        );
        setPendingAction(null);
        showToast('success', 'Nota eliminada');
      } catch (error) {
        showToast(
          'error',
          error instanceof Error
            ? error.message
            : 'No se pudo eliminar la nota en Firestore.'
        );
      } finally {
        setBusyKey(null);
      }
    },
    [showToast]
  );

  const handleConfirmReactivateCoupon = useCallback(
    async (dia: number) => {
      const actionKey = `coupon-${dia}`;
      setBusyKey(actionKey);
      try {
        await reactivarCuponFirestore(dia);
        setRecords((prev) =>
          prev.map((docItem) =>
            docItem.dia === dia
              ? { ...docItem, canjeado: false, fechaCanje: undefined }
              : docItem
          )
        );
        setPendingAction(null);
        showToast('success', 'Cupón reactivado correctamente');
      } catch (error) {
        showToast(
          'error',
          error instanceof Error
            ? error.message
            : 'No se pudo reactivar el cupón en Firestore.'
        );
      } finally {
        setBusyKey(null);
      }
    },
    [showToast]
  );

  const handleExit = () => {
    if (onExit) {
      onExit();
      return;
    }
    exitAdminView();
  };

  const fetchSummary = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const data = await leerResumenFirestore();
      setRecords(data);
      setLastUpdated(
        new Date().toLocaleTimeString('es-MX', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : 'No se pudo consultar Firestore en este momento.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isUnlocked) return;
    void fetchSummary();
  }, [isUnlocked, fetchSummary]);

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput.trim() === ADMIN_PASSWORD) {
      setAuthError('');
      setPasswordInput('');
      setIsUnlocked(true);
      return;
    }

    setAuthError('Clave de administrador incorrecta.');
    setShake(true);
    window.setTimeout(() => setShake(false), 380);
  };

  const dayMetaMap = useMemo(() => {
    const map = new Map<number, DiaCalendario>();
    DIAS_CALENDARIO.forEach((d) => map.set(d.dia, d));
    return map;
  }, []);

  const interactedRows = useMemo<AdminSummaryRow[]>(() => {
    return records
      .filter((doc) => {
        const hasNote = Boolean(doc.nota?.texto?.trim());
        const hasReaction = Boolean(doc.reaccion?.trim());
        return Boolean(doc.abierto || doc.canjeado || hasReaction || hasNote);
      })
      .sort((a, b) => a.dia - b.dia)
      .map((progress) => {
        const day = dayMetaMap.get(progress.dia) ?? {
          dia: progress.dia,
          titulo: `Día ${progress.dia}`,
          subtitulo: '',
          interaccion: 'mensaje',
          categoriaEspecial: 'normal',
        };
        const hasReward =
          day.interaccion === 'cupon' ||
          day.interaccion === 'rasca_gana' ||
          day.interaccion === 'regalo_fisico';
        const hasNote = Boolean(progress.nota?.texto?.trim());
        return { day, progress, hasReward, hasNote };
      });
  }, [records, dayMetaMap]);

  const counters = useMemo(() => {
    const openedCount = records.filter((d) => d.abierto).length;
    const redeemedCount = records.filter((d) => d.canjeado).length;
    const notesCount = records.filter((d) => Boolean(d.nota?.texto?.trim())).length;
    const reactionsCount = records.filter((d) => Boolean(d.reaccion?.trim())).length;
    return { openedCount, redeemedCount, notesCount, reactionsCount };
  }, [records]);

  const filteredRows = useMemo(() => {
    if (filter === 'notes') {
      return interactedRows.filter((row) => row.hasNote);
    }
    if (filter === 'redeemed') {
      return interactedRows.filter((row) => row.progress.canjeado);
    }
    return interactedRows;
  }, [interactedRows, filter]);

  if (!isUnlocked) {
    return (
      <main className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-[#FAF6F0] px-5 py-10">
        <CelestialBackdrop />
        <section
          className={`relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-[#C69C4A]/45 bg-[#FFFEFA]/95 p-7 shadow-sm backdrop-blur-[2px] sm:p-9 ${
            shake ? 'animate-shake' : ''
          }`}
        >
          <CardCelestialSparkle
            variant="wine"
            className="pointer-events-none absolute right-3 top-3 h-14 w-16 opacity-65"
          />

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#C69C4A]/40 bg-[#FAF6F0] text-[#7A1E2E]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>

          <div className="mt-5 text-center">
            <p className="text-xs font-medium tracking-[0.16em] text-[#1E4332] uppercase">
              Gestión Admin · Firestore
            </p>
            <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#7A1E2E] sm:text-4xl">
              Panel de Resumen
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#6C5B53]">
              Vista privada para revisar y gestionar notas, reacciones y cupones de {CONFIG_CALENDARIO.titulo}.
            </p>
          </div>

          <div className="my-6 h-px w-full bg-[#C69C4A]/25" />

          <form onSubmit={handleUnlockSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-panel-password"
                className="flex items-center gap-2 text-xs font-medium text-[#241916]"
              >
                <KeyRound className="h-3.5 w-3.5 text-[#C69C4A]" aria-hidden="true" />
                <span>Clave de administrador</span>
              </label>

              <div className="relative mt-2">
                <input
                  id="admin-panel-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="off"
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (authError) setAuthError('');
                  }}
                  placeholder="••••••••"
                  className="min-h-[48px] w-full rounded-2xl border border-[#C69C4A]/45 bg-[#FAF6F0] px-4 pr-12 text-center font-display text-xl font-semibold tracking-[0.2em] text-[#241916] placeholder:text-[#6C5B53]/45 focus:border-[#7A1E2E] focus:outline-none focus:ring-2 focus:ring-[#7A1E2E]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar clave' : 'Mostrar clave'}
                  className="absolute right-1.5 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-xl text-[#6C5B53] hover:text-[#7A1E2E]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <p
                role="alert"
                className="rounded-xl bg-[#7A1E2E]/10 px-3 py-2 text-center text-xs font-medium text-[#7A1E2E]"
              >
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center rounded-2xl bg-[#7A1E2E] px-6 py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#5C1320] active:scale-[0.99]"
            >
              Entrar al resumen
            </button>

            <button
              type="button"
              onClick={handleExit}
              className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl text-xs font-medium text-[#6C5B53] transition-colors hover:bg-[#F1E9DC] hover:text-[#241916]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Volver al calendario normal</span>
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <div className="relative min-h-[100dvh] bg-[#FAF6F0] text-[#241916]">
      <CelestialBackdrop />

      <header className="sticky top-0 z-30 border-b border-[#C69C4A]/25 bg-[#FAF6F0]/90 backdrop-blur-md pt-safe">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-2 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#7A1E2E]" aria-hidden="true" />
            <span className="font-display truncate text-xl font-semibold text-[#7A1E2E]">
              Resumen Admin
            </span>
            <span className="hidden rounded-full border border-[#1E4332]/25 bg-[#1E4332]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#1E4332] sm:inline">
              Gestión Firestore
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchSummary()}
              disabled={isLoading}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#C69C4A]/50 bg-[#FFFEFA] px-3 py-1.5 text-xs font-semibold text-[#7A1E2E] transition-colors hover:bg-[#FAF3E6] disabled:opacity-60 whitespace-nowrap"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Actualizar datos</span>
            </button>

            <button
              type="button"
              onClick={handleExit}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#6C5B53] transition-colors hover:bg-[#F1E9DC] hover:text-[#241916] whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{onExit ? 'Volver' : 'Salir'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-4xl px-4 pb-16 pt-6 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[#1E4332]">
              Colección progreso_dias · Conectado a Firestore
            </p>
            <h1 className="font-display mt-1 text-3xl font-semibold text-[#241916] sm:text-4xl">
              Actividad en {CONFIG_CALENDARIO.titulo}
            </h1>
          </div>
          {lastUpdated && (
            <p className="text-xs text-[#6C5B53] tabular-nums">
              Actualizado a las {lastUpdated}
            </p>
          )}
        </div>

        {/* Tarjetas superiores de resumen */}
        <section
          aria-label="Resumen general"
          className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4"
        >
          <article className="rounded-2xl border border-[#C69C4A]/35 bg-[#FFFEFA] p-4 shadow-xs">
            <div className="flex items-center justify-between text-[#7A1E2E]">
              <span className="text-xs font-medium text-[#6C5B53]">Días abiertos</span>
              <CalendarCheck2 className="h-4 w-4 text-[#C69C4A]" aria-hidden="true" />
            </div>
            <p className="font-display mt-2 text-3xl font-semibold text-[#7A1E2E] tabular-nums">
              {counters.openedCount} / 31
            </p>
          </article>

          <article className="rounded-2xl border border-[#C69C4A]/35 bg-[#FFFEFA] p-4 shadow-xs">
            <div className="flex items-center justify-between text-[#1E4332]">
              <span className="text-xs font-medium text-[#6C5B53]">Cupones canjeados</span>
              <TicketCheck className="h-4 w-4 text-[#1E4332]" aria-hidden="true" />
            </div>
            <p className="font-display mt-2 text-3xl font-semibold text-[#1E4332] tabular-nums">
              {counters.redeemedCount}
            </p>
          </article>

          <article className="rounded-2xl border border-[#C69C4A]/35 bg-[#FFFEFA] p-4 shadow-xs">
            <div className="flex items-center justify-between text-[#7A1E2E]">
              <span className="text-xs font-medium text-[#6C5B53]">Días con notas</span>
              <MessageSquareText className="h-4 w-4 text-[#7A1E2E]" aria-hidden="true" />
            </div>
            <p className="font-display mt-2 text-3xl font-semibold text-[#241916] tabular-nums">
              {counters.notesCount}
            </p>
          </article>

          <article className="rounded-2xl border border-[#C69C4A]/35 bg-[#FFFEFA] p-4 shadow-xs">
            <div className="flex items-center justify-between text-[#8F651A]">
              <span className="text-xs font-medium text-[#6C5B53]">Reacciones</span>
              <Smile className="h-4 w-4 text-[#C69C4A]" aria-hidden="true" />
            </div>
            <p className="font-display mt-2 text-3xl font-semibold text-[#241916] tabular-nums">
              {counters.reactionsCount}
            </p>
          </article>
        </section>

        {/* Filtros */}
        <section aria-label="Filtros de actividad" className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            aria-pressed={filter === 'all'}
            className={`min-h-[42px] rounded-xl border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === 'all'
                ? 'border-[#7A1E2E] bg-[#7A1E2E] text-[#FAF6F0]'
                : 'border-[#C69C4A]/40 bg-[#FFFEFA] text-[#6C5B53] hover:text-[#241916]'
            }`}
          >
            Todos ({interactedRows.length})
          </button>

          <button
            type="button"
            onClick={() => setFilter('notes')}
            aria-pressed={filter === 'notes'}
            className={`min-h-[42px] rounded-xl border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === 'notes'
                ? 'border-[#7A1E2E] bg-[#7A1E2E] text-[#FAF6F0]'
                : 'border-[#C69C4A]/40 bg-[#FFFEFA] text-[#6C5B53] hover:text-[#241916]'
            }`}
          >
            Solo con notas ({counters.notesCount})
          </button>

          <button
            type="button"
            onClick={() => setFilter('redeemed')}
            aria-pressed={filter === 'redeemed'}
            className={`min-h-[42px] rounded-xl border px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === 'redeemed'
                ? 'border-[#1E4332] bg-[#1E4332] text-[#FAF6F0]'
                : 'border-[#C69C4A]/40 bg-[#FFFEFA] text-[#6C5B53] hover:text-[#241916]'
            }`}
          >
            Cupones canjeados ({counters.redeemedCount})
          </button>
        </section>

        {/* Estado de error */}
        {loadError && (
          <div
            role="alert"
            className="mt-5 rounded-2xl border border-[#7A1E2E]/30 bg-[#7A1E2E]/10 p-4 text-xs text-[#7A1E2E]"
          >
            <p className="font-semibold">No se pudieron leer los datos de Firestore</p>
            <p className="mt-1 opacity-90">{loadError}</p>
          </div>
        )}

        {/* Lista de interacciones con gestión de notas y cupones */}
        <section aria-label="Lista de comentarios y reacciones" className="mt-6 space-y-4">
          {isLoading && records.length === 0 ? (
            <div className="rounded-3xl border border-[#C69C4A]/30 bg-[#FFFEFA] p-8 text-center text-sm text-[#6C5B53]">
              Cargando actividad desde Firestore...
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#C69C4A]/45 bg-[#FFFEFA] px-6 py-12 text-center">
              <p className="font-display text-2xl font-semibold text-[#7A1E2E]">
                Sin registros en esta vista
              </p>
              <p className="mt-1.5 text-xs text-[#6C5B53]">
                {filter === 'all'
                  ? 'Todavía no hay días abiertos, reacciones, notas ni canjes guardados en Firestore.'
                  : 'Prueba seleccionando otro filtro o presiona Actualizar datos.'}
              </p>
            </div>
          ) : (
            filteredRows.map(({ day, progress, hasReward, hasNote }) => {
              const statusLabel = progress.canjeado
                ? `Canjeado${progress.fechaCanje ? ` · ${progress.fechaCanje}` : ''}`
                : hasReward
                  ? 'Pendiente de canje'
                  : 'Abierto';

              const statusStyle = progress.canjeado
                ? 'border-[#1E4332]/30 bg-[#1E4332]/10 text-[#1E4332]'
                : hasReward
                  ? 'border-[#C69C4A]/50 bg-[#FAF3E6] text-[#8F651A]'
                  : 'border-[#7A1E2E]/25 bg-[#7A1E2E]/8 text-[#7A1E2E]';

              const isConfirmingDeleteNote =
                pendingAction?.dia === day.dia && pendingAction.type === 'delete_note';
              const isConfirmingReactivateCoupon =
                pendingAction?.dia === day.dia && pendingAction.type === 'reactivate_coupon';
              const isDeletingNote = busyKey === `note-${day.dia}`;
              const isReactivatingCoupon = busyKey === `coupon-${day.dia}`;
              const isCardBusy = isDeletingNote || isReactivatingCoupon;

              return (
                <article
                  key={day.dia}
                  className="rounded-2xl border border-[#C69C4A]/35 bg-[#FFFEFA] p-5 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold tracking-wide text-[#8F651A] uppercase tabular-nums">
                          Día {String(day.dia).padStart(2, '0')}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusStyle}`}
                        >
                          {statusLabel}
                        </span>
                        {progress.canjeado && progress.abierto && (
                          <span className="text-[11px] text-[#6C5B53]">Abierto</span>
                        )}
                        {!progress.canjeado && hasReward && progress.abierto && (
                          <span className="text-[11px] text-[#6C5B53]">Abierto</span>
                        )}
                      </div>

                      <h2 className="font-display mt-1.5 text-2xl font-semibold leading-snug text-[#7A1E2E]">
                        {day.titulo}
                      </h2>
                    </div>

                    {progress.reaccion && (
                      <div
                        title={`Reacción del día ${day.dia}: ${progress.reaccion}`}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#C69C4A]/45 bg-[#FAF6F0] text-2xl shadow-xs"
                      >
                        <span aria-label={`Reacción: ${progress.reaccion}`}>
                          {progress.reaccion}
                        </span>
                      </div>
                    )}
                  </div>

                  {hasNote && progress.nota && (
                    <div className="mt-4 rounded-xl border border-[#C69C4A]/35 bg-[#FFFDF4] p-4">
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#241916]">
                        {progress.nota.texto}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[11px] font-medium text-[#6C5B53]">
                          Escrito el {progress.nota.fecha}
                        </p>

                        {!isConfirmingDeleteNote && (
                          <button
                            type="button"
                            disabled={isCardBusy}
                            onClick={() =>
                              setPendingAction({ dia: day.dia, type: 'delete_note' })
                            }
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#7A1E2E]/25 bg-[#FFFEFA] px-2.5 py-1 text-[11px] font-semibold text-[#7A1E2E] transition-colors hover:border-[#7A1E2E]/50 hover:bg-[#7A1E2E]/8 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Borrar nota</span>
                          </button>
                        )}
                      </div>

                      {isConfirmingDeleteNote && (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#7A1E2E]/25 bg-[#7A1E2E]/8 px-3 py-2.5">
                          <span className="text-xs font-medium text-[#7A1E2E]">
                            ¿Eliminar esta nota de Firestore?
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isDeletingNote}
                              onClick={() => setPendingAction(null)}
                              className="min-h-[34px] rounded-lg border border-[#C69C4A]/40 bg-[#FFFEFA] px-3 py-1 text-xs font-medium text-[#6C5B53] hover:text-[#241916] disabled:opacity-50"
                            >
                              Cancelar
                            </button>
                            <button
                              type="button"
                              disabled={isDeletingNote}
                              onClick={() => void handleConfirmDeleteNote(day.dia)}
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#7A1E2E] px-3 py-1 text-xs font-semibold text-[#FAF6F0] hover:bg-[#5C1320] disabled:opacity-60"
                            >
                              {isDeletingNote ? 'Eliminando...' : 'Confirmar'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {progress.canjeado && (
                    <div className="mt-4 flex flex-col gap-2 border-t border-[#C69C4A]/20 pt-3">
                      {!isConfirmingReactivateCoupon ? (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            disabled={isCardBusy}
                            onClick={() =>
                              setPendingAction({ dia: day.dia, type: 'reactivate_coupon' })
                            }
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#1E4332]/30 bg-[#1E4332]/8 px-3 py-1.5 text-xs font-semibold text-[#1E4332] transition-colors hover:border-[#1E4332]/50 hover:bg-[#1E4332]/15 disabled:opacity-50"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Reactivar cupón</span>
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#1E4332]/30 bg-[#1E4332]/8 px-3 py-2.5">
                          <span className="text-xs font-medium text-[#1E4332]">
                            ¿Reactivar este cupón para que vuelva a estar disponible en Mis Vales?
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isReactivatingCoupon}
                              onClick={() => setPendingAction(null)}
                              className="min-h-[34px] rounded-lg border border-[#C69C4A]/40 bg-[#FFFEFA] px-3 py-1 text-xs font-medium text-[#6C5B53] hover:text-[#241916] disabled:opacity-50"
                            >
                              Cancelar
                            </button>
                            <button
                              type="button"
                              disabled={isReactivatingCoupon}
                              onClick={() => void handleConfirmReactivateCoupon(day.dia)}
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#1E4332] px-3 py-1 text-xs font-semibold text-[#FAF6F0] hover:bg-[#153124] disabled:opacity-60"
                            >
                              {isReactivatingCoupon ? 'Reactivando...' : 'Confirmar'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>
      </main>

      {toast && (
        <div
          role={toast.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`fixed bottom-5 left-1/2 z-50 flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-lg backdrop-blur-md transition-all ${
            toast.type === 'success'
              ? 'border-[#1E4332]/35 bg-[#1E4332] text-[#FAF6F0]'
              : 'border-[#7A1E2E]/40 bg-[#7A1E2E] text-[#FAF6F0]'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
};
