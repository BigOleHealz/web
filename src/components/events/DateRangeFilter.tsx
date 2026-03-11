"use client";

import { useState } from "react";
import { ChevronDown, X, Calendar } from "lucide-react";
import { format, startOfDay, endOfDay, addDays } from "date-fns";

export type DateRange = { start: Date; end: Date } | null;

type Preset = {
  id: string;
  label: string;
  range: () => DateRange;
};

function nextWeekdayDate(targetDay: number): Date {
  const d = new Date();
  const today = d.getDay();
  const diff = (targetDay - today + 7) % 7 || 7;
  return addDays(startOfDay(d), diff);
}

const PRESETS: Preset[] = [
  {
    id: "today",
    label: "Today",
    range: () => {
      const d = new Date();
      return { start: startOfDay(d), end: endOfDay(d) };
    },
  },
  {
    id: "tomorrow",
    label: "Tomorrow",
    range: () => {
      const d = addDays(new Date(), 1);
      return { start: startOfDay(d), end: endOfDay(d) };
    },
  },
  {
    id: "weekend",
    label: "This Weekend",
    range: () => {
      const sat = nextWeekdayDate(6);
      const sun = addDays(sat, 1);
      return { start: startOfDay(sat), end: endOfDay(sun) };
    },
  },
  {
    id: "week",
    label: "This Week",
    range: () => {
      const today = new Date();
      return { start: startOfDay(today), end: endOfDay(addDays(today, 7)) };
    },
  },
  {
    id: "twoweeks",
    label: "Next 2 Weeks",
    range: () => {
      const today = new Date();
      return { start: startOfDay(today), end: endOfDay(addDays(today, 14)) };
    },
  },
  { id: "custom", label: "Custom", range: () => null },
];

interface DateRangeFilterProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

export default function DateRangeFilter({ value, onChange }: DateRangeFilterProps) {
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [showCustom, setShowCustom] = useState(false);
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [expanded, setExpanded] = useState(true);

  const handlePreset = (preset: Preset) => {
    if (preset.id === "custom") {
      setActivePreset("custom");
      setShowCustom(true);
      return;
    }
    setShowCustom(false);
    setActivePreset(preset.id);
    onChange(preset.range());
  };

  const handleCustomApply = () => {
    if (!customStart || !customEnd) return;
    onChange({
      start: startOfDay(new Date(customStart)),
      end: endOfDay(new Date(customEnd)),
    });
  };

  const handleClear = () => {
    setActivePreset(null);
    setShowCustom(false);
    setCustomStart("");
    setCustomEnd("");
    onChange(null);
  };

  const rangeLabel = value
    ? `${format(value.start, "MMM d")} – ${format(value.end, "MMM d")}`
    : null;

  return (
    <div className="space-y-2">
      {/* Section header */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setExpanded((p) => !p)}
        onKeyDown={(e) => e.key === "Enter" && setExpanded((p) => !p)}
        className="flex items-center justify-between w-full text-xs font-medium text-zinc-500 uppercase tracking-wider hover:text-zinc-300 transition-colors cursor-pointer select-none"
      >
        <div className="flex items-center gap-1.5">
          <Calendar size={12} />
          <span>Date</span>
          {rangeLabel && (
            <span className="normal-case tracking-normal font-semibold text-violet-400 ml-1">
              · {rangeLabel}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {value && (
            <button
              onClick={(e) => { e.stopPropagation(); handleClear(); }}
              className="w-4 h-4 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 text-zinc-400 hover:text-white transition-colors"
            >
              <X size={9} />
            </button>
          )}
          <ChevronDown
            size={13}
            className={`text-zinc-600 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
          />
        </div>
      </div>

      {expanded && (
        <div className="space-y-2">
          {/* Preset chips */}
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => {
              const isActive = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => handlePreset(preset)}
                  className={`text-xs font-medium px-2.5 py-1 rounded-full transition-all duration-150 ${
                    isActive
                      ? "bg-violet-600 text-white shadow-sm shadow-violet-900"
                      : "bg-white/8 text-zinc-400 hover:bg-white/12 hover:text-white"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Custom date inputs */}
          {showCustom && (
            <div className="space-y-2 pt-0.5">
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs text-zinc-600">From</label>
                  <input
                    type="date"
                    value={customStart}
                    onChange={(e) => setCustomStart(e.target.value)}
                    className="w-full bg-white/6 border border-white/10 rounded-lg px-2.5 py-1.5 text-white text-xs outline-none focus:border-violet-500 transition-colors [color-scheme:dark]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-zinc-600">To</label>
                  <input
                    type="date"
                    value={customEnd}
                    min={customStart}
                    onChange={(e) => setCustomEnd(e.target.value)}
                    className="w-full bg-white/6 border border-white/10 rounded-lg px-2.5 py-1.5 text-white text-xs outline-none focus:border-violet-500 transition-colors [color-scheme:dark]"
                  />
                </div>
              </div>
              <button
                onClick={handleCustomApply}
                disabled={!customStart || !customEnd}
                className={`w-full text-xs font-semibold py-2 rounded-lg transition-colors ${
                  customStart && customEnd
                    ? "bg-violet-600 hover:bg-violet-500 text-white"
                    : "bg-white/5 text-zinc-600 cursor-not-allowed"
                }`}
              >
                Apply Range
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
