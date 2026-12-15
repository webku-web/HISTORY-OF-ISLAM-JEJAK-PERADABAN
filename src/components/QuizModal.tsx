"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  BookMarked,
  CheckCircle2,
  RotateCcw,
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
  "true-false": "Benar / Salah",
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
  const progressPercent =
    ((currentIndex + (hasAnswered ? 1 : 0)) / questions.length) * 100;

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
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
        role="dialog"
        aria-modal="true"
        aria-label="Hasil Kuis Knowledge Gate"
      >
        <div className="pixel-panel-parchment w-full max-w-lg overflow-hidden">
          <div className="border-b-3 border-[#4a2f1d] bg-[#123B32] px-6 py-4 text-center text-[#E8D9B7]">
            <p className="font-pixel text-[10px] text-[#D5A64A]">
              HASIL KNOWLEDGE GATE &bull; LEVEL {levelId}
            </p>
            <h2 className="mt-1 font-pixel text-lg text-white sm:text-xl">
              {passed ? "GERBANG TERBUKA!" : "TERUS SEMANGAT!"}
            </h2>
          </div>

          <div className="p-6 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center border-3 border-[#081915] bg-[#123B32] text-[#D5A64A] shadow-[inset_0_0_0_2px_#D5A64A,0_4px_0_#4A2F1D]">
              <Award className="h-10 w-10" />
            </div>

            <p className="mt-4 font-pixel text-3xl text-[#123B32]">
              {finalScore} / 100
            </p>
            <p className="mt-1 text-sm font-bold text-[#704B35]">
              Benar {correctCount} dari {questions.length} soal (Minimal lulus:{" "}
              {passingScore})
            </p>

            <div
              className={`mt-4 border-2 p-4 text-sm ${
                passed
                  ? "border-[#123B32] bg-[#123B32]/10 text-[#123B32]"
                  : "border-[#704B35] bg-[#704B35]/10 text-[#2B1D12]"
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
                  className="pixel-btn pixel-btn-gold w-full gap-2 px-5 py-3 font-pixel text-xs"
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
                    className="pixel-btn pixel-btn-gold w-full gap-2 px-5 py-3 font-pixel text-xs"
                  >
                    <RotateCcw className="h-4 w-4" />
                    ULANGI KUIS
                  </button>
                  <button
                    type="button"
                    onClick={onOpenCollection}
                    className="pixel-btn pixel-btn-emerald w-full gap-2 px-5 py-2.5 font-pixel text-[11px]"
                  >
                    <BookMarked className="h-4 w-4 text-[#D5A64A]" />
                    BUKA KOLEKSI UNTUK BELAJAR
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Kuis Knowledge Gate"
    >
      <div className="pixel-panel-parchment flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden">
        {/* RPG Battle Quiz Header */}
        <div className="border-b-3 border-[#4a2f1d] bg-[#123B32] px-5 py-4 text-[#E8D9B7]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-pixel text-[11px] text-[#D5A64A]">
              SOAL {currentIndex + 1} DARI {questions.length}
            </span>
            <span className="inline-flex items-center border-2 border-[#081915] bg-[#27364C] px-2.5 py-0.5 font-pixel text-[9px] text-[#D5A64A]">
              {QUESTION_TYPE_LABEL[currentQuestion.type]}
            </span>
          </div>

          {/* 16-bit Pixel Progress Bar */}
          <div className="mt-3 h-3 w-full border-2 border-[#081915] bg-[#081915]/80 p-0.5">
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

              let btnStyle = "pixel-btn-parchment bg-white/80 text-[#2B1D12]";
              if (hasAnswered) {
                if (isRightAnswer) {
                  btnStyle =
                    "border-[#081915] border-b-[#14532d] bg-emerald-200 text-emerald-950 font-bold";
                } else if (isSelected) {
                  btnStyle =
                    "border-[#081915] border-b-[#7f1d1d] bg-rose-200 text-rose-950 font-bold";
                } else {
                  btnStyle =
                    "border-[#704B35]/40 border-b-[#704B35]/60 bg-white/40 text-[#2B1D12]/60";
                }
              }

              return (
                <button
                  key={option}
                  type="button"
                  disabled={hasAnswered}
                  onClick={() => handleSelectOption(idx)}
                  className={`pixel-btn w-full justify-between gap-3 px-4 py-3 text-left text-sm sm:text-[15px] ${btnStyle}`}
                >
                  <span className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center border border-[#081915] bg-[#123B32] font-pixel text-[10px] text-[#D5A64A]">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{option}</span>
                  </span>

                  {hasAnswered && isRightAnswer && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-800" />
                  )}
                  {hasAnswered && isSelected && !isRightAnswer && (
                    <XCircle className="h-5 w-5 shrink-0 text-rose-800" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Bold Educational Feedback Box */}
          {hasAnswered && (
            <div
              className={`mt-5 border-3 border-[#081915] border-l-[6px] p-4 text-sm shadow-[0_4px_0_#081915] ${
                isCorrect
                  ? "border-l-emerald-500 bg-[#123B32] text-[#E8D9B7]"
                  : "border-l-rose-500 bg-[#27364C] text-[#E8D9B7]"
              }`}
            >
              <p className="font-pixel text-[10px] text-[#D5A64A]">
                {isCorrect ? "JAWABAN TEPAT! (+20 POIN)" : "KURANG TEPAT"}
              </p>
              <p className="mt-1.5 leading-relaxed">
                {currentQuestion.explanation}
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t-2 border-[#704B35]/30 bg-[#E8D9B7] px-5 py-3.5 sm:px-6">
          <button
            type="button"
            disabled={!hasAnswered}
            onClick={handleNext}
            className="pixel-btn pixel-btn-gold w-full gap-2 px-5 py-3 font-pixel text-xs"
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
