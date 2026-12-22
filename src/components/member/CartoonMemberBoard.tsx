"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Clock,
  Crown,
  Flame,
  QrCode,
  Sparkles,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import {
  SCOREBOARD_PEERS,
  computeMonitoredScore,
  type AttendanceRecord,
  type MemberProfileData,
} from "@/data/memberData";
import { cn } from "@/lib/cn";

interface CartoonMemberBoardProps {
  profile: MemberProfileData;
  attendance: AttendanceRecord[];
  activeSessionStart: number | null;
  nowTick: number;
  streakDays: number;
  onOpenScanner: () => void;
}

type BoardFilterTab = "all" | "live" | "weekly";
type HeroDesignId = "volt" | "cyber" | "gold";

const HERO_DESIGNS: Record<
  HeroDesignId,
  {
    label: string;
    primaryHex: string;
    secondaryHex: string;
    cardBg: string;
    filterCss: string;
  }
> = {
  volt: {
    label: "Volt",
    primaryHex: "#a3e635",
    secondaryHex: "#22c55e",
    cardBg: "from-[#141a14] via-[#0d1116] to-[#121c13]",
    filterCss: "drop-shadow(0 0 18px rgba(163, 230, 53, 0.28))",
  },
  cyber: {
    label: "Cyber",
    primaryHex: "#38bdf8",
    secondaryHex: "#2563eb",
    cardBg: "from-[#11192a] via-[#0c101b] to-[#101827]",
    filterCss: "drop-shadow(0 0 18px rgba(56, 189, 248, 0.32))",
  },
  gold: {
    label: "Gold",
    primaryHex: "#facc15",
    secondaryHex: "#f97316",
    cardBg: "from-[#1f1a10] via-[#101218] to-[#1c160d]",
    filterCss: "drop-shadow(0 0 18px rgba(250, 204, 21, 0.32))",
  },
};

function formatClockTime(iso: string | number) {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function formatElapsedHms(totalSeconds: number) {
  const sec = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const remSec = sec % 60;
  return [hrs, mins, remSec].map((v) => String(v).padStart(2, "0")).join(":");
}

function formatHoursMins(totalMinutes: number) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}

