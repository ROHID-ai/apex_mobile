"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Lock,
  EyeOff,
  Loader2,
  User,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "framer-motion";
import { cn } from "@/lib/cn";
import styles from "./ApexWelcomeGate.module.css";
import type { MemberAvatarId } from "@/components/member/MemberAvatarCoin";

interface ApexWelcomeGateProps {
  open: boolean;
  memberName: string;
  membershipId: string;
  phone: string;
  avatarId?: MemberAvatarId;
  customPhotoUrl?: string | null;
  onOpenAvatarPicker?: () => void;
  onSignIn: () => void;
}

const smoothEase = [0.22, 1, 0.36, 1] as const;
const SLIDE_MS = 6000;
// Each slide is a real photo plus a pre-rendered comic ("toon") version of it that is wiped in and out.
type BgPhoto = { src: string; toon?: string; position: string; pan: number[] };
const BG_PHOTOS: BgPhoto[] = [
  { src: "/member/photos/streak.jpg", position: "72% 20%", pan: [-8, 6] },
  { src: "/member/photos/consistent.jpg", position: "78% 25%", pan: [6, -8] },
  { src: "/member/photos/attendance-hero.jpg", position: "60% 18%", pan: [-6, 8] },
  { src: "/member/photos/hero-athlete.jpg", position: "82% 25%", pan: [8, -6] },
  { src: "/member/bg/bodybuilder-studio.jpg", toon: "/member/bg/bodybuilder-studio-toon.jpg", position: "50% 30%", pan: [-10, 8] },
  { src: "/member/bg/bodybuilder-bw.jpg", toon: "/member/bg/bodybuilder-bw-toon.jpg", position: "50% 18%", pan: [8, -8] },
  { src: "/member/welcome-hero.jpg", toon: "/member/bg/welcome-hero-toon.jpg", position: "50% 0%", pan: [-6, 10] },
];
// Fades the photo into the page colour before the lower third, so the headline and button stay clean.
const SLIDE_MASK = "linear-gradient(180deg, #000 0%, #000 62%, transparent 80%)";

function HeroSlide({ photo, active, reduceMotion, toonOn }: { photo: BgPhoto; active: boolean; reduceMotion: boolean; toonOn: boolean }) {
  const toon = active && !reduceMotion && toonOn && !!photo.toon;
  const loop = { duration: SLIDE_MS / 1000, ease: "easeInOut" as const, times: [0, 0.3, 0.68, 0.95] };
  const img = "pointer-events-none absolute inset-0 h-full w-full object-cover";
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 transition-opacity duration-[1200ms] ease-in-out"
      style={{ opacity: active ? 1 : 0, WebkitMaskImage: SLIDE_MASK, maskImage: SLIDE_MASK }}
    >
      {/* Slow cinematic push-in with a gentle sideways drift */}
      <motion.div
        className="absolute inset-0"
        animate={active && !reduceMotion ? { scale: [1.04, 1.14], x: photo.pan, y: [0, -10] } : { scale: 1.04, x: 0, y: 0 }}
        transition={active && !reduceMotion ? { duration: SLIDE_MS / 1000 + 1.5, ease: "linear" } : { duration: 0 }}
      >
        <img src={photo.src} alt="" className={img} style={{ objectPosition: photo.position }} />
        {/* Comic version, revealed by a lime scan line */}
        <motion.div
          key={active ? "on" : "off"}
          className="absolute inset-0"
          initial={{ clipPath: "inset(0 100% 0 0)" }}
          animate={toon ? { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)", "inset(0 0% 0 0)", "inset(0 100% 0 0)"] } : { clipPath: "inset(0 100% 0 0)" }}
          transition={toon ? loop : { duration: 0.3 }}
        >
          <img src={photo.toon ?? photo.src} alt="" className={img} style={{ objectPosition: photo.position }} />
        </motion.div>
        {toon && (
          <motion.span
            key="scan"
            className="absolute top-0 bottom-0 w-[2px]"
            style={{ background: "linear-gradient(180deg, transparent, #c5f135 20%, #c5f135 80%, transparent)", boxShadow: "0 0 18px 3px rgba(197,241,53,0.7)" }}
            initial={{ left: "0%", opacity: 0 }}
            animate={{ left: ["0%", "100%", "100%", "0%"], opacity: [0, 1, 0, 1] }}
            transition={loop}
          />
        )}
      </motion.div>
    </div>
  );
}
export const RETURNING_KEY = "apex-returning-member";

