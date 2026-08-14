"use client";

import { SWATCH_LABELS } from "@/lib/state";

type Props = {
  colors: string[];
  onChange: (index: number, value: string) => void;
};

export default function ColorGrid({ colors, onChange }: Props) {
  return (
    <div className="mt-2 grid grid-cols-3 gap-2">
      {colors.map((color, i) => (
        <input
          key={i}
          type="color"
          value={color}
          aria-label={SWATCH_LABELS[i]}
          onChange={(e) => onChange(i, e.target.value)}
          className="h-[50px] w-full cursor-pointer overflow-hidden rounded-lg
                     border-2 border-white/10 bg-transparent p-0 transition
                     hover:border-white/25"
        />
      ))}
    </div>
  );
}
