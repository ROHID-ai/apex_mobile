"use client";

import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Bell,
  BellOff,
  Check,
  CheckCheck,
  CreditCard,
  MessageSquare,
  RotateCw,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { MemberNotification, MemberPageId } from "@/data/memberData";
import { cn } from "@/lib/cn";

export interface MemberNotificationsViewProps {
  notifications: MemberNotification[];
  onMarkAllRead: () => void;
  onToggleRead?: (id: number) => void;
  onDismiss?: (id: number) => void;
  onNavigateAction?: (page: MemberPageId) => void;
}

type FilterKey = "all" | "unread" | "app" | "email" | "sms";

const APPLE_EASE = [0.22, 1, 0.36, 1] as const;

const CHANNEL_STYLE = {
  app: {
    label: "Coach",
    icon: Bell,
    badgeBg: "linear-gradient(135deg, #2563eb, #0ea5e9)",
    avatarBg: "linear-gradient(135deg, #1e293b, #0f172a)",
    tagClass: "bg-sky-500/12 text-[#0284c7] dark:bg-sky-400/15 dark:text-[#7dd3fc]",
  },
  email: {
    label: "Billing",
    icon: CreditCard,
    badgeBg: "linear-gradient(135deg, #007AFF, #38bdf8)",
    avatarBg: "linear-gradient(135deg, #0369a1, #1d4ed8)",
    tagClass: "bg-blue-500/12 text-[#2563eb] dark:bg-blue-400/15 dark:text-[#93c5fd]",
  },
  sms: {
    label: "Club",
    icon: MessageSquare,
    badgeBg: "linear-gradient(135deg, #22c55e, #10b981)",
    avatarBg: "linear-gradient(135deg, #047857, #065f46)",
    tagClass: "bg-emerald-500/12 text-[#15803d] dark:bg-emerald-400/15 dark:text-[#6ee7b7]",
  },
} as const;