function AuthBrand() {
  return (
    <div className={styles.brand}>
      <svg className={styles.mark} viewBox="90 120 1150 970" aria-hidden="true">
        <line x1="715" y1="320" x2="290" y2="882" stroke="#fff" strokeWidth="360" strokeLinecap="round" />
        <path d="M850 525Q915 465 985 530L1195 850Q1245 945 1180 1012Q1110 1078 1000 1066Q918 1056 878 985L740 762Q712 718 740 680Z" fill="#034dff" />
      </svg>
      <span className={styles.wordmark}>apex<span>®</span></span>
      <p>Your fitness. Connected.</p>
    </div>
  );
}

/* Sign in with member ID + PIN (no biometric unlock: a signed-in member never sees this screen again) */
function LoginSheet({
  username,
  onBack,
  onSignUp,
  onSuccess,
}: {
  username: string;
  onBack: () => void;
  onSignUp: () => void;
  onSuccess: (id: string) => void;
}) {
  const reduceMotion = useReducedMotion();
  const [user, setUser] = useState(username);
  const [pin, setPin] = useState("2026");
  const [busy, setBusy] = useState(false);
  const memberId = user.trim();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !memberId || pin.length < 4) return;
    setBusy(true);
    window.setTimeout(() => onSuccess(memberId), 520);
  };

  const row = "auth-input-row flex items-center gap-3 text-[#12163a]";
  const input =
    "min-w-0 flex-1 border-0 bg-transparent text-[13px] font-medium text-[#12163a] outline-none placeholder:text-[#12163a]/45";

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: 16 }}
      transition={{ duration: 0.3, ease: smoothEase }}
      className={cn(styles.screen, styles.login, "auth-login absolute inset-0 z-10")}
    >
      <button type="button" onClick={onBack} className="auth-back active:scale-95">
        <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.4} />
        Back
      </button>

      <AuthBrand />
      <form onSubmit={submit} className="auth-login-form relative z-10 flex flex-col items-center px-8">
        <span className={styles.eyebrow}><span /> YOUR NEXT CHAPTER</span>
        <h1 className="m-0 text-[26px] font-extrabold tracking-tight text-[#12163a]">Sign in</h1>
        <p className="mt-2 mb-0 max-w-[220px] text-center text-[12.5px] leading-snug font-medium text-[#12163a]/80">
          Sign in to keep moving forward.
        </p>

        <div className="mt-9 flex w-full flex-col gap-5">
          <label className={row}>
            <User className="h-4 w-4 shrink-0" />
            <input className={input} value={user} onChange={(e) => setUser(e.target.value)} placeholder="Username" autoComplete="username" aria-label="Username" />
          </label>
          <label className={row}>
            <Lock className="h-4 w-4 shrink-0" />
            <input className={input} type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} placeholder="4-digit PIN" autoComplete="current-password" aria-label="Member PIN" />
          </label>
        </div>

        <button
          type="submit"
          disabled={busy || !memberId || pin.length < 4}
          className="auth-primary mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#0f1236] px-9 text-[13px] font-bold text-white shadow-[0_10px_22px_-8px_rgba(15,18,54,0.7)] transition active:scale-[0.97] disabled:opacity-70"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {busy ? "Signing in…" : "Sign in"}
          {!busy && <ArrowRight className="h-4 w-4" strokeWidth={2.4} />}
        </button>

        <p className="mt-5 mb-0 text-[10.5px] font-medium text-[#12163a]/75">
          Don&apos;t have an account?{" "}
          <button type="button" onClick={onSignUp} className="border-0 bg-transparent p-0 text-[10.5px] font-extrabold text-[#12163a]">
            Sign up
          </button>
        </p>
      </form>

      <p className="auth-footer"><span className={styles.footerLine} />APEX MEMBER EXPERIENCE<span className={styles.footerLine} /></p>
    </motion.div>
  );
}

