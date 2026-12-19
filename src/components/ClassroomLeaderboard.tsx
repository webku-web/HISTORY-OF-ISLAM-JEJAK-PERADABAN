"use client";

import {
  Award,
  CheckCircle2,
  Clock,
  Crown,
  ScrollText,
  Trash2,
  Trophy,
  Users,
} from "lucide-react";
import {
  getMaxArtifactsForScope,
  getMaxScoreForScope,
  getTargetLevelsForScope,
  rankClassroomStudents,
  type ClassroomRoom,
} from "@/utils/classroomService";

interface ClassroomLeaderboardProps {
  room: ClassroomRoom;
  highlightStudentId?: string;
  onRemoveStudent?: (studentId: string, studentName: string) => void;
}

export function ClassroomLeaderboard({
  room,
  highlightStudentId,
  onRemoveStudent,
}: ClassroomLeaderboardProps) {
  const ranked = rankClassroomStudents(room);
  const targetLevels = getTargetLevelsForScope(room.scope);
  const maxScore = getMaxScoreForScope(room.scope);
  const maxArtifacts = getMaxArtifactsForScope(room.scope);

  const totalStudents = ranked.length;
  const finishedCount = ranked.filter((s) => s.status === "finished").length;
  const avgScore =
    totalStudents > 0
      ? Math.round(
          ranked.reduce((sum, s) => sum + s.totalScore, 0) / totalStudents
        )
      : 0;
  const topScore = totalStudents > 0 ? ranked[0].totalScore : 0;

  return (
    <div className="space-y-4 [@media(max-height:500px)]:space-y-2.5">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 [@media(max-height:500px)]:grid-cols-4 [@media(max-height:500px)]:gap-2">
        <div className="border-2 border-[#081915] bg-[#123B32] p-3 text-center text-[#E8D9B7] shadow-[inset_0_0_0_1px_#D5A64A] [@media(max-height:500px)]:p-1.5">
          <Users className="mx-auto h-4 w-4 text-[#D5A64A] [@media(max-height:500px)]:hidden" />
          <p className="mt-1 font-pixel text-base text-[#F2CA68] [@media(max-height:500px)]:mt-0 [@media(max-height:500px)]:text-xs">
            {totalStudents}
          </p>
          <p className="text-[11px] text-[#E8D9B7]/85 [@media(max-height:500px)]:text-[9px]">
            Murid Bergabung
          </p>
        </div>

        <div className="border-2 border-[#081915] bg-[#123B32] p-3 text-center text-[#E8D9B7] shadow-[inset_0_0_0_1px_#D5A64A] [@media(max-height:500px)]:p-1.5">
          <CheckCircle2 className="mx-auto h-4 w-4 text-emerald-300 [@media(max-height:500px)]:hidden" />
          <p className="mt-1 font-pixel text-base text-emerald-300 [@media(max-height:500px)]:mt-0 [@media(max-height:500px)]:text-xs">
            {finishedCount}/{totalStudents}
          </p>
          <p className="text-[11px] text-[#E8D9B7]/85 [@media(max-height:500px)]:text-[9px]">
            Sudah Selesai
          </p>
        </div>

        <div className="border-2 border-[#081915] bg-[#123B32] p-3 text-center text-[#E8D9B7] shadow-[inset_0_0_0_1px_#D5A64A] [@media(max-height:500px)]:p-1.5">
          <Award className="mx-auto h-4 w-4 text-[#D5A64A] [@media(max-height:500px)]:hidden" />
          <p className="mt-1 font-pixel text-base text-[#F2CA68] [@media(max-height:500px)]:mt-0 [@media(max-height:500px)]:text-xs">
            {avgScore}
          </p>
          <p className="text-[11px] text-[#E8D9B7]/85 [@media(max-height:500px)]:text-[9px]">
            Rata-Rata Skor
          </p>
        </div>

        <div className="border-2 border-[#081915] bg-[#123B32] p-3 text-center text-[#E8D9B7] shadow-[inset_0_0_0_1px_#D5A64A] [@media(max-height:500px)]:p-1.5">
          <Trophy className="mx-auto h-4 w-4 text-[#F2CA68] [@media(max-height:500px)]:hidden" />
          <p className="mt-1 font-pixel text-base text-white [@media(max-height:500px)]:mt-0 [@media(max-height:500px)]:text-xs">
            {topScore}
            <span className="text-[10px] text-[#E8D9B7]/70">/{maxScore}</span>
          </p>
          <p className="text-[11px] text-[#E8D9B7]/85 [@media(max-height:500px)]:text-[9px]">
            Skor Tertinggi
          </p>
        </div>
      </div>

      {/* Live Ranked Table */}
      {ranked.length === 0 ? (
        <div className="border-2 border-[#704B35]/50 bg-[#E8D9B7]/60 p-8 text-center text-[#2B1D12] [@media(max-height:500px)]:p-4">
          <Users className="mx-auto h-8 w-8 text-[#704B35]" />
          <p className="mt-2 font-pixel text-xs text-[#123B32]">
            MENUNGGU MURID BERGABUNG...
          </p>
          <p className="mt-1 text-xs text-[#704B35] sm:text-sm">
            Bagikan Kode Room <strong>{room.roomId}</strong> kepada murid agar
            mereka masuk melalui menu <strong>Mode Kelas</strong>.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border-2 border-[#704B35] bg-white/90 shadow-[0_4px_0_#4a2f1d]">
          <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#123B32] text-[#D5A64A]">
                <th className="border-b-2 border-[#081915] px-3 py-2.5 font-pixel text-[9px] [@media(max-height:500px)]:py-1.5">
                  #
                </th>
                <th className="border-b-2 border-[#081915] px-3 py-2.5 font-pixel text-[9px] [@media(max-height:500px)]:py-1.5">
                  NAMA MURID
                </th>
                <th className="border-b-2 border-[#081915] px-3 py-2.5 font-pixel text-[9px] [@media(max-height:500px)]:py-1.5">
                  STATUS
                </th>
                {targetLevels.map((lvl) => (
                  <th
                    key={lvl}
                    className="border-b-2 border-[#081915] px-2 py-2.5 text-center font-pixel text-[9px] [@media(max-height:500px)]:py-1.5"
                  >
                    B{lvl}
                  </th>
                ))}
                <th className="border-b-2 border-[#081915] px-2.5 py-2.5 text-center font-pixel text-[9px] [@media(max-height:500px)]:py-1.5">
                  ARTEFAK
                </th>
                <th className="border-b-2 border-[#081915] px-3 py-2.5 text-right font-pixel text-[9px] [@media(max-height:500px)]:py-1.5">
                  TOTAL SKOR
                </th>
                {onRemoveStudent && (
                  <th className="border-b-2 border-[#081915] px-2 py-2.5 text-center font-pixel text-[9px] [@media(max-height:500px)]:py-1.5">
                    AKSI
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {ranked.map((student, idx) => {
                const rank = idx + 1;
                const isSelf = student.studentId === highlightStudentId;
                const isFinished = student.status === "finished";

                const rankBadgeClass =
                  rank === 1
                    ? "bg-[#D5A64A] text-[#1E140A] border-[#081915]"
                    : rank === 2
                      ? "bg-[#CBD5E1] text-[#1E293B] border-[#081915]"
                      : rank === 3
                        ? "bg-[#C27849] text-white border-[#081915]"
                        : "bg-[#123B32] text-[#E8D9B7] border-[#081915]";

                return (
                  <tr
                    key={student.studentId}
                    className={
                      isSelf
                        ? "bg-[#FBF0CC] font-semibold"
                        : idx % 2 === 0
                          ? "bg-[#F6EFE0]"
                          : "bg-[#E8D9B7]/45"
                    }
                  >
                    <td className="border-b border-[#704B35]/25 px-3 py-2 [@media(max-height:500px)]:py-1.5">
                      <span
                        className={`inline-flex h-6 min-w-[26px] items-center justify-center gap-0.5 border px-1.5 font-pixel text-[9px] ${rankBadgeClass}`}
                      >
                        {rank === 1 && <Crown className="h-3 w-3" />}
                        {rank}
                      </span>
                    </td>

                    <td className="border-b border-[#704B35]/25 px-3 py-2 text-[#123B32] [@media(max-height:500px)]:py-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold">{student.name}</span>
                        {isSelf && (
                          <span className="border border-[#123B32] bg-[#123B32] px-1.5 py-0.5 font-pixel text-[8px] text-[#F2CA68]">
                            KAMU
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="border-b border-[#704B35]/25 px-3 py-2 [@media(max-height:500px)]:py-1.5">
                      {isFinished ? (
                        <span className="inline-flex items-center gap-1 border border-emerald-700 bg-emerald-800 px-2 py-0.5 font-pixel text-[8px] text-emerald-100">
                          <CheckCircle2 className="h-3 w-3" />
                          SELESAI
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 border border-[#704B35] bg-[#E8D9B7] px-2 py-0.5 font-pixel text-[8px] text-[#704B35]">
                          <Clock className="h-3 w-3" />
                          BAB {student.currentLevel}
                        </span>
                      )}
                    </td>

                    {targetLevels.map((lvl) => {
                      const sc = student.levelScores[lvl] ?? 0;
                      const done = student.completedLevels.includes(lvl);
                      return (
                        <td
                          key={lvl}
                          className="border-b border-[#704B35]/25 px-2 py-2 text-center font-pixel text-[10px] [@media(max-height:500px)]:py-1.5"
                        >
                          <span
                            className={
                              done
                                ? "text-[#123B32]"
                                : sc > 0
                                  ? "text-[#704B35]"
                                  : "text-[#704B35]/45"
                            }
                          >
                            {sc}
                          </span>
                        </td>
                      );
                    })}

                    <td className="border-b border-[#704B35]/25 px-2.5 py-2 text-center [@media(max-height:500px)]:py-1.5">
                      <span className="inline-flex items-center gap-1 font-pixel text-[9px] text-[#704B35]">
                        <ScrollText className="h-3 w-3 text-[#B8872E]" />
                        {student.artifactsCount}/{maxArtifacts}
                      </span>
                    </td>

                    <td className="border-b border-[#704B35]/25 px-3 py-2 text-right font-pixel text-xs text-[#123B32] [@media(max-height:500px)]:py-1.5">
                      {student.totalScore}
                      <span className="text-[9px] text-[#704B35]">
                        /{maxScore}
                      </span>
                    </td>

                    {onRemoveStudent && (
                      <td className="border-b border-[#704B35]/25 px-2 py-2 text-center [@media(max-height:500px)]:py-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onRemoveStudent(student.studentId, student.name)
                          }
                          title={`Hapus ${student.name} dari room`}
                          aria-label={`Hapus ${student.name}`}
                          className="inline-flex items-center justify-center border border-[#704B35]/40 bg-[#F6EFE0] p-1 text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
