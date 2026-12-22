export type MemberPageId =
  | "dashboard"
  | "my-workout"
  | "my-diet"
  | "my-attendance"
  | "member-board"
  | "settings"
  | "my-profile"
  | "edit-profile"
  | "change-password"
  | "membership-details"
  | "notifications"
  | "chat";

export interface MemberProfileData {
  id: number;
  name: string;
  email: string;
  phone: string;
  age: number;
  gymName: string;
  membershipId: string;
  plan: string;
  planTier: "basic" | "pro" | "premium";
  status: "Active" | "Expiring Soon";
  daysRemaining: number;
  startDate: string;
  endDate: string;
  joinDate: string;
  paymentStatus: "paid" | "partial";
  paymentNote: string;
  avatarUrl?: string;
}

export interface AssignedWorkout {
  id: number;
  workoutName: string;
  trainer: string;
  schedule: string;
  category: string;
}

export interface DietPlanItem {
  id: number;
  mealPlan: string;
  calories: string;
  kcalNumber: number;
  timing: string;
  protein: string;
  carbs: string;
  fats: string;
  fiber: string;
  prepMinutes: string;
  coachTip: string;
  ingredients: string[];
  notes: string;
  image: string;
}

export interface DietHistoryEntry {
  id: string;
  title: string;
  kind: "meal" | "water";
  dayGroup: "Today" | "Yesterday" | "Earlier";
  timeLabel: string;
  caloriesLabel: string;
  macroSummary: string;
  status: "On Target" | "Hydrated" | "Logged";
}

export interface AttendanceRecord {
  id: number;
  dateIso: string;
  checkInIso: string;
  checkOutIso: string | null;
  durationMinutes: number | null;
  durationSeconds?: number | null;
}

export interface ScoreboardPeer {
  id: string;
  name: string;
  initials: string;
  avatarVariant: "bolt" | "cat" | "cap" | "star" | "crown";
  accentHex: string;
  baseScore: number;
  weeklyXp: number;
  monitoredMinutes: number;
  streakDays: number;
  statusLabel: string;
  inGym: boolean;
  badgeLabel: string;
  specialty: string;
}

export interface GymPlanOption {
  id: string;
  name: string;
  price: number;
  durationMonths: number;
  monthlyFee: number;
  description: string;
  features: string[];
}

export interface MonthlyDue {
  monthKey: string;
  label: string;
  paid: number;
  balance: number;
  total: number;
  status: "paid" | "partial";
}

export interface MemberNotification {
  id: number;
  title: string;
  message: string;
  platform: "app" | "email" | "sms";
  createdAt: string;
  senderName?: string;
  senderRole?: string;
  tag?: string;
  actionLabel?: string;
  actionPage?: MemberPageId;
  read: boolean;
}

export interface ChatReplyRef {
  id: string;
  senderName: string;
  text: string;
}

export interface ChatMessage {
  id: string;
  sender: "member" | "coach" | "peer" | "system";
  senderName: string;
  senderInitials?: string;
  text: string;
  time: string;
  status?: "sent" | "delivered" | "read";
  liked?: boolean;
  reaction?: string;
  replyTo?: ChatReplyRef;
  qrInvite?: {
    groupName: string;
    inviteCode: string;
    membersCount: number;
  };
}

export interface ChatThread {
  id: string;
  kind: "dm" | "group";
  name: string;
  handle: string;
  subtitle: string;
  avatarInitials: string;
  avatarTone: string;
  online: boolean;
  verified?: boolean;
  pinned?: boolean;
  unreadCount: number;
  joined: boolean;
  membersCount?: number;
  onlineCount?: number;
  inviteCode?: string;
  noteText?: string;
  categoryTag?: string;
  messages: ChatMessage[];
}

export const INITIAL_MEMBER_PROFILE: MemberProfileData = {
  id: 104,
  name: "Aarav Sharma",
  email: "aarav.sharma@apexfit.in",
  phone: "+91 98204 51920",
  age: 26,
  gymName: "Apex Fitness Studio",
  membershipId: "APX-2026-0418",
  plan: "Pro Annual",
  planTier: "pro",
  status: "Active",
  daysRemaining: 142,
  startDate: "2026-04-22",
  endDate: "2027-04-22",
  joinDate: "2025-09-14",
  paymentStatus: "paid",
  paymentNote: "All dues settled",
};

