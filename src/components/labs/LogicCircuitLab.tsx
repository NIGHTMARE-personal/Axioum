import React from 'react';
import { evaluateLogicCircuit } from '../../utils/interactiveEngine';
import type { LogicCircuitConfig } from '../../types/learning';

interface LogicCircuitLabProps {
  config: LogicCircuitConfig;
  inputs: Record<string, boolean>;
  onChangeInputs: (next: Record<string, boolean>) => void;
  disabled?: boolean;
}

export function LogicCircuitLab({
  config,
  inputs,
  onChangeInputs,
  disabled = false,
}: LogicCircuitLabProps) {
  const evalResult = evaluateLogicCircuit(config, inputs);
  const inputCount = config.inputLabels.length;

  const inputCoords: Record<string, { x: number; y: number }> = {};
  config.inputLabels.forEach((lbl, idx) => {
    const y = inputCount === 2 ? (idx === 0 ? 74 : 166) : 52 + idx * 68;
    inputCoords[lbl] = { x: 86, y };
  });

  const gateCoords: Record<string, { x: number; y: number }> = {};
  const gateCount = config.gates.length;
  config.gates.forEach((gate, idx) => {
    const isFinal = gate.id === config.outputGateId;
    if (gateCount === 1) {
      gateCoords[gate.id] = { x: 280, y: 120 };
    } else if (gateCount === 2) {
      if (isFinal) {
        gateCoords[gate.id] = { x: 350, y: 120 };
      } else {
        const yAvg =
          gate.inputs.reduce((sum, id) => sum + (inputCoords[id]?.y ?? 120), 0) /
          Math.max(1, gate.inputs.length);
        gateCoords[gate.id] = { x: 215, y: yAvg };
      }
    } else {
      if (isFinal) {
        gateCoords[gate.id] = { x: 370, y: 120 };
      } else {
        const yPos = idx === 0 ? 78 : 162;
        gateCoords[gate.id] = { x: 225, y: yPos };
      }
    }
  });

  const outputCoord = { x: 492, y: 120 };

  const toggleInput = (label: string) => {
    if (disabled || config.lockedInputs?.[label] !== undefined) return;
    onChangeInputs({
      ...inputs,
      [label]: !inputs[label],
    });
  };

  return (
    <div className="space-y-5">
      {/* Dark Live SVG Schematic Stage */}
      <div className="bg-[#141414] border border-[#2B2B2B] rounded-2xl p-4 sm:p-5 overflow-x-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3 text-xs text-[#9A9A9A]">
          <span className="font-semibold text-white">Live Digital Circuit</span>
          <div className="flex items-center gap-3 font-mono tabular-nums">
            <span>Target Output: {config.targetOutput ? 'HIGH (1)' : 'LOW (0)'}</span>
            {typeof config.maxActiveInputs === 'number' && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Active Switches: {evalResult.activeInputCount}/{config.maxActiveInputs} max
                </span>
              </>
            )}
          </div>
        </div>

        <svg
          viewBox="0 0 560 240"
          className="w-full max-w-[560px] mx-auto h-auto select-none"
          role="img"
          aria-label="Interactive boolean logic gate circuit schematic"
        >
          <defs>
            <pattern id="circuit-grid-dark" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="#333333" opacity="0.8" />
            </pattern>
          </defs>
          <rect width="560" height="240" rx="12" fill="#0F0F0F" />
          <rect width="560" height="240" rx="12" fill="url(#circuit-grid-dark)" />

          {/* Wires from sources to gates */}
          {config.gates.map((gate) => {
            const target = gateCoords[gate.id];
            return gate.inputs.map((srcId, inIdx) => {
              const src = inputCoords[srcId] ?? gateCoords[srcId];
              if (!src || !target) return null;
              const active = Boolean(evalResult.nodeValues[srcId]);
              const yOffset =
                gate.inputs.length === 1 ? 0 : inIdx === 0 ? -12 : 12;
              const startX = src.x + 34;
              const startY = src.y;
              const endX = target.x - 36;
              const endY = target.y + yOffset;
              const midX = (startX + endX) / 2;
              const d = `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`;
              return (
                <g key={`${srcId}-${gate.id}-${inIdx}`}>
                  <path
                    d={d}
                    fill="none"
                    stroke={active ? '#3B66FF' : '#3A3A3A'}
                    strokeWidth={active ? 3.5 : 2}
                    strokeLinecap="round"
                  />
                  {active && (
                    <path
                      d={d}
                      fill="none"
                      stroke="#93C5FD"
                      strokeWidth={2}
                      strokeLinecap="round"
                      className="signal-flow-active"
                    />
                  )}
                </g>
              );
            });
          })}

          {/* Output wire from final gate to lamp */}
          {(() => {
            const finalGatePos = gateCoords[config.outputGateId];
            if (!finalGatePos) return null;
            const active = evalResult.outputValue;
            const d = `M ${finalGatePos.x + 36} ${finalGatePos.y} L ${outputCoord.x - 32} ${outputCoord.y}`;
            return (
              <g>
                <path
                  d={d}
                  fill="none"
                  stroke={active ? '#22C55E' : '#3A3A3A'}
                  strokeWidth={active ? 3.5 : 2}
                  strokeLinecap="round"
                />
                {active && (
                  <path
                    d={d}
                    fill="none"
                    stroke="#86EFAC"
                    strokeWidth={2}
                    className="signal-flow-active"
                  />
                )}
              </g>
            );
          })()}

          {/* Input Terminals */}
          {config.inputLabels.map((lbl) => {
            const pos = inputCoords[lbl];
            const active = Boolean(inputs[lbl]);
            return (
              <g key={lbl} transform={`translate(${pos.x}, ${pos.y})`}>
                <rect
                  x="-36"
                  y="-18"
                  width="70"
                  height="36"
                  rx="8"
                  fill={active ? '#1E2A4A' : '#181818'}
                  stroke={active ? '#3B66FF' : '#3D3D3D'}
                  strokeWidth={2}
                />
                <text
                  x="-12"
                  y="5"
                  textAnchor="middle"
                  className="font-mono text-xs font-semibold"
                  fill="#FFFFFF"
                >
                  {lbl}
                </text>
                <text
                  x="16"
                  y="5"
                  textAnchor="middle"
                  className="font-mono text-xs font-bold"
                  fill={active ? '#60A5FA' : '#8A8A8A'}
                >
                  {active ? '1' : '0'}
                </text>
              </g>
            );
          })}

          {/* Logic Gate Nodes */}
          {config.gates.map((gate) => {
            const pos = gateCoords[gate.id];
            const active = Boolean(evalResult.nodeValues[gate.id]);
            return (
              <g key={gate.id} transform={`translate(${pos.x}, ${pos.y})`}>
                <rect
                  x="-36"
                  y="-22"
                  width="72"
                  height="44"
                  rx="10"
                  fill={active ? '#1D4ED8' : '#1B1B1B'}
                  stroke={active ? '#60A5FA' : '#404040'}
                  strokeWidth={2}
                />
                <text
                  x="0"
                  y="-1"
                  textAnchor="middle"
                  className="font-mono text-[11px] font-bold"
                  fill="#FFFFFF"
                >
                  {gate.label ?? gate.type}
                </text>
                <text
                  x="0"
                  y="14"
                  textAnchor="middle"
                  className="font-mono text-[10px]"
                  fill={active ? '#DBEAFE' : '#8A8A8A'}
                >
                  OUT: {active ? '1' : '0'}
                </text>
              </g>
            );
          })}

          {/* Final Output Indicator */}
          <g transform={`translate(${outputCoord.x}, ${outputCoord.y})`}>
            <circle
              r="30"
              fill={evalResult.outputValue ? '#052E16' : '#181818'}
              stroke={evalResult.outputValue ? '#22C55E' : '#404040'}
              strokeWidth={2.5}
            />
            <text
              x="0"
              y="-2"
              textAnchor="middle"
              className="font-mono text-sm font-bold"
              fill={evalResult.outputValue ? '#4ADE80' : '#9A9A9A'}
            >
              {evalResult.outputValue ? '1' : '0'}
            </text>
            <text
              x="0"
              y="13"
              textAnchor="middle"
              className="font-mono text-[9px] font-semibold"
              fill={evalResult.outputValue ? '#86EFAC' : '#737373'}
            >
              {evalResult.outputValue ? 'HIGH' : 'LOW'}
            </text>
          </g>
        </svg>
      </div>

      {/* Dark Tactile 3D Switch Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {config.inputLabels.map((lbl) => {
            const active = Boolean(inputs[lbl]);
            return (
              <button
                key={lbl}
                type="button"
                aria-pressed={active}
                aria-label={`Toggle Input ${lbl}, currently ${active ? 'ON (1)' : 'OFF (0)'}`}
                disabled={disabled}
                onClick={() => toggleInput(lbl)}
                className={`inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl border border-b-[3px] text-sm font-bold min-h-[48px] whitespace-nowrap transition-all active:translate-y-[2px] ${
                  active
                    ? 'bg-[#3B66FF] text-white border-[#6085FF] border-b-[#1E40AF]'
                    : 'bg-[#181818] text-white border-[#333333] border-b-[#0A0A0A] hover:border-[#525252]'
                } disabled:opacity-75`}
              >
                <span>Input {lbl}</span>
                <span
                  className={`font-mono text-xs px-2 py-0.5 rounded-lg ${
                    active ? 'bg-white/20 text-white' : 'bg-[#262626] text-[#A1A1AA]'
                  }`}
                >
                  {active ? 'ON · 1' : 'OFF · 0'}
                </span>
              </button>
            );
          })}
        </div>

        {evalResult.constraintViolation && (
          <p className="text-xs font-bold text-[#FEF08A] bg-[#27200A] border border-[#CA8A04] px-3.5 py-2 rounded-xl">
            {evalResult.constraintViolation}
          </p>
        )}
      </div>
    </div>
  );
}
