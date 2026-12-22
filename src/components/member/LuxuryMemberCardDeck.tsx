"use client";

import { useState } from "react";
import { ArrowUpRight, Flame, RotateCw } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { ContactlessIcon, EmvChip, formatValidThru } from "@/components/member/AtmCardPrimitives";
import type { AttendanceRecord, MemberPageId, MemberProfileData } from "@/data/memberData";

interface LuxuryMemberCardDeckProps {
  profile: MemberProfileData;
  attendance?: AttendanceRecord[];
  visitsCount: number;
  streakDays: number;
  onNavigate: (page: MemberPageId) => void;
}

export default function LuxuryMemberCardDeck({
  profile,
  visitsCount,
  streakDays,
  onNavigate,
}: LuxuryMemberCardDeckProps) {
  const reduceMotion = useReducedMotion();
  const [isFlipped, setIsFlipped] = useState(false);

  const validThru = formatValidThru(profile.endDate);
  const memberSinceYear = profile.joinDate.split("-")[0] || "2025";
  const lastFour = profile.membershipId.split("-").pop() || "0418";

  const toggleFlip = () => {
    setIsFlipped((prev) => !prev);
  };

  return (
    <section aria-label="Apex Member ATM Card" className="flex flex-col">
      {/* Compact Header Row */}
      <div className="mb-2 flex items-center justify-between px-0.5">
        <div className="flex items-center gap-2">
          <h3 className="m-0 text-[15px] font-extrabold tracking-tight text-[var(--md-text)]">
            Member Card
          </h3>
          <span className="rounded-full border border-black/[0.08] bg-white/80 px-2 py-0.5 text-[9.5px] font-bold tracking-wide text-black/60 uppercase dark:border-white/10 dark:bg-white/[0.06] dark:text-white/65">
            {isFlipped ? "Back · Details" : "Platinum"}
          </span>
        </div>

        <button
          type="button"
          onClick={toggleFlip}
          className="inline-flex items-center gap-1 rounded-full border border-black/[0.06] bg-white/75 px-2.5 py-1 text-[10px] font-bold text-black/60 transition active:scale-95 dark:border-white/10 dark:bg-white/[0.06] dark:text-white/70"
        >
          <RotateCw
            className="h-3 w-3 transition-transform duration-300"
            style={{ transform: isFlipped ? "rotate(180deg)" : "rotate(0deg)" }}
          />
          <span>{isFlipped ? "Show Front" : "Tap to Flip"}</span>
        </button>
      </div>

      {/* Single Large 3D Flippable ATM Card */}
      <div
        className="w-full select-none"
        style={{ perspective: 1200 }}
      >
        <motion.div
          role="button"
          tabIndex={0}
          aria-pressed={isFlipped}
          aria-label={
            isFlipped
              ? `${profile.name} member card backside. Tap to flip to front.`
              : `${profile.plan} card for ${profile.name}. Tap to flip and view details.`
          }
          onClick={toggleFlip}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggleFlip();
            }
          }}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          whileTap={reduceMotion ? undefined : { scale: 0.985 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 260, damping: 24, mass: 0.88 }
          }
          style={{ transformStyle: "preserve-3d" }}
          className="relative h-[206px] w-full cursor-pointer"
        >
          {/* ── FRONT SIDE (Modern ATM / Fintech Card UI) ── */}
          <div
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              pointerEvents: isFlipped ? "none" : "auto",
              background:
                "linear-gradient(138deg, #171921 0%, #0b0c10 56%, #131622 100%)",
            }}
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[24px] border border-white/15 p-4 text-white shadow-[0_20px_40px_-14px_rgba(0,0,0,0.52),inset_0_1px_0_rgba(255,255,255,0.22)]"
          >
            {/* Dynamic Fintech Swoosh & Subtle Dual-Tone Accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-10 h-44 w-56 rounded-full opacity-35 blur-xl"
              style={{
                background:
                  "radial-gradient(circle, rgb(var(--apex-primary) / 0.55) 0%, transparent 70%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-64 rotate-[-14deg] rounded-[48px] border border-white/[0.06] bg-white/[0.03]"
            />

            {/* Top Row: Brand + Active Pill + Contactless NFC */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[19px] font-black tracking-[-0.04em] text-white lowercase">
                  apex
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[9.5px] font-bold tracking-wider text-white/90 uppercase backdrop-blur-md">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: "rgb(var(--apex-primary))",
                      boxShadow: "0 0 6px rgb(var(--apex-primary))",
                    }}
                  />
                  {profile.status}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold tracking-widest text-white/55 uppercase">
                  ATM PASS
                </span>
                <ContactlessIcon className="text-white/70" />
              </div>
            </div>

            {/* Middle Row: 3D Gold EMV Chip + Clean Card Number Groups */}
            <div className="relative z-10 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <EmvChip variant="gold" idPrefix="single-front" />
                <span className="rounded-full bg-white/[0.08] px-2.5 py-0.5 text-[10px] font-bold text-white/80 tabular-nums">
                  {profile.daysRemaining}d remaining
                </span>
              </div>

              {/* Clean 4-Block ATM Card Digits Strip */}
              <div className="grid grid-cols-4 gap-2">
                {["APX", "2026", "••••", lastFour].map((blk, idx) => (
                  <div
                    key={`${blk}-${idx}`}
                    className="rounded-lg border border-white/10 bg-white/[0.07] py-1 text-center font-mono text-[11.5px] font-bold tracking-[0.14em] text-white/90 tabular-nums backdrop-blur-xs"
                  >
                    {blk}
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Row: Plan Title + Valid Thru + Two-Circle Network Mark */}
            <div className="relative z-10 flex items-end justify-between gap-2">
              <div className="min-w-0">
                <p className="m-0 truncate text-[9.5px] font-semibold tracking-wider text-white/55 uppercase">
                  {profile.name} · {profile.paymentNote}
                </p>
                <p className="m-0 mt-0.5 truncate text-[19px] leading-none font-extrabold tracking-tight text-white">
                  {profile.plan}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <div className="text-right leading-tight">
                  <span className="block text-[8px] font-semibold tracking-wider text-white/45 uppercase">
                    VALID THRU
                  </span>
                  <span className="font-mono text-[11px] font-extrabold text-white/90 tabular-nums">
                    {validThru}
                  </span>
                </div>
                <div className="flex items-center" aria-hidden="true">
                  <span className="h-5 w-5 rounded-full bg-white/85" />
                  <span
                    className="-ml-2 h-5 w-5 rounded-full opacity-90"
                    style={{ backgroundColor: "rgb(var(--apex-primary))" }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ── BACK SIDE (Magnetic Stripe + Full Member & Pass Data) ── */}
          <div
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              pointerEvents: isFlipped ? "auto" : "none",
              background:
                "linear-gradient(155deg, #f3f0e6 0%, #e9e4d5 58%, #ded8c7 100%)",
            }}
            className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[24px] border border-black/15 text-[#111317] shadow-[0_20px_40px_-14px_rgba(15,23,42,0.28),inset_0_1px_0_rgba(255,255,255,0.85)]"
          >
            {/* ATM Magnetic Stripe */}
            <div className="mt-3 h-7 w-full bg-[#111317] px-4 flex items-center justify-between text-white">
              <span className="font-mono text-[9.5px] font-bold tracking-[0.14em] text-white/75 uppercase">
                {profile.membershipId}
              </span>
              <span className="text-[9px] font-bold tracking-wider text-[rgb(var(--apex-primary))] uppercase">
                Member Backside
              </span>
            </div>

            {/* Signature Strip + Access Pin + Stats */}
            <div className="flex flex-1 flex-col justify-between px-4 pt-2 pb-3">
              {/* Signature Strip & PIN Box */}
              <div className="flex items-center gap-2">
                <div className="flex min-w-0 flex-1 items-center justify-between rounded-lg bg-white/85 px-2.5 py-1.5 shadow-2xs ring-1 ring-black/[0.06]">
                  <span className="truncate text-[11px] font-extrabold tracking-tight text-[#111317] italic">
                    {profile.name}
                  </span>
                  <span className="text-[9.5px] font-bold text-black/50">
                    Age {profile.age}
                  </span>
                </div>

                <div className="rounded-lg bg-[#111317] px-2.5 py-1.5 text-center text-white shadow-2xs">
                  <span className="block text-[7.5px] font-bold tracking-wider text-white/55 uppercase">
                    PIN
                  </span>
                  <span className="font-mono text-[11px] font-black text-[rgb(var(--apex-primary))] tabular-nums">
                    {lastFour}
                  </span>
                </div>
              </div>

              {/* Member Data Grid */}
              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-xl bg-black/[0.045] px-3 py-2 text-[10.5px]">
                <div className="min-w-0">
                  <span className="block text-[8.5px] font-bold tracking-wider text-black/45 uppercase">
                    Phone
                  </span>
                  <span className="block truncate font-bold text-[#111317] tabular-nums">
                    {profile.phone}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="block text-[8.5px] font-bold tracking-wider text-black/45 uppercase">
                    Studio
                  </span>
                  <span className="block truncate font-bold text-[#111317]">
                    {profile.gymName}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="block text-[8.5px] font-bold tracking-wider text-black/45 uppercase">
                    Email
                  </span>
                  <span className="block truncate font-bold text-[#111317]">
                    {profile.email}
                  </span>
                </div>
                <div className="min-w-0">
                  <span className="block text-[8.5px] font-bold tracking-wider text-black/45 uppercase">
                    Activity
                  </span>
                  <span className="inline-flex items-center gap-1 font-extrabold text-[#111317] tabular-nums">
                    <Flame className="h-3 w-3 text-[#65a30d]" strokeWidth={2.4} />
                    {visitsCount} visits · {streakDays}d streak
                  </span>
                </div>
              </div>

              {/* Quick Backside Navigation Links */}
              <div className="flex items-center justify-between gap-2 text-[10px] font-extrabold">
                <span className="text-black/50">Since {memberSinceYear}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigate("my-profile");
                    }}
                    className="inline-flex items-center gap-0.5 rounded-full bg-white/85 px-2.5 py-1 text-[#111317] shadow-2xs ring-1 ring-black/10 transition active:scale-95"
                  >
                    Profile
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onNavigate("membership-details");
                    }}
                    className="inline-flex items-center gap-0.5 rounded-full bg-[#111317] px-2.5 py-1 text-[rgb(var(--apex-primary))] shadow-2xs transition active:scale-95"
                  >
                    Billing
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
