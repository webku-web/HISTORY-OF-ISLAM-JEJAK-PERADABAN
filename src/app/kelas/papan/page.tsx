"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Home,
  LogOut,
  Map,
  Play,
  Trophy,
} from "lucide-react";
import { ClassroomLeaderboard } from "@/components/ClassroomLeaderboard";
import { isFirebaseConfigured } from "@/lib/firebase";
import {
  getFirstLevelForScope,
  getScopeLabel,
  normalizeRoomId,
  subscribeToRoom,
  type ClassroomRoom,
} from "@/utils/classroomService";
import {
  clearClassroomSession,
  getClassroomSession,
  hasFinishedClassroomScope,
  type ClassroomSessionState,
} from "@/utils/classroomSession";

function StudentLeaderboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlRoomId = normalizeRoomId(searchParams.get("room") ?? "");

  const [firebaseReady, setFirebaseReady] = useState(true);
  const [session, setSession] = useState<ClassroomSessionState | null>(null);
  const [room, setRoom] = useState<ClassroomRoom | null>(null);
  const [loading, setLoading] = useState(true);

  const activeRoomId = urlRoomId || session?.roomId || "";

  useEffect(() => {
    setFirebaseReady(isFirebaseConfigured());
    setSession(getClassroomSession());
  }, []);

  useEffect(() => {
    if (!firebaseReady || !activeRoomId) {
      setLoading(false);
      return;
    }

    const unsub = subscribeToRoom(activeRoomId, (nextRoom) => {
      setRoom(nextRoom);
      setLoading(false);
    });
    return () => unsub();
  }, [firebaseReady, activeRoomId]);

  const handleBackToPlay = () => {
    if (!session) return;
    if (session.scope === "all") {
      router.push(
        `/map?mode=classroom&current=${session.progress.lastPlayedLevel}`
      );
    } else {
      router.push(
        `/game?level=${getFirstLevelForScope(session.scope)}&mode=classroom`
      );
    }
  };

  const handleExitClassroom = () => {
    clearClassroomSession();
    router.push("/");
  };

  const isFinished = session ? hasFinishedClassroomScope(session) : false;

  return (
    <main className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#0B211C] text-[#E8D9B7]">
      {/* Sticky Header */}
      <header className="flex shrink-0 items-center justify-between gap-2 border-b-3 border-[#D5A64A]/50 bg-[#123B32] px-4 py-3 sm:px-6 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#D5A64A] bg-[#0B231E] text-[#D5A64A] [@media(max-height:500px)]:h-7 [@media(max-height:500px)]:w-7">
            <Trophy className="h-5 w-5 [@media(max-height:500px)]:h-4 [@media(max-height:500px)]:w-4" />
          </div>
          <div className="min-w-0">
            <p className="font-pixel text-[9px] text-[#D5A64A] [@media(max-height:500px)]:hidden">
              PAPAN PERINGKAT LIVE &bull; MODE KELAS
            </p>
            <h1 className="truncate font-pixel text-xs text-white sm:text-sm [@media(max-height:500px)]:text-[11px]">
              {room ? `${room.roomName} (${room.roomId})` : `ROOM ${activeRoomId || "-"}`}
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {session && room?.status === "active" && (
            <button
              type="button"
              onClick={handleBackToPlay}
              className="pixel-btn pixel-btn-gold gap-1 px-3 py-2 font-pixel text-[9px] [@media(max-height:500px)]:px-2 [@media(max-height:500px)]:py-1"
            >
              {session.scope === "all" ? (
                <>
                  <Map className="h-3.5 w-3.5" />
                  PETA KELAS
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" />
                  MAIN LAGI
                </>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={handleExitClassroom}
            className="pixel-btn pixel-btn-brown gap-1 px-3 py-2 font-pixel text-[9px] [@media(max-height:500px)]:px-2 [@media(max-height:500px)]:py-1"
          >
            <LogOut className="h-3.5 w-3.5" />
            KELUAR KELAS
          </button>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 [@media(max-height:500px)]:p-2.5">
        <div className="mx-auto max-w-5xl space-y-4 [@media(max-height:500px)]:space-y-2.5">
          {!firebaseReady ? (
            <div className="pixel-panel-parchment p-6 text-center text-[#2B1D12]">
              <AlertTriangle className="mx-auto h-8 w-8 text-[#704B35]" />
              <p className="mt-2 font-pixel text-xs text-[#123B32]">
                FIREBASE BELUM DIKONFIGURASI
              </p>
            </div>
          ) : loading ? (
            <div className="pixel-panel p-6 text-center font-pixel text-xs text-[#D5A64A]">
              MEMUAT PAPAN PERINGKAT LIVE...
            </div>
          ) : !room ? (
            <div className="pixel-panel-parchment p-6 text-center text-[#2B1D12]">
              <p className="font-pixel text-xs text-[#123B32]">
                DATA ROOM KELAS TIDAK DITEMUKAN
              </p>
              <Link
                href="/"
                className="pixel-btn pixel-btn-gold mt-4 inline-flex gap-1.5 px-4 py-2 font-pixel text-[10px]"
              >
                <Home className="h-3.5 w-3.5" />
                MENU UTAMA
              </Link>
            </div>
          ) : (
            <>
              {/* Status Banner */}
              <section className="pixel-panel-parchment flex flex-col gap-2 p-4 text-[#2B1D12] sm:flex-row sm:items-center sm:justify-between [@media(max-height:500px)]:p-2.5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`border px-2 py-0.5 font-pixel text-[9px] ${
                        room.status === "active"
                          ? "border-emerald-700 bg-emerald-800 text-emerald-100"
                          : "border-rose-800 bg-rose-700 text-white"
                      }`}
                    >
                      {room.status === "active"
                        ? "● SESI SEDANG BERLANGSUNG"
                        : "■ SESI TELAH DIAKHIRI GURU"}
                    </span>
                    <span className="border border-[#704B35]/40 bg-[#E8D9B7] px-2 py-0.5 font-pixel text-[9px] text-[#704B35]">
                      {getScopeLabel(room.scope)}
                    </span>
                  </div>
                  {session && (
                    <p className="mt-1.5 text-xs sm:text-sm">
                      Halo <strong>{session.studentName}</strong>!{" "}
                      {isFinished
                        ? "Selamat, kamu telah menyelesaikan seluruh target bab di sesi kelas ini. Peringkat diperbarui otomatis secara live."
                        : "Papan peringkat di bawah ini diperbarui secara otomatis saat teman-temanmu menyelesaikan misi."}
                    </p>
                  )}
                </div>
              </section>

              {/* Live Leaderboard */}
              <ClassroomLeaderboard
                room={room}
                highlightStudentId={session?.studentId}
              />
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function StudentLeaderboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[100dvh] w-screen items-center justify-center bg-[#0B211C]">
          <div className="pixel-panel px-6 py-4 font-pixel text-xs text-[#D5A64A]">
            MEMUAT PAPAN PERINGKAT...
          </div>
        </div>
      }
    >
      <StudentLeaderboardContent />
    </Suspense>
  );
}
