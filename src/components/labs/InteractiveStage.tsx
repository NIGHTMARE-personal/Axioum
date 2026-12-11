import React, { useEffect, useState } from 'react';
import { CheckCircle2, HelpCircle, Square, Volume2, XCircle } from 'lucide-react';
import type { InteractiveWidgetConfig } from '../../types/learning';
import { soundEngine } from '../../utils/soundEngine';
import { voicePlayer } from '../../services/tutorClient';
import {
  evaluateBinaryRegister,
  evaluateLinearBalance,
  evaluateLogicCircuit,
  evaluateProbabilityLab,
  evaluateShortestPath,
  evaluateSortingLab,
} from '../../utils/interactiveEngine';
import { LogicCircuitLab } from './LogicCircuitLab';
import { BinaryRegisterLab } from './BinaryRegisterLab';
import { LinearBalanceLab } from './LinearBalanceLab';
import { ShortestPathLab } from './ShortestPathLab';
import { ProbabilityLab, SortingLab } from './SortingAndProbabilityLabs';
import { ConceptCheckLab } from './ConceptCheckLab';

interface InteractiveStageProps {
  stepKey: string;
  widget: InteractiveWidgetConfig;
  hint: string;
  explanation: string;
  onSolved: (attempts: number) => void;
  actionLabelWhenSolved?: string;
  onContinue?: () => void;
  alreadySolved?: boolean;
  stickyBottomBar?: boolean;
  rightSidebarOffset?: boolean;
}

