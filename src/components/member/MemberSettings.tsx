"use client";

import { useState, type CSSProperties } from "react";
import {
  BellRing,
  Check,
  ChevronRight,
  CreditCard,
  Eye,
  LogOut,
  MoonStar,
  Pencil,
  QrCode,
  Search,
  Sparkles,
  Sun,
  SwatchBook,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { GymMemberProfileCard } from "@/components/member/GymMemberProfileCard";
import type { MemberAvatarId } from "@/components/member/MemberAvatarCoin";
import { cn } from "@/lib/cn";
import { FLOW_BRIDGE, MEMBER_ACCENTS, type MemberAccentId } from "@/lib/memberAccent";
import type { MemberPageId, MemberProfileData } from "@/data/memberData";

interface MemberSettingsProps {
  profile: MemberProfileData;
  visitsCount?: number;
  avatarId?: MemberAvatarId;
  customPhotoUrl?: string | null;
  accentId: MemberAccentId;
  isDark: boolean;
  unreadNotifications: number;
  onChangeAccent: (id: MemberAccentId) => void;
  onToggleTheme: () => void;
  onOpenAvatarPicker?: () => void;
  onNavigate: (page: MemberPageId) => void;
  onLogout: () => void;
}

type CartoonBadgeKind = "profile" | "visibility" | "billing" | "alerts" | "theme-mode" | "palette" | "logout";

type SettingsRow = {
  id: MemberPageId;
  label: string;
  icon: LucideIcon;
  badgeKind: CartoonBadgeKind;
  detail: string;
};

const ACCOUNT_ROWS: SettingsRow[] = [
  {
    id: "my-profile",
    label: "My Profile",
    icon: UserRound,
    badgeKind: "profile",
    detail: "Personal info, edit & privacy",
  },
];

const MEMBERSHIP_ROWS: SettingsRow[] = [
  {
    id: "membership-details",
    label: "Membership & Billing",
    icon: CreditCard,
    badgeKind: "billing",
    detail: "Plans, dues & invoices",
  },
  {
    id: "notifications",
    label: "Notifications",
    icon: BellRing,
    badgeKind: "alerts",
    detail: "Updates & alerts",
  },
];

const CARTOON_MOODS = [
  { emoji: "💪", label: "Beast Mode" },
  { emoji: "🔥", label: "On Streak" },
  { emoji: "⚡", label: "PR Ready" },
  { emoji: "🧘", label: "Zen Flow" },
];

function CartoonRowBadge({
  kind,
  icon: Icon,
  hasAlert,
}: {
  kind: CartoonBadgeKind;
  icon: LucideIcon;
  hasAlert?: boolean;
}) {
  const reduceMotion = useReducedMotion();

  const paletteMap: Record<CartoonBadgeKind, { bg: string; fg: string }> = {
    profile: { bg: "bg-[#111317] dark:bg-[rgb(var(--apex-primary))]", fg: "text-[rgb(var(--apex-primary))] dark:text-[#111317]" },
    visibility: { bg: "bg-[#38bdf8]", fg: "text-[#111317]" },
    billing: { bg: "bg-[rgb(var(--apex-primary))]", fg: "text-[#111317]" },
    alerts: { bg: "bg-[#fde047]", fg: "text-[#111317]" },
    "theme-mode": { bg: "bg-[#111317] dark:bg-[#a78bfa]", fg: "text-[#fde047] dark:text-[#111317]" },
    palette: { bg: "bg-[rgb(var(--apex-primary))]", fg: "text-[#111317]" },
    logout: { bg: "bg-[#fee2e2] dark:bg-[#ef4444]/20", fg: "text-[#ef4444]" },
  };

  const style = paletteMap[kind];

  return (
    <motion.span
      whileHover={reduceMotion ? undefined : { scale: 1.08, rotate: -4 }}
      transition={{ type: "spring", stiffness: 460, damping: 20 }}
      className={cn(
        "relative grid h-9 w-9 shrink-0 place-items-center rounded-[12px] border-2 border-[#111317] shadow-[0_2.5px_0_#111317] dark:border-white/20 dark:shadow-[0_2.5px_0_rgba(0,0,0,0.85)]",
        style.bg,
        style.fg
      )}
      aria-hidden="true"
    >
      {/* Top glossy cartoon highlight */}
      <span className="pointer-events-none absolute top-0.5 right-1 left-1 h-1.5 rounded-full bg-white/35" />
      <motion.span
        animate={
          reduceMotion
            ? undefined
            : kind === "alerts" && hasAlert
              ? { rotate: [0, -12, 12, -8, 8, 0] }
              : undefined
        }
        transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 2.2 }}
        className="inline-flex items-center justify-center"
      >
        <Icon className="relative z-[1] h-[17px] w-[17px]" strokeWidth={2.4} />
      </motion.span>
    </motion.span>
  );
}

