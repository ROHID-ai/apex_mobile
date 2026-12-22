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
          className="md-card md-consistent relative overflow-hidden bg-white text-left dark:bg-[#0e1116]"
          onClick={() => onNavigate("my-workout")}
        >
          <div className="pointer-events-none absolute top-2 right-2 bottom-2 flex w-[45%] items-center justify-center overflow-hidden rounded-[18px] bg-[#0e1116] dark:top-0 dark:right-0 dark:bottom-0 dark:w-[54%] dark:rounded-none">
            <img
              src="/workouts/covers/biceps.jpg"
              alt=""
              className="h-full w-full object-contain object-center"
            />
          </div>
          <div className="md-consistent-body">
            <p className="m-0 text-lg font-extrabold tracking-tight text-[#111317] dark:text-white">Stay Consistent</p>
            <p className="m-0 text-xs font-semibold text-[#3f6212] dark:text-[rgb(var(--apex-primary))]">
              Explore your training split.
            </p>
            <span className="mt-2 inline-grid h-8 w-8 place-items-center rounded-full bg-[#111317] text-[rgb(var(--apex-primary))] shadow-xs dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]">
              <ArrowUpRight className="h-4 w-4" strokeWidth={2.5} />
            </span>
          </div>
        </motion.button>
      </div>

      {/* Row 3: Daily Activity / This Week / Today's Focus as one layered sheet */}
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.24, duration: 0.4, ease: appleEase }}
        className="relative shrink-0 overflow-hidden rounded-[36px] border border-black/[0.06] bg-white text-[var(--md-text)] shadow-[0_10px_24px_-12px_rgba(15,23,42,0.14)] dark:border-white/10 dark:bg-[#12151d]"
      >
        {/* Blob header */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-40 overflow-hidden rounded-br-[72px] bg-[#ecfccb] dark:bg-[#1b2112]">
          <span className="absolute -top-8 left-[44%] h-24 w-24 rounded-full bg-[#111317] dark:bg-white/15" />
          <span className="absolute -top-5 -right-6 h-24 w-24 rounded-full bg-[rgb(var(--apex-primary))]" />
          <span className="absolute top-[4.5rem] right-3 h-7 w-7 rounded-full bg-[#65a30d]" />
        </div>

        {/* Daily Activity title card with overlapping ring badge and stat bubbles */}
        <div className="relative px-4 pt-[5.5rem]">
          <div
            className="absolute top-14 left-9 z-10 grid h-16 w-16 place-items-center rounded-full bg-white text-[#111317] shadow-sm dark:bg-[#12151d] dark:text-white"
            role="img"
            aria-label={`Activity ${activityPct}%`}
          >
            <svg className="absolute inset-1 -rotate-90" viewBox="0 0 84 84" aria-hidden="true">
              <circle cx="42" cy="42" r={ringRadius} fill="none" stroke="currentColor" strokeWidth="9" className="opacity-10" />
              <motion.circle
                cx="42"
                cy="42"
                r={ringRadius}
                fill="none"
                stroke="rgb(var(--apex-primary))"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                initial={reduceMotion ? false : { strokeDashoffset: ringCircumference }}
                animate={{ strokeDashoffset: ringDashOffset }}
                transition={{ duration: 0.85, ease: appleEase }}
              />
            </svg>
            <strong className="text-[13px] font-extrabold tabular-nums">{activityPct}%</strong>
          </div>

          <div className="rounded-[28px] bg-[#111317] px-6 pt-10 pb-9 text-white dark:bg-[#242a35]">
            <p className="m-0 text-lg font-extrabold tracking-tight">Daily Activity</p>
            <p className="m-0 mt-1 text-[11px] font-semibold text-white/60">Live Progress</p>
          </div>

          <div className="relative -mt-6 flex justify-end gap-1.5 pr-3">
            {[
              { label: "Workouts", value: `${workoutsDone}/${workoutsGoal}`, icon: Dumbbell, onClick: () => onNavigate("my-workout") },
              { label: "Water (tap +1)", value: `${waterGlasses}/8`, icon: Droplets, onClick: () => setWaterGlasses((w) => (w >= 8 ? 1 : w + 1)) },
              { label: "Steps (goal 10k)", value: "7.4k", icon: Footprints },
            ].map(({ label, value, icon: Icon, onClick }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                disabled={!onClick}
                aria-label={`${label}: ${value}`}
                className="flex h-14 w-14 flex-col items-center justify-center gap-0.5 rounded-full border-4 border-white bg-[rgb(var(--apex-primary))] p-0 text-[#111317] transition active:scale-95 dark:border-[#12151d]"
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={2.3} />
                <span className="text-[10px] font-extrabold tabular-nums">{value}</span>
              </button>
            ))}
          </div>
        </div>

        {/* This Week, curving into the bottom panel */}
        <div className="bg-[#111317] dark:bg-[#242a35]">
          <div className="rounded-br-[40px] bg-white px-3 pt-4 pb-5 dark:bg-[#12151d]">
            <div className="mb-3 flex items-center justify-between gap-2 px-2">
              <p className="m-0 text-sm font-bold tracking-tight">This Week</p>
              <span className="text-[11px] font-bold text-[var(--md-muted)] tabular-nums">
                {weekCompletedCount} / 7 days
              </span>
            </div>
            <div className="md-week-row">
              {weekDays.map((day, idx) => {
                const barHeights = [68, 84, 92, 62, 78, 45, 58];
                const barH = day.completed ? barHeights[idx % barHeights.length] : day.isToday ? 74 : 26;
                return (
                  <div
                    key={day.iso}
                    className={cn("md-week-day", day.isToday && "is-today", day.completed && "is-done")}
                  >
                    <div className="flex h-7 w-2.5 items-end overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                      <div
                        className={cn(
                          "w-full rounded-full transition-all duration-500",
                          day.completed || day.isToday ? "bg-[rgb(var(--apex-primary))]" : "bg-black/15 dark:bg-white/20"
                        )}
                        style={{ height: `${barH}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-semibold text-[var(--md-muted)]">{day.label}</span>
                    <span className="text-sm font-extrabold tracking-tight tabular-nums">{day.dayNum}</span>
                    <span className="md-week-mark" aria-hidden="true">
                      {day.completed || day.isToday ? (
                        <Check className="h-3 w-3" strokeWidth={3} />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--md-muted)]/50" />
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Today's Focus panel */}
        <div className="bg-white dark:bg-[#12151d]">
          <div className="rounded-tl-[40px] bg-[#111317] p-5 dark:bg-[#242a35]">
            <div className="mb-3 flex items-center justify-between px-1 text-white">
              <p className="m-0 text-sm font-bold tracking-tight">Today&apos;s Focus</p>
              <span className="text-[11px] font-bold text-[rgb(var(--apex-primary))] tabular-nums">
                {Object.values(focusDone).filter(Boolean).length} / 3 done
              </span>
            </div>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {[
                { key: "workout", label: `Today: ${todayWorkout.title} Workout`, icon: Dumbbell, action: () => handleOpenWorkout(todayWorkout.id) },
                { key: "hydrated", label: "Stay Hydrated (8 glasses)", icon: Droplets, action: () => setWaterGlasses(8) },
                { key: "diet", label: "Follow Diet Plan", icon: Utensils, action: () => onNavigate("my-diet") },
              ].map((item) => {
                const done = !!focusDone[item.key];
                const Icon = done ? Check : item.icon;
                return (
                  <li key={item.key} className="flex items-center gap-2 rounded-full bg-white py-1.5 pr-2 pl-1.5 text-[#111317]">
                    <button
                      type="button"
                      onClick={() => toggleFocus(item.key)}
                      aria-pressed={done}
                      className="flex min-w-0 flex-1 items-center gap-3 bg-transparent p-0 text-left text-xs font-extrabold"
                    >
                      <span
                        className={cn(
                          "grid h-9 w-9 shrink-0 place-items-center rounded-full",
                          done ? "bg-[rgb(var(--apex-primary))]" : "bg-[#ecfccb]"
                        )}
                      >
                        <Icon className="h-4 w-4" strokeWidth={2.4} />
                      </span>
                      <span className={cn("truncate", done && "text-black/45 line-through")}>{item.label}</span>
                    </button>
                    <button
                      type="button"
                      onClick={item.action}
                      aria-label={`Open ${item.label}`}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-black/[0.05] p-0 text-[#111317] active:scale-95"
                    >
                      <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.6} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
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
