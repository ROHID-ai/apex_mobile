"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, CalendarDays, Check, ChevronRight, Droplets, Dumbbell, Flame, Footprints, Utensils } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import LuxuryMemberCardDeck from "@/components/member/LuxuryMemberCardDeck";
import PromoAdCarousel from "@/components/member/PromoAdCarousel";
import TodayWorkoutCard from "@/components/member/TodayWorkoutCard";
import { WORKOUT_CATALOG, getDailyWorkout } from "@/data/workoutCatalog";
import type { AttendanceRecord, MemberPageId, MemberProfileData } from "@/data/memberData";

interface MemberDashboardProps {
  profile: MemberProfileData;
  attendance: AttendanceRecord[];
  unreadNotifications: number;
  activeSession: boolean;
  dailyShuffleStep: number;
  onShuffleDailyWorkout: () => void;
  onNavigate: (page: MemberPageId) => void;
  onOpenWorkout?: (workoutId: string) => void;
  onOpenScanner?: () => void;
  onToast?: (msg: string) => void;
}

const appleEase = [0.16, 1, 0.3, 1] as const;

function greetingForHour(hour: number) {
  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function startOfWeekMonday(d: Date) {
  const date = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function toIsoDay(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function computeStreakDays(records: AttendanceRecord[]) {
  const days = new Set(records.map((r) => r.dateIso));
  if (days.size === 0) return 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!days.has(toIsoDay(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (days.has(toIsoDay(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export default function MemberDashboard({
  profile,
  attendance,
  activeSession,
  dailyShuffleStep,
  onShuffleDailyWorkout,
  onNavigate,
  onOpenWorkout,
  onToast,
}: MemberDashboardProps) {
  const reduceMotion = useReducedMotion();
  const [waterGlasses, setWaterGlasses] = useState(5);
  const [focusDone, setFocusDone] = useState<Record<string, boolean>>({
    workout: false,
    hydrated: true,
    diet: false,
  });

  const now = useMemo(() => new Date(), []);
  const weekdayLabel = useMemo(
    () => now.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase(),
    [now]
  );

  const todayWorkout = useMemo(
    () => getDailyWorkout(now, dailyShuffleStep),
    [now, dailyShuffleStep]
  );

  const handleOpenWorkout = (workoutId: string) => {
    if (onOpenWorkout) {
      onOpenWorkout(workoutId);
      return;
    }
    onNavigate("my-workout");
  };
  const firstName = profile.name.trim().split(/\s+/)[0] || "Member";
  const greeting = `${greetingForHour(now.getHours())}, ${firstName}`;
  const streakDays = useMemo(() => computeStreakDays(attendance), [attendance]);

  const weekDays = useMemo(() => {
    const monday = startOfWeekMonday(now);
    const todayIso = toIsoDay(now);
    const attendedSet = new Set(attendance.map((a) => a.dateIso));
    const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    return labels.map((label, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const iso = toIsoDay(d);
      return {
        label,
        dayNum: d.getDate(),
        iso,
        completed: attendedSet.has(iso),
        isToday: iso === todayIso,
      };
    });
  }, [now, attendance]);

  const workoutsDone = weekDays.slice(0, 5).filter((d) => d.completed).length;
  const workoutsGoal = 5;
  const weekCompletedCount = weekDays.filter((d) => d.completed).length;
  const activityPct = Math.min(100, Math.round(((workoutsDone + (waterGlasses >= 6 ? 1 : 0)) / (workoutsGoal + 1)) * 100));

  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - activityPct / 100);

  const formattedDate = now.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const toggleFocus = (key: string) => {
    setFocusDone((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="member-dash flex flex-col gap-3.5 px-3.5 pt-2.5 pb-4">
      {/* Executive Greeting Header */}
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: appleEase }}
        className="relative overflow-hidden rounded-[26px] border border-black/[0.04] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_14px_30px_-16px_rgba(16,24,40,0.16)] backdrop-blur-xl dark:border-white/10 dark:bg-[#12151d]/95"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full opacity-45 blur-2xl dark:opacity-25"
          style={{
            background: "radial-gradient(circle, rgb(var(--apex-primary) / 0.55), transparent 70%)",
          }}
        />

        {/* Top Row: Clean Date Chip + Live Studio & Streak Pills */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.06] bg-slate-100/85 px-2.5 py-1 text-[11px] font-bold tracking-tight text-slate-700 dark:border-white/10 dark:bg-white/[0.07] dark:text-white/85">
            <CalendarDays className="h-3.5 w-3.5 text-slate-500 dark:text-[rgb(var(--apex-primary))]" strokeWidth={2.1} />
            <span>{formattedDate}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onNavigate("my-attendance")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-bold transition active:scale-95",
                activeSession
                  ? "border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                  : "border-black/[0.06] bg-slate-100/75 text-slate-600 dark:border-white/10 dark:bg-white/[0.07] dark:text-white/75"
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  activeSession ? "animate-pulse bg-emerald-500" : "bg-slate-400 dark:bg-white/50"
                )}
              />
              <span>{activeSession ? "In Gym Now" : "Club Open"}</span>
            </button>

            <span className="inline-flex items-center gap-1 rounded-full bg-[#111317] px-2.5 py-1 text-[10.5px] font-extrabold text-[rgb(var(--apex-primary))] tabular-nums dark:bg-white/10">
              <Flame className="h-3 w-3" strokeWidth={2.3} />
              {streakDays}d
            </span>
          </div>
        </div>

        {/* Bottom Row: Editorial Greeting + Vertical Accent Motto */}
        <div className="relative z-10 mt-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="m-0 flex items-center gap-1.5 truncate text-[25px] leading-tight font-extrabold tracking-[-0.04em] text-[#0f172a] dark:text-white">
              <span className="truncate">{greeting}</span>
              <motion.span
                aria-hidden="true"
                initial={reduceMotion ? false : { rotate: 0 }}
                animate={reduceMotion ? undefined : { rotate: [0, 14, -8, 10, 0] }}
                transition={{ duration: 0.9, delay: 0.25, ease: "easeInOut" }}
                className="inline-block shrink-0 origin-bottom-right"
              >
                👋
              </motion.span>
            </h2>
            <p className="m-0 mt-0.5 text-[12.5px] font-medium text-slate-500 dark:text-white/60">
              Small steps. Big results.
            </p>
          </div>

          <p className="m-0 shrink-0 border-l-2 border-[var(--md-lime)] pl-2.5 text-[9px] leading-snug font-extrabold uppercase tracking-[0.1em] text-slate-400 dark:text-white/45">
            Fitness is a
            <br />
            lifestyle, not a goal
          </p>
        </div>
      </motion.header>

      {/* Row 1: Luxury Platinum ATM Card Deck */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.06, duration: 0.4, ease: appleEase }}
      >
        <LuxuryMemberCardDeck
          profile={profile}
          attendance={attendance}
          visitsCount={attendance.length}
          streakDays={streakDays}
          onNavigate={onNavigate}
        />
      </motion.div>

      {/* Row 2: Ajio / Flipkart / Amazon Style 5-Card Auto-Rotating Events & Offers Carousel */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.4, ease: appleEase }}
      >
        <PromoAdCarousel onNavigate={onNavigate} onToast={onToast} />
      </motion.div>

      {/* Row 2: Today's Daily Shuffled Workout + Stay Consistent */}
      <div className="grid grid-cols-1 gap-2.5">
        <TodayWorkoutCard
          workout={todayWorkout}
          streakDays={streakDays}
          shuffleStep={dailyShuffleStep}
          totalCatalogCount={WORKOUT_CATALOG.length}
          weekdayLabel={weekdayLabel}
          onShuffle={onShuffleDailyWorkout}
          onOpenWorkout={handleOpenWorkout}
        />

        <motion.button
          type="button"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.4, ease: appleEase }}
          className="md-card md-consistent relative overflow-hidden bg-[#b6f23a] text-left dark:bg-[#b6f23a]"
          onClick={() => onNavigate("my-workout")}
        >
          <img
            src="/member/photos/consistent.jpg"
            alt=""
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[78%_30%]"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06),inset_0_-40px_50px_-40px_rgba(0,0,0,0.35)]" />
          <div className="md-consistent-body !bg-transparent">
            <p className="m-0 text-[21px] leading-tight font-black tracking-[-0.03em] text-[#0b0d10]">Stay Consistent</p>
            <p className="m-0 text-xs font-bold text-[#1f3305]">
              Explore your training split.
            </p>
            <span className="mt-2 inline-grid h-9 w-9 place-items-center rounded-full bg-[#0b0d10] text-[rgb(var(--apex-primary))] shadow-[0_8px_18px_-6px_rgba(0,0,0,0.55)]">
              <ArrowUpRight className="h-4 w-4" strokeWidth={2.5} />
            </span>
          </div>
        </motion.button>
      </div>

      {/* Row 3: Progress / Week / Focus — clean stacked cards */}
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.24, duration: 0.4, ease: appleEase }}
        className="flex flex-col gap-3 text-[var(--md-text)]"
      >
        {/* Today's progress */}
        <div className="rounded-[24px] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_12px_28px_-16px_rgba(16,24,40,0.16)] dark:bg-[#14171c] dark:shadow-none dark:ring-1 dark:ring-white/[0.06]">
          <div className="flex items-center justify-between">
            <p className="m-0 text-[15px] font-extrabold tracking-tight">Today&apos;s progress</p>
            <span className="rounded-full bg-[#e9f9d0] px-2.5 py-1 text-[10.5px] font-bold text-[#3f6a0a] dark:bg-[rgb(var(--apex-primary))]/15 dark:text-[rgb(var(--apex-primary))]">
              {streakDays}-day streak
            </span>
          </div>

          <div className="mt-3.5 flex items-center gap-4">
            <div className="relative grid h-[76px] w-[76px] shrink-0 place-items-center" role="img" aria-label={`Activity ${activityPct}%`}>
              <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 84 84" aria-hidden="true">
                <circle cx="42" cy="42" r={ringRadius} fill="none" stroke="currentColor" strokeWidth="8" className="opacity-[0.08]" />
                <motion.circle
                  cx="42"
                  cy="42"
                  r={ringRadius}
                  fill="none"
                  stroke="#84cc16"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  initial={reduceMotion ? false : { strokeDashoffset: ringCircumference }}
                  animate={{ strokeDashoffset: ringDashOffset }}
                  transition={{ duration: 0.85, ease: appleEase }}
                />
              </svg>
              <strong className="text-[17px] font-extrabold tracking-tight tabular-nums">{activityPct}%</strong>
            </div>
            <div className="min-w-0">
              <p className="m-0 text-[26px] leading-none font-extrabold tracking-[-0.04em] tabular-nums">
                {workoutsDone}
                <span className="text-[15px] font-bold text-[var(--md-muted)]"> / {workoutsGoal} workouts</span>
              </p>
              <p className="m-0 mt-1.5 text-[12px] font-medium text-[var(--md-muted)]">
                {workoutsDone >= workoutsGoal ? "Weekly goal reached 🎉" : `${workoutsGoal - workoutsDone} more to hit your weekly goal`}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { label: "Workouts", value: `${workoutsDone}/${workoutsGoal}`, pct: (workoutsDone / workoutsGoal) * 100, icon: Dumbbell, onClick: () => onNavigate("my-workout") },
              { label: "Water", value: `${waterGlasses}/8`, pct: (waterGlasses / 8) * 100, icon: Droplets, onClick: () => setWaterGlasses((w) => (w >= 8 ? 1 : w + 1)) },
              { label: "Steps", value: "7.4k", pct: 74, icon: Footprints },
            ].map(({ label, value, pct, icon: Icon, onClick }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                disabled={!onClick}
                aria-label={`${label}: ${value}`}
                className="flex flex-col items-start gap-2 rounded-[18px] border-0 bg-[#f4f6f9] p-3 text-left transition active:scale-[0.97] dark:bg-white/[0.05]"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-[#4d7c0f] shadow-xs dark:bg-white/10 dark:text-[rgb(var(--apex-primary))]">
                  <Icon className="h-3.5 w-3.5" strokeWidth={2.3} />
                </span>
                <span className="text-[17px] leading-none font-extrabold tracking-tight tabular-nums">{value}</span>
                <span className="text-[10.5px] font-semibold text-[var(--md-muted)]">{label}</span>
                <span className="h-1 w-full overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/10">
                  <span className="block h-full rounded-full bg-[#84cc16]" style={{ width: `${Math.min(100, pct)}%` }} />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Streak banner */}
        <div className="relative isolate h-[132px] overflow-hidden rounded-[24px] bg-[#05070a] shadow-[0_12px_28px_-16px_rgba(16,24,40,0.5)] ring-1 ring-black/5 dark:ring-white/[0.08]">
          <img src="/member/photos/streak.jpg" alt="" draggable={false} className="absolute inset-0 -z-10 h-full w-full object-cover object-[72%_35%]" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black/70 via-black/20 to-transparent" />
          <div className="flex h-full flex-col justify-end gap-0.5 p-4">
            <span className="text-[10px] font-extrabold tracking-[0.14em] text-[rgb(var(--apex-primary))] uppercase">Current streak</span>
            <p className="m-0 text-[30px] leading-none font-black tracking-[-0.04em] text-white tabular-nums">
              {streakDays}
              <span className="ml-1 text-[15px] font-bold text-white/75">{streakDays === 1 ? "day" : "days"}</span>
            </p>
            <span className="text-[11px] font-semibold text-white/65">Keep showing up — don&apos;t break the chain.</span>
          </div>
        </div>

        {/* This week */}
        <div className="rounded-[24px] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_12px_28px_-16px_rgba(16,24,40,0.16)] dark:bg-[#14171c] dark:shadow-none dark:ring-1 dark:ring-white/[0.06]">
          <div className="mb-3.5 flex items-center justify-between">
            <p className="m-0 text-[15px] font-extrabold tracking-tight">This week</p>
            <span className="text-[12px] font-bold text-[#3f8a1a] tabular-nums dark:text-[rgb(var(--apex-primary))]">
              {weekCompletedCount} / 7 days
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {weekDays.map((day) => (
              <div key={day.iso} className="flex flex-col items-center gap-1.5">
                <span className="text-[10px] font-semibold text-[var(--md-muted)]">{day.label}</span>
                <span
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-full text-[13px] font-extrabold tabular-nums",
                    day.completed
                      ? "bg-[rgb(var(--apex-primary))] text-[#111317]"
                      : day.isToday
                        ? "bg-[#111317] text-white dark:bg-white dark:text-[#111317]"
                        : "bg-[#f1f3f6] text-[var(--md-muted)] dark:bg-white/[0.06]"
                  )}
                >
                  {day.completed ? <Check className="h-4 w-4" strokeWidth={3} /> : day.dayNum}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Today's focus */}
        <div className="rounded-[24px] bg-white p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_12px_28px_-16px_rgba(16,24,40,0.16)] dark:bg-[#14171c] dark:shadow-none dark:ring-1 dark:ring-white/[0.06]">
          <div className="relative -mx-4 -mt-4 mb-3 h-[84px] overflow-hidden rounded-t-[24px] bg-[#0b0d10]">
            <img src="/member/photos/hero-athlete.jpg" alt="" draggable={false} className="h-full w-full object-cover object-[80%_30%]" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
          </div>
          <div className="mb-1 flex items-center justify-between">
            <p className="m-0 text-[15px] font-extrabold tracking-tight">Today&apos;s focus</p>
            <span className="text-[12px] font-bold text-[var(--md-muted)] tabular-nums">
              {Object.values(focusDone).filter(Boolean).length} of 3 done
            </span>
          </div>
          <ul className="m-0 flex list-none flex-col p-0">
            {[
              { key: "workout", label: `${todayWorkout.title} workout`, sub: "Today's plan", icon: Dumbbell, action: () => handleOpenWorkout(todayWorkout.id) },
              { key: "hydrated", label: "Stay hydrated", sub: "8 glasses of water", icon: Droplets, action: () => setWaterGlasses(8) },
              { key: "diet", label: "Follow diet plan", sub: "Meals for today", icon: Utensils, action: () => onNavigate("my-diet") },
            ].map((item, i) => {
              const done = !!focusDone[item.key];
              const Icon = item.icon;
              return (
                <li key={item.key} className={cn("flex items-center gap-3 py-3", i > 0 && "border-t border-black/[0.06] dark:border-white/[0.07]")}>
                  <button
                    type="button"
                    onClick={() => toggleFocus(item.key)}
                    aria-pressed={done}
                    aria-label={`Mark ${item.label} ${done ? "not done" : "done"}`}
                    className={cn(
                      "grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 p-0 transition",
                      done ? "border-[#84cc16] bg-[#84cc16] text-[#111317]" : "border-black/15 bg-transparent text-transparent dark:border-white/25"
                    )}
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={3.4} />
                  </button>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[12px] bg-[#f1f7e6] text-[#4d7c0f] dark:bg-white/[0.06] dark:text-[rgb(var(--apex-primary))]">
                    <Icon className="h-4 w-4" strokeWidth={2.2} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-[13.5px] font-bold", done && "text-[var(--md-muted)] line-through")}>{item.label}</span>
                    <span className="block truncate text-[11px] font-medium text-[var(--md-muted)]">{item.sub}</span>
                  </span>
                  <button
                    type="button"
                    onClick={item.action}
                    aria-label={`Open ${item.label}`}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#f1f3f6] p-0 text-[var(--md-text)] active:scale-95 dark:bg-white/[0.07]"
                  >
                    <ChevronRight className="h-4 w-4" strokeWidth={2.4} />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </motion.section>

      {/* Row 4: Journey Banner */}
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4, ease: appleEase }}
        className="md-card md-journey bg-[#0e1116]"
      >
        <img
          src="/workouts/covers/chest.jpg"
          alt=""
          className="absolute top-0 right-0 bottom-0 h-full w-[52%] object-contain object-center pointer-events-none"
          style={{
            WebkitMaskImage: "linear-gradient(90deg, transparent 0%, #000 28%, #000 100%)",
            maskImage: "linear-gradient(90deg, transparent 0%, #000 28%, #000 100%)",
          }}
        />
        <div className="md-journey-shade" />
        <div className="relative z-10 flex h-full flex-col justify-center gap-1 px-4 py-3">
          <p className="m-0 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[var(--md-lime)]">
            YOUR FITNESS JOURNEY
          </p>
          <p className="m-0 text-lg font-extrabold leading-tight tracking-tight text-white">
            STRONGER
            <br />
            EVERY DAY
          </p>
          <p className="m-0 text-[9px] font-bold uppercase tracking-[0.16em] text-white/70">
            DISCIPLINE BUILDS FREEDOM
          </p>
        </div>
      </motion.section>
    </div>
  );
}
