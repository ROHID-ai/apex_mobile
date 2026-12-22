"use client";

import { useState, type ReactNode } from "react";
import {
  Dumbbell,
  Pencil,
  QrCode,
  RotateCw,
  ShieldCheck,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { ContactlessIcon, EmvChip, formatValidThru } from "@/components/member/AtmCardPrimitives";
import { MemberAvatarCoin, type MemberAvatarId } from "@/components/member/MemberAvatarCoin";
import { cn } from "@/lib/cn";
import type { MemberProfileData } from "@/data/memberData";

interface GymMemberProfileCardProps {
  profile: MemberProfileData;
  visitsCount: number;
  avatarId?: MemberAvatarId;
  customPhotoUrl?: string | null;
  footerTitle: string;
  footerSubtitle: string;
  actionKind?: "edit" | "qr";
  backContent?: ReactNode;
  onAvatarClick?: () => void;
  onActionClick?: () => void;
}

export function GymMemberProfileCard({
  profile,
  visitsCount,
  avatarId = "lime-coin",
  customPhotoUrl,
  footerTitle,
  footerSubtitle,
  actionKind = "edit",
  backContent,
  onAvatarClick,
  onActionClick,
}: GymMemberProfileCardProps) {
  const reduceMotion = useReducedMotion();
  const [directPass, setDirectPass] = useState(true);
  const [isFlipped, setIsFlipped] = useState(false);

  const initials = profile.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  const cardTail = profile.membershipId.replace(/\D/g, "").slice(-4) || "0418";
  const validThru = formatValidThru(profile.endDate);
  const flippable = Boolean(backContent);

  const toggleFlip = () => {
    if (!flippable) return;
    setIsFlipped((prev) => !prev);
  };

  const frontCard = (
    <div
      onClick={flippable ? toggleFlip : undefined}
      style={{
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        pointerEvents: isFlipped ? "none" : "auto",
        background:
          "radial-gradient(125% 95% at 15% 100%, rgba(255,255,255,0.09) 0%, transparent 56%), linear-gradient(145deg, #21242c 0%, #0d0f13 52%, #181a21 100%)",
      }}
      className={cn(
        "relative flex w-full flex-col justify-between overflow-hidden rounded-[22px] border border-white/15 p-4 text-white shadow-[0_18px_36px_-12px_rgba(0,0,0,0.52),inset_0_1px_0_rgba(255,255,255,0.2)]",
        flippable ? "absolute inset-0 h-full cursor-pointer" : "gap-3.5"
      )}
    >
      {/* Concentric Brushed Metal Sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "repeating-radial-gradient(circle at 20% 96%, rgba(255,255,255,0.045) 0 1px, transparent 1px 22px)",
        }}
      />

      {/* Top Row: Brand Wordmark + Club Tier + Contactless + Avatar */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[18px] font-black tracking-[-0.04em] text-white lowercase">
            apex
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-extrabold tracking-wider text-white/90 uppercase backdrop-blur-md">
            <ShieldCheck className="h-2.5 w-2.5 text-[rgb(var(--apex-primary))]" strokeWidth={2.5} />
            {profile.plan.split(" ")[0]} Club
          </span>
        </div>

        <div className="flex items-center gap-2">
          <ContactlessIcon className="text-white/60" />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAvatarClick?.();
            }}
            aria-label="Choose athlete avatar"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-0 bg-transparent p-0 transition active:scale-95"
          >
            <MemberAvatarCoin
              avatarId={avatarId}
              customPhotoUrl={customPhotoUrl}
              initials={initials}
              size="sm"
            />
          </button>
        </div>
      </div>

      {/* Middle Row: Platinum EMV Chip + Masked Membership ID + Live Stats */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <EmvChip variant="platinum" idPrefix="profile" />
          <span className="font-mono text-[10.5px] font-medium tracking-[0.16em] text-white/50 tabular-nums">
            •••• {cardTail}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] font-bold tabular-nums">
          <span className="rounded-full bg-white/[0.09] px-2 py-0.5 text-white/85">
            {visitsCount}+ visits
          </span>
          <span className="rounded-full bg-[rgb(var(--apex-primary)/0.16)] px-2 py-0.5 text-[rgb(var(--apex-primary))]">
            {profile.daysRemaining}d
          </span>
        </div>
      </div>

      {/* Lower Cardholder Row */}
      <div className="relative z-10 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <p className="m-0 truncate text-[9.5px] font-semibold tracking-[0.12em] text-white/50 uppercase">
            {profile.gymName} · {profile.membershipId}
          </p>
          <h2 className="m-0 mt-0.5 truncate text-[1.18rem] leading-tight font-extrabold tracking-tight text-white">
            {profile.name}
          </h2>
          <div className="mt-1 flex items-center gap-1.5">
            <span className="rounded-full bg-white/12 px-2 py-0.5 text-[9.5px] font-bold text-white/90">
              {profile.plan}
            </span>
            <span className="text-[9.5px] font-semibold tracking-wider text-white/50 uppercase tabular-nums">
              VALID {validThru}
            </span>
          </div>
        </div>

        <span className="shrink-0 text-[12px] font-black tracking-[0.12em] text-white/90 uppercase italic">
          PLATINUM
        </span>
      </div>

      {/* Bottom Direct Gym Access Strip */}
      <div className="relative z-10 flex items-center justify-between gap-2 border-t border-white/12 pt-2.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (flippable) {
              toggleFlip();
            } else {
              onAvatarClick?.();
            }
          }}
          className="inline-flex items-center gap-1.5 border-0 bg-transparent p-0 text-[11px] font-bold text-white/75 transition hover:text-white"
        >
          <Dumbbell className="h-3.5 w-3.5 text-[rgb(var(--apex-primary))]" strokeWidth={2.2} />
          <span>{flippable ? "Tap to flip card" : "Gym Member Pass"}</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold text-white/90">
            <span
              className={cn(
                "h-2 w-2 rounded-full border",
                directPass
                  ? "border-transparent bg-[rgb(var(--apex-primary))] shadow-[0_0_6px_rgb(var(--apex-primary))]"
                  : "border-white/30"
              )}
            />
            Door Access
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={directPass}
            aria-label="Toggle Direct Gym Door Access"
            onClick={(e) => {
              e.stopPropagation();
              setDirectPass((v) => !v);
            }}
            className={cn(
              "relative inline-flex h-5.5 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors",
              directPass ? "bg-[rgb(var(--apex-primary))]" : "bg-white/20"
            )}
          >
            <span
              className={cn(
                "h-4.5 w-4.5 rounded-full transition-transform",
                directPass ? "translate-x-4.5 bg-[#111317]" : "translate-x-0 bg-white"
              )}
            />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="shrink-0 rounded-[28px] border border-black/[0.06] bg-white p-3.5 shadow-[0_14px_34px_-10px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-[#16181d]">
      {flippable ? (
        <div className="w-full select-none" style={{ perspective: 1200 }}>
          <motion.div
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 260, damping: 24, mass: 0.88 }
            }
            style={{ transformStyle: "preserve-3d" }}
            className="relative h-[212px] w-full"
          >
            {frontCard}

            {/* ── BACKSIDE CARD (Image 1 Cartoon Profile Card) ── */}
            <div
              onClick={toggleFlip}
              style={{
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
                pointerEvents: isFlipped ? "auto" : "none",
              }}
              className="absolute inset-0 flex cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] border-2 border-[#111317] bg-white p-3.5 text-[#111317] shadow-[0_14px_28px_-12px_rgba(15,23,42,0.22)] dark:border-white/20 dark:bg-[#12141a] dark:text-white"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleFlip();
                }}
                aria-label="Flip back to membership card"
                className="absolute top-3 right-3 z-20 inline-flex items-center gap-1 rounded-full border border-black/10 bg-black/[0.04] px-2 py-0.5 text-[9.5px] font-bold text-black/65 transition active:scale-95 dark:border-white/15 dark:bg-white/10 dark:text-white/75"
              >
                <RotateCw className="h-2.5 w-2.5" />
                Front
              </button>
              {backContent}
            </div>
          </motion.div>
        </div>
      ) : (
        frontCard
      )}

      {/* Bottom Action Footer Row */}
      <div className="mt-3 flex items-center justify-between gap-3 px-1.5 pb-0.5">
        <button
          type="button"
          onClick={flippable ? toggleFlip : onAvatarClick ?? onActionClick}
          className="min-w-0 flex-1 border-0 bg-transparent p-0 text-left"
        >
          <p className="m-0 text-sm font-extrabold tracking-tight text-[#111317] dark:text-white">
            {footerTitle}
          </p>
          <p className="m-0 mt-0.5 truncate text-[11.5px] text-black/50 dark:text-white/55">
            {flippable
              ? isFlipped
                ? "Tap card to view Platinum ATM pass"
                : "Tap card to flip · View profile & quick actions"
              : footerSubtitle}
          </p>
        </button>
        <button
          type="button"
          onClick={flippable ? toggleFlip : onActionClick ?? onAvatarClick}
          aria-label={
            flippable
              ? isFlipped
                ? "Show front card"
                : "Flip to profile card"
              : actionKind === "qr"
                ? "Open QR check-in pass"
                : "Edit gym profile"
          }
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#111317] text-[rgb(var(--apex-primary))] shadow-[0_8px_18px_-4px_rgba(17,19,23,0.38)] transition active:scale-90 dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
        >
          {flippable ? (
            <RotateCw
              className="h-4 w-4 transition-transform duration-300"
              style={{ transform: isFlipped ? "rotate(180deg)" : "rotate(0deg)" }}
              strokeWidth={2.3}
            />
          ) : actionKind === "qr" ? (
            <QrCode className="h-4.5 w-4.5" strokeWidth={2.3} />
          ) : (
            <Pencil className="h-4 w-4" strokeWidth={2.3} />
          )}
        </button>
      </div>
    </div>
  );
}
