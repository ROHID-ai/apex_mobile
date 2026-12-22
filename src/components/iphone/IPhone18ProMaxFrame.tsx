"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, ChevronRight, Mail, MessageSquare, QrCode, Users, Wifi, X, Zap } from "lucide-react";
import { cn } from "@/lib/cn";
import type { MemberNotification } from "@/data/memberData";

export type TitaniumFinish = "desert" | "black" | "natural" | "silver" | "burgundy";
export type DeviceModelId = "iphone" | "samsung" | "s26-ultra" | "pixel";

interface IPhone18ProMaxFrameProps {
  children: ReactNode;
  finish?: TitaniumFinish;
  deviceModel?: DeviceModelId;
  activeSessionMinutes?: number | null;
  membersInGymToday?: number;
  latestNotification?: MemberNotification | null;
  unreadNotifications?: number;
  isScannerOpen?: boolean;
  isDarkOverlay?: boolean;
  isDark: boolean;
  onOpenNotifications?: () => void;
  onOpenScanner?: () => void;
  overlayContent?: ReactNode;
}

const NOTCH_AVATARS = [
  { initials: "AS", bg: "bg-[rgb(var(--apex-primary))] text-[#111317]" },
  { initials: "RK", bg: "bg-zinc-700 text-white" },
  { initials: "MK", bg: "bg-white text-[#111317]" },
];

function SignalBars() {
  return (
    <svg width="17" height="11" viewBox="0 0 17 11" fill="none" aria-hidden="true">
      <rect x="0.5" y="7.5" width="2.8" height="3.2" rx="0.9" fill="currentColor" />
      <rect x="4.7" y="5.4" width="2.8" height="5.3" rx="0.9" fill="currentColor" />
      <rect x="8.9" y="3" width="2.8" height="7.7" rx="0.9" fill="currentColor" />
      <rect x="13.1" y="0.6" width="2.8" height="10.1" rx="0.9" fill="currentColor" />
    </svg>
  );
}