function CartoonStoryAvatar({ initials }: { initials: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative grid h-14 w-14 shrink-0 place-items-center">
      {/* Instagram Story Rotating Gradient Ring */}
      <motion.span
        aria-hidden="true"
        animate={reduceMotion ? undefined : { rotate: 360 }}
        transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 rounded-full p-[2.5px]"
        style={{
          background:
            "conic-gradient(from 0deg, rgb(var(--apex-primary)), #38bdf8, #f472b6, #facc15, rgb(var(--apex-primary)))",
        }}
      >
        <span className="block h-full w-full rounded-full bg-white dark:bg-[#16181d]" />
      </motion.span>

      {/* Cartoon Face Inner Avatar */}
      <div className="relative z-10 grid h-[46px] w-[46px] place-items-center overflow-hidden rounded-full border-2 border-[#111317] bg-[#fde68a]">
        <svg viewBox="0 0 46 46" className="h-full w-full" aria-hidden="true">
          <circle cx="23" cy="24" r="16" fill="#fcd34d" />
          {/* Hair + Active Accent Headband */}
          <path d="M9 20C10 11 16 7.5 23 7.5C30 7.5 36 11 37 20" fill="#111317" />
          <rect
            x="8.5"
            y="16"
            width="29"
            height="5"
            rx="2.5"
            fill="rgb(var(--apex-primary))"
            stroke="#111317"
            strokeWidth="1.6"
          />
          {/* Blinking Cartoon Eyes */}
          <motion.g
            animate={reduceMotion ? undefined : { scaleY: [1, 1, 0.12, 1, 1] }}
            transition={{ duration: 3.6, times: [0, 0.45, 0.49, 0.53, 1], repeat: Infinity }}
            style={{ originY: "25px" }}
          >
            <circle cx="18" cy="25" r="2" fill="#111317" />
            <circle cx="28" cy="25" r="2" fill="#111317" />
            <circle cx="18.6" cy="24.4" r="0.7" fill="#ffffff" />
            <circle cx="28.6" cy="24.4" r="0.7" fill="#ffffff" />
          </motion.g>
          {/* Cheeks & Smile */}
          <ellipse cx="14.5" cy="28.2" rx="2" ry="1.1" fill="#fb7185" opacity="0.7" />
          <ellipse cx="31.5" cy="28.2" rx="2" ry="1.1" fill="#fb7185" opacity="0.7" />
          <path
            d="M18.5 30C20.5 32.5 25.5 32.5 27.5 30"
            fill="none"
            stroke="#111317"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <span className="sr-only">{initials}</span>
      </div>

      {/* Live Online Status Dot */}
      <span
        aria-hidden="true"
        className="absolute right-0.5 bottom-0.5 z-20 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#22c55e] dark:border-[#16181d]"
      />
    </div>
  );
}

