import { useState } from 'react';
import { SafeImage } from '../../../shared/image/SafeImage';

interface SliderImage {
  src: string;
  alt: string;
}

/** Two images on top of each other. The range input makes it work with the keyboard. */
export function ImageSlider({ left, right }: { left: SliderImage; right: SliderImage }) {
  const [position, setPosition] = useState(50);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-2">
      <div className="rounded-panel bg-o-surface relative aspect-square overflow-hidden">
        <SafeImage src={right.src} alt={right.alt} className="absolute size-full object-contain" />
        {/* The wrapper has a background, so the image below does not show around this one. */}
        <div
          className="bg-o-surface absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <SafeImage src={left.src} alt={left.alt} className="size-full object-contain" />
        </div>
        <div
          aria-hidden="true"
          className="bg-o-accent absolute inset-y-0 w-0.5"
          style={{ left: `${position}%` }}
        />
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={position}
        aria-label="Posición del control deslizante"
        aria-valuetext={`${position}% de ${left.alt}`}
        className="accent-o-accent min-h-11 w-full"
        onChange={(event) => setPosition(Number(event.target.value))}
      />
      <p className="text-o-muted flex justify-between gap-4 text-xs">
        <span>{left.alt}</span>
        <span className="text-right">{right.alt}</span>
      </p>
    </div>
  );
}
