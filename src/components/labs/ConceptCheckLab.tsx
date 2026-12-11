import React from 'react';
import type { ConceptCheckConfig } from '../../types/learning';

interface ConceptCheckLabProps {
  config: ConceptCheckConfig;
  selectedOptionId: string | null;
  onSelectOption: (id: string) => void;
  disabled?: boolean;
  revealedCorrectId?: string | null;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function ConceptDiagram({ kind }: { kind?: ConceptCheckConfig['visualDiagram'] }) {
  if (!kind) return null;

  return (
    <div className="bg-[#141414] border border-[#2B2B2B] rounded-2xl p-5 flex items-center justify-center">
      {kind === 'venn-logic' && (
        <svg viewBox="0 0 320 140" className="w-full max-w-[300px] h-auto" aria-hidden="true">
          <rect x="12" y="12" width="296" height="116" rx="12" fill="#0F0F0F" stroke="#333333" strokeWidth="1.5" />
          <circle cx="130" cy="70" r="42" fill="#3B66FF" fillOpacity="0.25" stroke="#60A5FA" strokeWidth="2.5" />
          <circle cx="190" cy="70" r="42" fill="#F59E0B" fillOpacity="0.25" stroke="#FACC15" strokeWidth="2.5" />
          <text x="108" y="75" className="font-mono text-sm font-bold" fill="#93C5FD">A</text>
          <text x="204" y="75" className="font-mono text-sm font-bold" fill="#FDE047">B</text>
          <text x="26" y="30" className="font-mono text-[10px] font-semibold" fill="#8A8A8A">Universe U</text>
        </svg>
      )}
      {kind === 'parabola' && (
        <svg viewBox="0 0 320 140" className="w-full max-w-[300px] h-auto" aria-hidden="true">
          <line x1="24" y1="115" x2="296" y2="115" stroke="#404040" strokeWidth="2" />
          <line x1="70" y1="15" x2="70" y2="128" stroke="#404040" strokeWidth="2" />
          <path d="M 105 22 Q 180 164 255 22" fill="none" stroke="#3B66FF" strokeWidth="3.5" />
          <circle cx="180" cy="93" r="6" fill="#22C55E" />
          <text x="192" y="97" className="font-mono text-[11px] font-bold" fill="#4ADE80">Vertex (3, 2)</text>
        </svg>
      )}
      {kind === 'big-o' && (
        <svg viewBox="0 0 320 140" className="w-full max-w-[300px] h-auto" aria-hidden="true">
          <line x1="36" y1="118" x2="296" y2="118" stroke="#404040" strokeWidth="2" />
          <line x1="36" y1="16" x2="36" y2="118" stroke="#404040" strokeWidth="2" />
          <path d="M 36 118 L 280 28" fill="none" stroke="#737373" strokeWidth="2" strokeDasharray="5 4" />
          <path d="M 36 118 Q 110 85 280 78" fill="none" stroke="#22C55E" strokeWidth="3.5" />
          <text x="218" y="36" className="font-mono text-[10px] font-semibold" fill="#9A9A9A">O(n)</text>
          <text x="214" y="70" className="font-mono text-[11px] font-bold" fill="#4ADE80">O(log n)</text>
        </svg>
      )}
      {kind === 'bayes-grid' && (
        <svg viewBox="0 0 320 140" className="w-full max-w-[300px] h-auto" aria-hidden="true">
          <rect x="20" y="24" width="120" height="86" rx="12" fill="#052E16" stroke="#22C55E" strokeWidth="2" />
          <text x="80" y="60" textAnchor="middle" className="font-mono text-sm font-bold" fill="#4ADE80">10 True +</text>
          <text x="80" y="78" textAnchor="middle" className="font-mono text-[10px]" fill="#86EFAC">Has Trait</text>
          <rect x="160" y="24" width="140" height="86" rx="12" fill="#27200A" stroke="#EAB308" strokeWidth="2" />
          <text x="230" y="60" textAnchor="middle" className="font-mono text-sm font-bold" fill="#FACC15">50 False +</text>
          <text x="230" y="78" textAnchor="middle" className="font-mono text-[10px]" fill="#FEF08A">Healthy</text>
        </svg>
      )}
      {kind === 'force-vector' && (
        <svg viewBox="0 0 320 120" className="w-full max-w-[300px] h-auto" aria-hidden="true">
          <line x1="30" y1="60" x2="290" y2="60" stroke="#404040" strokeWidth="2" strokeDasharray="6 4" />
          <rect x="115" y="42" width="54" height="36" rx="10" fill="#262626" stroke="#525252" strokeWidth="2" />
          <line x1="176" y1="60" x2="246" y2="60" stroke="#3B66FF" strokeWidth="3.5" />
          <polygon points="246,53 262,60 246,67" fill="#3B66FF" />
          <text x="192" y="46" className="font-mono text-[11px] font-bold" fill="#60A5FA">v = 12 km/s</text>
        </svg>
      )}
      {kind === 'modular-clock' && (
        <svg viewBox="0 0 240 140" className="w-full max-w-[220px] h-auto" aria-hidden="true">
          <circle cx="120" cy="70" r="52" fill="#0F0F0F" stroke="#525252" strokeWidth="3" />
          <text x="120" y="34" textAnchor="middle" className="font-mono text-xs font-bold" fill="#FFFFFF">12</text>
          <text x="158" y="74" textAnchor="middle" className="font-mono text-xs font-bold" fill="#FFFFFF">3</text>
          <text x="120" y="114" textAnchor="middle" className="font-mono text-xs font-bold" fill="#FFFFFF">6</text>
          <text x="82" y="74" textAnchor="middle" className="font-mono text-xs font-bold" fill="#FFFFFF">9</text>
          <line x1="120" y1="70" x2="92" y2="70" stroke="#3B66FF" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="120" cy="70" r="4.5" fill="#FACC15" />
        </svg>
      )}
    </div>
  );
}

export function ConceptCheckLab({
  config,
  selectedOptionId,
  onSelectOption,
  disabled = false,
  revealedCorrectId = null,
}: ConceptCheckLabProps) {
  return (
    <div className="space-y-5">
      <ConceptDiagram kind={config.visualDiagram} />

      <div
        className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
        role="radiogroup"
        aria-label="Answer choices"
      >
        {config.options.map((opt, idx) => {
          const isSelected = selectedOptionId === opt.id;
          const isCorrectHighlight = revealedCorrectId === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={disabled}
              onClick={() => onSelectOption(opt.id)}
              className={`text-left p-4 rounded-2xl border border-b-[3px] transition-all active:translate-y-[2px] flex items-start gap-3.5 min-h-[76px] ${
                isCorrectHighlight
                  ? 'bg-[#052E16] border-[#22C55E] border-b-[#16A34A] text-white'
                  : isSelected
                    ? 'bg-[#17213A] border-[#3B66FF] border-b-[#1E40AF] text-white'
                    : 'bg-[#141414] border-[#2D2D2D] border-b-[#0A0A0A] hover:border-[#4F4F4F] text-white'
              } disabled:opacity-90`}
            >
              <span
                aria-hidden="true"
                className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 border ${
                  isCorrectHighlight
                    ? 'bg-[#22C55E] border-[#4ADE80] text-[#052E16]'
                    : isSelected
                      ? 'bg-[#3B66FF] border-[#6085FF] text-white'
                      : 'bg-[#1F1F1F] border-[#383838] text-[#A1A1AA]'
                }`}
              >
                {OPTION_LETTERS[idx] ?? idx + 1}
              </span>
              <div className="min-w-0">
                <div className="font-bold text-[15px] text-white leading-snug">
                  {opt.label}
                </div>
                {opt.detail && (
                  <div className="text-xs text-[#9A9A9A] mt-1">{opt.detail}</div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
