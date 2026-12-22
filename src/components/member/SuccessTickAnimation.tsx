"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";

const silkEase = [0.22, 1, 0.36, 1] as const;

// 10 crisp radial spark streaks (firework rays)
const SPARK_RAYS = [
  { angle: 12, dist: 62, length: 14, color: "#C5F135" },
  { angle: 48, dist: 68, length: 12, color: "#F5C443" },
  { angle: 84, dist: 64, length: 15, color: "#34d399" },
  { angle: 120, dist: 66, length: 13, color: "#38BDF8" },
  { angle: 156, dist: 62, length: 14, color: "#C5F135" },
  { angle: 192, dist: 64, length: 13, color: "#F5C443" },
  { angle: 228, dist: 68, length: 15, color: "#34d399" },
  { angle: 264, dist: 64, length: 12, color: "#0044FF" },
  { angle: 300, dist: 66, length: 14, color: "#FB7185" },
  { angle: 336, dist: 62, length: 13, color: "#C5F135" },
];

// Google Pay / Apple Pay style cheer confetti ribbons & dots
const CHEER_CONFETTI = [
  { angle: -78, dist: 84, drop: 18, w: 9, h: 4, rot: 210, color: "#F5C443", shape: "ribbon" as const },
  { angle: -52, dist: 90, drop: 22, w: 7, h: 7, rot: 140, color: "#0044FF", shape: "dot" as const },
  { angle: -24, dist: 86, drop: 20, w: 10, h: 4.5, rot: 260, color: "#FB7185", shape: "ribbon" as const },
  { angle: 8, dist: 88, drop: 26, w: 6.5, h: 6.5, rot: 180, color: "#C5F135", shape: "dot" as const },
  { angle: 34, dist: 82, drop: 24, w: 9, h: 4, rot: 310, color: "#38BDF8", shape: "ribbon" as const },
  { angle: 145, dist: 82, drop: 24, w: 9, h: 4, rot: -240, color: "#F5C443", shape: "ribbon" as const },
  { angle: 172, dist: 88, drop: 24, w: 6.5, h: 6.5, rot: -150, color: "#34d399", shape: "dot" as const },
  { angle: 204, dist: 86, drop: 20, w: 10, h: 4.5, rot: -290, color: "#FB7185", shape: "ribbon" as const },
  { angle: 232, dist: 90, drop: 18, w: 7, h: 7, rot: -180, color: "#0044FF", shape: "dot" as const },
  { angle: 256, dist: 84, drop: 16, w: 9, h: 4, rot: 220, color: "#C5F135", shape: "ribbon" as const },
];

// 4-point star sparkles
const STAR_SPARKLES = [
  { angle: -40, dist: 72, size: 13, color: "#F5C443", delay: 0.16 },
  { angle: -135, dist: 74, size: 12, color: "#C5F135", delay: 0.22 },
  { angle: 22, dist: 70, size: 11, color: "#38BDF8", delay: 0.25 },
  { angle: 158, dist: 72, size: 12, color: "#FB7185", delay: 0.2 },
];