export const ASSIGNED_WORKOUTS: AssignedWorkout[] = [
  {
    id: 1,
    workoutName: "Upper Body Push — Chest & Shoulders",
    trainer: "Coach Vikram Nair",
    schedule: "Mon · Thu · 6:30 AM",
    category: "chest",
  },
  {
    id: 2,
    workoutName: "Posterior Chain & Back Power",
    trainer: "Coach Vikram Nair",
    schedule: "Tue · Fri · 6:30 AM",
    category: "back",
  },
  {
    id: 3,
    workoutName: "Athletic Leg & Core Conditioning",
    trainer: "Coach Meera Kapoor",
    schedule: "Wed · Sat · 7:00 AM",
    category: "leg",
  },
];

export const DIET_PLANS: DietPlanItem[] = [
  {
    id: 1,
    mealPlan: "Pre-Workout Oats & Whey",
    calories: "580 kcal",
    kcalNumber: 580,
    timing: "Pre-Workout · 6:00 AM",
    protein: "38g",
    carbs: "74g",
    fats: "14g",
    fiber: "8g",
    prepMinutes: "6 min prep",
    coachTip: "Consume 35–40 mins before training for steady glycogen & focus.",
    ingredients: [
      "65g rolled oats + 200ml almond milk",
      "1 scoop whey isolate (30g)",
      "1 medium banana + 10 soaked almonds",
      "1 cup black coffee (unsweetened)",
    ],
    notes: "Oats with whey isolate, banana, soaked almonds, and black coffee 35 mins prior to lifting.",
    image: "/member/diet/pre-workout-meal.svg",
  },
  {
    id: 2,
    mealPlan: "Post-Workout Lean Plate",
    calories: "490 kcal",
    kcalNumber: 490,
    timing: "Breakfast · 8:45 AM",
    protein: "39g",
    carbs: "55g",
    fats: "12g",
    fiber: "6g",
    prepMinutes: "10 min prep",
    coachTip: "Rapid-absorbing protein + sourdough carbs replenish muscle glycogen fast.",
    ingredients: [
      "4 egg whites + 2 whole organic eggs",
      "2 toasted sourdough slices",
      "150g sautéed spinach & cherry tomatoes",
      "5g creatine monohydrate in 300ml water",
    ],
    notes: "High-bioavailability egg scramble with sourdough toast, greens, and daily creatine.",
    image: "/member/diet/pre-workout-meal.svg",
  },
  {
    id: 3,
    mealPlan: "High-Protein Recovery Lunch",
    calories: "760 kcal",
    kcalNumber: 760,
    timing: "Midday · 1:15 PM",
    protein: "56g",
    carbs: "86g",
    fats: "21g",
    fiber: "11g",
    prepMinutes: "15 min prep",
    coachTip: "Pair fermented cucumber raita with jeera rice to boost gut digestion.",
    ingredients: [
      "190g grilled tandoori chicken or paneer",
      "180g cooked jeera brown rice",
      "120g cucumber mint raita",
      "Steamed broccoli, beans & lemon greens",
    ],
    notes: "Grilled tandoori chicken breast or paneer bhurji, jeera brown rice, cucumber raita & greens.",
    image: "/member/diet/recovery-lunch.svg",
  },
  {
    id: 4,
    mealPlan: "Clean Evening Fuel & Casein",
    calories: "620 kcal",
    kcalNumber: 620,
    timing: "Dinner · 8:30 PM",
    protein: "42g",
    carbs: "50g",
    fats: "25g",
    fiber: "9g",
    prepMinutes: "15 min prep",
    coachTip: "Slow-digesting protein + magnesium-rich greens support overnight recovery.",
    ingredients: [
      "170g pan-seared salmon or soya stir-fry",
      "150g roasted sweet potato cubes",
      "120g steamed broccoli & bell peppers",
      "1 tbsp extra-virgin olive oil + chamomile tea",
    ],
    notes: "Pan-seared salmon / soya chunks stir-fry with sautéed broccoli, sweet potato & herbal hydration.",
    image: "/member/diet/evening-dinner.svg",
  },
];