export default function IPhone18ProMaxFrame({
  children,
  finish = "burgundy",
  deviceModel = "iphone",
  activeSessionMinutes,
  membersInGymToday = 24,
  latestNotification = null,
  unreadNotifications = 0,
  isScannerOpen = false,
  isDarkOverlay = false,
  isDark,
  onOpenNotifications,
  onOpenScanner,
  overlayContent,
}: IPhone18ProMaxFrameProps) {
  const [scale, setScale] = useState(1);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [clock, setClock] = useState("9:41");
  const [islandCardOpen, setIslandCardOpen] = useState(false);
  const [notchSlide, setNotchSlide] = useState<0 | 1>(0);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: false,
        })
      );
    };
    updateClock();
    const timer = window.setInterval(updateClock, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!latestNotification || unreadNotifications <= 0 || isScannerOpen || islandCardOpen) return;
    const id = window.setInterval(() => {
      setNotchSlide((prev) => (prev === 0 ? 1 : 0));
    }, 4200);
    return () => window.clearInterval(id);
  }, [latestNotification, unreadNotifications, isScannerOpen, islandCardOpen]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const computeLayout = () => {
      const mobile = mq.matches;
      setIsMobileViewport(mobile);
      if (mobile) {
        setScale(1);
        return;
      }
      const availH = window.innerHeight - 32;
      const availW = window.innerWidth - 32;
      const next = Math.min(1, availH / 974, availW / 458);
      setScale(Math.max(0.42, Number(next.toFixed(3))));
    };

    computeLayout();
    mq.addEventListener("change", computeLayout);
    window.addEventListener("resize", computeLayout);
    return () => {
      mq.removeEventListener("change", computeLayout);
      window.removeEventListener("resize", computeLayout);
    };
  }, []);

  const islandExpanded =
    isScannerOpen || activeSessionMinutes != null || membersInGymToday > 0 || !!latestNotification;

  const NotifIcon =
    latestNotification?.platform === "email"
      ? Mail
      : latestNotification?.platform === "sms"
        ? MessageSquare
        : Bell;

  const notifBg =
    latestNotification?.platform === "email"
      ? "bg-[#007AFF]"
      : latestNotification?.platform === "sms"
        ? "bg-[#30D158]"
        : "bg-[#FF3B30]";

  return (
    <div
      className="iphone18-wrapper"
      style={
        isMobileViewport
          ? undefined
          : {
              width: `${458 * scale}px`,
              height: `${974 * scale}px`,
            }
      }
    >
      <div
        className="iphone18-chassis"
        data-finish={finish}
        data-device={deviceModel}
        style={
          isMobileViewport
            ? undefined
            : {
                transform: `scale(${scale})`,
                transformOrigin: "center center",
              }
        }
      >
        {/* Hardware side buttons & antenna lines per device model */}
        <span className="iphone18-antenna tl" aria-hidden="true" />
        <span className="iphone18-antenna tr" aria-hidden="true" />
        <span className="iphone18-antenna bl" aria-hidden="true" />
        <span className="iphone18-antenna br" aria-hidden="true" />
        {deviceModel === "iphone" ? (
          <>
            <span className="iphone18-btn action" aria-hidden="true" />
            <span className="iphone18-btn vol-up" aria-hidden="true" />
            <span className="iphone18-btn vol-down" aria-hidden="true" />
            <span className="iphone18-btn power" aria-hidden="true" />
            <span className="iphone18-btn camera-ctrl" aria-hidden="true" />
          </>
        ) : deviceModel === "pixel" ? (
          <>
            <span className="iphone18-btn pixel-btn-power-top" aria-hidden="true" />
            <span className="iphone18-btn pixel-btn-vol-rocker" aria-hidden="true" />
          </>
        ) : (
          <>
            <span className="iphone18-btn android-btn-right-vol-up" aria-hidden="true" />
            <span className="iphone18-btn android-btn-right-power" aria-hidden="true" />
          </>
        )}

        <div className="iphone18-bezel">
          <div className="iphone18-screen" role="region" aria-label="Mobile Device Display">
            {/* Status Bar + Device Cutout (Dynamic Island or Android Punch-Hole) */}
            <div className={cn("ios-status-bar", (isScannerOpen || isDarkOverlay) && "is-dark-overlay")}>
              <span
                className="ios-time inline-flex items-center gap-1 rounded-full bg-white/14 px-2 py-[3px] text-white backdrop-blur-xs"
                style={{
                  boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.12)",
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#c5f135] shadow-[0_0_6px_#c5f135]"
                />
                {clock}
              </span>

              <div className="ios-island-anchor">
                {deviceModel === "iphone" ? (
                  <motion.button
                    type="button"
                    onClick={() => {
                      if (!isScannerOpen) setIslandCardOpen((o) => !o);
                    }}
                    animate={{
                      opacity: islandCardOpen && !isScannerOpen ? 0 : 1,
                      scale: islandCardOpen && !isScannerOpen ? 0.9 : 1,
                    }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className={cn(
                      "ios-dynamic-island border-0",
                      islandExpanded && "is-expanded",
                      !isScannerOpen && "cursor-pointer active:scale-[0.97]"
                    )}
                    aria-label="Dynamic Island live gym & notification updates"
                    aria-expanded={islandCardOpen && !isScannerOpen}
                  >
                    {isScannerOpen ? (
                      <div className="flex w-full items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="h-1.5 w-1.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor: "rgb(var(--apex-primary))",
                              boxShadow: "0 0 8px rgb(var(--apex-primary))",
                            }}
                          />
                          <span className="whitespace-nowrap text-[10.5px] font-semibold tracking-tight text-white/95">
                            QR Scan
                          </span>
                        </div>
                        <span className="ios-island-optics" aria-hidden="true">
                          <span className="ios-island-sensor" />
                          <span className="ios-island-camera" />
                        </span>
                      </div>
                    ) : (
                      <div className="flex w-full items-center justify-between gap-2 overflow-hidden">
                        <AnimatePresence mode="wait" initial={false}>
                          {notchSlide === 0 || !latestNotification || unreadNotifications <= 0 ? (
                            <motion.div
                              key="island-gym"
                              initial={{ opacity: 0, scale: 0.94, filter: "blur(3px)" }}
                              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                              exit={{ opacity: 0, scale: 0.94, filter: "blur(3px)" }}
                              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                              className="flex min-w-0 flex-1 items-center gap-1.5"
                            >
                              <span
                                className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full"
                                style={{
                                  backgroundColor: "rgb(var(--apex-primary))",
                                  boxShadow: "0 0 7px rgb(var(--apex-primary))",
                                }}
                              />
                              <span className="truncate text-[10.5px] font-semibold tracking-tight text-white/95 tabular-nums">
                                {activeSessionMinutes != null
                                  ? `${activeSessionMinutes}m · ${membersInGymToday} live`
                                  : `${membersInGymToday} in gym`}
                              </span>
                            </motion.div>
                          ) : (
                            <motion.div
                              key="island-notif"
                              initial={{ opacity: 0, scale: 0.94, filter: "blur(3px)" }}
                              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                              exit={{ opacity: 0, scale: 0.94, filter: "blur(3px)" }}
                              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                              className="flex min-w-0 flex-1 items-center gap-1.5"
                            >
                              <span className={cn("grid h-3.5 w-3.5 shrink-0 place-items-center rounded-full text-white", notifBg)}>
                                <NotifIcon className="h-2 w-2" strokeWidth={2.5} />
                              </span>
                              <span className="truncate text-[10.5px] font-semibold tracking-tight text-white/95 tabular-nums">
                                {unreadNotifications} new {unreadNotifications === 1 ? "alert" : "alerts"}
                              </span>
                            </motion.div>
                          )}
                        </AnimatePresence>
                        <span className="ios-island-optics" aria-hidden="true">
                          <span className="ios-island-sensor" />
                          <span className="ios-island-camera" />
                        </span>
                      </div>
                    )}
                  </motion.button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      if (!isScannerOpen) setIslandCardOpen((o) => !o);
                    }}
                    aria-label="Front camera & live gym updates"
                    className="mt-1 flex cursor-pointer items-center justify-center border-0 bg-transparent p-1 transition active:scale-90"
                  >
                    <span
                      className={cn(
                        "android-punch-hole",
                        deviceModel === "s26-ultra"
                          ? "h-[12px] w-[12px]"
                          : deviceModel === "pixel"
                            ? "h-[16px] w-[16px]"
                            : "h-[14px] w-[14px]"
                      )}
                    />
                  </button>
                )}
              </div>

              <div className="ios-status-icons" aria-hidden="true">
                {(deviceModel === "samsung" || deviceModel === "s26-ultra") && (
                  <span className="text-[9.5px] font-extrabold tracking-tight text-[#7dd3fc]">
                    5G
                  </span>
                )}
                <span className="text-[#7dd3fc]">
                  <SignalBars />
                </span>
                <Wifi className="h-[13px] w-[13px] text-[#93c5fd]" strokeWidth={2.3} />
                {deviceModel === "samsung" || deviceModel === "s26-ultra" ? (
                  <span className="inline-flex items-center gap-0.5 rounded-full border border-[#4ade80]/60 bg-[#4ade80]/20 px-1.5 py-[1.5px] text-[9px] font-extrabold leading-none text-[#86efac]">
                    82
                    <Zap className="h-2.5 w-2.5 fill-[#4ade80] text-[#4ade80]" />
                  </span>
                ) : (
                  <div className="ios-battery text-white/90">
                    <div className="ios-battery-body !border-[#4ade80]/80">
                      <div
                        className="ios-battery-fill !w-[84%]"
                        style={{
                          background: "linear-gradient(90deg, #22c55e, #38bdf8)",
                        }}
                      />
                    </div>
                    <div className="ios-battery-tip !bg-[#4ade80]" />
                    <Zap className="ml-0.5 h-2.5 w-2.5 fill-[#facc15] text-[#facc15]" />
                  </div>
                )}
              </div>
            </div>

            {/* Expanded Apple Dynamic Island Live Activity + Notification Message Card */}
            <AnimatePresence>
              {islandCardOpen && !isScannerOpen && (
                <>
                  <motion.div
                    key="island-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } }}
                    exit={{ opacity: 0, transition: { duration: 0.22, ease: [0.32, 0.72, 0, 1] } }}
                    onClick={() => setIslandCardOpen(false)}
                    className="absolute inset-0 z-[88] bg-black/24 backdrop-blur-[3px]"
                  />
                  <motion.div
                    key="island-expanded-card"
                    style={{ transformOrigin: "50% 0%" }}
                    initial={{ opacity: 0, y: -4, scaleX: 0.56, scaleY: 0.26, borderRadius: "999px" }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scaleX: 1,
                      scaleY: 1,
                      borderRadius: "34px",
                      transition: {
                        type: "spring",
                        stiffness: 360,
                        damping: 28,
                        mass: 0.85,
                        opacity: { duration: 0.2, ease: "easeOut" },
                      },
                    }}
                    exit={{
                      opacity: 0,
                      y: -5,
                      scaleX: 0.58,
                      scaleY: 0.28,
                      borderRadius: "999px",
                      transition: {
                        duration: 0.24,
                        ease: [0.32, 0.72, 0, 1],
                      },
                    }}
                    className="absolute top-2.5 right-3 left-3 z-[90] overflow-hidden bg-[#000000] p-3.5 text-white shadow-[0_24px_60px_rgba(0,0,0,0.58),inset_0_0_0_1px_rgba(255,255,255,0.14)]"
                    role="dialog"
                    aria-label="Dynamic Island Live Activity"
                  >
                    <motion.div
                      initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                        transition: { duration: 0.24, delay: 0.08, ease: [0.22, 1, 0.36, 1] },
                      }}
                      exit={{
                        opacity: 0,
                        filter: "blur(3px)",
                        transition: { duration: 0.12, ease: "easeIn" },
                      }}
                    >
                      {/* Header Strip */}
                      <div className="mb-2.5 flex items-center justify-between px-1">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 animate-pulse rounded-full"
                            style={{
                              backgroundColor: "rgb(var(--apex-primary))",
                              boxShadow: "0 0 8px rgb(var(--apex-primary))",
                            }}
                          />
                          <span className="text-[11px] font-bold tracking-tight text-white/90">
                            APEX Live Activity
                          </span>
                          <span className="ios-island-camera" />
                        </div>
                        <button
                          type="button"
                          onClick={() => setIslandCardOpen(false)}
                          aria-label="Collapse Dynamic Island"
                          className="grid h-6 w-6 place-items-center rounded-full bg-white/15 text-white/85 transition hover:bg-white/25 active:scale-90"
                        >
                          <X className="h-3.5 w-3.5" strokeWidth={2.4} />
                        </button>
                      </div>

                      {/* Today Members in Gym Card */}
                      <div className="rounded-[20px] bg-white/[0.08] p-3 ring-1 ring-white/[0.08]">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <div className="flex -space-x-2">
                              {NOTCH_AVATARS.map((av) => (
                                <span
                                  key={av.initials}
                                  className={cn(
                                    "grid h-7 w-7 place-items-center rounded-full border-2 border-[#121214] text-[9px] font-extrabold",
                                    av.bg
                                  )}
                                >
                                  {av.initials}
                                </span>
                              ))}
                            </div>
                            <div className="min-w-0">
                              <p className="m-0 flex items-center gap-1 text-xs font-extrabold text-white tabular-nums">
                                <Users className="h-3 w-3 text-[rgb(var(--apex-primary))]" strokeWidth={2.3} />
                                {membersInGymToday} Members in Gym
                              </p>
                              <p className="m-0 truncate text-[10.5px] text-white/60">
                                {activeSessionMinutes != null
                                  ? `You are checked in · ${activeSessionMinutes}m active`
                                  : "Active on the gym floor today"}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              setIslandCardOpen(false);
                              onOpenScanner?.();
                            }}
                            className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold text-[#111317] transition active:scale-95"
                            style={{ backgroundColor: "rgb(var(--apex-primary))" }}
                          >
                            <QrCode className="h-3 w-3" strokeWidth={2.4} />
                            {activeSessionMinutes != null ? "Check Out" : "Check In"}
                          </button>
                        </div>
                      </div>

                      {/* Latest Notification Message Card */}
                      {latestNotification && (
                        <button
                          type="button"
                          onClick={() => {
                            setIslandCardOpen(false);
                            onOpenNotifications?.();
                          }}
                          className="mt-2 flex w-full items-start gap-2.5 rounded-[20px] bg-white/[0.08] p-3 text-left ring-1 ring-white/[0.08] transition hover:bg-white/[0.12] active:scale-[0.985]"
                        >
                          <span className={cn("mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl text-white", notifBg)}>
                            <NotifIcon className="h-4 w-4" strokeWidth={2.2} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate text-[10px] font-semibold text-white/60">
                                {latestNotification.senderName} · {latestNotification.senderRole}
                              </span>
                              {unreadNotifications > 0 && (
                                <span className="shrink-0 rounded-full bg-[#FF3B30] px-1.5 py-[1px] text-[9px] font-bold text-white tabular-nums">
                                  {unreadNotifications} new
                                </span>
                              )}
                            </div>
                            <p className="m-0 mt-0.5 truncate text-xs font-bold text-white">
                              {latestNotification.title}
                            </p>
                            <p className="m-0 mt-0.5 line-clamp-2 text-[11px] leading-snug text-white/70">
                              {latestNotification.message}
                            </p>
                          </div>
                          <ChevronRight className="mt-2 h-4 w-4 shrink-0 text-white/45" strokeWidth={2.3} />
                        </button>
                      )}
                    </motion.div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>

            {/* App Content */}
            {children}

            {/* Scoped Full-Screen Phone Overlays (QR Scanner / Modals / Success) */}
            {overlayContent}

            {/* Bottom Gesture / Home Indicator */}
            <div className="ios-home-indicator-wrap">
              <div
                className={cn(
                  "ios-home-indicator",
                  (isDark || isScannerOpen) && "is-light",
                  deviceModel !== "iphone" && "!h-[4px] !w-[102px]"
                )}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
