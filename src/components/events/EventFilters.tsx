"use client";

import { CATEGORIES } from "@/lib/mock-events";

interface EventFiltersProps {
  selected: string;
  onChange: (slug: string) => void;
}

export default function EventFilters({ selected, onChange }: EventFiltersProps) {
  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-none pb-0.5">
      {CATEGORIES.map((cat) => (
        <button
          key={cat.slug}
          onClick={() => onChange(cat.slug)}
          className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-full transition-all duration-150 ${
            selected === cat.slug
              ? "bg-white text-black shadow-sm"
              : "bg-white/10 text-zinc-300 hover:bg-white/15 hover:text-white"
          }`}
        >
          {cat.label}
        </button>
      ))}
    </div>
  );
}
