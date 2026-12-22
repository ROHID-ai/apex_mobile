"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import {
  Bell,
  CalendarDays,
  ChevronLeft,
  CreditCard,
  Crown,
  Gem,
  Medal,
  Dumbbell,
  Home,
  Lock,
  Moon,
  QrCode,
  Send,
  Settings,
  Sun,
  Trophy,
  UserRound,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import IPhone18ProMaxFrame, { type DeviceModelId } from "@/components/iphone/IPhone18ProMaxFrame";
import studioStyles from "./MemberMobileStudio.module.css";
import MemberMobileBottomNav from "@/components/member/MemberMobileBottomNav";
import MemberDashboard from "@/components/member/MemberDashboard";
import MemberPlans from "@/components/member/MemberPlans";
import MemberAttendance from "@/components/member/MemberAttendance";
import MemberSettings from "@/components/member/MemberSettings";
import CartoonMemberBoard from "@/components/member/CartoonMemberBoard";
import ApexLaunchSplash from "@/components/member/ApexLaunchSplash";
import ApexWelcomeGate, { RETURNING_KEY } from "@/components/member/ApexWelcomeGate";
import {
  AvatarPickerModal,
  MEMBER_AVATARS,
  MemberAvatarCoin,
  type MemberAvatarId,
} from "@/components/member/MemberAvatarCoin";
import MemberSkeletonViewer from "@/components/member/MemberSkeletonViewer";
import MemberMessagesView from "@/components/member/MemberMessagesView";
import GroupQrModal from "@/components/member/GroupQrModal";
import {
  ChangePasswordPage,
  EditProfilePage,
  MemberNotificationsPage,
  MemberProfilePage,
  MembershipDetailsPage,
} from "@/components/member/MemberSubpages";
import QrScannerOverlay, { type AttendanceSuccessInfo } from "@/components/member/QrScannerOverlay";
import {
  INITIAL_ATTENDANCE,
  INITIAL_CHAT_THREADS,
  INITIAL_MEMBER_PROFILE,
  INITIAL_NOTIFICATIONS,
  JOINABLE_QR_GROUPS,
  type AttendanceRecord,
  type ChatMessage,
  type ChatReplyRef,
  type ChatThread,
  type MemberNotification,
  type MemberPageId,
  type MemberProfileData,
} from "@/data/memberData";
import { getMemberAccent, type MemberAccentId } from "@/lib/memberAccent";
import { WORKOUT_CATALOG, getDailyWorkout, getLocalIsoDay } from "@/data/workoutCatalog";
import { cn } from "@/lib/cn";

const PAGE_LABELS: Record<MemberPageId, string> = {
  dashboard: "Home",
  "my-workout": "Workout",
  "my-diet": "Diet",
  "my-attendance": "Visits",
  "member-board": "Member Board",
  settings: "Settings",
  "my-profile": "My Profile",
  "edit-profile": "Edit Profile",
  "change-password": "Password",
  "membership-details": "Membership",
  notifications: "Alerts",
  chat: "Messages",
};

const PAGE_SUBTITLES: Record<MemberPageId, string> = {
  dashboard: "Member Studio",
  "my-workout": "Training Split",
  "my-diet": "Daily Macros",
  "my-attendance": "Gate History",
  "member-board": "Arena & Ranks",
  settings: "Preferences",
  "my-profile": "Athlete Pass",
  "edit-profile": "Update Details",
  "change-password": "Security",
  "membership-details": "Subscription",
  notifications: "Club Updates",
  chat: "Direct & Groups",
};

const PAGE_ICONS: Record<MemberPageId, LucideIcon> = {
  dashboard: Home,
  "my-workout": Dumbbell,
  "my-diet": Utensils,
  "my-attendance": CalendarDays,
  "member-board": Trophy,
  settings: Settings,
  "my-profile": UserRound,
  "edit-profile": UserRound,
  "change-password": Lock,
  "membership-details": CreditCard,
  notifications: Bell,
  chat: Send,
};

function buildIncomingReply(thread: ChatThread, incomingHint?: string): ChatMessage {
  const hint = (incomingHint ?? "").toLowerCase();
  const time = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const id = `in-${Date.now()}-${Math.round(Math.random() * 999)}`;

  if (thread.id === "coach-vikram") {
    let text = "Got it! Keep your tempo crisp (3-1-1) and log your top set inside the Workout tab.";
    if (hint.includes("30") || hint.includes("pr") || hint.includes("weight") || hint.includes("bump")) {
      text = "Go for the 2.5kg jump on set 2 if set 1 moves fast! Tag me after your session.";
    } else if (hint.includes("check") || hint.includes("ready") || hint.includes("on my way")) {
      text = "Awesome — Platform 2 is warmed up for you. Scan the front desk QR when you walk in!";
    } else if (!incomingHint) {
      text = "Quick reminder: progressive overload chest & shoulder session starts at 6:30 PM 💪";
    }
    return { id, sender: "coach", senderName: "Coach Vikram Nair", senderInitials: "VN", text, time };
  }

  if (thread.id === "coach-meera") {
    const text = incomingHint
      ? "Perfect! Hold each thoracic rotation for 45 seconds before touching heavy weights."
      : "Hi Aarav! Studio B has foam rollers & bands set up whenever you're ready for mobility.";
    return { id, sender: "coach", senderName: "Coach Meera Kapoor", senderInitials: "MK", text, time };
  }

  if (thread.id === "grp-nutrition") {
    const text = incomingHint
      ? "Solid macro balance! Hydrate with 500ml water + electrolytes before lifting."
      : "Ananya just shared a 45g protein post-workout shake recipe in the pinned notes 🥤";
    return { id, sender: "peer", senderName: "Ananya Rao", senderInitials: "AR", text, time };
  }

  if (thread.id === "grp-shred") {
    const text = incomingHint
      ? "See you at the turf track! We start with 4 rounds of 30s sled pushes."
      : "6AM Shred roll call! Reply 🔥 if you are hitting tomorrow's HIIT circuit.";
    return { id, sender: "coach", senderName: "Coach Meera Kapoor", senderInitials: "MK", text, time };
  }

  if (thread.id === "grp-pr") {
    const text = incomingHint
      ? "I'm near Bench 1 right now — happy to give you a clean lift-off!"
      : "Devansh just racked 105kg for 3 clean reps! Who's next on Bench 1?";
    return { id, sender: "peer", senderName: "Devansh Kulkarni", senderInitials: "DK", text, time };
  }

  const groupReply = incomingHint
    ? "Let's go!! Drop by Rack 3 when you warm up — we've got a crew training together."
    : "Rohan & Kabir are on Platform 2 right now — join in or scan the Group QR to invite a buddy!";
  return {
    id,
    sender: "peer",
    senderName: "Rohan Verma",
    senderInitials: "RV",
    text: groupReply,
    time,
  };
}

const subscribeHydration = () => () => {};
const getClientHydrated = () => true;
const getServerHydrated = () => false;

