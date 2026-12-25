"use client";

import { useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  X,
  XCircle,
} from "lucide-react";
import type { LevelCurriculumData, QuizQuestionData } from "@/data/curriculum";
import { playCorrect, playLevelComplete, playWrong } from "@/lib/audio";

interface CurriculumQuizModalProps {
  isOpen: boolean;
  levelData: LevelCurriculumData;
  onComplete: (score: number, passed: boolean) => void;
  onOpenStudyBookAt: (subChapterId: string) => void;
  onClose: () => void;
  onNextLevel?: () => void;
}

const TYPE_LABEL: Record<QuizQuestionData["type"], string> = {
  "multiple-choice": "Pilihan Ganda",
  "true-false": "Benar / Salah",
  "case-study": "Studi Kasus",
};

const POINTS_PER_QUESTION = 20;
const PASSING_SCORE = 60;

function sanitizeQuizExplanation(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(
      /^(ya,\s*)?(benar(\s+sekali)?|tepat(\s+sekali)?|betul(\s+sekali)?|salah)[\s!.,:-]+/i,
      ""
    )
    .replace(/\s{2,}/g, " ")
    .trim();

  if (!cleaned) return raw.trim();
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

export function CurriculumQuizModal({
  isOpen,
  levelData,
  onComplete,
  onOpenStudyBookAt,
  onClose,
  onNextLevel,
}: CurriculumQuizModalProps) {
  const questions = levelData.quiz;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongQuestions, setWrongQuestions] = useState<QuizQuestionData[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  if (!isOpen || questions.length === 0) return null;

  const currentQuestion = questions[currentIndex];
  const hasAnswered = selectedOption !== null;
  const isCorrect =
    hasAnswered && selectedOption === currentQuestion.correctIndex;
  const progressPercent =
    ((currentIndex + (hasAnswered ? 1 : 0)) / questions.length) * 100;

  const finalScore = correctCount * POINTS_PER_QUESTION;
  const passed = finalScore >= PASSING_SCORE;

  const handleSelectOption = (optionIndex: number) => {
    if (hasAnswered) return;
    setSelectedOption(optionIndex);

    if (optionIndex === currentQuestion.correctIndex) {
      setCorrectCount((prev) => prev + 1);
      playCorrect();
    } else {
      setWrongQuestions((prev) => [...prev, currentQuestion]);
      playWrong();
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      return;
    }

    if (finalScore >= PASSING_SCORE) {
      playLevelComplete();
    }
    onComplete(finalScore, finalScore >= PASSING_SCORE);
    setIsFinished(true);
  };

  const handleRetryQuiz = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setWrongQuestions([]);
    setIsFinished(false);
  };

  if (isFinished) {
    const feedbackText =
      finalScore === 100
        ? levelData.scoreFeedback.perfect
        : finalScore >= PASSING_SCORE
          ? levelData.scoreFeedback.medium
          : levelData.scoreFeedback.low;

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 [@media(max-height:500px)]:p-1.5"
        role="dialog"
        aria-modal="true"
        aria-label={`Hasil Kuis Level ${levelData.id}`}
      >
        <div className="pixel-panel-parchment flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden [@media(max-height:500px)]:h-[96dvh] [@media(max-height:500px)]:max-h-[96dvh]">
          {/* Sticky Header (1 slim line on short landscape) */}
          <div className="flex shrink-0 items-center justify-between border-b-3 border-[#4a2f1d] bg-[#123B32] px-5 py-3.5 text-[#E8D9B7] [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
            <div className="min-w-0 [@media(max-height:500px)]:flex [@media(max-height:500px)]:items-center [@media(max-height:500px)]:gap-2">
              <p className="font-pixel text-[10px] text-[#D5A64A] [@media(max-height:500px)]:text-[9px]">
                HASIL BAB {levelData.id}
              </p>
              <h2 className="mt-1 truncate font-pixel text-sm text-white sm:text-base [@media(max-height:500px)]:mt-0 [@media(max-height:500px)]:text-xs">
                {passed ? "GERBANG TERBUKA!" : "PERLU PENGUATAN MATERI"}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Hasil Kuis"
              className="pixel-btn pixel-btn-brown ml-2 shrink-0 p-1.5 [@media(max-height:500px)]:h-7 [@media(max-height:500px)]:w-7 [@media(max-height:500px)]:p-0"
            >
              <X className="h-4 w-4 [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
            </button>
          </div>

          {/* Scrollable Diagnostic Body */}
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-[#F6EFE0] p-5 text-[#2B1D12] [@media(max-height:500px)]:space-y-2.5 [@media(max-height:500px)]:p-2.5">
            <div className="flex flex-col items-center border-2 border-[#704B35]/35 bg-white/80 p-4 text-center sm:flex-row sm:text-left">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center border-3 border-[#081915] bg-[#123B32] text-[#D5A64A] shadow-[inset_0_0_0_2px_#D5A64A]">
                <Award className="h-8 w-8" />
              </div>
              <div className="mt-3 sm:mt-0 sm:ml-4">
                <p className="font-pixel text-2xl text-[#123B32]">
                  {finalScore} / 100
                </p>
                <p className="mt-0.5 text-xs font-bold text-[#704B35]">
                  Benar {correctCount} dari {questions.length} soal (Nilai lulus
                  minimal: {PASSING_SCORE})
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#2B1D12]">
                  {feedbackText}
                </p>
              </div>
            </div>

            {/* Diagnostic Review Section for Wrong Answers */}
            {wrongQuestions.length > 0 && (
              <div className="border-2 border-[#704B35]/45 bg-[#E8D9B7]/75 p-4">
                <p className="font-pixel text-[10px] text-[#704B35]">
                  REKOMENDASI MATERI YANG PERLU DIBACA ULANG
                </p>
                <div className="mt-2.5 space-y-2">
                  {wrongQuestions.map((q) => (
                    <div
                      key={q.id}
                      className="flex flex-col justify-between gap-2 border border-[#704B35]/35 bg-white/85 p-3 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <p className="font-pixel text-[9px] text-[#704B35]">
                          {q.topicTag.toUpperCase()}
                        </p>
                        <p className="mt-0.5 text-xs text-[#2B1D12]">
                          {q.indicator}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenStudyBookAt(q.reviewSubChapterId)}
                        className="pixel-btn pixel-btn-emerald shrink-0 gap-1.5 px-3 py-1.5 font-pixel text-[9px]"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-[#D5A64A]" />
                        <span>BACA ULANG: {q.reviewLabel}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Closing Key Message when passed */}
            {passed && (
              <div className="border-3 border-[#081915] border-l-[6px] border-l-[#D5A64A] bg-[#123B32] p-4 text-[#E8D9B7]">
                <p className="font-pixel text-[10px] text-[#D5A64A]">
                  PESAN PENUTUP BAB {levelData.id}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed">
                  {levelData.levelClosing.keyMessage}
                </p>
              </div>
            )}
          </div>

          {/* Sticky Footer */}
          <div className="flex shrink-0 flex-col gap-2.5 border-t-2 border-[#704B35]/35 bg-[#E8D9B7] px-5 py-3.5 sm:flex-row [@media(max-height:500px)]:flex-row [@media(max-height:500px)]:gap-2 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
            {passed ? (
              <>
                <button
                  type="button"
                  onClick={handleRetryQuiz}
                  className="pixel-btn pixel-btn-emerald gap-1.5 px-4 py-2.5 font-pixel text-[10px]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  ULANGI KUIS
                </button>
                <button
                  type="button"
                  onClick={onNextLevel ?? onClose}
                  className="pixel-btn pixel-btn-gold flex-1 gap-2 px-5 py-2.5 font-pixel text-[10px]"
                >
                  <span>
                    {levelData.id < 5
                      ? `LANJUT KE PETA (BAB ${levelData.id + 1})`
                      : "LIHAT EPILOG PENUTUP"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenStudyBookAt("overview")}
                  className="pixel-btn pixel-btn-emerald flex-1 gap-1.5 px-4 py-2.5 font-pixel text-[10px]"
                >
                  <BookOpen className="h-4 w-4 text-[#D5A64A]" />
                  BUKA KITAB MATERI
                </button>
                <button
                  type="button"
                  onClick={handleRetryQuiz}
                  className="pixel-btn pixel-btn-gold flex-1 gap-2 px-5 py-2.5 font-pixel text-[10px]"
                >
                  <RotateCcw className="h-4 w-4" />
                  ULANGI KUIS
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 [@media(max-height:500px)]:p-1.5"
      role="dialog"
      aria-modal="true"
      aria-label={`Kuis Knowledge Gate Bab ${levelData.id}`}
    >
      <div className="pixel-panel-parchment flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden [@media(max-height:500px)]:h-[96dvh] [@media(max-height:500px)]:max-h-[96dvh]">
        {/* Sticky Quiz Header (1 compact row + slim progress bar on short screens) */}
        <div className="shrink-0 border-b-3 border-[#4a2f1d] bg-[#123B32] px-5 py-3.5 text-[#E8D9B7] [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-pixel text-[10px] text-[#D5A64A] [@media(max-height:500px)]:text-[9px]">
              SOAL {currentIndex + 1} / {questions.length}
            </span>
            <div className="flex items-center gap-1.5">
              <span className="border-2 border-[#081915] bg-[#704B35] px-2 py-0.5 font-pixel text-[9px] text-[#E8D9B7] [@media(max-height:500px)]:px-1.5 [@media(max-height:500px)]:text-[8px]">
                {currentQuestion.topicTag}
              </span>
              <span className="border-2 border-[#081915] bg-[#27364C] px-2 py-0.5 font-pixel text-[9px] text-[#D5A64A] [@media(max-height:500px)]:px-1.5 [@media(max-height:500px)]:text-[8px]">
                {TYPE_LABEL[currentQuestion.type]}
              </span>
            </div>
          </div>

          {/* 16-bit Progress Bar */}
          <div className="mt-2.5 h-3 w-full border-2 border-[#081915] bg-[#081915]/80 p-0.5 [@media(max-height:500px)]:mt-1.5 [@media(max-height:500px)]:h-2">
            <div
              className="h-full bg-[#D5A64A] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Scrollable Question & Options (2-column A-D grid on short landscape screens) */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#F6EFE0] p-5 text-[#2B1D12] [@media(max-height:500px)]:p-2.5">
          <h2 className="text-base font-bold leading-relaxed text-[#123B32] sm:text-lg [@media(max-height:500px)]:text-xs sm:[@media(max-height:500px)]:text-sm [@media(max-height:500px)]:leading-snug">
            {currentQuestion.question}
          </h2>

          <div className="mt-4 space-y-2.5 [@media(max-height:500px)]:mt-2 [@media(max-height:500px)]:grid [@media(max-height:500px)]:grid-cols-2 [@media(max-height:500px)]:gap-2 [@media(max-height:500px)]:space-y-0">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isRightAnswer = idx === currentQuestion.correctIndex;

              let btnStyle = "pixel-btn-parchment bg-white/85 text-[#2B1D12]";
              if (hasAnswered) {
                if (isRightAnswer) {
                  btnStyle =
                    "border-[#081915] border-b-[#14532d] bg-emerald-200 text-emerald-950 font-bold";
                } else if (isSelected) {
                  btnStyle =
                    "border-[#081915] border-b-[#7f1d1d] bg-rose-200 text-rose-950 font-bold";
                } else {
                  btnStyle =
                    "border-[#704B35]/35 border-b-[#704B35]/55 bg-white/45 text-[#2B1D12]/60";
                }
              }

              return (
                <button
                  key={option}
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`pixel-btn w-full justify-between gap-3 px-4 py-3 text-left text-sm leading-relaxed sm:text-base [@media(max-height:500px)]:px-2.5 [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-xs [@media(max-height:500px)]:leading-snug ${btnStyle}`}
                >
                  <span className="flex items-start gap-2.5 [@media(max-height:500px)]:gap-2">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center border border-[#081915] bg-[#123B32] font-pixel text-[10px] text-[#D5A64A] [@media(max-height:500px)]:h-4 [@media(max-height:500px)]:w-4 [@media(max-height:500px)]:text-[9px]">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{option}</span>
                  </span>

                  {hasAnswered && isRightAnswer && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-800 [@media(max-height:500px)]:h-4 [@media(max-height:500px)]:w-4" />
                  )}
                  {hasAnswered && isSelected && !isRightAnswer && (
                    <XCircle className="h-5 w-5 shrink-0 text-rose-800 [@media(max-height:500px)]:h-4 [@media(max-height:500px)]:w-4" />
                  )}
                </button>
              );
            })}
          </div>

          {hasAnswered && (
            <div
              className={`mt-5 border-3 border-[#081915] border-l-[6px] p-4 text-sm leading-relaxed shadow-[0_4px_0_#081915] sm:text-base [@media(max-height:500px)]:mt-2.5 [@media(max-height:500px)]:p-2.5 [@media(max-height:500px)]:text-xs ${
                isCorrect
                  ? "border-l-emerald-500 bg-[#123B32] text-[#E8D9B7]"
                  : "border-l-rose-500 bg-[#27364C] text-[#E8D9B7]"
              }`}
            >
              <p
                className={`font-pixel text-[10px] [@media(max-height:500px)]:text-[9px] ${
                  isCorrect ? "text-emerald-300" : "text-rose-300"
                }`}
              >
                {isCorrect ? "JAWABAN BENAR (+20 POIN)" : "KURANG TEPAT"}
              </p>
              {!isCorrect && (
                <p className="mt-1 text-xs font-semibold text-[#F7DC88] [@media(max-height:500px)]:text-[11px]">
                  Jawaban tepat:{" "}
                  {String.fromCharCode(65 + currentQuestion.correctIndex)}.{" "}
                  {currentQuestion.options[currentQuestion.correctIndex]}
                </p>
              )}
              <p className="mt-1.5 [@media(max-height:500px)]:mt-1">
                {sanitizeQuizExplanation(currentQuestion.explanation)}
              </p>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="shrink-0 border-t-2 border-[#704B35]/35 bg-[#E8D9B7] px-5 py-3.5 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <button
            type="button"
            disabled={!hasAnswered}
            onClick={handleNext}
            className="pixel-btn pixel-btn-gold w-full gap-2 px-5 py-3 font-pixel text-xs [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[10px]"
          >
            <span>
              {currentIndex + 1 < questions.length
                ? "SOAL BERIKUTNYA"
                : "LIHAT HASIL KUIS"}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
