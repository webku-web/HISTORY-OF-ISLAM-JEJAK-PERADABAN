import { get, onValue, ref, remove, set, update } from "firebase/database";
import { getRealtimeDb, isFirebaseConfigured } from "@/lib/firebase";
import {
  ALL_CLASSROOM_LEVEL_IDS,
  getFirstLevelForScope,
  normalizeRoomId,
  validateRoomId,
  type ClassroomRoom,
  type ClassroomStudent,
  type RoomScope,
} from "@/utils/classroomTypes";

export * from "@/utils/classroomTypes";

function requireDb() {
  if (!isFirebaseConfigured()) {
    throw new Error(
      "Koneksi Firebase belum dikonfigurasi. Mohon isi variabel NEXT_PUBLIC_FIREBASE_* terlebih dahulu."
    );
  }
  const db = getRealtimeDb();
  if (!db) {
    throw new Error("Database realtime hanya tersedia di sisi browser.");
  }
  return db;
}

function sanitizeStudentForRtdb(
  student: ClassroomStudent
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    studentId: student.studentId,
    name: student.name,
    joinedAt: student.joinedAt,
    lastUpdatedAt: student.lastUpdatedAt,
    status: student.status,
    currentLevel: student.currentLevel,
    completedLevels: student.completedLevels,
    levelScores: student.levelScores,
    totalScore: student.totalScore,
    artifactsCount: student.artifactsCount,
  };
  if (typeof student.finishedAt === "number") {
    payload.finishedAt = student.finishedAt;
  }
  return payload;
}

function hydrateRoom(raw: unknown): ClassroomRoom | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<ClassroomRoom>;
  if (!r.roomId || !r.roomName) return null;

  const rawStudents =
    r.students && typeof r.students === "object" ? r.students : {};
  const hydratedStudents: Record<string, ClassroomStudent> = {};

  for (const [id, stu] of Object.entries(rawStudents)) {
    if (!stu || typeof stu !== "object") continue;
    const s = stu as Partial<ClassroomStudent>;
    const scores: Record<number, number> = {};
    for (const lvlId of ALL_CLASSROOM_LEVEL_IDS) {
      const val = s.levelScores?.[lvlId];
      scores[lvlId] = typeof val === "number" ? val : 0;
    }
    hydratedStudents[id] = {
      studentId: s.studentId ?? id,
      name: s.name ?? "Murid",
      joinedAt: typeof s.joinedAt === "number" ? s.joinedAt : Date.now(),
      lastUpdatedAt:
        typeof s.lastUpdatedAt === "number" ? s.lastUpdatedAt : Date.now(),
      finishedAt: typeof s.finishedAt === "number" ? s.finishedAt : undefined,
      status: s.status === "finished" ? "finished" : "playing",
      currentLevel: typeof s.currentLevel === "number" ? s.currentLevel : 1,
      completedLevels: Array.isArray(s.completedLevels)
        ? s.completedLevels.filter((n) => typeof n === "number")
        : [],
      levelScores: scores,
      totalScore: typeof s.totalScore === "number" ? s.totalScore : 0,
      artifactsCount:
        typeof s.artifactsCount === "number" ? s.artifactsCount : 0,
    };
  }

  return {
    roomId: r.roomId,
    roomName: r.roomName,
    teacherName: r.teacherName ?? "",
    teacherPin: String(r.teacherPin ?? ""),
    scope:
      r.scope === "all" ||
      r.scope === 1 ||
      r.scope === 2 ||
      r.scope === 3 ||
      r.scope === 4 ||
      r.scope === 5
        ? r.scope
        : "all",
    status: r.status === "ended" ? "ended" : "active",
    createdAt: typeof r.createdAt === "number" ? r.createdAt : Date.now(),
    endedAt: typeof r.endedAt === "number" ? r.endedAt : undefined,
    students: hydratedStudents,
  };
}

export function generateRandomRoomCode(): string {
  const prefixes = ["SKI", "BGD", "ILMU", "ABB"];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}