export const INITIAL_DIET_HISTORY: DietHistoryEntry[] = [
  {
    id: "dh-1",
    title: "Pre-Workout Oats & Whey",
    kind: "meal",
    dayGroup: "Today",
    timeLabel: "6:12 AM",
    caloriesLabel: "580 kcal",
    macroSummary: "38g P · 74g C · 14g F",
    status: "On Target",
  },
  {
    id: "dh-2",
    title: "Morning Electrolyte Hydration",
    kind: "water",
    dayGroup: "Today",
    timeLabel: "8:05 AM",
    caloriesLabel: "+0.5 L",
    macroSummary: "2.5 L / 3.5 L daily goal",
    status: "Hydrated",
  },
  {
    id: "dh-3",
    title: "Full Recomp Day (4/4 Meals)",
    kind: "meal",
    dayGroup: "Yesterday",
    timeLabel: "8:40 PM",
    caloriesLabel: "2,420 kcal",
    macroSummary: "172g P · 260g C · 70g F",
    status: "On Target",
  },
  {
    id: "dh-4",
    title: "High-Protein Recovery Lunch",
    kind: "meal",
    dayGroup: "Yesterday",
    timeLabel: "1:20 PM",
    caloriesLabel: "760 kcal",
    macroSummary: "56g P · 86g C · 21g F",
    status: "Logged",
  },
  {
    id: "dh-5",
    title: "High-Carb Leg Day Refuel",
    kind: "meal",
    dayGroup: "Earlier",
    timeLabel: "Dec 16",
    caloriesLabel: "2,510 kcal",
    macroSummary: "178g P · 280g C · 68g F",
    status: "On Target",
  },
  {
    id: "dh-6",
    title: "Daily Hydration Milestone (3.5 L)",
    kind: "water",
    dayGroup: "Earlier",
    timeLabel: "Dec 15",
    caloriesLabel: "3.5 L",
    macroSummary: "100% electrolyte goal hit",
    status: "Hydrated",
  },
];

function buildRecentAttendance(): AttendanceRecord[] {
  const now = new Date();
  const offsets = [1, 2, 3, 5, 6, 8, 9, 10, 12, 13, 15, 16, 18, 20, 22, 24, 26];
  const durations = [68, 74, 55, 82, 64, 71, 58, 79, 62, 70, 65, 85, 59, 72, 61, 77, 66];

  return offsets.map((daysAgo, index) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, 6, 32 + (index % 15));
    const dur = durations[index % durations.length];
    const out = new Date(d.getTime() + dur * 60_000);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return {
      id: 900 - index,
      dateIso: `${yyyy}-${mm}-${dd}`,
      checkInIso: d.toISOString(),
      checkOutIso: out.toISOString(),
      durationMinutes: dur,
    };
  });
}

export const INITIAL_ATTENDANCE: AttendanceRecord[] = buildRecentAttendance();

export const GYM_PLANS: GymPlanOption[] = [
  {
    id: "basic",
    name: "Basic Monthly",
    price: 1999,
    durationMonths: 1,
    monthlyFee: 1999,
    description: "Essential floor access, locker rooms & QR check-in.",
    features: ["Full strength & cardio zone", "Digital QR attendance pass", "Locker & shower access"],
  },
  {
    id: "pro",
    name: "Pro Annual",
    price: 17999,
    durationMonths: 12,
    monthlyFee: 1500,
    description: "Structured workout programming, diet tracking & coach chat.",
    features: ["Everything in Basic", "Custom trainer workout & diet plan", "Monthly InBody scan & chat"],
  },
  {
    id: "premium",
    name: "Apex Black VIP",
    price: 29999,
    durationMonths: 12,
    monthlyFee: 2500,
    description: "1-on-1 personal coaching, recovery lounge & priority booking.",
    features: ["Dedicated personal coach", "Steam, sauna & ice bath access", "Guest passes (4 / month)"],
  },
];

export const MONTHLY_DUES: MonthlyDue[] = [
  { monthKey: "2026-12", label: "December 2026", paid: 1500, balance: 0, total: 1500, status: "paid" },
  { monthKey: "2026-11", label: "November 2026", paid: 1500, balance: 0, total: 1500, status: "paid" },
  { monthKey: "2026-10", label: "October 2026", paid: 1500, balance: 0, total: 1500, status: "paid" },
];