export function InteractiveStage({
  stepKey,
  widget,
  hint,
  explanation,
  onSolved,
  actionLabelWhenSolved = 'Continue',
  onContinue,
  alreadySolved = false,
  stickyBottomBar = false,
  rightSidebarOffset = false,
}: InteractiveStageProps) {
  const [logicInputs, setLogicInputs] = useState<Record<string, boolean>>({});
  const [bits, setBits] = useState<number[]>([]);
  const [mVal, setMVal] = useState<number>(0);
  const [bVal, setBVal] = useState<number>(0);
  const [graphPath, setGraphPath] = useState<string[]>([]);
  const [sortItems, setSortItems] = useState<number[]>([]);
  const [swapsUsed, setSwapsUsed] = useState<number>(0);
  const [probCountA, setProbCountA] = useState<number>(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);

  const [status, setStatus] = useState<'idle' | 'incorrect' | 'correct'>(
    alreadySolved ? 'correct' : 'idle'
  );
  const [feedbackDetail, setFeedbackDetail] = useState<string>('');
  const [attempts, setAttempts] = useState<number>(0);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [isSpeakingExplanation, setIsSpeakingExplanation] = useState<boolean>(false);

  // Reset interactive lab state strictly when stepKey changes (never wipe solved inputs when alreadySolved flips true)
  useEffect(() => {
    voicePlayer.stop();
    setIsSpeakingExplanation(false);
    setStatus(alreadySolved ? 'correct' : 'idle');
    setFeedbackDetail('');
    setAttempts(0);
    setShowHint(false);
    setSelectedChoice(null);

    switch (widget.type) {
      case 'logic-circuit':
        setLogicInputs({ ...widget.initialInputs });
        break;
      case 'binary-register':
        setBits(
          widget.initialBits
            ? [...widget.initialBits]
            : Array.from({ length: widget.bitCount }, () => 0)
        );
        break;
      case 'linear-balance':
        setMVal(widget.initialM);
        setBVal(widget.initialB ?? 0);
        break;
      case 'shortest-path':
        setGraphPath([widget.startId]);
        break;
      case 'sorting-lab':
        setSortItems([...widget.initialArray]);
        setSwapsUsed(0);
        break;
      case 'probability-lab':
        setProbCountA(widget.initialCountA);
        break;
      case 'concept-check':
        setSelectedChoice(null);
        break;
    }
    return () => {
      voicePlayer.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepKey]);

  const handleToggleExplanationVoice = () => {
    if (isSpeakingExplanation) {
      voicePlayer.stop();
      setIsSpeakingExplanation(false);
      return;
    }
    soundEngine.playTap();
    setIsSpeakingExplanation(true);
    void voicePlayer
      .speak(explanation, (_lvl, speaking) => {
        setIsSpeakingExplanation(speaking);
      })
      .catch(() => {
        setIsSpeakingExplanation(false);
      });
  };

  const handleCheck = () => {
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    let isCorrect = false;
    let detail = '';

    switch (widget.type) {
      case 'logic-circuit': {
        const res = evaluateLogicCircuit(widget, logicInputs);
        isCorrect = res.meetsTarget;
        if (!isCorrect) {
          detail =
            res.constraintViolation ??
            `Current output is ${res.outputValue ? 'HIGH (1)' : 'LOW (0)'}, but the target is ${widget.targetOutput ? 'HIGH (1)' : 'LOW (0)'}.`;
        }
        break;
      }
      case 'binary-register': {
        const res = evaluateBinaryRegister(bits, widget);
        isCorrect = res.meetsTarget;
        if (!isCorrect) {
          detail = `Current register value is ${res.decimalValue}. Adjust bits to reach ${widget.targetDecimal}.`;
        }
        break;
      }
      case 'linear-balance': {
        const res = evaluateLinearBalance(widget, mVal, bVal);
        isCorrect = res.meetsTarget;
        if (!isCorrect) {
          detail =
            widget.mode === 'balance'
              ? `Left pan equals ${res.leftTotal}, while right pan equals ${res.rightTotal}.`
              : 'Your line does not yet pass through both target waypoints.';
        }
        break;
      }
      case 'shortest-path': {
        const res = evaluateShortestPath(graphPath, widget);
        isCorrect = res.meetsTarget;
        if (!isCorrect) {
          detail = !res.reachesEnd
            ? `Extend your route until it reaches destination ${widget.endId}.`
            : `Your route cost is ${res.totalCost}, but a shorter route of cost ${widget.optimalCost} exists.`;
        }
        break;
      }
      case 'sorting-lab': {
        const res = evaluateSortingLab(sortItems, swapsUsed, widget);
        isCorrect = res.meetsTarget;
        if (!isCorrect) {
          detail = !res.sorted
            ? 'The tiles are not fully sorted yet.'
            : `Sorted in ${swapsUsed} swaps, which exceeds the ${widget.maxSwaps}-swap budget. Reset and try a shorter sequence.`;
        }
        break;
      }
      case 'probability-lab': {
        const res = evaluateProbabilityLab(probCountA, widget);
        isCorrect = res.meetsTarget;
        if (!isCorrect) {
          detail = `Current probability is ${res.reducedNum}/${res.reducedDen} (${res.percentage}%). Tune the slider to match ${widget.targetNumerator}/${widget.targetDenominator}.`;
        }
        break;
      }
      case 'concept-check': {
        if (!selectedChoice) {
          setStatus('incorrect');
          setFeedbackDetail('Select one of the choices above before checking.');
          return;
        }
        isCorrect = selectedChoice === widget.correctOptionId;
        if (!isCorrect) {
          detail = 'That choice does not match the principle. Review the diagram or open a hint.';
        }
        break;
      }
    }

    if (isCorrect) {
      soundEngine.playCorrect();
      setStatus('correct');
      setFeedbackDetail('');
      onSolved(nextAttempts);
    } else {
      soundEngine.playIncorrect();
      setStatus('incorrect');
      setFeedbackDetail(detail);
    }
  };

  const feedbackFooterContent = (
    <div
      className={`${
        stickyBottomBar
          ? 'max-w-[700px] mx-auto px-4 sm:px-6 py-4'
          : 'p-4 sm:p-5 rounded-2xl border'
      } ${
        !stickyBottomBar && status === 'correct'
          ? 'bg-[#052E16] border-[#22C55E]'
          : !stickyBottomBar && status === 'incorrect'
            ? 'bg-[#2C0B0E] border-[#EF4444]'
            : !stickyBottomBar
              ? 'bg-[#181818] border-[#2B2B2B]'
              : ''
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Status Explanation OR Hint Trigger */}
        <div className="flex-1 min-w-0">
          {status === 'correct' ? (
            <div role="status" className="flex items-start gap-3">
              <CheckCircle2
                className="w-6 h-6 text-[#4ADE80] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-bold text-base text-[#ECFDF5]">Correct!</span>
                  <button
                    type="button"
                    onClick={handleToggleExplanationVoice}
                    aria-label={isSpeakingExplanation ? 'Stop reading explanation' : 'Read explanation aloud'}
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#14532D] text-[#BBF7D0] border border-[#22C55E]/40 hover:bg-[#166534] transition-colors"
                  >
                    {isSpeakingExplanation ? (
                      <>
                        <Square className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3 h-3" aria-hidden="true" />
                        Listen
                      </>
                    )}
                  </button>
                </div>
                <p className="text-sm text-[#BBF7D0] leading-relaxed mt-0.5">
                  {explanation}
                </p>
              </div>
            </div>
          ) : status === 'incorrect' ? (
            <div role="status" className="flex items-start gap-3">
              <XCircle
                className="w-6 h-6 text-[#F87171] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <div className="font-bold text-base text-[#FEE2E2]">Not quite yet</div>
                <p className="text-sm text-[#FECACA] mt-0.5">{feedbackDetail}</p>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setShowHint((prev) => !prev);
              }}
              className="b-btn b-btn-outline inline-flex items-center gap-2 px-4 py-2 text-xs whitespace-nowrap"
            >
              <HelpCircle className="w-4 h-4 text-[#9A9A9A]" aria-hidden="true" />
              {showHint ? 'Hide Hint' : 'Why? / Hint'}
            </button>
          )}
        </div>

        {/* Right: Primary Tactile Action */}
        <div className="shrink-0 flex items-center gap-2.5">
          {status !== 'correct' ? (
            <button
              type="button"
              onClick={handleCheck}
              className="b-btn b-btn-green w-full sm:w-auto px-8 py-3 text-sm min-h-[48px] whitespace-nowrap"
            >
              Check
            </button>
          ) : (
            onContinue && (
              <button
                type="button"
                onClick={onContinue}
                className="b-btn b-btn-green w-full sm:w-auto px-8 py-3 text-sm min-h-[48px] whitespace-nowrap"
              >
                {actionLabelWhenSolved}
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Active Manipulable Stage */}
      {widget.type === 'logic-circuit' && (
        <LogicCircuitLab
          config={widget}
          inputs={logicInputs}
          onChangeInputs={(next) => {
            soundEngine.playTap();
            setLogicInputs(next);
            if (status === 'incorrect') setStatus('idle');
          }}
          disabled={status === 'correct'}
        />
      )}

      {widget.type === 'binary-register' && (
        <BinaryRegisterLab
          config={widget}
          bits={bits}
          onChangeBits={(next) => {
            soundEngine.playTap();
            setBits(next);
            if (status === 'incorrect') setStatus('idle');
          }}
          disabled={status === 'correct'}
        />
      )}

      {widget.type === 'linear-balance' && (
        <LinearBalanceLab
          config={widget}
          mVal={mVal}
          bVal={bVal}
          onChangeM={(next) => {
            soundEngine.playTap();
            setMVal(next);
            if (status === 'incorrect') setStatus('idle');
          }}
          onChangeB={(next) => {
            soundEngine.playTap();
            setBVal(next);
            if (status === 'incorrect') setStatus('idle');
          }}
          disabled={status === 'correct'}
        />
      )}

      {widget.type === 'shortest-path' && (
        <ShortestPathLab
          config={widget}
          path={graphPath}
          onChangePath={(next) => {
            soundEngine.playTap();
            setGraphPath(next);
            if (status === 'incorrect') setStatus('idle');
          }}
          disabled={status === 'correct'}
        />
      )}

      {widget.type === 'sorting-lab' && (
        <SortingLab
          config={widget}
          items={sortItems}
          swapsUsed={swapsUsed}
          onSwap={(nextItems, nextSwaps) => {
            soundEngine.playTap();
            setSortItems(nextItems);
            setSwapsUsed(nextSwaps);
            if (status === 'incorrect') setStatus('idle');
          }}
          onReset={() => {
            soundEngine.playTap();
            setSortItems([...widget.initialArray]);
            setSwapsUsed(0);
            setStatus('idle');
          }}
          disabled={status === 'correct'}
        />
      )}

      {widget.type === 'probability-lab' && (
        <ProbabilityLab
          config={widget}
          countA={probCountA}
          onChangeCountA={(next) => {
            soundEngine.playTap();
            setProbCountA(next);
            if (status === 'incorrect') setStatus('idle');
          }}
          disabled={status === 'correct'}
        />
      )}

      {widget.type === 'concept-check' && (
        <ConceptCheckLab
          config={widget}
          selectedOptionId={selectedChoice}
          onSelectOption={(id) => {
            soundEngine.playTap();
            setSelectedChoice(id);
            if (status === 'incorrect') setStatus('idle');
          }}
          disabled={status === 'correct'}
          revealedCorrectId={status === 'correct' ? widget.correctOptionId : null}
        />
      )}

      {/* Optional Hint Card */}
      {showHint && status !== 'correct' && (
        <div className="p-4 rounded-2xl bg-[#27200A] border border-[#CA8A04] text-sm text-[#FEF08A] leading-relaxed">
          <span className="font-bold text-[#FACC15]">Hint: </span>
          {hint}
        </div>
      )}

      {/* Brilliant Dark Sticky Full-Width Feedback & Action Bar (or Inline Bar) */}
      {stickyBottomBar ? (
        <div
          className={`fixed bottom-0 left-0 right-0 z-30 border-t transition-all duration-200 ${
            rightSidebarOffset ? 'lg:right-[376px]' : ''
          } ${
            status === 'correct'
              ? 'bg-[#052E16] border-[#22C55E]'
              : status === 'incorrect'
                ? 'bg-[#2C0B0E] border-[#EF4444]'
                : 'bg-[#141414] border-[#262626]'
          }`}
        >
          {feedbackFooterContent}
        </div>
      ) : (
        feedbackFooterContent
      )}
    </div>
  );
}