export function SuccessTickAnimation({
  size = "lg",
  className,
}: {
  size?: "md" | "lg";
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const isMd = size === "md";
  const boxSize = isMd ? "h-24 w-24" : "h-28 w-28";
  const scaleRatio = isMd ? 0.84 : 1;

  return (
    <div className={cn("relative grid place-items-center select-none", boxSize, className)}>
      {/* Ambient Google / Apple celebratory aura */}
      {!reduceMotion && (
        <motion.span
          aria-hidden="true"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: [0.5, 1.45, 1.2], opacity: [0, 0.55, 0.28] }}
          transition={{ duration: 0.9, ease: silkEase }}
          className="pointer-events-none absolute -inset-4 rounded-full blur-xl"
          style={{
            background:
              "radial-gradient(circle, rgba(34,197,94,0.45) 0%, rgba(197,241,53,0.28) 52%, transparent 74%)",
          }}
        />
      )}

      {/* Triple Concentric Google Pay Ripple Rings */}
      {!reduceMotion && (
        <>
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.65, opacity: 0.78 }}
            animate={{ scale: 2.15, opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#22c55e]/60"
          />
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.7, opacity: 0.62 }}
            animate={{ scale: 1.85, opacity: 0 }}
            transition={{ duration: 0.86, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 rounded-full border border-[#C5F135]/75"
          />
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.78, opacity: 0.55 }}
            animate={{ scale: 1.62, opacity: 0 }}
            transition={{ duration: 0.76, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 rounded-full bg-[#22c55e]/20"
          />
        </>
      )}

      {/* Crisp Firework Spark Rays */}
      {!reduceMotion &&
        SPARK_RAYS.map((ray, idx) => {
          const rad = (ray.angle * Math.PI) / 180;
          const x1 = Math.cos(rad) * 34 * scaleRatio;
          const y1 = Math.sin(rad) * 34 * scaleRatio;
          const x2 = Math.cos(rad) * ray.dist * scaleRatio;
          const y2 = Math.sin(rad) * ray.dist * scaleRatio;
          return (
            <motion.span
              key={`ray-${ray.angle}`}
              aria-hidden="true"
              initial={{ x: x1, y: y1, scaleX: 0.2, opacity: 0 }}
              animate={{
                x: [x1, x2 * 0.88, x2],
                y: [y1, y2 * 0.88, y2],
                scaleX: [0.3, 1.2, 0.15],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 0.62,
                delay: 0.14 + (idx % 3) * 0.03,
                ease: silkEase,
              }}
              style={{
                width: ray.length * scaleRatio,
                height: 2.5,
                rotate: `${ray.angle}deg`,
                backgroundColor: ray.color,
              }}
              className="pointer-events-none absolute rounded-full"
            />
          );
        })}

      {/* Cheer Confetti Ribbons & Dots (with slight gravity arc) */}
      {!reduceMotion &&
        CHEER_CONFETTI.map((c, idx) => {
          const rad = (c.angle * Math.PI) / 180;
          const tx = Math.cos(rad) * c.dist * scaleRatio;
          const ty = Math.sin(rad) * c.dist * scaleRatio;
          return (
            <motion.span
              key={`cheer-${idx}`}
              aria-hidden="true"
              initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 0 }}
              animate={{
                x: [0, tx * 0.85, tx * 1.04],
                y: [0, ty * 0.9, ty + c.drop * scaleRatio],
                scale: [0, 1.15, 0.75, 0],
                rotate: [0, c.rot],
                opacity: [0, 1, 0.95, 0],
              }}
              transition={{
                duration: 0.95,
                delay: 0.18 + (idx % 4) * 0.035,
                ease: silkEase,
              }}
              style={{
                width: c.w * scaleRatio,
                height: c.h * scaleRatio,
                backgroundColor: c.color,
              }}
              className={cn(
                "pointer-events-none absolute",
                c.shape === "dot" ? "rounded-full" : "rounded-[2px]"
              )}
            />
          );
        })}

      {/* 4-Point Cheer Star Sparkles */}
      {!reduceMotion &&
        STAR_SPARKLES.map((star, idx) => {
          const rad = (star.angle * Math.PI) / 180;
          const tx = Math.cos(rad) * star.dist * scaleRatio;
          const ty = Math.sin(rad) * star.dist * scaleRatio;
          return (
            <motion.svg
              key={`star-${idx}`}
              viewBox="0 0 24 24"
              aria-hidden="true"
              initial={{ x: 0, y: 0, scale: 0, rotate: -30, opacity: 0 }}
              animate={{
                x: [0, tx],
                y: [0, ty],
                scale: [0, 1.25, 0],
                rotate: [-30, 45],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 0.78,
                delay: star.delay,
                ease: silkEase,
              }}
              style={{ width: star.size, height: star.size }}
              className="pointer-events-none absolute"
            >
              <path
                d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4Z"
                fill={star.color}
              />
            </motion.svg>
          );
        })}

      {/* Main Apple / Google Pay Disc + Animated Ring + Specular Glint + Tick */}
      <motion.div
        initial={reduceMotion ? false : { scale: 0.42, opacity: 0 }}
        animate={{ scale: [0.42, 1.1, 0.97, 1], opacity: 1 }}
        transition={{
          duration: reduceMotion ? 0.15 : 0.52,
          times: [0, 0.58, 0.82, 1],
          ease: silkEase,
        }}
        className="relative grid h-full w-full place-items-center overflow-hidden rounded-full shadow-[0_16px_40px_-6px_rgba(34,197,94,0.58),inset_0_2px_4px_rgba(255,255,255,0.35)]"
        style={{
          background: "linear-gradient(145deg, #34d399 0%, #22c55e 46%, #15803d 100%)",
        }}
      >
        {/* Apple Pay style diagonal specular light glint */}
        {!reduceMotion && (
          <motion.span
            aria-hidden="true"
            initial={{ x: "-140%" }}
            animate={{ x: "230%" }}
            transition={{ duration: 0.72, delay: 0.28, ease: silkEase }}
            className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent"
          />
        )}

        <svg viewBox="0 0 100 100" className="relative z-10 h-full w-full" aria-hidden="true">
          {/* Precision Outer Ring Draw */}
          <motion.circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="rgba(255,255,255,0.48)"
            strokeWidth="3.5"
            strokeLinecap="round"
            initial={{ pathLength: reduceMotion ? 1 : 0, rotate: -90 }}
            animate={{ pathLength: 1, rotate: -90 }}
            transition={{ duration: 0.42, ease: silkEase }}
            style={{ transformOrigin: "50% 50%" }}
          />
          {/* Signature Google Pay / Apple Pay Animated Checkmark */}
          <motion.path
            d="M29.5 51.5 L43.5 65.5 L71 35.5"
            fill="none"
            stroke="#ffffff"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: reduceMotion ? 1 : 0, opacity: reduceMotion ? 1 : 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              pathLength: { delay: reduceMotion ? 0 : 0.2, duration: 0.36, ease: silkEase },
              opacity: { delay: reduceMotion ? 0 : 0.18, duration: 0.08 },
            }}
          />
        </svg>
      </motion.div>
    </div>
  );
}