export interface CreateRoomInput {
  roomId: string;
  roomName: string;
  teacherName?: string;
  teacherPin: string;
  scope: RoomScope;
}

export async function createRoom(
  input: CreateRoomInput
): Promise<ClassroomRoom> {
  const db = requireDb();

  const normalizedId = normalizeRoomId(input.roomId);
  const idError = validateRoomId(normalizedId);
  if (idError) {
    throw new Error(idError);
  }

  const roomName = input.roomName.trim();
  if (roomName.length < 2) {
    throw new Error("Nama Kelas minimal 2 karakter.");
  }

  const pin = input.teacherPin.trim();
  if (!/^\d{4}$/.test(pin)) {
    throw new Error("PIN Guru wajib berupa 4 digit angka (contoh: 1234).");
  }

  const roomRef = ref(db, `rooms/${normalizedId}`);
  const existing = await get(roomRef);
  if (existing.exists()) {
    throw new Error(
      `Kode Room "${normalizedId}" sudah digunakan. Silakan pilih kode lain atau masuk lewat Dasbor Guru.`
    );
  }

  const room: ClassroomRoom = {
    roomId: normalizedId,
    roomName,
    teacherName: input.teacherName?.trim() ?? "",
    teacherPin: pin,
    scope: input.scope,
    status: "active",
    createdAt: Date.now(),
  };

  await set(roomRef, room);
  return { ...room, students: {} };
}

export async function getRoom(roomId: string): Promise<ClassroomRoom | null> {
  const db = requireDb();
  const normalizedId = normalizeRoomId(roomId);
  if (!normalizedId) return null;

  const snap = await get(ref(db, `rooms/${normalizedId}`));
  if (!snap.exists()) return null;
  return hydrateRoom(snap.val());
}

export async function verifyTeacherPin(
  roomId: string,
  pin: string
): Promise<ClassroomRoom> {
  const normalizedId = normalizeRoomId(roomId);
  const room = await getRoom(normalizedId);
  if (!room) {
    throw new Error(`Room "${normalizedId}" tidak ditemukan.`);
  }
  if (room.teacherPin !== pin.trim()) {
    throw new Error("PIN Guru tidak sesuai. Silakan periksa kembali.");
  }
  return room;
}

