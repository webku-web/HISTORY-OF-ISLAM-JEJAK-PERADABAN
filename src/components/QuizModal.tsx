"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  BookMarked,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { getLevelById } from "@/data/levels";
import { getQuestionsByLevel } from "@/data/questions";
import { playCorrect, playLevelComplete, playWrong } from "@/lib/audio";
import { saveQuizResult } from "@/lib/storage";
import type { LevelId, PlayerProgress, QuestionType } from "@/types/game";

interface QuizModalProps {
  isOpen: boolean;
  levelId: LevelId;
  onProgressUpdated: (progress: PlayerProgress) => void;
  onOpenCollection: () => void;
  onClose?: () => void;
}

const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  "multiple-choice": "Pilihan Ganda",
  "true-false": "Benar atau Salah",
  "moderate-value": "Pemahaman Nilai",
};

const POINTS_PER_QUESTION = 20;

export function QuizModal({
  isOpen,
  levelId,
  onProgressUpdated,
  onOpenCollection,
}: QuizModalProps) {
  const router = useRouter();
  const questions = useMemo(() => getQuestionsByLevel(levelId), [levelId]);
  const levelConfig = useMemo(() => getLevelById(levelId), [levelId]);
  const passingScore = levelConfig?.passingScore ?? 60;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  if (!isOpen || questions.length === 0) return null;

  const currentQuestion = questions[currentIndex];
  const hasAnswered = selectedOption !== null;
  const isCorrect =
    hasAnswered && selectedOption === currentQuestion.correctIndex;
  const progressPercent = ((currentIndex + (hasAnswered ? 1 : 0)) / questions.length) * 100;

  const finalScore = correctCount * POINTS_PER_QUESTION;
  const passed = finalScore >= passingScore;

  const handleSelectOption = (optionIndex: number) => {
    if (hasAnswered) return;
    setSelectedOption(optionIndex);

    if (optionIndex === currentQuestion.correctIndex) {
      setCorrectCount((prev) => prev + 1);
      playCorrect();
    } else {
      playWrong();
    }
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      return;
    }

    const updated = saveQuizResult(levelId, finalScore, passingScore);
    onProgressUpdated(updated);
    if (finalScore >= passingScore) {
      playLevelComplete();
    }
    setIsFinished(true);
  };

  const handleRetryQuiz = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setIsFinished(false);
  };

  const handleContinueNext = () => {
    if (levelId < 3) {
      const nextLevel = (levelId + 1) as LevelId;
      router.push(`/game?level=level-${nextLevel}`);
    } else {
      router.push("/result");
    }
  };

  if (isFinished) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs sm:p-5"
        role="dialog"
        aria-modal="true"
        aria-label="Hasil Kuis Knowledge Gate"
      >
        <div className="w-full max-w-lg overflow-hidden rounded-2xl border-2 border-[#D5A64A] bg-[#E8D9B7] text-[#2B1D12] shadow-2xl">
          <div className="bg-[#123B32] px-6 py-4 text-center text-[#E8D9B7]">
            <p className="font-pixel text-[10px] text-[#D5A64A]">
              HASIL KNOWLEDGE GATE • LEVEL {levelId}
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-white">
              {passed ? "Gerbang Terbuka!" : "Terus Semangat Belajar!"}
            </h2>
          </div>

          <div className="p-6 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-4 border-[#D5A64A] bg-[#123B32] text-[#D5A64A] shadow-lg">
              <Award className="h-10 w-10" />
            </div>

            <p className="mt-4 font-pixel text-3xl text-[#123B32]">
              {finalScore} / 100
            </p>
            <p className="mt-1 text-sm font-semibold text-[#704B35]">
              Jawaban Benar: {correctCount} dari {questions.length} soal (Nilai
              lulus minimal: {passingScore})
            </p>

            <div
              className={`mt-4 rounded-xl border p-4 text-sm ${
                passed
                  ? "border-[#123B32]/30 bg-[#123B32]/10 text-[#123B32]"
                  : "border-[#704B35]/35 bg-[#704B35]/10 text-[#2B1D12]"
              }`}
            >
              {passed ? (
                <p>
                  Luar biasa! Kamu berhasil memahami jejak keilmuan Daulah
                  Abbasiyah dan nilai Islam Moderat pada level ini.{" "}
                  {levelId < 3
                    ? `Level ${levelId + 1} kini telah terbuka!`
                    : "Seluruh level telah diselesaikan!"}
                </p>
              ) : (
                <p>
                  Skormu belum mencapai {passingScore}. Pelajari kembali artefak
                  sejarah di Koleksi, lalu ulangi kuis ini langsung tanpa perlu
                  mengulang lintasan!
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-3">
              {passed ? (
                <button
                  type="button"
                  onClick={handleContinueNext}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 font-pixel text-xs text-[#D5A64A] shadow-md transition hover:brightness-110"
                >
                  <span>
                    {levelId < 3
                      ? "LANJUT KE LEVEL BERIKUTNYA"
                      : "LIHAT HASIL AKHIR & REFLEKSI"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleRetryQuiz}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 font-pixel text-xs text-[#D5A64A] shadow-md transition hover:brightness-110"
                  >
                    <RotateCcw className="h-4 w-4" />
                    ULANGI KUIS
                  </button>
                  <button
                    type="button"
                    onClick={onOpenCollection}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#123B32] bg-white/70 px-5 py-2.5 text-sm font-bold text-[#123B32] transition hover:bg-white"
                  >
                    <BookMarked className="h-4 w-4" />
                    Buka Koleksi untuk Belajar Lagi
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Kuis Knowledge Gate"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border-2 border-[#D5A64A] bg-[#E8D9B7] text-[#2B1D12] shadow-2xl">
        {/* Quiz Header */}
        <div className="bg-[#123B32] px-5 py-4 text-[#E8D9B7]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-pixel text-[11px] text-[#D5A64A]">
              SOAL {currentIndex + 1} DARI {questions.length}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#D5A64A]/50 bg-[#27364C] px-3 py-0.5 text-[11px] font-bold text-[#D5A64A]">
              <Sparkles className="h-3 w-3" />
              {QUESTION_TYPE_LABEL[currentQuestion.type]}
            </span>
          </div>

          {/* Gold Progress Bar */}
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-black/35">
            <div
              className="h-full bg-[#D5A64A] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Question & Options */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          <h2 className="text-base font-bold leading-relaxed text-[#123B32] sm:text-lg">
            {currentQuestion.question}
          </h2>

          <div className="mt-4 space-y-2.5">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isRightAnswer = idx === currentQuestion.correctIndex;

              let styleClass =
                "border-[#704B35]/30 bg-white/75 text-[#2B1D12] hover:border-[#D5A64A] hover:bg-white";
              if (hasAnswered) {
                if (isRightAnswer) {
                  styleClass =
                    "border-emerald-700 bg-emerald-100 text-emerald-950 font-semibold";
                } else if (isSelected) {
                  styleClass =
                    "border-rose-700 bg-rose-100 text-rose-950 font-semibold";
                } else {
                  styleClass =
                    "border-[#704B35]/20 bg-white/40 text-[#2B1D12]/60";
                }
              }

              return (
                <button
                  key={option}
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm transition sm:text-[15px] ${styleClass}`}
                >
                  <span className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#123B32]/10 font-pixel text-[10px] text-[#123B32]">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{option}</span>
                  </span>

                  {hasAnswered && isRightAnswer && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
                  )}
                  {hasAnswered && isSelected && !isRightAnswer && (
                    <XCircle className="h-5 w-5 shrink-0 text-rose-700" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Educational Feedback Box */}
          {hasAnswered && (
            <div
              className={`mt-5 rounded-xl border-l-4 p-4 text-sm ${
                isCorrect
                  ? "border-emerald-700 bg-emerald-950/10 text-[#123B32]"
                  : "border-rose-700 bg-rose-950/10 text-[#2B1D12]"
              }`}
            >
              <p className="font-bold">
                {isCorrect ? "Jawaban Tepat! (+20 poin)" : "Kurang Tepat"}
              </p>
              <p className="mt-1 leading-relaxed">{currentQuestion.explanation}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-[#704B35]/20 bg-[#E8D9B7] px-5 py-3.5 sm:px-6">
          <button
            type="button"
            disabled={!hasAnswered}
            onClick={handleNext}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 font-pixel text-xs text-[#D5A64A] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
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
