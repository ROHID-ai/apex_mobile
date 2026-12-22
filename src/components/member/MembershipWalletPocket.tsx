"use client";

import { useRef, useState } from "react";
import { Check, QrCode, RotateCw } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";
import { formatINR, GYM_PLANS, type MemberProfileData } from "@/data/memberData";

interface MembershipWalletPocketProps {
  profile: MemberProfileData;
  currentPlanIdx: number;
  onCardClick: (planIdx: number) => void;
  onSelectPlanForRenew?: (planIdx: number) => void;
  onVerifyToast: () => void;
}

const POCKET_CARD_STYLES = [
  {
    bg: "linear-gradient(135deg, #2563eb 0%, #3b82f6 52%, #1e40af 100%)",
    textClass: "text-white",
    subClass: "text-white/75",
    badgeClass: "bg-white/20 text-white",
  },
  {
    bg: "linear-gradient(135deg, #eef2f6 0%, #cfd6e0 55%, #b2bcc9 100%)",
    textClass: "text-[#111317]",
    subClass: "text-[#111317]/60",
    badgeClass: "bg-[#111317] text-[rgb(var(--apex-primary))]",
  },
  {
    bg: "linear-gradient(135deg, #fb923c 0%, #f43f5e 60%, #e11d48 100%)",
    textClass: "text-white",
    subClass: "text-white/80",
    badgeClass: "bg-black/25 text-white",
  },
] as const;

