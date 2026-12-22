"use client";

import { useMemo, useState } from "react";
import { ArrowRight, BarChart3, CalendarDays, Camera, Check, ChevronLeft, ChevronRight, Clock, Flame, QrCode, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import type { AttendanceRecord, MemberProfileData } from "@/data/memberData";

interface MemberAttendanceProps {
  profile: MemberProfileData;
  attendance: AttendanceRecord[];
  activeSession: boolean;
  onOpenScanner: () => void;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
const CAL_HEAD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

function greetingForHour(hour: number) {
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function toIsoDay(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatVisitDate(value: string) {
  const d = new Date(value);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function formatVisitTime(value: string) {
  const d = new Date(value);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function formatDuration(minutes: number | null, seconds?: number | null) {
  if (seconds != null && seconds > 0 && seconds < 60) return `${seconds}s`;
  if (minutes == null || minutes <= 0) return "Live";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}

export default function MemberAttendance({
  profile,
  attendance,
  activeSession,
  onOpenScanner,
}: MemberAttendanceProps) {
  const [showAllVisits, setShowAllVisits] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const today = useMemo(() => new Date(), []);
  const firstName = profile.name.trim().split(/\s+/)[0] || "Member";
  const greeting = greetingForHour(today.getHours());

  const visitDaySet = useMemo(() => {
    const set = new Set<string>();
    attendance.forEach((r) => {
      const d = new Date(r.checkInIso);
      set.add(dayKey(d));
    });
    return set;
  }, [attendance]);

  const isoSet = useMemo(() => new Set(attendance.map((r) => r.dateIso)), [attendance]);

  const streak = useMemo(() => {
    const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (!isoSet.has(toIsoDay(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    let count = 0;
    while (isoSet.has(toIsoDay(cursor))) {
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }, [isoSet, today]);

  const weekDays = useMemo(() => {
    const day = today.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() + diff);
    return WEEKDAYS.map((label, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      return {
        label,
        checked: isoSet.has(toIsoDay(d)),
      };
    });
  }, [isoSet, today]);

  const calYear = calendarMonth.getFullYear();
  const calMonth = calendarMonth.getMonth();
  const monthLabel = calendarMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const daysInThisMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();

  const thisMonthChecked = useMemo(() => {
    let c = 0;
    visitDaySet.forEach((k) => {
      const [y, m] = k.split("-").map(Number);
      if (y === today.getFullYear() && m === today.getMonth()) c += 1;
    });
    return c;
  }, [visitDaySet, today]);

  const monthPct = Math.min(100, Math.round((thisMonthChecked / daysInThisMonth) * 100));

  const calCells = useMemo(() => {
    const firstDay = new Date(calYear, calMonth, 1).getDay();
    const cells: Date[] = [];
    for (let i = 0; i < 42; i++) {
      cells.push(new Date(calYear, calMonth, i - firstDay + 1));
    }
    return cells;
  }, [calYear, calMonth]);

  const visibleVisits = showAllVisits ? attendance : attendance.slice(0, 5);
  const avgDurationMins = useMemo(() => {
    const completed = attendance.filter((a) => a.durationMinutes && a.durationMinutes > 0);
    if (completed.length === 0) return 65;
    const sum = completed.reduce((acc, item) => acc + (item.durationMinutes ?? 0), 0);
    return Math.round(sum / completed.length);
  }, [attendance]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="ma-page px-3.5 pt-2.5 pb-4"
    >
      {/* Mobile Hero Card */}
      <header className="ma-hero">
        <div className="relative z-[2] flex flex-col justify-start" style={{ gridArea: "greet" }}>
          <p className="m-0 text-[10px] font-bold uppercase tracking-[0.12em] text-[#64748b] dark:text-[#a8a8b0]">
            {greeting},
          </p>
          <h2 className="m-0 mt-1 mb-1 text-[clamp(1.6rem,7.2vw,1.95rem)] font-extrabold leading-none tracking-[-0.045em]">
            {firstName} <span aria-hidden="true">👋</span>
          </h2>
          <p className="m-0 text-[12.5px] leading-snug text-[#64748b] dark:text-[#a8a8b0]">
            Consistency today.
            <br />A stronger tomorrow.
          </p>
        </div>

        <div className="relative z-[3] flex items-end" style={{ gridArea: "callout" }}>
          <div className="ma-hero-callout w-full">
            <span
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[rgb(var(--apex-on-primary))]"
              style={{
                background: "var(--ma-lime)",
                boxShadow: "0 0 10px rgb(var(--apex-primary) / 0.3)",
              }}
            >
              <BarChart3 className="h-3.5 w-3.5" strokeWidth={2.4} />
            </span>
            <p className="m-0 flex flex-1 flex-col text-[9px] font-extrabold leading-tight tracking-wider">
              <span>{activeSession ? "SESSION LIVE" : "FIT PEOPLE"}</span>
              <span>{activeSession ? "TAP TO CHECK OUT" : "BETTER TOMORROWS"}</span>
            </p>
            <button
              type="button"
              onClick={onOpenScanner}
              aria-label="Scan to check in"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[rgb(var(--apex-on-primary))] transition active:scale-95"
              style={{
                background: "var(--ma-lime)",
                boxShadow: "0 0 12px rgb(var(--apex-primary) / 0.35)",
              }}
            >
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.4} />
            </button>
          </div>
        </div>

        <div
          className="relative min-h-[10.5rem] overflow-hidden pointer-events-none"
          style={{
            gridArea: "media",
            margin: "-1.05rem -0.85rem -0.95rem -0.6rem",
            WebkitMaskImage: "linear-gradient(90deg, transparent 0%, #000 24%)",
            maskImage: "linear-gradient(90deg, transparent 0%, #000 24%)",
          }}
        >
          <img
            src="/member/photos/attendance-hero.jpg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-[70%_20%]"
          />
        </div>
      </header>

      {/* 2x2 Attendance Summary Bento Grid (Black + Electric Lime Glass Cards) */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="ma-card glass-tint-emerald p-3.5">
          <div className="flex items-center justify-between">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#111317] text-[rgb(var(--apex-primary))] shadow-xs">
              <Flame className="h-4 w-4" strokeWidth={2.3} />
            </span>
            <div className="flex items-end gap-0.5 h-5" aria-hidden="true">
              {[45, 70, 55, 90, 100].map((h, i) => (
                <span
                  key={i}
                  className={cn(
                    "w-1 rounded-full",
                    i === 4 ? "bg-[rgb(var(--apex-primary))]" : "bg-[#111317]/20 dark:bg-white/20"
                  )}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>
          <p className="m-0 mt-2.5 text-[11px] font-semibold text-[var(--ma-muted)]">Current Streak</p>
          <strong className="mt-0.5 block text-xl font-extrabold tracking-tight tabular-nums">
            {streak} {streak === 1 ? "Day" : "Days"}
          </strong>
        </div>

        <div className="ma-card glass-tint-emerald p-3.5">
          <div className="flex items-center justify-between">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#111317] text-[rgb(var(--apex-primary))] shadow-xs">
              <CalendarDays className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <svg
              width="40"
              height="18"
              viewBox="0 0 40 18"
              fill="none"
              aria-hidden="true"
              className="text-[#3f6212] dark:text-[rgb(var(--apex-primary))]"
            >
              <path
                d="M1 12L8 12L12 4L17 15L22 8L27 12L39 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <p className="m-0 mt-2.5 text-[11px] font-semibold text-[var(--ma-muted)]">Total Visits</p>
          <strong className="mt-0.5 block text-xl font-extrabold tracking-tight tabular-nums">
            {attendance.length} <span className="text-xs font-semibold text-[var(--ma-muted)]">Check-ins</span>
          </strong>
        </div>

        <div className="ma-card glass-tint-emerald p-3.5">
          <div className="flex items-center justify-between">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#111317] text-[rgb(var(--apex-primary))] shadow-xs">
              <Clock className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <div className="flex items-end gap-0.5 h-5" aria-hidden="true">
              {[50, 80, 65, 95, 75].map((h, i) => (
                <span
                  key={i}
                  className={cn(
                    "w-1 rounded-full",
                    i >= 3 ? "bg-[rgb(var(--apex-primary))]" : "bg-[#111317]/20 dark:bg-white/20"
                  )}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>
          <p className="m-0 mt-2.5 text-[11px] font-semibold text-[var(--ma-muted)]">Avg Session</p>
          <strong className="mt-0.5 block text-xl font-extrabold tracking-tight tabular-nums">
            {avgDurationMins} <span className="text-xs font-semibold text-[var(--ma-muted)]">min</span>
          </strong>
        </div>

        <div className="ma-card glass-tint-emerald p-3.5">
          <div className="flex items-center justify-between">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#111317] text-[rgb(var(--apex-primary))] shadow-xs">
              <TrendingUp className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <span className="rounded-full bg-[#111317] px-2 py-0.5 text-[10px] font-extrabold text-[rgb(var(--apex-primary))] tabular-nums">
              {monthPct}%
            </span>
          </div>
          <p className="m-0 mt-2.5 text-[11px] font-semibold text-[var(--ma-muted)]">This Month</p>
          <strong className="mt-0.5 block text-xl font-extrabold tracking-tight tabular-nums">
            {thisMonthChecked} <span className="text-xs font-semibold text-[var(--ma-muted)]">/ {daysInThisMonth}d</span>
          </strong>
        </div>
      </div>

      {/* Weekly Streak Pill Calendar */}
      <section className="ma-card p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="m-0 text-sm font-extrabold tracking-tight">Weekly Check-In</h3>
            <p className="m-0 mt-0.5 text-[11px] text-[var(--ma-muted)]">Keep your momentum alive</p>
          </div>
          <span className="rounded-full bg-[#111317] px-2.5 py-0.5 text-[10.5px] font-bold text-[rgb(var(--apex-primary))] tabular-nums">
            {weekDays.filter((d) => d.checked).length} / 7 days
          </span>
        </div>

        <div className="mt-3.5 grid grid-cols-7 gap-1.5">
          {weekDays.map((day) => (
            <div
              key={day.label}
              className={cn(
                "flex flex-col items-center gap-1.5 rounded-full border py-2 text-[10.5px] font-bold transition",
                day.checked
                  ? "border-transparent bg-[var(--ma-lime)] text-[#111317] shadow-[0_6px_16px_rgb(var(--apex-primary)/0.32)]"
                  : "border-black/10 bg-black/[0.025] text-[var(--ma-muted)] dark:border-white/10 dark:bg-white/[0.04]"
              )}
            >
              <span>{day.label}</span>
              <span
                className={cn(
                  "grid h-5 w-5 place-items-center rounded-full",
                  day.checked
                    ? "bg-[#111317] text-[var(--ma-lime)]"
                    : "bg-black/[0.06] dark:bg-white/10"
                )}
              >
                {day.checked ? (
                  <Check className="h-3 w-3" strokeWidth={3} />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-current opacity-40" />
                )}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* This Month Progress */}
      <section className="ma-card p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="m-0 text-base font-extrabold tracking-tight">Monthly Goal</h3>
            <p className="m-0 mt-0.5 text-xs text-[var(--ma-muted)]">Your attendance consistency</p>
            <p className="m-0 mt-2.5 text-2xl font-extrabold leading-none tracking-tight tabular-nums">
              <strong>{thisMonthChecked}</strong>
              <span className="text-sm font-semibold text-[var(--ma-muted)]"> / {daysInThisMonth} days</span>
            </p>
            <p className="m-0 mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#3f6212] dark:text-[var(--ma-lime)]">
              <TrendingUp className="h-3.5 w-3.5" strokeWidth={2.4} />
              14% from last month
            </p>
          </div>
          <div className="relative grid h-[4.85rem] w-[4.85rem] shrink-0 place-items-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 84 84" aria-hidden="true">
              <circle
                cx="42"
                cy="42"
                r="34"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-black/[0.07] dark:text-white/10"
              />
              <motion.circle
                cx="42"
                cy="42"
                r="34"
                fill="none"
                stroke="rgb(var(--apex-primary))"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 34}
                initial={{ strokeDashoffset: 2 * Math.PI * 34 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 34 * (1 - monthPct / 100) }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              />
            </svg>
            <span className="absolute text-sm font-extrabold tabular-nums">{monthPct}%</span>
          </div>
        </div>
      </section>

      {/* Scan to Check In Card */}
      <section
        className="ma-card relative overflow-hidden p-4"
        style={{
          background:
            "radial-gradient(120% 80% at 100% 0%, var(--ma-lime-soft), transparent 45%), var(--ma-card-glass)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#111317] text-[rgb(var(--apex-primary))]">
            <QrCode className="h-[18px] w-[18px]" strokeWidth={2.2} />
          </span>
          <div>
            <h3 className="m-0 text-base font-extrabold tracking-tight">
              {activeSession ? "Active Gym Session" : "Scan to Check In"}
            </h3>
            <p className="m-0 text-xs text-[var(--ma-muted)]">
              Open camera and scan the gym QR poster
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenScanner}
          className="mt-3.5 inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-extrabold text-[rgb(var(--apex-on-primary))] shadow-[0_10px_24px_rgb(var(--apex-primary)/0.34)] transition active:scale-[0.98]"
          style={{ background: "var(--ma-lime)" }}
        >
          <Camera className="h-4 w-4" />
          {activeSession ? "Scan Check-Out QR" : "Scan QR Code"}
        </button>
      </section>

      {/* Monthly Calendar */}
      <section className="ma-card p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => setCalendarMonth(new Date(calYear, calMonth - 1, 1))}
            className="grid h-7 w-7 place-items-center rounded-full text-[var(--ma-muted)] hover:bg-black/5 dark:hover:bg-white/10"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h3 className="m-0 text-sm font-extrabold tracking-tight">{monthLabel}</h3>
          <button
            type="button"
            onClick={() => setCalendarMonth(new Date(today.getFullYear(), today.getMonth(), 1))}
            className="ml-auto rounded-full border border-[var(--ma-line)] px-2.5 py-0.5 text-[11px] font-bold"
          >
            Today
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => setCalendarMonth(new Date(calYear, calMonth + 1, 1))}
            className="grid h-7 w-7 place-items-center rounded-full text-[var(--ma-muted)] hover:bg-black/5 dark:hover:bg-white/10"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[var(--ma-muted)]">
          {CAL_HEAD.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-7 gap-1 text-center text-xs font-semibold tabular-nums">
          {calCells.map((date) => {
            const key = dayKey(date);
            const inMonth = date.getMonth() === calMonth;
            const attended = visitDaySet.has(key);
            const isToday = key === dayKey(today);
            return (
              <span
                key={key}
                className={cn(
                  "mx-auto grid h-7 w-7 place-items-center rounded-full",
                  !inMonth && "opacity-30",
                  attended && "bg-[rgb(var(--apex-primary))] text-[#111317] font-extrabold shadow-xs",
                  !attended &&
                    isToday &&
                    "ring-1.5 ring-[#111317] font-bold text-[#111317] dark:ring-[rgb(var(--apex-primary))] dark:text-[rgb(var(--apex-primary))]"
                )}
              >
                {date.getDate()}
              </span>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-[var(--ma-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <i className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--ma-lime)]" /> Checked In
          </span>
          <span className="inline-flex items-center gap-1.5">
            <i className="inline-block h-2.5 w-2.5 rounded-full border border-current" /> Today
          </span>
        </div>
      </section>

      {/* Recent Visits */}
      <section className="ma-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="m-0 text-base font-extrabold tracking-tight">Recent Visits</h3>
          {attendance.length > 5 && (
            <button
              type="button"
              onClick={() => setShowAllVisits((v) => !v)}
              className="rounded-full bg-[#111317] px-2.5 py-1 text-[11px] font-bold text-[rgb(var(--apex-primary))] transition active:scale-95"
            >
              {showAllVisits ? "Show less" : "View All →"}
            </button>
          )}
        </div>

        <div className="flex flex-col divide-y divide-black/[0.05] dark:divide-white/[0.06]">
          {visibleVisits.map((rec) => (
            <div key={rec.id} className="flex items-center justify-between gap-2 py-2.5 first:pt-0.5 last:pb-0.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-black/[0.04] text-[var(--ma-muted)] dark:bg-white/[0.07]">
                  <CalendarDays className="h-4 w-4" strokeWidth={2} />
                </span>
                <div className="min-w-0">
                  <p className="m-0 text-[13px] font-bold tracking-tight">{formatVisitDate(rec.checkInIso)}</p>
                  <p className="m-0 text-[11px] font-medium text-[var(--ma-muted)] tabular-nums">
                    In {formatVisitTime(rec.checkInIso)} →{" "}
                    {rec.checkOutIso ? `Out ${formatVisitTime(rec.checkOutIso)}` : "Live now"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="rounded-lg bg-black/[0.04] px-2 py-1 text-[11px] font-bold text-[var(--ma-text)] tabular-nums dark:bg-white/[0.07]">
                  {formatDuration(rec.durationMinutes, rec.durationSeconds)}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold",
                    rec.checkOutIso
                      ? "bg-[#ecfccb] text-[#3f6212] dark:bg-[rgb(var(--apex-primary)/0.18)] dark:text-[var(--ma-lime)]"
                      : "bg-[#111317] text-[rgb(var(--apex-primary))]"
                  )}
                >
                  <span className={cn("h-1.5 w-1.5 rounded-full bg-[var(--ma-lime)]", !rec.checkOutIso && "animate-pulse")} />
                  {rec.checkOutIso ? "Done" : "Live"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}
