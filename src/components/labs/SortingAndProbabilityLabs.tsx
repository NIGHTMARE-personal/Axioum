import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { evaluateProbabilityLab, evaluateSortingLab } from '../../utils/interactiveEngine';
import type { ProbabilityLabConfig, SortingLabConfig } from '../../types/learning';

interface SortingLabProps {
  config: SortingLabConfig;
  items: number[];
  swapsUsed: number;
  onSwap: (nextItems: number[], nextSwaps: number) => void;
  onReset: () => void;
  disabled?: boolean;
}

export function SortingLab({
  config,
  items,
  swapsUsed,
  onSwap,
  onReset,
  disabled = false,
}: SortingLabProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const status = evaluateSortingLab(items, swapsUsed, config);

  const handleTileClick = (idx: number) => {
    if (disabled) return;
    if (selectedIndex === null) {
      setSelectedIndex(idx);
      return;
    }
    if (selectedIndex === idx) {
      setSelectedIndex(null);
      return;
    }
    const next = [...items];
    const tmp = next[selectedIndex];
    next[selectedIndex] = next[idx];
    next[idx] = tmp;
    setSelectedIndex(null);
    onSwap(next, swapsUsed + 1);
  };

  return (
    <div className="bg-[#141414] border border-[#2B2B2B] rounded-2xl p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#9A9A9A]">
        <span className="font-semibold text-white">
          Click two tiles to swap them into {config.order === 'asc' ? 'ascending' : 'descending'} order
        </span>
        <div className="flex items-center gap-4 font-mono tabular-nums">
          <span className={swapsUsed > config.maxSwaps ? 'text-[#F87171] font-semibold' : 'text-[#D4D4D8]'}>
            Swaps: {swapsUsed} / {config.maxSwaps} max
          </span>
          <button
            type="button"
            disabled={disabled || swapsUsed === 0}
            onClick={() => {
              setSelectedIndex(null);
              onReset();
            }}
            className="inline-flex items-center gap-1.5 text-[#A1A1AA] hover:text-white disabled:opacity-40 font-sans font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-center gap-3 py-4">
        {items.map((val, idx) => {
          const isSelected = selectedIndex === idx;
          const barHeight = Math.max(44, Math.min(128, Math.round((val / Math.max(...items, 1)) * 120)));
          return (
            <button
              key={`${idx}-${val}`}
              type="button"
              disabled={disabled}
              aria-pressed={isSelected}
              aria-label={`Array position ${idx + 1}, value ${val}`}
              onClick={() => handleTileClick(idx)}
              className={`flex flex-col items-center justify-end w-16 sm:w-20 rounded-2xl border border-b-[3px] p-2.5 transition-all active:translate-y-[2px] ${
                isSelected
                  ? 'bg-[#1E2A4A] border-[#3B66FF] border-b-[#1E40AF]'
                  : status.sorted
                    ? 'bg-[#052E16] border-[#22C55E] border-b-[#16A34A]'
                    : 'bg-[#1A1A1A] border-[#333333] border-b-[#0A0A0A] hover:border-[#525252]'
              }`}
              style={{ height: `${barHeight + 36}px` }}
            >
              <span className="font-mono text-lg font-bold tabular-nums text-white">
                {val}
              </span>
              <span className="font-mono text-[10px] text-[#8A8A8A] mt-1">[{idx}]</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface ProbabilityLabProps {
  config: ProbabilityLabConfig;
  countA: number;
  onChangeCountA: (next: number) => void;
  disabled?: boolean;
}

export function ProbabilityLab({
  config,
  countA,
  onChangeCountA,
  disabled = false,
}: ProbabilityLabProps) {
  const result = evaluateProbabilityLab(countA, config);
  const countB = config.totalItems - countA;

  return (
    <div className="space-y-5">
      <div className="bg-[#141414] border border-[#2B2B2B] rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#9A9A9A]">
          <span className="font-semibold text-white">
            Urn Composition ({config.draws === 1 ? 'Single Draw' : config.withReplacement ? '2 Draws · With Replacement' : '2 Draws · Without Replacement'})
          </span>
          <span className="font-mono tabular-nums">
            Target P: <strong className="text-white">{config.targetNumerator}/{config.targetDenominator}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 py-4 bg-[#0F0F0F] rounded-xl border border-[#262626] px-4">
          {Array.from({ length: config.totalItems }).map((_, idx) => {
            const isA = idx < countA;
            return (
              <div
                key={idx}
                className={`w-10 h-10 rounded-full flex items-center justify-center font-mono text-xs font-bold border ${
                  isA
                    ? 'bg-[#16A34A] border-[#4ADE80] text-white'
                    : 'bg-[#FACC15] border-[#FEF08A] text-[#111111]'
                }`}
                aria-label={isA ? config.itemALabel : config.itemBLabel}
              >
                {isA ? 'E' : 'M'}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
          <div className="bg-[#181818] border border-[#2B2B2B] rounded-2xl p-3">
            <div className="text-xs font-medium text-[#9A9A9A]">{config.itemALabel} / {config.itemBLabel}</div>
            <div className="font-mono text-base font-bold tabular-nums text-white mt-1">
              {countA} / {countB}
            </div>
          </div>
          <div className="bg-[#181818] border border-[#2B2B2B] rounded-2xl p-3">
            <div className="text-xs font-medium text-[#9A9A9A]">Exact Fraction</div>
            <div
              className={`font-mono text-base font-bold tabular-nums mt-1 ${
                result.meetsTarget ? 'text-[#4ADE80]' : 'text-[#60A5FA]'
              }`}
            >
              {result.reducedNum}/{result.reducedDen}
            </div>
          </div>
          <div className="bg-[#181818] border border-[#2B2B2B] rounded-2xl p-3">
            <div className="text-xs font-medium text-[#9A9A9A]">Probability (%)</div>
            <div className="font-mono text-base font-bold tabular-nums text-white mt-1">
              {result.percentage}%
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#141414] border border-[#2B2B2B] rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between text-sm">
          <label htmlFor="prob-emerald-slider" className="font-semibold text-white">
            Number of {config.itemALabel} spheres
          </label>
          <span className="font-mono font-bold tabular-nums text-[#4ADE80]">
            {countA} of {config.totalItems}
          </span>
        </div>
        <input
          id="prob-emerald-slider"
          type="range"
          min={0}
          max={config.totalItems}
          step={1}
          value={countA}
          disabled={disabled}
          onChange={(e) => onChangeCountA(Number(e.target.value))}
          className="w-full accent-[#22C55E] h-2 bg-[#2A2A2A] rounded-lg cursor-pointer"
        />
      </div>
    </div>
  );
}
