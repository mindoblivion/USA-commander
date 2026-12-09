import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUp, Footprints, Moon, Sun } from 'lucide-react';
import { CityWorld } from '@/utils/city/cityWorld';

interface CityExplorerProps {
  onExit: () => void;
}

const formatHour = (hour: number) => {
  const h = Math.floor(hour) % 24;
  const m = Math.round((hour - Math.floor(hour)) * 60);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
};

/** Touch move pad, used instead of WASD on phones and tablets. */
const CityStick: React.FC<{ onMove: (x: number, y: number) => void }> = ({ onMove }) => {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const draggingRef = useRef(false);

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || !dragging.current) return;
    const rect = el.getBoundingClientRect();
    let dx = event.clientX - (rect.left + rect.width / 2);
    let dy = event.clientY - (rect.top + rect.height / 2);
    const max = rect.width / 2 - 14;
    const dist = Math.hypot(dx, dy);
    if (dist > max) {
      dx = (dx / dist) * max;
      dy = (dy / dist) * max;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / max, dy / max);
  };

  return (
    <div
      ref={ref}
      onPointerDown={(event) => {
        setDragging(true);
        event.currentTarget.setPointerCapture(event.pointerId);
        move(event);
      }}
      onPointerMove={(event) => {
        if (dragging) move(event);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      className="relative h-28 w-28 rounded-full border border-white/25 bg-black/40 backdrop-blur-md touch-none"
    >
      <div className="absolute inset-3 rounded-full border border-white/10" />
      <div
        className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40 bg-white/20 shadow-lg"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
};

export const CityExplorer: React.FC<CityExplorerProps> = ({ onExit }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef<CityWorld | null>(null);
  const [hour, setHour] = useState(17.25);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;
    const world = new CityWorld(canvasRef.current);
    worldRef.current = world;
    setIsTouch(window.matchMedia('(pointer: coarse)').matches);
    return () => {
      world.dispose();
      worldRef.current = null;
    };
  }, []);

  const changeHour = (value: number) => {
    setHour(value);
    worldRef.current?.setHour(value);
  };

  const isNight = hour < 6.5 || hour > 19.5;

  return (
    <div className="fixed inset-0 h-[100dvh] w-full overflow-hidden bg-[#0a1018] text-slate-100">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none" />

      {/* Top-left identity + exit */}
      <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-3">
        <button
          onClick={onExit}
          className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white/85 backdrop-blur-md hover:bg-white/15"
          aria-label="Back to command"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <div className="font-tactical text-[10px] font-bold uppercase tracking-[0.35em] text-amber-300/90">Free roam</div>
          <div className="font-display text-lg font-bold leading-none text-white drop-shadow">Liberty Heights</div>
        </div>
      </div>

      {/* Time of day */}
      <div className="absolute right-4 top-4 rounded-2xl border border-white/15 bg-black/45 px-3 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-white/70">
          {hour >= 6.5 && hour < 18.5 ? <Sun className="h-3.5 w-3.5 text-amber-300" /> : <Moon className="h-3.5 w-3.5 text-sky-200" />}
          {formatHour(hour)}
        </div>
        <input
          aria-label="Time of day"
          type="range"
          min={5}
          max={22}
          step={0.25}
          value={hour}
          onChange={(event) => changeHour(Number(event.target.value))}
          className="mt-2 w-32 accent-amber-400"
        />
      </div>

      {!isTouch && (
        <div className="absolute bottom-4 left-4 rounded-xl border border-white/10 bg-black/40 px-3 py-2 font-mono text-[10px] leading-relaxed text-white/60 backdrop-blur-md">
          WASD walk · Shift run · Space jump · drag to look · scroll to zoom
        </div>
      )}

      {isTouch && (
        <>
          <div className="absolute bottom-6 left-4">
            <CityStick onMove={(x, y) => worldRef.current?.setMoveInput(x, y)} />
          </div>
          <div className="absolute bottom-6 right-4 flex flex-col items-end gap-3">
            <button
              onPointerDown={() => worldRef.current?.setSprint(true)}
              onPointerUp={() => worldRef.current?.setSprint(false)}
              onPointerCancel={() => worldRef.current?.setSprint(false)}
              onPointerLeave={() => worldRef.current?.setSprint(false)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white/85 backdrop-blur-md active:scale-95"
              aria-label="Sprint"
            >
              <Footprints className="h-5 w-5" />
            </button>
            <button
              onClick={() => worldRef.current?.jump()}
              className="flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md active:scale-95"
              aria-label="Jump"
            >
              <ArrowUp className="h-6 w-6" />
            </button>
          </div>
        )}

        <div className="pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 rounded-full border border-white/10 bg-black/35 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60 backdrop-blur-sm md:block">
          WASD move · Shift sprint · Space jump · Drag to look · Wheel zoom
        </div>
      </div>
    );
  };