export const INITIAL_NOTIFICATIONS: MemberNotification[] = [
  {
    id: 1,
    title: "New Chest & Shoulders Split Ready",
    message: "Updated progressive overload targets for this week's Upper Push session. Check your Workout tab.",
    platform: "app",
    createdAt: new Date(Date.now() - 2 * 3600_000).toISOString(),
    senderName: "Vikram Nair",
    senderRole: "Head Coach",
    tag: "Training",
    actionLabel: "Open Workout",
    actionPage: "my-workout",
    read: false,
  },
  {
    id: 2,
    title: "December Membership Invoice Settled",
    message: "Your Pro Annual instalment for December 2026 (₹1,500) is marked Paid. Statement available.",
    platform: "email",
    createdAt: new Date(Date.now() - 26 * 3600_000).toISOString(),
    senderName: "Apex Billing",
    senderRole: "Front Desk",
    tag: "Billing",
    actionLabel: "View Billing",
    actionPage: "membership-details",
    read: false,
  },
  {
    id: 3,
    title: "You Reached #10 on Club Scoreboard",
    message: "3-day check-in streak unlocked +180 monitored XP. Keep logging sessions to enter the top 5!",
    platform: "app",
    createdAt: new Date(Date.now() - 32 * 3600_000).toISOString(),
    senderName: "Apex Leaderboard",
    senderRole: "Live Rank",
    tag: "Milestone",
    actionLabel: "Open Board",
    actionPage: "member-board",
    read: true,
  },
  {
    id: 4,
    title: "Weekend Mobility Clinic · 8:00 AM",
    message: "Reserve your mat for Saturday's 40-min hip & thoracic mobility session in Studio B.",
    platform: "sms",
    createdAt: new Date(Date.now() - 72 * 3600_000).toISOString(),
    senderName: "Apex Studio",
    senderRole: "Community",
    tag: "Event",
    actionLabel: "Message Club",
    actionPage: "chat",
    read: true,
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: "m1",
    sender: "coach",
    senderName: "Coach Vikram Nair",
    senderInitials: "VN",
    text: "Morning Aarav! Great consistency this week — how did the incline dumbbell presses feel yesterday?",
    time: "08:15 AM",
  },
  {
    id: "m2",
    sender: "member",
    senderName: "Aarav Sharma",
    senderInitials: "AS",
    text: "Felt super solid on 28kg for 10 reps! Ready to push 30kg next session.",
    time: "08:22 AM",
    status: "read",
    liked: true,
  },
  {
    id: "m3",
    sender: "coach",
    senderName: "Coach Vikram Nair",
    senderInitials: "VN",
    text: "Love that progression. Keep 2–3 mins rest on your top set and scan in when you hit the floor today.",
    time: "08:25 AM",
  },
];

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: "coach-vikram",
    kind: "dm",
    name: "Coach Vikram Nair",
    handle: "@coach.vikram",
    subtitle: "Head Coach · Strength",
    avatarInitials: "VN",
    avatarTone: "#111317",
    online: true,
    verified: true,
    pinned: true,
    unreadCount: 0,
    joined: true,
    noteText: "30kg push day 🔥",
    messages: INITIAL_CHAT_MESSAGES,
  },
  {
    id: "grp-strength",
    kind: "group",
    name: "Apex Strength Club",
    handle: "@apex.strength",
    subtitle: "42 members · 8 online",
    avatarInitials: "SC",
    avatarTone: "#1d4ed8",
    online: true,
    verified: true,
    pinned: true,
    unreadCount: 2,
    joined: true,
    membersCount: 42,
    onlineCount: 8,
    inviteCode: "APX-GRP-STR42",
    noteText: "Bench PRs @ 6PM",
    categoryTag: "Strength & Hypertrophy",
    messages: [
      {
        id: "gs-1",
        sender: "peer",
        senderName: "Rohan Verma",
        senderInitials: "RV",
        text: "Anyone hitting rack pulls & barbell rows around 6:30 PM?",
        time: "05:10 PM",
      },
      {
        id: "gs-2",
        sender: "coach",
        senderName: "Coach Vikram Nair",
        senderInitials: "VN",
        text: "Platform 2 & 3 are open right now. Warm up shoulders first!",
        time: "05:14 PM",
        reaction: "🔥",
      },
      {
        id: "gs-3",
        sender: "peer",
        senderName: "Kabir Mehta",
        senderInitials: "KM",
        text: "Just hit 110kg x 5 on squats! Drop your evening session below 👇",
        time: "05:19 PM",
      },
    ],
  },
  {
    id: "coach-meera",
    kind: "dm",
    name: "Coach Meera Kapoor",
    handle: "@meera.mobility",
    subtitle: "Mobility & Conditioning",
    avatarInitials: "MK",
    avatarTone: "#7c3aed",
    online: true,
    verified: true,
    unreadCount: 1,
    joined: true,
    noteText: "Hip flow @ 7PM",
    messages: [
      {
        id: "cm-1",
        sender: "coach",
        senderName: "Coach Meera Kapoor",
        senderInitials: "MK",
        text: "Hey Aarav! Added 10 mins thoracic opener before your Saturday leg day.",
        time: "04:40 PM",
      },
    ],
  },
  {
    id: "grp-nutrition",
    kind: "group",
    name: "Clean Macros & Diet",
    handle: "@apex.macros",
    subtitle: "29 members · 5 online",
    avatarInitials: "CM",
    avatarTone: "#0f766e",
    online: true,
    unreadCount: 0,
    joined: true,
    membersCount: 29,
    onlineCount: 5,
    inviteCode: "APX-GRP-MAC29",
    noteText: "155g protein check",
    categoryTag: "Nutrition Circle",
    messages: [
      {
        id: "gn-1",
        sender: "peer",
        senderName: "Ananya Rao",
        senderInitials: "AR",
        text: "Pre-workout oats + whey + banana hit 42g protein cleanly today.",
        time: "01:15 PM",
        reaction: "💪",
      },
      {
        id: "gn-2",
        sender: "member",
        senderName: "Aarav Sharma",
        senderInitials: "AS",
        text: "Nice! Switching my lunch rice bowl to 180g paneer + greens today.",
        time: "01:28 PM",
        status: "read",
      },
    ],
  },
];

