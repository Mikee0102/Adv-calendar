import React, { useCallback, useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Eye, Sparkles } from 'lucide-react';

interface ScratchCardViewProps {
  premio: string;
  detalle?: string;
}

export const ScratchCardView: React.FC<ScratchCardViewProps> = ({ premio, detalle }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const strokeCountRef = useRef(0);
  const hasFiredConfettiRef = useRef(false);

  const [revealed, setRevealed] = useState(false);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    const grad = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    grad.addColorStop(0, '#DFBE73');
    grad.addColorStop(0.35, '#C69C4A');
    grad.addColorStop(0.7, '#E3C67E');
    grad.addColorStop(1, '#B38735');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, rect.width, rect.height);

    // Textura diagonal sutil de lámina dorada
    ctx.strokeStyle = 'rgba(255, 250, 235, 0.22)';
    ctx.lineWidth = 1;
    for (let x = -rect.height; x < rect.width + rect.height; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + rect.height * 0.6, rect.height);
      ctx.stroke();
    }

    // Texto de instrucción centrado
    ctx.fillStyle = '#4B340E';
    ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Desliza tu dedo para rascar', rect.width / 2, rect.height / 2 - 8);

    ctx.fillStyle = 'rgba(75, 52, 14, 0.72)';
    ctx.font = '500 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Descubre tu sorpresa debajo', rect.width / 2, rect.height / 2 + 16);
  }, []);

  useEffect(() => {
    paintFoil();
    const handleResize = () => {
      if (!revealed) paintFoil();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [paintFoil, revealed]);

  const triggerRevealCelebration = useCallback(() => {
    if (hasFiredConfettiRef.current) return;
    hasFiredConfettiRef.current = true;
    setRevealed(true);
    confetti({
      particleCount: 45,
      spread: 60,
      origin: { y: 0.62 },
      colors: ['#7A1E2E', '#C69C4A', '#1E4332', '#FAF6F0'],
    });
  }, []);

  const checkScratchedPercentage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const { width, height } = canvas;
    const data = ctx.getImageData(0, 0, width, height).data;
    let transparent = 0;
    const step = 16; // Muestreo ligero para rendimiento fluido en móvil
    let sampled = 0;

    for (let i = 3; i < data.length; i += 4 * step) {
      sampled++;
      if (data[i] < 60) transparent++;
    }

    if (sampled > 0 && transparent / sampled >= 0.48) {
      triggerRevealCelebration();
    }
  }, [triggerRevealCelebration]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 42;

    const prev = lastPointRef.current;
    ctx.beginPath();
    if (prev) {
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.arc(x, y, 21, 0, Math.PI * 2);
      ctx.fill();
    }

    lastPointRef.current = { x, y };
    strokeCountRef.current += 1;
    if (strokeCountRef.current % 10 === 0) {
      checkScratchedPercentage();
    }
  };

  return (
    <div className="space-y-4">
      <div
        ref={containerRef}
        className="relative min-h-[210px] w-full overflow-hidden rounded-2xl border border-[#C69C4A]/50 bg-[#FAF6F0] p-6 shadow-inner"
      >
        {/* Capa oculta con el premio */}
        <div className="flex min-h-[162px] flex-col items-center justify-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#7A1E2E]/10 text-[#7A1E2E]">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="mt-3 text-xs font-medium tracking-wide text-[#1E4332] uppercase">
            Premio desbloqueado
          </p>
          <h4 className="font-display mt-1.5 text-2xl font-semibold leading-snug text-[#7A1E2E] sm:text-3xl">
            {premio}
          </h4>
          {detalle && (
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#6C5B53] sm:text-sm">
              {detalle}
            </p>
          )}
        </div>

        {/* Lienzo dorado interactivo */}
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            if (revealed) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            isDrawingRef.current = true;
            lastPointRef.current = null;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!isDrawingRef.current || revealed) return;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            isDrawingRef.current = false;
            lastPointRef.current = null;
            checkScratchedPercentage();
          }}
          onPointerCancel={() => {
            isDrawingRef.current = false;
            lastPointRef.current = null;
          }}
          style={{ touchAction: 'none' }}
          className={`absolute inset-0 h-full w-full cursor-grab transition-opacity duration-500 active:cursor-grabbing ${
            revealed ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        />
      </div>

      {!revealed && (
        <button
          type="button"
          onClick={triggerRevealCelebration}
          className="mx-auto flex min-h-[44px] items-center gap-1.5 px-4 text-xs font-medium text-[#6C5B53] underline-offset-4 hover:text-[#7A1E2E] hover:underline"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Revelar tarjeta completa</span>
        </button>
      )}
    </div>
  );
};
