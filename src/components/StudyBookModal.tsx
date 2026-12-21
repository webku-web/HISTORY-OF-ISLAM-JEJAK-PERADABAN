"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Archive,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Download,
  Loader2,
  Lock,
  Scale,
  X,
  ZoomIn,
} from "lucide-react";
import { ArchiveLightboxModal } from "@/components/ArchiveLightboxModal";
import {
  ALL_LEVELS,
  getArchivesByLevel,
  type ArchiveDocument,
  type LevelCurriculumData,
} from "@/data/curriculum";
import {
  hasCompletedAllLevels,
  hasUnlockedCompleteBook,
} from "@/lib/storage";
import { downloadCompleteStudyBookPdf } from "@/utils/generateStudyBookPdf";

interface StudyBookModalProps {
  isOpen: boolean;
  levelData: LevelCurriculumData;
  initialTabId?: string;
  onClose: () => void;
  actionButton?: {
    label: string;
    onClick: () => void;
  };
  allowChapterSwitch?: boolean;
  completedLevels?: number[];
  onSelectChapter?: (levelData: LevelCurriculumData) => void;
}

const EMPTY_COMPLETED_LEVELS: number[] = [];

export function StudyBookModal({
  isOpen,
  levelData,
  initialTabId,
  onClose,
  actionButton,
  allowChapterSwitch = false,
  completedLevels = EMPTY_COMPLETED_LEVELS,
  onSelectChapter,
}: StudyBookModalProps) {
  const tabs = useMemo(
    () => [
      { id: "overview", label: "Pengantar" },
      ...levelData.subChapters.map((sub) => ({
        id: sub.id,
        label: sub.tabLabel,
      })),
      { id: "wasathiyah", label: "Wasathiyah" },
      { id: "archives", label: "Galeri Arsip" },
    ],
    [levelData]
  );

  const levelArchives = useMemo(
    () => getArchivesByLevel(levelData.id),
    [levelData.id]
  );

  const [activeTabId, setActiveTabId] = useState<string>(() =>
    initialTabId ? initialTabId : "overview"
  );
  const [selectedArchive, setSelectedArchive] =
    useState<ArchiveDocument | null>(null);
  const [isBookUnlocked, setIsBookUnlocked] = useState<boolean>(false);
  const [downloadStatus, setDownloadStatus] = useState<
    "idle" | "loading" | "done" | "error"
  >("idle");
  const [showLockHint, setShowLockHint] = useState<boolean>(false);
  const hintTimerRef = useRef<number | null>(null);
  const downloadTimerRef = useRef<number | null>(null);
  const middleScrollRef = useRef<HTMLDivElement | null>(null);
  const contentScrollRef = useRef<HTMLDivElement | null>(null);
  const prevOpenRef = useRef<boolean>(false);
  const prevLevelIdRef = useRef<number>(levelData.id);
  const prevInitialTabRef = useRef<string | undefined>(initialTabId);

  // Only reset activeTabId when modal opens (false -> true), level changes, or initialTabId changes
  useEffect(() => {
    const justOpened = isOpen && !prevOpenRef.current;
    const levelChanged = levelData.id !== prevLevelIdRef.current;
    const initialTabChanged = initialTabId !== prevInitialTabRef.current;

    prevOpenRef.current = isOpen;
    prevLevelIdRef.current = levelData.id;
    prevInitialTabRef.current = initialTabId;

    if (!isOpen) return;

    if (justOpened || levelChanged || initialTabChanged) {
      const validIds = new Set([
        "overview",
        ...levelData.subChapters.map((s) => s.id),
        "wasathiyah",
        "archives",
      ]);
      if (initialTabId && validIds.has(initialTabId)) {
        setActiveTabId(initialTabId);
      } else {
        setActiveTabId("overview");
      }
      setShowLockHint(false);
    }
  }, [isOpen, levelData.id, levelData.subChapters, initialTabId]);

  // Separate effect for PDF unlock status (never touches activeTabId!)
  const completedLevelsKey = completedLevels.join(",");
  useEffect(() => {
    if (!isOpen) return;
    setIsBookUnlocked(
      hasCompletedAllLevels(completedLevels) || hasUnlockedCompleteBook()
    );
  }, [isOpen, completedLevelsKey, completedLevels]);

  // Auto-scroll reading pane back to top smoothly whenever tab or chapter changes
  useEffect(() => {
    if (!isOpen) return;
    if (middleScrollRef.current) {
      middleScrollRef.current.scrollTop = 0;
    }
    if (contentScrollRef.current) {
      contentScrollRef.current.scrollTop = 0;
    }
  }, [isOpen, activeTabId, levelData.id]);

  useEffect(() => {
    return () => {
      if (hintTimerRef.current !== null) {
        window.clearTimeout(hintTimerRef.current);
      }
      if (downloadTimerRef.current !== null) {
        window.clearTimeout(downloadTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleDownloadClick = async () => {
    if (!isBookUnlocked) {
      setShowLockHint(true);
      if (hintTimerRef.current !== null) {
        window.clearTimeout(hintTimerRef.current);
      }
      hintTimerRef.current = window.setTimeout(() => {
        setShowLockHint(false);
      }, 3800);
      return;
    }

    if (downloadStatus === "loading") return;
    if (downloadTimerRef.current !== null) {
      window.clearTimeout(downloadTimerRef.current);
      downloadTimerRef.current = null;
    }

    setDownloadStatus("loading");
    try {
      await downloadCompleteStudyBookPdf();
      setDownloadStatus("done");
      downloadTimerRef.current = window.setTimeout(() => {
        setDownloadStatus("idle");
      }, 3000);
    } catch {
      setDownloadStatus("error");
      downloadTimerRef.current = window.setTimeout(() => {
        setDownloadStatus("idle");
      }, 3500);
    }
  };

  const activeIndex = Math.max(
    0,
    tabs.findIndex((t) => t.id === activeTabId)
  );
  const currentSubChapter = levelData.subChapters.find(
    (sub) => sub.id === activeTabId
  );

  const handlePrev = () => {
    if (activeIndex > 0) {
      setActiveTabId(tabs[activeIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (activeIndex + 1 < tabs.length) {
      setActiveTabId(tabs[activeIndex + 1].id);
    }
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-3 sm:p-5 [@media(max-height:500px)]:p-1.5"
      role="dialog"
      aria-modal="true"
      aria-label={`Kitab Materi Bab ${levelData.id}`}
    >
      <div className="pixel-panel-parchment flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden [@media(max-height:500px)]:h-[96dvh] [@media(max-height:500px)]:max-h-[96dvh]">
        {/* Sticky Header (1 slim line on short landscape screens) */}
        <div className="flex shrink-0 items-center justify-between border-b-3 border-[#4a2f1d] bg-[#123B32] px-4 py-3 text-[#E8D9B7] sm:px-6 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <div className="min-w-0 flex-1 [@media(max-height:500px)]:flex [@media(max-height:500px)]:items-center [@media(max-height:500px)]:gap-2">
            <div className="flex flex-wrap items-center gap-2 [@media(max-height:500px)]:shrink-0">
              <span className="inline-flex items-center gap-1.5 font-pixel text-[10px] text-[#D5A64A] [@media(max-height:500px)]:border [@media(max-height:500px)]:border-[#D5A64A]/60 [@media(max-height:500px)]:bg-[#0B231E] [@media(max-height:500px)]:px-1.5 [@media(max-height:500px)]:py-0.5 [@media(max-height:500px)]:text-[9px]">
                <BookOpen className="h-3.5 w-3.5 [@media(max-height:500px)]:hidden" />
                <span className="[@media(max-height:500px)]:hidden">
                  KITAB MATERI &bull;{" "}
                </span>
                BAB {levelData.id}
              </span>
              <span className="border border-[#D5A64A]/50 bg-[#0B231E] px-2 py-0.5 font-pixel text-[9px] text-[#E8D9B7] [@media(max-height:500px)]:hidden">
                {levelData.era}
              </span>
            </div>
            <h2 className="mt-1 truncate text-base font-extrabold text-white sm:text-lg [@media(max-height:500px)]:mt-0 [@media(max-height:500px)]:text-xs sm:[@media(max-height:500px)]:text-sm">
              {levelData.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Kitab Materi"
            className="pixel-btn pixel-btn-brown ml-3 shrink-0 p-2 [@media(max-height:500px)]:ml-2 [@media(max-height:500px)]:h-7 [@media(max-height:500px)]:w-7 [@media(max-height:500px)]:p-0"
          >
            <X className="h-4 w-4 [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
          </button>
        </div>

        {/* Middle Wrapper: sticky bars on Desktop, unified scroll container on Mobile Landscape (max-height: 500px) */}
        <div
          ref={middleScrollRef}
          className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#F6EFE0] [@media(max-height:500px)]:block [@media(max-height:500px)]:overflow-y-auto [@media(max-height:500px)]:overscroll-contain"
        >
          {/* Optional 5-Chapter Library Switcher */}
          {allowChapterSwitch && onSelectChapter && (
            <div className="flex shrink-0 items-center gap-1.5 overflow-x-auto border-b-2 border-[#4a2f1d] bg-[#0B231E] px-4 py-2 sm:px-6 [@media(max-height:500px)]:px-2.5 [@media(max-height:500px)]:py-1">
              <span className="mr-1 shrink-0 font-pixel text-[9px] text-[#E8D9B7]/75 [@media(max-height:500px)]:text-[8px]">
                PILIH BAB:
              </span>
              {ALL_LEVELS.map((lvl) => {
                const isCurrent = lvl.id === levelData.id;
                const isCompleted = completedLevels.includes(lvl.id);
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => {
                      onSelectChapter(lvl);
                      setActiveTabId("overview");
                    }}
                    className={`pixel-btn shrink-0 gap-1 px-2.5 py-1 font-pixel text-[9px] [@media(max-height:500px)]:px-2 [@media(max-height:500px)]:py-0.5 [@media(max-height:500px)]:text-[8px] ${
                      isCurrent ? "pixel-btn-gold" : "pixel-btn-navy"
                    }`}
                  >
                    <span>BAB {lvl.id}</span>
                    {isCompleted && (
                      <Check
                        className={`h-3 w-3 ${
                          isCurrent ? "text-[#123B32]" : "text-emerald-300"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* 6-Tab Bar (Sticky on Desktop, scrolls smoothly with content on Short Landscape Screens) */}
          <div className="flex shrink-0 gap-1.5 overflow-x-auto border-b-2 border-[#704B35]/35 bg-[#DFCFA8] px-4 py-2 sm:px-6 [@media(max-height:500px)]:px-2.5 [@media(max-height:500px)]:py-1">
            {tabs.map((tab) => {
              const isActive = tab.id === activeTabId;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTabId(tab.id)}
                  className={`pixel-btn shrink-0 px-3 py-1.5 font-pixel text-[9px] sm:text-[10px] [@media(max-height:500px)]:px-2 [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:text-[9px] ${
                    isActive ? "pixel-btn-gold" : "pixel-btn-emerald"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Scrollable Book Content */}
          <div
            ref={contentScrollRef}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#F6EFE0] p-5 text-[#2B1D12] sm:p-6 [@media(max-height:500px)]:overflow-visible [@media(max-height:500px)]:p-2.5 [@media(max-height:500px)]:text-[13px]"
          >
            {activeTabId === "overview" && (
              <div className="space-y-5 [@media(max-height:500px)]:space-y-3">
                {/* Intro Narrative */}
                <section className="border-2 border-[#704B35]/40 bg-[#E8D9B7]/65 p-4 [@media(max-height:500px)]:p-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-pixel text-[10px] text-[#123B32]">
                      <Compass className="h-4 w-4 text-[#704B35]" />
                      PENGANTAR BAB {levelData.id}
                    </div>
                    <span className="hidden border border-[#704B35]/40 bg-[#F6EFE0] px-2 py-0.5 text-[10px] font-bold text-[#704B35] [@media(max-height:500px)]:inline-block">
                      {levelData.era}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed sm:text-base [@media(max-height:500px)]:mt-1.5 [@media(max-height:500px)]:text-[13px]">
                  {levelData.introText}
                </p>
              </section>

              {/* Learning Direction & Objectives */}
              <section className="border-2 border-[#704B35]/35 bg-white/80 p-4">
                <p className="font-pixel text-[10px] text-[#704B35]">
                  ARAH CAPAIAN PEMBELAJARAN
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#2B1D12]">
                  {levelData.learningDirection}
                </p>

                <p className="mt-4 font-pixel text-[10px] text-[#123B32]">
                  TUJUAN PEMBELAJARAN
                </p>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
                  {levelData.learningObjectives.map((obj) => (
                    <li key={obj}>{obj}</li>
                  ))}
                </ul>
              </section>

              {/* Vertical Timeline */}
              <section className="border-2 border-[#704B35]/35 bg-white/80 p-4">
                <div className="flex items-center gap-2 font-pixel text-[10px] text-[#123B32]">
                  <Clock className="h-4 w-4 text-[#704B35]" />
                  PETA KRONOLOGI SEJARAH
                </div>

                <div className="mt-3 space-y-3 border-l-3 border-[#D5A64A] pl-4">
                  {levelData.timeline.map((item) => (
                    <div
                      key={`${item.period}-${item.event.slice(0, 16)}`}
                      className="relative border-2 border-[#704B35]/25 bg-[#F6EFE0] p-3"
                    >
                      <span className="absolute top-3.5 -left-[23px] h-3 w-3 border-2 border-[#081915] bg-[#D5A64A]" />
                      <p className="font-pixel text-[10px] text-[#704B35]">
                        {item.period}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed font-medium text-[#123B32]">
                        {item.event}
                      </p>
                      {item.meaning && (
                        <p className="mt-1 text-xs leading-relaxed text-[#2B1D12]/80 sm:text-sm">
                          {item.meaning}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {levelData.timelineNote && (
                  <p className="mt-3 border-l-4 border-[#704B35] bg-[#E8D9B7]/70 px-3 py-2 text-xs italic leading-relaxed text-[#2B1D12]/90">
                    Catatan Sejarah: {levelData.timelineNote}
                  </p>
                )}
              </section>
            </div>
          )}

          {currentSubChapter && (
            <article className="space-y-4">
              <div className="border-b-2 border-[#704B35]/30 pb-2.5">
                <p className="font-pixel text-[10px] text-[#704B35]">
                  {currentSubChapter.tabLabel.toUpperCase()}
                </p>
                <h3 className="mt-1 text-xl font-extrabold text-[#123B32] sm:text-2xl">
                  {currentSubChapter.title}
                </h3>
              </div>

              <div className="space-y-3.5">
                {currentSubChapter.paragraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className="text-sm leading-relaxed text-[#2B1D12] sm:text-base"
                  >
                    {para}
                  </p>
                ))}
              </div>

              {currentSubChapter.highlights && (
                <div className="border-2 border-[#704B35]/40 bg-[#E8D9B7]/70 p-4">
                  <p className="font-pixel text-[10px] text-[#123B32]">
                    {currentSubChapter.highlights.title.toUpperCase()}
                  </p>
                  <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
                    {currentSubChapter.highlights.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {currentSubChapter.table && (
                <div className="overflow-x-auto border-2 border-[#704B35]/50 bg-white/85">
                  <table className="w-full min-w-[460px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="bg-[#123B32] text-[#D5A64A]">
                        {currentSubChapter.table.headers.map((header) => (
                          <th
                            key={header}
                            className="border-b-2 border-[#081915] px-3.5 py-2.5 font-pixel text-[10px]"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {currentSubChapter.table.rows.map((row, rowIdx) => (
                        <tr
                          key={rowIdx}
                          className={
                            rowIdx % 2 === 0 ? "bg-[#F6EFE0]" : "bg-[#E8D9B7]/55"
                          }
                        >
                          {row.map((cell, cellIdx) => (
                            <td
                              key={cellIdx}
                              className={`border-b border-[#704B35]/25 px-3.5 py-2.5 align-top leading-relaxed ${
                                cellIdx === 0
                                  ? "font-bold text-[#123B32]"
                                  : "text-[#2B1D12]"
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {currentSubChapter.keyTakeaway && (
                <div className="border-3 border-[#081915] border-l-[6px] border-l-[#D5A64A] bg-[#123B32] p-4 text-[#E8D9B7]">
                  <p className="font-pixel text-[10px] text-[#D5A64A]">
                    INTISARI SUB-BAB
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed sm:text-base">
                    {currentSubChapter.keyTakeaway}
                  </p>
                </div>
              )}
            </article>
          )}

          {activeTabId === "wasathiyah" && (
            <div className="space-y-4">
              <div className="border-b-2 border-[#704B35]/30 pb-2.5">
                <div className="flex items-center gap-2 font-pixel text-[10px] text-[#704B35]">
                  <Scale className="h-4 w-4" />
                  NILAI ISLAM MODERAT (WASATHIYAH)
                </div>
                <h3 className="mt-1 text-xl font-extrabold text-[#123B32]">
                  Ibrah &amp; Penerapan bagi Pelajar Madrasah
                </h3>
              </div>

              <div className="space-y-3.5">
                {levelData.wasathiyahValues.map((val) => (
                  <div
                    key={val.term}
                    className="border-2 border-[#704B35]/40 bg-white/85 p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="border-2 border-[#081915] bg-[#123B32] px-2.5 py-0.5 font-pixel text-[10px] text-[#D5A64A]">
                        {val.term}
                      </span>
                      <h4 className="text-base font-extrabold text-[#123B32]">
                        {val.title}
                      </h4>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed sm:text-base">
                      {val.description}
                    </p>
                    <div className="mt-3 border-t border-[#704B35]/20 pt-2.5">
                      <p className="font-pixel text-[9px] text-[#704B35]">
                        CONTOH PENERAPAN PELAJAR:
                      </p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-relaxed">
                        {val.studentApplication.map((app) => (
                          <li key={app}>{app}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>

              <blockquote className="border-3 border-[#081915] border-l-[6px] border-l-[#D5A64A] bg-[#123B32] p-4 text-sm italic leading-relaxed text-[#E8D9B7] sm:text-base">
                &ldquo;{levelData.wasathiyahClosingQuote}&rdquo;
              </blockquote>
            </div>
          )}

          {activeTabId === "archives" && (
            <div className="space-y-4">
              <div className="border-b-2 border-[#704B35]/30 pb-2.5">
                <div className="flex items-center gap-2 font-pixel text-[10px] text-[#704B35]">
                  <Archive className="h-4 w-4" />
                  GALERI ARSIP SEJARAH &bull; BAB {levelData.id}
                </div>
                <h3 className="mt-1 text-xl font-extrabold text-[#123B32]">
                  Dokumentasi Sumber Primer &amp; Manuskrip Klasik
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#704B35] sm:text-sm">
                  Ketuk foto arsip untuk membuka tampilan perbesar (lightbox)
                  beserta keterangan sumber dan catatan akurasi historisnya.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {levelArchives.map((doc) => (
                  <button
                    key={doc.artifactId}
                    type="button"
                    onClick={() => setSelectedArchive(doc)}
                    className="group flex cursor-pointer flex-col overflow-hidden border-2 border-[#704B35] bg-[#E8D9B7]/70 text-left shadow-[inset_0_0_0_1px_#D5A64A,0_4px_0_#4A2F1D] transition hover:-translate-y-0.5 hover:bg-[#E8D9B7]"
                  >
                    <div className="relative flex h-40 w-full items-center justify-center overflow-hidden border-b-2 border-[#704B35]/50 bg-[#1B140E] p-2">
                      <img
                        src={doc.imagePath}
                        alt={doc.title}
                        loading="lazy"
                        className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105"
                      />
                      <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 border border-[#D5A64A] bg-[#123B32]/90 px-2 py-0.5 font-pixel text-[8px] text-[#F2CA68]">
                        <ZoomIn className="h-3 w-3" />
                        <span>PERBESAR</span>
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-3">
                      <span className="inline-block self-start border border-[#704B35]/40 bg-[#F6EFE0] px-1.5 py-0.5 text-[10px] font-bold text-[#704B35]">
                        {doc.periodLabel}
                      </span>
                      <h4 className="mt-1.5 text-sm font-extrabold leading-snug text-[#123B32]">
                        {doc.title}
                      </h4>
                      <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-[#2B1D12]/90">
                        {doc.caption}
                      </p>
                      <p className="mt-auto pt-2 text-[10px] font-semibold text-[#704B35]">
                        {doc.sourceCredit}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
          </div>
        </div>

        {/* Locked PDF Download Toast Banner */}
        {showLockHint && (
          <div
            role="status"
            className="flex shrink-0 items-center justify-between gap-2 border-t-2 border-[#D5A64A] bg-[#0B231E] px-4 py-2 text-xs text-[#F2CA68] sm:px-6 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:text-[11px]"
          >
            <div className="flex items-center gap-2">
              <Lock className="h-3.5 w-3.5 shrink-0 text-[#D5A64A]" />
              <span>
                Selesaikan seluruh 5 bab (Bab 1&ndash;5) untuk membuka hadiah
                unduhan Kitab Materi Lengkap!
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowLockHint(false)}
              aria-label="Tutup pesan"
              className="shrink-0 font-pixel text-[9px] text-[#E8D9B7] hover:text-white"
            >
              ✕
            </button>
          </div>
        )}

        {/* Sticky Footer Navigation */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t-2 border-[#704B35]/35 bg-[#E8D9B7] px-4 py-3 sm:px-6 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <div className="flex items-center gap-2 [@media(max-height:500px)]:gap-1.5">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={handlePrev}
              className="pixel-btn pixel-btn-emerald gap-1 px-3 py-2 font-pixel text-[10px] [@media(max-height:500px)]:px-2 [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:text-[9px]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span className="[@media(max-height:500px)]:hidden">
                SEBELUMNYA
              </span>
              <span className="hidden [@media(max-height:500px)]:inline">
                SEB.
              </span>
            </button>
            <button
              type="button"
              disabled={activeIndex + 1 >= tabs.length}
              onClick={handleNext}
              className="pixel-btn pixel-btn-emerald gap-1 px-3 py-2 font-pixel text-[10px] [@media(max-height:500px)]:px-2 [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:text-[9px]"
            >
              <span className="[@media(max-height:500px)]:hidden">
                BERIKUTNYA
              </span>
              <span className="hidden [@media(max-height:500px)]:inline">
                BER.
              </span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 [@media(max-height:500px)]:gap-1.5">
            <button
              type="button"
              onClick={handleDownloadClick}
              disabled={downloadStatus === "loading"}
              data-sfx={!isBookUnlocked ? "locked" : undefined}
              title={
                isBookUnlocked
                  ? "Unduh Kitab Materi Lengkap (Bab 1–5 + 15 Arsip Sejarah) dalam format PDF"
                  : "Selesaikan seluruh 5 bab (Bab 1–5) untuk membuka hadiah unduhan Kitab Materi Lengkap!"
              }
              className={`pixel-btn gap-1.5 px-3 py-2 font-pixel text-[10px] [@media(max-height:500px)]:px-2.5 [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:text-[9px] ${
                isBookUnlocked
                  ? downloadStatus === "done"
                    ? "pixel-btn-emerald"
                    : "pixel-btn-navy"
                  : "pixel-btn-brown opacity-75"
              }`}
            >
              {!isBookUnlocked ? (
                <>
                  <Lock className="h-3.5 w-3.5 text-[#D5A64A]" />
                  <span>UNDUH PDF</span>
                </>
              ) : downloadStatus === "loading" ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D5A64A]" />
                  <span>MENYUSUN...</span>
                </>
              ) : downloadStatus === "done" ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-300" />
                  <span>DIUNDUH &#10003;</span>
                </>
              ) : downloadStatus === "error" ? (
                <>
                  <Download className="h-3.5 w-3.5 text-rose-300" />
                  <span>COBA LAGI</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5 text-[#D5A64A]" />
                  <span>UNDUH PDF</span>
                </>
              )}
            </button>

            {actionButton ? (
              <button
                type="button"
                onClick={actionButton.onClick}
                className="pixel-btn pixel-btn-gold px-4 py-2 font-pixel text-[10px] [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:text-[9px]"
              >
                {actionButton.label}
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="pixel-btn pixel-btn-gold px-4 py-2 font-pixel text-[10px] [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:text-[9px]"
              >
                TUTUP KITAB
              </button>
            )}
          </div>
        </div>
      </div>

      <ArchiveLightboxModal
        archive={selectedArchive}
        onClose={() => setSelectedArchive(null)}
      />
    </div>
  );
}
