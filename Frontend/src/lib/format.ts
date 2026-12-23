import type { DueStatus } from "@/types";

const MONTHS_LONG = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export function formatDateLong(isoDate: string): string {
  const parts = isoDate.slice(0, 10).split("-");
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (!MONTHS_LONG[monthIdx]) return isoDate;
  return `${day} ${MONTHS_LONG[monthIdx]} ${year}`;
}

export function formatDateShort(isoDate: string): string {
  const parts = isoDate.slice(0, 10).split("-");
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (!MONTHS_SHORT[monthIdx]) return isoDate;
  return `${day} ${MONTHS_SHORT[monthIdx]} ${year}`;
}

export function formatNumberID(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function formatDueBadgeLabel(
  dueStatus: DueStatus,
  daysRemaining: number
): string {
  if (dueStatus === "returned") return "Dikembalikan";
  if (daysRemaining < 0) return `Terlambat ${Math.abs(daysRemaining)} hari`;
  if (daysRemaining === 0) return "Jatuh tempo hari ini";
  return `Sisa ${daysRemaining} hari`;
}

export function addDaysIso(isoDate: string, delta: number): string {
  const date = new Date(`${isoDate.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  date.setDate(date.getDate() + delta);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function reminderTypeLabel(
  type: "h_minus_3" | "h_minus_1" | "due_day" | "manual"
): string {
  switch (type) {
    case "h_minus_3":
      return "Otomatis H-3";
    case "h_minus_1":
      return "Otomatis H-1";
    case "due_day":
      return "Hari jatuh tempo";
    case "manual":
      return "Pengingat manual";
  }
}
