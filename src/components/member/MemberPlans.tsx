"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Bookmark,
  Check,
  ChevronLeft,
  Clock,
  Dumbbell,
  Flame,
  HeartPulse,
  Info,
  Pause,
  Play,
  Square,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import MemberDiet from "@/components/member/MemberDiet";
import ExerciseCartoonVisual, { getExerciseMeta } from "@/components/member/ExerciseCartoonVisual";
import { SuccessTickAnimation } from "@/components/member/SuccessTickAnimation";
import {
  WORKOUT_CATALOG,
  findWorkoutCatalogItem,
  type WorkoutCatalogItem,
} from "@/data/workoutCatalog";
import { ASSIGNED_WORKOUTS } from "@/data/memberData";
import { cn } from "@/lib/cn";

interface MemberPlansProps {
  mode: "workout" | "diet";
  requestedWorkout?: { id: string; nonce: number } | null;
}

interface ActivityEntry {
  id: string;
  title: string;
  timeLabel: string;
  description: string;
  bpm: number;
  kcal: number;
  weightKg: number;
}

const WORKOUT_METRICS: Record<
  string,
  { region: "Upper Body" | "Lower Body" | "Core & Cardio" | "Full Body"; kcal: number; mins: number; weightKg: number }
> = {
  chest: { region: "Upper Body", kcal: 540, mins: 55, weightKg: 85 },
  back: { region: "Upper Body", kcal: 610, mins: 60, weightKg: 100 },
  shoulder: { region: "Upper Body", kcal: 460, mins: 45, weightKg: 50 },
  biceps: { region: "Upper Body", kcal: 380, mins: 40, weightKg: 35 },
  triceps: { region: "Upper Body", kcal: 400, mins: 40, weightKg: 42 },
  forearm: { region: "Upper Body", kcal: 290, mins: 30, weightKg: 40 },
  "abs-core": { region: "Core & Cardio", kcal: 410, mins: 35, weightKg: 25 },
  leg: { region: "Lower Body", kcal: 720, mins: 60, weightKg: 120 },
  glutes: { region: "Lower Body", kcal: 640, mins: 50, weightKg: 110 },
  calves: { region: "Lower Body", kcal: 310, mins: 25, weightKg: 70 },
  "lower-back": { region: "Core & Cardio", kcal: 390, mins: 35, weightKg: 60 },
  cardio: { region: "Core & Cardio", kcal: 680, mins: 45, weightKg: 20 },
};

type PoseStage = {
  side: "left" | "right";
  pattern: "stripes" | "halo" | "dots" | "beam" | "grid";
  bg: string;
};

const WORKOUT_STAGE_STYLE: Record<string, PoseStage> = {
  chest: {
    side: "right",
    pattern: "stripes",
    bg: "radial-gradient(circle at 78% 55%, rgb(var(--apex-primary) / 0.2), transparent 52%), linear-gradient(155deg, #16191f 0%, #0d0f13 100%)",
  },
  back: {
    side: "left",
    pattern: "halo",
    bg: "radial-gradient(circle at 22% 40%, rgb(var(--apex-primary) / 0.18), transparent 52%), linear-gradient(205deg, #171b22 0%, #0b0d11 100%)",
  },
  shoulder: {
    side: "right",
    pattern: "halo",
    bg: "radial-gradient(circle at 75% 48%, rgb(var(--apex-primary) / 0.22), transparent 48%), linear-gradient(145deg, #13161c 0%, #0b0d11 100%)",
  },
  biceps: {
    side: "left",
    pattern: "beam",
    bg: "radial-gradient(circle at 25% 60%, rgb(var(--apex-primary) / 0.16), transparent 54%), linear-gradient(170deg, #181c23 0%, #0c0e12 100%)",
  },
  triceps: {
    side: "right",
    pattern: "stripes",
    bg: "radial-gradient(circle at 76% 52%, rgb(var(--apex-primary) / 0.2), transparent 52%), linear-gradient(155deg, #16191f 0%, #0d0f13 100%)",
  },
  forearm: {
    side: "left",
    pattern: "dots",
    bg: "radial-gradient(circle at 24% 72%, rgb(var(--apex-primary) / 0.16), transparent 52%), linear-gradient(160deg, #15181e 0%, #0a0c10 100%)",
  },
  "abs-core": {
    side: "right",
    pattern: "grid",
    bg: "radial-gradient(circle at 76% 48%, rgb(var(--apex-primary) / 0.2), transparent 50%), linear-gradient(190deg, #161a21 0%, #0c0e12 100%)",
  },
  leg: {
    side: "left",
    pattern: "stripes",
    bg: "radial-gradient(circle at 26% 62%, rgb(var(--apex-primary) / 0.2), transparent 52%), linear-gradient(140deg, #181c24 0%, #090b0f 100%)",
  },
  glutes: {
    side: "right",
    pattern: "halo",
    bg: "radial-gradient(circle at 74% 65%, rgb(var(--apex-primary) / 0.18), transparent 54%), linear-gradient(165deg, #151920 0%, #0b0d11 100%)",
  },
  calves: {
    side: "left",
    pattern: "dots",
    bg: "radial-gradient(circle at 24% 70%, rgb(var(--apex-primary) / 0.18), transparent 52%), linear-gradient(155deg, #16191f 0%, #0d0f13 100%)",
  },
  "lower-back": {
    side: "right",
    pattern: "beam",
    bg: "radial-gradient(circle at 75% 58%, rgb(var(--apex-primary) / 0.17), transparent 54%), linear-gradient(200deg, #171b22 0%, #0b0d11 100%)",
  },
  cardio: {
    side: "left",
    pattern: "beam",
    bg: "radial-gradient(circle at 24% 45%, rgb(var(--apex-primary) / 0.24), transparent 52%), linear-gradient(150deg, #161a22 0%, #0b0d11 100%)",
  },
};

const INITIAL_ACTIVITY_HISTORY: ActivityEntry[] = [
  {
    id: "act-1",
    title: "Conventional Deadlift · Posterior Chain",
    timeLabel: "Today, 7:30 AM",
    description:
      "Fundamental compound barbell pull building back density, hamstring drive, and core bracing.",
    bpm: 138,
    kcal: 521,
    weightKg: 100,
  },
  {
    id: "act-2",
    title: "Upper Body Push · Chest & Shoulders",
    timeLabel: "Mon, 6:30 AM",
    description:
      "Progressive incline pressing paired with lateral raises and cable flyes for upper torso power.",
    bpm: 129,
    kcal: 485,
    weightKg: 85,
  },
];

