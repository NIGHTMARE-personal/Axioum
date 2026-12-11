import React from 'react';
import { evaluateBinaryRegister } from '../../utils/interactiveEngine';
import type { BinaryRegisterConfig } from '../../types/learning';

interface BinaryRegisterLabProps {
  config: BinaryRegisterConfig;
  bits: number[];
  onChangeBits: (next: number[]) => void;
  disabled?: boolean;
}

export function BinaryRegisterLab({
  config,
  bits,
  onChangeBits,
  disabled = false,
}: BinaryRegisterLabProps) {
  const { decimalValue, hexValue, meetsTarget } = evaluateBinaryRegister(bits, config);

  const toggleBit = (index: number) => {
    if (disabled) return;
    const next = [...bits];
    next[index] = next[index] === 1 ? 0 : 1;
    onChangeBits(next);
  };

  const activePowers = bits
    .map((bit, idx) => (bit === 1 ? 2 ** (bits.length - 1 - idx) : null))
    .filter((v): v is number => v !== null);

  return (
    <div className="space-y-5">
      <div className="bg-[#141414] border border-[#2B2B2B] rounded-2xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#9A9A9A]">
          <span className="font-semibold text-white">
            {config.contextLabel ?? `${config.bitCount}-Bit Hardware Register`}
          </span>
          <span className="font-mono tabular-nums">
            Target Decimal: <strong className="text-white">{config.targetDecimal}</strong>
          </span>
        </div>

        {/* Interactive Dark 3D Bit Columns */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
          {bits.map((bit, idx) => {
            const placeValue = 2 ** (bits.length - 1 - idx);
            const active = bit === 1;
            return (
              <button
                key={placeValue}
                type="button"
                aria-pressed={active}
                aria-label={`Bit ${placeValue}, currently ${bit}`}
                disabled={disabled}
                onClick={() => toggleBit(idx)}
                className={`flex flex-col items-center justify-center py-3 px-2 rounded-2xl border border-b-[3px] transition-all active:translate-y-[2px] min-h-[86px] ${
                  active
                    ? 'bg-[#3B66FF] border-[#6085FF] border-b-[#1E40AF] text-white'
                    : 'bg-[#1A1A1A] border-[#333333] border-b-[#0A0A0A] text-white hover:border-[#525252]'
                } disabled:opacity-75`}
              >
                <span
                  className={`font-mono text-[11px] font-bold tabular-nums mb-1 ${
                    active ? 'text-blue-100' : 'text-[#8A8A8A]'
                  }`}
                >
                  {placeValue}
                </span>
                <span className="font-mono text-2xl font-bold tabular-nums leading-none">
                  {bit}
                </span>
              </button>
            );
          })}
        </div>

        {/* Live Sum Breakdown */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#262626]">
          <div className="text-sm text-[#A1A1AA] font-mono tabular-nums">
            {activePowers.length > 0 ? activePowers.join(' + ') : '0'} ={' '}
            <span
              className={`font-bold text-base ${
                meetsTarget ? 'text-[#4ADE80]' : 'text-white'
              }`}
            >
              {decimalValue}
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-[#9A9A9A]">
            {config.showHex && <span>Hex: {hexValue}</span>}
            <span>
              Diff:{' '}
              {decimalValue === config.targetDecimal
                ? 'Exact Match'
                : `${decimalValue - config.targetDecimal > 0 ? '+' : ''}${decimalValue - config.targetDecimal}`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
