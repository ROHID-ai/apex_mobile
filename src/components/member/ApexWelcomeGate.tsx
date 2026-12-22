"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Fingerprint,
  Lock,
  EyeOff,
  Loader2,
  ScanFace,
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
const BG_PHOTOS = [
  { src: "/member/bg/bodybuilder-bw.jpg", position: "50% 15%" },
  { src: "/member/bg/deadlift-dark.jpg", position: "58% 50%" },
  { src: "/member/bg/abs-studio.jpg", position: "50% 30%" },
  { src: "/member/welcome-hero.jpg", position: "50% 0%" },
];
const RETURNING_KEY = "apex-returning-member";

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

/* Returning member sign-in */
function LoginSheet({
  username,
  savedId,
  onBack,
  onSignUp,
  onSuccess,
}: {
  username: string;
  savedId: string | null;
  onBack: () => void;
  onSignUp: () => void;
  onSuccess: (id: string) => void;
}) {
  const reduceMotion = useReducedMotion();
  const [user, setUser] = useState(username);
  const [pin, setPin] = useState("2026");
  const [busy, setBusy] = useState(false);
  const [scan, setScan] = useState<"idle" | "scanning" | "ok">("idle");
  const [method, setMethod] = useState<"face" | "finger">("face");
  // Returning member: no ID needed, just unlock (Face ID / fingerprint / PIN)
  const [locked, setLocked] = useState(Boolean(savedId));
  const [usePin, setUsePin] = useState(false);
  const memberId = locked && savedId ? savedId : user.trim();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || scan !== "idle" || !memberId || pin.length < 4) return;
    setBusy(true);
    window.setTimeout(() => onSuccess(memberId), 520);
  };

  const startScan = (m: "face" | "finger") => {
    if (busy || scan !== "idle") return;
    setMethod(m);
    setScan("scanning");
    window.setTimeout(() => setScan("ok"), 1500);
    window.setTimeout(() => onSuccess(memberId || username), 2000);
  };

  const row =
    "auth-input-row flex items-center gap-3 text-[#12163a]";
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
      
      <button
        type="button"
        onClick={onBack}
        className="auth-back active:scale-95"
      >
        <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.4} />
        Back
      </button>

      <AuthBrand />
      <form onSubmit={submit} className="auth-login-form relative z-10 flex flex-col items-center px-8">
        <h1 className="m-0 text-[26px] font-extrabold tracking-tight text-[#12163a]">Welcome back</h1>
        <p className="mt-2 mb-0 max-w-[200px] text-center text-[12.5px] leading-snug font-medium text-[#12163a]/80">
          {locked ? "Unlock to continue." : "Sign in to keep moving forward."}
        </p>

        <div className="mt-9 flex w-full flex-col gap-5">
          {locked ? (
            <div className={row}>
              <User className="h-4 w-4 shrink-0" />
              <span className="flex-1 text-[15px] font-semibold text-white">{savedId}</span>
            </div>
          ) : (
          <label className={row}>
            <User className="h-4 w-4 shrink-0" />
            <input className={input} value={user} onChange={(e) => setUser(e.target.value)} placeholder="Username" autoComplete="username" aria-label="Username" />
          </label>
          )}
          {(!locked || usePin) && (
          <label className={row}>
            <Lock className="h-4 w-4 shrink-0" />
            <input className={input} type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} placeholder="4-digit PIN" autoComplete="current-password" aria-label="Member PIN" />
          </label>
          )}
        </div>

        <button type="button" onClick={() => { setUser(""); setLocked(false); setUsePin(false); }} className="mt-5 border-0 bg-transparent p-0 text-[10.5px] font-semibold text-[#12163a]/70">
          Not you? Switch account
        </button>

        {(!locked || usePin) && (
        <button
          type="submit"
          disabled={busy || !memberId || pin.length < 4}
          className="auth-primary mt-4 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#0f1236] px-9 text-[13px] font-bold text-white shadow-[0_10px_22px_-8px_rgba(15,18,54,0.7)] transition active:scale-[0.97] disabled:opacity-70"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {busy ? "Signing in…" : locked ? "Unlock" : "Sign in"}
          {!busy && <ArrowRight className="h-4 w-4" strokeWidth={2.4} />}
        </button>
        )}

        {locked && (
          <div className="auth-unlock">
            <button type="button" onClick={() => startScan("face")}>
              <ScanFace className="h-8 w-8" strokeWidth={1.6} />
              <span>Face ID</span>
            </button>
            <button type="button" onClick={() => startScan("finger")}>
              <Fingerprint className="h-8 w-8" strokeWidth={1.6} />
              <span>Fingerprint</span>
            </button>
          </div>
        )}
        {locked && (
          <button type="button" onClick={() => setUsePin((v) => !v)} className="auth-pinlink">
            {usePin ? "Use Face ID or fingerprint" : "Use PIN instead"}
          </button>
        )}

        {!locked && (
        <p className="mt-5 mb-0 text-[10.5px] font-medium text-[#12163a]/75">
          Don&apos;t have an account?{" "}
          <button type="button" onClick={onSignUp} className="border-0 bg-transparent p-0 text-[10.5px] font-extrabold text-[#12163a]">
            Sign up
          </button>
        </p>
        )}
      </form>

      {!locked && (
      <button type="button" onClick={() => startScan("finger")} className="auth-biometric">
        <Fingerprint className="h-6 w-6" strokeWidth={1.7} />
        <span>Quick sign in with fingerprint</span>
      </button>
      )}
      <p className="auth-footer">APEX MEMBER EXPERIENCE</p>

      {/* Fingerprint scan screen */}
      <AnimatePresence>
        {scan !== "idle" && (
          <motion.div
            key="scan"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex flex-col items-center bg-[#16234a] text-white"
          >
            <h2 className="m-0 mt-24 text-[18px] font-bold">
              {scan === "ok" ? "Verified" : method === "face" ? "Face ID" : "Scan Fingerprint"}
            </h2>
            <p className="mt-1.5 mb-0 text-[11px] text-white/65">
              {scan === "ok" ? "Welcome back to APEX" : method === "face" ? "Look at the camera to continue" : "Scan fingerprint to continue"}
            </p>
            <div className="relative mt-24 grid h-[260px] w-[260px] place-items-center">
              {[1, 0.78, 0.56].map((sc, i) => (
                <motion.span
                  key={i}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-[#2fbf6b]/40"
                  style={{ scale: sc }}
                  animate={reduceMotion || scan === "ok" ? undefined : { opacity: [0.25, 0.9, 0.25] }}
                  transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.25 }}
                />
              ))}
              <div className="relative grid h-[88px] w-[88px] place-items-center rounded-full bg-[#2fbf6b] shadow-[0_0_40px_rgba(47,191,107,0.55)]">
                {scan === "ok" ? (
                  <Check className="h-10 w-10" strokeWidth={3} />
                ) : (
                  method === "face" ? <ScanFace className="h-11 w-11" strokeWidth={1.6} /> : <Fingerprint className="h-11 w-11" strokeWidth={1.6} />
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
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
  const [savedId, setSavedId] = useState<string | null>(null);

  const [bgIndex, setBgIndex] = useState(0);
  useEffect(() => {
    if (!open || reduceMotion) return;
    const t = window.setInterval(() => setBgIndex((i) => (i + 1) % BG_PHOTOS.length), 6000);
    return () => window.clearInterval(t);
  }, [open, reduceMotion]);

  const trackRef = useRef<HTMLDivElement>(null);
  const dragX = useMotionValue(0);
  const labelOpacity = useTransform(dragX, [0, 120], [1, 0.15]);
  const didDragRef = useRef(false);

  const openSignInPanel = () => {
    dragX.set(0);
    try {
      const stored = window.localStorage.getItem(RETURNING_KEY);
      setSavedId(stored ? (stored === "1" ? membershipId : stored) : null);
      setMode(stored ? "login" : "signup");
    } catch {
      setMode("login");
    }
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
            <img
              key={photo.src}
              src={photo.src}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-[1400ms] ease-in-out"
              style={{ objectPosition: photo.position, opacity: i === bgIndex ? 1 : 0 }}
            />
          ))}

          {/* Seamless Bottom Pitch-Black Readability Gradient */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                step === "signin"
                  ? "linear-gradient(180deg, rgba(6,7,9,0.45) 0%, rgba(6,7,9,0.15) 22%, rgba(6,7,9,0.7) 44%, rgba(6,7,9,0.94) 60%, #060709 78%)"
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
                savedId={savedId}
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