function getSenderInitials(name?: string) {
  if (!name) return "AP";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

function getBucketLabel(createdAtIso: string, nowMs: number): "Today" | "Yesterday" | "Earlier" {
  const created = new Date(createdAtIso);
  const today = new Date(nowMs);
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const startYesterday = startToday - 86_400_000;
  const target = created.getTime();
  if (target >= startToday) return "Today";
  if (target >= startYesterday) return "Yesterday";
  return "Earlier";
}

function formatSmartTime(createdAtIso: string, nowMs: number): string {
  const created = new Date(createdAtIso);
  const diffMs = Math.max(0, nowMs - created.getTime());
  const diffMins = Math.floor(diffMs / 60_000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24 && getBucketLabel(createdAtIso, nowMs) === "Today") {
    return `${diffHours}h ago`;
  }
  if (getBucketLabel(createdAtIso, nowMs) === "Yesterday") {
    return created.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  }
  return created.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function MemberNotificationsView({
  notifications,
  onMarkAllRead,
  onToggleRead,
  onDismiss,
  onNavigateAction,
}: MemberNotificationsViewProps) {
  const reduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [renderNow] = useState(() => Date.now());

  const selectedNotification = useMemo(
    () => (selectedId === null ? null : notifications.find((n) => n.id === selectedId) ?? null),
    [notifications, selectedId]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const filtered = useMemo(() => {
    if (filter === "all") return notifications;
    if (filter === "unread") return notifications.filter((n) => !n.read);
    return notifications.filter((n) => n.platform === filter);
  }, [notifications, filter]);

  const grouped = useMemo(() => {
    const order: Array<"Today" | "Yesterday" | "Earlier"> = ["Today", "Yesterday", "Earlier"];
    const buckets: Record<"Today" | "Yesterday" | "Earlier", MemberNotification[]> = {
      Today: [],
      Yesterday: [],
      Earlier: [],
    };
    for (const item of filtered) {
      buckets[getBucketLabel(item.createdAt, renderNow)].push(item);
    }
    return order
      .map((label) => ({ label, items: buckets[label] }))
      .filter((g) => g.items.length > 0);
  }, [filtered, renderNow]);

  const filterTabs: { id: FilterKey; label: string; count?: number }[] = [
    { id: "all", label: "All", count: notifications.length },
    { id: "unread", label: "Unread", count: unreadCount },
    { id: "app", label: "Coach" },
    { id: "email", label: "Billing" },
    { id: "sms", label: "Club" },
  ];

  const handleCardTap = (item: MemberNotification) => {
    setSelectedId(item.id);
    if (!item.read) {
      onToggleRead?.(item.id);
    }
  };

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: APPLE_EASE }}
      className="flex flex-col gap-3 px-3.5 pt-2.5 pb-6 text-[#0f172a] dark:text-white"
    >
      {/* iOS + Telegram Header Row */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2">
          <h2 className="m-0 text-[26px] font-extrabold tracking-[-0.04em]">
            Notifications
          </h2>
          {unreadCount > 0 && (
            <motion.span
              key={unreadCount}
              initial={{ scale: 0.75 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 520, damping: 24 }}
              className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[rgb(var(--apex-primary))] px-1.5 text-[11px] font-extrabold text-[#111317] tabular-nums"
            >
              {unreadCount}
            </motion.span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsMuted((m) => !m)}
            aria-label={isMuted ? "Unmute alerts" : "Mute alerts"}
            title={isMuted ? "Alerts muted" : "Mute non-urgent alerts"}
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-full border transition active:scale-90",
              isMuted
                ? "border-amber-500/35 bg-amber-500/12 text-amber-600 dark:text-amber-300"
                : "border-transparent bg-white text-slate-700 shadow-[0_1px_2px_rgba(16,24,40,0.06)] dark:border-white/10 dark:bg-white/[0.06] dark:text-white/75"
            )}
          >
            {isMuted ? (
              <BellOff className="h-3.5 w-3.5" strokeWidth={2.2} />
            ) : (
              <Bell className="h-3.5 w-3.5" strokeWidth={2.2} />
            )}
          </button>

          {unreadCount > 0 && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1 rounded-full bg-[#111317] px-3.5 py-2 text-[11.5px] font-bold text-[rgb(var(--apex-primary))] shadow-[0_6px_16px_-6px_rgba(17,19,23,0.5)] transition hover:brightness-110 dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
            >
              <CheckCheck className="h-3.5 w-3.5" strokeWidth={2.4} />
              <span>Read all</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Telegram Segmented Filter Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
        {filterTabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                "relative flex shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-bold transition",
                active
                  ? "text-white dark:text-[#111317]"
                  : "bg-white text-slate-600 shadow-[0_1px_2px_rgba(16,24,40,0.06)] hover:text-slate-900 dark:bg-white/[0.06] dark:text-white/65 dark:shadow-none dark:hover:text-white"
              )}
            >
              {active && (
                <motion.span
                  layoutId="notif-filter-pill"
                  transition={{ type: "spring", stiffness: 460, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#111317] dark:bg-[rgb(var(--apex-primary))]"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
              {typeof tab.count === "number" && tab.count > 0 && (
                <span
                  className={cn(
                    "relative z-10 rounded-full px-1.5 py-[1px] text-[9.5px] font-extrabold tabular-nums",
                    tab.id === "unread"
                      ? "bg-[rgb(var(--apex-primary))] text-[#111317]"
                      : active
                        ? "bg-white/20 text-white dark:bg-black/10 dark:text-[#111317]"
                        : "bg-black/[0.05] text-slate-500 dark:bg-white/10 dark:text-white/60"
                  )}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Grouped Notification Feed */}
      {grouped.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center gap-2 rounded-[22px] border border-black/[0.05] bg-white/90 px-6 py-10 text-center shadow-xs dark:border-white/10 dark:bg-white/[0.05]"
        >
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e9f9d0] text-[#4d7c0f] dark:bg-[rgb(var(--apex-primary))]/15 dark:text-[rgb(var(--apex-primary))]">
            <CheckCheck className="h-6 w-6" strokeWidth={2.2} />
          </div>
          <p className="m-0 text-sm font-extrabold tracking-tight">All Caught Up</p>
          <p className="m-0 text-xs text-slate-500 dark:text-white/60">
            {filter === "unread"
              ? "You have no unread notifications."
              : "No notifications in this category right now."}
          </p>
          {filter !== "all" && (
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="mt-1 rounded-full bg-[#111317] px-3.5 py-1.5 text-xs font-bold text-[rgb(var(--apex-primary))]"
            >
              Show all alerts
            </button>
          )}
        </motion.div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {grouped.map((group) => (
            <section key={group.label} className="flex flex-col gap-2">
              <div className="flex items-center justify-between px-1">
                <h3 className="m-0 text-[12px] font-extrabold tracking-tight text-slate-500 dark:text-white/45">
                  {group.label}
                </h3>
                <span className="text-[10.5px] font-semibold text-slate-400 tabular-nums dark:text-white/40">
                  {group.items.length}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <AnimatePresence mode="popLayout" initial={false}>
                  {group.items.map((item) => {
                    const ch = CHANNEL_STYLE[item.platform];
                    const ChannelIcon =
                      item.tag === "Milestone" ? Trophy : ch.icon;
                    const isSelected = selectedId === item.id;

                    return (
                      <motion.article
                        key={item.id}
                        layout
                        initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reduceMotion ? undefined : { opacity: 0, x: -32, scale: 0.96 }}
                        transition={{ duration: 0.24, ease: APPLE_EASE }}
                        className={cn(
                          "group relative overflow-hidden rounded-[22px] border-0 transition-colors",
                          isSelected
                            ? "bg-[#f3f9e6] ring-2 ring-[rgb(var(--apex-primary))] dark:bg-[#1c2410]"
                            : !item.read
                              ? "bg-white shadow-[0_1px_2px_rgba(16,24,40,0.05),0_12px_26px_-14px_rgba(16,24,40,0.2)] dark:bg-[#171b22]"
                              : "bg-white/70 shadow-[0_1px_2px_rgba(16,24,40,0.04)] dark:bg-white/[0.04]"
                        )}
                      >
                        {!item.read && (
                          <span aria-hidden="true" className="absolute top-4 bottom-4 left-0 w-1 rounded-r-full bg-[rgb(var(--apex-primary))]" />
                        )}
                        <button
                          type="button"
                          onClick={() => handleCardTap(item)}
                          className="flex w-full items-start gap-3 border-0 bg-transparent p-3.5 text-left transition active:scale-[0.985]"
                        >
                          {/* Telegram Avatar + Apple Channel Corner Badge */}
                          <div className="relative shrink-0">
                            <div
                              className="grid h-11 w-11 place-items-center rounded-full text-xs font-extrabold tracking-tight text-white shadow-xs"
                              style={{ background: ch.avatarBg }}
                            >
                              {getSenderInitials(item.senderName)}
                            </div>
                            <span
                              className="absolute -right-0.5 -bottom-0.5 grid h-[19px] w-[19px] place-items-center rounded-full text-white ring-2 ring-white dark:ring-[#171b22]"
                              style={{ background: ch.badgeBg }}
                            >
                              <ChannelIcon className="h-2.5 w-2.5" strokeWidth={2.5} />
                            </span>
                          </div>

                          {/* Main Message Content */}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-1.5">
                                {!item.read && (
                                  <span
                                    aria-label="Unread"
                                    className="h-2 w-2 shrink-0 rounded-full bg-[#84cc16]"
                                  />
                                )}
                                <strong className="truncate text-[14px] font-extrabold tracking-tight text-[#0f172a] dark:text-white">
                                  {item.title}
                                </strong>
                              </div>
                              <div className="flex shrink-0 items-center gap-1 pt-0.5 text-[10.5px] font-semibold text-slate-400 tabular-nums dark:text-white/45">
                                <time>{formatSmartTime(item.createdAt, renderNow)}</time>
                                {item.read ? (
                                  <CheckCheck className="h-3.5 w-3.5 text-[#65a30d] dark:text-[rgb(var(--apex-primary))]" strokeWidth={2.3} />
                                ) : (
                                  <Check className="h-3 w-3 text-slate-400" strokeWidth={2.3} />
                                )}
                              </div>
                            </div>

                            <p className="m-0 mt-1 line-clamp-2 text-[12px] leading-relaxed text-slate-600 dark:text-white/70">
                              {item.message}
                            </p>

                            <div className="mt-2 flex items-center justify-between gap-2">
                              <span className="truncate text-[11px] font-semibold text-slate-400 dark:text-white/50">
                                {item.senderName}
                                {item.senderRole ? ` · ${item.senderRole}` : ""}
                              </span>
                              <span
                                className={cn(
                                  "shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-extrabold",
                                  ch.tagClass
                                )}
                              >
                                {item.tag ?? ch.label}
                              </span>
                            </div>
                          </div>
                        </button>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Centered Apple iOS Focus Notification Card Portal */}
      {(() => {
        const portalRoot =
          typeof document !== "undefined"
            ? document.getElementById("member-overlay-root")
            : null;
        const modalUi = (
          <AnimatePresence>
            {selectedNotification && (() => {
              const item = selectedNotification;
              const ch = CHANNEL_STYLE[item.platform];
              const ChannelIcon = item.tag === "Milestone" ? Trophy : ch.icon;
              return (
                <div
                  key={`apple-center-notif-${item.id}`}
                  className="absolute inset-0 z-[95] flex items-center justify-center p-5"
                  role="dialog"
                  aria-modal="true"
                  aria-label={item.title}
                >
                  {/* Frosted Apple Dim Backdrop */}
                  <motion.button
                    type="button"
                    aria-label="Close message preview"
                    initial={reduceMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => setSelectedId(null)}
                    className="absolute inset-0 border-0 bg-black/40 p-0 backdrop-blur-md"
                  />

                  {/* Centered Apple Liquid Glass Card */}
                  <motion.div
                    initial={reduceMotion ? false : { opacity: 0, scale: 0.88, y: 16 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, scale: 0.9, y: 12 }}
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    className="relative z-10 flex w-full max-w-[330px] flex-col items-center rounded-[28px] border border-black/[0.08] bg-white/95 p-5 text-center shadow-[0_28px_60px_-14px_rgba(15,23,42,0.42)] backdrop-blur-2xl dark:border-white/15 dark:bg-[#161922]/95"
                  >
                    {/* Close Button */}
                    <button
                      type="button"
                      onClick={() => setSelectedId(null)}
                      aria-label="Close"
                      className="absolute top-3.5 right-3.5 grid h-7 w-7 place-items-center rounded-full bg-black/[0.06] text-slate-500 transition hover:bg-black/10 active:scale-90 dark:bg-white/10 dark:text-white/75"
                    >
                      <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                    </button>

                    {/* Centered Sender Avatar + Apple App Icon Badge */}
                    <div className="relative mt-1 mb-3">
                      <div
                        className="grid h-14 w-14 place-items-center rounded-[18px] text-base font-extrabold tracking-tight text-white shadow-md"
                        style={{ background: ch.avatarBg }}
                      >
                        {getSenderInitials(item.senderName)}
                      </div>
                      <span
                        className="absolute -right-1 -bottom-1 grid h-6 w-6 place-items-center rounded-[8px] text-white ring-[2.5px] ring-white dark:ring-[#161922]"
                        style={{ background: ch.badgeBg }}
                      >
                        <ChannelIcon className="h-3.5 w-3.5" strokeWidth={2.4} />
                      </span>
                    </div>

                    {/* Tag + Timestamp Pill */}
                    <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-black/[0.045] px-2.5 py-0.5 text-[10px] font-bold text-slate-500 dark:bg-white/10 dark:text-white/65">
                      <span className="text-[#4d7c0f] dark:text-[rgb(var(--apex-primary))]">
                        {item.tag ?? ch.label}
                      </span>
                      <span>·</span>
                      <span>{formatSmartTime(item.createdAt, renderNow)}</span>
                    </div>

                    {/* Centered Headline */}
                    <h3 className="m-0 text-[16.5px] leading-snug font-extrabold tracking-tight text-[#0f172a] dark:text-white">
                      {item.title}
                    </h3>
                    <p className="m-0 mt-0.5 text-[11.5px] font-semibold text-slate-400 dark:text-white/55">
                      {item.senderName}
                      {item.senderRole ? ` · ${item.senderRole}` : ""}
                    </p>

                    {/* Full Message Bubble */}
                    <div className="mt-3.5 w-full rounded-2xl border border-black/[0.05] bg-slate-100/85 px-3.5 py-3 text-[12.5px] leading-relaxed font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-white/85">
                      {item.message}
                    </div>

                    {/* Apple Action Buttons */}
                    <div className="mt-4 flex w-full flex-col gap-2">
                      {item.actionPage && onNavigateAction && (
                        <button
                          type="button"
                          onClick={() => {
                            const target = item.actionPage!;
                            setSelectedId(null);
                            onNavigateAction(target);
                          }}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#111317] py-2.5 text-[12.5px] font-extrabold text-[rgb(var(--apex-primary))] shadow-[0_8px_18px_-8px_rgba(17,19,23,0.6)] transition hover:brightness-105 active:scale-[0.97]"
                        >
                          <span>{item.actionLabel ?? "Open"}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </button>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        {onToggleRead && (
                          <button
                            type="button"
                            onClick={() => onToggleRead(item.id)}
                            className="inline-flex items-center justify-center gap-1 rounded-full border border-black/[0.07] bg-slate-100/90 py-2 text-[11.5px] font-bold text-slate-700 transition hover:bg-slate-200/80 active:scale-95 dark:border-white/10 dark:bg-white/[0.08] dark:text-white/85"
                          >
                            <RotateCw className="h-3 w-3" strokeWidth={2.2} />
                            <span>{item.read ? "Mark unread" : "Mark read"}</span>
                          </button>
                        )}
                        {onDismiss && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(null);
                              onDismiss(item.id);
                            }}
                            className="inline-flex items-center justify-center gap-1 rounded-full bg-rose-500/12 py-2 text-[11.5px] font-bold text-rose-600 transition hover:bg-rose-500/20 active:scale-95 dark:text-rose-400"
                          >
                            <Trash2 className="h-3 w-3" strokeWidth={2.2} />
                            <span>Clear alert</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </div>
              );
            })()}
          </AnimatePresence>
        );
        return portalRoot ? createPortal(modalUi, portalRoot) : modalUi;
      })()}
    </motion.div>
  );
}
