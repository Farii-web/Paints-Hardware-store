import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel: string;
  afterLabel: string;
}

export function BeforeAfterSlider({
  beforeSrc,
  afterSrc,
  beforeLabel,
  afterLabel,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(50);

  return (
    <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-white/20 bg-royal-950 select-none group shadow-2xl shadow-black/40">
      {/* Finished / After Image (Base layer) */}
      <img
        src={afterSrc}
        alt={afterLabel}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
      />

      {/* Raw / Before Image (Clipped layer) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        <img
          src={beforeSrc}
          alt={beforeLabel}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>

      {/* Labels */}
      <div className="pointer-events-none absolute top-4 left-4 px-3 py-1.5 rounded-lg bg-royal-950/85 backdrop-blur-md text-[11px] font-medium text-white border border-white/15">
        {beforeLabel}
      </div>
      <div className="pointer-events-none absolute top-4 right-4 px-3 py-1.5 rounded-lg bg-brand-green/95 backdrop-blur-md text-[11px] font-semibold text-white">
        {afterLabel}
      </div>

      {/* Divider Line & Handle */}
      <div
        className="pointer-events-none absolute inset-y-0 w-[2.5px] bg-brand-gold shadow-[0_0_18px_rgba(245,197,24,0.65)]"
        style={{ left: `${position}%` }}
      >
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-royal-900 border-2 border-brand-gold flex items-center justify-center text-white shadow-xl">
          <MoveHorizontal className="w-5 h-5" />
        </div>
      </div>

      {/* Accessible Range Control */}
      <input
        type="range"
        min={5}
        max={95}
        value={position}
        onChange={(e) => setPosition(Number(e.target.value))}
        aria-label="Drag to compare raw welded frame and finished steel door"
        className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10"
      />
    </div>
  );
}
