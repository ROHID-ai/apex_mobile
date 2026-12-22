"use client";

import { useMemo, useState } from "react";
import {
  Beef,
  CalendarDays,
  Check,
  ChevronLeft,
  Clock,
  Droplet,
  Droplets,
  Flame,
  History,
  Pill,
  Plus,
  Sparkles,
  Utensils,
  Wheat,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  DIET_PLANS,
  INITIAL_DIET_HISTORY,
  type DietHistoryEntry,
  type DietPlanItem,
} from "@/data/memberData";
import { cn } from "@/lib/cn";

const appleEase = [0.16, 1, 0.3, 1] as const;
const LIME = "bg-[rgb(var(--apex-primary))]";

const MACRO_DETAILS = {
  Protein: {
    targetNum: 175,
    unit: "g",
    sources: "Whey isolate, eggs, tandoori chicken, paneer & salmon",
    role: "Muscle protein synthesis & recovery repair",
  },
  Carbs: {
    targetNum: 265,
    unit: "g",
    sources: "Rolled oats, sourdough toast, jeera brown rice & sweet potato",
    role: "Training glycogen & sustained afternoon focus",
  },
  Fats: {
    targetNum: 72,
    unit: "g",
    sources: "Soaked almonds, egg yolks, salmon omega-3 & olive oil",
    role: "Hormone balance, joint health & vitamin absorption",
  },
  Water: {
    targetNum: 3.5,
    unit: "L",
    sources: "Morning electrolytes, intra-workout sip & evening herbal tea",
    role: "Cellular hydration, digestion & thermal regulation",
  },
} as const;

const SUPPLEMENTS = [
  { id: "whey", name: "Whey Isolate", dose: "1 scoop (30g)", window: "Pre / Post" },
  { id: "creatine", name: "Creatine Monohydrate", dose: "5g daily", window: "Breakfast" },
  { id: "omega", name: "Omega-3 + Multi", dose: "2 softgels", window: "Lunch" },
  { id: "electrolyte", name: "Club Electrolytes", dose: "500ml mix", window: "Training" },
];

const WEEKLY_NUTRITION_TREND = [
  { day: "Mon", kcal: 2380, hit: true },
  { day: "Tue", kcal: 2440, hit: true },
  { day: "Wed", kcal: 2290, hit: true },
  { day: "Thu", kcal: 2510, hit: true },
  { day: "Fri", kcal: 2140, hit: false },
  { day: "Sat", kcal: 2420, hit: true },
  { day: "Sun", kcal: 2450, hit: true, isPeak: true },
];

function parseGrams(val: string) {
  return Number.parseInt(val.replace(/[^\d]/g, ""), 10) || 0;
}