export default function MembershipWalletPocket({
  profile,
  currentPlanIdx,
  onCardClick,
  onVerifyToast,
}: MembershipWalletPocketProps) {
  const reduceMotion = useReducedMotion();
  const [pulled, setPulled] = useState(false);
  const [showQrPass, setShowQrPass] = useState(false);
  const pullTimerRef = useRef<number | null>(null);

  const activePlan = GYM_PLANS[currentPlanIdx] ?? GYM_PLANS[1];
  const cardStyle = POCKET_CARD_STYLES[currentPlanIdx % POCKET_CARD_STYLES.length] ?? POCKET_CARD_STYLES[1];

  const handlePocketCardTap = () => {
    setShowQrPass(false);
    setPulled(true);
    if (pullTimerRef.current !== null) {
      window.clearTimeout(pullTimerRef.current);
    }
    pullTimerRef.current = window.setTimeout(() => {
      setPulled(false);
      onCardClick(currentPlanIdx);
      pullTimerRef.current = null;
    }, 175);
  };

  return (
    <section aria-label="Membership Wallet Pocket" className="relative pt-1 pb-1 select-none">
      <div className="relative mx-auto w-full max-w-[356px]">
        {/* Back Sleeve Collar (sits cleanly behind the single active card) */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-[24px] bottom-0 rounded-[24px] bg-[#141519] shadow-[0_22px_40px_-14px_rgba(15,23,42,0.45)]"
        />

        {/* Single Current Active Membership Card Peeking Out */}
        <div className="relative z-10 px-3.5">
          <motion.button
            key={activePlan.id}
            type="button"
            onClick={handlePocketCardTap}
            whileTap={reduceMotion ? undefined : { scale: 0.985 }}
            animate={
              reduceMotion
                ? undefined
                : {
                    y: pulled ? -18 : -4,
                    scale: pulled ? 1.03 : 1,
                  }
            }
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            style={{ background: cardStyle.bg, zIndex: 2 }}
            className={cn(
              "relative flex h-[74px] w-full cursor-pointer items-start justify-between rounded-t-[18px] border border-white/30 px-4 pt-3.5 text-left shadow-[0_-4px_14px_rgba(0,0,0,0.16),inset_0_1px_0_rgba(255,255,255,0.5)] transition-shadow",
              cardStyle.textClass
            )}
            aria-label={`${activePlan.name} ${formatINR(activePlan.price)} (Current Active Plan)`}
          >
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-[13.5px] font-extrabold tracking-tight">
                {activePlan.name}
              </span>
              <span
                className={cn(
                  "inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-[1.5px] text-[8.5px] font-extrabold uppercase",
                  cardStyle.badgeClass
                )}
              >
                <Check className="h-2.5 w-2.5" strokeWidth={3} />
                Active
              </span>
            </div>

            <div className="flex shrink-0 items-baseline font-extrabold tracking-tight tabular-nums">
              <span className="text-[14.5px]">{formatINR(activePlan.price)}</span>
              <span className={cn("text-[11.5px] font-bold", cardStyle.subClass)}>.00</span>
            </div>
          </motion.button>
        </div>

        {/* Front Stitched Leather/Carbon Wallet Pocket */}
        <div className="relative z-20 -mt-[30px] h-[136px] w-full">
          {/* Pocket Contour + Fine Dashed Stitching SVG */}
          <svg
            viewBox="0 0 360 136"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_14px_24px_rgba(0,0,0,0.34)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="pocket-leather-grad" x1="0" y1="0" x2="360" y2="136" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#26282e" />
                <stop offset="48%" stopColor="#1a1b20" />
                <stop offset="100%" stopColor="#121317" />
              </linearGradient>
              <radialGradient id="pocket-sheen" cx="50%" cy="18%" r="72%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0)" />
              </radialGradient>
            </defs>
            <path
              d="M 0 34 Q 0 18 16 18 L 50 18 C 64 18, 70 2, 86 2 L 274 2 C 290 2, 296 18, 310 18 L 344 18 Q 360 18 360 34 L 360 114 Q 360 136 338 136 L 22 136 Q 0 136 0 114 Z"
              fill="url(#pocket-leather-grad)"
            />
            <path
              d="M 0 34 Q 0 18 16 18 L 50 18 C 64 18, 70 2, 86 2 L 274 2 C 290 2, 296 18, 310 18 L 344 18 Q 360 18 360 34 L 360 114 Q 360 136 338 136 L 22 136 Q 0 136 0 114 Z"
              fill="url(#pocket-sheen)"
            />
            <path
              d="M 6 34 Q 6 24 16 24 L 52 24 C 66 24, 72 8, 88 8 L 272 8 C 288 8, 294 24, 308 24 L 344 24 Q 354 24 354 34 L 354 114 Q 354 130 338 130 L 22 130 Q 6 130 6 114 Z"
              fill="none"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="1.2"
              strokeDasharray="3.2 3.4"
              strokeLinecap="round"
            />
          </svg>

          {/* Pocket Front Content */}
          <div className="relative z-10 flex h-full items-end justify-between gap-3 px-5 pt-7 pb-5 text-white">
            {!showQrPass ? (
              <>
                <div className="min-w-0">
                  <p className="m-0 flex items-center gap-1.5 text-[11px] font-medium text-white/55">
                    <span>
                      Active Plan · {profile.daysRemaining}d left
                    </span>
                  </p>
                  <div className="mt-1 flex items-baseline gap-0.5 tabular-nums">
                    <strong className="text-[26px] leading-none font-extrabold tracking-tight text-white">
                      {formatINR(activePlan.price)}
                    </strong>
                    <span className="text-[19px] leading-none font-bold text-white/38">.00</span>
                  </div>
                  <p className="m-0 mt-1.5 text-[10px] font-semibold tracking-wide text-white/45 uppercase">
                    {profile.membershipId} · Auto-Pay
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowQrPass(true)}
                    aria-label="Show digital QR pass inside pocket"
                    className="grid h-8 w-8 place-items-center rounded-full bg-white/10 text-white/85 ring-1 ring-white/15 transition hover:bg-white/18 active:scale-90"
                  >
                    <QrCode className="h-4 w-4" strokeWidth={2.1} />
                  </button>
                  <button
                    type="button"
                    onClick={onVerifyToast}
                    className="rounded-full bg-[rgb(var(--apex-primary))] px-2.5 py-1 text-[10px] font-extrabold text-[#111317] transition active:scale-95"
                  >
                    Verified
                  </button>
                </div>
              </>
            ) : (
              <div className="flex w-full items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white text-[#111317] shadow-sm">
                    <QrCode className="h-8 w-8" strokeWidth={1.9} />
                  </span>
                  <div className="min-w-0">
                    <p className="m-0 text-[12px] font-extrabold text-white">{profile.name}</p>
                    <p className="m-0 text-[10px] font-medium text-white/60">
                      {profile.startDate} → {profile.endDate}
                    </p>
                    <p className="m-0 mt-0.5 text-[10px] font-bold text-[rgb(var(--apex-primary))] tabular-nums">
                      {profile.membershipId} · PIN {profile.membershipId.slice(-4)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQrPass(false)}
                  aria-label="Return to membership pocket summary"
                  className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/12 px-2.5 py-1.5 text-[10px] font-bold text-white transition hover:bg-white/20 active:scale-95"
                >
                  <RotateCw className="h-3 w-3 text-[rgb(var(--apex-primary))]" />
                  Card
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
