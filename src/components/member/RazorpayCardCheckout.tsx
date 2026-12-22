"use client";

import { useEffect, useRef, useState } from "react";
import { Check, CreditCard, Lock, RotateCw, ShieldCheck, Smartphone, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { ContactlessIcon, EmvChip, formatValidThru } from "@/components/member/AtmCardPrimitives";
import { SuccessTickAnimation } from "@/components/member/SuccessTickAnimation";
import { cn } from "@/lib/cn";
import { formatINR, type GymPlanOption, type MemberProfileData } from "@/data/memberData";

export type PaymentMethodKind = "card" | "upi" | "autopay";

interface RazorpayCardCheckoutProps {
  open: boolean;
  plan: GymPlanOption | null;
  planIdx: number;
  isRenewal: boolean;
  profile: MemberProfileData;
  onClose: () => void;
  onPaymentComplete: (result: {
    plan: GymPlanOption;
    isRenewal: boolean;
    method: PaymentMethodKind;
    txnId: string;
  }) => void;
}

const CHECKOUT_CARD_THEMES = [
  {
    bg: "linear-gradient(135deg, #1d4ed8 0%, #2563eb 52%, #1e3a8a 100%)",
    tier: "BASIC PASS",
    textClass: "text-white",
    mutedClass: "text-white/65",
    chip: "platinum" as const,
  },
  {
    bg: "linear-gradient(135deg, #f8fafc 0%, #d4dce6 48%, #aeb9c7 100%)",
    tier: "PLATINUM PRO",
    textClass: "text-[#111317]",
    mutedClass: "text-[#111317]/60",
    chip: "gunmetal" as const,
  },
  {
    bg: "linear-gradient(135deg, #fb923c 0%, #f43f5e 56%, #be123c 100%)",
    tier: "BLACK VIP",
    textClass: "text-white",
    mutedClass: "text-white/75",
    chip: "gold" as const,
  },
] as const;

export default function RazorpayCardCheckout({
  open,
  plan,
  planIdx,
  isRenewal,
  profile,
  onClose,
  onPaymentComplete,
}: RazorpayCardCheckoutProps) {
  const [method, setMethod] = useState<PaymentMethodKind>("card");
  const [flipped, setFlipped] = useState(false);
  const [stage, setStage] = useState<"idle" | "processing" | "success">("idle");
  const [txnId, setTxnId] = useState("RZP-APX-43801");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!plan) return null;

  const theme = CHECKOUT_CARD_THEMES[planIdx % CHECKOUT_CARD_THEMES.length];
  const validThru = formatValidThru(profile.endDate);

  const handleClose = () => {
    setStage("idle");
    setFlipped(false);
    onClose();
  };

  const handlePayNow = () => {
    if (stage !== "idle") return;
    const suffix = `${plan.price}${profile.membershipId.slice(-2)}`.slice(-5);
    const nextTxnId = `RZP-APX-${suffix}`;
    setTxnId(nextTxnId);
    setStage("processing");

    timerRef.current = window.setTimeout(() => {
      setStage("success");
      onPaymentComplete({
        plan,
        isRenewal,
        method,
        txnId: nextTxnId,
      });
    }, 1050);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="razorpay-checkout-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-[78] flex flex-col justify-end bg-black/55 backdrop-blur-[2px]"
          onClick={stage === "processing" ? undefined : handleClose}
        >
          <motion.div
            key="razorpay-checkout-sheet"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92%] w-full flex-col overflow-hidden rounded-t-[28px] bg-[#f7f8fa] text-[#111317] shadow-[0_-20px_50px_rgba(0,0,0,0.45)] dark:bg-[#0f1116] dark:text-white"
          >
            {/* Signature Razorpay Navy/Obsidian Trust Header */}
            <div
              className="relative px-4 pt-3.5 pb-4 text-white"
              style={{
                background: "linear-gradient(135deg, #071b3d 0%, #0d2654 55%, #0f172a 100%)",
              }}
            >
              <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-white/25" />
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/12 text-[rgb(var(--apex-primary))] ring-1 ring-white/20">
                    <ShieldCheck className="h-5 w-5" strokeWidth={2.2} />
                  </span>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <strong className="text-sm font-extrabold tracking-tight">Apex Pay</strong>
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#22c55e]/20 px-1.5 py-[1px] text-[8.5px] font-extrabold text-[#4ade80] uppercase">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                        Trusted
                      </span>
                    </div>
                    <p className="m-0 text-[11px] text-white/70">
                      {plan.name} · {isRenewal ? "Renewal" : "Plan Upgrade"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-right tabular-nums">
                    <strong className="block text-base leading-none font-extrabold">
                      {formatINR(plan.price)}
                    </strong>
                    <span className="text-[9.5px] text-white/60">
                      {formatINR(plan.monthlyFee)}/mo
                    </span>
                  </div>
                  {stage !== "processing" && (
                    <button
                      type="button"
                      onClick={handleClose}
                      aria-label="Close payment sheet"
                      className="grid h-8 w-8 place-items-center rounded-full bg-white/12 text-white/85 transition hover:bg-white/20 active:scale-90"
                    >
                      <X className="h-4 w-4" strokeWidth={2.3} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-4 pt-3.5 pb-5 scrollbar-none">
              {stage === "idle" && (
                <>
                  {/* Animated 3D Card Showcase with Razorpay Shimmer Sweep */}
                  <div className="mb-3" style={{ perspective: 1200 }}>
                    <motion.div
                      initial={{ y: 26, scale: 0.9, rotateX: 12, opacity: 0 }}
                      animate={{
                        y: 0,
                        scale: 1,
                        rotateX: 0,
                        rotateY: flipped ? 180 : 0,
                        opacity: 1,
                      }}
                      transition={{ type: "spring", stiffness: 290, damping: 24 }}
                      style={{ transformStyle: "preserve-3d" }}
                      className="relative h-[168px] w-full"
                    >
                      {/* FRONT */}
                      <div
                        style={{ backfaceVisibility: "hidden", background: theme.bg }}
                        className={cn(
                          "absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[20px] border border-white/25 p-4 shadow-[0_18px_34px_-12px_rgba(15,23,42,0.45)]",
                          theme.textClass
                        )}
                      >
                        {/* Razorpay Shimmer Sweep */}
                        <motion.div
                          aria-hidden="true"
                          initial={{ x: "-130%" }}
                          animate={{ x: "230%" }}
                          transition={{ duration: 1.05, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                          className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                        />

                        <div className="relative z-10 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-[16px] font-black tracking-[-0.04em] lowercase">apex</span>
                            <span className="rounded-full bg-black/15 px-2 py-0.5 text-[8.5px] font-extrabold tracking-wider uppercase">
                              {theme.tier}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <ContactlessIcon className={theme.mutedClass} />
                            <button
                              type="button"
                              onClick={() => setFlipped(true)}
                              aria-label="Flip card to view mandate"
                              className="grid h-6 w-6 place-items-center rounded-full bg-black/15 transition active:scale-90"
                            >
                              <RotateCw className="h-3 w-3" strokeWidth={2.4} />
                            </button>
                          </div>
                        </div>

                        <div className="relative z-10 flex items-center justify-between">
                          <EmvChip variant={theme.chip} idPrefix="rzp" />
                          <span className={cn("font-mono text-[11px] font-bold tracking-[0.18em] tabular-nums", theme.mutedClass)}>
                            •••• •••• •••• 4380
                          </span>
                        </div>

                        <div className="relative z-10 flex items-end justify-between">
                          <div>
                            <span className={cn("block text-[9px] font-semibold uppercase tracking-wider", theme.mutedClass)}>
                              {profile.name} · VALID {validThru}
                            </span>
                            <strong className="text-[18px] leading-tight font-extrabold tracking-tight">
                              {plan.name}
                            </strong>
                          </div>
                          <span className="text-[11px] font-black tracking-widest uppercase italic">
                            VISA
                          </span>
                        </div>
                      </div>

                      {/* BACK */}
                      <div
                        style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                        className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[20px] border border-white/15 bg-[#10131a] pb-3.5 text-white shadow-[0_18px_34px_-12px_rgba(0,0,0,0.55)]"
                      >
                        <div className="mt-3.5 h-7 w-full bg-gradient-to-r from-[#020203] via-[#222733] to-[#020203]" />
                        <div className="flex items-center gap-2 px-4">
                          <div className="flex flex-1 items-center justify-between rounded-md bg-white/95 px-2.5 py-1 text-[#111317]">
                            <span className="text-[11px] font-bold italic">{profile.name}</span>
                            <span className="text-[9px] font-extrabold text-black/45">CVV •••</span>
                          </div>
                          <span className="rounded-md bg-[rgb(var(--apex-primary)/0.16)] px-2 py-1 text-[10px] font-extrabold text-[rgb(var(--apex-primary))] tabular-nums">
                            {profile.membershipId.slice(-4)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between px-4">
                          <span className="text-[10px] font-medium text-white/60">
                            {plan.durationMonths === 1 ? "Monthly Cycle" : `${plan.durationMonths}-Month Cycle`} · Auto-Pay Ready
                          </span>
                          <button
                            type="button"
                            onClick={() => setFlipped(false)}
                            className="inline-flex items-center gap-1 rounded-full bg-white/12 px-2.5 py-1 text-[10px] font-bold text-white"
                          >
                            <RotateCw className="h-3 w-3 text-[rgb(var(--apex-primary))]" />
                            Front
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  {/* Razorpay Payment Methods */}
                  <p className="m-0 mb-2 px-0.5 text-[10.5px] font-extrabold tracking-wider text-black/50 uppercase dark:text-white/50">
                    Preferred Payment Methods
                  </p>
                  <div className="space-y-1.5">
                    {(
                      [
                        {
                          id: "card" as const,
                          title: "HDFC Platinum •••• 4380",
                          sub: "Instant card debit · Saved",
                          icon: CreditCard,
                        },
                        {
                          id: "upi" as const,
                          title: "UPI / GPay · aarav@okhdfcbank",
                          sub: "Zero fee instant UPI",
                          icon: Smartphone,
                        },
                        {
                          id: "autopay" as const,
                          title: "Razorpay Auto-Pay Mandate",
                          sub: `${formatINR(plan.monthlyFee)}/mo recurring enabled`,
                          icon: Sparkles,
                        },
                      ] as const
                    ).map((opt) => {
                      const Icon = opt.icon;
                      const selected = method === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setMethod(opt.id)}
                          className={cn(
                            "flex w-full items-center justify-between gap-2.5 rounded-2xl border p-2.5 text-left transition active:scale-[0.99]",
                            selected
                              ? "border-[#2563eb] bg-[#2563eb]/[0.06] dark:border-[rgb(var(--apex-primary))] dark:bg-[rgb(var(--apex-primary)/0.08)]"
                              : "border-black/[0.06] bg-white dark:border-white/10 dark:bg-white/[0.04]"
                          )}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className={cn(
                                "grid h-8 w-8 shrink-0 place-items-center rounded-xl",
                                selected
                                  ? "bg-[#0d2654] text-white dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
                                  : "bg-black/[0.05] text-[#111317] dark:bg-white/10 dark:text-white"
                              )}
                            >
                              <Icon className="h-4 w-4" strokeWidth={2.1} />
                            </span>
                            <div>
                              <strong className="block text-xs font-extrabold">{opt.title}</strong>
                              <span className="block text-[10px] text-black/55 dark:text-white/55">
                                {opt.sub}
                              </span>
                            </div>
                          </div>
                          <span
                            className={cn(
                              "grid h-4.5 w-4.5 place-items-center rounded-full border",
                              selected
                                ? "border-[#2563eb] bg-[#2563eb] text-white dark:border-[rgb(var(--apex-primary))] dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
                                : "border-black/20 dark:border-white/25"
                            )}
                          >
                            {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Pay CTA */}
                  <button
                    type="button"
                    onClick={handlePayNow}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0d2654] py-3.5 text-sm font-extrabold text-white shadow-[0_12px_26px_-8px_rgba(13,38,84,0.5)] transition hover:opacity-95 active:scale-[0.98] dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
                  >
                    <Lock className="h-3.5 w-3.5" strokeWidth={2.4} />
                    Pay {formatINR(plan.price)}
                  </button>
                </>
              )}

              {stage === "processing" && (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                    className="h-14 w-14 rounded-full border-[3.5px] border-[#2563eb]/20 border-t-[#2563eb] dark:border-[rgb(var(--apex-primary)/0.2)] dark:border-t-[rgb(var(--apex-primary))]"
                  />
                  <h4 className="m-0 mt-5 text-base font-extrabold tracking-tight">
                    Processing via Apex Pay
                  </h4>
                  <p className="m-0 mt-1 text-xs text-black/55 dark:text-white/55">
                    Authorizing {formatINR(plan.price)} for {plan.name}...
                  </p>
                </div>
              )}

              {stage === "success" && (
                <div className="flex flex-col items-center justify-center py-4 text-center">
                  <SuccessTickAnimation size="md" className="mb-4" />
                  <span className="rounded-full bg-[#22c55e]/15 px-3 py-0.5 text-[10px] font-extrabold tracking-wider text-[#15803d] uppercase dark:text-[#4ade80]">
                    Payment Successful
                  </span>
                  <strong className="mt-2.5 text-[1.9rem] leading-none font-extrabold tracking-tight tabular-nums">
                    {formatINR(plan.price)}
                  </strong>
                  <p className="m-0 mt-1.5 text-xs font-semibold text-black/60 dark:text-white/65">
                    {plan.name} · Ref {txnId}
                  </p>

                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-5 w-full rounded-2xl bg-[#16a34a] py-3 text-sm font-extrabold text-white shadow-[0_10px_24px_-8px_rgba(22,163,74,0.45)] transition active:scale-[0.98]"
                  >
                    Done
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