export const JOINABLE_QR_GROUPS: ChatThread[] = [
  {
    id: "grp-shred",
    kind: "group",
    name: "6AM Morning Shred Crew",
    handle: "@apex.6am",
    subtitle: "18 members · 6 online",
    avatarInitials: "6A",
    avatarTone: "#dc2626",
    online: true,
    verified: true,
    unreadCount: 1,
    joined: false,
    membersCount: 18,
    onlineCount: 6,
    inviteCode: "APX-GRP-6AM18",
    noteText: "HIIT sprints tomorrow",
    categoryTag: "Cardio & HIIT",
    messages: [
      {
        id: "gsh-1",
        sender: "coach",
        senderName: "Coach Meera Kapoor",
        senderInitials: "MK",
        text: "Doors open 5:55 AM sharp! Bring water & towel for sled intervals.",
        time: "06:02 PM",
      },
    ],
  },
  {
    id: "grp-pr",
    kind: "group",
    name: "100kg Bench & PR Club",
    handle: "@apex.prclub",
    subtitle: "31 members · 4 online",
    avatarInitials: "PR",
    avatarTone: "#ea580c",
    online: true,
    verified: true,
    unreadCount: 1,
    joined: false,
    membersCount: 31,
    onlineCount: 4,
    inviteCode: "APX-GRP-PR31",
    noteText: "Spotters ready 💪",
    categoryTag: "Powerlifting",
    messages: [
      {
        id: "gpr-1",
        sender: "peer",
        senderName: "Devansh Kulkarni",
        senderInitials: "DK",
        text: "Who needs a lift-off on bench tonight? At Bench 1 till 8 PM.",
        time: "06:15 PM",
      },
    ],
  },
];

export interface PromoAdItem {
  id: string;
  tag: string;
  sponsoredLabel: string;
  offerBadge: string;
  scheduleEyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  image: string;
  accentHex: string;
  scrimFrom: string;
  venue: string;
  host: string;
  spotsLeft: string;
  promoCode: string;
  description: string;
  highlights: string[];
  targetPage?: MemberPageId;
  targetLabel?: string;
}

