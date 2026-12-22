"use client";

import { cn } from "@/lib/cn";

interface ExerciseVisualSpec {
  image: string;
  tag: string;
  target: string;
  flipX?: boolean;
  scale?: number;
  bgGlow: string;
}

const EXERCISE_VISUALS: Record<string, ExerciseVisualSpec> = {
  // Chest
  "bench press": {
    image: "/workouts/covers/flat-bench.jpg",
    tag: "Flat Barbell",
    target: "Mid Pectorals",
    scale: 1.06,
    bgGlow: "radial-gradient(circle at 50% 42%, rgba(197,241,53,0.22), transparent 60%)",
  },
  "incline dumbbell press": {
    image: "/workouts/covers/chest.jpg",
    tag: "45° Incline",
    target: "Upper Chest",
    flipX: true,
    bgGlow: "radial-gradient(circle at 55% 40%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "cable flyes": {
    image: "/workouts/covers/cable-fly.jpg",
    tag: "Butterfly Fly",
    target: "Inner Chest Squeeze",
    bgGlow: "radial-gradient(circle at 50% 48%, rgba(197,241,53,0.22), transparent 60%)",
  },
  "chest dips": {
    image: "/workouts/covers/chest-dips.jpg",
    tag: "Parallel Bars",
    target: "Lower Chest & Triceps",
    bgGlow: "radial-gradient(circle at 50% 46%, rgba(197,241,53,0.2), transparent 62%)",
  },
  "push-ups": {
    image: "/workouts/covers/push-ups.jpg",
    tag: "Chest & Core",
    target: "Bodyweight Press",
    bgGlow: "radial-gradient(circle at 50% 58%, rgba(197,241,53,0.18), transparent 60%)",
  },
  "decline push-ups": {
    image: "/workouts/covers/push-ups.jpg",
    tag: "Elevated Feet",
    target: "Upper Chest Drive",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 58%, rgba(197,241,53,0.18), transparent 60%)",
  },

  // Back
  "lat pulldown": {
    image: "/workouts/covers/back.jpg",
    tag: "Wide Pulldown",
    target: "Outer Lats",
    bgGlow: "radial-gradient(circle at 50% 35%, rgba(197,241,53,0.2), transparent 62%)",
  },
  "pull-ups": {
    image: "/workouts/covers/pull-ups.jpg",
    tag: "Overhand Bar",
    target: "Lat Width & Upper Back",
    bgGlow: "radial-gradient(circle at 50% 38%, rgba(197,241,53,0.22), transparent 62%)",
  },
  "barbell row": {
    image: "/workouts/covers/romanian-deadlift.jpg",
    tag: "Bent Barbell",
    target: "Mid Back Density",
    bgGlow: "radial-gradient(circle at 48% 58%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "seated cable row": {
    image: "/workouts/covers/seated-row.jpg",
    tag: "V-Grip Pull",
    target: "Rhomboids & Lats",
    bgGlow: "radial-gradient(circle at 48% 55%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "face pulls": {
    image: "/workouts/covers/face-pulls.jpg",
    tag: "High Rope",
    target: "Rear Delts & Traps",
    bgGlow: "radial-gradient(circle at 52% 45%, rgba(197,241,53,0.2), transparent 62%)",
  },

  // Shoulders
  "overhead press": {
    image: "/workouts/covers/overhead-press.jpg",
    tag: "Vertical Press",
    target: "Anterior Delts",
    bgGlow: "radial-gradient(circle at 50% 35%, rgba(197,241,53,0.22), transparent 62%)",
  },
  "lateral raises": {
    image: "/workouts/covers/shoulder.jpg",
    tag: "Side Wing",
    target: "Lateral Delts",
    bgGlow: "radial-gradient(circle at 50% 48%, rgba(197,241,53,0.22), transparent 62%)",
  },
  "arnold press": {
    image: "/workouts/covers/overhead-press.jpg",
    tag: "Rotational Press",
    target: "Full Shoulder Cap",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 42%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "rear delt fly": {
    image: "/workouts/covers/face-pulls.jpg",
    tag: "Rear Cable Pull",
    target: "Posterior Delts",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 52%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "upright cable pull": {
    image: "/workouts/covers/shoulder.jpg",
    tag: "Shoulder & Trap",
    target: "Medial Delts",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 46%, rgba(197,241,53,0.18), transparent 62%)",
  },

  // Biceps
  "barbell curl": {
    image: "/workouts/covers/biceps.jpg",
    tag: "Strict Curl",
    target: "Biceps Peak",
    bgGlow: "radial-gradient(circle at 50% 50%, rgba(197,241,53,0.2), transparent 62%)",
  },
  "preacher curls": {
    image: "/workouts/covers/preacher-curl.jpg",
    tag: "Preacher Bench",
    target: "Short Head Bicep",
    bgGlow: "radial-gradient(circle at 50% 48%, rgba(197,241,53,0.2), transparent 62%)",
  },
  "incline dumbbell curl": {
    image: "/workouts/covers/hammer-curl.jpg",
    tag: "Stretched Curl",
    target: "Long Head Bicep",
    scale: 1.05,
    bgGlow: "radial-gradient(circle at 50% 48%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "hammer curls": {
    image: "/workouts/covers/hammer-curl.jpg",
    tag: "Neutral Grip",
    target: "Brachialis & Arm",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 50%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "cable curls": {
    image: "/workouts/covers/preacher-curl.jpg",
    tag: "Constant Tension",
    target: "Bicep Contraction",
    flipX: true,
    bgGlow: "radial-gradient(circle at 52% 54%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "chin-ups": {
    image: "/workouts/covers/pull-ups.jpg",
    tag: "Underhand Bar",
    target: "Biceps & Lower Lats",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 40%, rgba(197,241,53,0.18), transparent 62%)",
  },

  // Triceps
  "tricep rope pushdown": {
    image: "/workouts/covers/tricep-pushdown.jpg",
    tag: "Cable Rope",
    target: "Lateral Tricep Head",
    bgGlow: "radial-gradient(circle at 50% 46%, rgba(197,241,53,0.22), transparent 62%)",
  },
  "parallel bar dips": {
    image: "/workouts/covers/chest-dips.jpg",
    tag: "Upright Dip",
    target: "All 3 Tricep Heads",
    bgGlow: "radial-gradient(circle at 50% 46%, rgba(197,241,53,0.2), transparent 62%)",
  },
  "close-grip bench press": {
    image: "/workouts/covers/flat-bench.jpg",
    tag: "Narrow Grip",
    target: "Heavy Tricep Lockout",
    bgGlow: "radial-gradient(circle at 50% 42%, rgba(197,241,53,0.2), transparent 62%)",
  },
  "diamond push-ups": {
    image: "/workouts/covers/push-ups.jpg",
    tag: "Close Hand",
    target: "Medial Tricep Head",
    bgGlow: "radial-gradient(circle at 50% 58%, rgba(197,241,53,0.18), transparent 60%)",
  },
  "single-arm pushdown": {
    image: "/workouts/covers/tricep-pushdown.jpg",
    tag: "Unilateral Cable",
    target: "Tricep Isolation",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 46%, rgba(197,241,53,0.2), transparent 62%)",
  },
  "bench dips": {
    image: "/workouts/covers/chest-dips.jpg",
    tag: "Controlled Tempo",
    target: "Tricep Burnout",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 50%, rgba(197,241,53,0.18), transparent 62%)",
  },

  // Forearms
  "wrist curls": {
    image: "/workouts/covers/forearm.jpg",
    tag: "Flexor Focus",
    target: "Inner Forearms",
    bgGlow: "radial-gradient(circle at 50% 58%, rgba(197,241,53,0.2), transparent 62%)",
  },
  "reverse wrist curls": {
    image: "/workouts/covers/forearm.jpg",
    tag: "Overhand Curl",
    target: "Extensor Forearms",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 56%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "farmer carries": {
    image: "/workouts/covers/grip-carry.jpg",
    tag: "Heavy Walk",
    target: "Grip & Traps",
    bgGlow: "radial-gradient(circle at 50% 58%, rgba(197,241,53,0.2), transparent 62%)",
  },
  "dead hangs": {
    image: "/workouts/covers/pull-ups.jpg",
    tag: "Bar Hang",
    target: "Grip & Decompression",
    bgGlow: "radial-gradient(circle at 50% 36%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "plate pinch carries": {
    image: "/workouts/covers/grip-carry.jpg",
    tag: "Pinch Grip",
    target: "Thumb & Forearm",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 58%, rgba(197,241,53,0.18), transparent 62%)",
  },

  // Abs & Core
  planks: {
    image: "/workouts/covers/abs-core.jpg",
    tag: "Isometric Hold",
    target: "Deep Transverse Core",
    bgGlow: "radial-gradient(circle at 50% 60%, rgba(197,241,53,0.2), transparent 62%)",
  },
  "russian twists": {
    image: "/workouts/covers/russian-twist.jpg",
    tag: "Seated Rotation",
    target: "Obliques & Core",
    bgGlow: "radial-gradient(circle at 50% 55%, rgba(197,241,53,0.22), transparent 62%)",
  },
  "cable crunches": {
    image: "/workouts/covers/abs-core.jpg",
    tag: "Core Crunch",
    target: "Upper Abs",
    flipX: true,
    bgGlow: "radial-gradient(circle at 52% 48%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "hanging leg raises": {
    image: "/workouts/covers/hanging-leg-raise.jpg",
    tag: "Bar Tuck",
    target: "Lower Abs",
    bgGlow: "radial-gradient(circle at 50% 45%, rgba(197,241,53,0.22), transparent 62%)",
  },
  "pallof press": {
    image: "/workouts/covers/cable-fly.jpg",
    tag: "Anti-Rotation",
    target: "Obliques & Core",
    flipX: true,
    bgGlow: "radial-gradient(circle at 48% 50%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "bicycle crunches": {
    image: "/workouts/covers/russian-twist.jpg",
    tag: "Alternating Twist",
    target: "Upper & Lower Abs",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 56%, rgba(197,241,53,0.18), transparent 62%)",
  },

  // Legs
  "back squat": {
    image: "/workouts/covers/leg.jpg",
    tag: "Barbell Squat",
    target: "Quads & Glutes",
    bgGlow: "radial-gradient(circle at 50% 56%, rgba(197,241,53,0.22), transparent 62%)",
  },
  "romanian deadlift": {
    image: "/workouts/covers/romanian-deadlift.jpg",
    tag: "Hip Hinge",
    target: "Hamstrings & Posterior",
    bgGlow: "radial-gradient(circle at 50% 56%, rgba(197,241,53,0.22), transparent 62%)",
  },
  "leg press": {
    image: "/workouts/covers/leg-press.jpg",
    tag: "45° Sled",
    target: "Quad Drive",
    bgGlow: "radial-gradient(circle at 52% 55%, rgba(197,241,53,0.22), transparent 62%)",
  },
  "walking lunges": {
    image: "/workouts/covers/lunges.jpg",
    tag: "Split Stride",
    target: "Quads & Balance",
    bgGlow: "radial-gradient(circle at 50% 60%, rgba(197,241,53,0.2), transparent 62%)",
  },
  "goblet squat": {
    image: "/workouts/covers/leg.jpg",
    tag: "Front Loaded",
    target: "Deep Quad Squat",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 56%, rgba(197,241,53,0.18), transparent 62%)",
  },

  // Glutes
  "hip thrust": {
    image: "/workouts/covers/glutes.jpg",
    tag: "Bench Thrust",
    target: "Glute Max Power",
    bgGlow: "radial-gradient(circle at 52% 60%, rgba(197,241,53,0.22), transparent 62%)",
  },
  "bulgarian split squat": {
    image: "/workouts/covers/lunges.jpg",
    tag: "Rear Elevated",
    target: "Unilateral Glutes",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 58%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "cable kickbacks": {
    image: "/workouts/covers/glutes.jpg",
    tag: "Glute Extension",
    target: "Upper Glutes",
    flipX: true,
    bgGlow: "radial-gradient(circle at 48% 60%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "glute bridge": {
    image: "/workouts/covers/glutes.jpg",
    tag: "Floor Bridge",
    target: "Posterior Hip",
    bgGlow: "radial-gradient(circle at 50% 65%, rgba(197,241,53,0.2), transparent 62%)",
  },

  // Calves
  "standing calf raise": {
    image: "/workouts/covers/calves.jpg",
    tag: "Step Raise",
    target: "Gastrocnemius",
    bgGlow: "radial-gradient(circle at 50% 68%, rgba(197,241,53,0.22), transparent 62%)",
  },
  "seated calf raise": {
    image: "/workouts/covers/stair-climber.jpg",
    tag: "Knee Loaded",
    target: "Soleus",
    bgGlow: "radial-gradient(circle at 50% 64%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "single-leg calf raise": {
    image: "/workouts/covers/calves.jpg",
    tag: "Single Balance",
    target: "Ankle & Calf",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 65%, rgba(197,241,53,0.2), transparent 62%)",
  },
  "step-up calf drive": {
    image: "/workouts/covers/stair-climber.jpg",
    tag: "Explosive Step",
    target: "Calf Power",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 64%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "jump rope": {
    image: "/workouts/covers/cardio.jpg",
    tag: "Explosive Skip",
    target: "Calves & Conditioning",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 52%, rgba(197,241,53,0.22), transparent 60%)",
  },
  "farmer toe walks": {
    image: "/workouts/covers/grip-carry.jpg",
    tag: "Loaded Tiptoe",
    target: "Calves & Grip",
    bgGlow: "radial-gradient(circle at 50% 62%, rgba(197,241,53,0.18), transparent 62%)",
  },

  // Lower Back
  "back extensions": {
    image: "/workouts/covers/lower-back.jpg",
    tag: "Hyperextension",
    target: "Spinal Erectors",
    bgGlow: "radial-gradient(circle at 52% 54%, rgba(197,241,53,0.2), transparent 62%)",
  },
  "bird dogs": {
    image: "/workouts/covers/lower-back.jpg",
    tag: "Balance Reach",
    target: "Lumbar Stability",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 62%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "superman holds": {
    image: "/workouts/covers/back.jpg",
    tag: "Posterior Arch",
    target: "Lower Back Endurance",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 58%, rgba(197,241,53,0.18), transparent 62%)",
  },
  "good mornings": {
    image: "/workouts/covers/romanian-deadlift.jpg",
    tag: "Bar Hinge",
    target: "Lower Back & Hams",
    flipX: true,
    bgGlow: "radial-gradient(circle at 50% 52%, rgba(197,241,53,0.2), transparent 62%)",
  },

  // Cardio
  "treadmill intervals": {
    image: "/workouts/covers/cardio.jpg",
    tag: "HIIT Sprint",
    target: "Cardio Pace",
    bgGlow: "radial-gradient(circle at 52% 52%, rgba(197,241,53,0.24), transparent 60%)",
  },
  rowing: {
    image: "/workouts/covers/rowing-erg.jpg",
    tag: "Erg Drive",
    target: "Full Body Cardio",
    bgGlow: "radial-gradient(circle at 50% 55%, rgba(197,241,53,0.22), transparent 60%)",
  },
  "battle ropes": {
    image: "/workouts/covers/forearm.jpg",
    tag: "Wave Slams",
    target: "Conditioning & Arms",
    bgGlow: "radial-gradient(circle at 55% 55%, rgba(197,241,53,0.24), transparent 60%)",
  },
  "stair climber": {
    image: "/workouts/covers/stair-climber.jpg",
    tag: "Step Climb",
    target: "Stamina & Glutes",
    bgGlow: "radial-gradient(circle at 50% 52%, rgba(197,241,53,0.22), transparent 60%)",
  },
};

export function getExerciseMeta(name: string): ExerciseVisualSpec {
  return (
    EXERCISE_VISUALS[name.toLowerCase()] ?? {
      image: "/workouts/covers/chest.jpg",
      tag: "Strength Set",
      target: "Controlled Reps",
      bgGlow: "radial-gradient(circle at 50% 50%, rgba(197,241,53,0.2), transparent 62%)",
    }
  );
}

export default function ExerciseCartoonVisual({
  exerciseName,
  size = "hero",
  className,
}: {
  exerciseName: string;
  size?: "thumb" | "hero";
  fast?: boolean;
  className?: string;
}) {
  const spec = getExerciseMeta(exerciseName);
  const isThumb = size === "thumb";

  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-[#0e1116]",
        className
      )}
      style={{ backgroundImage: spec.bgGlow }}
    >
      <div className={cn("flex h-full w-full items-center justify-center", spec.flipX && "-scale-x-100")}>
        <img
          src={spec.image}
          alt={exerciseName}
          className={cn(
            "h-full w-full object-contain object-center",
            isThumb ? "scale-[1.12]" : "max-h-[16.2rem]"
          )}
        />
      </div>
    </div>
  );
}
