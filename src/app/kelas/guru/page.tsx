"use client";

import Link from "next/link";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  GraduationCap,
  KeyRound,
  Link2,
  Power,
  RefreshCw,
} from "lucide-react";
import { ClassroomLeaderboard } from "@/components/ClassroomLeaderboard";
import { isFirebaseConfigured } from "@/lib/firebase";
import {
  exportRoomScoresToCsv,
  getScopeLabel,
  normalizeRoomId,
  removeStudentFromRoom,
  setRoomStatus,
  subscribeToRoom,
  verifyTeacherPin,
  type ClassroomRoom,
} from "@/utils/classroomService";
import {
  cacheTeacherPin,
  getCachedTeacherPin,
} from "@/utils/classroomSession";

function TeacherDashboardContent() {
  const searchParams = useSearchParams();
  const roomId = normalizeRoomId(searchParams.get("room") ?? "");

  const [firebaseReady, setFirebaseReady] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [pinInput, setPinInput] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  const [room, setRoom] = useState<ClassroomRoom | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const ready = isFirebaseConfigured();
    setFirebaseReady(ready);
    if (!ready || !roomId) {
      setCheckingAuth(false);
      return;
    }

    const cachedPin = getCachedTeacherPin(roomId);
    if (!cachedPin) {
      setCheckingAuth(false);
      return;
    }

    verifyTeacherPin(roomId, cachedPin)
      .then((fetchedRoom) => {
        setRoom(fetchedRoom);
        setAuthorized(true);
      })
      .catch(() => {
        setAuthorized(false);
      })
      .finally(() => {
        setCheckingAuth(false);
      });
  }, [roomId]);

  useEffect(() => {
    if (!authorized || !roomId || !firebaseReady) return;
    const unsub = subscribeToRoom(roomId, (nextRoom) => {
      setRoom(nextRoom);
    });
    return () => unsub();
  }, [authorized, roomId, firebaseReady]);

  const handlePinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const verified = await verifyTeacherPin(roomId, pinInput);
      cacheTeacherPin(roomId, verified.teacherPin);
      setRoom(verified);
      setAuthorized(true);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "PIN Guru tidak sesuai."
      );
    }
  };

  const handleCopyCode = async () => {
    if (!room) return;
    try {
      await navigator.clipboard.writeText(room.roomId);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCopyStudentLink = async () => {
    if (!room || typeof window === "undefined") return;
    const shareUrl = `${window.location.origin}/kelas?room=${encodeURIComponent(room.roomId)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleToggleStatus = async () => {
    if (!room || statusLoading) return;
    setStatusLoading(true);
    try {
      await setRoomStatus(
        room.roomId,
        room.status === "active" ? "ended" : "active"
      );
    } finally {
      setStatusLoading(false);
    }
  };

  const handleRemoveStudent = async (studentId: string, name: string) => {
    if (!room) return;
    const ok = window.confirm(`Hapus murid "${name}" dari room ini?`);
    if (!ok) return;
    await removeStudentFromRoom(room.roomId, studentId);
  };

  return (
    <main className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#0B211C] text-[#E8D9B7]">
      {/* Sticky Top Header */}
      <header className="flex shrink-0 items-center justify-between gap-2 border-b-3 border-[#D5A64A]/50 bg-[#123B32] px-4 py-3 sm:px-6 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#D5A64A] bg-[#0B231E] text-[#D5A64A] [@media(max-height:500px)]:h-7 [@media(max-height:500px)]:w-7">
            <GraduationCap className="h-5 w-5 [@media(max-height:500px)]:h-4 [@media(max-height:500px)]:w-4" />
          </div>
          <div className="min-w-0">
            <p className="font-pixel text-[9px] text-[#D5A64A] [@media(max-height:500px)]:hidden">
              DASBOR GURU &bull; LIVE REALTIME
            </p>
            <h1 className="truncate font-pixel text-xs text-white sm:text-sm [@media(max-height:500px)]:text-[11px]">
              {room ? `${room.roomName} (${room.roomId})` : `ROOM ${roomId || "-"}`}
            </h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/kelas"
            className="pixel-btn pixel-btn-navy gap-1 px-3 py-2 font-pixel text-[9px] [@media(max-height:500px)]:px-2 [@media(max-height:500px)]:py-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            HUB KELAS
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 [@media(max-height:500px)]:p-2.5">
        <div className="mx-auto max-w-5xl space-y-4 [@media(max-height:500px)]:space-y-2.5">
          {!firebaseReady ? (
            <div className="pixel-panel-parchment p-6 text-center text-[#2B1D12]">
              <AlertTriangle className="mx-auto h-8 w-8 text-[#704B35]" />
              <p className="mt-2 font-pixel text-xs text-[#123B32]">
                FIREBASE BELUM DIKONFIGURASI
              </p>
            </div>
          ) : !roomId ? (
            <div className="pixel-panel-parchment p-6 text-center text-[#2B1D12]">
              <p className="font-pixel text-xs text-[#123B32]">
                KODE ROOM TIDAK DITEMUKAN
              </p>
              <Link
                href="/kelas"
                className="pixel-btn pixel-btn-gold mt-4 inline-flex px-4 py-2 font-pixel text-[10px]"
              >
                KEMBALI KE HUB KELAS
              </Link>
            </div>
          ) : checkingAuth ? (
            <div className="pixel-panel p-6 text-center font-pixel text-xs text-[#D5A64A]">
              MEMVERIFIKASI AKSES DASBOR GURU...
            </div>
          ) : !authorized ? (
            <form
              onSubmit={handlePinSubmit}
              className="pixel-panel-parchment mx-auto max-w-md space-y-4 p-6 text-[#2B1D12]"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center border-2 border-[#081915] bg-[#123B32] text-[#D5A64A]">
                  <KeyRound className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-pixel text-[9px] text-[#704B35]">
                    AUTENTIKASI GURU
                  </p>
                  <h2 className="text-base font-extrabold text-[#123B32]">
                    Room {roomId}
                  </h2>
                </div>
              </div>

              <div>
                <label
                  htmlFor="verify-pin"
                  className="block font-pixel text-[9px] text-[#123B32]"
                >
                  MASUKKAN PIN GURU (4 DIGIT)
                </label>
                <input
                  id="verify-pin"
                  type="password"
                  inputMode="numeric"
                  required
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) =>
                    setPinInput(e.target.value.replace(/\D/g, "").slice(0, 4))
                  }
                  placeholder="****"
                  className="mt-1 w-full border-2 border-[#704B35] bg-white px-3 py-2 font-pixel text-base tracking-widest text-[#123B32]"
                />
              </div>

              {authError && (
                <p className="border-l-4 border-rose-700 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                className="pixel-btn pixel-btn-gold w-full py-2.5 font-pixel text-[10px]"
              >
                BUKA DASBOR GURU
              </button>
            </form>
          ) : !room ? (
            <div className="pixel-panel-parchment p-6 text-center text-[#2B1D12]">
              <p className="font-pixel text-xs text-[#123B32]">
                ROOM {roomId} TIDAK DITEMUKAN DI DATABASE
              </p>
            </div>
          ) : (
            <>
              {/* Room Info & Controls Card */}
              <section className="pixel-panel-parchment p-4 text-[#2B1D12] sm:p-5 [@media(max-height:500px)]:p-3">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`border px-2 py-0.5 font-pixel text-[9px] ${
                          room.status === "active"
                            ? "border-emerald-700 bg-emerald-800 text-emerald-100"
                            : "border-rose-800 bg-rose-700 text-white"
                        }`}
                      >
                        {room.status === "active"
                          ? "● SESI AKTIF"
                          : "■ SESI BERAKHIR"}
                      </span>
                      <span className="border border-[#704B35]/50 bg-[#E8D9B7] px-2 py-0.5 font-pixel text-[9px] text-[#704B35]">
                        {getScopeLabel(room.scope)}
                      </span>
                      {room.teacherName && (
                        <span className="text-xs font-semibold text-[#704B35]">
                          Guru: {room.teacherName}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="font-pixel text-xs text-[#704B35]">
                        KODE ROOM:
                      </span>
                      <span className="border-2 border-[#081915] bg-[#123B32] px-3 py-1 font-pixel text-sm tracking-wider text-[#F2CA68]">
                        {room.roomId}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopyCode()}
                        className="pixel-btn pixel-btn-emerald gap-1 px-2.5 py-1.5 font-pixel text-[9px]"
                      >
                        {copiedCode ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-300" />
                            TERSALIN
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-[#D5A64A]" />
                            SALIN KODE
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleCopyStudentLink()}
                        className="pixel-btn pixel-btn-navy gap-1 px-2.5 py-1.5 font-pixel text-[9px]"
                      >
                        {copiedLink ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-300" />
                            LINK TERSALIN
                          </>
                        ) : (
                          <>
                            <Link2 className="h-3.5 w-3.5 text-[#D5A64A]" />
                            SALIN LINK MURID
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Teacher Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => exportRoomScoresToCsv(room)}
                      className="pixel-btn pixel-btn-gold gap-1.5 px-3.5 py-2.5 font-pixel text-[10px] [@media(max-height:500px)]:py-1.5"
                    >
                      <Download className="h-4 w-4" />
                      EKSPOR NILAI (CSV)
                    </button>

                    <button
                      type="button"
                      disabled={statusLoading}
                      onClick={() => void handleToggleStatus()}
                      className={`pixel-btn gap-1.5 px-3.5 py-2.5 font-pixel text-[10px] [@media(max-height:500px)]:py-1.5 ${
                        room.status === "active"
                          ? "pixel-btn-brown"
                          : "pixel-btn-emerald"
                      }`}
                    >
                      {room.status === "active" ? (
                        <>
                          <Power className="h-4 w-4" />
                          AKHIRI SESI
                        </>
                      ) : (
                        <>
                          <RefreshCw className="h-4 w-4 text-[#D5A64A]" />
                          AKTIFKAN LAGI
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </section>

              {/* Real-Time Leaderboard */}
              <ClassroomLeaderboard
                room={room}
                onRemoveStudent={(id, name) =>
                  void handleRemoveStudent(id, name)
                }
              />
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function TeacherDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[100dvh] w-screen items-center justify-center bg-[#0B211C]">
          <div className="pixel-panel px-6 py-4 font-pixel text-xs text-[#D5A64A]">
            MEMUAT DASBOR GURU...
          </div>
        </div>
      }
    >
      <TeacherDashboardContent />
    </Suspense>
  );
}
