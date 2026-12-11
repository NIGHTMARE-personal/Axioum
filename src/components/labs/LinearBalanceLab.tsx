import React from 'react';
import { evaluateLinearBalance } from '../../utils/interactiveEngine';
import type { LinearBalanceConfig } from '../../types/learning';

interface LinearBalanceLabProps {
  config: LinearBalanceConfig;
  mVal: number;
  bVal: number;
  onChangeM: (next: number) => void;
  onChangeB: (next: number) => void;
  disabled?: boolean;
}

export function LinearBalanceLab({
  config,
  mVal,
  bVal,
  onChangeM,
  onChangeB,
  disabled = false,
}: LinearBalanceLabProps) {
  const result = evaluateLinearBalance(config, mVal, bVal);

  if (config.mode === 'balance') {
    const slope = config.leftSlope ?? 2;
    const leftConst = config.leftConst ?? 0;
    const rightConst = config.rightConst ?? 10;

    return (
      <div className="space-y-5">
        <div className="bg-[#141414] border border-[#2B2B2B] rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-[#9A9A9A]">
            <span className="font-semibold text-white">Equilibrium Balance Beam</span>
            <span className="font-mono tabular-nums text-[#D4D4D8]">
              {slope}x + {leftConst} = {rightConst}
            </span>
          </div>

          <svg
            viewBox="0 0 520 220"
            className="w-full max-w-[520px] mx-auto h-auto select-none bg-[#0F0F0F] rounded-xl"
            role="img"
            aria-label={`Balance scale showing left pan value ${result.leftTotal} against right pan value ${result.rightTotal}`}
          >
            {/* Base Pedestal */}
            <polygon points="232,196 288,196 260,136" fill="#3B66FF" />
            <rect x="200" y="196" width="120" height="10" rx="4" fill="#1E3A8A" />

            {/* Tilting Beam Group */}
            <g
              style={{
                transformOrigin: '260px 136px',
                transform: `rotate(${result.tiltAngleDeg}deg)`,
                transition: 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              <rect x="82" y="131" width="356" height="10" rx="5" fill="#CA8A04" />
              <circle cx="260" cy="136" r="9" fill="#FACC15" stroke="#854D0E" strokeWidth="2" />

              {/* Left Pan */}
              <rect x="78" y="119" width="124" height="10" rx="3" fill="#525252" />
              {Array.from({ length: slope }).map((_, i) => (
                <g key={i} transform={`translate(${90 + i * 26}, 88)`}>
                  <rect
                    width="22"
                    height="28"
                    rx="4"
                    fill="#3B66FF"
                    stroke="#93C5FD"
                    strokeWidth="1.5"
                  />
                  <text
                    x="11"
                    y="18"
                    textAnchor="middle"
                    className="font-mono text-[11px] font-bold"
                    fill="#FFFFFF"
                  >
                    x
                  </text>
                </g>
              ))}
              {leftConst > 0 && (
                <g transform={`translate(${92 + slope * 26}, 96)`}>
                  <rect
                    width="34"
                    height="20"
                    rx="4"
                    fill="#262626"
                    stroke="#737373"
                    strokeWidth="1.5"
                  />
                  <text
                    x="17"
                    y="14"
                    textAnchor="middle"
                    className="font-mono text-[10px] font-semibold"
                    fill="#F5F5F5"
                  >
                    +{leftConst}
                  </text>
                </g>
              )}

              {/* Right Pan */}
              <rect x="318" y="119" width="124" height="10" rx="3" fill="#525252" />
              <rect
                x="346"
                y="76"
                width="68"
                height="40"
                rx="6"
                fill="#1F1F1F"
                stroke="#525252"
                strokeWidth="1.5"
              />
              <text
                x="380"
                y="101"
                textAnchor="middle"
                className="font-mono text-sm font-bold"
                fill="#FFFFFF"
              >
                {rightConst}
              </text>
            </g>

            {/* Live Pan Readouts */}
            <text
              x="140"
              y="28"
              textAnchor="middle"
              className="font-mono text-xs font-semibold"
              fill={result.meetsTarget ? '#4ADE80' : '#E5E5E5'}
            >
              Left Pan: {result.leftTotal}
            </text>
            <text
              x="260"
              y="28"
              textAnchor="middle"
              className="font-mono text-xs font-bold"
              fill={result.meetsTarget ? '#4ADE80' : '#9A9A9A'}
            >
              {result.meetsTarget ? '= BALANCED =' : result.leftTotal < result.rightTotal ? '< LIGHTER' : '> HEAVIER'}
            </text>
            <text
              x="380"
              y="28"
              textAnchor="middle"
              className="font-mono text-xs font-semibold"
              fill="#E5E5E5"
            >
              Right Pan: {result.rightTotal}
            </text>
          </svg>
        </div>

        <div className="bg-[#141414] border border-[#2B2B2B] rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="balance-x-slider" className="font-semibold text-white">
              Weight of each <span className="font-mono font-bold text-[#60A5FA]">x</span> block
            </label>
            <span className="font-mono font-bold text-base tabular-nums text-white">
              x = {mVal}
            </span>
          </div>
          <input
            id="balance-x-slider"
            type="range"
            min={config.minVal}
            max={config.maxVal}
            step={config.stepVal}
            value={mVal}
            disabled={disabled}
            onChange={(e) => onChangeM(Number(e.target.value))}
            className="w-full accent-[#3B66FF] h-2 bg-[#2A2A2A] rounded-lg cursor-pointer"
          />
          <div className="flex justify-between text-[11px] font-mono tabular-nums text-[#8A8A8A]">
            <span>{config.minVal}</span>
            <span>{Math.round((config.minVal + config.maxVal) / 2)}</span>
            <span>{config.maxVal}</span>
          </div>
        </div>
      </div>
    );
  }

  const toSvgX = (x: number) => 220 + x * 36;
  const toSvgY = (y: number) => 150 - y * 24;
  const x1 = -5;
  const x2 = 5;
  const y1 = mVal * x1 + bVal;
  const y2 = mVal * x2 + bVal;

  return (
    <div className="space-y-5">
      <div className="bg-[#141414] border border-[#2B2B2B] rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs text-[#9A9A9A]">
          <span className="font-semibold text-white">Coordinate Plane Visualizer</span>
          <span className="font-mono font-semibold tabular-nums text-[#60A5FA]">
            y = {mVal}x {bVal >= 0 ? `+ ${bVal}` : `- ${Math.abs(bVal)}`}
          </span>
        </div>

        <svg
          viewBox="0 0 440 260"
          className="w-full max-w-[460px] mx-auto h-auto bg-[#0F0F0F] rounded-xl border border-[#262626]"
          role="img"
          aria-label={`Coordinate graph plotting y equals ${mVal}x plus ${bVal}`}
        >
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((gx) => (
            <line
              key={`vx-${gx}`}
              x1={toSvgX(gx)}
              y1="10"
              x2={toSvgX(gx)}
              y2="250"
              stroke={gx === 0 ? '#525252' : '#222222'}
              strokeWidth={gx === 0 ? 1.5 : 1}
            />
          ))}
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((gy) => (
            <line
              key={`hy-${gy}`}
              x1="20"
              y1={toSvgY(gy)}
              x2="420"
              y2={toSvgY(gy)}
              stroke={gy === 0 ? '#525252' : '#222222'}
              strokeWidth={gy === 0 ? 1.5 : 1}
            />
          ))}

          <text x="410" y="144" className="font-mono text-[10px]" fill="#8A8A8A">
            x
          </text>
          <text x="226" y="20" className="font-mono text-[10px]" fill="#8A8A8A">
            y
          </text>

          <line
            x1={toSvgX(x1)}
            y1={toSvgY(y1)}
            x2={toSvgX(x2)}
            y2={toSvgY(y2)}
            stroke={result.meetsTarget ? '#22C55E' : '#3B66FF'}
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {(config.targetPoints ?? []).map((pt, idx) => {
            const onLine = Math.abs(mVal * pt.x + bVal - pt.y) < 0.01;
            return (
              <g key={idx} transform={`translate(${toSvgX(pt.x)}, ${toSvgY(pt.y)})`}>
                <circle
                  r="9"
                  fill={onLine ? '#052E16' : '#27200A'}
                  stroke={onLine ? '#22C55E' : '#FACC15'}
                  strokeWidth="2"
                />
                <circle r="3.5" fill={onLine ? '#4ADE80' : '#FACC15'} />
                <text
                  x="12"
                  y="-8"
                  className="font-mono text-[10px] font-semibold"
                  fill="#F5F5F5"
                >
                  ({pt.x}, {pt.y})
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#141414] border border-[#2B2B2B] rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="slope-m-slider" className="font-bold text-white">
              Slope (m)
            </label>
            <span className="font-mono font-bold tabular-nums text-white">{mVal}</span>
          </div>
          <input
            id="slope-m-slider"
            type="range"
            min={config.minVal}
            max={config.maxVal}
            step={config.stepVal}
            value={mVal}
            disabled={disabled}
            onChange={(e) => onChangeM(Number(e.target.value))}
            className="w-full accent-[#3B66FF] h-2 bg-[#2A2A2A] rounded-lg cursor-pointer"
          />
        </div>

        <div className="bg-[#141414] border border-[#2B2B2B] rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="intercept-b-slider" className="font-bold text-white">
              Y-Intercept (b)
            </label>
            <span className="font-mono font-bold tabular-nums text-white">{bVal}</span>
          </div>
          <input
            id="intercept-b-slider"
            type="range"
            min={config.minVal}
            max={config.maxVal}
            step={config.stepVal}
            value={bVal}
            disabled={disabled}
            onChange={(e) => onChangeB(Number(e.target.value))}
            className="w-full accent-[#3B66FF] h-2 bg-[#2A2A2A] rounded-lg cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
