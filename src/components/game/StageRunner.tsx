import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Flame, XCircle } from 'lucide-react';
import type { PlayerProgress, Question, StageConfig } from '../../types/game';
import { useCountdown } from '../../engine/useCountdown';
import {
  calculateScore,
  calculateStars,
  type ScoreBreakdown,
} from '../../engine/scoring';
import {
  getDefaultPerQuestionSec,
  getEffectiveStageConfig,
  loadProgress,
  resetStageSettings,
  saveStageResult,
  updateStageSettings,
} from '../../engine/storage';
import { generateNextQuestion, generateStageQuestions } from '../../engine/questionGenerators';
import { TimerBar } from './TimerBar';
import { BossHpBar } from './BossHpBar';
import { QuickBriefing } from './QuickBriefing';
import { MathText } from '../common/MathText';
import { StageResult } from './StageResult';
import { ChoiceMechanic } from '../mechanics/ChoiceMechanic';
import { NumericInputMechanic } from '../mechanics/NumericInputMechanic';
import { BalanceScaleMechanic } from '../mechanics/BalanceScaleMechanic';
import { CoordinateGridMechanic } from '../mechanics/CoordinateGridMechanic';
import { ChartAnalysisMechanic } from '../mechanics/ChartAnalysisMechanic';

export interface StageRunnerProps {
  stage: StageConfig;
  chapterTitle: string;
  progress?: PlayerProgress;
  onExit: () => void;
  onProgressUpdated: (p: PlayerProgress) => void;
}

type Phase = 'briefing' | 'playing' | 'result';

interface FeedbackState {
  isCorrect: boolean;
  explanation: string;
}

interface FinalResultState {
  stars: 0 | 1 | 2 | 3;
  score: ScoreBreakdown;
  correctCount: number;
  timedOut: boolean;
}