export default function MemberDiet() {
  const reduceMotion = useReducedMotion();
  const [dietTab, setDietTab] = useState<"plan" | "history">("plan");
  const [historyFilter, setHistoryFilter] = useState<"all" | "meal" | "water">("all");
  const [loggedMeals, setLoggedMeals] = useState<Record<number, boolean>>({ 1: true, 3: true });
  const [checkedIngredients, setCheckedIngredients] = useState<Record<string, boolean>>({});
  const [checkedSupplements, setCheckedSupplements] = useState<Record<string, boolean>>({
    whey: true,
    creatine: true,
  });
  const [waterLiters, setWaterLiters] = useState(2.5);
  const [selectedStat, setSelectedStat] = useState<keyof typeof MACRO_DETAILS>("Protein");
  const [openMeal, setOpenMeal] = useState<DietPlanItem | null>(null);
  const [historyLog, setHistoryLog] = useState<DietHistoryEntry[]>(INITIAL_DIET_HISTORY);

  const loggedMealsList = useMemo(
    () => DIET_PLANS.filter((item) => loggedMeals[item.id]),
    [loggedMeals]
  );
  const loggedCount = loggedMealsList.length;
  const dietPct = Math.round((loggedCount / DIET_PLANS.length) * 100);
  const consumedKcal = loggedMealsList.reduce((sum, item) => sum + item.kcalNumber, 0);
  const targetKcal = 2450;
  const remainingKcal = Math.max(0, targetKcal - consumedKcal);

  const consumedProtein = loggedMealsList.reduce((s, m) => s + parseGrams(m.protein), 0);
  const consumedCarbs = loggedMealsList.reduce((s, m) => s + parseGrams(m.carbs), 0);
  const consumedFats = loggedMealsList.reduce((s, m) => s + parseGrams(m.fats), 0);

  const addWater = (delta = 0.5) => {
    const next = Math.min(4.0, Math.max(0.5, Number((waterLiters + delta).toFixed(1))));
    setWaterLiters(next);
    if (delta > 0) {
      const timeLabel = new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
      setHistoryLog((prev) => [
        {
          id: `dh-water-${Date.now()}`,
          title: "Hydration Boost (+0.5 L)",
          kind: "water",
          dayGroup: "Today",
          timeLabel,
          caloriesLabel: "+0.5 L",
          macroSummary: `${next} L / 3.5 L daily goal`,
          status: "Hydrated",
        },
        ...prev,
      ]);
    }
  };

  const toggleMeal = (meal: DietPlanItem) => {
    const nextLogged = !loggedMeals[meal.id];
    setLoggedMeals((prev) => ({ ...prev, [meal.id]: nextLogged }));
    if (nextLogged) {
      const timeLabel = new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
      setHistoryLog((prev) => [
        {
          id: `dh-meal-${meal.id}-${Date.now()}`,
          title: meal.mealPlan,
          kind: "meal",
          dayGroup: "Today",
          timeLabel,
          caloriesLabel: meal.calories,
          macroSummary: `${meal.protein} P · ${meal.carbs} C · ${meal.fats} F`,
          status: "On Target",
        },
        ...prev,
      ]);
    }
  };

  const stats: Array<{
    label: keyof typeof MACRO_DETAILS;
    consumed: number;
    value: string;
    icon: typeof Beef;
  }> = [
    { label: "Protein", consumed: consumedProtein, value: "175g", icon: Beef },
    { label: "Carbs", consumed: consumedCarbs, value: "265g", icon: Wheat },
    { label: "Fats", consumed: consumedFats, value: "72g", icon: Droplet },
    { label: "Water", consumed: waterLiters, value: `${waterLiters}L`, icon: Droplets },
  ];

  const activeMacro = MACRO_DETAILS[selectedStat];
  const activeConsumed =
    stats.find((s) => s.label === selectedStat)?.consumed ?? consumedProtein;
  const activeMacroPct = Math.min(
    100,
    Math.round((activeConsumed / activeMacro.targetNum) * 100)
  );

  const filteredHistory = useMemo(() => {
    if (historyFilter === "all") return historyLog;
    return historyLog.filter((entry) => entry.kind === historyFilter);
  }, [historyFilter, historyLog]);

  const groupedHistory = useMemo(() => {
    const groups: Array<"Today" | "Yesterday" | "Earlier"> = ["Today", "Yesterday", "Earlier"];
    return groups
      .map((label) => ({
        label,
        items: filteredHistory.filter((item) => item.dayGroup === label),
      }))
      .filter((g) => g.items.length > 0);
  }, [filteredHistory]);

  if (openMeal) {
    const logged = !!loggedMeals[openMeal.id];
    return (
      <motion.div
        key="detail"
        initial={reduceMotion ? false : { opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, ease: appleEase }}
        className="flex grow flex-col px-3.5 pt-2.5 pb-4"
      >
        <div className="flex grow flex-col overflow-hidden rounded-[32px] border border-black/[0.06] bg-white/90 shadow-sm dark:border-white/10 dark:bg-[#111317]/92">
          {/* Blob header */}
          <div className="relative h-32 shrink-0 overflow-hidden rounded-br-[56px] bg-[#ecfccb] dark:bg-[rgb(var(--apex-primary)/0.16)]">
            <span className="pointer-events-none absolute -top-8 left-[38%] h-24 w-24 rounded-full bg-[#111317] dark:bg-white/15" />
            <span className="pointer-events-none absolute -top-4 -right-5 h-20 w-20 rounded-full bg-[rgb(var(--apex-primary))]" />
            <span className="pointer-events-none absolute top-14 right-6 h-7 w-7 rounded-full bg-[#65a30d]" />
            <button
              type="button"
              onClick={() => setOpenMeal(null)}
              aria-label="Back to diet plan"
              className="absolute top-3.5 left-3.5 inline-flex h-9 items-center gap-1 rounded-full bg-white/85 px-3 text-xs font-extrabold text-[#111317] shadow-2xs backdrop-blur-md active:scale-90 dark:bg-[#111317]/80 dark:text-white"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2.5} />
              <span>Plan</span>
            </button>
          </div>

          {/* Title card with overlapping image badge */}
          <div className="relative z-10 -mt-8 px-4">
            <div className="absolute -top-7 left-9 h-14 w-14 overflow-hidden rounded-full border-4 border-white bg-[#0e1116] shadow-md dark:border-[#111317]">
              <img src={openMeal.image} alt="" className="h-full w-full object-contain" />
            </div>
            <div className="rounded-[26px] bg-[#111317] px-5 pt-10 pb-6 dark:bg-white/10">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-[rgb(var(--apex-primary)/0.2)] px-2 py-0.5 text-[9.5px] font-extrabold text-[rgb(var(--apex-primary))]">
                  {openMeal.prepMinutes}
                </span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9.5px] font-bold text-white/75">
                  Fiber {openMeal.fiber}
                </span>
              </div>
              <h2 className="m-0 mt-2 text-lg leading-tight font-extrabold tracking-tight text-white">
                {openMeal.mealPlan}
              </h2>
              <p className="m-0 mt-1 text-[11px] font-semibold text-white/65">
                {openMeal.timing} · {openMeal.calories}
              </p>
            </div>
            <div className="-mt-4 mr-4 flex justify-end -space-x-2">
              {[`P ${openMeal.protein}`, `C ${openMeal.carbs}`, `F ${openMeal.fats}`].map((macro) => (
                <span
                  key={macro}
                  className={cn(
                    "grid h-11 w-11 place-items-center rounded-full border-[3px] border-white text-[9.5px] font-extrabold text-[#111317] tabular-nums dark:border-[#111317]",
                    LIME
                  )}
                >
                  {macro}
                </span>
              ))}
            </div>
          </div>

          {/* Meal Description, Ingredients & Coach Tip */}
          <div className="flex grow flex-col gap-4 px-5 pt-3 pb-5">
            <div>
              <h3 className="m-0 text-xs font-extrabold uppercase tracking-wider text-apex-muted">
                Ingredients & Portions
              </h3>
              <ul className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0">
                {openMeal.ingredients.map((ing) => {
                  const key = `${openMeal.id}:${ing}`;
                  const checked = !!checkedIngredients[key];
                  return (
                    <li key={key}>
                      <button
                        type="button"
                        onClick={() =>
                          setCheckedIngredients((prev) => ({ ...prev, [key]: !prev[key] }))
                        }
                        className="flex w-full items-center gap-2.5 rounded-xl border border-black/[0.05] bg-[#f6f8fa] px-3 py-2 text-left text-xs font-semibold text-apex-heading transition active:scale-[0.98] dark:border-white/10 dark:bg-white/[0.05]"
                      >
                        <span
                          className={cn(
                            "grid h-4 w-4 shrink-0 place-items-center rounded-full border",
                            checked
                              ? "border-transparent bg-[rgb(var(--apex-primary))] text-[#111317]"
                              : "border-black/25 dark:border-white/30"
                          )}
                        >
                          {checked && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                        </span>
                        <span className={cn(checked && "line-through opacity-55")}>{ing}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#84cc16]/25 bg-[#f7fee7] p-3 dark:border-[#c5f135]/20 dark:bg-[#1a240e]/60">
              <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-[#4d7c0f] dark:text-[rgb(var(--apex-primary))]">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span>Coach Nutrition Tip</span>
              </div>
              <p className="m-0 mt-1 text-xs leading-relaxed font-medium text-[#1e293b] dark:text-white/85">
                {openMeal.coachTip}
              </p>
            </div>
          </div>

          {/* Bottom action panel */}
          <div className="flex shrink-0 flex-col gap-2.5 rounded-t-[32px] bg-[#111317] p-4 dark:bg-white/10">
            <button
              type="button"
              onClick={() => toggleMeal(openMeal)}
              className="flex items-center gap-3 rounded-full bg-white py-2 pr-4 pl-2 text-xs font-extrabold text-[#111317] active:scale-[0.98]"
            >
              <span className={cn("grid h-9 w-9 place-items-center rounded-full", logged ? LIME : "bg-[#ecfccb]")}>
                {logged ? <Check className="h-4 w-4" strokeWidth={2.8} /> : <Flame className="h-4 w-4" />}
              </span>
              {logged ? "Meal logged · tap to undo" : "Log meal & save to history"}
            </button>
            <button
              type="button"
              onClick={() => addWater(0.5)}
              className="flex items-center gap-3 rounded-full bg-white py-2 pr-4 pl-2 text-xs font-extrabold text-[#111317] active:scale-[0.98]"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#ecfccb]">
                <Droplets className="h-4 w-4" />
              </span>
              Add 0.5L water · {waterLiters}L / 3.5L
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      key="list"
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: appleEase }}
      className="flex flex-col gap-3.5 px-3.5 pt-2.5 pb-5"
    >
      {/* Top Segmented Switcher: Diet Plan / History */}
      <div className="flex items-center justify-between gap-2 rounded-full border border-black/[0.06] bg-white/90 p-1 shadow-[0_6px_18px_-6px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-white/10 dark:bg-[#111317]/90">
        {(
          [
            { id: "plan", label: "Diet Plan", icon: Utensils },
            { id: "history", label: "History", icon: History },
          ] as const
        ).map((tab) => {
          const active = dietTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDietTab(tab.id)}
              className={cn(
                "relative flex-1 rounded-full py-2 text-xs font-extrabold tracking-tight transition active:scale-[0.98]",
                active ? "text-[#111317]" : "text-apex-muted hover:text-apex-heading"
              )}
            >
              {active && (
                <motion.span
                  layoutId="diet-section-tab"
                  transition={{ type: "spring", stiffness: 520, damping: 36 }}
                  className="absolute inset-0 rounded-full bg-[rgb(var(--apex-primary))] shadow-xs"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
                <Icon className="h-3.5 w-3.5" strokeWidth={2.3} />
                {tab.label}
                {tab.id === "history" && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-[1px] text-[9.5px] font-extrabold tabular-nums",
                      active
                        ? "bg-[#111317] text-[rgb(var(--apex-primary))]"
                        : "bg-black/[0.08] text-apex-heading dark:bg-white/15 dark:text-white"
                    )}
                  >
                    {historyLog.length}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {dietTab === "plan" ? (
          <motion.div
            key="diet-plan-tab"
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: appleEase }}
            className="flex flex-col gap-3.5"
          >
            {/* Hero: Lean Muscle Recomp Diet Plan Summary */}
            <section className="relative pt-9">
              <div className="absolute inset-x-0 top-0 flex h-24 items-start justify-between rounded-t-[32px] rounded-br-[32px] bg-[#111317] px-5 pt-3 text-white dark:bg-white/10">
                <span className="text-[10.5px] font-bold tracking-wider text-[rgb(var(--apex-primary))] uppercase">
                  Lean Muscle Recomp
                </span>
                <span className="text-[10px] font-semibold text-white/65">
                  Coach Meera Kapoor
                </span>
              </div>
              <div className="relative overflow-hidden rounded-[28px] rounded-tr-[60px] border border-black/[0.05] bg-[#ecfccb] p-4 shadow-xs dark:border-white/10 dark:bg-[#1b2112]">
                <span className="pointer-events-none absolute -top-8 right-12 h-20 w-20 rounded-full bg-[#111317] dark:bg-white/15" />
                <span className="pointer-events-none absolute -top-2 -right-5 h-16 w-16 rounded-full bg-[rgb(var(--apex-primary))]" />
                <span className="pointer-events-none absolute top-11 right-16 h-4 w-4 rounded-full bg-[#65a30d]" />

                <div className="relative z-10">
                  <p className="m-0 text-[11px] font-semibold text-apex-muted">
                    Daily Target · 2,450 kcal
                  </p>
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <h2 className="m-0 text-[22px] leading-tight font-extrabold tracking-tight text-apex-heading">
                      My Diet Plan
                    </h2>
                    <span className="rounded-full bg-[#111317] px-2.5 py-0.5 text-[10px] font-extrabold text-[rgb(var(--apex-primary))] tabular-nums">
                      {remainingKcal.toLocaleString()} kcal left
                    </span>
                  </div>

                  <div className="mt-3.5 flex items-center gap-3">
                    <div className="h-2.5 grow overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/10">
                      <motion.div
                        className={cn("h-full rounded-full", LIME)}
                        initial={{ width: 0 }}
                        animate={{ width: `${dietPct}%` }}
                        transition={{ duration: 0.75, ease: appleEase }}
                      />
                    </div>
                    <span className="shrink-0 text-[11px] font-extrabold text-apex-heading tabular-nums">
                      {loggedCount} / {DIET_PLANS.length} meals
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-[10.5px] font-bold text-apex-muted tabular-nums">
                    <span>Consumed: {consumedKcal.toLocaleString()} kcal</span>
                    <span>Water: {waterLiters}L / 3.5L</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Daily Macros Capsules + Interactive Breakdown Card */}
            <SectionTitle title="Daily Macros & Hydration" />
            <div className="-mt-1.5 grid grid-cols-4 gap-2">
              {stats.map(({ label, consumed, value, icon: Icon }) => {
                const active = selectedStat === label;
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedStat(label)}
                    className={cn(
                      "flex flex-col items-center gap-1.5 rounded-[26px] border px-1 pt-1.5 pb-3.5 transition active:scale-95",
                      active
                        ? "border-transparent bg-[#111317] shadow-sm dark:bg-white/15"
                        : "border-black/[0.06] bg-white/85 dark:border-white/10 dark:bg-[#111317]/90"
                    )}
                  >
                    <span
                      className={cn(
                        "grid aspect-square w-full max-w-11 place-items-center rounded-full",
                        active ? cn(LIME, "text-[#111317]") : "bg-black/[0.05] text-apex-heading dark:bg-white/10"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <strong
                      className={cn(
                        "text-[12.5px] font-extrabold tabular-nums",
                        active ? "text-white" : "text-apex-heading"
                      )}
                    >
                      {label === "Water" ? value : `${consumed}/${value}`}
                    </strong>
                    <span
                      className={cn(
                        "text-[10px] font-semibold",
                        active ? "text-white/65" : "text-apex-muted"
                      )}
                    >
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Selected Macro Detail Card */}
            <div className="rounded-[22px] border border-black/[0.06] bg-white/90 p-3.5 shadow-2xs dark:border-white/10 dark:bg-[#111317]/90">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="m-0 text-xs font-extrabold text-apex-heading">
                    {selectedStat} Intake Breakdown
                  </p>
                  <p className="m-0 mt-0.5 text-[11px] font-medium text-apex-muted">
                    {activeMacro.role}
                  </p>
                </div>
                {selectedStat === "Water" ? (
                  <button
                    type="button"
                    onClick={() => addWater(0.5)}
                    className="inline-flex items-center gap-1 rounded-full bg-[rgb(var(--apex-primary))] px-2.5 py-1 text-[10.5px] font-extrabold text-[#111317] active:scale-95"
                  >
                    <Plus className="h-3 w-3" strokeWidth={2.6} />
                    0.5 L
                  </button>
                ) : (
                  <span className="rounded-full bg-[#111317] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[rgb(var(--apex-primary))] tabular-nums">
                    {activeMacroPct}% hit
                  </span>
                )}
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/10">
                <motion.div
                  className={cn("h-full rounded-full", LIME)}
                  initial={false}
                  animate={{ width: `${activeMacroPct}%` }}
                  transition={{ duration: 0.45, ease: appleEase }}
                />
              </div>
              <p className="m-0 mt-2 text-[11px] font-medium text-apex-muted">
                <strong className="font-bold text-apex-heading">Key Sources:</strong> {activeMacro.sources}
              </p>
            </div>

            {/* Horizontal + Tap-to-Log Meal Cards */}
            <SectionTitle title="Today's Meal Schedule" subtitle="Tap a meal for ingredients & recipe" />
            <div className="-mx-3.5 -mt-1.5 flex snap-x scroll-px-3.5 gap-3 overflow-x-auto px-3.5 pb-1 [scrollbar-width:none]">
              {DIET_PLANS.map((item) => {
                const isDone = !!loggedMeals[item.id];
                return (
                  <div
                    key={item.id}
                    className="relative flex h-56 w-44 shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[28px] border border-black/[0.05] bg-[#ecfccb] p-3.5 text-left dark:border-white/10 dark:bg-[#1b2112]"
                  >
                    <span className="pointer-events-none absolute -top-6 right-2 h-20 w-20 rounded-full bg-[#111317] dark:bg-white/15" />
                    <span className="pointer-events-none absolute top-6 -right-5 h-16 w-16 rounded-full bg-[rgb(var(--apex-primary))]" />

                    <div className="relative z-10 flex items-start justify-between">
                      <button
                        type="button"
                        onClick={() => setOpenMeal(item)}
                        aria-label={`Inspect ${item.mealPlan}`}
                        className="h-14 w-14 overflow-hidden rounded-full border-2 border-white bg-[#0e1116] p-0 shadow-xs"
                      >
                        <img src={item.image} alt="" className="h-full w-full object-contain" />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleMeal(item)}
                        aria-label={isDone ? `Unlog ${item.mealPlan}` : `Log ${item.mealPlan}`}
                        className={cn(
                          "grid h-7 w-7 place-items-center rounded-full shadow-xs transition active:scale-90",
                          isDone
                            ? "bg-white text-[#111317]"
                            : "border border-white/40 bg-black/45 text-white"
                        )}
                      >
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setOpenMeal(item)}
                      className="relative z-10 flex flex-col items-start border-0 bg-transparent p-0 text-left"
                    >
                      <span className="line-clamp-2 text-[14.5px] leading-tight font-extrabold tracking-tight text-apex-heading">
                        {item.mealPlan}
                      </span>
                      <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-apex-muted">
                        <Clock className="h-2.5 w-2.5" />
                        {item.timing}
                      </span>
                      <div className="mt-1.5 flex w-full items-center justify-between text-[10px] font-extrabold text-apex-heading tabular-nums">
                        <span>{item.calories}</span>
                        <span className="rounded-full bg-black/[0.08] px-1.5 py-0.5 text-[9px] dark:bg-white/15">
                          {item.protein} P
                        </span>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Daily Supplement Stack & Coach Rules */}
            <SectionTitle title="Supplements & Protocol" />
            <div className="rounded-[24px] border border-black/[0.06] bg-white/90 p-3.5 shadow-2xs dark:border-white/10 dark:bg-[#111317]/90">
              <div className="grid grid-cols-2 gap-2">
                {SUPPLEMENTS.map((sup) => {
                  const taken = !!checkedSupplements[sup.id];
                  return (
                    <button
                      key={sup.id}
                      type="button"
                      onClick={() =>
                        setCheckedSupplements((prev) => ({ ...prev, [sup.id]: !prev[sup.id] }))
                      }
                      className={cn(
                        "flex items-center gap-2 rounded-2xl border p-2.5 text-left transition active:scale-95",
                        taken
                          ? "border-[#84cc16]/45 bg-[#f7fee7] dark:border-[#c5f135]/35 dark:bg-[#1a240e]/70"
                          : "border-black/[0.06] bg-[#f6f8fa] dark:border-white/10 dark:bg-white/[0.04]"
                      )}
                    >
                      <span
                        className={cn(
                          "grid h-7 w-7 shrink-0 place-items-center rounded-xl",
                          taken
                            ? "bg-[rgb(var(--apex-primary))] text-[#111317]"
                            : "bg-black/[0.06] text-apex-muted dark:bg-white/10"
                        )}
                      >
                        {taken ? <Check className="h-3.5 w-3.5" strokeWidth={2.8} /> : <Pill className="h-3.5 w-3.5" />}
                      </span>
                      <div className="min-w-0">
                        <p className="m-0 truncate text-[11px] font-extrabold text-apex-heading">
                          {sup.name}
                        </p>
                        <p className="m-0 truncate text-[9.5px] font-semibold text-apex-muted">
                          {sup.dose} · {sup.window}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="diet-history-tab"
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: appleEase }}
            className="flex flex-col gap-3.5"
          >
            {/* 7-Day Adherence & Calorie Trend Card */}
            <section className="rounded-[28px] border border-black/[0.06] bg-[#111317] p-4 text-white shadow-sm dark:border-white/10 dark:bg-[#161922]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="m-0 text-[10px] font-extrabold uppercase tracking-wider text-[rgb(var(--apex-primary))]">
                    7-Day Nutrition Adherence
                  </p>
                  <p className="m-0 mt-1 text-xl font-extrabold tracking-tight tabular-nums">
                    2,375 <span className="text-xs font-semibold text-white/60">kcal avg / day</span>
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[rgb(var(--apex-primary)/0.18)] px-2.5 py-1 text-[10.5px] font-extrabold text-[rgb(var(--apex-primary))]">
                  <CalendarDays className="h-3 w-3" />
                  6 / 7 On Target
                </span>
              </div>

              <div className="mt-4 grid grid-cols-7 gap-2">
                {WEEKLY_NUTRITION_TREND.map((item) => {
                  const pct = Math.min(100, Math.round((item.kcal / 2600) * 100));
                  return (
                    <div key={item.day} className="flex flex-col items-center gap-1.5">
                      <div className="flex h-16 w-full items-end justify-center rounded-xl bg-white/[0.06] p-1">
                        <div
                          className={cn(
                            "w-full rounded-lg transition-all",
                            item.hit ? LIME : "bg-white/30"
                          )}
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-white/70">{item.day}</span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Filterable Meal & Hydration History Log */}
            <div className="flex items-center justify-between gap-2 px-0.5">
              <h3 className="m-0 text-sm font-extrabold tracking-tight text-apex-heading">
                Meal & Water Log
              </h3>
              <div className="inline-flex items-center gap-1 rounded-full border border-black/[0.06] bg-white/85 p-0.5 dark:border-white/10 dark:bg-white/[0.06]">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "meal", label: "Meals" },
                    { id: "water", label: "Water" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setHistoryFilter(f.id)}
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[10.5px] font-bold transition",
                      historyFilter === f.id
                        ? "bg-[#111317] text-[rgb(var(--apex-primary))] dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
                        : "text-apex-muted"
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {groupedHistory.map((group) => (
                <div key={group.label} className="flex flex-col gap-2">
                  <p className="m-0 px-1 text-[10.5px] font-extrabold uppercase tracking-wider text-apex-muted">
                    {group.label}
                  </p>
                  {group.items.map((entry) => (
                    <article
                      key={entry.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-white/90 px-3.5 py-3 shadow-2xs dark:border-white/10 dark:bg-[#111317]/90"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={cn(
                            "grid h-9 w-9 shrink-0 place-items-center rounded-xl",
                            entry.kind === "water"
                              ? "bg-sky-500/15 text-sky-600 dark:text-sky-400"
                              : "bg-[#ecfccb] text-[#4d7c0f] dark:bg-[rgb(var(--apex-primary)/0.2)] dark:text-[rgb(var(--apex-primary))]"
                          )}
                        >
                          {entry.kind === "water" ? (
                            <Droplets className="h-4 w-4" />
                          ) : (
                            <Utensils className="h-4 w-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="m-0 truncate text-xs font-extrabold text-apex-heading">
                            {entry.title}
                          </p>
                          <p className="m-0 mt-0.5 truncate text-[10.5px] font-medium text-apex-muted">
                            {entry.timeLabel} · {entry.macroSummary}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="m-0 text-xs font-extrabold text-apex-heading tabular-nums">
                          {entry.caloriesLabel}
                        </p>
                        <span className="inline-block rounded-full bg-emerald-500/12 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                          {entry.status}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2 px-0.5">
      <h3 className="m-0 text-sm font-extrabold tracking-tight text-apex-heading">{title}</h3>
      {subtitle && (
        <span className="text-[10.5px] font-semibold text-apex-muted">{subtitle}</span>
      )}
    </div>
  );
}