function FlowDots({
  fromId,
  toId,
  lit,
}: {
  fromId: MemberAccentId;
  toId: MemberAccentId;
  lit: boolean;
}) {
  const colors = FLOW_BRIDGE[`${fromId}-${toId}`] ?? ["#ffffff"];
  const count = 7;
  return (
    <span className={cn("ms-accent-dots", lit && "is-lit")} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const t = i / (count - 1);
        const colorIndex = Math.min(colors.length - 1, Math.round(t * (colors.length - 1)));
        return (
          <i
            key={i}
            className="ms-accent-dot"
            style={{ backgroundColor: colors[colorIndex], color: colors[colorIndex] }}
          />
        );
      })}
    </span>
  );
}

export default function MemberSettings({
  profile,
  visitsCount = 34,
  avatarId = "lime-coin",
  customPhotoUrl,
  accentId,
  isDark,
  unreadNotifications,
  onChangeAccent,
  onToggleTheme,
  onOpenAvatarPicker,
  onNavigate,
  onLogout,
}: MemberSettingsProps) {
  const reduceMotion = useReducedMotion();
  const [query, setQuery] = useState("");
  const [moodIdx, setMoodIdx] = useState(0);
  const [showClubStatus, setShowClubStatus] = useState(true);
  const normalizedQuery = query.trim().toLowerCase();

  const selectedIndex = Math.max(
    0,
    MEMBER_ACCENTS.findIndex((item) => item.id === accentId)
  );
  const activeAccent = MEMBER_ACCENTS[selectedIndex] ?? MEMBER_ACCENTS[0];
  const currentMood = CARTOON_MOODS[moodIdx];

  const initials = profile.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  const handleTag = `@${profile.name.trim().toLowerCase().replace(/\s+/g, ".")}`;

  const filterRow = (row: SettingsRow) =>
    !normalizedQuery ||
    row.label.toLowerCase().includes(normalizedQuery) ||
    row.detail.toLowerCase().includes(normalizedQuery);

  const accountRows = ACCOUNT_ROWS.filter(filterRow);
  const membershipRows = MEMBERSHIP_ROWS.filter(filterRow);
  const showVisibilityRow =
    !normalizedQuery || "active status online visibility privacy".includes(normalizedQuery);
  const showAppearance =
    !normalizedQuery ||
    "appearance light dark mode theme colour accent preview".includes(normalizedQuery);

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="member-settings px-3.5 pt-2 pb-4"
    >
      {/* Telegram / Instagram Search Pill */}
      <div className="flex items-center gap-2 rounded-2xl border border-black/[0.07] bg-white/85 px-3 py-2 shadow-[0_1px_0_rgba(255,255,255,0.95)_inset,0_6px_16px_-4px_rgba(15,23,42,0.06)] backdrop-blur-xl transition-shadow focus-within:ring-2 focus-within:ring-[rgb(var(--apex-primary)/0.65)] dark:border-white/10 dark:bg-[#1c1c1e]/85">
        <Search className="h-4 w-4 shrink-0 text-[var(--ms-muted)]" strokeWidth={2.2} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search settings, theme, privacy…"
          aria-label="Search settings"
          className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[13.5px] font-medium text-[var(--ms-text)] outline-none placeholder:text-[var(--ms-muted)]"
        />
        {query && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-black/10 text-[var(--ms-text)] dark:bg-white/15"
          >
            <X className="h-3 w-3" strokeWidth={2.5} />
          </motion.button>
        )}
      </div>

      {/* Gym Member Club Card Hero (Front: Platinum ATM Card · Backside: Cartoon Profile & Quick Actions) */}
      {!normalizedQuery && (
        <header>
          <GymMemberProfileCard
            profile={profile}
            visitsCount={visitsCount}
            avatarId={avatarId}
            customPhotoUrl={customPhotoUrl}
            footerTitle="Gym Profile & Pass"
            footerSubtitle={`${profile.phone} · ${profile.gymName}`}
            actionKind="edit"
            onAvatarClick={() => (onOpenAvatarPicker ? onOpenAvatarPicker() : onNavigate("my-profile"))}
            onActionClick={() => onNavigate("my-profile")}
            backContent={
              <div className="flex h-full flex-col justify-between">
                <div className="flex items-center gap-3 pr-12">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigate("my-profile");
                    }}
                    className="border-0 bg-transparent p-0 text-left transition active:scale-95"
                    aria-label="Open profile"
                  >
                    <CartoonStoryAvatar initials={initials} />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h2 className="m-0 truncate text-[15.5px] font-extrabold tracking-tight text-[var(--ms-text)]">
                        {profile.name}
                      </h2>
                      <span
                        title="Verified Pro Member"
                        className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-[rgb(var(--apex-primary))] text-[#111317]"
                      >
                        <Check className="h-2.5 w-2.5" strokeWidth={3.2} />
                      </span>
                    </div>
                    <p className="m-0 truncate text-[11px] font-semibold text-[var(--ms-muted)]">
                      {handleTag} · {profile.plan}
                    </p>

                    <motion.button
                      type="button"
                      whileTap={reduceMotion ? undefined : { scale: 0.92 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setMoodIdx((i) => (i + 1) % CARTOON_MOODS.length);
                      }}
                      className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#111317]/15 bg-[rgb(var(--apex-primary)/0.2)] px-2.5 py-0.5 text-[10px] font-extrabold text-[#111317] transition dark:border-white/15 dark:text-white"
                    >
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={currentMood.emoji}
                          initial={reduceMotion ? false : { scale: 0.5, rotate: -15 }}
                          animate={{ scale: 1, rotate: 0 }}
                          exit={reduceMotion ? undefined : { scale: 0.5, rotate: 15 }}
                          transition={{ type: "spring", stiffness: 500, damping: 22 }}
                          className="inline-block"
                        >
                          {currentMood.emoji}
                        </motion.span>
                      </AnimatePresence>
                      <span>{currentMood.label}</span>
                      <span className="text-[9px] opacity-60">· tap</span>
                    </motion.button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Edit Bio", icon: Pencil, onClick: () => onNavigate("edit-profile") },
                    { label: "Member Pass", icon: QrCode, onClick: () => onNavigate("my-profile") },
                    { label: "Alerts", icon: BellRing, onClick: () => onNavigate("notifications"), badge: unreadNotifications },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <motion.button
                        key={item.label}
                        type="button"
                        whileTap={reduceMotion ? undefined : { scale: 0.93 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          item.onClick();
                        }}
                        className="relative flex flex-col items-center justify-center gap-1 rounded-2xl border border-black/[0.07] bg-[#f8fafc] py-2 text-[10.5px] font-bold text-[var(--ms-text)] transition hover:bg-black/[0.04] dark:border-white/10 dark:bg-white/[0.06] dark:hover:bg-white/[0.1]"
                      >
                        <Icon className="h-3.5 w-3.5 text-[#111317] dark:text-[rgb(var(--apex-primary))]" strokeWidth={2.2} />
                        <span>{item.label}</span>
                        {item.badge ? (
                          <span className="absolute top-1 right-1.5 rounded-full bg-[#FF3B30] px-1.5 text-[8.5px] font-black text-white tabular-nums">
                            {item.badge}
                          </span>
                        ) : null}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            }
          />
        </header>
      )}

      {/* Account Group (Instagram "Your account" + Telegram Online Status) */}
      {(accountRows.length > 0 || showVisibilityRow) && (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04, duration: 0.35 }}
        >
          <h3 className="m-0 mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-[var(--ms-muted)]">
            Your Account
          </h3>
          <div className="ms-group-card">
            {accountRows.map((row, idx) => (
              <motion.button
                key={row.id}
                type="button"
                whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                onClick={() => onNavigate(row.id)}
                className={cn("ms-row", !showVisibilityRow && idx === accountRows.length - 1 && "is-last")}
              >
                <CartoonRowBadge kind={row.badgeKind} icon={row.icon} />
                <div className="min-w-0 flex-1">
                  <span className="block text-[14.5px] font-bold tracking-tight text-[var(--ms-text)]">
                    {row.label}
                  </span>
                  <span className="block truncate text-[11px] text-[var(--ms-muted)]">
                    {row.detail}
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--ms-tertiary)]" strokeWidth={2.3} />
              </motion.button>
            ))}

            {showVisibilityRow && (
              <motion.button
                type="button"
                whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                onClick={() => setShowClubStatus((v) => !v)}
                className="ms-row is-last"
              >
                <CartoonRowBadge kind="visibility" icon={Eye} />
                <div className="min-w-0 flex-1">
                  <span className="block text-[14.5px] font-bold tracking-tight text-[var(--ms-text)]">
                    Club Active Status
                  </span>
                  <span className="block truncate text-[11px] text-[var(--ms-muted)]">
                    {showClubStatus ? "Visible on Score Board & Groups" : "Hidden from live floor status"}
                  </span>
                </div>
                <span
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-black/10 p-0.5 transition-colors dark:border-white/15",
                    showClubStatus ? "bg-[rgb(var(--apex-primary))]" : "bg-[#111317]/18 dark:bg-white/15"
                  )}
                >
                  <motion.span
                    layout
                    transition={{ type: "spring", stiffness: 520, damping: 30 }}
                    className={cn(
                      "h-5 w-5 rounded-full bg-white shadow-sm",
                      showClubStatus ? "ml-auto" : "mr-auto"
                    )}
                  />
                </span>
              </motion.button>
            )}
          </div>
        </motion.section>
      )}

      {/* Membership & Communication Group */}
      {membershipRows.length > 0 && (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.35 }}
        >
          <h3 className="m-0 mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-[var(--ms-muted)]">
            Membership &amp; Activity
          </h3>
          <div className="ms-group-card">
            {membershipRows.map((row, idx) => (
              <motion.button
                key={row.id}
                type="button"
                whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                onClick={() => onNavigate(row.id)}
                className={cn("ms-row", idx === membershipRows.length - 1 && "is-last")}
              >
                <CartoonRowBadge
                  kind={row.badgeKind}
                  icon={row.icon}
                  hasAlert={row.id === "notifications" && unreadNotifications > 0}
                />
                <div className="min-w-0 flex-1">
                  <span className="block text-[14.5px] font-bold tracking-tight text-[var(--ms-text)]">
                    {row.label}
                  </span>
                  <span className="block truncate text-[11px] text-[var(--ms-muted)]">
                    {row.detail}
                  </span>
                </div>
                {row.id === "membership-details" && (
                  <span className="rounded-full border border-black/[0.06] bg-black/[0.045] px-2.5 py-0.5 text-[11px] font-bold text-[var(--ms-muted)] dark:border-white/10 dark:bg-white/10">
                    {profile.daysRemaining}d left
                  </span>
                )}
                {row.id === "notifications" && unreadNotifications > 0 && (
                  <motion.span
                    animate={reduceMotion ? undefined : { scale: [1, 1.12, 1] }}
                    transition={{ duration: 1.8, repeat: Infinity }}
                    className="rounded-full bg-[#FF3B30] px-2 py-0.5 text-[11px] font-extrabold text-white tabular-nums shadow-xs"
                  >
                    {unreadNotifications}
                  </motion.span>
                )}
                <ChevronRight className="h-4 w-4 shrink-0 text-[var(--ms-tertiary)]" strokeWidth={2.3} />
              </motion.button>
            ))}
          </div>
        </motion.section>
      )}

      {/* Appearance & Accent Colour Group (Telegram Theme Preview + Cartoon Orbs) */}
      {showAppearance && (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.35 }}
        >
          <h3 className="m-0 mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-[var(--ms-muted)]">
            Appearance
          </h3>
          <div className="ms-group-card">
            {/* Telegram-Style Live Cartoon Theme Preview */}
            <div className="p-3.5 pb-2">
              <div
                className={cn(
                  "relative overflow-hidden rounded-[18px] border-2 border-[#111317] p-3 transition-colors duration-300",
                  isDark ? "bg-[#090b10] text-white border-white/15" : "bg-[#f4f7fb] text-[#111317]"
                )}
              >
                <div className="mb-2 flex items-center justify-between text-[10px] font-extrabold opacity-75">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="h-3 w-3" style={{ color: activeAccent.hex }} />
                    Live Theme Preview
                  </span>
                  <span className="rounded-full bg-black/10 px-2 py-0.5 dark:bg-white/10">
                    {isDark ? "OLED" : "Daylight"} · {activeAccent.label}
                  </span>
                </div>

                {/* Mini Animated Cartoon Chat Bubbles */}
                <div className="flex flex-col gap-1.5">
                  <motion.div
                    initial={false}
                    animate={reduceMotion ? undefined : { x: [0, 2, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    className={cn(
                      "w-fit max-w-[78%] rounded-2xl rounded-bl-sm border px-2.5 py-1.5 text-[11px] font-semibold shadow-2xs",
                      isDark
                        ? "border-white/10 bg-white/10 text-white"
                        : "border-black/10 bg-white text-[#111317]"
                    )}
                  >
                    Hey! Ready for rooftop yoga? 🧘
                  </motion.div>

                  <motion.div
                    key={`${accentId}-${isDark}`}
                    initial={reduceMotion ? false : { scale: 0.94, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 420, damping: 24 }}
                    className="ml-auto flex w-fit max-w-[82%] items-center gap-1.5 rounded-2xl rounded-br-sm border-2 border-[#111317] px-2.5 py-1.5 text-[11px] font-extrabold shadow-[0_2px_0_#111317]"
                    style={{
                      backgroundColor: activeAccent.hex,
                      color: activeAccent.id === "green" || activeAccent.id === "yellow" ? "#111317" : "#ffffff",
                    }}
                  >
                    <span>On my way! {currentMood.emoji}</span>
                    <span className="text-[9px] opacity-80">✓✓</span>
                  </motion.div>
                </div>
              </div>
            </div>

            {/* Dark/Light Mode Row with Animated Sun/Moon Thumb */}
            <motion.button
              type="button"
              whileTap={reduceMotion ? undefined : { scale: 0.985 }}
              onClick={onToggleTheme}
              className="ms-row"
            >
              <CartoonRowBadge kind="theme-mode" icon={isDark ? MoonStar : Sun} />
              <div className="min-w-0 flex-1">
                <span className="block text-[14.5px] font-bold tracking-tight text-[var(--ms-text)]">
                  {isDark ? "OLED Dark Mode" : "Light Mode"}
                </span>
                <span className="block text-[11px] text-[var(--ms-muted)]">
                  {isDark ? "Pure black OLED contrast" : "Clean daytime glass surface"}
                </span>
              </div>
              <span
                className={cn(
                  "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border border-black/15 p-0.5 transition-colors dark:border-white/20",
                  isDark ? "bg-[rgb(var(--apex-primary))]" : "bg-[#111317]/15"
                )}
              >
                <motion.span
                  layout
                  transition={{ type: "spring", stiffness: 520, damping: 28 }}
                  className={cn(
                    "grid h-[22px] w-[22px] place-items-center rounded-full bg-white text-[#111317] shadow-sm",
                    isDark ? "ml-auto" : "mr-auto"
                  )}
                >
                  {isDark ? (
                    <MoonStar className="h-3 w-3" strokeWidth={2.5} />
                  ) : (
                    <Sun className="h-3 w-3 text-[#f59e0b]" strokeWidth={2.5} />
                  )}
                </motion.span>
              </span>
            </motion.button>

            {/* Dotted Flow Accent Theme Picker with Bouncy Cartoon Orbs */}
            <div className="px-4 pt-3.5 pb-4">
              <div className="mb-3.5 flex items-center gap-3">
                <CartoonRowBadge kind="palette" icon={SwatchBook} />
                <div>
                  <p className="m-0 text-[14.5px] font-bold tracking-tight text-[var(--ms-text)]">
                    Colour theme
                  </p>
                  <p className="m-0 text-[11px] text-[var(--ms-muted)]">
                    Applies across navigation, cards &amp; accents
                  </p>
                </div>
              </div>

              <div className="ms-accent-path" role="listbox" aria-label="Member colour themes">
                {MEMBER_ACCENTS.map((item, index) => {
                  const isOn = accentId === item.id;
                  const prev = index > 0 ? MEMBER_ACCENTS[index - 1] : null;
                  const bridgeLit = selectedIndex === index || selectedIndex === index - 1;
                  const darkInkNode = item.id === "green" || item.id === "yellow";
                  return (
                    <div key={item.id} className="ms-accent-step">
                      {prev && <FlowDots fromId={prev.id} toId={item.id} lit={bridgeLit} />}
                      <motion.button
                        type="button"
                        role="option"
                        aria-selected={isOn}
                        aria-label={item.label}
                        whileTap={reduceMotion ? undefined : { scale: 0.85 }}
                        animate={
                          reduceMotion
                            ? undefined
                            : isOn
                              ? { y: -2, scale: 1.08 }
                              : { y: 0, scale: 1 }
                        }
                        transition={{ type: "spring", stiffness: 460, damping: 22 }}
                        className={cn(
                          "ms-accent-node relative z-[1] flex flex-col items-center gap-2 border-0 bg-transparent p-0",
                          isOn && "is-selected"
                        )}
                        style={{ "--ms-node": item.hex } as CSSProperties}
                        onClick={() => onChangeAccent(item.id)}
                      >
                        <span className="ms-accent-orb" aria-hidden="true" />
                        <AnimatePresence>
                          {isOn && (
                            <motion.span
                              initial={reduceMotion ? false : { scale: 0, rotate: -35 }}
                              animate={{ scale: 1, rotate: 0 }}
                              exit={reduceMotion ? undefined : { scale: 0 }}
                              transition={{ type: "spring", stiffness: 520, damping: 20 }}
                              className={cn(
                                "absolute -top-0.5 right-[calc(50%-1rem)] inline-flex h-4 w-4 items-center justify-center rounded-full border-2 border-[var(--ms-card)] bg-[var(--ms-node)] shadow-xs",
                                darkInkNode ? "text-[#111317]" : "text-white"
                              )}
                              aria-hidden="true"
                            >
                              <Check className="h-2 w-2" strokeWidth={3.2} />
                            </motion.span>
                          )}
                        </AnimatePresence>
                        <span
                          className={cn(
                            "rounded-full border border-transparent px-2 py-0.5 text-[10px] font-bold transition-colors",
                            isOn && "border-[var(--ms-node)] bg-[color-mix(in_srgb,var(--ms-node)_16%,transparent)]"
                          )}
                        >
                          {item.label}
                        </span>
                      </motion.button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.section>
      )}

      {normalizedQuery && accountRows.length === 0 && membershipRows.length === 0 && !showVisibilityRow && !showAppearance && (
        <div className="rounded-2xl border border-black/[0.05] bg-[var(--ms-card)] px-4 py-8 text-center">
          <p className="m-0 text-sm font-bold text-[var(--ms-text)]">No matching settings</p>
          <p className="m-0 mt-1 text-xs text-[var(--ms-muted)]">Try searching for profile, password, or theme.</p>
        </div>
      )}

      {/* Log Out */}
      {!normalizedQuery && (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.35 }}
        >
          <div className="ms-group-card">
            <motion.button
              type="button"
              whileTap={reduceMotion ? undefined : { scale: 0.985 }}
              onClick={onLogout}
              className="ms-row is-last"
            >
              <CartoonRowBadge kind="logout" icon={LogOut} />
              <span className="flex-1 text-[14.5px] font-bold text-[#ef4444]">Log Out</span>
              <span className="rounded-full bg-[#ef4444]/10 px-2.5 py-0.5 text-[10.5px] font-bold text-[#ef4444]">
                Reset demo
              </span>
            </motion.button>
          </div>
        </motion.section>
      )}
    </motion.div>
  );
}