export const StageRunner: React.FC<StageRunnerProps> = ({
  stage,
  chapterTitle,
  progress,
  onExit,
  onProgressUpdated,
}) => {
  const activeProgress = progress ?? loadProgress();
  const effective = getEffectiveStageConfig(stage, activeProgress);
  const isTeacherMode = Boolean(activeProgress.teacherMode);
  const isUnlimited = effective.unlimitedQuestions;
  const highlightVariables = stage.chapterId === 'equations';

  const [phase, setPhase] = useState<Phase>(isTeacherMode ? 'briefing' : 'playing');
  const [activeQuestions, setActiveQuestions] = useState<Question[]>(() =>
    isUnlimited
      ? [generateNextQuestion(stage.id, 0, stage.questions)]
      : generateStageQuestions(stage.id, effective.questionCount, stage.questions)
  );
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [finalResult, setFinalResult] = useState<FinalResultState | null>(null);

  const timeoutRef = useRef<number | null>(null);
  const finishedRef = useRef(false);
  const totalSavedTimeRef = useRef(0);

  const clearPendingTimeout = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearPendingTimeout();
    };
  }, []);

  const finishStage = (
    finalCorrect: number,
    finalMaxCombo: number,
    isTimedOut: boolean,
    remainingSec: number,
    overrideTotal?: number
  ) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    clearPendingTimeout();

    const totalQuestions = overrideTotal ?? activeQuestions.length;
    const stars = calculateStars(finalCorrect, totalQuestions, isTimedOut);
    const safeRemaining = isTimedOut ? 0 : Math.max(0, remainingSec);
    const score = calculateScore({
      correctCount: finalCorrect,
      totalQuestions,
      maxCombo: finalMaxCombo,
      timeRemainingSec: safeRemaining,
      timedOut: isTimedOut,
    });

    const updatedProgress = saveStageResult(stage.id, {
      stars,
      bestScore: score.totalScore,
      bestTimeRemainingSec: safeRemaining,
      completed: stars >= 1,
    });
    onProgressUpdated(updatedProgress);

    setFinalResult({
      stars,
      score,
      correctCount: finalCorrect,
      timedOut: isTimedOut,
    });
    setPhase('result');
  };

  const advanceOrFinish = (nextCorrect: number, nextMaxCombo: number, nextAnswered: number) => {
    if (isUnlimited) {
      const nextIdx = questionIndex + 1;
      setActiveQuestions((prev) => [
        ...prev,
        generateNextQuestion(stage.id, nextIdx, stage.questions),
      ]);
      setQuestionIndex(nextIdx);
      reset(effective.timeLimitSec);
      start();
      return;
    }

    if (questionIndex + 1 >= activeQuestions.length) {
      finishStage(nextCorrect, nextMaxCombo, false, totalSavedTimeRef.current, nextAnswered);
    } else {
      setQuestionIndex((prev) => prev + 1);
      reset(effective.timeLimitSec);
      start();
    }
  };

  const handleTimeout = () => {
    if (feedback !== null || finishedRef.current || !currentQuestion) return;
    pause();
    const nextAnswered = answeredCount + 1;
    setAnsweredCount(nextAnswered);
    setCombo(0);
    setFeedback({
      isCorrect: false,
      explanation: `หมดเวลาข้อนี้! ${currentQuestion.explanation}`,
    });

    timeoutRef.current = window.setTimeout(() => {
      timeoutRef.current = null;
      setFeedback(null);
      advanceOrFinish(correctCount, maxCombo, nextAnswered);
    }, 1100);
  };

  const { timeLeft, start, pause, reset } = useCountdown(
    effective.timeLimitSec,
    handleTimeout
  );

  useEffect(() => {
    if (!isTeacherMode) {
      start();
    }
    // Start immediately on mount in student mode
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetRunState = (
    nextTime = effective.timeLimitSec,
    nextCount = effective.questionCount,
    nextUnlimited = isUnlimited
  ) => {
    clearPendingTimeout();
    finishedRef.current = false;
    totalSavedTimeRef.current = 0;
    setActiveQuestions(
      nextUnlimited
        ? [generateNextQuestion(stage.id, 0, stage.questions)]
        : generateStageQuestions(stage.id, nextCount, stage.questions)
    );
    setQuestionIndex(0);
    setAnsweredCount(0);
    setCorrectCount(0);
    setCombo(0);
    setMaxCombo(0);
    setFeedback(null);
    setFinalResult(null);
    reset(nextTime);
  };

  const handleStart = () => {
    resetRunState();
    setPhase('playing');
    start();
  };

  const handleRetry = () => {
    resetRunState();
    setPhase('playing');
    start();
  };

  const handleReviewBriefing = () => {
    resetRunState();
    setPhase('briefing');
  };

  const handleExitMidStage = () => {
    if (
      !window.confirm(
        'ต้องการออกจากด่านนี้หรือไม่? ความคืบหน้าในรอบนี้จะไม่ถูกบันทึก'
      )
    ) {
      return;
    }
    clearPendingTimeout();
    pause();
    onExit();
  };

  const currentQuestion: Question | undefined = activeQuestions[questionIndex];

  const handleAnswer = (isCorrect: boolean) => {
    if (feedback !== null || finishedRef.current || !currentQuestion) return;

    pause();

    const nextCorrect = isCorrect ? correctCount + 1 : correctCount;
    const nextCombo = isCorrect ? combo + 1 : 0;
    const nextMaxCombo = Math.max(maxCombo, nextCombo);
    const nextAnswered = answeredCount + 1;

    setAnsweredCount(nextAnswered);
    setCorrectCount(nextCorrect);
    setCombo(nextCombo);
    setMaxCombo(nextMaxCombo);
    setFeedback({
      isCorrect,
      explanation: currentQuestion.explanation,
    });

    if (isCorrect) {
      totalSavedTimeRef.current += timeLeft;
    }

    timeoutRef.current = window.setTimeout(() => {
      timeoutRef.current = null;
      setFeedback(null);
      advanceOrFinish(nextCorrect, nextMaxCombo, nextAnswered);
    }, 1100);
  };

  const renderMechanic = (question: Question) => {
    const isDisabled = feedback !== null;
    switch (question.mechanic) {
      case 'choice':
        return (
          <ChoiceMechanic
            key={question.id}
            question={question}
            disabled={isDisabled}
            highlightVariables={highlightVariables}
            onAnswer={handleAnswer}
          />
        );
      case 'numeric':
        return (
          <NumericInputMechanic
            key={question.id}
            question={question}
            disabled={isDisabled}
            onAnswer={handleAnswer}
          />
        );
      case 'balance-scale':
        return (
          <BalanceScaleMechanic
            key={question.id}
            question={question}
            disabled={isDisabled}
            onAnswer={handleAnswer}
          />
        );
      case 'coordinate-grid':
        return (
          <CoordinateGridMechanic
            key={question.id}
            question={question}
            disabled={isDisabled}
            onAnswer={handleAnswer}
          />
        );
      case 'chart-analysis':
        return (
          <ChartAnalysisMechanic
            key={question.id}
            question={question}
            disabled={isDisabled}
            onAnswer={handleAnswer}
          />
        );
    }
  };

  if (phase === 'briefing') {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:py-8">
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
          {chapterTitle}
        </p>
        <QuickBriefing
          stageTitle={`ด่านที่ ${stage.stageNumber}: ${stage.title}`}
          isBoss={stage.isBoss}
          bossName={stage.bossName}
          timeLimitSec={effective.timeLimitSec}
          questionCount={effective.questionCount}
          unlimitedQuestions={effective.unlimitedQuestions}
          defaultTimeLimitSec={getDefaultPerQuestionSec(stage)}
          defaultQuestionCount={stage.questions.length}
          hasCustomSettings={Boolean(activeProgress.customSettings?.[stage.id])}
          highlightVariables={highlightVariables}
          briefing={stage.briefing}
          onUpdateSettings={(nextTime, nextCount, nextUnlimited) => {
            const updated = updateStageSettings(stage.id, {
              timeLimitSec: nextTime,
              questionCount: nextCount,
              unlimitedQuestions: nextUnlimited,
            });
            onProgressUpdated(updated);
            resetRunState(nextTime, nextCount, nextUnlimited);
          }}
          onResetSettings={() => {
            const updated = resetStageSettings(stage.id);
            onProgressUpdated(updated);
            resetRunState(getDefaultPerQuestionSec(stage), stage.questions.length, false);
          }}
          onStart={handleStart}
          onBack={onExit}
        />
      </div>
    );
  }

  if (phase === 'result' && finalResult) {
    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:py-8">
        <StageResult
          stage={stage}
          stars={finalResult.stars}
          score={finalResult.score}
          correctCount={finalResult.correctCount}
          totalQuestions={isUnlimited ? Math.max(1, answeredCount) : activeQuestions.length}
          timedOut={finalResult.timedOut}
          onRetry={handleRetry}
          onReviewBriefing={isTeacherMode ? handleReviewBriefing : undefined}
          onBackToChapter={onExit}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 sm:py-8">
      {/* Top HUD */}
      <header className="space-y-3 rounded-3xl border border-slate-800 bg-slate-900/90 p-4 shadow-xl sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleExitMidStage}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            ออกจากด่าน
          </button>

          <div className="flex items-center gap-2">
            {combo >= 2 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300">
                <Flame className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                Combo x{combo}
              </span>
            )}
            {answeredCount > 0 && (
              <span
                className={`rounded-full border px-3 py-1 text-xs font-bold tabular-nums ${
                  Math.round((correctCount / answeredCount) * 100) >= 80
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : Math.round((correctCount / answeredCount) * 100) >= 50
                      ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                      : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                }`}
              >
                ทำแล้ว {answeredCount} ข้อ • ถูก {correctCount} ({Math.round((correctCount / answeredCount) * 100)}%)
              </span>
            )}
            {isUnlimited && (
              <button
                type="button"
                onClick={() => {
                  pause();
                  finishStage(
                    correctCount,
                    maxCombo,
                    false,
                    totalSavedTimeRef.current,
                    Math.max(1, answeredCount)
                  );
                }}
                className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3.5 py-1 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/30"
              >
                จบและสรุปผล
              </button>
            )}
            <span className="rounded-full border border-sky-500/30 bg-sky-500/15 px-3.5 py-1 text-sm font-bold text-sky-300 tabular-nums">
              {isUnlimited
                ? `ข้อที่ ${questionIndex + 1} • ∞`
                : `ข้อ ${Math.min(questionIndex + 1, activeQuestions.length)} / ${activeQuestions.length}`}
            </span>
          </div>
        </div>

        <TimerBar timeLeft={timeLeft} totalTime={effective.timeLimitSec} />

        {stage.isBoss && !isUnlimited && (
          <BossHpBar
            bossName={stage.bossName ?? stage.title}
            currentHp={Math.max(0, activeQuestions.length - correctCount)}
            maxHp={activeQuestions.length}
          />
        )}
      </header>

      {/* Active Question & Mechanic */}
      {currentQuestion && (
        <main className="rounded-3xl border border-slate-800 bg-slate-900/95 p-5 shadow-2xl sm:p-7">
          <div className="mb-6 rounded-2xl border border-sky-500/30 bg-slate-950/85 px-5 py-6 text-center shadow-inner sm:px-8 sm:py-8">
            <h2
              className={`font-bold tracking-tight text-white ${
                currentQuestion.prompt.length <= 55
                  ? 'text-2xl leading-snug sm:text-4xl'
                  : 'text-xl leading-relaxed sm:text-2xl'
              }`}
            >
              <MathText
                text={currentQuestion.prompt}
                highlightVariables={highlightVariables}
              />
            </h2>
          </div>
          {renderMechanic(currentQuestion)}

          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className={`mt-5 flex items-start gap-3 rounded-2xl border p-4 ${
                feedback.isCorrect
                  ? 'border-emerald-500/50 bg-emerald-950/60 text-emerald-100'
                  : 'border-rose-500/50 bg-rose-950/60 text-rose-100'
              }`}
            >
              {feedback.isCorrect ? (
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
                  aria-hidden="true"
                />
              ) : (
                <XCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-rose-400"
                  aria-hidden="true"
                />
              )}
              <div className="space-y-0.5 text-sm sm:text-base">
                <p className="font-bold">
                  {feedback.isCorrect ? 'ถูกต้อง! ยอดเยี่ยม' : 'ยังไม่ถูก ลองดูเฉลยกัน'}
                </p>
                <p className="text-slate-200/90">
                  <MathText
                    text={feedback.explanation}
                    highlightVariables={highlightVariables}
                  />
                </p>
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  );
};
