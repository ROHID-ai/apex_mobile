"use client";

import { useEffect, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";

interface ApexLaunchSplashProps {
  open: boolean;
  mode?: "launch" | "login";
  memberName: string;
  isDark?: boolean;
  onComplete: () => void;
}

const cinemaEase = [0.22, 1, 0.36, 1] as const;
const WEDGE_PATH =
  "M850 525Q915 465 985 530L1195 850Q1245 945 1180 1012Q1110 1078 1000 1066Q918 1056 878 985L740 762Q712 718 740 680Z";
const BRAND_BLUE = "#034dff";
const LIME = "rgb(var(--apex-primary, 190 242 100))";

const TOTAL_MS = 3300;
const BOOT_START = 0.95; // seconds, when the telemetry counter starts
const BOOT_DURATION = 2.05;

const STATUS_LINES = {
  launch: ["Booting core", "Syncing membership", "Loading training split", "Calibrating studio", "Studio ready"],
  login: ["Verifying identity", "Decrypting member pass", "Restoring session", "Securing channel", "Access granted"],
};

const WORDMARK = ["a", "p", "e", "x"];

// Film grain as an inline SVG noise texture.
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.55'/></svg>\")";

export default function ApexLaunchSplash({ open, mode = "launch", memberName, onComplete }: ApexLaunchSplashProps) {
  const reduceMotion = !!useReducedMotion();
  const firstName = memberName.trim().split(/\s+/)[0] || "Member";
  const lines = STATUS_LINES[mode];

  const [statusIdx, setStatusIdx] = useState(0);
  const progress = useMotionValue(0);
  const percentText = useTransform(progress, (v) => String(Math.round(v)).padStart(3, "0"));
  const barScale = useTransform(progress, (v) => v / 100);

  useEffect(() => {
    if (!open) return;
    const total = reduceMotion ? 500 : TOTAL_MS;

    progress.set(0);
    const counter = animate(progress, 100, {
      duration: reduceMotion ? 0.4 : BOOT_DURATION,
      delay: reduceMotion ? 0 : BOOT_START,
      ease: [0.45, 0, 0.2, 1],
    });

    const step = (BOOT_DURATION * 1000) / (lines.length - 1);
    const timers = lines.slice(1).map((_, i) =>
      window.setTimeout(() => setStatusIdx(i + 1), reduceMotion ? 0 : BOOT_START * 1000 + step * (i + 1))
    );
    const done = window.setTimeout(() => {
      onComplete();
      setStatusIdx(0);
    }, total);

    return () => {
      counter.stop();
      timers.forEach(window.clearTimeout);
      window.clearTimeout(done);
    };
  }, [open, reduceMotion, onComplete, progress, lines]);

  const isReady = statusIdx === lines.length - 1;
  const t = (delay: number, duration = 0.7) =>
    reduceMotion ? { duration: 0 } : { delay, duration, ease: cinemaEase };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key={`apex-cinema-${mode}`}
          initial={{ opacity: 1 }}
          exit={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 1.12, filter: "blur(12px)", transition: { duration: 0.6, ease: cinemaEase } }
          }
          role="status"
          aria-label={mode === "login" ? "Signing in to APEX" : "Launching APEX"}
          className="absolute inset-0 z-[92] overflow-hidden bg-[#050607] text-white select-none"
        >
          {/* Lime volumetric glow that blooms behind the mark */}
          <motion.div
            aria-hidden="true"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.6 }}
            animate={{ opacity: [0, 1, 0.75], scale: 1 }}
            transition={t(0.45, 1.6)}
            className="pointer-events-none absolute top-[42%] left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: `radial-gradient(circle, rgba(3,77,255,0.26) 0%, rgba(3,77,255,0.07) 38%, transparent 68%)` }}
          />

          {/* Slow dolly-in of the whole stage */}
          <motion.div
            initial={reduceMotion ? false : { scale: 1.08 }}
            animate={{ scale: 1 }}
            transition={reduceMotion ? { duration: 0 } : { duration: 3.3, ease: [0.25, 0.1, 0.25, 1] }}
            className="absolute inset-0 flex flex-col items-center justify-center"
          >
            {/* Anamorphic light streak that opens the scene */}
            {!reduceMotion && (
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: [0, 1, 1.4], opacity: [0, 1, 0] }}
                transition={{ duration: 1.25, times: [0, 0.4, 1], ease: cinemaEase }}
                className="pointer-events-none absolute top-[42%] left-1/2 h-px w-[140%] -translate-x-1/2"
                style={{
                  background: `linear-gradient(90deg, transparent, ${LIME} 35%, #fff 50%, ${LIME} 65%, transparent)`,
                  boxShadow: `0 0 18px 2px rgb(var(--apex-primary, 190 242 100) / 0.55)`,
                }}
              />
            )}

            {/* Brand mark: the pill draws itself, then the dot lands */}
            <div className="relative -mt-10 grid h-36 w-36 place-items-center" style={{ perspective: 600 }}>
              {/* Slowly turning light rays behind the mark */}
              {!reduceMotion && (
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0, rotate: -20, scale: 0.6 }}
                  animate={{ opacity: [0, 0.9, 0.55], rotate: 40, scale: 1 }}
                  transition={{ delay: 0.9, duration: 2.4, ease: cinemaEase }}
                  className="pointer-events-none absolute h-[22rem] w-[22rem] rounded-full"
                  style={{
                    background:
                      "repeating-conic-gradient(from 0deg, rgba(3,77,255,0.32) 0deg 4deg, transparent 4deg 22deg)",
                    maskImage: "radial-gradient(circle, #000 8%, transparent 62%)",
                    WebkitMaskImage: "radial-gradient(circle, #000 8%, transparent 62%)",
                  }}
                />
              )}
              {!reduceMotion &&
                [0, 0.14].map((d) => (
                  <motion.span
                    key={d}
                    aria-hidden="true"
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: [0.3, 2.4], opacity: [0, 0.7, 0] }}
                    transition={{ delay: 0.95 + d, duration: 1.1, ease: "easeOut" }}
                    className="pointer-events-none absolute h-20 w-20 rounded-full border"
                    style={{ borderColor: BRAND_BLUE }}
                  />
                ))}

              <motion.div
                className="relative"
                initial={reduceMotion ? false : { rotateY: -38, rotateX: 22, scale: 0.82 }}
                animate={{ rotateY: 0, rotateX: 0, scale: 1 }}
                transition={reduceMotion ? { duration: 0 } : { duration: 1.5, delay: 0.2, ease: cinemaEase }}
                style={{ transformStyle: "preserve-3d" }}
              >
              <motion.svg
                viewBox="0 0 1330 1200"
                className="relative h-24 w-28 overflow-visible"
                aria-hidden="true"
                initial={false}
                animate={
                  reduceMotion
                    ? undefined
                    : {
                        filter: [
                          "drop-shadow(0px 0px 0px rgba(255,40,90,0)) drop-shadow(0px 0px 0px rgba(0,210,255,0))",
                          "drop-shadow(-6px 0px 0px rgba(255,40,90,0.85)) drop-shadow(6px 0px 0px rgba(0,210,255,0.85))",
                          "drop-shadow(0px 0px 0px rgba(255,40,90,0)) drop-shadow(0px 0px 0px rgba(0,210,255,0))",
                        ],
                      }
                }
                transition={{ delay: 0.95, duration: 0.45, times: [0, 0.3, 1] }}
              >
                <defs>
                  <linearGradient id="apex-splash-glint" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#fff" stopOpacity="0" />
                    <stop offset="50%" stopColor="#fff" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                  </linearGradient>
                  <mask id="apex-splash-mask">
                    <line x1="715" y1="320" x2="290" y2="882" stroke="#fff" strokeWidth="360" strokeLinecap="round" />
                    <path d={WEDGE_PATH} fill="#fff" />
                  </mask>
                  <linearGradient id="apex-splash-pill" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#c9ccd2" />
                  </linearGradient>
                  <filter id="apex-splash-glow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="30" result="b" />
                    <feMerge>
                      <feMergeNode in="b" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>
                {/* Main bar draws itself from the top */}
                <motion.line
                  x1="715"
                  y1="320"
                  x2="290"
                  y2="882"
                  stroke="url(#apex-splash-pill)"
                  strokeWidth="360"
                  strokeLinecap="round"
                  initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={t(0.35, 0.75)}
                />
                {/* Blue wedge slides in and locks */}
                <motion.path
                  d={WEDGE_PATH}
                  fill={BRAND_BLUE}
                  filter="url(#apex-splash-glow)"
                  initial={reduceMotion ? false : { x: 320, y: 420, opacity: 0 }}
                  animate={{ x: 0, y: 0, opacity: 1 }}
                  transition={
                    reduceMotion ? { duration: 0 } : { delay: 0.72, type: "spring", stiffness: 240, damping: 18 }
                  }
                />
                {/* Specular glint sweeping across the finished mark */}
                {!reduceMotion && (
                  <g mask="url(#apex-splash-mask)">
                    <motion.rect
                      y="-200"
                      width="420"
                      height="1600"
                      fill="url(#apex-splash-glint)"
                      initial={{ x: -700 }}
                      animate={{ x: 1600 }}
                      transition={{ delay: 1.35, duration: 1, ease: cinemaEase }}
                      transform="rotate(20 665 600)"
                    />
                  </g>
                )}
              </motion.svg>
              </motion.div>
            </div>

            {/* Wordmark, letters rising through a mask */}
            <div className="relative mt-3 flex overflow-hidden pb-1" aria-label="apex">
              {WORDMARK.map((ch, i) => (
                <motion.span
                  key={ch}
                  aria-hidden="true"
                  initial={reduceMotion ? false : { y: "110%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={t(1.05 + i * 0.07, 0.65)}
                  className="inline-block text-[44px] leading-none font-black tracking-[-0.03em]"
                >
                  {ch}
                </motion.span>
              ))}
            </div>

            <motion.p
              initial={reduceMotion ? false : { opacity: 0, letterSpacing: "0.9em" }}
              animate={{ opacity: 0.6, letterSpacing: "0.42em" }}
              transition={t(1.35, 1.1)}
              className="m-0 mt-2 pl-[0.42em] text-[9.5px] font-bold uppercase"
            >
              Fitness Studio
            </motion.p>

            {/* Greeting */}
            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 8, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={t(1.9, 0.7)}
              className="m-0 mt-6 text-[13px] font-semibold text-white/80"
            >
              {mode === "login" ? "Signed in as " : "Welcome back, "}
              <span className="font-extrabold" style={{ color: LIME }}>
                {firstName}
              </span>
            </motion.p>
          </motion.div>

          {/* Letterbox bars with boot telemetry */}
          <motion.div
            initial={reduceMotion ? false : { y: "-100%" }}
            animate={{ y: 0 }}
            transition={t(0.1, 0.8)}
            className="absolute inset-x-0 top-0 flex h-[11%] items-end justify-between bg-black px-6 pb-3 font-mono text-[9px] tracking-[0.2em] text-white/45 uppercase"
          >
            <span>Apex · OS</span>
            <span className="flex items-center gap-1.5">
              <motion.span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: isReady ? LIME : "#ef4444" }}
                animate={reduceMotion || isReady ? undefined : { opacity: [1, 0.2, 1] }}
                transition={{ duration: 0.9, repeat: Infinity }}
              />
              {isReady ? "Live" : "Rec"}
            </span>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { y: "100%" }}
            animate={{ y: 0 }}
            transition={t(0.1, 0.8)}
            className="absolute inset-x-0 bottom-0 flex h-[15%] flex-col justify-start gap-2.5 bg-black px-6 pt-4"
          >
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase">
              <div className="relative h-4 flex-1 overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={statusIdx}
                    initial={{ y: 14, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -14, opacity: 0 }}
                    transition={{ duration: 0.3, ease: cinemaEase }}
                    className="absolute inset-0"
                    style={{ color: isReady ? LIME : "rgba(255,255,255,0.7)" }}
                  >
                    {lines[statusIdx]}
                    {!isReady && "…"}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="tabular-nums text-white">
                <motion.span>{percentText}</motion.span>
                <span className="text-white/40">%</span>
              </span>
            </div>
            <div className="relative h-[2px] w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="absolute inset-0 origin-left rounded-full"
                style={{
                  scaleX: barScale,
                  background: LIME,
                  boxShadow: `0 0 10px rgb(var(--apex-primary, 190 242 100) / 0.8)`,
                }}
              />
            </div>
          </motion.div>

          {/* Camera flash as the wedge locks in */}
          {!reduceMotion && (
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.28, 0] }}
              transition={{ delay: 0.95, duration: 0.5, times: [0, 0.15, 1] }}
              className="pointer-events-none absolute inset-0 bg-white"
            />
          )}

          {/* Grain + vignette for a filmic finish */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.09] mix-blend-overlay"
            style={{ backgroundImage: GRAIN }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(120% 80% at 50% 45%, transparent 55%, rgba(0,0,0,0.7) 100%)" }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
