"use client";

import { useState } from "react";
import {
  Check,
  ChevronDown,
  Clock,
  Dumbbell,
  Play,
  Shuffle,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { getExerciseMeta } from "@/components/member/ExerciseCartoonVisual";
import type { WorkoutCatalogItem } from "@/data/workoutCatalog";
import { cn } from "@/lib/cn";

interface TodayWorkoutCardProps {
  workout: WorkoutCatalogItem;
  streakDays: number;
  shuffleStep: number;
  totalCatalogCount: number;
  weekdayLabel: string;
  onShuffle: () => void;
  onOpenWorkout: (workoutId: string) => void;
}

const cardEase = [0.22, 1, 0.36, 1] as const;

export default function TodayWorkoutCard({
  workout,
  streakDays,
  shuffleStep,
  totalCatalogCount,
  weekdayLabel,
  onShuffle,
  onOpenWorkout,
}: TodayWorkoutCardProps) {
  const reduceMotion = useReducedMotion();
  const [selectedExIdx, setSelectedExIdx] = useState(0);
  const [showExerciseList, setShowExerciseList] = useState(false);
  const [previewDone, setPreviewDone] = useState<Record<string, boolean>>({});
  const [spinCount, setSpinCount] = useState(0);

  const safeIdx = selectedExIdx < workout.exercises.length ? selectedExIdx : 0;
  const activeExercise = workout.exercises[safeIdx] ?? workout.title;
  const exerciseMeta = getExerciseMeta(activeExercise);
  const heroArtSrc = safeIdx === 0 ? workout.image : exerciseMeta.image;
  const dailySlot = ((shuffleStep % totalCatalogCount) + totalCatalogCount) % totalCatalogCount;

  const handleShuffleClick = () => {
    setSpinCount((c) => c + 1);
    setSelectedExIdx(0);
    onShuffle();
  };

  const togglePreviewExercise = (exName: string) => {
    const key = `${workout.id}:${exName}`;
    setPreviewDone((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.16, duration: 0.4, ease: cardEase }}
      className="md-card md-card-dark relative overflow-hidden border border-white/10 bg-[#0e1116] p-4 shadow-[0_18px_36px_-18px_rgba(0,0,0,0.72)]"
      aria-label="Today's Workout"
    >
      {/* Dynamic Cartoon Artwork Background on Right */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${workout.id}-${heroArtSrc}`}
          initial={reduceMotion ? false : { opacity: 0, scale: 1.06, x: 14 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96, x: -10 }}
          transition={{ duration: 0.34, ease: cardEase }}
          className="pointer-events-none absolute top-0 right-0 bottom-0 w-[62%]"
          style={{
            WebkitMaskImage: "linear-gradient(90deg, transparent 0%, #000 34%, #000 100%)",
            maskImage: "linear-gradient(90deg, transparent 0%, #000 34%, #000 100%)",
          }}
        >
          <div
            className="absolute inset-0 opacity-90"
            style={{ backgroundImage: exerciseMeta.bgGlow }}
          />
          <img
            src={heroArtSrc}
            alt=""
            className={cn(
              "h-full w-full object-contain object-[70%_center]",
              exerciseMeta.flipX && safeIdx !== 0 && "-scale-x-100"
            )}
          />
        </motion.div>
      </AnimatePresence>

      {/* Dark Readability Gradient Overlay */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(95deg, rgba(14,17,22,0.95) 0%, rgba(14,17,22,0.78) 34%, rgba(14,17,22,0) 58%), linear-gradient(0deg, rgba(14,17,22,0.55) 0%, transparent 28%)",
        }}
      />

      <div className="relative z-10 flex flex-col gap-3">
        {/* Top Meta Bar: Today's Workout Badge + Gym Streak + Daily Shuffle Button */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-2.5 py-1 backdrop-blur-md">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--md-lime)]" />
            <span className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-[var(--md-lime)]">
              Today&apos;s Workout
            </span>
            <span className="text-[10px] font-semibold text-white/55">
              · {weekdayLabel}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <div
              className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-black/45 px-2 py-1 text-[10px] font-bold text-white/90 backdrop-blur-md"
              title={`${streakDays} Day Gym Streak`}
            >
              <img src="/member/streak-fire.png" alt="" className="h-3.5 w-3.5 object-contain" />
              <span className="tabular-nums">{streakDays}d</span>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={handleShuffleClick}
              aria-label="Shuffle today's workout"
              className="inline-flex items-center gap-1.5 rounded-full border border-[rgb(var(--apex-primary)/0.45)] bg-[#141923]/90 px-2.5 py-1 text-[10.5px] font-bold text-white shadow-sm backdrop-blur-md transition hover:border-[rgb(var(--apex-primary))] hover:bg-[#1a2230]"
            >
              <motion.span
                animate={reduceMotion ? undefined : { rotate: spinCount * 180 }}
                transition={{ type: "spring", stiffness: 320, damping: 20 }}
                className="inline-flex text-[var(--md-lime)]"
              >
                <Shuffle className="h-3 w-3" strokeWidth={2.4} />
              </motion.span>
              <span>Shuffle</span>
              <span className="text-[9.5px] font-semibold text-white/55 tabular-nums">
                {dailySlot + 1}/{totalCatalogCount}
              </span>
            </motion.button>
          </div>
        </div>

        {/* Main Workout Title & Metrics */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={workout.id}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: cardEase }}
            className="flex max-w-[66%] flex-col gap-1.5"
          >
            <div className="flex items-center gap-2">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/10 text-[var(--md-lime)] backdrop-blur-md">
                <Dumbbell className="h-4.5 w-4.5" strokeWidth={2.2} />
              </div>
              <div className="min-w-0">
                <h3 className="m-0 truncate text-[19px] leading-tight font-extrabold tracking-tight text-white">
                  {workout.title}
                </h3>
                <p className="m-0 truncate text-[11px] font-medium text-white/70">
                  {workout.focus}
                </p>
              </div>
            </div>

            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-white/80">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5">
                <Clock className="h-2.5 w-2.5 text-[var(--md-lime)]" strokeWidth={2.4} />
                {workout.duration}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5">
                <Sparkles className="h-2.5 w-2.5 text-[var(--md-lime)]" strokeWidth={2.4} />
                {workout.level}
              </span>
              <span className="rounded-full bg-white/10 px-2 py-0.5 tabular-nums">
                {workout.exercises.length} moves
              </span>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Interactive Exercise Selector Chips */}
        <div className="flex max-w-[64%] flex-wrap items-center gap-1.5">
          {workout.exercises.slice(0, 3).map((ex, idx) => {
            const selected = idx === safeIdx;
            return (
              <button
                key={`${workout.id}-${ex}`}
                type="button"
                onClick={() => setSelectedExIdx(idx)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition active:scale-95",
                  selected
                    ? "border-[var(--md-lime)] bg-[rgb(var(--apex-primary)/0.2)] text-[var(--md-lime)]"
                    : "border-white/12 bg-black/45 text-white/75 hover:border-white/25 hover:text-white"
                )}
              >
                {ex}
              </button>
            );
          })}
          {workout.exercises.length > 3 && (
            <button
              type="button"
              onClick={() => setShowExerciseList((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10.5px] font-bold text-white/90 transition hover:bg-white/15"
            >
              <span>+{workout.exercises.length - 3} more</span>
              <ChevronDown
                className={cn(
                  "h-3 w-3 transition-transform duration-200",
                  showExerciseList && "rotate-180"
                )}
              />
            </button>
          )}
        </div>

        {/* Optional Expandable Full Daily Workout Queue */}
        <AnimatePresence initial={false}>
          {showExerciseList && (
            <motion.ul
              initial={reduceMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={reduceMotion ? undefined : { opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: cardEase }}
              className="m-0 grid list-none grid-cols-1 gap-1.5 overflow-hidden p-0 pt-0.5"
            >
              {workout.exercises.map((ex, idx) => {
                const key = `${workout.id}:${ex}`;
                const checked = !!previewDone[key];
                const meta = getExerciseMeta(ex);
                return (
                  <li
                    key={key}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/55 px-2.5 py-1.5 backdrop-blur-md"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedExIdx(idx);
                        togglePreviewExercise(ex);
                      }}
                      className="flex min-w-0 flex-1 items-center gap-2 bg-transparent p-0 text-left"
                    >
                      <span
                        className={cn(
                          "grid h-4 w-4 shrink-0 place-items-center rounded-full border transition",
                          checked
                            ? "border-transparent bg-[var(--md-lime)] text-[#111317]"
                            : "border-white/30 bg-transparent"
                        )}
                      >
                        {checked && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                      </span>
                      <span
                        className={cn(
                          "truncate text-[11.5px] font-semibold",
                          checked ? "text-white/45 line-through" : "text-white/92"
                        )}
                      >
                        {idx + 1}. {ex}
                      </span>
                    </button>
                    <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[9.5px] font-bold text-white/65">
                      {meta.tag} · 3×12
                    </span>
                  </li>
                );
              })}
            </motion.ul>
          )}
        </AnimatePresence>

        {/* Footer CTA Bar: Selected Movement + Launch Full Workout UI */}
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/12 bg-black/55 p-2 backdrop-blur-md">
          <div className="min-w-0 pl-1">
            <p className="m-0 text-[9.5px] font-bold uppercase tracking-wider text-white/50">
              {exerciseMeta.tag}
            </p>
            <p className="m-0 truncate text-xs font-bold text-white">
              {activeExercise}{" "}
              <span className="font-medium text-white/60">· {exerciseMeta.target}</span>
            </p>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onOpenWorkout(workout.id)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--md-lime)] px-3.5 py-2 text-[11.5px] font-extrabold text-[rgb(var(--apex-on-primary))] shadow-sm transition hover:brightness-95"
          >
            <Play className="h-3.5 w-3.5 fill-current" strokeWidth={2.4} />
            <span>Start Workout</span>
          </motion.button>
        </div>
      </div>
    </motion.section>
  );
}