export const PROMO_ADS: PromoAdItem[] = [
  {
    id: "ad-yoga-sunrise",
    tag: "Yoga Session",
    sponsoredLabel: "Event",
    offerBadge: "Free · Pro Pass",
    scheduleEyebrow: "SAT · 06:30 AM · ROOFTOP DECK",
    title: "Sunrise Vinyasa & Breathwork",
    subtitle: "60-min guided mobility flow with Coach Meera",
    ctaLabel: "Reserve Spot",
    image: "/member/ads/yoga-session.jpg",
    accentHex: "#84cc16",
    scrimFrom: "rgba(9, 14, 11, 0.94)",
    venue: "Apex Rooftop Terrace · Level 4",
    host: "Coach Meera Kapoor",
    spotsLeft: "7 mats left",
    promoCode: "APEXYOGA",
    description:
      "Unwind tight hips, open thoracic mobility, and reset your nervous system with sunrise vinyasa followed by chilled herbal electrolytes.",
    highlights: [
      "Complimentary Liforme mats & blocks provided",
      "Breathwork + 45-min dynamic flow",
      "Post-session ginger matcha shot included",
    ],
    targetPage: "chat",
    targetLabel: "Ask Coach Meera",
  },
  {
    id: "ad-night-run",
    tag: "Upcoming Event",
    sponsoredLabel: "Featured",
    offerBadge: "Win Pro Gear",
    scheduleEyebrow: "DEC 20 · 07:30 PM · MARINE LOOP",
    title: "Apex 5K Night Run & Relay",
    subtitle: "Paced squad run, DJ finish line & club leaderboard",
    ctaLabel: "Register Free",
    image: "/member/ads/night-run.jpg",
    accentHex: "#22d3ee",
    scrimFrom: "rgba(7, 11, 20, 0.95)",
    venue: "Apex Main Gate · Coastal Loop",
    host: "Apex Run Club",
    spotsLeft: "19 bibs left",
    promoCode: "NIGHT5K",
    description:
      "Run under city lights with pacers across 5:00, 6:00, and 7:00 min/km squads. Finisher medals, timing chips, and hydration stations included.",
    highlights: [
      "Official chip-timed 5K & 2x2.5K squad relay",
      "Top 3 finishers win 1-month Pro extension",
      "Reflective Apex finisher tee for all runners",
    ],
    targetPage: "my-attendance",
    targetLabel: "View Visits",
  },
  {
    id: "ad-hiit-shred",
    tag: "Bootcamp",
    sponsoredLabel: "Sponsored",
    offerBadge: "12 Seats Only",
    scheduleEyebrow: "MON–FRI · 06:00 AM · TURF ZONE",
    title: "8-Week Shred & Conditioning",
    subtitle: "Battle ropes, sled pushes & InBody tracking",
    ctaLabel: "Join Batch",
    image: "/member/ads/hiit-bootcamp.jpg",
    accentHex: "#f59e0b",
    scrimFrom: "rgba(12, 12, 14, 0.95)",
    venue: "Studio B · Functional Turf Track",
    host: "Coach Vikram Nair",
    spotsLeft: "4 seats left",
    promoCode: "SHRED12",
    description:
      "High-output small-group conditioning engineered to torch body fat while preserving lean strength, paired with bi-weekly InBody scans.",
    highlights: [
      "3 InBody 770 composition scans included",
      "Heart-rate zone coached intervals",
      "Priority access to 6 AM Shred chat squad",
    ],
    targetPage: "my-workout",
    targetLabel: "Open Workouts",
  },
  {
    id: "ad-recovery-lounge",
    tag: "Recovery Perk",
    sponsoredLabel: "Member Ad",
    offerBadge: "40% Off",
    scheduleEyebrow: "DAILY · 08:00 AM – 09:00 PM · SPA WING",
    title: "Cold Plunge & Cedar Sauna",
    subtitle: "Contrast therapy pass for faster muscle recovery",
    ctaLabel: "Claim 40% Off",
    image: "/member/ads/recovery-lounge.jpg",
    accentHex: "#2dd4bf",
    scrimFrom: "rgba(7, 15, 17, 0.94)",
    venue: "Apex Recovery Suite · Lower Mezzanine",
    host: "Wellness Concierge",
    spotsLeft: "Same-day slots open",
    promoCode: "RECOVER40",
    description:
      "Alternate between our 85°C cedarwood infrared sauna and 4°C cold plunge tub to cut DOMS soreness and boost deep sleep quality.",
    highlights: [
      "45-min private contrast suite booking",
      "40% Platinum member launch discount",
      "Eucalyptus cold towels & robes included",
    ],
    targetPage: "membership-details",
    targetLabel: "Member Perks",
  },
  {
    id: "ad-fuel-bar",
    tag: "Fuel Bar",
    sponsoredLabel: "Club Offer",
    offerBadge: "Buy 1 Get 1",
    scheduleEyebrow: "THIS WEEK · ALL DAY · LOUNGE BAR",
    title: "45g Matcha Whey & Berry Drop",
    subtitle: "Zero added sugar · Cold-blended post-lift shake",
    ctaLabel: "Claim BOGO",
    image: "/member/ads/fuel-bar.jpg",
    accentHex: "#a3e635",
    scrimFrom: "rgba(13, 12, 10, 0.94)",
    venue: "Apex Fuel Bar · Reception Lounge",
    host: "Apex Nutrition Lab",
    spotsLeft: "Valid till Sunday",
    promoCode: "FUELBOGO",
    description:
      "Refuel immediately after your workout with ceremonial matcha, 45g grass-fed whey isolate, wild blueberries, and roasted almond crunch.",
    highlights: [
      "45g protein · 310 kcal · 0g refined sugar",
      "Show promo code at reception counter",
      "Pairs with your daily macro target",
    ],
    targetPage: "my-diet",
    targetLabel: "Open Diet Plan",
  },
];

