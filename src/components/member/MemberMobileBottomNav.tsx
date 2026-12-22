"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarDays, Dumbbell, House, QrCode, Settings, Utensils, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import type { MemberPageId } from "@/data/memberData";

interface MemberMobileBottomNavProps {
  currentPage: MemberPageId;
  hidden: boolean;
  activeSession?: boolean;
  onNavigate: (page: MemberPageId) => void;
  onOpenScanner: () => void;
}

const SETTINGS_PAGES = new Set<MemberPageId>([
  "settings",
  "my-profile",
  "edit-profile",
  "change-password",
  "membership-details",
  "notifications",
]);

const TABS: { id: MemberPageId; label: string; icon: LucideIcon; match?: (page: MemberPageId) => boolean }[] = [
  { id: "dashboard", label: "Home", icon: House },
  { id: "my-workout", label: "Workout", icon: Dumbbell },
  { id: "my-diet", label: "Diet", icon: Utensils },
  { id: "my-attendance", label: "Visits", icon: CalendarDays },
  { id: "settings", label: "Settings", icon: Settings, match: (page) => SETTINGS_PAGES.has(page) },
];

interface ClickBurst {
  id: string;
  key: number;
}

export default function MemberMobileBottomNav({
  currentPage,
  hidden,
  activeSession = false,
  onNavigate,
  onOpenScanner,
}: MemberMobileBottomNavProps) {
  const reduceMotion = useReducedMotion();
  const [tabBurst, setTabBurst] = useState<ClickBurst | null>(null);
  const [scanBurstKey, setScanBurstKey] = useState(0);

  const triggerHaptic = () => {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(10);
      } catch {
        // Ignore on unsupported devices
      }
    }
  };

  const handleTabClick = (tabId: MemberPageId) => {
    triggerHaptic();
    setTabBurst((prev) => ({ id: tabId, key: (prev?.key ?? 0) + 1 }));
    onNavigate(tabId);
  };

  const handleScanClick = () => {
    triggerHaptic();
    setScanBurstKey((k) => k + 1);
    onOpenScanner();
  };

  return (
    <nav className={cn("mm-nav", hidden && "is-hidden")} aria-label="Member mobile navigation">
      <div className="mm-shell mm-bar-shell">
        <div className="mm-bar">
          {TABS.map((tab) => {
            const active = tab.match ? tab.match(currentPage) : currentPage === tab.id;
            const Icon = tab.icon;
            const isBursting = tabBurst?.id === tab.id;

            return (
              <motion.button
                key={tab.id}
                type="button"
                layout
                whileTap={reduceMotion ? undefined : { scale: 0.86 }}
                whileHover={reduceMotion ? undefined : { scale: 1.04 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 540, damping: 28, mass: 0.78 }
                }
                className={cn("mm-tab", active && "is-active")}
                onClick={() => handleTabClick(tab.id)}
                aria-current={active ? "page" : undefined}
                aria-label={tab.label}
              >
                {/* Sliding Active Lime Pill */}
                {active && (
                  <motion.span
                    layoutId="mm-active-pill"
                    className="mm-tab-pill"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 480, damping: 30, mass: 0.85 }
                    }
                    aria-hidden="true"
                  />
                )}

                {/* Tactile Click Shockwave & Shimmer Burst */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
                >
                  <AnimatePresence>
                    {!reduceMotion && isBursting && (
                      <>
                        <motion.span
                          key={`ripple-${tabBurst.key}`}
                          initial={{ scale: 0.25, opacity: 0.75 }}
                          animate={{ scale: 1.85, opacity: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                          className={cn(
                            "absolute inset-0 m-auto h-9 w-9 rounded-full",
                            active
                              ? "bg-white/55"
                              : "bg-[rgb(var(--apex-primary)/0.45)]"
                          )}
                        />
                        <motion.span
                          key={`sheen-${tabBurst.key}`}
                          initial={{ x: "-110%", opacity: 0.65 }}
                          animate={{ x: "130%", opacity: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.42, ease: "easeOut" }}
                          className="absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                        />
                      </>
                    )}
                  </AnimatePresence>
                </span>

                {/* Outer Halo Ring Pulse on Tap */}
                {!reduceMotion && isBursting && (
                  <motion.span
                    key={`halo-${tabBurst.key}`}
                    aria-hidden="true"
                    initial={{ scale: 0.85, opacity: 0.8 }}
                    animate={{ scale: 1.24, opacity: 0 }}
                    transition={{ duration: 0.38, ease: "easeOut" }}
                    className="pointer-events-none absolute inset-0 rounded-full border-2 border-[rgb(var(--apex-primary))]"
                  />
                )}

                {/* Icon with Spring Bounce on Tap */}
                <motion.span
                  key={isBursting ? `icon-pop-${tabBurst.key}` : "icon-rest"}
                  initial={
                    reduceMotion || !isBursting
                      ? false
                      : { scale: 0.78, rotate: -10 }
                  }
                  animate={
                    reduceMotion
                      ? undefined
                      : isBursting
                        ? { scale: [0.8, 1.26, 0.96, 1], rotate: [-10, 6, 0] }
                        : { scale: 1, rotate: 0 }
                  }
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  className="relative inline-flex items-center justify-center"
                >
                  <Icon className="mm-tab-icon" strokeWidth={active ? 2.35 : 1.9} />
                </motion.span>

                {active && (
                  <motion.span
                    initial={reduceMotion ? false : { opacity: 0, x: -5, scale: 0.94 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="mm-tab-label"
                  >
                    {tab.label}
                  </motion.span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Right QR Check-In / Check-Out Action Button with Click Ripple */}
      <motion.div
        whileTap={reduceMotion ? undefined : { scale: 0.86, rotate: -6 }}
        whileHover={reduceMotion ? undefined : { scale: 1.05 }}
        transition={{ type: "spring", stiffness: 520, damping: 24 }}
        className={cn("mm-shell mm-scan-shell relative", activeSession && "is-live")}
      >
        <button
          type="button"
          className="mm-scan"
          onClick={handleScanClick}
          aria-label="Scan attendance QR"
        >
          {/* Inner Expanding Shockwave */}
          <AnimatePresence>
            {!reduceMotion && scanBurstKey > 0 && (
              <motion.span
                key={`scan-ripple-${scanBurstKey}`}
                aria-hidden="true"
                initial={{ scale: 0.25, opacity: 0.85 }}
                animate={{ scale: 1.9, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="pointer-events-none absolute inset-0 m-auto h-10 w-10 rounded-full bg-[rgb(var(--apex-primary)/0.45)]"
              />
            )}
          </AnimatePresence>

          <motion.span
            key={`scan-icon-${scanBurstKey}`}
            initial={reduceMotion || scanBurstKey === 0 ? false : { scale: 0.78, rotate: 12 }}
            animate={
              reduceMotion || scanBurstKey === 0
                ? undefined
                : { scale: [0.8, 1.24, 1], rotate: [12, -4, 0] }
            }
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="relative inline-flex items-center justify-center"
          >
            <QrCode className="mm-scan-icon" strokeWidth={2.2} />
          </motion.span>

          {activeSession && (
            <motion.span
              animate={reduceMotion ? undefined : { scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              className="mm-scan-dot"
              aria-hidden="true"
            />
          )}
        </button>

        {/* Outer Ring Pulse for Scan Button Click */}
        {!reduceMotion && scanBurstKey > 0 && (
          <motion.span
            key={`scan-halo-${scanBurstKey}`}
            aria-hidden="true"
            initial={{ scale: 0.9, opacity: 0.85 }}
            animate={{ scale: 1.28, opacity: 0 }}
            transition={{ duration: 0.42, ease: "easeOut" }}
            className="pointer-events-none absolute inset-0 rounded-[30px] border-2 border-[rgb(var(--apex-primary))]"
          />
        )}
      </motion.div>
    </nav>
  );
}