/** Richly shaded Pixar/Duolingo-style cartoon portrait for podium & scoreboard */
function CartoonPortrait({
  variant,
  accentHex,
  isLive,
  size = "md",
}: {
  variant: "you" | "bolt" | "cat" | "cap" | "star" | "crown";
  accentHex: string;
  isLive?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const reduceMotion = useReducedMotion();
  const uid = `cp-${variant}-${size}`;

  const skinMap: Record<typeof variant, { base: string; shade: string }> = {
    you: { base: "#ffd79a", shade: "#f3b365" },
    crown: { base: "#ffe0bd", shade: "#f4bc84" },
    bolt: { base: "#f8c997", shade: "#df9e5d" },
    star: { base: "#ffdcb8", shade: "#f1b17a" },
    cap: { base: "#f6c38d", shade: "#d99757" },
    cat: { base: "#ffe2b8", shade: "#f0b675" },
  };
  const skin = skinMap[variant];

  const sizeCls =
    size === "lg" ? "h-16 w-16" : size === "md" ? "h-12 w-12" : "h-10 w-10";

  return (
    <motion.div
      animate={
        reduceMotion || !isLive
          ? undefined
          : { y: [0, -2.5, 0], rotate: [-1.2, 1.2, -1.2] }
      }
      transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
      className={cn(
        "relative shrink-0 overflow-hidden rounded-full border-2 shadow-[0_3px_0_rgba(17,19,23,0.9)]",
        sizeCls,
        isLive ? "border-[rgb(var(--apex-primary))]" : "border-[#111317] dark:border-white/30"
      )}
      style={{
        background: `radial-gradient(circle at 28% 22%, #ffffff 0%, ${accentHex} 78%, #0f172a 140%)`,
      }}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-skin`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skin.base} />
            <stop offset="100%" stopColor={skin.shade} />
          </linearGradient>
          <linearGradient id={`${uid}-jersey`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={variant === "you" ? "#1e222a" : "#252b38"} />
            <stop offset="100%" stopColor="#0b0d12" />
          </linearGradient>
        </defs>

        {/* Jersey & Collar */}
        <path
          d="M10 64C10 49.5 20 43.5 32 43.5C44 43.5 54 49.5 54 64Z"
          fill={`url(#${uid}-jersey)`}
          stroke="#111317"
          strokeWidth="2"
        />
        <path
          d="M24 44.5C27 48.5 37 48.5 40 44.5"
          fill="none"
          stroke={accentHex}
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Neck */}
        <rect x="27" y="38" width="10" height="8" rx="4" fill={skin.shade} />

        {/* Ears */}
        <circle cx="17.5" cy="31" r="3.6" fill={skin.shade} stroke="#111317" strokeWidth="1.6" />
        <circle cx="46.5" cy="31" r="3.6" fill={skin.shade} stroke="#111317" strokeWidth="1.6" />

        {/* Sculpted Cartoon Head */}
        <rect
          x="18"
          y="15"
          width="28"
          height="27"
          rx="13.5"
          fill={`url(#${uid}-skin)`}
          stroke="#111317"
          strokeWidth="2"
        />

        {/* Character Hair / Headgear */}
        {variant === "you" && (
          <>
            <path
              d="M17 26C16.5 14.5 24 9.5 33 10C41 10.5 47 16 46.5 25.5C43 20 38 18 32 18C25.5 18 20.5 20 17 26Z"
              fill="#111317"
              stroke="#111317"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <rect
              x="16.5"
              y="19.5"
              width="31"
              height="5.2"
              rx="2.6"
              fill="rgb(var(--apex-primary))"
              stroke="#111317"
              strokeWidth="1.6"
            />
            <path d="M22 21.3H34" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
          </>
        )}

        {variant === "crown" && (
          <>
            <path
              d="M17 25C17 15 24 11 32 11C40 11 47 15 47 25C43 20 37 19 32 19C26 19 21 20.5 17 25Z"
              fill="#3b1d12"
            />
            <path
              d="M21 16L23.5 7.5L29 12L32 6L35 12L40.5 7.5L43 16Z"
              fill="#facc15"
              stroke="#111317"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          </>
        )}

        {variant === "bolt" && (
          <>
            <path
              d="M17 25C17 14.5 23 10 32 10C41 10 47 15 47 25C44 20 39 18 32 18C25 18 20 20 17 25Z"
              fill="#0f172a"
            />
            <rect x="20" y="25" width="10.5" height="6.5" rx="2.5" fill="#111317" stroke="#38bdf8" strokeWidth="1.3" />
            <rect x="33.5" y="25" width="10.5" height="6.5" rx="2.5" fill="#111317" stroke="#38bdf8" strokeWidth="1.3" />
            <line x1="30.5" y1="27.5" x2="33.5" y2="27.5" stroke="#111317" strokeWidth="1.6" />
          </>
        )}

        {variant === "star" && (
          <>
            <path
              d="M16.5 27C16 14 23 9.5 32 9.5C41 9.5 48 14 47.5 27C44.5 21 39 18.5 32 18.5C25 18.5 19.5 21 16.5 27Z"
              fill="#9d174d"
            />
            <circle cx="42.5" cy="18.5" r="3" fill="#fde047" stroke="#111317" strokeWidth="1.4" />
          </>
        )}

        {variant === "cap" && (
          <path
            d="M16.5 22.5C17.5 13.5 24 10 32.5 10C40.5 10 46.5 14 47.5 22.5H52.5C52.5 24.8 49.5 25 46.5 25H16.5V22.5Z"
            fill="#6d28d9"
            stroke="#111317"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        )}

        {variant !== "bolt" && (
          <>
            <path d="M22.5 24.2C24 23 26.5 23 27.8 24.2" stroke="#111317" strokeWidth="1.6" strokeLinecap="round" fill="none" />
            <path d="M36.2 24.2C37.5 23 40 23 41.5 24.2" stroke="#111317" strokeWidth="1.6" strokeLinecap="round" fill="none" />
            <ellipse cx="25.5" cy="28.5" rx="2.4" ry="2.7" fill="#111317" />
            <ellipse cx="38.5" cy="28.5" rx="2.4" ry="2.7" fill="#111317" />
            <circle cx="26.3" cy="27.5" r="0.9" fill="#ffffff" />
            <circle cx="39.3" cy="27.5" r="0.9" fill="#ffffff" />
          </>
        )}

        <ellipse cx="21.5" cy="33" rx="2.6" ry="1.4" fill="#fb7185" opacity="0.5" />
        <ellipse cx="42.5" cy="33" rx="2.6" ry="1.4" fill="#fb7185" opacity="0.5" />
        <path
          d="M27 35C29 37.8 35 37.8 37 35"
          fill="none"
          stroke="#111317"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </motion.div>
  );
}

/** Animated Athlete Illustration Stage using board-athlete.png with 3 switchable FX designs */
function CartoonAthleteHero({
  isCheckedIn,
  designId,
  onCycleDesign,
}: {
  isCheckedIn: boolean;
  designId: HeroDesignId;
  onCycleDesign: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const design = HERO_DESIGNS[designId];

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onCycleDesign}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onCycleDesign();
        }
      }}
      aria-label={`Switch athlete visual design (current: ${design.label})`}
      className="relative flex h-[172px] w-[144px] shrink-0 cursor-pointer items-end justify-center select-none"
    >
      {/* Dynamic Radial Spotlight Aura */}
      <motion.div
        key={`aura-${designId}`}
        aria-hidden="true"
        initial={reduceMotion ? false : { scale: 0.75, opacity: 0.2 }}
        animate={
          reduceMotion
            ? { opacity: 0.55 }
            : {
                scale: isCheckedIn ? [0.95, 1.14, 0.95] : [0.96, 1.06, 0.96],
                opacity: [0.45, 0.8, 0.45],
              }
        }
        transition={{ duration: isCheckedIn ? 1.5 : 2.6, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-x-2 bottom-4 h-32 rounded-full blur-2xl"
        style={{
          background: `radial-gradient(circle, ${design.primaryHex}88 0%, ${design.secondaryHex}33 52%, transparent 74%)`,
        }}
      />

      {/* Rotating Dual HUD Energy Rings Behind Athlete */}
      {!reduceMotion && (
        <motion.svg
          viewBox="0 0 144 144"
          className="pointer-events-none absolute bottom-3 h-36 w-36 opacity-75"
          aria-hidden="true"
        >
          <motion.circle
            cx="72"
            cy="72"
            r="64"
            fill="none"
            stroke={design.primaryHex}
            strokeOpacity="0.45"
            strokeWidth="1.6"
            strokeDasharray="28 18 8 18"
            strokeLinecap="round"
            animate={{ rotate: 360 }}
            transition={{ duration: isCheckedIn ? 5.5 : 9, repeat: Infinity, ease: "linear" }}
            style={{ originX: "72px", originY: "72px" }}
          />
          <motion.circle
            cx="72"
            cy="72"
            r="52"
            fill="none"
            stroke={design.secondaryHex}
            strokeOpacity="0.38"
            strokeWidth="1.3"
            strokeDasharray="18 46"
            strokeLinecap="round"
            animate={{ rotate: -360 }}
            transition={{ duration: isCheckedIn ? 4.2 : 7, repeat: Infinity, ease: "linear" }}
            style={{ originX: "72px", originY: "72px" }}
          />
        </motion.svg>
      )}

      {/* Design Mode Pill (Top Left) + Status Bubble (Top Right) */}
      <motion.div
        animate={reduceMotion ? undefined : { y: [0, -2.5, 0] }}
        transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-0 right-0 z-20 inline-flex items-center gap-1 rounded-full border border-white/25 px-2.5 py-0.5 text-[9px] font-black tracking-wide uppercase shadow-md backdrop-blur-md"
        style={{ backgroundColor: design.primaryHex, color: "#111317" }}
      >
        <Sparkles className="h-2.5 w-2.5" strokeWidth={2.6} />
        {isCheckedIn ? "Beast Mode" : `${design.label} FX`}
      </motion.div>

      {/* Orbiting Floating Energy Sparks */}
      {!reduceMotion && (
        <>
          <motion.span
            aria-hidden="true"
            animate={{ y: [0, -14, 0], opacity: [0.3, 1, 0.3], scale: [0.8, 1.25, 0.8] }}
            transition={{ duration: isCheckedIn ? 1.2 : 2, repeat: Infinity }}
            style={{ backgroundColor: design.primaryHex, boxShadow: `0 0 8px ${design.primaryHex}` }}
            className="pointer-events-none absolute top-14 left-2 z-20 h-1.5 w-1.5 rounded-full"
          />
          <motion.span
            aria-hidden="true"
            animate={{ y: [0, -12, 0], opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: isCheckedIn ? 1.4 : 2.3, delay: 0.45, repeat: Infinity }}
            style={{ backgroundColor: design.secondaryHex, boxShadow: `0 0 8px ${design.secondaryHex}` }}
            className="pointer-events-none absolute top-11 right-2 z-20 h-1.5 w-1.5 rounded-full"
          />
        </>
      )}

      {/* Pulsing Energy Floor Ring under Sneakers */}
      <motion.div
        aria-hidden="true"
        animate={reduceMotion ? undefined : { scaleX: [0.9, 1.1, 0.9], opacity: [0.35, 0.8, 0.35] }}
        transition={{ duration: isCheckedIn ? 1.1 : 2.2, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute bottom-1 h-4 w-28 rounded-full border"
        style={{
          borderColor: design.primaryHex,
          boxShadow: `0 0 14px ${design.primaryHex}66`,
        }}
      />

      {/* Animated Athlete Cutout Image */}
      <motion.div
        key={`athlete-${designId}`}
        initial={reduceMotion ? false : { scale: 0.9, opacity: 0.6 }}
        animate={
          reduceMotion
            ? { scale: 1, opacity: 1 }
            : {
                opacity: 1,
                y: isCheckedIn ? [0, -5, 0] : [0, -3, 0],
                scale: isCheckedIn ? [1, 1.03, 1] : [1, 1.015, 1],
                rotate: isCheckedIn ? [-1.2, 1.2, -1.2] : [-0.5, 0.5, -0.5],
              }
        }
        transition={{
          duration: isCheckedIn ? 1.1 : 2.4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="relative z-10 h-[154px] w-[124px] overflow-hidden"
        style={{
          filter: design.filterCss,
          WebkitMaskImage:
            "radial-gradient(ellipse 88% 94% at 50% 52%, #000 66%, transparent 100%)",
          maskImage:
            "radial-gradient(ellipse 88% 94% at 50% 52%, #000 66%, transparent 100%)",
        }}
      >
        <img
          src="/member/board-athlete.png"
          alt="Apex athlete lifting dumbbells"
          draggable={false}
          className="h-full w-full object-contain object-bottom"
        />

        {/* Sweeping Specular Rim Glint */}
        {!reduceMotion && (
          <motion.span
            aria-hidden="true"
            animate={{ x: ["-130%", "220%"] }}
            transition={{
              duration: 1.35,
              repeat: Infinity,
              repeatDelay: isCheckedIn ? 1.4 : 2.8,
              ease: "easeInOut",
            }}
            className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
          />
        )}
      </motion.div>
    </div>
  );
}

export default function CartoonMemberBoard({
  profile,
  attendance,
  activeSessionStart,
  nowTick,
  streakDays,
  onOpenScanner,
}: CartoonMemberBoardProps) {
  const reduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<BoardFilterTab>("all");
  const [heroDesign, setHeroDesign] = useState<HeroDesignId>("volt");
  const activeHeroDesign = HERO_DESIGNS[heroDesign];
  const cycleHeroDesign = () => {
    setHeroDesign((curr) => (curr === "volt" ? "cyber" : curr === "cyber" ? "gold" : "volt"));
  };
  const [highFives, setHighFives] = useState<Record<string, number>>({
    "peer-priya": 12,
    "peer-devansh": 8,
    "peer-ananya": 9,
    "peer-kabir": 4,
    "you-member": 11,
  });
  const [burstId, setBurstId] = useState<{ id: string; key: number } | null>(null);

  const isCheckedIn = activeSessionStart !== null;

  const liveElapsedSeconds = useMemo(() => {
    if (!activeSessionStart) return null;
    return Math.max(0, Math.floor((nowTick - activeSessionStart) / 1000));
  }, [activeSessionStart, nowTick]);

  const liveSessionRec = useMemo(
    () => (isCheckedIn ? attendance.find((a) => !a.checkOutIso) ?? null : null),
    [attendance, isCheckedIn]
  );

  const { score: yourScore, totalMinutes: yourMinutes, visitsCount } = useMemo(
    () => computeMonitoredScore(attendance, streakDays, liveElapsedSeconds),
    [attendance, streakDays, liveElapsedSeconds]
  );

  const sessionGoalSeconds = 60 * 60;
  const sessionProgressPct = useMemo(() => {
    if (liveElapsedSeconds === null) {
      return Math.min(100, Math.round(((attendance[0]?.durationMinutes ?? 45) / 60) * 100));
    }
    return Math.min(100, Math.max(4, Math.round((liveElapsedSeconds / sessionGoalSeconds) * 100)));
  }, [liveElapsedSeconds, attendance, sessionGoalSeconds]);

  const liveSessionPts =
    liveElapsedSeconds !== null ? 100 + Math.floor(liveElapsedSeconds / 15) : 0;

  const yourWeeklyXp = useMemo(
    () => 840 + streakDays * 65 + (liveElapsedSeconds !== null ? 120 + Math.floor(liveElapsedSeconds / 10) : 0),
    [streakDays, liveElapsedSeconds]
  );

  const allEntries = useMemo(() => {
    const yourStatus = isCheckedIn
      ? `Live · ${formatElapsedHms(liveElapsedSeconds ?? 0)}`
      : `Checked in ${visitsCount}×`;

    const entries = [
      ...SCOREBOARD_PEERS.map((p) => ({
        id: p.id,
        name: p.name,
        variant: p.avatarVariant as "you" | "bolt" | "cat" | "cap" | "star" | "crown",
        accentHex: p.accentHex,
        score: p.baseScore,
        weeklyXp: p.weeklyXp,
        monitoredMinutes: p.monitoredMinutes,
        streakDays: p.streakDays,
        statusLabel: p.statusLabel,
        inGym: p.inGym,
        badgeLabel: p.badgeLabel,
        specialty: p.specialty,
        isYou: false,
      })),
      {
        id: "you-member",
        name: profile.name,
        variant: "you" as const,
        accentHex: "#a3e635",
        score: yourScore,
        weeklyXp: yourWeeklyXp,
        monitoredMinutes: yourMinutes,
        streakDays,
        statusLabel: yourStatus,
        inGym: isCheckedIn,
        badgeLabel: isCheckedIn ? "🔥 Live Training" : "⚡ Pro Athlete",
        specialty: "Upper Push & Recomp",
        isYou: true,
      },
    ];

    return entries.sort((a, b) => b.score - a.score);
  }, [
    isCheckedIn,
    liveElapsedSeconds,
    visitsCount,
    profile.name,
    yourScore,
    yourWeeklyXp,
    yourMinutes,
    streakDays,
  ]);

  const filteredEntries = useMemo(() => {
    if (activeTab === "live") {
      return allEntries.filter((e) => e.inGym);
    }
    if (activeTab === "weekly") {
      return [...allEntries].sort((a, b) => b.weeklyXp - a.weeklyXp);
    }
    return allEntries;
  }, [allEntries, activeTab]);

  const topScore = allEntries[0]?.score || 1;
  const activeTopMetric =
    activeTab === "weekly"
      ? filteredEntries[0]?.weeklyXp || 1
      : filteredEntries[0]?.score || 1;
  const yourRank = allEntries.findIndex((e) => e.isYou) + 1;
  const level = Math.max(1, Math.floor(yourScore / 300));
  const pointsToFirst = Math.max(0, topScore - yourScore);

  const podiumOrder = [
    allEntries[1], // #2 Left
    allEntries[0], // #1 Center
    allEntries[2], // #3 Right
  ].filter(Boolean);

  const sendHighFive = (id: string) => {
    setHighFives((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    setBurstId((prev) => ({ id, key: (prev?.key ?? 0) + 1 }));
  };

  return (
    <div className="member-dash flex flex-col gap-3.5 px-3.5 pt-2.5 pb-6">
      {/* ── Hero Cartoon Arena Monitor Card (NO Check-Out UI) ── */}
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className={cn(
          "relative overflow-hidden rounded-[26px] border-2 border-[#111317] bg-gradient-to-br p-4 text-white shadow-[0_6px_0_#111317] transition-colors duration-500 dark:border-white/20 dark:shadow-[0_6px_0_rgba(0,0,0,0.9)]",
          activeHeroDesign.cardBg
        )}
      >
        {/* Subtle Halftone Comic Pattern + Ambient Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
            backgroundSize: "14px 14px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -left-10 h-44 w-44 rounded-full opacity-35 blur-2xl"
          style={{
            background: `radial-gradient(circle, ${activeHeroDesign.primaryHex}, transparent 70%)`,
          }}
        />

        {/* Top League Strip + 3 Switchable Visual Design Pills */}
        <div className="relative z-10 mb-2 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-2.5 py-0.5 text-[9.5px] font-extrabold tracking-wider text-white/85 uppercase">
            <Crown className="h-3 w-3 text-[#facc15]" />
            Platinum League
          </span>
          <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] p-0.5">
            {(["volt", "cyber", "gold"] as const).map((id) => {
              const d = HERO_DESIGNS[id];
              const isOn = heroDesign === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setHeroDesign(id)}
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[9px] font-extrabold transition",
                    isOn ? "text-[#111317] shadow-xs" : "text-white/65 hover:text-white"
                  )}
                  style={isOn ? { backgroundColor: d.primaryHex } : undefined}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-2">
          <CartoonAthleteHero
            isCheckedIn={isCheckedIn}
            designId={heroDesign}
            onCycleDesign={cycleHeroDesign}
          />

          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border border-[#111317] px-2.5 py-0.5 text-[9.5px] font-black tracking-wider uppercase",
                  isCheckedIn
                    ? "bg-[rgb(var(--apex-primary))] text-[#111317]"
                    : "bg-white/15 text-white"
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    isCheckedIn ? "animate-ping bg-[#111317]" : "bg-[#22c55e]"
                  )}
                />
                {isCheckedIn ? "Live Check-In" : "Arena Ready"}
              </span>

              <span className="rounded-full bg-white/12 px-2.5 py-0.5 text-[10px] font-extrabold text-[rgb(var(--apex-primary))] tabular-nums">
                {isCheckedIn ? `+${liveSessionPts} XP` : `Lvl ${level}`}
              </span>
            </div>

            <div>
              <p className="m-0 text-[10px] font-semibold tracking-wider text-white/55 uppercase">
                {isCheckedIn ? "Active Session Timer" : "Total Monitored Time"}
              </p>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <Timer className="h-4 w-4 shrink-0 text-[rgb(var(--apex-primary))]" strokeWidth={2.4} />
                <strong className="font-mono text-[24px] leading-none font-black tracking-tight tabular-nums">
                  {isCheckedIn && liveElapsedSeconds !== null
                    ? formatElapsedHms(liveElapsedSeconds)
                    : formatHoursMins(yourMinutes)}
                </strong>
              </div>
            </div>

            {/* Check-In Timestamp Pill */}
            <div className="flex items-center justify-between rounded-xl border border-white/15 bg-white/[0.07] px-2.5 py-1.5 text-[10.5px]">
              <span className="inline-flex items-center gap-1.5 truncate font-semibold text-white/80">
                <Clock className="h-3 w-3 shrink-0 text-[rgb(var(--apex-primary))]" />
                {isCheckedIn && liveSessionRec
                  ? `Checked in ${formatClockTime(liveSessionRec.checkInIso)}`
                  : activeSessionStart
                    ? `Checked in ${formatClockTime(activeSessionStart)}`
                    : "Tap QR to start"}
              </span>
              <span className="shrink-0 font-extrabold text-[rgb(var(--apex-primary))] tabular-nums">
                #{yourRank}
              </span>
            </div>
          </div>
        </div>

        {/* Session Progress & Check-In Trigger */}
        <div className="relative z-10 mt-3 rounded-2xl border border-white/15 bg-white/[0.06] p-3 backdrop-blur-md">
          <div className="mb-1.5 flex items-center justify-between text-[10.5px] font-bold">
            <span className="text-white/80">
              {isCheckedIn ? "Session Goal Progress" : "Daily 60m Session Target"}
            </span>
            <span className="text-[rgb(var(--apex-primary))] tabular-nums">
              {sessionProgressPct}%
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full border border-white/15 bg-black/40">
            <motion.div
              className="h-full rounded-full"
              style={{
                background:
                  "repeating-linear-gradient(45deg, rgb(var(--apex-primary)), rgb(var(--apex-primary)) 8px, #bef264 8px, #bef264 16px)",
              }}
              initial={false}
              animate={{ width: `${sessionProgressPct}%` }}
              transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 180, damping: 24 }}
            />
          </div>

          {!isCheckedIn && (
            <button
              type="button"
              onClick={onOpenScanner}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border-2 border-[#111317] bg-[rgb(var(--apex-primary))] py-2.5 text-[12px] font-black text-[#111317] shadow-[0_3px_0_#111317] transition active:translate-y-0.5 active:shadow-none"
            >
              <QrCode className="h-4 w-4" strokeWidth={2.5} />
              Scan QR to Check In
            </button>
          )}
        </div>
      </motion.section>

      {/* ── Cartoon 3-Stat Comic Pill Ribbon ── */}
      <div className="grid grid-cols-3 gap-2">
        {[
          {
            label: "Club Rank",
            value: `#${yourRank}`,
            icon: Trophy,
            bg: "bg-[#fef9c3] dark:bg-[#241f0b]",
            iconBg: "bg-[#facc15] text-[#111317]",
          },
          {
            label: "Total XP",
            value: yourScore.toLocaleString("en-IN"),
            icon: Zap,
            bg: "bg-[#f7fee7] dark:bg-[#131d0b]",
            iconBg: "bg-[rgb(var(--apex-primary))] text-[#111317]",
          },
          {
            label: "Streak",
            value: `${streakDays} Days`,
            icon: Flame,
            bg: "bg-[#ffedd5] dark:bg-[#24140a]",
            iconBg: "bg-[#fb923c] text-[#111317]",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className={cn(
                "flex flex-col items-center justify-center rounded-2xl border-2 border-[#111317] px-2 py-2.5 text-center shadow-[0_3px_0_#111317] dark:border-white/20 dark:shadow-[0_3px_0_rgba(0,0,0,0.85)]",
                stat.bg
              )}
            >
              <span className={cn("grid h-7 w-7 place-items-center rounded-xl border-2 border-[#111317]", stat.iconBg)}>
                <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>
              <strong className="mt-1.5 text-[14px] leading-tight font-black tabular-nums">
                {stat.value}
              </strong>
              <span className="text-[9.5px] font-bold opacity-70">{stat.label}</span>
            </div>
          );
        })}
      </div>

      {/* ── 3D Cartoon Championship Top-3 Podium Stage ── */}
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.35 }}
        className="relative overflow-hidden rounded-[26px] border-2 border-[#111317] bg-gradient-to-b from-[#1a2030] via-[#121622] to-[#0a0d14] p-4 pb-0 text-white shadow-[0_6px_0_#111317] dark:border-white/20 dark:shadow-[0_6px_0_rgba(0,0,0,0.9)]"
      >
        {/* Center Stadium Spotlight & Sunburst Rays */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-1/2 h-48 w-64 -translate-x-1/2 rounded-full opacity-35 blur-2xl"
          style={{
            background: "radial-gradient(circle, rgba(250, 204, 21, 0.55) 0%, transparent 72%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "repeating-conic-gradient(from 0deg at 50% 42%, #ffffff 0deg 10deg, transparent 10deg 28deg)",
          }}
        />

        {/* Floating Cartoon Sparkles */}
        <motion.span
          aria-hidden="true"
          animate={reduceMotion ? undefined : { y: [0, -5, 0], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.2, repeat: Infinity }}
          className="pointer-events-none absolute top-14 left-5 text-xs"
        >
          ✨
        </motion.span>
        <motion.span
          aria-hidden="true"
          animate={reduceMotion ? undefined : { y: [0, -6, 0], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.6, repeat: Infinity, delay: 0.5 }}
          className="pointer-events-none absolute top-16 right-6 text-xs"
        >
          ⚡
        </motion.span>

        <div className="relative z-10 mb-3 flex items-center justify-between">
          <div>
            <h3 className="m-0 text-[15px] font-black tracking-tight text-white">
              Championship Podium
            </h3>
            <p className="m-0 text-[10.5px] font-medium text-white/60">
              Top 3 Apex athletes right now
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#facc15]/40 bg-[#facc15]/15 px-2.5 py-0.5 text-[10px] font-extrabold text-[#fde047]">
            <Crown className="h-3 w-3" />
            Live Arena
          </span>
        </div>

        <div className="relative z-10 grid grid-cols-3 items-end gap-2 pt-3">
          {podiumOrder.map((entry) => {
            const rank = allEntries.findIndex((e) => e.id === entry.id) + 1;
            const isFirst = rank === 1;
            const pedestalHeight = isFirst ? "h-[92px]" : rank === 2 ? "h-[68px]" : "h-[54px]";
            const pedestalFace = isFirst
              ? "from-[#fde047] via-[#facc15] to-[#eab308]"
              : rank === 2
                ? "from-[#f1f5f9] via-[#cbd5e1] to-[#94a3b8]"
                : "from-[#fed7aa] via-[#fb923c] to-[#ea580c]";
            const medal = isFirst ? "🥇" : rank === 2 ? "🥈" : "🥉";

            return (
              <motion.div
                key={entry.id}
                layout={!reduceMotion}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className="flex flex-col items-center text-center"
              >
                {isFirst && (
                  <motion.span
                    animate={reduceMotion ? undefined : { y: [0, -5, 0], rotate: [-5, 5, -5] }}
                    transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
                    className="mb-1 text-lg leading-none drop-shadow-[0_2px_6px_rgba(250,204,21,0.7)]"
                    aria-hidden="true"
                  >
                    👑
                  </motion.span>
                )}

                <CartoonPortrait
                  variant={entry.variant}
                  accentHex={entry.accentHex}
                  isLive={entry.inGym}
                  size={isFirst ? "lg" : "md"}
                />

                <div className="mt-1.5 flex max-w-full items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2 py-0.5 backdrop-blur-md">
                  <span className="truncate text-[10.5px] font-extrabold text-white">
                    {entry.name.split(" ")[0]}
                  </span>
                  {entry.isYou && (
                    <span className="rounded-full bg-[rgb(var(--apex-primary))] px-1.5 text-[8px] font-black text-[#111317] uppercase">
                      You
                    </span>
                  )}
                </div>

                {/* 3D Beveled Cartoon Pedestal */}
                <div
                  className={cn(
                    "relative mt-2 flex w-full flex-col items-center justify-center overflow-hidden rounded-t-[18px] border-2 border-b-0 border-[#111317] bg-gradient-to-b text-[#111317] shadow-[inset_0_3px_0_rgba(255,255,255,0.65)]",
                    pedestalHeight,
                    pedestalFace
                  )}
                >
                  <div className="flex items-center gap-1 text-[14px] font-black leading-none">
                    <span>{medal}</span>
                    <span>#{rank}</span>
                  </div>
                  <span className="mt-1 rounded-full bg-[#111317]/15 px-2 py-0.5 font-mono text-[9.5px] font-black tabular-nums">
                    {entry.score.toLocaleString("en-IN")} XP
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* ── Interactive Cartoon Score Board with Tabs & High-Fives ── */}
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14, duration: 0.35 }}
        className="rounded-[26px] border-2 border-[#111317] bg-white p-3.5 text-[#111317] shadow-[0_6px_0_#111317] dark:border-white/20 dark:bg-[#0d1016] dark:text-white dark:shadow-[0_6px_0_rgba(0,0,0,0.9)]"
      >
        {/* Header + Motivational Gap Pill */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h3 className="m-0 text-[15px] font-black tracking-tight">Score Board</h3>
            <p className="m-0 text-[10.5px] font-semibold text-[var(--md-muted)]">
              {pointsToFirst === 0
                ? "👑 You lead the Apex club!"
                : `${pointsToFirst.toLocaleString("en-IN")} XP behind #1`}
            </p>
          </div>
          <span className="rounded-full border-2 border-[#111317] bg-[rgb(var(--apex-primary))] px-2.5 py-0.5 text-[10px] font-black text-[#111317] tabular-nums shadow-[0_2px_0_#111317]">
            {filteredEntries.length} {activeTab === "live" ? "Live" : "Ranked"}
          </span>
        </div>

        {/* Animated Segmented Category Filter */}
        <div
          role="tablist"
          aria-label="Leaderboard view"
          className="mb-3 grid grid-cols-3 gap-1 rounded-2xl border-2 border-[#111317] bg-[#f1f5f9] p-1 dark:border-white/15 dark:bg-white/[0.06]"
        >
          {(
            [
              { id: "all", label: "All Club" },
              { id: "live", label: "In Gym Now" },
              { id: "weekly", label: "Weekly XP" },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative rounded-xl py-1.5 text-[11px] font-extrabold transition-colors",
                  active
                    ? "text-[#111317]"
                    : "text-black/60 hover:text-[#111317] dark:text-white/65 dark:hover:text-white"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="board-filter-pill"
                    transition={{ type: "spring", stiffness: 460, damping: 30 }}
                    className="absolute inset-0 rounded-xl border-2 border-[#111317] bg-[rgb(var(--apex-primary))] shadow-[0_2px_0_#111317]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Member Rows */}
        {filteredEntries.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-black/15 py-7 text-center dark:border-white/15">
            <p className="m-0 text-sm font-extrabold">No members live on the floor right now</p>
            <p className="m-0 mt-1 text-[11px] text-[var(--md-muted)]">
              Scan QR at the gate to go live first!
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {filteredEntries.map((entry, index) => {
              const rank = index + 1;
              const metricValue = activeTab === "weekly" ? entry.weeklyXp : entry.score;
              const barPct = Math.max(18, Math.round((metricValue / activeTopMetric) * 100));
              const isBursting = burstId?.id === entry.id;

              return (
                <motion.div
                  key={entry.id}
                  layout={!reduceMotion}
                  transition={{ type: "spring", stiffness: 340, damping: 30 }}
                  className={cn(
                    "relative flex items-center gap-2.5 rounded-2xl border-2 p-2.5 transition-colors",
                    entry.isYou
                      ? "border-[#111317] bg-[#f7fee7] shadow-[0_3px_0_#111317] dark:border-[rgb(var(--apex-primary))] dark:bg-[rgb(var(--apex-primary)/0.15)]"
                      : "border-black/[0.08] bg-[#f8fafc] dark:border-white/10 dark:bg-white/[0.04]"
                  )}
                >
                  {/* Comic Rank Medal */}
                  <span
                    className={cn(
                      "grid h-7 w-7 shrink-0 place-items-center rounded-xl border-2 border-[#111317] text-[10.5px] font-black tabular-nums shadow-[0_2px_0_#111317]",
                      rank === 1
                        ? "bg-[#fde047] text-[#111317]"
                        : rank === 2
                          ? "bg-[#e2e8f0] text-[#111317]"
                          : rank === 3
                            ? "bg-[#fdba74] text-[#111317]"
                            : "bg-white text-[#111317] dark:bg-white/15 dark:text-white"
                    )}
                  >
                    {rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : `#${rank}`}
                  </span>

                  <CartoonPortrait
                    variant={entry.variant}
                    accentHex={entry.accentHex}
                    isLive={entry.inGym}
                    size="sm"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-[12.5px] font-black tracking-tight">
                        {entry.name}
                      </span>
                      {entry.isYou && (
                        <span className="rounded-md bg-[#111317] px-1.5 py-[1px] text-[8.5px] font-black text-[rgb(var(--apex-primary))] uppercase">
                          You
                        </span>
                      )}
                      <span className="ml-auto shrink-0 font-mono text-[12px] font-black tabular-nums">
                        {metricValue.toLocaleString("en-IN")}
                      </span>
                    </div>

                    {/* Comic Specialty Sticker & Live Status */}
                    <div className="mt-0.5 flex items-center justify-between gap-2 text-[9.5px] font-bold">
                      <span className="truncate text-black/65 dark:text-white/70">
                        {entry.badgeLabel}
                      </span>
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1",
                          entry.inGym
                            ? "text-[#15803d] dark:text-[rgb(var(--apex-primary))]"
                            : "text-[var(--md-muted)]"
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            entry.inGym ? "animate-pulse bg-[#22c55e]" : "bg-current opacity-40"
                          )}
                        />
                        {entry.statusLabel}
                      </span>
                    </div>

                    {/* Glossy Striped XP Bar + Interactive High-Five */}
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full border border-black/15 bg-black/[0.07] dark:border-white/15 dark:bg-white/10">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${barPct}%`,
                            background: entry.isYou
                              ? "repeating-linear-gradient(45deg, rgb(var(--apex-primary)), rgb(var(--apex-primary)) 6px, #84cc16 6px, #84cc16 12px)"
                              : entry.accentHex,
                          }}
                        />
                      </div>

                      <motion.button
                        type="button"
                        whileTap={reduceMotion ? undefined : { scale: 0.85, rotate: -10 }}
                        onClick={() => sendHighFive(entry.id)}
                        aria-label={`Send high five to ${entry.name}`}
                        className="relative inline-flex shrink-0 items-center gap-1 rounded-full border border-black/15 bg-white px-2 py-0.5 text-[9.5px] font-extrabold text-[#111317] shadow-2xs transition hover:bg-black/5 dark:border-white/15 dark:bg-white/10 dark:text-white"
                      >
                        <span>🙌</span>
                        <span className="tabular-nums">{highFives[entry.id] ?? 0}</span>
                        <AnimatePresence>
                          {!reduceMotion && isBursting && (
                            <motion.span
                              key={`hf-${burstId.key}`}
                              initial={{ y: 0, opacity: 1, scale: 0.8 }}
                              animate={{ y: -18, opacity: 0, scale: 1.25 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.5 }}
                              className="pointer-events-none absolute -top-3 right-1 text-[10px] font-black text-[#16a34a] dark:text-[rgb(var(--apex-primary))]"
                            >
                              +1
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.section>
    </div>
  );
}