export const SCOREBOARD_PEERS: ScoreboardPeer[] = [
  {
    id: "peer-priya",
    name: "Priya Menon",
    initials: "PM",
    avatarVariant: "crown",
    accentHex: "#facc15",
    baseScore: 4220,
    weeklyXp: 1180,
    monitoredMinutes: 1215,
    streakDays: 6,
    statusLabel: "62m today · 7:42 AM",
    inGym: false,
    badgeLabel: "👑 Reigning Champ",
    specialty: "HIIT & Core",
  },
  {
    id: "peer-devansh",
    name: "Devansh Kulkarni",
    initials: "DK",
    avatarVariant: "bolt",
    accentHex: "#38bdf8",
    baseScore: 3890,
    weeklyXp: 1090,
    monitoredMinutes: 1095,
    streakDays: 4,
    statusLabel: "In Gym · 38m",
    inGym: true,
    badgeLabel: "⚡ Bench PR 105kg",
    specialty: "Powerlifting",
  },
  {
    id: "peer-ananya",
    name: "Ananya Rao",
    initials: "AR",
    avatarVariant: "star",
    accentHex: "#f472b6",
    baseScore: 3640,
    weeklyXp: 960,
    monitoredMinutes: 980,
    streakDays: 5,
    statusLabel: "In Gym · 22m",
    inGym: true,
    badgeLabel: "🧘 Mobility Pro",
    specialty: "Vinyasa & Conditioning",
  },
  {
    id: "peer-kabir",
    name: "Kabir Sethi",
    initials: "KS",
    avatarVariant: "cap",
    accentHex: "#a78bfa",
    baseScore: 3310,
    weeklyXp: 790,
    monitoredMinutes: 890,
    streakDays: 2,
    statusLabel: "48m today · 5:50 PM",
    inGym: false,
    badgeLabel: "🏃 5K Pacer",
    specialty: "Endurance & Turf",
  },
];

export function computeMonitoredScore(
  records: AttendanceRecord[],
  streakDays: number,
  liveElapsedSeconds: number | null
) {
  const completedMinutes = records.reduce(
    (sum, rec) => sum + (rec.durationMinutes ?? 0),
    0
  );
  const liveMinutes = liveElapsedSeconds ? Math.floor(liveElapsedSeconds / 60) : 0;
  const liveBonus = liveElapsedSeconds !== null ? Math.floor(liveElapsedSeconds / 15) : 0;
  const totalMinutes = completedMinutes + liveMinutes;
  const score = records.length * 100 + completedMinutes * 2 + streakDays * 25 + liveBonus;
  return {
    score,
    totalMinutes,
    visitsCount: records.length,
  };
}

export const formatINR = (val: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(val);