/* First-time sign-up sheet (light card style) */
function SignUpSheet({
  onBack,
  onSignInInstead,
  onCreate,
}: {
  onBack: () => void;
  onSignInInstead: () => void;
  onCreate: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [agree, setAgree] = useState(true);
  const [busy, setBusy] = useState(false);

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const valid = name.trim().length > 1 && emailOk && password.length >= 6 && agree;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    window.setTimeout(onCreate, 600);
  };

  const field =
    "auth-field w-full rounded-xl border-0 bg-[#eef0fb] px-3.5 py-3 text-[13px] font-medium text-[#1f2350] outline-none placeholder:text-[#8a8fb5] focus:ring-2 focus:ring-[#2f2f8f]/40";
  const label = "mb-1 block text-[10px] font-bold text-[#1f2350]";

  return (
    <motion.form
      key="signup-sheet"
      onSubmit={submit}
      initial={reduceMotion ? false : { opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: 20 }}
      transition={{ duration: 0.3, ease: smoothEase }}
      className={cn(styles.screen, styles.signup, "auth-signup relative z-10 flex w-full flex-col")}
    >
      <div className="auth-signup-top relative">
        <AuthBrand />
        <button
          type="button"
          onClick={onBack}
          className="auth-back active:scale-95"
        >
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.4} />
          Back
        </button>
      </div>

      <div className="auth-signup-form flex flex-col gap-3 px-6 pt-4 pb-6">
        <h2 className="m-0 text-[20px] leading-tight font-extrabold tracking-tight text-[#2b2d8a]">
          Create your account
        </h2>
        <p className="auth-subtitle">One account. Everything you need to feel your best.</p>

        <div>
          <label className={label} htmlFor="su-name">Full Name</label>
          <input id="su-name" className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" autoComplete="name" />
        </div>

        <div>
          <label className={label} htmlFor="su-email">Email</label>
          <div className="relative">
            <input id="su-email" type="email" className={cn(field, "pr-9")} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
            {emailOk && <Check className="absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-emerald-500" strokeWidth={3} />}
          </div>
        </div>

        <div>
          <label className={label} htmlFor="su-pw">Password</label>
          <div className="relative">
            <input id="su-pw" type={showPw ? "text" : "password"} className={cn(field, "pr-9")} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" autoComplete="new-password" />
            <button type="button" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? "Hide password" : "Show password"} className="absolute top-1/2 right-3 -translate-y-1/2 border-0 bg-transparent p-0 text-[#8a8fb5]">
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-2 text-[10px] font-medium text-[#1f2350]">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#2b2d8a]" />
          <span>
            I agree to the <b className="text-[#2b2d8a]">Terms &amp; Conditions</b> and <b className="text-[#2b2d8a]">Privacy Policy</b>
          </span>
        </label>

        <button
          type="submit"
          disabled={!valid || busy}
          className="auth-primary inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#2b2d8a] text-[13px] font-bold text-white transition active:scale-[0.98] disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {busy ? "Creating…" : "Create Account"}
        </button>

        <div className="flex items-center gap-3 text-[10px] text-[#8a8fb5]">
          <span className="h-px flex-1 bg-[#e3e5f3]" />or<span className="h-px flex-1 bg-[#e3e5f3]" />
        </div>

        <button
          type="button"
          onClick={() => {
            if (busy) return;
            setBusy(true);
            window.setTimeout(onCreate, 600);
          }}
          disabled={busy}
          className="auth-google inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#2b2d8a] bg-white text-[12.5px] font-bold text-[#1f2350] active:scale-[0.98]"
        >
          <span className="font-extrabold text-[#4285f4]">G</span>
          Sign up with Google
        </button>

        <p className="m-0 text-center text-[10px] text-[#6b7094]">
          Already have an account?{" "}
          <button type="button" onClick={onSignInInstead} className="border-0 bg-transparent p-0 text-[10px] font-bold text-[#2b2d8a]">
            Sign in
          </button>
        </p>
      </div>
    </motion.form>
  );
}

