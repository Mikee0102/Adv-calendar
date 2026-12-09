import React, { useState } from 'react';
import { Eye, EyeOff, Heart, KeyRound, RefreshCw } from 'lucide-react';
import { CONFIG_CALENDARIO } from '../data/calendario';
import { refreshAndUpdateApp } from '../utils/appUpdate';
import { CardCelestialSparkle, CelestialBackdrop } from './CelestialAccents';

interface LockScreenProps {
  onUnlock: (role: 'user' | 'admin') => void | Promise<void>;
}

export const LockScreen: React.FC<LockScreenProps> = ({ onUnlock }) => {
  const [code, setCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [isEntering, setIsEntering] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isEntering) return;

    const cleaned = code.trim();
    if (cleaned === CONFIG_CALENDARIO.claveSecreta) {
      setError('');
      setIsEntering(true);
      await onUnlock('user');
      setIsEntering(false);
      return;
    }
    if (cleaned === CONFIG_CALENDARIO.claveAdmin) {
      setError('');
      setIsEntering(true);
      await onUnlock('admin');
      setIsEntering(false);
      return;
    }

    setError('Esa clave no coincide. Intenta con nuestra fecha especial.');
    setShake(true);
    window.setTimeout(() => setShake(false), 380);
  };

  const handleManualRefresh = async () => {
    if (isRefreshing || isEntering) return;
    setIsRefreshing(true);
    await refreshAndUpdateApp();
    setIsRefreshing(false);
  };

  return (
    <main className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-[#FAF6F0] px-5 py-10">
      <CelestialBackdrop />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 18%, rgba(198, 156, 74, 0.14), transparent 42%), radial-gradient(circle at 82% 80%, rgba(122, 30, 46, 0.08), transparent 45%)',
        }}
      />

      <section
        className={`relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-[#C69C4A]/45 bg-[#FFFEFA]/95 p-7 shadow-sm backdrop-blur-[2px] sm:p-9 ${
          shake ? 'animate-shake' : ''
        }`}
      >
        <CardCelestialSparkle
          variant="wine"
          className="pointer-events-none absolute right-3 top-3 h-14 w-16 opacity-65"
        />
        <CardCelestialSparkle
          variant="forest"
          className="pointer-events-none absolute bottom-2 left-2 h-12 w-14 rotate-12 opacity-45"
        />
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#C69C4A]/40 bg-[#FAF6F0] text-[#7A1E2E]">
          <Heart className="h-6 w-6 fill-[#7A1E2E]/15" aria-hidden="true" />
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs font-medium tracking-[0.16em] text-[#6C5B53] uppercase">
            Para {CONFIG_CALENDARIO.nombreDestinatario}
          </p>
          <h1 className="font-display mt-2 text-4xl font-semibold tracking-tight text-[#7A1E2E] text-balance sm:text-5xl">
            {CONFIG_CALENDARIO.titulo}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#6C5B53]">
            {CONFIG_CALENDARIO.subtitulo}
          </p>
        </div>

        <div className="my-6 h-px w-full bg-[#C69C4A]/25" />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="secret-code-input"
              className="flex items-center gap-2 text-xs font-medium text-[#241916]"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#C69C4A]" aria-hidden="true" />
              <span>Ingresa la clave secreta</span>
            </label>

            <div className="relative mt-2">
              <input
                id="secret-code-input"
                type={showCode ? 'text' : 'password'}
                inputMode="numeric"
                autoComplete="off"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (error) setError('');
                }}
                placeholder="••••"
                className="min-h-[48px] w-full rounded-2xl border border-[#C69C4A]/45 bg-[#FAF6F0] px-4 pr-12 text-center font-display text-2xl font-semibold tracking-[0.35em] text-[#241916] placeholder:text-[#6C5B53]/45 focus:border-[#7A1E2E] focus:outline-none focus:ring-2 focus:ring-[#7A1E2E]/20"
              />
              <button
                type="button"
                onClick={() => setShowCode((prev) => !prev)}
                aria-label={showCode ? 'Ocultar clave' : 'Mostrar clave'}
                className="absolute right-1.5 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-xl text-[#6C5B53] hover:text-[#7A1E2E]"
              >
                {showCode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <p className="text-center text-xs leading-relaxed text-[#6C5B53]">
            Pista: {CONFIG_CALENDARIO.pistaClave}
          </p>

          {error && (
            <p role="alert" className="rounded-xl bg-[#7A1E2E]/10 px-3 py-2 text-center text-xs font-medium text-[#7A1E2E]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isEntering}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#7A1E2E] px-6 py-3 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#5C1320] active:scale-[0.99] disabled:opacity-80"
          >
            {isEntering ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Actualizando y entrando...</span>
              </>
            ) : (
              <span>Abrir nuestro calendario</span>
            )}
          </button>

          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isRefreshing || isEntering}
            className="mx-auto flex min-h-[44px] items-center justify-center gap-2 px-4 text-xs font-medium text-[#6C5B53] transition-colors hover:text-[#7A1E2E] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-[#7A1E2E]' : ''}`}
              aria-hidden="true"
            />
            <span>{isRefreshing ? 'Buscando actualización...' : 'Actualizar app manualmente'}</span>
          </button>
        </form>
      </section>
    </main>
  );
};