const appleEase = [0.16, 1, 0.3, 1] as const;

function formatTimer(seconds: number) {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return [hrs, mins, secs].map((n) => String(n).padStart(2, "0")).join(":");
}

export default function MemberPlans({ mode, requestedWorkout }: MemberPlansProps) {
  const [viewingWorkout, setViewingWorkout] = useState<WorkoutCatalogItem | null>(null);
  const [completedExercises, setCompletedExercises] = useState<Record<string, boolean>>({});
  const [workoutTab, setWorkoutTab] = useState<"workouts" | "activity">("workouts");
  const [selectedRegion, setSelectedRegion] = useState<
    "All" | "Full Body" | "Upper Body" | "Lower Body" | "Core & Cardio"
  >("All");
  const [activeExerciseIdx, setActiveExerciseIdx] = useState(0);
  const [heroView, setHeroView] = useState<"exercise" | "cover">("exercise");
  const [elapsedSeconds, setElapsedSeconds] = useState(792); // 00:13:12 live starter like reference
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [showPlanInfo, setShowPlanInfo] = useState(false);
  const [savedSessionToast, setSavedSessionToast] = useState<{
    title: string;
    kcal: number;
    sets: string;
  } | null>(null);
  const [activityHistory, setActivityHistory] = useState<ActivityEntry[]>(INITIAL_ACTIVITY_HISTORY);
  const playerScrollRef = useRef<HTMLDivElement>(null);
  const handledWorkoutNonceRef = useRef<number | null>(null);

  useEffect(() => {
    if (!requestedWorkout || mode !== "workout") return;
    if (handledWorkoutNonceRef.current === requestedWorkout.nonce) return;
    handledWorkoutNonceRef.current = requestedWorkout.nonce;
    const match =
      WORKOUT_CATALOG.find((item) => item.id === requestedWorkout.id) ??
      findWorkoutCatalogItem(requestedWorkout.id);
    if (!match) return;
    const timer = window.setTimeout(() => {
      setViewingWorkout(match);
      setActiveExerciseIdx(0);
      setHeroView("exercise");
      setElapsedSeconds(0);
      setIsTimerRunning(true);
      setShowPlanInfo(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [requestedWorkout, mode]);

  useEffect(() => {
    if (!isTimerRunning || !viewingWorkout) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isTimerRunning, viewingWorkout]);

  const openWorkoutPlayer = (workout: WorkoutCatalogItem) => {
    setViewingWorkout(workout);
    setActiveExerciseIdx(0);
    setHeroView("exercise");
    setElapsedSeconds(0);
    setIsTimerRunning(true);
    setShowPlanInfo(false);
  };

  const completeAndSaveSession = () => {
    if (!viewingWorkout) return;
    const metrics = WORKOUT_METRICS[viewingWorkout.id] ?? { kcal: 480, mins: 45, weightKg: 80 };
    const doneCount = viewingWorkout.exercises.filter(
      (ex) => !!completedExercises[`${viewingWorkout.id}:${ex}`]
    ).length;
    const kcalEarned = Math.max(
      140,
      Math.round(metrics.kcal * Math.max(0.35, doneCount / viewingWorkout.exercises.length))
    );
    const activeExName = viewingWorkout.exercises[activeExerciseIdx] ?? viewingWorkout.title;
    setActivityHistory((prev) => [
      {
        id: `act-${Date.now()}`,
        title: `${activeExName} · ${viewingWorkout.title}`,
        timeLabel: "Just now",
        description: `${doneCount}/${viewingWorkout.exercises.length} exercises completed in ${formatTimer(elapsedSeconds)}.`,
        bpm: isTimerRunning ? 136 : 124,
        kcal: kcalEarned,
        weightKg: metrics.weightKg,
      },
      ...prev,
    ]);
    setIsTimerRunning(false);
    setViewingWorkout(null);
    setSavedSessionToast({
      title: viewingWorkout.title,
      kcal: kcalEarned,
      sets: `${doneCount}/${viewingWorkout.exercises.length} exercises`,
    });
  };

  const toggleExercise = (id: string, ex: string) => {
    const key = `${id}:${ex}`;
    setCompletedExercises((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  if (mode === "diet") return <MemberDiet />;

  const filteredCatalog =
    selectedRegion === "All"
      ? WORKOUT_CATALOG
      : WORKOUT_CATALOG.filter((w) => {
          const region = WORKOUT_METRICS[w.id]?.region ?? "Full Body";
          if (selectedRegion === "Full Body") {
            return ["chest", "back", "leg", "abs-core", "cardio"].includes(w.id);
          }
          return region === selectedRegion;
        });

  const totalExercisesDone = Object.values(completedExercises).filter(Boolean).length;
  const regionFilters: Array<"All" | "Full Body" | "Upper Body" | "Lower Body" | "Core & Cardio"> = [
    "All",
    "Full Body",
    "Upper Body",
    "Lower Body",
    "Core & Cardio",
  ];

  // 7-Day Workout Calorie Trend Data for "My Activity" Screen
  const weeklyTrend = [
    { day: "Mon", kcal: 110, h: 24 },
    { day: "Tue", kcal: 165, h: 36 },
    { day: "Wed", kcal: 245, h: 52 },
    { day: "Thu", kcal: 215, h: 46 },
    { day: "Fri", kcal: 357, h: 78, peak: true },
    { day: "Sat", kcal: 425, h: 90 },
    { day: "Sun", kcal: 470, h: 100 },
  ];

  const dateStrip = [
    { num: "29", label: "Fri" },
    { num: "30", label: "Sat" },
    { num: "01", label: "Sun" },
    { num: "Today, Dec 02", label: "Today", isToday: true },
    { num: "03", label: "Wed" },
    { num: "04", label: "Thu" },
  ];

  const totalHistoryKcal = activityHistory.reduce((sum, item) => sum + item.kcal, 11515);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: appleEase }}
      className="flex flex-col gap-3.5 px-3.5 pt-2.5 pb-4"
    >
      {/* Top Segmented Switcher: Workouts / My Activity (Matches Screen 1 & Screen 3) */}
      <div className="flex items-center justify-between gap-2 rounded-full border border-black/[0.06] bg-white/90 p-1 shadow-[0_6px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-white/10 dark:bg-[#111317]/90">
        {(
          [
            { id: "workouts", label: "Workouts" },
            { id: "activity", label: "My Activity" },
          ] as const
        ).map((tab) => {
          const active = workoutTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setWorkoutTab(tab.id)}
              className={cn(
                "relative flex-1 rounded-full py-2 text-xs font-extrabold tracking-tight transition active:scale-[0.98]",
                active
                  ? "text-[#111317]"
                  : "text-apex-muted hover:text-apex-heading"
              )}
            >
              {active && (
                <motion.span
                  layoutId="workout-section-tab"
                  transition={{ type: "spring", stiffness: 520, damping: 36 }}
                  className="absolute inset-0 rounded-full bg-[rgb(var(--apex-primary))] shadow-xs"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
                {tab.label}
                {tab.id === "activity" && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.2 text-[9.5px] font-extrabold tabular-nums",
                      active ? "bg-[#111317] text-[rgb(var(--apex-primary))]" : "bg-black/[0.08] text-apex-heading dark:bg-white/15 dark:text-white"
                    )}
                  >
                    {activityHistory.length}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {workoutTab === "workouts" ? (
        <>
          {/* Bold Editorial Headline (Matching Screen 1) */}
          <div className="px-0.5 pt-0.5">
            <h2 className="m-0 text-[1.45rem] leading-[1.12] font-extrabold tracking-tight text-apex-heading">
              Which Path to{" "}
              <span className="inline-block rounded-lg bg-[#111317] px-2 py-0.5 text-[rgb(var(--apex-primary))]">
                Greatness
              </span>{" "}
              Will You Take?
            </h2>
          </div>

          {/* Horizontal Region Filter Pills (Matching Screen 1) */}
          <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
            {regionFilters.map((region) => {
              const active = selectedRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => setSelectedRegion(region)}
                  className={cn(
                    "relative shrink-0 rounded-full px-3.5 py-1.5 text-[11.5px] font-bold transition active:scale-95",
                    active
                      ? "text-[#111317]"
                      : "border border-black/12 bg-white/80 text-apex-body backdrop-blur-md dark:border-white/15 dark:bg-white/[0.06]"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="workout-region-pill"
                      transition={{ type: "spring", stiffness: 520, damping: 36 }}
                      className="absolute inset-0 rounded-full bg-[rgb(var(--apex-primary))] shadow-[0_6px_16px_rgb(var(--apex-primary)/0.35)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{region}</span>
                </button>
              );
            })}
          </div>

          {/* Assigned Coach Programs Compact Strip */}
          <div className="flex gap-2 overflow-x-auto pb-0.5 scrollbar-none">
            {ASSIGNED_WORKOUTS.map((workout) => {
              const match =
                findWorkoutCatalogItem(workout.category) ??
                findWorkoutCatalogItem(workout.workoutName);
              return (
                <button
                  key={workout.id}
                  type="button"
                  onClick={() => match && openWorkoutPlayer(match)}
                  className="flex w-[14rem] shrink-0 items-center gap-2.5 rounded-[18px] border border-black/[0.06] bg-white/90 p-2 text-left shadow-[0_6px_16px_-6px_rgba(15,23,42,0.06)] backdrop-blur-xl transition active:scale-[0.98] dark:border-white/10 dark:bg-[#111317]/90"
                >
                  {match && (
                    <span className="grid h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-[#0e1116] ring-1 ring-white/10">
                      <img
                        src={match.image}
                        alt={workout.workoutName}
                        className="h-full w-full scale-110 object-contain object-center"
                      />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <span className="block truncate text-[9.5px] font-extrabold uppercase tracking-wider text-[#3f6212] dark:text-[rgb(var(--apex-primary))]">
                      Coach Split · {workout.schedule.split("·")[0]}
                    </span>
                    <p className="m-0 truncate text-xs font-extrabold tracking-tight text-apex-heading">
                      {workout.workoutName}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Dark Animated Cartoon Workout Cards Stack (Varied Positions & Designs) */}
          <div className="flex flex-col gap-3">
            {filteredCatalog.map((workout, idx) => {
              const meta = WORKOUT_METRICS[workout.id] ?? {
                region: "Full Body",
                kcal: 480,
                mins: 45,
                weightKg: 75,
              };
              const stage = WORKOUT_STAGE_STYLE[workout.id] ?? WORKOUT_STAGE_STYLE.chest;
              const isLeftPose = stage.side === "left";
              const doneCount = workout.exercises.filter(
                (ex) => !!completedExercises[`${workout.id}:${ex}`]
              ).length;

              return (
                <motion.button
                  key={workout.id}
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.04, 0.2), duration: 0.35, ease: appleEase }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => openWorkoutPlayer(workout)}
                  className={cn(
                    "relative flex min-h-[11.5rem] w-full items-stretch overflow-hidden rounded-[26px] border border-black/[0.06] bg-white p-3.5 text-[#111317] shadow-[0_12px_28px_-10px_rgba(15,23,42,0.08)] transition dark:border-white/10 dark:bg-[#111317] dark:text-white dark:shadow-[0_16px_32px_-12px_rgba(17,19,23,0.45)]",
                    isLeftPose ? "justify-end text-right" : "justify-between text-left"
                  )}
                >
                  {/* Varied Decorative Pattern Layer */}
                  {stage.pattern === "stripes" && (
                    <div
                      className="pointer-events-none absolute inset-0 opacity-[0.04] dark:opacity-[0.07]"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(90deg, currentColor 0px, currentColor 1px, transparent 1px, transparent 22px)",
                      }}
                      aria-hidden="true"
                    />
                  )}
                  {stage.pattern === "dots" && (
                    <div
                      className="pointer-events-none absolute inset-0 opacity-[0.22] dark:opacity-[0.14]"
                      style={{
                        backgroundImage:
                          "radial-gradient(rgba(101,163,13,0.45) 1px, transparent 1px)",
                        backgroundSize: "14px 14px",
                      }}
                      aria-hidden="true"
                    />
                  )}
                  {stage.pattern === "beam" && (
                    <div
                      className="pointer-events-none absolute inset-0 opacity-[0.08] dark:opacity-[0.12]"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(125deg, transparent 0px, transparent 18px, rgba(132,204,22,0.3) 18px, rgba(132,204,22,0.3) 20px)",
                      }}
                      aria-hidden="true"
                    />
                  )}
                  {stage.pattern === "grid" && (
                    <div
                      className="pointer-events-none absolute inset-0 opacity-[0.04] dark:opacity-[0.07]"
                      style={{
                        backgroundImage:
                          "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
                        backgroundSize: "24px 24px",
                      }}
                      aria-hidden="true"
                    />
                  )}
                  {stage.pattern === "halo" && (
                    <div
                      className={cn(
                        "pointer-events-none absolute top-1/2 h-36 w-36 -translate-y-1/2 rounded-full border border-[#84cc16]/25 dark:border-[rgb(var(--apex-primary)/0.25)]",
                        isLeftPose ? "left-3" : "right-3"
                      )}
                      aria-hidden="true"
                    />
                  )}

                  {/* Details Column (Alternates left / right smoothly) */}
                  <div
                    className={cn(
                      "relative z-10 flex max-w-[53%] flex-col justify-between gap-2 py-0.5",
                      isLeftPose && "items-end"
                    )}
                  >
                    <div>
                      <div className={cn("flex items-center gap-1.5", isLeftPose && "justify-end")}>
                        <span className="rounded-full bg-black/[0.06] px-2 py-0.5 text-[9.5px] font-bold text-[#111317]/80 dark:bg-white/10 dark:text-white/80">
                          {meta.region}
                        </span>
                        {doneCount > 0 && (
                          <span className="rounded-full bg-[#ecfccb] px-2 py-0.5 text-[9.5px] font-extrabold text-[#3f6212] tabular-nums dark:bg-[rgb(var(--apex-primary)/0.2)] dark:text-[rgb(var(--apex-primary))]">
                            {doneCount}/{workout.exercises.length} done
                          </span>
                        )}
                      </div>
                      <h3 className="m-0 mt-1.5 text-[1.18rem] leading-tight font-extrabold tracking-tight text-[#111317] dark:text-white">
                        {workout.title}
                      </h3>
                      <p className="m-0 mt-1 line-clamp-2 text-[11px] leading-snug text-black/55 dark:text-white/55">
                        {workout.focus}
                      </p>
                    </div>

                    {/* 3-Column Metrics Strip */}
                    <div className={cn("flex items-center gap-3.5 pt-1 text-[#111317] dark:text-white", isLeftPose && "flex-row-reverse")}>
                      <div className={cn("flex flex-col gap-0.5", isLeftPose ? "items-end" : "items-start")}>
                        <Flame className="h-3.5 w-3.5 text-[#65a30d] dark:text-[rgb(var(--apex-primary))]" strokeWidth={2.2} />
                        <span className="text-[11px] font-extrabold tabular-nums">
                          {meta.kcal}
                        </span>
                      </div>
                      <div className={cn("flex flex-col gap-0.5", isLeftPose ? "items-end" : "items-start")}>
                        <Clock className="h-3.5 w-3.5 text-black/55 dark:text-white/70" strokeWidth={2.2} />
                        <span className="text-[11px] font-extrabold tabular-nums">
                          {meta.mins}
                        </span>
                      </div>
                      <div className={cn("flex flex-col gap-0.5", isLeftPose ? "items-end" : "items-start")}>
                        <Dumbbell className="h-3.5 w-3.5 text-black/55 dark:text-white/70" strokeWidth={2.2} />
                        <span className="text-[11px] font-extrabold tabular-nums">
                          {meta.weightKg}
                        </span>
                      </div>
                    </div>

                    {/* Slide Pill CTA */}
                    <div
                      className={cn(
                        "inline-flex w-[7.6rem] items-center justify-between rounded-full border border-black/[0.08] bg-[#f4f6f8] py-1 backdrop-blur-md dark:border-white/12 dark:bg-white/[0.06]",
                        isLeftPose ? "flex-row-reverse pr-3 pl-1" : "pr-1 pl-3"
                      )}
                    >
                      <span className="text-[10.5px] font-bold text-[#111317] dark:text-white/85">
                        Start Split
                      </span>
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-[rgb(var(--apex-primary))] text-[#111317] shadow-[0_0_12px_rgb(var(--apex-primary)/0.38)]">
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.6} />
                      </span>
                    </div>
                  </div>

                  {/* Framed Cartoon Athlete Cover (Static, no floating loop) */}
                  <div
                    className={cn(
                      "pointer-events-none absolute top-2 bottom-2 flex w-[44%] items-center justify-center overflow-hidden rounded-[20px] bg-[#0e1116] dark:top-0 dark:bottom-0 dark:w-[49%] dark:rounded-none",
                      isLeftPose ? "left-2 dark:left-0" : "right-2 dark:right-0"
                    )}
                    style={{ backgroundImage: stage.bg }}
                  >
                    <img
                      src={workout.image}
                      alt={workout.title}
                      className="h-full w-full scale-[1.06] object-contain object-center"
                    />
                  </div>
                </motion.button>
              );
            })}
          </div>
        </>
      ) : (
        /* My Activity View (White crisp surface in Light Mode, Black + Electric Lime in Dark Mode) */
        <div className="flex flex-col gap-3">
          {/* Date Strip */}
          <div className="flex items-center justify-between gap-1 overflow-x-auto px-0.5 py-0.5 scrollbar-none">
            {dateStrip.map((d) => (
              <span
                key={d.num}
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold transition",
                  d.isToday
                    ? "border border-[#111317] bg-[#111317] text-[rgb(var(--apex-primary))] shadow-xs dark:border-[rgb(var(--apex-primary)/0.45)]"
                    : "text-apex-muted"
                )}
              >
                {d.num}
              </span>
            ))}
          </div>

          {/* Workout Line & Bar Chart Card */}
          <section className="relative overflow-hidden rounded-[24px] border border-black/[0.06] bg-white p-4 text-[#111317] shadow-[0_14px_30px_-10px_rgba(17,19,23,0.08)] dark:border-white/10 dark:bg-[#111317] dark:text-white dark:shadow-[0_14px_30px_-10px_rgba(17,19,23,0.42)]">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="m-0 text-sm font-extrabold tracking-tight text-[#111317] dark:text-white">Workout</h3>
                <span className="rounded-full bg-[#C5F135]/28 px-2 py-0.5 text-[9.5px] font-bold text-[#3f6212] dark:bg-[rgb(var(--apex-primary)/0.16)] dark:text-[rgb(var(--apex-primary))]">
                  {totalExercisesDone} sets logged
                </span>
              </div>
              <span className="text-[11px] font-semibold text-[#6b7280] dark:text-white/55">Weekly kcal</span>
            </div>

            <div className="relative h-[9.5rem] w-full pt-5">
              {/* Peak Callout Badge matching Screen 3 */}
              <div
                className="absolute top-1 left-[67%] z-10 -translate-x-1/2 rounded-full bg-[#111317] px-2 py-0.5 text-[9.5px] font-extrabold text-[rgb(var(--apex-primary))] shadow-xs tabular-nums dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317] dark:shadow-[0_0_12px_rgb(var(--apex-primary)/0.45)]"
              >
                357 kcal
              </div>

              {/* SVG Smooth Line Over Bar Pillars */}
              <svg
                className="pointer-events-none absolute inset-x-3 top-4 h-[6.2rem] w-[calc(100%-1.5rem)]"
                viewBox="0 0 280 90"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="workoutLineGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#84cc16" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#84cc16" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M 10 74 Q 42 62, 55 58 T 100 42 T 145 48 T 190 24 T 235 14 L 270 8 L 270 90 L 10 90 Z"
                  fill="url(#workoutLineGrad)"
                />
                <path
                  d="M 10 74 Q 42 62, 55 58 T 100 42 T 145 48 T 190 24 T 235 14 L 270 8"
                  fill="none"
                  className="stroke-[#65a30d] dark:stroke-[rgb(var(--apex-primary))]"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle
                  cx="190"
                  cy="24"
                  r="4"
                  className="fill-white stroke-[#65a30d] dark:fill-[#111317] dark:stroke-[rgb(var(--apex-primary))]"
                  strokeWidth="2.5"
                />
              </svg>

              <div className="grid h-full grid-cols-7 items-end gap-2 pt-4">
                {weeklyTrend.map((col) => (
                  <div key={col.day} className="flex h-full flex-col items-center justify-end gap-1.5">
                    <div
                      className={cn(
                        "w-2 rounded-t-full transition-all",
                        col.peak
                          ? "bg-gradient-to-t from-[#84cc16]/25 to-[#65a30d] dark:from-[rgb(var(--apex-primary)/0.15)] dark:to-[rgb(var(--apex-primary))]"
                          : "bg-gradient-to-t from-black/[0.03] to-black/[0.14] dark:from-white/[0.02] dark:to-white/20"
                      )}
                      style={{ height: `${col.h * 0.68}%` }}
                    />
                    <span
                      className={cn(
                        "text-[10px] font-semibold",
                        col.peak ? "font-extrabold text-[#3f6212] dark:text-[rgb(var(--apex-primary))]" : "text-[#6b7280] dark:text-white/50"
                      )}
                    >
                      {col.day}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Heart rate, Calories, and Weight Bento Card (Matching Screen 3) */}
          <section className="rounded-[24px] border border-black/[0.06] bg-white p-4 text-[#111317] shadow-[0_14px_30px_-10px_rgba(17,19,23,0.08)] dark:border-white/10 dark:bg-[#111317] dark:text-white dark:shadow-[0_14px_30px_-10px_rgba(17,19,23,0.42)]">
            <p className="m-0 mb-3 text-xs font-bold text-[#4b5563] dark:text-white/80">
              Heart rate, Calories, and Weight
            </p>
            <div className="grid grid-cols-3 divide-x divide-black/[0.07] text-center dark:divide-white/10">
              <div className="flex flex-col items-center gap-1 pr-2">
                <HeartPulse className="h-4 w-4 text-[#4d7c0f] dark:text-[rgb(var(--apex-primary))]" strokeWidth={2.1} />
                <strong className="text-lg font-extrabold tracking-tight tabular-nums">163</strong>
                <span className="text-[10px] font-semibold text-[#6b7280] dark:text-white/50">bpm</span>
              </div>
              <div className="flex flex-col items-center gap-1 px-2">
                <Flame className="h-4 w-4 text-[#4d7c0f] dark:text-[rgb(var(--apex-primary))]" strokeWidth={2.1} />
                <strong className="text-lg font-extrabold tracking-tight tabular-nums">
                  {totalHistoryKcal.toLocaleString()}
                </strong>
                <span className="text-[10px] font-semibold text-[#6b7280] dark:text-white/50">kcal</span>
              </div>
              <div className="flex flex-col items-center gap-1 pl-2">
                <Dumbbell className="h-4 w-4 text-[#4d7c0f] dark:text-[rgb(var(--apex-primary))]" strokeWidth={2.1} />
                <strong className="text-lg font-extrabold tracking-tight tabular-nums">100</strong>
                <span className="text-[10px] font-semibold text-[#6b7280] dark:text-white/50">kg</span>
              </div>
            </div>
          </section>

          {/* Activity History List (Matching Screen 3) */}
          <div className="flex items-center justify-between px-0.5 pt-1">
            <h3 className="m-0 text-sm font-extrabold tracking-tight text-apex-heading">
              Activity History
            </h3>
            <span className="text-[11px] font-semibold text-apex-muted">
              {activityHistory.length} sessions
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {activityHistory.map((item) => (
              <article
                key={item.id}
                className="rounded-[22px] border border-black/[0.06] bg-white p-3.5 text-[#111317] shadow-[0_10px_24px_-10px_rgba(17,19,23,0.08)] dark:border-white/10 dark:bg-[#111317] dark:text-white dark:shadow-[0_12px_26px_-10px_rgba(17,19,23,0.38)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="m-0 truncate text-xs font-extrabold tracking-tight text-[#111317] dark:text-white">
                    {item.title}
                  </h4>
                  <span className="shrink-0 text-[10px] font-semibold text-[#6b7280] tabular-nums dark:text-white/55">
                    {item.timeLabel}
                  </span>
                </div>
                <p className="m-0 mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-[#6b7280] dark:text-white/55">
                  {item.description}
                </p>
                <div className="mt-2.5 flex items-center justify-between border-t border-black/[0.06] pt-2 text-[11px] font-bold tabular-nums dark:border-white/10">
                  <span className="inline-flex items-center gap-1 text-[#374151] dark:text-white/80">
                    <HeartPulse className="h-3.5 w-3.5 text-[#4d7c0f] dark:text-[rgb(var(--apex-primary))]" />
                    {item.bpm} bpm
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#374151] dark:text-white/80">
                    <Flame className="h-3.5 w-3.5 text-[#4d7c0f] dark:text-[rgb(var(--apex-primary))]" />
                    {item.kcal} kcal
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#374151] dark:text-white/80">
                    <Dumbbell className="h-3.5 w-3.5 text-[#4d7c0f] dark:text-[rgb(var(--apex-primary))]" />
                    {item.weightKg} kg
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Workout Session Player Sheet (Matching Screen 2 in Black + Electric Lime) */}
      {(() => {
        const sheetMetrics = viewingWorkout
          ? WORKOUT_METRICS[viewingWorkout.id] ?? { region: "Full Body", kcal: 480, mins: 45, weightKg: 80 }
          : null;
        const sheetDone = viewingWorkout
          ? viewingWorkout.exercises.filter((ex) => !!completedExercises[`${viewingWorkout.id}:${ex}`]).length
          : 0;
        const sheetPct = viewingWorkout
          ? Math.round((sheetDone / viewingWorkout.exercises.length) * 100)
          : 0;
        const liveBpm = isTimerRunning ? 136 : 123;
        const liveKcal = sheetMetrics
          ? Math.round(sheetMetrics.kcal * 0.45 + elapsedSeconds * 0.18 + sheetDone * 35)
          : 0;

        const sheet = (
          <AnimatePresence>
            {viewingWorkout && sheetMetrics && (
              <motion.div
                key="workout-sheet"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-[75] flex flex-col bg-[#f7f8f9] text-[#111317] dark:bg-[#0d0f13] dark:text-white"
              >
                <motion.div
                  ref={playerScrollRef}
                  initial={{ y: 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 24, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 360, damping: 34 }}
                  className="flex h-full w-full flex-col overflow-y-auto scrollbar-none"
                >
                  {/* Top Animated Exercise Visual Hero (Framed studio box in Light Mode, full-bleed dark in Dark Mode) */}
                  <div className="relative mx-3.5 mt-3.5 h-[16.75rem] shrink-0 overflow-hidden rounded-[26px] border border-black/[0.08] bg-[#0e1116] text-white shadow-[0_14px_30px_-10px_rgba(17,19,23,0.22)] dark:mx-0 dark:mt-0 dark:h-[17.5rem] dark:w-full dark:rounded-none dark:border-0 dark:shadow-none">
                    {(() => {
                      const activeExerciseName = viewingWorkout.exercises[activeExerciseIdx] ?? viewingWorkout.title;
                      const exMeta = getExerciseMeta(activeExerciseName);
                      return (
                        <>
                          <AnimatePresence mode="wait">
                            {heroView === "exercise" ? (
                              <motion.div
                                key={`pose-${activeExerciseName}`}
                                initial={{ opacity: 0, scale: 0.94 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.24, ease: appleEase }}
                                className="h-full w-full pt-8"
                              >
                                <ExerciseCartoonVisual
                                  exerciseName={activeExerciseName}
                                  size="hero"
                                  fast={isTimerRunning}
                                  className="h-full w-full"
                                />
                              </motion.div>
                            ) : (
                              <motion.img
                                key={`cover-${viewingWorkout.id}`}
                                src={viewingWorkout.image}
                                alt={viewingWorkout.title}
                                initial={{ opacity: 0, scale: 0.97 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.97 }}
                                transition={{ duration: 0.22, ease: appleEase }}
                                className="h-full w-full object-contain object-center pt-5"
                              />
                            )}
                          </AnimatePresence>

                          <div
                            className="pointer-events-none absolute inset-0 dark:hidden"
                            style={{
                              background:
                                "linear-gradient(180deg, rgba(14,17,22,0.45) 0%, rgba(14,17,22,0.03) 45%, rgba(14,17,22,0.72) 100%)",
                            }}
                          />
                          <div
                            className="pointer-events-none absolute inset-0 hidden dark:block"
                            style={{
                              background:
                                "linear-gradient(180deg, rgba(13,15,19,0.68) 0%, rgba(13,15,19,0.08) 45%, #0d0f13 100%)",
                            }}
                          />

                          {/* Top Circular Overlay Header */}
                          <div className="absolute inset-x-3.5 top-3.5 flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => {
                                setIsTimerRunning(false);
                                setViewingWorkout(null);
                              }}
                              aria-label="Back to workouts"
                              className="grid h-9 w-9 place-items-center rounded-full border border-white/75 bg-white/90 text-[#111317] shadow-sm backdrop-blur-md transition active:scale-95 dark:border-white/20 dark:bg-black/45 dark:text-white dark:shadow-none"
                            >
                              <ChevronLeft className="h-4.5 w-4.5" strokeWidth={2.3} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setHeroView((v) => (v === "exercise" ? "cover" : "exercise"))}
                              className="rounded-full border border-white/75 bg-white/90 px-3 py-1 text-[11px] font-extrabold tracking-tight text-[#111317] shadow-sm backdrop-blur-md transition active:scale-95 dark:border-white/15 dark:bg-black/55 dark:text-white dark:shadow-none"
                            >
                              {heroView === "exercise" ? `${exMeta.tag} · Tap for Cover` : `${viewingWorkout.title} · Tap for Exercise`}
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowPlanInfo((v) => !v)}
                              aria-label="Toggle workout notes"
                              className={cn(
                                "grid h-9 w-9 place-items-center rounded-full border backdrop-blur-md transition active:scale-95",
                                showPlanInfo
                                  ? "border-transparent bg-[rgb(var(--apex-primary))] text-[#111317]"
                                  : "border-white/75 bg-white/90 text-[#111317] shadow-sm dark:border-white/20 dark:bg-black/45 dark:text-white dark:shadow-none"
                              )}
                            >
                              <Info className="h-4 w-4" strokeWidth={2.2} />
                            </button>
                          </div>

                          {/* Floating Frosted Calorie & Dynamic Exercise Target Callout Pills */}
                          <div className="absolute top-15 right-3.5 flex items-center gap-1.5 rounded-full border border-white/70 bg-white/90 px-2.5 py-1 text-[10.5px] font-bold text-[#111317] shadow-xs backdrop-blur-md dark:border-white/20 dark:bg-black/45 dark:text-white dark:shadow-none">
                            <span className="h-2 w-2 rounded-full bg-[#4d7c0f] dark:bg-[rgb(var(--apex-primary))]" />
                            {sheetMetrics.kcal} cals burn
                          </div>
                          <div className="absolute bottom-3.5 left-3.5 flex items-center gap-1.5 rounded-full border border-white/70 bg-white/90 px-2.5 py-1 text-[10.5px] font-bold text-[#111317] shadow-xs backdrop-blur-md dark:bottom-6 dark:left-4 dark:border-white/20 dark:bg-black/45 dark:text-white dark:shadow-none">
                            <span className="h-2 w-2 rounded-full bg-[#4d7c0f] dark:bg-[rgb(var(--apex-primary))]" />
                            {heroView === "exercise" ? exMeta.target : viewingWorkout.focus.split(",")[0]}
                          </div>
                        </>
                      );
                    })()}
                  </div>

                  {/* Session HUD & Checklist Body (White cards in Light Mode, obsidian glass in Dark Mode) */}
                  <div className="relative mt-3 flex flex-1 flex-col gap-3.5 px-3.5 pb-6 dark:-mt-3">
                    {showPlanInfo && (
                      <div className="rounded-2xl border border-black/[0.06] bg-white p-3 text-xs leading-relaxed text-[#4b5563] shadow-[0_8px_20px_-8px_rgba(17,19,23,0.08)] dark:border-white/12 dark:bg-white/[0.06] dark:text-white/80 dark:shadow-none dark:backdrop-blur-xl">
                        <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-[#3f6212] dark:text-[rgb(var(--apex-primary))]">
                          <span className="inline-flex items-center gap-1">
                            <Bookmark className="h-3.5 w-3.5" />
                            Coach Overview
                          </span>
                          <span>{viewingWorkout.level}</span>
                        </div>
                        {viewingWorkout.description}
                      </div>
                    )}

                    {/* Main HUD Timer Card */}
                    <section className="rounded-[26px] border border-black/[0.06] bg-white p-4 text-[#111317] shadow-[0_14px_30px_-10px_rgba(17,19,23,0.08)] dark:border-white/12 dark:bg-gradient-to-br dark:from-white/[0.09] dark:to-[#111317]/95 dark:text-white dark:shadow-[0_18px_36px_-12px_rgba(0,0,0,0.65)] dark:backdrop-blur-2xl">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#3f6212] dark:text-[rgb(var(--apex-primary))]">
                            Active Exercise · {activeExerciseIdx + 1}/{viewingWorkout.exercises.length}
                          </span>
                          <h3 className="m-0 truncate text-base font-extrabold tracking-tight text-[#111317] dark:text-white">
                            {viewingWorkout.exercises[activeExerciseIdx]}
                          </h3>
                        </div>
                        <span className="rounded-full bg-[#111317]/[0.06] px-2.5 py-0.5 text-[10px] font-bold text-[#4b5563] tabular-nums dark:bg-white/10 dark:text-white/80">
                          {sheetDone}/{viewingWorkout.exercises.length} done
                        </span>
                      </div>

                      {/* Stopwatch + Play/Pause & Stop Controls */}
                      <div className="mt-3.5 flex items-center justify-between gap-3 border-b border-black/[0.06] pb-3.5 dark:border-white/10">
                        <strong className="text-[1.75rem] leading-none font-extrabold tracking-tight text-[#111317] tabular-nums dark:text-white">
                          {formatTimer(elapsedSeconds)}
                        </strong>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setIsTimerRunning((r) => !r)}
                            aria-label={isTimerRunning ? "Pause timer" : "Start timer"}
                            className="grid h-10 w-10 place-items-center rounded-full bg-[#111317] text-[rgb(var(--apex-primary))] shadow-md transition active:scale-95 dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317] dark:shadow-[0_0_16px_rgb(var(--apex-primary)/0.45)]"
                          >
                            {isTimerRunning ? (
                              <Pause className="h-4 w-4 fill-current" />
                            ) : (
                              <Play className="ml-0.5 h-4 w-4 fill-current" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsTimerRunning(false);
                              setElapsedSeconds(0);
                            }}
                            aria-label="Reset timer"
                            className="grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-[#f3f4f6] text-[#111317] transition active:scale-95 dark:border-white/20 dark:bg-white/15 dark:text-white dark:backdrop-blur-md"
                          >
                            <Square className="h-3.5 w-3.5 fill-current" />
                          </button>
                        </div>
                      </div>

                      {/* 3-Metric HUD Strip */}
                      <div className="mt-3 grid grid-cols-3 divide-x divide-black/[0.06] text-center dark:divide-white/10">
                        <div className="flex flex-col items-center gap-0.5 pr-2">
                          <HeartPulse className="h-3.5 w-3.5 text-[#4d7c0f] dark:text-[rgb(var(--apex-primary))]" />
                          <strong className="text-sm font-extrabold tabular-nums">{liveBpm}</strong>
                          <span className="text-[9.5px] font-semibold text-[#6b7280] dark:text-white/55">bpm</span>
                        </div>
                        <div className="flex flex-col items-center gap-0.5 px-2">
                          <Flame className="h-3.5 w-3.5 text-[#4d7c0f] dark:text-[rgb(var(--apex-primary))]" />
                          <strong className="text-sm font-extrabold tabular-nums">{liveKcal}</strong>
                          <span className="text-[9.5px] font-semibold text-[#6b7280] dark:text-white/55">kcal</span>
                        </div>
                        <div className="flex flex-col items-center gap-0.5 pl-2">
                          <Dumbbell className="h-3.5 w-3.5 text-[#4d7c0f] dark:text-[rgb(var(--apex-primary))]" />
                          <strong className="text-sm font-extrabold tabular-nums">
                            {sheetMetrics.weightKg}
                          </strong>
                          <span className="text-[9.5px] font-semibold text-[#6b7280] dark:text-white/55">kg</span>
                        </div>
                      </div>
                    </section>

                    {/* Exercise Checklist with Progress Bar */}
                    <div>
                      <div className="mb-1.5 flex items-center justify-between px-0.5">
                        <p className="m-0 text-xs font-extrabold tracking-tight text-[#111317] dark:text-white">
                          Exercises · Tap to check set
                        </p>
                        <span className="text-[11px] font-bold text-[#3f6212] tabular-nums dark:text-[rgb(var(--apex-primary))]">
                          {sheetPct}%
                        </span>
                      </div>
                      <div className="mb-2.5 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/10">
                        <div
                          className="h-full rounded-full bg-[#65a30d] transition-all duration-300 dark:bg-[rgb(var(--apex-primary))]"
                          style={{ width: `${sheetPct}%` }}
                        />
                      </div>

                      <div className="flex flex-col gap-2">
                        {viewingWorkout.exercises.map((ex, exIdx) => {
                          const checked = !!completedExercises[`${viewingWorkout.id}:${ex}`];
                          const isSelected = activeExerciseIdx === exIdx;
                          const exMeta = getExerciseMeta(ex);
                          return (
                            <div
                              key={ex}
                              className={cn(
                                "flex items-center gap-2.5 rounded-2xl border px-2.5 py-2 transition",
                                checked
                                  ? "border-[#65a30d]/45 bg-[#C5F135]/20 dark:border-[rgb(var(--apex-primary)/0.5)] dark:bg-[rgb(var(--apex-primary)/0.14)]"
                                  : isSelected
                                    ? "border-[#111317]/20 bg-white shadow-[0_8px_18px_-8px_rgba(17,19,23,0.14)] ring-1 ring-[#C5F135] dark:border-[rgb(var(--apex-primary)/0.55)] dark:bg-white/10 dark:ring-0 dark:shadow-[0_0_16px_rgb(var(--apex-primary)/0.12)]"
                                    : "border-black/[0.06] bg-white shadow-[0_4px_12px_-6px_rgba(17,19,23,0.06)] dark:border-white/10 dark:bg-white/[0.04] dark:shadow-none"
                              )}
                            >
                              <button
                                type="button"
                                onClick={() => toggleExercise(viewingWorkout.id, ex)}
                                aria-label={`Mark ${ex} done`}
                                className={cn(
                                  "grid h-5 w-5 shrink-0 place-items-center rounded-full border transition active:scale-90",
                                  checked
                                    ? "border-transparent bg-[rgb(var(--apex-primary))] text-[#111317]"
                                    : "border-black/25 bg-transparent dark:border-white/30"
                                )}
                              >
                                {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                              </button>

                              {/* Per-Exercise Separate Cartoon Animated Thumbnail */}
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveExerciseIdx(exIdx);
                                  setHeroView("exercise");
                                  playerScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                                }}
                                aria-label={`Preview ${ex} animation`}
                                className={cn(
                                  "grid h-11 w-11 shrink-0 overflow-hidden rounded-xl border bg-[#0e1116] transition active:scale-95",
                                  isSelected
                                    ? "border-[#65a30d] dark:border-[rgb(var(--apex-primary))]"
                                    : "border-black/10 dark:border-white/15"
                                )}
                              >
                                <ExerciseCartoonVisual
                                  exerciseName={ex}
                                  size="thumb"
                                  fast={isSelected && isTimerRunning}
                                  className="h-full w-full"
                                />
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setActiveExerciseIdx(exIdx);
                                  setHeroView("exercise");
                                  playerScrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                                }}
                                className="min-w-0 flex-1 bg-transparent p-0 text-left"
                              >
                                <span
                                  className={cn(
                                    "block truncate text-xs font-bold text-[#111317] dark:text-white",
                                    checked && "text-[#111317]/50 line-through dark:text-white/60"
                                  )}
                                >
                                  {ex}
                                </span>
                                <span className="block truncate text-[10px] text-[#6b7280] dark:text-white/55">
                                  <span className="font-semibold text-[#3f6212] dark:text-[rgb(var(--apex-primary))]">{exMeta.tag}</span> · 3–4 sets · 10–12 reps
                                </span>
                              </button>

                              <span
                                className={cn(
                                  "rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums",
                                  isSelected
                                    ? "bg-[#111317] text-[rgb(var(--apex-primary))] dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
                                    : "text-[#6b7280] dark:text-white/65"
                                )}
                              >
                                Set {exIdx + 1}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Complete & Save Session CTA */}
                    <button
                      type="button"
                      onClick={completeAndSaveSession}
                      className="mt-1 w-full rounded-full bg-[#111317] py-3 text-sm font-extrabold text-[rgb(var(--apex-primary))] shadow-[0_12px_24px_-8px_rgba(17,19,23,0.35)] transition active:scale-[0.98] dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317] dark:shadow-[0_10px_24px_rgb(var(--apex-primary)/0.35)]"
                    >
                      Complete &amp; Save Session
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
            {savedSessionToast && (
              <motion.div
                key="workout-saved-success"
                role="status"
                aria-live="polite"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-[80] flex flex-col items-center justify-between bg-white px-5 pt-12 pb-8 text-center text-[#111317] dark:bg-[#0d0f13] dark:text-white"
              >
                <div className="flex flex-1 flex-col items-center justify-center">
                  <SuccessTickAnimation size="lg" className="mb-7" />
                  <motion.span
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="rounded-full bg-[#22c55e]/12 px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#15803d] dark:bg-[#22c55e]/20 dark:text-[#4ade80]"
                  >
                    Workout Logged
                  </motion.span>
                  <motion.strong
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.32 }}
                    className="mt-3 text-[2rem] leading-none font-extrabold tracking-tight tabular-nums"
                  >
                    +{savedSessionToast.kcal} kcal
                  </motion.strong>
                  <motion.h4
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.38 }}
                    className="m-0 mt-2 text-base font-extrabold tracking-tight"
                  >
                    {savedSessionToast.title}
                  </motion.h4>
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.44 }}
                    className="m-0 mt-1 text-xs font-medium text-black/55 dark:text-white/60"
                  >
                    {savedSessionToast.sets} synced to Activity History
                  </motion.p>
                </div>
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  onClick={() => setSavedSessionToast(null)}
                  className="w-full rounded-full bg-[#16a34a] py-3.5 text-sm font-extrabold text-white shadow-[0_12px_28px_-8px_rgba(22,163,74,0.5)] transition active:scale-[0.98]"
                >
                  Done
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        );
        const overlayRoot =
          typeof document !== "undefined" ? document.getElementById("member-overlay-root") : null;
        return overlayRoot ? createPortal(sheet, overlayRoot) : sheet;
      })()}
    </motion.div>
  );
}
