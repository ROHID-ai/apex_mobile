export interface WorkoutCatalogItem {
  id: string;
  title: string;
  image: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  duration: string;
  focus: string;
  description: string;
  exercises: string[];
  aliases: string[];
}

export const WORKOUT_CATALOG: WorkoutCatalogItem[] = [
  {
    id: "chest",
    title: "Chest",
    image: "/workouts/covers/chest.jpg",
    level: "Intermediate",
    duration: "45–60 min",
    focus: "Pectorals, anterior delts, triceps",
    description:
      "Build a stronger, fuller chest with pressing, dip, and fly movements. Targets upper, mid, and lower chest for balanced pushing power.",
    exercises: [
      "Bench press",
      "Incline dumbbell press",
      "Cable flyes",
      "Chest dips",
      "Push-ups",
      "Decline push-ups",
    ],
    aliases: ["chest", "pec", "push"],
  },
  {
    id: "back",
    title: "Back",
    image: "/workouts/covers/back.jpg",
    level: "Intermediate",
    duration: "50–65 min",
    focus: "Lats, rhomboids, rear delts, traps",
    description:
      "Develop width and thickness through vertical pulls, pull-ups, and heavy rows. Builds posture, pulling strength, and upper-body balance.",
    exercises: [
      "Lat pulldown",
      "Pull-ups",
      "Barbell row",
      "Seated cable row",
      "Face pulls",
      "Romanian deadlift",
    ],
    aliases: ["back", "lat", "pull"],
  },
  {
    id: "shoulder",
    title: "Shoulders",
    image: "/workouts/covers/shoulder.jpg",
    level: "Intermediate",
    duration: "40–55 min",
    focus: "Deltoids, rotator cuff stability",
    description:
      "Sculpt strong, mobile shoulders with overhead pressing, lateral raises, and rear-delt cable work while protecting joint health.",
    exercises: [
      "Overhead press",
      "Lateral raises",
      "Arnold press",
      "Face pulls",
      "Rear delt fly",
      "Upright cable pull",
    ],
    aliases: ["shoulder", "delt", "overhead"],
  },
  {
    id: "biceps",
    title: "Biceps",
    image: "/workouts/covers/biceps.jpg",
    level: "Beginner",
    duration: "35–45 min",
    focus: "Biceps brachii, brachialis",
    description:
      "Isolate the arms with barbell, preacher, incline, and hammer curl variations for peak contraction and dense arm development.",
    exercises: [
      "Barbell curl",
      "Preacher curls",
      "Incline dumbbell curl",
      "Hammer curls",
      "Cable curls",
      "Chin-ups",
    ],
    aliases: ["bicep", "biceps", "arm curl"],
  },
  {
    id: "triceps",
    title: "Triceps",
    image: "/workouts/covers/tricep-pushdown.jpg",
    level: "Intermediate",
    duration: "35–45 min",
    focus: "Long, lateral & medial tricep heads",
    description:
      "Pack on arm size and lockout power with rope pushdowns, parallel bar dips, and close-grip pressing.",
    exercises: [
      "Tricep rope pushdown",
      "Parallel bar dips",
      "Close-grip bench press",
      "Diamond push-ups",
      "Single-arm pushdown",
      "Bench dips",
    ],
    aliases: ["tricep", "triceps", "pushdown", "dips"],
  },
  {
    id: "forearm",
    title: "Forearms",
    image: "/workouts/covers/forearm.jpg",
    level: "Beginner",
    duration: "25–35 min",
    focus: "Forearm flexors, extensors, grip",
    description:
      "Improve grip strength and forearm endurance for heavier pulls and daily function with wrist curls, carries, and bar hangs.",
    exercises: [
      "Wrist curls",
      "Reverse wrist curls",
      "Farmer carries",
      "Dead hangs",
      "Hammer curls",
      "Plate pinch carries",
    ],
    aliases: ["forearm", "grip", "wrist"],
  },
  {
    id: "abs-core",
    title: "Abs & Core",
    image: "/workouts/covers/abs-core.jpg",
    level: "Beginner",
    duration: "30–40 min",
    focus: "Rectus abdominis, obliques, deep core",
    description:
      "Strengthen the entire core for stability, posture, and rotational control with planks, twists, and hanging raises.",
    exercises: [
      "Planks",
      "Russian twists",
      "Hanging leg raises",
      "Cable crunches",
      "Pallof press",
      "Bicycle crunches",
    ],
    aliases: ["abs", "core", "abdominal"],
  },
  {
    id: "leg",
    title: "Legs",
    image: "/workouts/covers/leg.jpg",
    level: "Advanced",
    duration: "55–70 min",
    focus: "Quads, hamstrings, adductors",
    description:
      "A complete lower-body session for strength and hypertrophy combining squats, leg press, hinge patterns, and lunges.",
    exercises: [
      "Back squat",
      "Leg press",
      "Romanian deadlift",
      "Walking lunges",
      "Bulgarian split squat",
      "Goblet squat",
    ],
    aliases: ["leg", "legs", "quad", "hamstring"],
  },
  {
    id: "glutes",
    title: "Glutes",
    image: "/workouts/covers/glutes.jpg",
    level: "Intermediate",
    duration: "40–55 min",
    focus: "Glute max, medius, hip extension",
    description:
      "Activate and grow the glutes with hip thrusts, Romanian deadlifts, split squats, and unilateral step work.",
    exercises: [
      "Hip thrust",
      "Romanian deadlift",
      "Bulgarian split squat",
      "Walking lunges",
      "Glute bridge",
      "Cable kickbacks",
    ],
    aliases: ["glute", "glutes", "hip"],
  },
  {
    id: "calves",
    title: "Calves",
    image: "/workouts/covers/calves.jpg",
    level: "Beginner",
    duration: "20–30 min",
    focus: "Gastrocnemius, soleus",
    description:
      "Target both standing and seated calf raises plus explosive plyometrics for lower-leg definition and ankle stability.",
    exercises: [
      "Standing calf raise",
      "Seated calf raise",
      "Single-leg calf raise",
      "Step-up calf drive",
      "Jump rope",
      "Farmer toe walks",
    ],
    aliases: ["calf", "calves"],
  },
  {
    id: "lower-back",
    title: "Lower Back",
    image: "/workouts/covers/lower-back.jpg",
    level: "Beginner",
    duration: "30–40 min",
    focus: "Erector spinae, spinal stability",
    description:
      "Build a resilient lower back with controlled hinge work, extensions, and anti-rotation bracing drills.",
    exercises: [
      "Back extensions",
      "Romanian deadlift",
      "Good mornings",
      "Bird dogs",
      "Superman holds",
      "Seated cable row",
    ],
    aliases: ["lower back", "erector", "spine"],
  },
  {
    id: "cardio",
    title: "Cardio",
    image: "/workouts/covers/cardio.jpg",
    level: "Beginner",
    duration: "25–45 min",
    focus: "Heart rate, endurance, fat burn",
    description:
      "Boost cardiovascular fitness with treadmill sprints, rowing erg intervals, stair climbs, and conditioning finishers.",
    exercises: [
      "Treadmill intervals",
      "Rowing",
      "Stair climber",
      "Battle ropes",
      "Jump rope",
      "Russian twists",
    ],
    aliases: ["cardio", "hiit", "endurance", "conditioning"],
  },
];

export function findWorkoutCatalogItem(query?: string | null): WorkoutCatalogItem | undefined {
  if (!query) return undefined;
  const q = query.toLowerCase();
  return WORKOUT_CATALOG.find(
    (item) => item.title.toLowerCase().includes(q) || item.aliases.some((alias) => q.includes(alias))
  );
}

export function getLocalIsoDay(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function nextSeededRandom(seedRef: { state: number }): number {
  let t = (seedRef.state += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/**
 * Deterministically shuffles the workout catalog for a given calendar day so
 * every day rotates to a fresh training split while remaining stable all day.
 */
export function getDailyShuffledCatalog(date: Date = new Date()): WorkoutCatalogItem[] {
  const copy = [...WORKOUT_CATALOG];
  const seedRef = { state: hashSeed(`apex-daily-workout:${getLocalIsoDay(date)}`) };
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextSeededRandom(seedRef) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getDailyWorkout(date: Date = new Date(), shuffleStep = 0): WorkoutCatalogItem {
  const pool = getDailyShuffledCatalog(date);
  const idx = ((shuffleStep % pool.length) + pool.length) % pool.length;
  return pool[idx];
}
