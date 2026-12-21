"use client";

import { useState } from "react";
import {
  AlertTriangle,
  RotateCcw,
  Settings,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";

interface SettingsModalProps {
  isOpen: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export function SettingsModal({
  isOpen,
  muted,
  onToggleMute,
  onResetProgress,
  onClose,
}: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    setConfirmReset(false);
    onClose();
  };

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmReset(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 [@media(max-height:500px)]:p-1.5"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Game"
    >
      <div className="pixel-panel-parchment flex max-h-[92dvh] w-full max-w-md flex-col overflow-hidden [@media(max-height:500px)]:max-h-[96dvh]">
        <div className="flex shrink-0 items-center justify-between border-b-3 border-[#4a2f1d] bg-[#123B32] px-5 py-3.5 text-[#E8D9B7] [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-[#D5A64A]" />
            <h2 className="font-pixel text-xs text-[#D5A64A] sm:text-sm">
              PENGATURAN
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup Pengaturan"
            className="pixel-btn pixel-btn-brown p-1.5 [@media(max-height:500px)]:h-7 [@media(max-height:500px)]:w-7 [@media(max-height:500px)]:p-0"
          >
            <X className="h-4 w-4 [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-5 [@media(max-height:500px)]:space-y-2.5 [@media(max-height:500px)]:p-3">
          {/* SFX Toggle */}
          <div className="flex items-center justify-between border-2 border-[#704B35]/40 bg-white/60 p-4">
            <div>
              <p className="font-pixel text-[10px] text-[#123B32]">
                EFEK SUARA (SFX)
              </p>
              <p className="mt-1 text-xs text-[#704B35]">
                Suara lompat, artefak, dan umpan balik kuis.
              </p>
            </div>
            <button
              type="button"
              data-no-sfx="true"
              onClick={onToggleMute}
              className={`pixel-btn gap-1.5 px-3 py-2 font-pixel text-[10px] ${
                muted ? "pixel-btn-brown" : "pixel-btn-gold"
              }`}
            >
              {muted ? (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  <span>MATI</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>AKTIF</span>
                </>
              )}
            </button>
          </div>

          {/* 2-Step Reset Progress */}
          <div className="border-2 border-rose-900/40 bg-rose-950/5 p-4">
            {!confirmReset ? (
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-pixel text-[10px] text-[#123B32]">
                    RESET PROGRES
                  </p>
                  <p className="mt-1 text-xs text-[#704B35]">
                    Hapus semua skor kuis &amp; artefak terkumpul.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="pixel-btn pixel-btn-brown shrink-0 gap-1.5 px-3 py-2 font-pixel text-[10px]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>RESET</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-start gap-2 text-xs font-semibold text-rose-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                  <span>
                    Yakin ingin menghapus seluruh progres permainan? Tindakan ini
                    tidak dapat dibatalkan.
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="pixel-btn border-[#081915] border-b-[#7f1d1d] bg-rose-700 px-3.5 py-2 font-pixel text-[10px] text-white"
                  >
                    YA, HAPUS SEMUA
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="pixel-btn pixel-btn-parchment px-3.5 py-2 font-pixel text-[10px]"
                  >
                    BATAL
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="shrink-0 border-t-2 border-[#704B35]/30 bg-[#E8D9B7] px-5 py-3 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <button
            type="button"
            onClick={handleClose}
            className="pixel-btn pixel-btn-emerald w-full px-4 py-2.5 font-pixel text-xs [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[10px]"
          >
            TUTUP
          </button>
        </div>
      </div>
    </div>
  );
}
