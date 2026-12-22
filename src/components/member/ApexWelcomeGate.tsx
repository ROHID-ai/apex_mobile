"use client";

import { useRef, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Loader2,
  ScanFace,
  ShieldCheck,
  Smartphone,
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
import { MemberAvatarCoin, type MemberAvatarId } from "@/components/member/MemberAvatarCoin";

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

export default function ApexWelcomeGate({
  open,
  memberName,
  membershipId,
  phone,
  avatarId = "lime-coin",
  customPhotoUrl,
  onOpenAvatarPicker,
  onSignIn,
}: ApexWelcomeGateProps) {
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState<"hero" | "signin">("hero");
  const [digits, setDigits] = useState<string[]>(["2", "0", "2", "6"]);
  const [showPin, setShowPin] = useState(false);
  const [authMethod, setAuthMethod] = useState<"pin" | "otp">("pin");
  const [switchingAccount, setSwitchingAccount] = useState(false);
  const [customContact, setCustomContact] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [faceScanning, setFaceScanning] = useState(false);

  const trackRef = useRef<HTMLDivElement>(null);
  const pinRefs = useRef<Array<HTMLInputElement | null>>([]);
  const dragX = useMotionValue(0);
  const labelOpacity = useTransform(dragX, [0, 120], [1, 0.15]);
  const didDragRef = useRef(false);

  const firstName = memberName.trim().split(/\s+/)[0] || "Aarav";
  const isPinComplete = digits.every((d) => d.length === 1);

  const openSignInPanel = () => {
    dragX.set(0);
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

  const handleDigitChange = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, "").slice(-1);
    setDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });
    if (clean && index < 3) {
      pinRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      pinRefs.current[index - 1]?.focus();
    }
  };

  const finishAuthSuccess = () => {
    setSigningIn(false);
    setFaceScanning(false);
    setStep("hero");
    onSignIn();
  };

  const handleCompleteSignIn = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!isPinComplete || signingIn || faceScanning) return;
    setSigningIn(true);
    window.setTimeout(finishAuthSuccess, 520);
  };

  const handleFaceIdSignIn = () => {
    if (signingIn || faceScanning) return;
    setFaceScanning(true);
    window.setTimeout(finishAuthSuccess, 760);
  };

  const toggleOtpMode = () => {
    if (authMethod === "pin") {
      setAuthMethod("otp");
      setDigits(["4", "8", "1", "9"]);
      setShowPin(true);
      setOtpSent(true);
    } else {
      setAuthMethod("pin");
      setDigits(["2", "0", "2", "6"]);
      setShowPin(false);
      setOtpSent(false);
    }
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
          className="absolute inset-0 z-[82] flex flex-col justify-end overflow-hidden bg-[#060709] text-white select-none"
        >
          {/* Full-Bleed Moody Fitness Athlete Portrait */}
          <img
            src="/member/welcome-hero.jpg"
            alt="Athlete training in dark studio"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
          />

          {/* Seamless Bottom Pitch-Black Readability Gradient */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                step === "signin"
                  ? "linear-gradient(180deg, rgba(6,7,9,0.58) 0%, rgba(6,7,9,0.34) 24%, rgba(6,7,9,0.82) 50%, #060709 70%)"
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
            ) : (
              /* Production Mobile Bottom-Sheet Auth (Telegram / Apple / Fintech ergonomics) */
              <motion.form
                key="signin-sheet"
                onSubmit={handleCompleteSignIn}
                initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: 20 }}
                transition={{ duration: 0.3, ease: smoothEase }}
                className="relative z-10 flex w-full flex-col gap-4 rounded-t-[32px] border-t border-white/15 bg-[#0e1116]/92 px-5 pt-3 pb-7 shadow-[0_-20px_50px_-14px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
              >
                {/* Bottom Sheet Drag Handle */}
                <span
                  aria-hidden="true"
                  className="mx-auto h-1 w-9 rounded-full bg-white/20"
                />

                {/* Top Navigation & Security Pill */}
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setStep("hero")}
                    className="inline-flex items-center gap-1 rounded-full bg-white/[0.08] px-2.5 py-1 text-[11px] font-bold text-white/85 transition hover:bg-white/15 active:scale-95"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.4} />
                    Back
                  </button>
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#c5f135]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    APEX Member Login
                  </span>
                </div>

                {/* Identity Header with Illustrated Avatar Coin + Account Switcher */}
                <div className="flex items-center gap-3">
                  {switchingAccount ? (
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-[1.5px] border-[#c5f135] bg-[#1a240e] text-white shadow-[0_0_16px_rgba(197,241,53,0.3)]">
                      <Smartphone className="h-4.5 w-4.5 text-[#c5f135]" />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenAvatarPicker?.()}
                      aria-label="Choose athlete avatar"
                      title="Tap to change athlete avatar"
                      className="shrink-0 border-0 bg-transparent p-0 transition active:scale-90"
                    >
                      <MemberAvatarCoin
                        avatarId={avatarId}
                        customPhotoUrl={customPhotoUrl}
                        initials={memberName
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((p) => p[0])
                          .join("")
                          .toUpperCase()}
                        size="md"
                      />
                    </button>
                  )}
                  <div className="min-w-0 flex-1">
                    <h2 className="m-0 truncate text-[17px] leading-tight font-extrabold tracking-tight text-white">
                      {switchingAccount ? "Sign in to another ID" : `Welcome back, ${firstName}`}
                    </h2>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-white/60">
                      {!switchingAccount && (
                        <span className="truncate tabular-nums">
                          {membershipId} · {phone}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setSwitchingAccount((v) => !v)}
                        className="border-0 bg-transparent p-0 text-[11px] font-bold text-[#c5f135] underline decoration-[#c5f135]/40 underline-offset-2"
                      >
                        {switchingAccount ? "Use Aarav's pass" : "Not you? Switch account"}
                      </button>
                    </div>
                  </div>
                </div>

                {switchingAccount && (
                  <label className="flex flex-col gap-1 text-[10.5px] font-bold uppercase tracking-wider text-white/55">
                    Phone Number or Member ID
                    <input
                      type="text"
                      value={customContact}
                      onChange={(e) => setCustomContact(e.target.value)}
                      placeholder="+91 98204 51920 or APX-2026-..."
                      className="w-full rounded-2xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-xs font-semibold text-white outline-none placeholder:text-white/35 focus:border-[#c5f135]"
                    />
                  </label>
                )}

                {/* Dedicated 4-Digit PIN / OTP Cells */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-white/60">
                      {authMethod === "otp" ? "4-Digit SMS OTP" : "4-Digit Member PIN"}
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setShowPin((s) => !s)}
                        className="inline-flex items-center gap-1 border-0 bg-transparent p-0 text-[10.5px] font-bold text-white/70 hover:text-white"
                      >
                        {showPin ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                        <span>{showPin ? "Hide" : "Show"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={toggleOtpMode}
                        className="border-0 bg-transparent p-0 text-[10.5px] font-bold text-[#c5f135]"
                      >
                        {authMethod === "otp" ? "Use PIN" : "Use OTP instead"}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2.5">
                    {digits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => {
                          pinRefs.current[idx] = el;
                        }}
                        type={showPin ? "text" : "password"}
                        inputMode="numeric"
                        maxLength={1}
                        aria-label={`${authMethod === "otp" ? "OTP" : "PIN"} digit ${idx + 1}`}
                        value={digit}
                        onChange={(e) => handleDigitChange(idx, e.target.value)}
                        onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                        className={cn(
                          "h-12 w-full rounded-2xl border bg-white/[0.06] text-center font-mono text-lg font-extrabold text-white transition outline-none",
                          digit
                            ? "border-[#c5f135]/65 bg-white/[0.09] shadow-[0_0_0_1px_rgba(197,241,53,0.18)]"
                            : "border-white/15 focus:border-[#c5f135]"
                        )}
                      />
                    ))}
                  </div>

                  {otpSent && (
                    <p className="m-0 text-[10.5px] font-semibold text-emerald-400">
                      Demo 4-digit OTP prefilled for quick verification.
                    </p>
                  )}
                </div>

                {/* Clear Separated Primary CTA + Secondary Biometric Face ID */}
                <div className="flex flex-col gap-2">
                  <button
                    type="submit"
                    disabled={!isPinComplete || signingIn || faceScanning}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#c5f135] text-[13px] font-extrabold text-[#111317] shadow-[0_10px_24px_-6px_rgba(197,241,53,0.45)] transition hover:brightness-95 active:scale-[0.98] disabled:opacity-45"
                  >
                    {signingIn ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={2.5} />
                        <span>Signing In…</span>
                      </>
                    ) : (
                      <span>Sign In</span>
                    )}
                  </button>

                  {!switchingAccount && (
                    <button
                      type="button"
                      onClick={handleFaceIdSignIn}
                      disabled={signingIn || faceScanning}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.06] text-[12px] font-bold text-white transition hover:bg-white/[0.11] active:scale-[0.98] disabled:opacity-50"
                    >
                      <ScanFace
                        className={cn(
                          "h-4 w-4 text-[#c5f135]",
                          faceScanning && "animate-pulse"
                        )}
                        strokeWidth={2.2}
                      />
                      <span>{faceScanning ? "Verifying Face ID…" : "Sign in with Face ID"}</span>
                    </button>
                  )}
                </div>

                {/* Subtle Trust Footer */}
                <p className="m-0 text-center text-[10px] font-medium text-white/45">
                  Secured with 256-bit encryption · Terms &amp; Privacy
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
