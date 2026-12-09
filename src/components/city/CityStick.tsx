import React, { useRef, useState } from 'react';

interface CityStickProps {
  onMove: (x: number, y: number) => void;
}

/** Minimal analog stick for touch devices. */
export const CityStick: React.FC<CityStickProps> = ({ onMove }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);

  const apply = (clientX: number, clientY: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    let dx = clientX - (rect.left + rect.width / 2);
    let dy = clientY - (rect.top + rect.height / 2);
    const max = rect.width / 2 - 14;
    const dist = Math.hypot(dx, dy);
    if (dist > max) {
      dx = (dx / dist) * max;
      dy = (dy / dist) * max;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / max, dy / max);
  };

  const release = () => {
    setDragging(false);
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div
      ref={ref}
      onPointerDown={(event) => {
        setDragging(true);
        event.currentTarget.setPointerCapture(event.pointerId);
        apply(event.clientX, event.clientY);
      }}
      onPointerMove={(event) => {
        if (dragging) apply(event.clientX, event.clientY);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      className="relative h-28 w-28 touch-none rounded-full border border-white/25 bg-black/40 backdrop-blur-md"
    >
      <div className="absolute inset-3 rounded-full border border-white/10" />
      <div
        className="absolute left-1/2 top-1/2 h-12 w-12 rounded-full border border-white/40 bg-white/20 shadow-lg"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
};