const TIER_FX = {
  basic: { label: "Basic", sub: "Green Member", icon: Medal, bg: "radial-gradient(circle at 50% 40%, #1d2a08, #050702 70%)", metal: "linear-gradient(135deg,#e4fb8a,#c5f135,#8fc41a)", ink: "#0b1204", glow: "rgba(197,241,53,0.6)" },
  pro: { label: "Pro", sub: "Platinum Member", icon: Gem, bg: "radial-gradient(circle at 50% 40%, #2a3140, #05070b 70%)", metal: "linear-gradient(135deg,#ffffff,#dfe5ef,#aeb9cc,#eef2f8)", ink: "#0d121b", glow: "rgba(190,205,235,0.6)" },
  premium: { label: "Premium", sub: "Luxury Gold Member", icon: Crown, bg: "radial-gradient(circle at 50% 40%, #3a2a08, #080500 70%)", metal: "linear-gradient(135deg,#fff1b8,#e6c25a,#b8872a,#f3d577)", ink: "#2a1c02", glow: "rgba(230,185,70,0.7)" },
} as const;

function TierTransform({ tier, reduceMotion }: { tier: "basic" | "pro" | "premium"; reduceMotion: boolean }) {
  const fx = TIER_FX[tier];
  const Icon = fx.icon;
  return (
    <motion.div
      role="status"
      aria-label={`Plan changed to ${fx.label}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06, filter: "blur(10px)" }}
      transition={{ duration: 0.45 }}
      className="pointer-events-none absolute inset-0 z-[96] flex flex-col items-center justify-center text-white"
      style={{ background: fx.bg }}
    >
      {!reduceMotion && (
        <>
          {[0, 0.25, 0.5].map((d) => (
            <motion.span
              key={d}
              aria-hidden="true"
              className="absolute h-44 w-44 rounded-full border-2"
              style={{ borderColor: fx.glow }}
              initial={{ scale: 0.4, opacity: 0.9 }}
              animate={{ scale: 3.2, opacity: 0 }}
              transition={{ duration: 1.5, delay: 0.25 + d, ease: "easeOut" }}
            />
          ))}
          <motion.span
            aria-hidden="true"
            className="absolute inset-y-0 w-1/3 -skew-x-12"
            style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)" }}
            initial={{ x: "-160%" }}
            animate={{ x: "420%" }}
            transition={{ duration: 1.1, delay: 0.5, ease: "easeInOut" }}
          />
        </>
      )}
      <motion.div
        initial={reduceMotion ? false : { scale: 0.2, rotate: -30, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 230, damping: 15, delay: 0.2 }}
        className="grid h-28 w-28 place-items-center rounded-full"
        style={{ background: fx.metal, color: fx.ink, boxShadow: `0 0 60px ${fx.glow}, inset 0 2px 0 rgba(255,255,255,0.6)` }}
      >
        <Icon className="h-12 w-12" strokeWidth={1.8} />
      </motion.div>
      <motion.p
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, duration: 0.5 }}
        className="m-0 mt-6 text-[11px] font-bold tracking-[0.3em] text-white/60 uppercase"
      >
        Plan upgraded
      </motion.p>
      <motion.h2
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.5 }}
        className="m-0 mt-1.5 text-[30px] font-black tracking-tight"
        style={{ background: fx.metal, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent" }}
      >
        {fx.label}
      </motion.h2>
      <motion.p
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.95 }}
        className="m-0 mt-1 text-[12px] font-medium text-white/65"
      >
        {fx.sub}
      </motion.p>
    </motion.div>
  );
}

export default function MemberMobileStudio() {
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    getClientHydrated,
    getServerHydrated
  );

  if (!isHydrated) {
    return (
      <main
        suppressHydrationWarning
        className="studio-stage flex min-h-screen w-full items-center justify-center bg-[#f7f8f9]"
      />
    );
  }

  return <MemberMobileStudioInner />;
}

function MemberMobileStudioInner() {
  const [isDark, setIsDark] = useState(false);
  const [accentId, setAccentId] = useState<MemberAccentId>("violet");
  const [deviceModel, setDeviceModel] = useState<DeviceModelId>("iphone");

  const [currentPage, setCurrentPage] = useState<MemberPageId>("dashboard");
  const [prevPage, setPrevPage] = useState<MemberPageId>("dashboard");
  const [profile, setProfile] = useState<MemberProfileData>(INITIAL_MEMBER_PROFILE);
  // Shown for a moment after a paid plan change while the whole app re-themes to the new tier.
  const [tierUpgrade, setTierUpgrade] = useState<{ tier: "basic" | "pro" | "premium"; key: number } | null>(null);
  const handlePlanChanged = (plan: { id: string; name: string; durationMonths: number }) => {
    const tier = (plan.id === "premium" || plan.id === "pro" ? plan.id : "basic") as "basic" | "pro" | "premium";
    const start = new Date();
    const end = new Date(start);
    end.setMonth(end.getMonth() + plan.durationMonths);
    const iso = (d: Date) => d.toISOString().slice(0, 10);
    setProfile((prev) => ({
      ...prev,
      plan: plan.name,
      planTier: tier,
      status: "Active",
      startDate: iso(start),
      endDate: iso(end),
      daysRemaining: Math.round((end.getTime() - start.getTime()) / 86_400_000),
      paymentStatus: "paid",
      paymentNote: "All dues settled",
    }));
    if (tier !== profile.planTier) setTierUpgrade({ tier, key: Date.now() });
  };
  useEffect(() => {
    if (!tierUpgrade) return;
    const id = window.setTimeout(() => setTierUpgrade(null), 2600);
    return () => window.clearTimeout(id);
  }, [tierUpgrade]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(INITIAL_ATTENDANCE);
  const [notifications, setNotifications] = useState<MemberNotification[]>(INITIAL_NOTIFICATIONS);
  const [chatThreads, setChatThreads] = useState<ChatThread[]>(() => [
    ...INITIAL_CHAT_THREADS,
    ...JOINABLE_QR_GROUPS,
  ]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [typingThreadId, setTypingThreadId] = useState<string | null>(null);
  const [qrModalState, setQrModalState] = useState<{
    open: boolean;
    mode: "join" | "share";
    group: ChatThread | null;
  }>({ open: false, mode: "join", group: null });

  const [activeSessionStart, setActiveSessionStart] = useState<number | null>(null);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [successInfo, setSuccessInfo] = useState<AttendanceSuccessInfo | null>(null);
  const [phoneToast, setPhoneToast] = useState<string | null>(null);
  const [dailyShuffleStep, setDailyShuffleStep] = useState(0);
  const [requestedWorkout, setRequestedWorkout] = useState<{ id: string; nonce: number } | null>(null);
  const [isLoadingView, setIsLoadingView] = useState(false);
  const [splashMode, setSplashMode] = useState<"launch" | "login" | null>("launch");
  const [showWelcomeGate, setShowWelcomeGate] = useState(true);
  const [avatarId, setAvatarId] = useState<MemberAvatarId>("m-aesthetic");
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string | null>(null);
  const [isAvatarPickerOpen, setIsAvatarPickerOpen] = useState(false);

  const reduceMotion = useReducedMotion();
  const [isScrolled, setIsScrolled] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const scrollYVal = useMotionValue(0);
  const scrollProgressVal = useMotionValue(0);
  const smoothScrollY = useSpring(scrollYVal, { stiffness: 320, damping: 32, mass: 0.45 });
  const smoothProgress = useSpring(scrollProgressVal, { stiffness: 280, damping: 34, mass: 0.35 });

  const frostVeilOpacity = useTransform(smoothScrollY, [0, 64], [0, 1]);
  const sheenX = useTransform(smoothScrollY, [0, 320], ["-45%", "135%"]);
  const sheenOpacity = useTransform(smoothScrollY, [0, 20, 280], [0, 0.55, 0.22]);
  const silkShiftX = useTransform(smoothScrollY, [0, 240], [0, 34]);
  const waveCounterShiftX = useTransform(smoothScrollY, [0, 240], [0, -26]);
  const silkOpacity = useTransform(smoothScrollY, [0, 80], [1, 0.58]);
  const subtitleFade = useTransform(smoothScrollY, [0, 56], [1, 0.58]);
  const progressBarOpacity = useTransform(smoothScrollY, [0, 18], [0, 0.92]);

  const navTimerRef = useRef<number | null>(null);
  const splashModeRef = useRef<"launch" | "login" | null>("launch");
  const activeThreadIdRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
      }
    };
  }, []);

  const handleSplashComplete = useCallback(() => {
    const completedMode = splashModeRef.current;
    splashModeRef.current = null;
    setSplashMode(null);
    setIsLoadingView(false);

    if (completedMode === "login") {
      setCurrentPage("dashboard");
      setPhoneToast(`Signed in as ${profile.name}`);
      window.setTimeout(() => setPhoneToast(null), 2600);
    }
  }, [profile.name]);

  // Signed-in members go straight into the app (no welcome / unlock page). Logging out brings the sign-in back.
  useEffect(() => {
    try {
      // Read after hydration (storage doesn't exist on the server), so this has to happen in an effect.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (window.localStorage.getItem(RETURNING_KEY)) setShowWelcomeGate(false);
    } catch {
      /* storage unavailable: keep the sign-in gate */
    }
  }, []);

  const handleReloginDemo = () => {
    try {
      window.localStorage.removeItem(RETURNING_KEY);
    } catch {
      /* ignore */
    }
    setShowWelcomeGate(true);
  };

  const handleWelcomeSignIn = () => {
    setShowWelcomeGate(false);
    setCurrentPage("dashboard");
    setPhoneToast(`Signed in as ${profile.name}`);
    window.setTimeout(() => setPhoneToast(null), 2600);
  };

  // Sync dark class on <html> and browser theme-color for notch / status bar
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", isDark ? "#000000" : "#f7f8f9");
    }
  }, [isDark]);

  // Update active session timer every second for live Check-In -> Check-Out monitoring
  useEffect(() => {
    if (!activeSessionStart) return;
    const id = window.setInterval(() => setNowTick(Date.now()), 1_000);
    return () => window.clearInterval(id);
  }, [activeSessionStart]);

  const activeSessionMins = activeSessionStart
    ? Math.max(1, Math.round((nowTick - activeSessionStart) / 60_000))
    : null;

  // Scroll to top when switching page and show brief view skeleton
  const navigateTo = (page: MemberPageId) => {
    if (page !== currentPage) {
      setPrevPage(currentPage);
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
      }
      setIsLoadingView(true);
      navTimerRef.current = window.setTimeout(() => {
        setIsLoadingView(false);
        navTimerRef.current = null;
      }, 180);
    }
    setCurrentPage(page);
    if (page !== "chat") {
      setActiveThreadId(null);
      activeThreadIdRef.current = null;
    }
    scrollYVal.set(0);
    scrollProgressVal.set(0);
    setIsScrolled(false);
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isInnerPage =
    currentPage === "member-board" ||
    currentPage === "chat" ||
    currentPage === "notifications" ||
    currentPage === "my-profile" ||
    currentPage === "edit-profile" ||
    currentPage === "change-password" ||
    currentPage === "membership-details";

  const handleBackNavigation = () => {
    if (currentPage === "chat" && activeThreadId !== null) {
      setActiveThreadId(null);
      activeThreadIdRef.current = null;
      return;
    }
    const settingsChildren: MemberPageId[] = ["my-profile", "edit-profile", "change-password", "membership-details"];
    if (settingsChildren.includes(currentPage)) {
      navigateTo("settings");
      return;
    }
    navigateTo(prevPage !== currentPage ? prevPage : "dashboard");
  };

  const showToast = (msg: string) => {
    setPhoneToast(msg);
    window.setTimeout(() => setPhoneToast(null), 2600);
  };

  useEffect(() => {
    const todayKey = `apex-daily-workout-step:${getLocalIsoDay(new Date())}`;
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(todayKey);
        if (saved !== null) {
          const parsed = Number.parseInt(saved, 10);
          if (Number.isFinite(parsed) && parsed >= 0) {
            setDailyShuffleStep(parsed);
          }
        }
        const savedPhoto = window.localStorage.getItem("apex-member-custom-photo-v1");
        if (savedPhoto && savedPhoto.startsWith("data:image/")) {
          setCustomPhotoUrl(savedPhoto);
        }
        const savedAvatar = window.localStorage.getItem("apex-member-avatar-v1");
        if (
          savedAvatar === "custom" ||
          (savedAvatar && MEMBER_AVATARS.some((item) => item.id === savedAvatar))
        ) {
          setAvatarId(savedAvatar as MemberAvatarId);
        }
      } catch {
        // Ignore restricted storage environments
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSelectAvatar = (nextId: MemberAvatarId, uploadedDataUrl?: string) => {
    setAvatarId(nextId);
    if (uploadedDataUrl) {
      setCustomPhotoUrl(uploadedDataUrl);
      try {
        window.localStorage.setItem("apex-member-custom-photo-v1", uploadedDataUrl);
      } catch {
        // Ignore quota/storage limits
      }
    }
    try {
      window.localStorage.setItem("apex-member-avatar-v1", nextId);
    } catch {
      // Ignore restricted storage environments
    }
    const label =
      nextId === "custom"
        ? "Your Photo"
        : MEMBER_AVATARS.find((item) => item.id === nextId)?.label ?? "Selected";
    showToast(`Avatar updated to ${label}`);
  };

  const handleUploadCustomPhoto = (dataUrl: string) => {
    handleSelectAvatar("custom", dataUrl);
  };

  const handleShuffleDailyWorkout = () => {
    const now = new Date();
    const nextStep = (dailyShuffleStep + 1) % WORKOUT_CATALOG.length;
    setDailyShuffleStep(nextStep);
    try {
      window.localStorage.setItem(
        `apex-daily-workout-step:${getLocalIsoDay(now)}`,
        String(nextStep)
      );
    } catch {
      // Ignore restricted storage environments
    }
    const nextWorkout = getDailyWorkout(now, nextStep);
    showToast(`Shuffled to ${nextWorkout.title} Workout`);
  };

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const streakDays = useMemo(() => {
    const days = new Set(attendance.map((r) => r.dateIso));
    if (days.size === 0) return 0;
    const toIso = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);
    if (!days.has(toIso(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    let count = 0;
    while (days.has(toIso(cursor))) {
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }, [attendance]);

  const totalUnreadMessages = useMemo(
    () =>
      chatThreads
        .filter((t) => t.joined)
        .reduce((sum, t) => sum + t.unreadCount, 0),
    [chatThreads]
  );

  const activeThread = useMemo(
    () => chatThreads.find((t) => t.id === activeThreadId && t.joined) ?? null,
    [chatThreads, activeThreadId]
  );

  const groupThreads = useMemo(
    () => chatThreads.filter((t) => t.kind === "group"),
    [chatThreads]
  );

  const latestNotification = useMemo(
    () => notifications.find((n) => !n.read) ?? notifications[0] ?? null,
    [notifications]
  );

  const membersInGymToday = activeSessionStart !== null ? 25 : 24;

  const accent = getMemberAccent(accentId);
  const accentVars = {
    "--apex-primary": accent.rgb,
    "--apex-primary-hover": accent.rgb,
    "--apex-on-primary": accent.onPrimaryRgb,
    "--member-accent": accent.hex,
    "--md-lime": accent.hex,
  } as CSSProperties;

  const initials = profile.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  const toggleCheckSession = (viaScanner: boolean) => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const todayIso = `${yyyy}-${mm}-${dd}`;
    const timeLabel = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

    if (!activeSessionStart) {
      // Check In
      const newRecord: AttendanceRecord = {
        id: Date.now(),
        dateIso: todayIso,
        checkInIso: now.toISOString(),
        checkOutIso: null,
        durationMinutes: null,
        durationSeconds: null,
      };
      setAttendance((prev) => [newRecord, ...prev]);
      setActiveSessionStart(now.getTime());
      setNowTick(now.getTime());
      if (viaScanner) {
        setIsScannerOpen(false);
        setSuccessInfo({
          checkedOut: false,
          time: timeLabel,
          detail: "Checked in · Monitoring time live",
        });
      } else {
        showToast(`Checked in at ${timeLabel} · Monitoring live`);
      }
    } else {
      // Check Out — compute exact monitored Check-In -> Check-Out duration
      const elapsedSec = Math.max(1, Math.round((now.getTime() - activeSessionStart) / 1000));
      const durMins = Math.max(1, Math.round(elapsedSec / 60));
      const earnedPts = 100 + Math.floor(elapsedSec / 15);
      const durLabel =
        elapsedSec < 60
          ? `${elapsedSec}s`
          : `${Math.floor(durMins / 60) ? `${Math.floor(durMins / 60)}h ` : ""}${durMins % 60}m`;

      setAttendance((prev) =>
        prev.map((rec, idx) =>
          idx === 0 && !rec.checkOutIso
            ? {
                ...rec,
                checkOutIso: now.toISOString(),
                durationMinutes: durMins,
                durationSeconds: elapsedSec,
              }
            : rec
        )
      );
      setActiveSessionStart(null);
      if (viaScanner) {
        setIsScannerOpen(false);
        setSuccessInfo({
          checkedOut: true,
          time: timeLabel,
          detail: `Monitored ${durLabel} · +${earnedPts} XP`,
        });
      } else {
        showToast(`Checked out (${durLabel}) · +${earnedPts} XP saved`);
      }
    }
  };

  const handleSimulateScan = () => {
    toggleCheckSession(true);
  };

  const triggerIncomingMessage = (threadId: string, userHint?: string) => {
    const target = chatThreads.find((t) => t.id === threadId);
    if (!target) return;
    setTypingThreadId(threadId);

    window.setTimeout(() => {
      const reply = buildIncomingReply(target, userHint);
      const isViewing = activeThreadIdRef.current === threadId;
      setTypingThreadId((curr) => (curr === threadId ? null : curr));
      setChatThreads((prev) =>
        prev.map((t) => {
          if (t.id !== threadId) return t;
          return {
            ...t,
            unreadCount: isViewing ? 0 : t.unreadCount + 1,
            messages: [
              ...t.messages.map((m) =>
                m.sender === "member" ? { ...m, status: "read" as const } : m
              ),
              reply,
            ],
          };
        })
      );
    }, 850);
  };

  const handleSelectThread = (threadId: string | null) => {
    setActiveThreadId(threadId);
    activeThreadIdRef.current = threadId;
    if (threadId) {
      setChatThreads((prev) =>
        prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t))
      );
    }
    scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSendChat = (threadId: string, text: string, replyTo?: ChatReplyRef) => {
    const now = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    const msg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: "member",
      senderName: profile.name,
      senderInitials: initials,
      text,
      time: now,
      status: "delivered",
      replyTo,
    };
    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === threadId ? { ...t, unreadCount: 0, messages: [...t.messages, msg] } : t
      )
    );
    triggerIncomingMessage(threadId, text);
  };

  const handleToggleChatLike = (threadId: string, messageId: string) => {
    setChatThreads((prev) =>
      prev.map((t) =>
        t.id !== threadId
          ? t
          : {
              ...t,
              messages: t.messages.map((m) =>
                m.id === messageId
                  ? { ...m, liked: !m.liked, reaction: !m.liked ? "❤️" : undefined }
                  : m
              ),
            }
      )
    );
  };

  const handleSetChatReaction = (threadId: string, messageId: string, emoji: string) => {
    setChatThreads((prev) =>
      prev.map((t) =>
        t.id !== threadId
          ? t
          : {
              ...t,
              messages: t.messages.map((m) =>
                m.id === messageId
                  ? {
                      ...m,
                      reaction: m.reaction === emoji ? undefined : emoji,
                      liked: emoji === "❤️" ? m.reaction !== "❤️" : false,
                    }
                  : m
              ),
            }
      )
    );
  };

  const handleJoinGroupByQr = (group: ChatThread) => {
    const alreadyJoined = group.joined;
    const now = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    setChatThreads((prev) =>
      prev.map((t) => {
        if (t.id !== group.id) return t;
        if (t.joined) return { ...t, unreadCount: 0 };
        return {
          ...t,
          joined: true,
          unreadCount: 0,
          membersCount: (t.membersCount ?? 18) + 1,
          onlineCount: (t.onlineCount ?? 4) + 1,
          messages: [
            ...t.messages,
            {
              id: `sys-${Date.now()}`,
              sender: "system",
              senderName: "System",
              text: `${profile.name} joined ${t.name} via QR invite (${t.inviteCode})`,
              time: now,
            },
          ],
        };
      })
    );
    setQrModalState({ open: false, mode: "join", group: null });
    setCurrentPage("chat");
    setActiveThreadId(group.id);
    activeThreadIdRef.current = group.id;
    showToast(alreadyJoined ? `Opened ${group.name}` : `Joined ${group.name} via QR`);
  };

  const handleShareQrToChat = (group: ChatThread) => {
    const now = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    const msg: ChatMessage = {
      id: `qr-${Date.now()}`,
      sender: "member",
      senderName: profile.name,
      senderInitials: initials,
      text: `Scan this QR pass to join ${group.name}:`,
      time: now,
      status: "read",
      qrInvite: {
        groupName: group.name,
        inviteCode: group.inviteCode ?? "APX-GRP",
        membersCount: group.membersCount ?? 20,
      },
    };
    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === group.id ? { ...t, unreadCount: 0, messages: [...t.messages, msg] } : t
      )
    );
    setQrModalState({ open: false, mode: "share", group: null });
    setCurrentPage("chat");
    setActiveThreadId(group.id);
    activeThreadIdRef.current = group.id;
    showToast(`Shared ${group.name} QR in chat`);
  };

  const pageLabel = PAGE_LABELS[currentPage];
  const pageSubtitle = PAGE_SUBTITLES[currentPage];

  const DEVICE_LAYOUTS: Array<{
    id: DeviceModelId;
    name: string;
    subtitle: string;
    cornerRadius: string;
    cutout: "island" | "punch" | "micro" | "pixel";
  }> = [
    {
      id: "samsung",
      name: "Samsung",
      subtitle: "Galaxy · One UI",
      cornerRadius: "6px",
      cutout: "punch",
    },
    {
      id: "s26-ultra",
      name: "S26 Ultra",
      subtitle: "Titanium · Sharp",
      cornerRadius: "2.5px",
      cutout: "micro",
    },
    {
      id: "pixel",
      name: "Google Pixel",
      subtitle: "Material · Pixel",
      cornerRadius: "8px",
      cutout: "pixel",
    },
    {
      id: "iphone",
      name: "iPhone 18 Pro",
      subtitle: "iOS · Island",
      cornerRadius: "10px",
      cutout: "island",
    },
  ];

  return (
    <main
      style={accentVars}
      className={cn(studioStyles.stage, "studio-stage", !isDark && "is-light-stage")}
    >
      {/* Left-Side Device Layout Switcher (Samsung, S26 Ultra, Google Pixel, iPhone) */}
      <aside
        aria-label="Device layout switcher"
        className="fixed top-1/2 left-5 z-40 hidden w-[196px] -translate-y-1/2 flex-col gap-2 rounded-[26px] border border-black/[0.08] bg-white/80 p-3 shadow-[0_20px_48px_-14px_rgba(15,23,42,0.18)] backdrop-blur-2xl md:flex lg:left-8 dark:border-white/15 dark:bg-[#141720]/85 dark:shadow-[0_24px_56px_-12px_rgba(0,0,0,0.75)]"
      >
        <div className="flex items-center justify-between px-1 pb-0.5">
          <span className="text-[10px] font-extrabold tracking-[0.14em] text-[#475569] uppercase dark:text-white/60">
            Device Layout
          </span>
          <span
            className="h-2 w-2 rounded-full"
            style={{
              backgroundColor: "rgb(var(--apex-primary))",
              boxShadow: "0 0 8px rgb(var(--apex-primary))",
            }}
          />
        </div>

        <div className="flex flex-col gap-1.5" role="radiogroup" aria-label="Choose device frame">
          {DEVICE_LAYOUTS.map((dev) => {
            const active = deviceModel === dev.id;
            return (
              <motion.button
                key={dev.id}
                type="button"
                role="radio"
                aria-checked={active}
                whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                onClick={() => {
                  setDeviceModel(dev.id);
                  showToast(`${dev.name} layout active`);
                }}
                className={cn(
                  "relative flex items-center gap-2.5 rounded-2xl border px-2.5 py-2 text-left transition-colors",
                  active
                    ? "border-[#111317] text-[#111317] dark:border-[rgb(var(--apex-primary))] dark:text-white"
                    : "border-transparent bg-black/[0.03] text-[#111317]/80 hover:bg-black/[0.06] dark:bg-white/[0.04] dark:text-white/75 dark:hover:bg-white/[0.09]"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="studio-device-active-bg"
                    transition={{ type: "spring", stiffness: 460, damping: 32 }}
                    className="absolute inset-0 rounded-2xl bg-[rgb(var(--apex-primary)/0.22)] dark:bg-[rgb(var(--apex-primary)/0.16)]"
                    aria-hidden="true"
                  />
                )}

                {/* Mini Vector Phone Silhouette */}
                <span
                  className={cn(
                    "relative z-10 flex h-9 w-[22px] shrink-0 flex-col items-center border-[1.75px] pt-[3px]",
                    active
                      ? "border-[#111317] bg-[#111317] dark:border-[rgb(var(--apex-primary))] dark:bg-[#0b0d12]"
                      : "border-[#111317]/40 bg-white dark:border-white/30 dark:bg-[#0d1016]"
                  )}
                  style={{ borderRadius: dev.cornerRadius }}
                  aria-hidden="true"
                >
                  {dev.cutout === "island" ? (
                    <span
                      className={cn(
                        "h-[2.5px] w-2 rounded-full",
                        active ? "bg-[rgb(var(--apex-primary))]" : "bg-current opacity-60"
                      )}
                    />
                  ) : (
                    <span
                      className={cn(
                        "rounded-full",
                        dev.cutout === "micro"
                          ? "h-[2px] w-[2px]"
                          : dev.cutout === "pixel"
                            ? "h-[3px] w-[3px]"
                            : "h-[2.5px] w-[2.5px]",
                        active ? "bg-[rgb(var(--apex-primary))]" : "bg-current opacity-70"
                      )}
                    />
                  )}
                </span>

                <span className="relative z-10 min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-[12px] font-extrabold tracking-tight">
                    {dev.name}
                  </span>
                  <span className="block truncate text-[9.5px] font-semibold opacity-65">
                    {dev.subtitle}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </aside>

      {/* Mobile Device Frame */}
      <IPhone18ProMaxFrame
        finish="burgundy"
        deviceModel={deviceModel}
        activeSessionMinutes={activeSessionMins}
        membersInGymToday={membersInGymToday}
        latestNotification={latestNotification}
        unreadNotifications={unreadNotifications}
        isScannerOpen={isScannerOpen || !!successInfo}
        isDarkOverlay={showWelcomeGate}
        isDark={isDark}
        onOpenNotifications={() => navigateTo("notifications")}
        onOpenScanner={() => setIsScannerOpen(true)}
          overlayContent={
            <>
              <div id="member-overlay-root" />
              <ApexWelcomeGate
                open={showWelcomeGate}
                memberName={profile.name}
                membershipId={profile.membershipId}
                phone={profile.phone}
                avatarId={avatarId}
                customPhotoUrl={customPhotoUrl}
                onOpenAvatarPicker={() => setIsAvatarPickerOpen(true)}
                onSignIn={handleWelcomeSignIn}
              />
              <AvatarPickerModal
                key={`avatar-modal-${avatarId}-${customPhotoUrl ? "photo" : "none"}-${isAvatarPickerOpen ? "open" : "closed"}`}
                open={isAvatarPickerOpen}
                currentAvatarId={avatarId}
                customPhotoUrl={customPhotoUrl}
                memberName={profile.name}
                onSelect={handleSelectAvatar}
                onOpenSettings={() => {
                  setShowWelcomeGate(false);
                  navigateTo("settings");
                }}
                onClose={() => setIsAvatarPickerOpen(false)}
              />
              <ApexLaunchSplash
                open={splashMode !== null}
                mode={splashMode ?? "launch"}
                memberName={profile.name}
                isDark={isDark}
                onComplete={handleSplashComplete}
              />
              <QrScannerOverlay
                open={isScannerOpen}
                activeSession={activeSessionStart !== null}
                successInfo={successInfo}
                onSimulateScan={handleSimulateScan}
                onCloseScanner={() => setIsScannerOpen(false)}
                onCloseSuccess={() => setSuccessInfo(null)}
              />

              <GroupQrModal
                open={qrModalState.open}
                initialMode={qrModalState.mode}
                shareGroup={qrModalState.group}
                allGroups={groupThreads}
                onClose={() => setQrModalState((prev) => ({ ...prev, open: false }))}
                onJoinGroup={handleJoinGroupByQr}
                onShareQrToChat={handleShareQrToChat}
                onToast={showToast}
              />

              <AnimatePresence>
                {phoneToast && (
                  <motion.div
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    className="absolute top-14 left-1/2 z-[85] -translate-x-1/2 rounded-full bg-black/85 px-4 py-2 text-xs font-semibold whitespace-nowrap text-white shadow-lg ring-1 ring-white/15 backdrop-blur-xl"
                  >
                    {phoneToast}
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          }
        >
          {/* Member App Shell */}
          <motion.div
            initial={false}
            animate={
              splashMode !== null
                ? { scale: 0.96, opacity: 0.85 }
                : { scale: 1, opacity: 1 }
            }
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            data-tier={profile.planTier}
            className={cn(studioStyles.app, "member-app relative flex min-h-0 flex-1 flex-col overflow-hidden")}
          >
            <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
              {/* Executive Curved Top App Bar (Fixed Default Size + Apple / Instagram / Telegram Scroll Effects) */}
              <header className={cn(studioStyles.header, "relative z-30 shrink-0")}>
                <div className={cn("app-bar-shell", isScrolled && "is-scrolled")}>
                  {/* Apple Liquid Glass Scroll Frost Veil */}
                  <motion.div
                    aria-hidden="true"
                    style={reduceMotion ? { opacity: 0 } : { opacity: frostVeilOpacity }}
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/35 via-white/15 to-transparent dark:from-white/[0.06] dark:via-transparent"
                  />

                  {/* Instagram / Apple Specular Glass Light Sweep */}
                  <motion.div
                    aria-hidden="true"
                    style={
                      reduceMotion
                        ? { opacity: 0 }
                        : { left: sheenX, opacity: sheenOpacity }
                    }
                    className="pointer-events-none absolute inset-y-0 w-24 -skew-x-12 bg-gradient-to-r from-transparent via-white/65 to-transparent dark:via-white/15"
                  />

                  {/* Full-Bar Edge-to-Edge Continuous Flowing Aurora Waves */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden"
                  >
                    {/* Top Sea-Swell Wave spanning full width */}
                    <motion.div
                      style={reduceMotion ? undefined : { x: waveCounterShiftX }}
                      className="absolute inset-0"
                    >
                      <motion.svg
                        viewBox="0 0 880 120"
                        preserveAspectRatio="none"
                        animate={
                          reduceMotion
                            ? undefined
                            : { x: ["0%", "-50%"], y: [0, 3.5, 0, -2.5, 0] }
                        }
                        transition={
                          reduceMotion
                            ? undefined
                            : {
                                x: { duration: 11, repeat: Infinity, ease: "linear" },
                                y: { duration: 5.5, repeat: Infinity, ease: "easeInOut" },
                              }
                        }
                        className="absolute inset-y-0 left-0 h-full w-[200%] opacity-85"
                      >
                        <defs>
                          <linearGradient id="ab-green-flow-top" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="rgba(132,204,22,0.32)" />
                            <stop offset="25%" stopColor="rgba(77,124,15,0.16)" />
                            <stop offset="50%" stopColor="rgba(197,241,53,0.36)" />
                            <stop offset="75%" stopColor="rgba(77,124,15,0.16)" />
                            <stop offset="100%" stopColor="rgba(132,204,22,0.32)" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M0 0 L880 0 L880 34 Q 770 12, 660 30 T 440 28 T 220 30 T 0 28 Z"
                          fill="url(#ab-green-flow-top)"
                        />
                      </motion.svg>
                    </motion.div>

                    {/* Counter-Flowing Bottom-Edge Sea Swell & Sunlit Foam Crest */}
                    <motion.div
                      style={reduceMotion ? undefined : { x: silkShiftX, opacity: silkOpacity }}
                      className="absolute inset-0"
                    >
                      <motion.svg
                        viewBox="0 0 880 120"
                        preserveAspectRatio="none"
                        animate={
                          reduceMotion
                            ? undefined
                            : { x: ["-50%", "0%"], y: [0, -3.5, 0, 2.5, 0], scaleY: [1, 1.06, 0.97, 1] }
                        }
                        transition={
                          reduceMotion
                            ? undefined
                            : {
                                x: { duration: 14, repeat: Infinity, ease: "linear" },
                                y: { duration: 6.2, repeat: Infinity, ease: "easeInOut" },
                                scaleY: { duration: 6.2, repeat: Infinity, ease: "easeInOut" },
                              }
                        }
                        style={{ transformOrigin: "50% 100%" }}
                        className="absolute inset-y-0 left-0 h-full w-[200%]"
                      >
                        <defs>
                          <linearGradient id="ab-green-flow-bottom" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="rgba(101,163,13,0.44)" />
                            <stop offset="25%" stopColor="rgba(197,241,53,0.52)" />
                            <stop offset="50%" stopColor="rgba(63,98,18,0.36)" />
                            <stop offset="75%" stopColor="rgba(197,241,53,0.52)" />
                            <stop offset="100%" stopColor="rgba(101,163,13,0.44)" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M0 84 Q 110 104, 220 86 T 440 84 T 660 86 T 880 84 L 880 120 L 0 120 Z"
                          fill="url(#ab-green-flow-bottom)"
                        />
                        <path
                          d="M0 96 Q 110 112, 220 96 T 440 96 T 660 96 T 880 96 L 880 120 L 0 120 Z"
                          fill="rgba(217,249,157,0.22)"
                        />
                        <path
                          d="M0 84 Q 110 104, 220 86 T 440 84 T 660 86 T 880 84"
                          fill="none"
                          stroke="rgba(236,252,203,0.45)"
                          strokeWidth="1.2"
                        />
                      </motion.svg>
                    </motion.div>

                    {/* Continuous Edge-to-Edge Aurora Rim Shimmer */}
                    <motion.div
                      animate={reduceMotion ? undefined : { x: ["-40%", "140%"] }}
                      transition={
                        reduceMotion
                          ? undefined
                          : { duration: 5.5, repeat: Infinity, ease: "easeInOut" }
                      }
                      className="absolute inset-y-0 w-36 -skew-x-12 bg-gradient-to-r from-transparent via-[#c5f135]/18 to-transparent"
                    />
                  </div>

                  {/* Telegram / Instagram Scroll Progress Crest */}
                  <motion.div
                    aria-hidden="true"
                    style={
                      reduceMotion
                        ? { opacity: 0 }
                        : {
                            scaleX: smoothProgress,
                            originX: 0,
                            opacity: progressBarOpacity,
                          }
                    }
                    className="pointer-events-none absolute right-5 bottom-0 left-5 h-[2px] rounded-full bg-gradient-to-r from-[#84cc16] via-[#c5f135] to-[#d9f99d]"
                  />

                  <div className="app-bar relative z-10 flex h-[46px] items-center justify-between gap-2.5 px-3.5">
                    {/* Left Slot: Back Pill OR Unified Lime-Glass Account Pill */}
                    <div className="flex shrink-0 items-center gap-2">
                      {isInnerPage ? (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.92 }}
                          transition={{ type: "spring", stiffness: 520, damping: 28 }}
                          onClick={handleBackNavigation}
                          aria-label="Go back"
                          className="app-bar-pill inline-flex items-center gap-1 pr-2.5 pl-1.5 text-[12px] font-bold text-[var(--ab-text)]"
                        >
                          <ChevronLeft className="h-[16px] w-[16px]" strokeWidth={2.4} />
                          <span>Back</span>
                        </motion.button>
                      ) : (
                        <div
                          className="app-account inline-flex h-8 items-center gap-1.5 rounded-full border border-[#c5f135]/30 bg-white/[0.07] py-0.5 pr-2.5 pl-1 shadow-2xs backdrop-blur-md transition hover:border-[#c5f135]/55"
                        >
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.9 }}
                            transition={{ type: "spring", stiffness: 520, damping: 28 }}
                            onClick={() => setIsAvatarPickerOpen(true)}
                            aria-label="Choose athlete avatar"
                            title="Tap to switch avatar icon"
                            className="relative grid h-6 w-6 place-items-center border-0 bg-transparent p-0"
                          >
                            <MemberAvatarCoin
                              avatarId={avatarId}
                              customPhotoUrl={customPhotoUrl}
                              initials={initials}
                              size="sm"
                            />
                            {activeSessionStart !== null && (
                              <span
                                className="absolute -right-0.5 -bottom-0.5 h-2 w-2 rounded-full border-[1.5px] border-[var(--ab-ring-solid)] bg-[#22c55e]"
                                aria-hidden="true"
                              />
                            )}
                          </motion.button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.95 }}
                            onClick={() => navigateTo("settings")}
                            aria-label="Open settings"
                            className="inline-flex items-center gap-1 border-0 bg-transparent p-0 text-[11.5px] font-bold tracking-tight text-white"
                          >
                            {profile.planTier === "premium" ? "Premium" : profile.planTier === "pro" ? "Pro" : "Basic"}
                            {profile.planTier === "premium" ? (
                              <Crown strokeWidth={1.8} />
                            ) : profile.planTier === "pro" ? (
                              <Gem strokeWidth={1.8} />
                            ) : (
                              <Medal strokeWidth={1.8} />
                            )}
                          </motion.button>
                        </div>
                      )}
                      <span className="h-5 w-px bg-white/18" aria-hidden="true" />
                    </div>

                    {/* Center-Left Page Icon Tile + Title & Subtitle */}
                    {(() => {
                      const PageIcon = PAGE_ICONS[currentPage];
                      const titleText =
                        currentPage === "dashboard"
                          ? "APEX"
                          : currentPage === "chat"
                            ? activeThread
                              ? activeThread.name
                              : "Messages"
                            : pageLabel;
                      const subtitleText =
                        currentPage === "chat" && activeThread
                          ? typingThreadId === activeThread.id
                            ? "typing…"
                            : activeThread.kind === "group"
                              ? `${activeThread.membersCount ?? 18} members`
                              : "online"
                          : currentPage === "chat"
                            ? `${totalUnreadMessages} unread`
                            : pageSubtitle;

                      return (
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => navigateTo("dashboard")}
                          className="flex min-w-0 flex-1 items-center gap-2 border-0 bg-transparent p-0 text-left"
                          aria-label="APEX Home"
                        >
                          <span
                            className="app-page-icon grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#c5f135]/50 bg-[#65a30d]/40 text-white shadow-[0_0_14px_rgba(197,241,53,0.38)] backdrop-blur-md"
                          >
                            <PageIcon className="h-4 w-4" strokeWidth={2.15} />
                          </span>
                          <AnimatePresence mode="wait" initial={false}>
                            <motion.span
                              key={`ab-title-${currentPage}-${activeThread?.id ?? "base"}`}
                              initial={{ opacity: 0, y: 3 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -3 }}
                              transition={{ duration: 0.16 }}
                              className="flex min-w-0 flex-col justify-center gap-[2px] leading-none"
                            >
                              <span className="truncate text-[13px] font-extrabold tracking-tight text-[var(--ab-text)]">
                                {titleText}
                              </span>
                              <motion.span
                                style={reduceMotion ? undefined : { opacity: subtitleFade }}
                                className={cn(
                                  "truncate text-[9.5px] font-semibold",
                                  currentPage === "chat" && activeThread
                                    ? "text-[#16a34a] dark:text-[#4ade80]"
                                    : "text-[var(--ab-text-soft)]"
                                )}
                              >
                                {subtitleText}
                              </motion.span>
                            </motion.span>
                          </AnimatePresence>
                        </motion.button>
                      );
                    })()}

                    {/* Right Slot: Evenly Spaced Circular Action Buttons */}
                    <div className="flex shrink-0 items-center justify-end">
                      {currentPage === "chat" ? (
                        <div className="inline-flex items-center gap-2">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88, rotate: -12 }}
                            transition={{ type: "spring", stiffness: 520, damping: 26 }}
                            onClick={() => setIsDark((d) => !d)}
                            aria-label="Toggle theme"
                            className="app-bar-btn is-muted"
                          >
                            {isDark ? (
                              <Sun className="h-[15px] w-[15px]" strokeWidth={2} />
                            ) : (
                              <Moon className="h-[15px] w-[15px]" strokeWidth={2} />
                            )}
                          </motion.button>
                          {!activeThread || activeThread.kind === "group" ? (
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.9 }}
                              onClick={() =>
                                setQrModalState({
                                  open: true,
                                  mode: activeThread?.kind === "group" ? "share" : "join",
                                  group: activeThread?.kind === "group" ? activeThread : null,
                                })
                              }
                              aria-label={
                                activeThread?.kind === "group"
                                  ? "Open group QR pass"
                                  : "Join group with QR code"
                              }
                              className="app-bar-btn is-active"
                            >
                              <QrCode className="h-3.5 w-3.5" strokeWidth={2.3} />
                            </motion.button>
                          ) : (
                            <div
                              className="relative grid h-[32px] w-[32px] place-items-center rounded-full text-[10px] font-extrabold text-white"
                              style={{ background: activeThread.avatarTone }}
                            >
                              {activeThread.avatarInitials}
                              {activeThread.online && (
                                <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0f131b] bg-[#22c55e]" />
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-2">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88 }}
                            transition={{ type: "spring", stiffness: 520, damping: 26 }}
                            onClick={() => navigateTo("member-board")}
                            aria-label="Open Member Board"
                            title="Member Board & Score"
                            className={cn(
                              "app-bar-btn",
                              currentPage === "member-board" ? "is-active" : "text-white"
                            )}
                          >
                            <Trophy
                              className={cn(
                                "h-[14.5px] w-[14.5px]",
                                currentPage !== "member-board" && "text-white"
                              )}
                              strokeWidth={2.1}
                            />
                            {activeSessionStart !== null && currentPage !== "member-board" && (
                              <span
                                aria-hidden="true"
                                className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#22c55e] ring-2 ring-[var(--ab-ring-solid)]"
                              />
                            )}
                          </motion.button>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88, rotate: -12 }}
                            transition={{ type: "spring", stiffness: 520, damping: 26 }}
                            onClick={() => setIsDark((d) => !d)}
                            aria-label="Toggle theme"
                            className="app-bar-btn is-muted"
                          >
                            <AnimatePresence mode="wait" initial={false}>
                              <motion.span
                                key={isDark ? "sun" : "moon"}
                                initial={{ opacity: 0, rotate: -30, scale: 0.7 }}
                                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                                exit={{ opacity: 0, rotate: 30, scale: 0.7 }}
                                transition={{ duration: 0.18 }}
                                className="inline-flex"
                              >
                                {isDark ? (
                                  <Sun className="h-[15px] w-[15px] text-[#fde047]" strokeWidth={2.1} />
                                ) : (
                                  <Moon className="h-[15px] w-[15px] text-white" strokeWidth={2.1} />
                                )}
                              </motion.span>
                            </AnimatePresence>
                          </motion.button>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88 }}
                            transition={{ type: "spring", stiffness: 520, damping: 26 }}
                            onClick={() => navigateTo("notifications")}
                            aria-label="Open notifications"
                            className={cn("app-bar-btn", currentPage === "notifications" && "is-active")}
                          >
                            <Bell
                              className={cn(
                                "h-[15px] w-[15px]",
                                currentPage !== "notifications" && "text-white"
                              )}
                              strokeWidth={2.1}
                            />
                            {unreadNotifications > 0 && (
                              <motion.span
                                key={unreadNotifications}
                                initial={{ scale: 0.6 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", stiffness: 520, damping: 22 }}
                                className="app-bar-badge"
                              >
                                {unreadNotifications}
                              </motion.span>
                            )}
                          </motion.button>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.88 }}
                            transition={{ type: "spring", stiffness: 520, damping: 26 }}
                            onClick={() => navigateTo("chat")}
                            aria-label="Open messages"
                            className="app-bar-btn"
                          >
                            <Send className="h-[14.5px] w-[14.5px] -translate-x-px translate-y-px text-[#0284c7] dark:text-[#38bdf8]" strokeWidth={2.1} />
                            {totalUnreadMessages > 0 && (
                              <span className="app-bar-badge">{totalUnreadMessages}</span>
                            )}
                          </motion.button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </header>

              <div
                ref={scrollRef}
                onScroll={(e) => {
                  const el = e.currentTarget;
                  const top = el.scrollTop;
                  const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
                  scrollYVal.set(top);
                  scrollProgressVal.set(Math.min(1, Math.max(0, top / maxScroll)));
                  setIsScrolled(top > 12);
                }}
                className="iphone18-scroll"
              >
                {/* Active Page View / Skeleton Viewer */}
                <div className="flex grow shrink-0 flex-col">
                {isLoadingView ? (
                  <MemberSkeletonViewer page={currentPage} />
                ) : (
                  <>
                {currentPage === "dashboard" && (
                  <MemberDashboard
                    profile={profile}
                    attendance={attendance}
                    unreadNotifications={unreadNotifications}
                    activeSession={activeSessionStart !== null}
                    dailyShuffleStep={dailyShuffleStep}
                    onShuffleDailyWorkout={handleShuffleDailyWorkout}
                    onNavigate={navigateTo}
                    onOpenWorkout={(workoutId) => {
                      setRequestedWorkout({ id: workoutId, nonce: Date.now() });
                      navigateTo("my-workout");
                    }}
                    onOpenScanner={() => setIsScannerOpen(true)}
                    onToast={showToast}
                  />
                )}

                {currentPage === "member-board" && (
                  <CartoonMemberBoard
                    profile={profile}
                    attendance={attendance}
                    activeSessionStart={activeSessionStart}
                    nowTick={nowTick}
                    streakDays={streakDays}
                    avatarId={avatarId}
                    customPhotoUrl={customPhotoUrl}
                    onOpenScanner={() => setIsScannerOpen(true)}
                  />
                )}

                {currentPage === "my-workout" && (
                  <MemberPlans mode="workout" requestedWorkout={requestedWorkout} />
                )}
                {currentPage === "my-diet" && <MemberPlans mode="diet" />}

                {currentPage === "my-attendance" && (
                  <MemberAttendance
                    profile={profile}
                    attendance={attendance}
                    activeSession={activeSessionStart !== null}
                    onOpenScanner={() => setIsScannerOpen(true)}
                  />
                )}

                {currentPage === "settings" && (
                  <MemberSettings
                    profile={profile}
                    visitsCount={attendance.length}
                    avatarId={avatarId}
                    customPhotoUrl={customPhotoUrl}
                    accentId={accentId}
                    isDark={isDark}
                    unreadNotifications={unreadNotifications}
                    onChangeAccent={setAccentId}
                    onToggleTheme={() => setIsDark((d) => !d)}
                    onOpenAvatarPicker={() => setIsAvatarPickerOpen(true)}
                    onNavigate={navigateTo}
                    onLogout={handleReloginDemo}
                  />
                )}

                {currentPage === "my-profile" && (
                  <MemberProfilePage
                    profile={profile}
                    visitsCount={attendance.length}
                    avatarId={avatarId}
                    customPhotoUrl={customPhotoUrl}
                    onOpenAvatarPicker={() => setIsAvatarPickerOpen(true)}
                    onUploadCustomPhoto={handleUploadCustomPhoto}
                    onSaveProfile={(patch) => {
                      setProfile((prev) => ({ ...prev, ...patch }));
                      showToast("Profile updated");
                    }}
                    onOpenScanner={() => setIsScannerOpen(true)}
                    onToast={showToast}
                    onLogout={handleReloginDemo}
                  />
                )}

                {currentPage === "edit-profile" && (
                  <EditProfilePage
                    profile={profile}
                    onSave={(patch) => {
                      setProfile((prev) => ({ ...prev, ...patch }));
                      showToast("Profile updated");
                    }}
                  />
                )}

                {currentPage === "change-password" && <ChangePasswordPage />}

                {currentPage === "membership-details" && (
                  <MembershipDetailsPage
                    profile={profile}
                    onToast={showToast}
                    onPlanChanged={handlePlanChanged}
                  />
                )}

                {currentPage === "notifications" && (
                  <MemberNotificationsPage
                    notifications={notifications}
                    onMarkAllRead={() => {
                      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                      showToast("All notifications marked read");
                    }}
                    onToggleRead={(id) => {
                      setNotifications((prev) =>
                        prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))
                      );
                    }}
                    onDismiss={(id) => {
                      setNotifications((prev) => prev.filter((n) => n.id !== id));
                      showToast("Notification cleared");
                    }}
                    onNavigateAction={(page) => navigateTo(page)}
                  />
                )}

                {currentPage === "chat" && (
                  <MemberMessagesView
                    threads={chatThreads}
                    activeThreadId={activeThreadId}
                    typingThreadId={typingThreadId}
                    memberName={profile.name}
                    onSelectThread={handleSelectThread}
                    onSendMessage={handleSendChat}
                    onReceiveDemoMessage={(threadId) => triggerIncomingMessage(threadId)}
                    onToggleLike={handleToggleChatLike}
                    onSetReaction={handleSetChatReaction}
                    onOpenJoinQr={() =>
                      setQrModalState({ open: true, mode: "join", group: null })
                    }
                    onOpenGroupQr={(group) =>
                      setQrModalState({
                        open: true,
                        mode: group.joined ? "share" : "join",
                        group,
                      })
                    }
                  />
                )}
                  </>
                )}
              </div>
            </div>
            </div>

            {/* Plan transformation: metal flash + new tier badge after a paid plan change */}
            <AnimatePresence>
              {tierUpgrade && (
                <TierTransform key={tierUpgrade.key} tier={tierUpgrade.tier} reduceMotion={!!reduceMotion} />
              )}
            </AnimatePresence>

            {/* Floating Liquid Glass Bottom Nav */}
            <MemberMobileBottomNav
              currentPage={currentPage}
              hidden={false}
              activeSession={activeSessionStart !== null}
              onNavigate={navigateTo}
              onOpenScanner={() => setIsScannerOpen(true)}
            />
          </motion.div>
        </IPhone18ProMaxFrame>
    </main>
  );
}