const SMOKE_PUFFS = [
  { x: -16, y: 18, r: 10, delay: 0.26 },
  { x: -28, y: 26, r: 13, delay: 0.3 },
  { x: -38, y: 34, r: 11, delay: 0.34 },
  { x: -22, y: 32, r: 9, delay: 0.38 },
  { x: -46, y: 28, r: 8, delay: 0.42 },
];

export function RocketSuccessTickAnimation({
  size = "md",
  className,
}: {
  size?: "md" | "lg";
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const isMd = size === "md";
  const boxSize = isMd ? "h-28 w-28" : "h-32 w-32";
  const scaleRatio = isMd ? 0.92 : 1;

  return (
    <div className={cn("relative grid place-items-center select-none", boxSize, className)}>
      {/* Ambient Neon-Lime + Emerald Radial Glow */}
      {!reduceMotion && (
        <motion.span
          aria-hidden="true"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: [0.5, 1.48, 1.2], opacity: [0, 0.65, 0.32] }}
          transition={{ duration: 0.95, ease: silkEase }}
          className="pointer-events-none absolute -inset-5 rounded-full blur-xl"
          style={{
            background:
              "radial-gradient(circle, rgba(197,241,53,0.48) 0%, rgba(34,197,94,0.34) 50%, transparent 76%)",
          }}
        />
      )}

      {/* Stage 1: Expanding Neon-Lime Shockwave Rings */}
      {!reduceMotion && (
        <>
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.62, opacity: 0.85 }}
            animate={{ scale: 2.25, opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-1 rounded-full border-2 border-[#c5f135]/75"
          />
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.7, opacity: 0.68 }}
            animate={{ scale: 1.9, opacity: 0 }}
            transition={{ duration: 0.82, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-1 rounded-full border border-[#34d399]/75"
          />
        </>
      )}

      {/* Celebratory Lime/Emerald Confetti & 4-Point Sparkles */}
      {!reduceMotion &&
        CHEER_CONFETTI.slice(0, 7).map((c, idx) => {
          const rad = (c.angle * Math.PI) / 180;
          const tx = Math.cos(rad) * c.dist * scaleRatio;
          const ty = Math.sin(rad) * c.dist * scaleRatio;
          return (
            <motion.span
              key={`r-cheer-${idx}`}
              aria-hidden="true"
              initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 0 }}
              animate={{
                x: [0, tx * 0.9, tx * 1.06],
                y: [0, ty * 0.9, ty + c.drop * scaleRatio],
                scale: [0, 1.15, 0.75, 0],
                rotate: [0, c.rot],
                opacity: [0, 1, 0.9, 0],
              }}
              transition={{
                duration: 0.95,
                delay: 0.38 + (idx % 4) * 0.04,
                ease: silkEase,
              }}
              style={{
                width: c.w * scaleRatio,
                height: c.h * scaleRatio,
                backgroundColor: idx % 2 === 0 ? "#c5f135" : "#34d399",
              }}
              className={cn(
                "pointer-events-none absolute",
                c.shape === "dot" ? "rounded-full" : "rounded-[2px]"
              )}
            />
          );
        })}

      {!reduceMotion &&
        STAR_SPARKLES.map((star, idx) => {
          const rad = (star.angle * Math.PI) / 180;
          const tx = Math.cos(rad) * (star.dist + 6) * scaleRatio;
          const ty = Math.sin(rad) * (star.dist + 6) * scaleRatio;
          return (
            <motion.svg
              key={`r-star-${idx}`}
              viewBox="0 0 24 24"
              aria-hidden="true"
              initial={{ x: 0, y: 0, scale: 0, rotate: -20, opacity: 0 }}
              animate={{
                x: [0, tx],
                y: [0, ty],
                scale: [0, 1.3, 0],
                rotate: [-20, 40],
                opacity: [0, 1, 0],
              }}
              transition={{ duration: 0.85, delay: 0.32 + idx * 0.05, ease: silkEase }}
              style={{ width: star.size, height: star.size }}
              className="pointer-events-none absolute"
            >
              <path
                d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4Z"
                fill="#c5f135"
              />
            </motion.svg>
          );
        })}

      {/* Expanding Rocket Ignition Smoke Puffs */}
      {!reduceMotion &&
        SMOKE_PUFFS.map((puff, idx) => (
          <motion.span
            key={`puff-${idx}`}
            aria-hidden="true"
            initial={{ x: -8, y: 12, scale: 0.2, opacity: 0 }}
            animate={{
              x: [-8, puff.x, puff.x - 10],
              y: [12, puff.y, puff.y + 8],
              scale: [0.2, 1.15, 1.45],
              opacity: [0, 0.78, 0],
            }}
            transition={{ duration: 0.75, delay: puff.delay, ease: "easeOut" }}
            style={{ width: puff.r * 2, height: puff.r * 2 }}
            className="pointer-events-none absolute z-20 rounded-full bg-gradient-to-br from-white via-[#ecfccb] to-[#86efac]/70 blur-[2px]"
          />
        ))}

      {/* Stage 1 & 3: Glowing Neon-Lime & Emerald Tick Badge */}
      <motion.div
        initial={reduceMotion ? false : { scale: 0.48, opacity: 0 }}
        animate={{ scale: [0.48, 1.08, 0.98, 1], opacity: 1 }}
        transition={{
          duration: reduceMotion ? 0.15 : 0.48,
          times: [0, 0.56, 0.82, 1],
          ease: silkEase,
        }}
        className="relative z-10 grid h-[84%] w-[84%] place-items-center overflow-hidden rounded-full border-2 border-[#c5f135]/75 shadow-[0_14px_38px_-6px_rgba(34,197,94,0.6),0_0_24px_rgba(197,241,53,0.35),inset_0_2px_6px_rgba(255,255,255,0.4)]"
        style={{
          background: "linear-gradient(145deg, #4ade80 0%, #22c55e 48%, #15803d 100%)",
        }}
      >
        {!reduceMotion && (
          <motion.span
            aria-hidden="true"
            initial={{ x: "-140%" }}
            animate={{ x: "230%" }}
            transition={{ duration: 0.72, delay: 0.65, ease: silkEase }}
            className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/50 to-transparent"
          />
        )}

        <svg viewBox="0 0 100 100" className="relative z-10 h-full w-full" aria-hidden="true">
          <motion.circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="rgba(197,241,53,0.75)"
            strokeWidth="3.5"
            strokeLinecap="round"
            initial={{ pathLength: reduceMotion ? 1 : 0, rotate: -90 }}
            animate={{ pathLength: 1, rotate: -90 }}
            transition={{ duration: 0.35, ease: silkEase }}
            style={{ transformOrigin: "50% 50%" }}
          />
          <motion.path
            d="M29.5 51.5 L43.5 65.5 L71 35.5"
            fill="none"
            stroke="#ffffff"
            strokeWidth="8.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: reduceMotion ? 1 : 0, opacity: reduceMotion ? 1 : 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              pathLength: { delay: reduceMotion ? 0 : 0.14, duration: 0.3, ease: silkEase },
              opacity: { delay: reduceMotion ? 0 : 0.12, duration: 0.08 },
            }}
          />
        </svg>
      </motion.div>

      {/* Stage 2: Sculpted Lime/Emerald Rocket Ignition -> Diagonal Launch Off Ring */}
      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ x: -24, y: 24, scale: 0.72, rotate: 0, opacity: 0 }}
          animate={{
            x: [-24, -22, -26, -23, 86],
            y: [24, 22, 25, 21, -92],
            scale: [0.72, 1.04, 1.02, 1.08, 0.7],
            rotate: [0, -3, 3, 0, 4],
            opacity: [0, 1, 1, 1, 0],
          }}
          transition={{
            duration: 0.88,
            delay: 0.18,
            times: [0, 0.16, 0.25, 0.34, 1],
            ease: [0.22, 1, 0.36, 1],
          }}
          className="pointer-events-none absolute z-30 h-16 w-16 drop-shadow-[0_6px_14px_rgba(197,241,53,0.55)]"
        >
          <svg viewBox="0 0 64 64" className="h-full w-full">
            <defs>
              <linearGradient id="qr-rocket-hull" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#d9f99d" />
                <stop offset="45%" stopColor="#a3e635" />
                <stop offset="100%" stopColor="#16a34a" />
              </linearGradient>
              <linearGradient id="qr-rocket-flame" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="55%" stopColor="#c5f135" />
                <stop offset="100%" stopColor="rgba(34,197,94,0)" />
              </linearGradient>
            </defs>
            {/* Diagonal Rocket Flame Jet */}
            <path
              d="M19 45 C11 49, 6 56, 3 61 C9 58, 16 53, 21 47 Z"
              fill="url(#qr-rocket-flame)"
            />
            {/* Side & Center Fins */}
            <path d="M24 31 L14 33 L21 41 Z" fill="#15803d" stroke="#0b2914" strokeWidth="1.2" />
            <path d="M33 40 L31 50 L23 43 Z" fill="#15803d" stroke="#0b2914" strokeWidth="1.2" />
            {/* Sleek Hull pointed top-right (45deg) */}
            <path
              d="M52 12 C42 12, 31 19, 21 33 L31 43 C45 33, 52 22, 52 12 Z"
              fill="url(#qr-rocket-hull)"
              stroke="#0b2914"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            {/* Nose Tip */}
            <path
              d="M52 12 C48 12, 43 14, 39 17 L47 25 C50 21, 52 16, 52 12 Z"
              fill="#15803d"
            />
            {/* Glass Porthole */}
            <circle cx="38" cy="26" r="4.8" fill="#0f291e" stroke="#ecfccb" strokeWidth="1.5" />
            <circle cx="37" cy="24.8" r="1.4" fill="#ffffff" opacity="0.7" />
          </svg>
        </motion.div>
      )}
    </div>
  );
}