export async function joinRoomAsStudent(
  roomId: string,
  rawName: string
): Promise<{ room: ClassroomRoom; student: ClassroomStudent }> {
  const db = requireDb();
  const normalizedId = normalizeRoomId(roomId);
  const idError = validateRoomId(normalizedId);
  if (idError) {
    throw new Error(idError);
  }

  const studentName = rawName.trim().slice(0, 40);
  if (studentName.length < 2) {
    throw new Error("Nama murid minimal 2 karakter.");
  }

  const room = await getRoom(normalizedId);
  if (!room) {
    throw new Error(
      `Kode Room "${normalizedId}" tidak ditemukan. Periksa kembali kode dari gurumu.`
    );
  }

  if (room.status === "ended") {
    throw new Error(
      "Sesi kelas ini sudah diakhiri oleh guru. Hubungi guru jika ingin mengaktifkan ulang."
    );
  }

  const studentId = `stu_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;
  const now = Date.now();
  const initialScores: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  const student: ClassroomStudent = {
    studentId,
    name: studentName,
    joinedAt: now,
    lastUpdatedAt: now,
    status: "playing",
    currentLevel: getFirstLevelForScope(room.scope),
    completedLevels: [],
    levelScores: initialScores,
    totalScore: 0,
    artifactsCount: 0,
  };

  await set(
    ref(db, `rooms/${normalizedId}/students/${studentId}`),
    sanitizeStudentForRtdb(student)
  );

  return { room, student };
}

export async function syncStudentProgress(
  roomId: string,
  student: ClassroomStudent
): Promise<boolean> {
  if (!isFirebaseConfigured()) return false;
  const db = getRealtimeDb();
  if (!db) return false;

  const normalizedId = normalizeRoomId(roomId);
  if (!normalizedId || !student.studentId) return false;

  try {
    await set(
      ref(db, `rooms/${normalizedId}/students/${student.studentId}`),
      sanitizeStudentForRtdb(student)
    );
    return true;
  } catch {
    return false;
  }
}

export async function setRoomStatus(
  roomId: string,
  status: "active" | "ended"
): Promise<void> {
  const db = requireDb();
  const normalizedId = normalizeRoomId(roomId);
  const roomRef = ref(db, `rooms/${normalizedId}`);

  if (status === "ended") {
    await update(roomRef, {
      status: "ended",
      endedAt: Date.now(),
    });
  } else {
    await update(roomRef, {
      status: "active",
      endedAt: null,
    });
  }
}

export async function removeStudentFromRoom(
  roomId: string,
  studentId: string
): Promise<void> {
  const db = requireDb();
  const normalizedId = normalizeRoomId(roomId);
  await remove(ref(db, `rooms/${normalizedId}/students/${studentId}`));
}

export function subscribeToRoom(
  roomId: string,
  onUpdate: (room: ClassroomRoom | null) => void,
  onError?: (err: Error) => void
): () => void {
  if (!isFirebaseConfigured()) {
    onUpdate(null);
    return () => {};
  }
  const db = getRealtimeDb();
  if (!db) {
    onUpdate(null);
    return () => {};
  }

  const normalizedId = normalizeRoomId(roomId);
  if (!normalizedId) {
    onUpdate(null);
    return () => {};
  }

  const roomRef = ref(db, `rooms/${normalizedId}`);
  const unsubscribe = onValue(
    roomRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onUpdate(null);
        return;
      }
      onUpdate(hydrateRoom(snapshot.val()));
    },
    (error) => {
      onError?.(error);
    }
  );

  return unsubscribe;
}

export function rankClassroomStudents(room: ClassroomRoom): ClassroomStudent[] {
  const list = Object.values(room.students ?? {});
  return list.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.completedLevels.length !== a.completedLevels.length) {
      return b.completedLevels.length - a.completedLevels.length;
    }
    if (b.artifactsCount !== a.artifactsCount) {
      return b.artifactsCount - a.artifactsCount;
    }
    if (a.status !== b.status) {
      return a.status === "finished" ? -1 : 1;
    }
    const timeA = a.finishedAt ?? a.lastUpdatedAt;
    const timeB = b.finishedAt ?? b.lastUpdatedAt;
    return timeA - timeB;
  });
}

function csvEscape(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatDateTimeId(ts?: number): string {
  if (!ts) return "-";
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function exportRoomScoresToCsv(room: ClassroomRoom): void {
  if (typeof window === "undefined") return;

  const ranked = rankClassroomStudents(room);
  const headers = [
    "Peringkat",
    "Nama Murid",
    "Status",
    "Skor Bab 1",
    "Skor Bab 2",
    "Skor Bab 3",
    "Skor Bab 4",
    "Skor Bab 5",
    "Total Skor",
    "Artefak",
    "Bab Selesai",
    "Waktu Gabung",
    "Waktu Selesai",
  ];

  const rows = ranked.map((student, idx) => [
    idx + 1,
    student.name,
    student.status === "finished" ? "Selesai" : `Bermain (Bab ${student.currentLevel})`,
    student.levelScores[1] ?? 0,
    student.levelScores[2] ?? 0,
    student.levelScores[3] ?? 0,
    student.levelScores[4] ?? 0,
    student.levelScores[5] ?? 0,
    student.totalScore,
    student.artifactsCount,
    student.completedLevels.length > 0
      ? student.completedLevels.map((l) => `Bab ${l}`).join("; ")
      : "-",
    formatDateTimeId(student.joinedAt),
    formatDateTimeId(student.finishedAt),
  ]);

  const csvLines = [
    headers.map(csvEscape).join(","),
    ...rows.map((r) => r.map(csvEscape).join(",")),
  ];

  // UTF-8 BOM so Microsoft Excel reads Indonesian characters & columns cleanly
  const blob = new Blob(["\uFEFF" + csvLines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });

  const now = new Date();
  const dateStamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Nilai-Kelas-${room.roomId}-${dateStamp}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