export default function ApexWelcomeGate({
  open,
  membershipId,
  onSignIn,
}: ApexWelcomeGateProps) {
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState<"hero" | "signin">("hero");
  const [mode, setMode] = useState<"signup" | "login">("login");

  const [bgIndex, setBgIndex] = useState(0);
  useEffect(() => {
    if (!open || reduceMotion) return;
    const t = window.setInterval(() => setBgIndex((i) => (i + 1) % BG_PHOTOS.length), SLIDE_MS);
    return () => window.clearInterval(t);
  }, [open, reduceMotion]);

  const trackRef = useRef<HTMLDivElement>(null);
  const dragX = useMotionValue(0);
  const labelOpacity = useTransform(dragX, [0, 120], [1, 0.15]);
  const didDragRef = useRef(false);

  const openSignInPanel = () => {
    dragX.set(0);
    // Signed-out members are asked to sign in (with a link to create an account).
    setMode("login");
    setStep("signin");
  };

  const handleKnobDragStart = () => {
    didDragRef.current = false;
  };

  const handleKnobDrag = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 6) {
      didDragRef.current = true;
    }
  };

  const handleKnobDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const trackW = trackRef.current?.clientWidth ?? 316;
    const threshold = Math.max(120, trackW - 110);
    if (info.offset.x >= threshold || info.velocity.x > 340) {
      openSignInPanel();
    }
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 60);
  };

  const finishAuthSuccess = (id?: string) => {
    try {
      window.localStorage.setItem(RETURNING_KEY, id || membershipId || "1");
    } catch {
      /* ignore */
    }
    setMode("login");
    setStep("hero");
    onSignIn();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.section
          key="apex-welcome-gate"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={
            reduceMotion
              ? { opacity: 0 }
              : { opacity: 0, scale: 0.96, filter: "blur(8px)" }
          }
          transition={{ duration: 0.42, ease: smoothEase }}
          aria-label="Welcome to APEX"
          className={cn("absolute inset-0 z-[82] flex flex-col justify-end overflow-hidden bg-[#060709] text-white select-none", )}
        >
          {/* Full-bleed gym photo slideshow (Unsplash License) */}
          {BG_PHOTOS.map((photo, i) => (
            <HeroSlide key={photo.src} photo={photo} active={i === bgIndex} reduceMotion={!!reduceMotion} toonOn={step === "hero"} />
          ))}

          {/* Story-style progress bars */}
          {step === "hero" && (
          <div aria-hidden="true" className="absolute inset-x-5 top-[62px] z-10 flex gap-1.5">
            {BG_PHOTOS.map((photo, i) => (
              <span key={photo.src} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
                <motion.span
                  key={i === bgIndex ? `on-${bgIndex}` : `off-${i}`}
                  className="block h-full origin-left rounded-full bg-white"
                  initial={{ scaleX: i < bgIndex ? 1 : 0 }}
                  animate={{ scaleX: i < bgIndex ? 1 : i === bgIndex && !reduceMotion ? 1 : 0 }}
                  transition={i === bgIndex && !reduceMotion ? { duration: SLIDE_MS / 1000, ease: "linear" } : { duration: 0 }}
                />
              </span>
            ))}
          </div>
          )}

          {/* Seamless Bottom Pitch-Black Readability Gradient */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                step === "signin"
                  ? "linear-gradient(180deg, rgba(6,9,15,0.5) 0%, rgba(6,9,15,0.12) 20%, rgba(6,9,15,0.56) 40%, rgba(6,9,15,0.92) 65%, #06090f 90%)"
                  : "linear-gradient(180deg, rgba(6,7,9,0.42) 0%, rgba(6,7,9,0.08) 28%, rgba(6,7,9,0.52) 60%, rgba(6,7,9,0.96) 79%, #060709 100%)",
            }}
          />

          {/* Top Edge Soft Vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/60 to-transparent"
          />

          {/* Bottom Content Stage */}
          <AnimatePresence mode="wait" initial={false}>
            {step === "hero" ? (
              <motion.div
                key="hero-cta"
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: smoothEase }}
                className="relative z-10 flex flex-col gap-6 px-5 pt-6 pb-8"
              >
                <h1 className="m-0 text-[31px] leading-[1.09] font-extrabold tracking-[-0.03em] text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)]">
                  Train Smarter
                  <br />
                  Stay Healthier.
                </h1>

                {/* Signature Lime Slide-or-Tap "Get Started" Pill */}
                <div
                  ref={trackRef}
                  onClick={() => {
                    if (!didDragRef.current) openSignInPanel();
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openSignInPanel();
                    }
                  }}
                  aria-label="Get Started — Sign in to APEX"
                  className="relative flex h-[60px] w-full cursor-pointer items-center justify-between overflow-hidden rounded-full bg-[#c5f135] p-1.5 shadow-[0_14px_34px_-8px_rgba(197,241,53,0.45)] transition active:scale-[0.985]"
                >
                  <motion.div
                    drag={reduceMotion ? false : "x"}
                    dragConstraints={{ left: 0, right: 230 }}
                    dragElastic={0.08}
                    dragSnapToOrigin
                    onDragStart={handleKnobDragStart}
                    onDrag={handleKnobDrag}
                    onDragEnd={handleKnobDragEnd}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!didDragRef.current) openSignInPanel();
                    }}
                    style={{ x: dragX }}
                    whileTap={{ scale: 0.94 }}
                    className="relative z-10 grid h-12 w-12 shrink-0 cursor-grab place-items-center rounded-full bg-white text-[#111317] shadow-[0_4px_12px_rgba(0,0,0,0.18)] active:cursor-grabbing"
                  >
                    <ArrowRight className="h-5 w-5" strokeWidth={2.2} />
                  </motion.div>

                  <motion.span
                    style={reduceMotion ? undefined : { opacity: labelOpacity }}
                    className="pointer-events-none absolute inset-x-0 text-center text-[13.5px] font-bold tracking-tight text-[#111317]"
                  >
                    Get Started
                  </motion.span>

                  <motion.div
                    style={reduceMotion ? undefined : { opacity: labelOpacity }}
                    className="pointer-events-none flex items-center pr-4 text-[#111317]"
                    aria-hidden="true"
                  >
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        animate={
                          reduceMotion
                            ? undefined
                            : { opacity: [0.28, 1, 0.28], x: [0, 2, 0] }
                        }
                        transition={{
                          duration: 1.35,
                          repeat: Infinity,
                          delay: i * 0.18,
                          ease: "easeInOut",
                        }}
                        className="-ml-1.5 inline-flex"
                      >
                        <ChevronRight className="h-4 w-4" strokeWidth={2.2} />
                      </motion.span>
                    ))}
                  </motion.div>
                </div>
              </motion.div>
            ) : mode === "signup" ? (
              <SignUpSheet
                onBack={() => setStep("hero")}
                onSignInInstead={() => setMode("login")}
                onCreate={() => finishAuthSuccess()}
              />
            ) : (
              <LoginSheet
                key="login-sheet"
                username={membershipId}
                onBack={() => setStep("hero")}
                onSignUp={() => setMode("signup")}
                onSuccess={finishAuthSuccess}
              />
            )}
          </AnimatePresence>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
