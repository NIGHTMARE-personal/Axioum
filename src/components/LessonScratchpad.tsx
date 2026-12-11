import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Trash2, Undo2, X } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

interface LessonScratchpadProps {
  isOpen: boolean;
  onClose: () => void;
}

type PenColorId = 'ink' | 'blue' | 'papaya';

interface Stroke {
  color: string;
  width: number;
  points: Array<{ x: number; y: number }>;
}

const PEN_OPTIONS: Array<{
  id: PenColorId;
  label: string;
  cssVar: string;
  fallback: string;
  swatch: string;
}> = [
  {
    id: 'ink',
    label: 'Chalk / Ink pen',
    cssVar: '--panda-colors-special-scratchpad-ink',
    fallback: '#f5f5f5',
    swatch: '#f5f5f5',
  },
  {
    id: 'blue',
    label: 'Electric Blue pen',
    cssVar: '--panda-colors-special-scratchpad-blue',
    fallback: '#3b66ff',
    swatch: '#3b66ff',
  },
  {
    id: 'papaya',
    label: 'Papaya Orange pen',
    cssVar: '--panda-colors-special-scratchpad-papaya',
    fallback: '#f97316',
    swatch: '#f97316',
  },
];

function resolvePenColor(pen: (typeof PEN_OPTIONS)[number]): string {
  if (typeof window === 'undefined') return pen.fallback;
  const val = window
    .getComputedStyle(document.documentElement)
    .getPropertyValue(pen.cssVar)
    .trim();
  return val || pen.fallback;
}

/**
 * Brilliant-style in-lesson Scratchpad overlay (CommittedInk + floating pill toolbar).
 * Lets learners sketch equations, truth tables, or diagrams directly over any lesson step.
 */
export function LessonScratchpad({ isOpen, onClose }: LessonScratchpadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const activeStrokeRef = useRef<Stroke | null>(null);
  const [penId, setPenId] = useState<PenColorId>('blue');
  const [strokeCount, setStrokeCount] = useState(0);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawStroke = (stroke: Stroke) => {
      if (stroke.points.length === 0) return;
      ctx.strokeStyle = stroke.color;
      ctx.fillStyle = stroke.color;
      ctx.lineWidth = stroke.width;

      if (stroke.points.length === 1) {
        const pt = stroke.points[0];
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, stroke.width * 0.5, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i += 1) {
        const prev = stroke.points[i - 1];
        const curr = stroke.points[i];
        const midX = (prev.x + curr.x) / 2;
        const midY = (prev.y + curr.y) / 2;
        ctx.quadraticCurveTo(prev.x, prev.y, midX, midY);
      }
      const last = stroke.points[stroke.points.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    };

    for (const s of strokesRef.current) {
      drawStroke(s);
    }
    if (activeStrokeRef.current) {
      drawStroke(activeStrokeRef.current);
    }
    ctx.restore();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const syncSize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      redraw();
    };

    syncSize();
    window.addEventListener('resize', syncSize);
    return () => window.removeEventListener('resize', syncSize);
  }, [isOpen, redraw]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pen = PEN_OPTIONS.find((p) => p.id === penId) ?? PEN_OPTIONS[0];
    activeStrokeRef.current = {
      color: resolvePenColor(pen),
      width: 3.2,
      points: [{ x: e.clientX, y: e.clientY }],
    };
    redraw();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeStrokeRef.current) return;
    activeStrokeRef.current.points.push({ x: e.clientX, y: e.clientY });
    redraw();
  };

  const handlePointerUp = () => {
    if (!activeStrokeRef.current) return;
    strokesRef.current = [...strokesRef.current, activeStrokeRef.current];
    activeStrokeRef.current = null;
    setStrokeCount(strokesRef.current.length);
    redraw();
  };

  const handleUndo = () => {
    if (strokesRef.current.length === 0) return;
    soundEngine.playTap();
    strokesRef.current = strokesRef.current.slice(0, -1);
    setStrokeCount(strokesRef.current.length);
    redraw();
  };

  const handleClear = () => {
    if (strokesRef.current.length === 0) return;
    soundEngine.playTap();
    strokesRef.current = [];
    setStrokeCount(0);
    redraw();
  };

  return (
    <div
      className="fixed inset-0"
      style={{ zIndex: 'var(--br-z-scratchpad, 42)' }}
      role="region"
      aria-label="Lesson Scratchpad"
    >
      {/* Subtle tint indicating drawing mode without obscuring lesson content */}
      <canvas
        ref={canvasRef}
        data-testid="lesson-scratchpad-canvas"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full h-full touch-none cursor-crosshair bg-black/15"
      />

      {/* Brilliant Floating Scratchpad Pill Toolbar */}
      <div
        className="fixed top-20 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-2 rounded-full border border-[#383838] shadow-[0_14px_40px_rgba(0,0,0,0.45)]"
        style={{ backgroundColor: 'var(--panda-colors-special-scratchpad-pill)' }}
      >
        <span className="text-[11px] font-bold text-[#A1A1AA] pl-1.5 pr-1 hidden sm:inline">
          Scratchpad
        </span>

        <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Pen colors">
          {PEN_OPTIONS.map((pen) => {
            const active = penId === pen.id;
            return (
              <button
                key={pen.id}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={pen.label}
                onClick={() => {
                  soundEngine.playTap();
                  setPenId(pen.id);
                }}
                className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform ${
                  active ? 'scale-110 ring-2 ring-[#3B66FF] ring-offset-2 ring-offset-[#1C1C1E]' : 'opacity-80 hover:opacity-100'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-full border border-black/30"
                  style={{
                    backgroundColor:
                      pen.id === 'ink'
                        ? 'var(--panda-colors-special-scratchpad-ink)'
                        : pen.swatch,
                  }}
                />
              </button>
            );
          })}
        </div>

        <div className="w-px h-5 bg-[#363636] mx-1" aria-hidden="true" />

        <button
          type="button"
          onClick={handleUndo}
          disabled={strokeCount === 0}
          aria-label="Undo last stroke"
          title="Undo"
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#D4D4D8] hover:text-white hover:bg-white/10 disabled:opacity-35 transition-colors"
        >
          <Undo2 className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={handleClear}
          disabled={strokeCount === 0}
          aria-label="Clear scratchpad"
          title="Clear all"
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#D4D4D8] hover:text-[#FCA5A5] hover:bg-white/10 disabled:opacity-35 transition-colors"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            onClose();
          }}
          aria-label="Close scratchpad"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#3B66FF] hover:bg-[#4F77FF] text-white b-keep-white text-xs font-bold transition-colors ml-1"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Done</span>
        </button>
      </div>
    </div>
  );
}
