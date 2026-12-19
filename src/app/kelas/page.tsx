"use client";

import Link from "next/link";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Dices,
  GraduationCap,
  KeyRound,
  LogOut,
  Play,
  PlusCircle,
  Trophy,
  UserPlus,
  Users,
} from "lucide-react";
import { ALL_LEVELS } from "@/data/curriculum";
import { isFirebaseConfigured } from "@/lib/firebase";
import {
  createRoom,
  generateRandomRoomCode,
  getFirstLevelForScope,
  getScopeLabel,
  joinRoomAsStudent,
  normalizeRoomId,
  parseScopeValue,
  verifyTeacherPin,
  type RoomScope,
} from "@/utils/classroomService";
import {
  cacheTeacherPin,
  clearClassroomSession,
  createClassroomProgress,
  getClassroomSession,
  saveClassroomSession,
  type ClassroomSessionState,
} from "@/utils/classroomSession";

type HubTab = "join" | "create" | "teacher";

function ClassroomHubContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefillRoom = normalizeRoomId(searchParams.get("room") ?? "");

  const [firebaseReady, setFirebaseReady] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<HubTab>("join");
  const [activeSession, setActiveSession] =
    useState<ClassroomSessionState | null>(null);

  // Student Join form
  const [joinCode, setJoinCode] = useState(prefillRoom);
  const [studentName, setStudentName] = useState("");
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  // Teacher Create form
  const [createName, setCreateName] = useState("");
  const [createCode, setCreateCode] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [createPin, setCreatePin] = useState("");
  const [scope, setScope] = useState<RoomScope>("all");
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Teacher Re-enter Dashboard form
  const [teacherRoomCode, setTeacherRoomCode] = useState(prefillRoom);
  const [teacherPinInput, setTeacherPinInput] = useState("");
  const [teacherLoading, setTeacherLoading] = useState(false);
  const [teacherError, setTeacherError] = useState<string | null>(null);

  useEffect(() => {
    setFirebaseReady(isFirebaseConfigured());
    setActiveSession(getClassroomSession());
    setCreateCode((prev) => prev || generateRandomRoomCode());
  }, []);

  useEffect(() => {
    if (prefillRoom) {
      setJoinCode(prefillRoom);
      setTeacherRoomCode(prefillRoom);
    }
  }, [prefillRoom]);

  const handleJoinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setJoinError(null);
    setJoinLoading(true);

    try {
      const { room, student } = await joinRoomAsStudent(joinCode, studentName);
      const freshProgress = createClassroomProgress(room.scope);
      const session: ClassroomSessionState = {
        roomId: room.roomId,
        roomName: room.roomName,
        teacherName: room.teacherName,
        scope: room.scope,
        studentId: student.studentId,
        studentName: student.name,
        joinedAt: student.joinedAt,
        progress: freshProgress,
      };
      saveClassroomSession(session);

      if (room.scope === "all") {
        router.push("/map?mode=classroom&current=1");
      } else {
        router.push(`/game?level=${room.scope}&mode=classroom`);
      }
    } catch (err) {
      setJoinError(
        err instanceof Error ? err.message : "Gagal bergabung ke room kelas."
      );
    } finally {
      setJoinLoading(false);
    }
  };

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    setCreateLoading(true);

    try {
      const room = await createRoom({
        roomId: createCode,
        roomName: createName,
        teacherName,
        teacherPin: createPin,
        scope,
      });
      cacheTeacherPin(room.roomId, room.teacherPin);
      router.push(`/kelas/guru?room=${encodeURIComponent(room.roomId)}`);
    } catch (err) {
      setCreateError(
        err instanceof Error ? err.message : "Gagal membuat room kelas."
      );
    } finally {
      setCreateLoading(false);
    }
  };

  const handleTeacherLogin = async (e: FormEvent) => {
    e.preventDefault();
    setTeacherError(null);
    setTeacherLoading(true);

    try {
      const room = await verifyTeacherPin(teacherRoomCode, teacherPinInput);
      cacheTeacherPin(room.roomId, room.teacherPin);
      router.push(`/kelas/guru?room=${encodeURIComponent(room.roomId)}`);
    } catch (err) {
      setTeacherError(
        err instanceof Error ? err.message : "Gagal masuk ke dasbor guru."
      );
    } finally {
      setTeacherLoading(false);
    }
  };

  const handleResumeSession = () => {
    if (!activeSession) return;
    if (activeSession.scope === "all") {
      router.push(
        `/map?mode=classroom&current=${activeSession.progress.lastPlayedLevel}`
      );
    } else {
      const lvl = getFirstLevelForScope(activeSession.scope);
      router.push(`/game?level=${lvl}&mode=classroom`);
    }
  };

  const handleLeaveSession = () => {
    clearClassroomSession();
    setActiveSession(null);
  };

  return (
    <main className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-[#0B211C] text-[#E8D9B7]">
      {/* Top Header Bar */}
      <header className="flex shrink-0 items-center justify-between gap-2 border-b-3 border-[#D5A64A]/50 bg-[#123B32] px-4 py-3 sm:px-6 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#D5A64A] bg-[#0B231E] text-[#D5A64A] [@media(max-height:500px)]:h-7 [@media(max-height:500px)]:w-7">
            <Users className="h-5 w-5 [@media(max-height:500px)]:h-4 [@media(max-height:500px)]:w-4" />
          </div>
          <div className="min-w-0">
            <p className="font-pixel text-[9px] text-[#D5A64A] [@media(max-height:500px)]:hidden">
              HISTORY OF ISLAM &bull; MULTI-PERANGKAT
            </p>
            <h1 className="truncate font-pixel text-xs text-white sm:text-sm [@media(max-height:500px)]:text-[11px]">
              MODE KELAS INTERAKTIF
            </h1>
          </div>
        </div>

        <Link
          href="/"
          className="pixel-btn pixel-btn-brown shrink-0 gap-1.5 px-3 py-2 font-pixel text-[9px] sm:text-[10px] [@media(max-height:500px)]:px-2.5 [@media(max-height:500px)]:py-1"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          MENU UTAMA
        </Link>
      </header>

      {/* Scrollable Body */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 [@media(max-height:500px)]:p-2.5">
        <div className="mx-auto max-w-2xl space-y-4 [@media(max-height:500px)]:space-y-2.5">
          {/* Missing Firebase Config Friendly Notice */}
          {!firebaseReady ? (
            <section className="pixel-panel-parchment p-6 text-center text-[#2B1D12] [@media(max-height:500px)]:p-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center border-2 border-[#704B35] bg-[#123B32] text-[#D5A64A]">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h2 className="mt-3 font-pixel text-sm text-[#123B32]">
                FIREBASE BELUM DIKONFIGURASI
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#2B1D12]">
                Fitur <strong>Mode Kelas Multi-Perangkat</strong> memerlukan
                variabel lingkungan{" "}
                <code className="bg-[#E8D9B7] px-1.5 py-0.5 text-xs">
                  NEXT_PUBLIC_FIREBASE_*
                </code>{" "}
                (termasuk <code className="bg-[#E8D9B7] px-1">DATABASE_URL</code>{" "}
                dan <code className="bg-[#E8D9B7] px-1">API_KEY</code>) pada
                file <code className="bg-[#E8D9B7] px-1">.env.local</code> atau
                pengaturan Vercel.
              </p>
              <p className="mt-2 text-xs text-[#704B35]">
                Mode Mandiri tetap dapat dimainkan 100% normal tanpa koneksi
                Firebase.
              </p>
              <div className="mt-4 flex justify-center">
                <Link
                  href="/"
                  className="pixel-btn pixel-btn-gold gap-2 px-5 py-2.5 font-pixel text-[10px]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  KEMBALI KE MENU UTAMA
                </Link>
              </div>
            </section>
          ) : (
            <>
              {/* Active Classroom Session Resume Banner */}
              {activeSession && (
                <section className="border-3 border-[#081915] bg-[#123B32] p-4 shadow-[inset_0_0_0_2px_#D5A64A,0_4px_0_#071411] [@media(max-height:500px)]:p-2.5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="font-pixel text-[9px] text-[#F2CA68]">
                        SESI KELAS AKTIF DI PERANGKAT INI
                      </p>
                      <p className="mt-1 truncate text-sm font-extrabold text-white">
                        {activeSession.roomName} ({activeSession.roomId}) &bull;{" "}
                        {activeSession.studentName}
                      </p>
                      <p className="text-xs text-[#E8D9B7]/85">
                        {getScopeLabel(activeSession.scope)} &bull; Skor Kelas:{" "}
                        <strong>{activeSession.progress.totalScore}</strong>
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleResumeSession}
                        className="pixel-btn pixel-btn-gold gap-1.5 px-3 py-2 font-pixel text-[9px]"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        LANJUTKAN
                      </button>
                      <Link
                        href={`/kelas/papan?room=${encodeURIComponent(activeSession.roomId)}`}
                        className="pixel-btn pixel-btn-navy gap-1.5 px-3 py-2 font-pixel text-[9px]"
                      >
                        <Trophy className="h-3.5 w-3.5 text-[#D5A64A]" />
                        PERINGKAT
                      </Link>
                      <button
                        type="button"
                        onClick={handleLeaveSession}
                        className="pixel-btn pixel-btn-brown gap-1 px-2.5 py-2 font-pixel text-[9px]"
                        title="Keluar dari sesi kelas"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        KELUAR
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {/* 3-Tab RPG Panel */}
              <section className="pixel-panel-parchment overflow-hidden text-[#2B1D12]">
                <div className="grid grid-cols-3 border-b-3 border-[#4a2f1d] bg-[#123B32] p-2 gap-1.5 [@media(max-height:500px)]:p-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab("join")}
                    className={`pixel-btn gap-1.5 px-2 py-2 font-pixel text-[9px] sm:text-[10px] [@media(max-height:500px)]:py-1.5 ${
                      activeTab === "join"
                        ? "pixel-btn-gold"
                        : "pixel-btn-emerald"
                    }`}
                  >
                    <UserPlus className="h-3.5 w-3.5 shrink-0" />
                    <span>GABUNG MURID</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("create")}
                    className={`pixel-btn gap-1.5 px-2 py-2 font-pixel text-[9px] sm:text-[10px] [@media(max-height:500px)]:py-1.5 ${
                      activeTab === "create"
                        ? "pixel-btn-gold"
                        : "pixel-btn-emerald"
                    }`}
                  >
                    <PlusCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>BUAT ROOM</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("teacher")}
                    className={`pixel-btn gap-1.5 px-2 py-2 font-pixel text-[9px] sm:text-[10px] [@media(max-height:500px)]:py-1.5 ${
                      activeTab === "teacher"
                        ? "pixel-btn-gold"
                        : "pixel-btn-emerald"
                    }`}
                  >
                    <GraduationCap className="h-3.5 w-3.5 shrink-0" />
                    <span>DASBOR GURU</span>
                  </button>
                </div>

                {/* TAB 1: Student Join */}
                {activeTab === "join" && (
                  <form
                    onSubmit={handleJoinSubmit}
                    className="space-y-4 bg-[#F6EFE0] p-5 sm:p-6 [@media(max-height:500px)]:space-y-2.5 [@media(max-height:500px)]:p-3"
                  >
                    <div>
                      <h2 className="text-lg font-extrabold text-[#123B32] [@media(max-height:500px)]:text-base">
                        Gabung Room Kelas (Murid)
                      </h2>
                      <p className="mt-0.5 text-xs text-[#704B35] sm:text-sm">
                        Progres dan skormu di Mode Kelas disimpan terpisah dari
                        Mode Mandiri agar nilai kelas tetap murni.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="join-code"
                          className="block font-pixel text-[9px] text-[#123B32]"
                        >
                          KODE ROOM DARI GURU
                        </label>
                        <input
                          id="join-code"
                          type="text"
                          required
                          maxLength={20}
                          value={joinCode}
                          onChange={(e) =>
                            setJoinCode(
                              e.target.value
                                .toUpperCase()
                                .replace(/[^A-Z0-9-\s]/g, "")
                            )
                          }
                          placeholder="Contoh: SKI-XI-A"
                          className="mt-1 w-full border-2 border-[#704B35] bg-white px-3 py-2 font-pixel text-sm uppercase text-[#123B32] focus:border-[#123B32] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="student-name"
                          className="block font-pixel text-[9px] text-[#123B32]"
                        >
                          NAMA LENGKAP MURID
                        </label>
                        <input
                          id="student-name"
                          type="text"
                          required
                          maxLength={40}
                          value={studentName}
                          onChange={(e) => setStudentName(e.target.value)}
                          placeholder="Contoh: Ahmad Fauzan"
                          className="mt-1 w-full border-2 border-[#704B35] bg-white px-3 py-2 text-sm font-semibold text-[#123B32] focus:border-[#123B32] focus:outline-none"
                        />
                      </div>
                    </div>

                    {joinError && (
                      <p className="border-l-4 border-rose-700 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
                        {joinError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={joinLoading}
                      className="pixel-btn pixel-btn-gold w-full gap-2 py-3 font-pixel text-xs [@media(max-height:500px)]:py-2"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      {joinLoading
                        ? "MENGHUBUNGKAN KE ROOM..."
                        : "GABUNG & MULAI BERMAIN"}
                    </button>
                  </form>
                )}

                {/* TAB 2: Teacher Create Room */}
                {activeTab === "create" && (
                  <form
                    onSubmit={handleCreateSubmit}
                    className="space-y-4 bg-[#F6EFE0] p-5 sm:p-6 [@media(max-height:500px)]:space-y-2.5 [@media(max-height:500px)]:p-3"
                  >
                    <div>
                      <h2 className="text-lg font-extrabold text-[#123B32] [@media(max-height:500px)]:text-base">
                        Buat Room Kelas Baru (Guru)
                      </h2>
                      <p className="mt-0.5 text-xs text-[#704B35] sm:text-sm">
                        Pantau progres seluruh murid secara real-time dan ekspor
                        rekap nilai ke CSV.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="room-name"
                          className="block font-pixel text-[9px] text-[#123B32]"
                        >
                          NAMA KELAS
                        </label>
                        <input
                          id="room-name"
                          type="text"
                          required
                          maxLength={50}
                          value={createName}
                          onChange={(e) => setCreateName(e.target.value)}
                          placeholder="Contoh: SKI XI IPA 2"
                          className="mt-1 w-full border-2 border-[#704B35] bg-white px-3 py-2 text-sm font-semibold text-[#123B32] focus:border-[#123B32] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="room-code"
                          className="block font-pixel text-[9px] text-[#123B32]"
                        >
                          KODE ROOM (3–20 KARAKTER)
                        </label>
                        <div className="mt-1 flex gap-1.5">
                          <input
                            id="room-code"
                            type="text"
                            required
                            maxLength={20}
                            value={createCode}
                            onChange={(e) =>
                              setCreateCode(
                                e.target.value
                                  .toUpperCase()
                                  .replace(/[^A-Z0-9-\s]/g, "")
                              )
                            }
                            placeholder="SKI-XI-2"
                            className="min-w-0 flex-1 border-2 border-[#704B35] bg-white px-3 py-2 font-pixel text-xs uppercase text-[#123B32] focus:border-[#123B32] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setCreateCode(generateRandomRoomCode())
                            }
                            title="Acak Kode Room"
                            className="pixel-btn pixel-btn-emerald shrink-0 px-2.5"
                          >
                            <Dices className="h-4 w-4 text-[#D5A64A]" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="teacher-name"
                          className="block font-pixel text-[9px] text-[#123B32]"
                        >
                          NAMA GURU (OPSIONAL)
                        </label>
                        <input
                          id="teacher-name"
                          type="text"
                          maxLength={40}
                          value={teacherName}
                          onChange={(e) => setTeacherName(e.target.value)}
                          placeholder="Contoh: Ust. Ridwan, S.Pd.I"
                          className="mt-1 w-full border-2 border-[#704B35] bg-white px-3 py-2 text-sm font-semibold text-[#123B32] focus:border-[#123B32] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="teacher-pin"
                          className="block font-pixel text-[9px] text-[#123B32]"
                        >
                          PIN GURU (4 DIGIT ANGKA)
                        </label>
                        <input
                          id="teacher-pin"
                          type="password"
                          inputMode="numeric"
                          required
                          maxLength={4}
                          pattern="\d{4}"
                          value={createPin}
                          onChange={(e) =>
                            setCreatePin(e.target.value.replace(/\D/g, "").slice(0, 4))
                          }
                          placeholder="4 digit, mis. 1234"
                          className="mt-1 w-full border-2 border-[#704B35] bg-white px-3 py-2 font-pixel text-sm tracking-widest text-[#123B32] focus:border-[#123B32] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="room-scope"
                        className="block font-pixel text-[9px] text-[#123B32]"
                      >
                        CAKUPAN MATERI / TARGET BAB
                      </label>
                      <select
                        id="room-scope"
                        value={String(scope)}
                        onChange={(e) => setScope(parseScopeValue(e.target.value))}
                        className="mt-1 w-full border-2 border-[#704B35] bg-white px-3 py-2 text-sm font-semibold text-[#123B32] focus:border-[#123B32] focus:outline-none"
                      >
                        <option value="all">
                          Semua Bab (Bab 1 s.d. Bab 5 — Skor Maks 500)
                        </option>
                        {ALL_LEVELS.map((lvl) => (
                          <option key={lvl.id} value={String(lvl.id)}>
                            Khusus Bab {lvl.id}: {lvl.shortLabel} ({lvl.title})
                          </option>
                        ))}
                      </select>
                    </div>

                    {createError && (
                      <p className="border-l-4 border-rose-700 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
                        {createError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={createLoading}
                      className="pixel-btn pixel-btn-gold w-full gap-2 py-3 font-pixel text-xs [@media(max-height:500px)]:py-2"
                    >
                      <PlusCircle className="h-4 w-4" />
                      {createLoading
                        ? "MEMBUAT ROOM KELAS..."
                        : "BUAT ROOM & BUKA DASBOR GURU"}
                    </button>
                  </form>
                )}

                {/* TAB 3: Teacher Re-enter Dashboard */}
                {activeTab === "teacher" && (
                  <form
                    onSubmit={handleTeacherLogin}
                    className="space-y-4 bg-[#F6EFE0] p-5 sm:p-6 [@media(max-height:500px)]:space-y-2.5 [@media(max-height:500px)]:p-3"
                  >
                    <div>
                      <h2 className="text-lg font-extrabold text-[#123B32] [@media(max-height:500px)]:text-base">
                        Masuk Kembali ke Dasbor Guru
                      </h2>
                      <p className="mt-0.5 text-xs text-[#704B35] sm:text-sm">
                        Masukkan Kode Room dan PIN 4 digit yang telah kamu buat
                        sebelumnya.
                      </p>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="dash-code"
                          className="block font-pixel text-[9px] text-[#123B32]"
                        >
                          KODE ROOM
                        </label>
                        <input
                          id="dash-code"
                          type="text"
                          required
                          maxLength={20}
                          value={teacherRoomCode}
                          onChange={(e) =>
                            setTeacherRoomCode(
                              e.target.value
                                .toUpperCase()
                                .replace(/[^A-Z0-9-\s]/g, "")
                            )
                          }
                          placeholder="Contoh: SKI-XI-2"
                          className="mt-1 w-full border-2 border-[#704B35] bg-white px-3 py-2 font-pixel text-sm uppercase text-[#123B32] focus:border-[#123B32] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="dash-pin"
                          className="block font-pixel text-[9px] text-[#123B32]"
                        >
                          PIN GURU (4 DIGIT)
                        </label>
                        <input
                          id="dash-pin"
                          type="password"
                          inputMode="numeric"
                          required
                          maxLength={4}
                          pattern="\d{4}"
                          value={teacherPinInput}
                          onChange={(e) =>
                            setTeacherPinInput(
                              e.target.value.replace(/\D/g, "").slice(0, 4)
                            )
                          }
                          placeholder="****"
                          className="mt-1 w-full border-2 border-[#704B35] bg-white px-3 py-2 font-pixel text-sm tracking-widest text-[#123B32] focus:border-[#123B32] focus:outline-none"
                        />
                      </div>
                    </div>

                    {teacherError && (
                      <p className="border-l-4 border-rose-700 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
                        {teacherError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={teacherLoading}
                      className="pixel-btn pixel-btn-emerald w-full gap-2 py-3 font-pixel text-xs [@media(max-height:500px)]:py-2"
                    >
                      <KeyRound className="h-4 w-4 text-[#D5A64A]" />
                      {teacherLoading
                        ? "MEMVERIFIKASI PIN..."
                        : "BUKA DASBOR GURU"}
                    </button>
                  </form>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default function ClassroomHubPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[100dvh] w-screen items-center justify-center bg-[#0B211C]">
          <div className="pixel-panel px-6 py-4 font-pixel text-xs text-[#D5A64A]">
            MEMUAT MODE KELAS...
          </div>
        </div>
      }
    >
      <ClassroomHubContent />
    </Suspense>
  );
}
