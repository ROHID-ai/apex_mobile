"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "framer-motion";
import {
  ArrowUpRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  MapPin,
  Sparkles,
  Tag,
  UserCheck,
  X,
} from "lucide-react";
import { PROMO_ADS, type MemberPageId, type PromoAdItem } from "@/data/memberData";
import { cn } from "@/lib/cn";

interface PromoAdCarouselProps {
  onNavigate: (page: MemberPageId) => void;
  onToast?: (msg: string) => void;
}

const AUTO_INTERVAL_MS = 4200;
const SPRING = { type: "spring", stiffness: 170, damping: 24, mass: 1 } as const;

interface DeckCardProps {
  ad: PromoAdItem;
  offset: number;
  direction: number;
  isClaimed: boolean;
  reduceMotion: boolean;
  onSwipeNext: () => void;
  onSwipePrev: () => void;
  onDragStateChange: (dragging: boolean) => void;
  onCardTap: (ad: PromoAdItem) => void;
}

function DeckCard({
  ad,
  offset,
  direction,
  isClaimed,
  reduceMotion,
  onSwipeNext,
  onSwipePrev,
  onDragStateChange,
  onCardTap,
}: DeckCardProps) {
  const isFront = offset === 0;
  const dragX = useMotionValue(0);
  const dragRotate = useTransform(dragX, [-180, 0, 180], [-9, 0, 9]);
  const didDragRef = useRef(false);

  const stackPose =
    offset === 0
      ? { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }
      : offset === 1
        ? { x: 14, y: 4, scale: 0.945, rotate: 1.8, opacity: 0.92 }
        : { x: 26, y: 8, scale: 0.89, rotate: 3.4, opacity: 0.72 };

  const handleDragStart = () => {
    didDragRef.current = false;
    onDragStateChange(true);
  };

  const handleDrag = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 7) {
      didDragRef.current = true;
    }
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    onDragStateChange(false);
    const { offset: panOffset, velocity } = info;

    if (panOffset.x < -46 || velocity.x < -280) {
      onSwipeNext();
    } else if (panOffset.x > 46 || velocity.x > 280) {
      onSwipePrev();
    }

    window.setTimeout(() => {
      didDragRef.current = false;
    }, 60);
  };

  const deckVariants = {
    enter: ({ isBackEnter }: { dir: number; isBackEnter: boolean }) =>
      reduceMotion
        ? { opacity: 0 }
        : isBackEnter
          ? { x: -200, y: 0, scale: 0.94, rotate: -6, opacity: 0 }
          : { x: 34, y: 12, scale: 0.84, rotate: 4.5, opacity: 0 },
    exit: ({ dir }: { dir: number; isBackEnter: boolean }) =>
      reduceMotion
        ? { opacity: 0 }
        : {
            x: dir <= 0 ? -300 : 300,
            rotate: dir <= 0 ? -9 : 9,
            scale: 0.86,
            opacity: 0,
            transition: { duration: 0.55, ease: [0.32, 0.72, 0, 1] as const },
          },
  };

  return (
    <motion.div
      custom={{ dir: direction, isBackEnter: offset === 0 && direction > 0 }}
      variants={deckVariants}
      initial={reduceMotion ? false : "enter"}
      animate={stackPose}
      exit="exit"
      transition={
        reduceMotion
          ? { duration: 0 }
          : SPRING
      }
      drag={isFront && !reduceMotion ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.62}
      dragSnapToOrigin
      onDragStart={isFront ? handleDragStart : undefined}
      onDrag={isFront ? handleDrag : undefined}
      onDragEnd={isFront ? handleDragEnd : undefined}
      style={{
        zIndex: 30 - offset * 10,
        x: isFront ? dragX : undefined,
        rotate: isFront ? dragRotate : undefined,
      }}
      whileTap={isFront && !reduceMotion ? { scale: 0.985 } : undefined}
      role={isFront ? "button" : undefined}
      tabIndex={isFront ? 0 : -1}
      aria-hidden={!isFront}
      aria-label={isFront ? `${ad.tag}: ${ad.title}. ${ad.ctaLabel}` : undefined}
      onClick={() => {
        if (!isFront || didDragRef.current) return;
        onCardTap(ad);
      }}
      onKeyDown={(e) => {
        if (!isFront) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onCardTap(ad);
        }
      }}
      className={cn(
        "group absolute inset-y-0 left-0 right-5 overflow-hidden rounded-[22px] border border-black/[0.08] bg-[#0b0d12] text-left shadow-[0_16px_32px_-14px_rgba(0,0,0,0.5)] select-none dark:border-white/15",
        isFront ? "cursor-grab touch-pan-y active:cursor-grabbing" : "pointer-events-none"
      )}
    >
      {/* Full-Bleed Editorial Photo */}
      <img
        src={ad.image}
        alt=""
        draggable={false}
        className={cn(
          "pointer-events-none absolute inset-0 h-full w-full object-cover object-right",
          isFront && !reduceMotion && "promo-kenburns"
        )}
      />

      {/* Accent colour wash + slow light sweep */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mix-blend-soft-light"
        style={{ background: `radial-gradient(120% 90% at 100% 0%, ${ad.accentHex}55 0%, transparent 60%)` }}
      />
      {isFront && !reduceMotion && (
        <span aria-hidden="true" className="promo-sheen pointer-events-none absolute inset-y-0 -left-1/2 w-1/3" />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[22px]"
        style={{ boxShadow: `inset 0 0 0 1px ${ad.accentHex}33, inset 0 1px 0 rgba(255,255,255,0.18)` }}
      />

      {/* Smooth Left-to-Right Contrast Scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `linear-gradient(96deg, ${ad.scrimFrom} 0%, ${ad.scrimFrom} 44%, rgba(8,10,14,0.45) 72%, rgba(8,10,14,0.06) 100%)`,
        }}
      />

      {/* Subtle Bottom Gloss Edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/55 to-transparent"
      />

      {/* Card Foreground */}
      <motion.div
        key={isFront ? "front" : "back"}
        initial={reduceMotion || !isFront ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex h-full flex-col justify-between p-4"
      >
        {/* Top Row: Category + Ad Badge + Offer Pill */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2.5 py-0.5 text-[9.5px] font-bold tracking-wide text-white uppercase backdrop-blur-md">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  backgroundColor: ad.accentHex,
                  boxShadow: `0 0 8px ${ad.accentHex}`,
                }}
              />
              {ad.tag}
            </span>
            <span className="rounded bg-white/15 px-1.5 py-0.5 text-[8.5px] font-extrabold tracking-wider text-white/80 uppercase backdrop-blur-xs">
              {ad.sponsoredLabel}
            </span>
          </div>

          <span
            className="rounded-full px-2.5 py-0.5 text-[9.5px] font-extrabold tracking-tight text-[#111317] shadow-xs"
            style={{ backgroundColor: ad.accentHex }}
          >
            {isClaimed ? "Booked ✓" : ad.offerBadge}
          </span>
        </div>

        {/* Bottom Left Editorial Block */}
        <div className="flex max-w-[70%] flex-col gap-1.5">
          <p
            className="m-0 truncate text-[9.5px] font-extrabold tracking-[0.08em] uppercase"
            style={{ color: ad.accentHex }}
          >
            {ad.scheduleEyebrow}
          </p>
          <h4 className="m-0 line-clamp-2 text-[17px] font-extrabold leading-[1.14] tracking-[-0.02em] text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.45)]">
            {ad.title}
          </h4>
          <p className="m-0 line-clamp-1 text-[11px] font-medium text-white/75">
            {ad.subtitle}
          </p>

          <div className="mt-1 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white py-1 pr-1 pl-3 text-[10.5px] font-extrabold text-[#111317] shadow-[0_6px_16px_-6px_rgba(0,0,0,0.6)] transition group-active:scale-95">
              {isClaimed ? "View Pass" : ad.ctaLabel}
              <span className="grid h-5 w-5 place-items-center rounded-full" style={{ backgroundColor: ad.accentHex }}>
                <ArrowUpRight className="h-3 w-3" strokeWidth={2.8} />
              </span>
            </span>
            <span className="inline-flex items-center gap-1 text-[9.5px] font-semibold text-white/75">
              <span className="h-1 w-1 animate-pulse rounded-full" style={{ backgroundColor: ad.accentHex }} />
              {ad.spotsLeft}
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function PromoAdCarousel({ onNavigate, onToast }: PromoAdCarouselProps) {
  const reduceMotion = useReducedMotion();

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(-1); // -1 = shuffle forward/left, +1 = back/right
  const [isDragging, setIsDragging] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [holdTick, setHoldTick] = useState(0);
  const [selectedAd, setSelectedAd] = useState<PromoAdItem | null>(null);
  const [claimedIds, setClaimedIds] = useState<Record<string, boolean>>({});
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);

  const total = PROMO_ADS.length;

  useEffect(() => {
    const id = window.setTimeout(() => {
      setPortalRoot(document.getElementById("member-overlay-root"));
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  // Hold for a full 1.5s whenever user clicks, presses, or tries to move/drag
  useEffect(() => {
    if (reduceMotion || isDragging || isHolding || selectedAd !== null) return;
    const timer = window.setTimeout(() => {
      setDirection(-1);
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTO_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, holdTick, reduceMotion, isDragging, isHolding, selectedAd, total]);

  const bumpHold = () => setHoldTick((t) => t + 1);

  const goNext = () => {
    bumpHold();
    setDirection(-1);
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const goPrev = () => {
    bumpHold();
    setDirection(1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goTo = (index: number) => {
    bumpHold();
    const wrapped = ((index % total) + total) % total;
    if (wrapped === activeIndex) return;
    setDirection(wrapped > activeIndex ? -1 : 1);
    setActiveIndex(wrapped);
  };

  const handleToggleClaim = (ad: PromoAdItem) => {
    const already = !!claimedIds[ad.id];
    setClaimedIds((prev) => ({ ...prev, [ad.id]: !already }));
    if (!already) {
      onToast?.(`${ad.title} confirmed · Code ${ad.promoCode}`);
    } else {
      onToast?.(`Cancelled ${ad.tag.toLowerCase()} reservation`);
    }
  };

  const handleCopyCode = (code: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(code);
    onToast?.(`Promo code ${code} copied`);
    window.setTimeout(() => {
      setCopiedCode((curr) => (curr === code ? null : curr));
    }, 1800);
  };

  // Render back-to-front (offset 2 -> 1 -> 0) so front card always paints cleanly on top
  const visibleStack = [2, 1, 0].map((offset) => {
    const idx = (activeIndex + offset) % total;
    return { ad: PROMO_ADS[idx], offset };
  });

  const sheetContent = (
    <AnimatePresence>
      {selectedAd && (
        <motion.div
          key="promo-sheet-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setSelectedAd(null)}
          className="absolute inset-0 z-[82] flex items-end justify-center bg-black/60 backdrop-blur-[3px]"
        >
          <motion.div
            key={selectedAd.id}
            initial={reduceMotion ? { opacity: 0 } : { y: "100%" }}
            animate={{ y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full overflow-hidden rounded-t-[28px] border-t border-black/10 bg-white pb-6 text-[#111317] shadow-2xl dark:border-white/15 dark:bg-[#0e1015] dark:text-white"
          >
            {/* Drag Handle */}
            <div className="flex justify-center pt-2.5 pb-1">
              <span className="h-1 w-10 rounded-full bg-black/15 dark:bg-white/20" />
            </div>

            {/* Hero Photo Banner */}
            <div className="relative mx-3.5 mt-1 h-40 overflow-hidden rounded-[20px] bg-[#0b0d12]">
              <img
                src={selectedAd.image}
                alt={selectedAd.title}
                className="h-full w-full object-cover object-center"
              />
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(180deg, rgba(0,0,0,0.18) 0%, ${selectedAd.scrimFrom} 100%)`,
                }}
              />
              <button
                type="button"
                onClick={() => setSelectedAd(null)}
                aria-label="Close offer details"
                className="absolute top-2.5 right-2.5 grid h-8 w-8 place-items-center rounded-full bg-black/55 text-white backdrop-blur-md transition active:scale-90"
              >
                <X className="h-4 w-4" strokeWidth={2.3} />
              </button>

              <div className="absolute right-3.5 bottom-3 left-3.5 flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider text-[#111317]"
                    style={{ backgroundColor: selectedAd.accentHex }}
                  >
                    <Sparkles className="h-2.5 w-2.5" strokeWidth={2.5} />
                    {selectedAd.tag}
                  </span>
                  <h4 className="mt-1.5 text-[18px] font-extrabold leading-tight tracking-tight text-white">
                    {selectedAd.title}
                  </h4>
                </div>
                <span className="shrink-0 rounded-full border border-white/20 bg-black/50 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md">
                  {selectedAd.offerBadge}
                </span>
              </div>
            </div>

            {/* Details Body */}
            <div className="flex flex-col gap-3 px-4 pt-3.5">
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="flex items-center gap-2 rounded-xl border border-black/[0.06] bg-black/[0.03] px-2.5 py-2 dark:border-white/10 dark:bg-white/[0.05]">
                  <Calendar className="h-3.5 w-3.5 shrink-0 text-[var(--md-muted)]" />
                  <span className="truncate font-semibold">{selectedAd.scheduleEyebrow}</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-black/[0.06] bg-black/[0.03] px-2.5 py-2 dark:border-white/10 dark:bg-white/[0.05]">
                  <UserCheck className="h-3.5 w-3.5 shrink-0 text-[var(--md-muted)]" />
                  <span className="truncate font-semibold">{selectedAd.host}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-black/[0.06] bg-black/[0.025] px-3 py-2 text-[11.5px] dark:border-white/10 dark:bg-white/[0.04]">
                <span className="flex min-w-0 items-center gap-2 font-medium text-[var(--md-muted)]">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{selectedAd.venue}</span>
                </span>
                <span
                  className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold"
                  style={{
                    backgroundColor: `${selectedAd.accentHex}22`,
                    color: selectedAd.accentHex,
                  }}
                >
                  {selectedAd.spotsLeft}
                </span>
              </div>

              <p className="m-0 text-[12.5px] leading-relaxed text-[var(--md-muted)]">
                {selectedAd.description}
              </p>

              {/* Highlights */}
              <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
                {selectedAd.highlights.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-[12px] font-medium">
                    <span
                      className="grid h-4 w-4 shrink-0 place-items-center rounded-full text-[#111317]"
                      style={{ backgroundColor: selectedAd.accentHex }}
                    >
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {/* Coupon / Offer Code Strip */}
              <div className="flex items-center justify-between rounded-xl border border-dashed border-black/20 bg-black/[0.025] px-3 py-2 dark:border-white/20 dark:bg-white/[0.04]">
                <div className="flex items-center gap-2">
                  <Tag className="h-3.5 w-3.5 text-[var(--md-muted)]" />
                  <div className="leading-tight">
                    <p className="m-0 text-[9.5px] font-semibold uppercase tracking-wider text-[var(--md-muted)]">
                      Member Pass Code
                    </p>
                    <p className="m-0 font-mono text-[12.5px] font-extrabold tracking-wider">
                      {selectedAd.promoCode}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyCode(selectedAd.promoCode)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#111317] px-3 py-1 text-[10.5px] font-bold text-white transition active:scale-95 dark:bg-white dark:text-[#111317]"
                >
                  {copiedCode === selectedAd.promoCode ? (
                    <>
                      <Check className="h-3 w-3" strokeWidth={2.8} />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>

              {/* Action Buttons */}
              <div className="mt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleToggleClaim(selectedAd)}
                  className={cn(
                    "flex flex-1 items-center justify-center gap-1.5 rounded-2xl py-3 text-[13px] font-extrabold transition active:scale-[0.98]",
                    claimedIds[selectedAd.id]
                      ? "bg-[#16a34a] text-white"
                      : "bg-[#111317] text-[rgb(var(--apex-primary))] dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
                  )}
                >
                  {claimedIds[selectedAd.id] ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={2.8} />
                      Confirmed · Tap to Cancel
                    </>
                  ) : (
                    <>
                      {selectedAd.ctaLabel}
                      <ArrowUpRight className="h-4 w-4" strokeWidth={2.5} />
                    </>
                  )}
                </button>

                {selectedAd.targetPage && (
                  <button
                    type="button"
                    onClick={() => {
                      const dest = selectedAd.targetPage!;
                      setSelectedAd(null);
                      onNavigate(dest);
                    }}
                    className="shrink-0 rounded-2xl border border-black/10 bg-black/[0.04] px-3.5 py-3 text-[12px] font-bold transition active:scale-95 dark:border-white/15 dark:bg-white/[0.08]"
                  >
                    {selectedAd.targetLabel ?? "Open"}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <section aria-label="Events and club advertisements" className="flex flex-col">
      {/* Header Row */}
      <div className="mb-2 flex items-center justify-between px-0.5">
        <div className="flex items-center gap-2">
          <h3 className="m-0 text-[15px] font-extrabold tracking-tight text-[var(--md-text)]">
            Events &amp; Offers
          </h3>
          <span className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white/80 px-2 py-0.5 text-[9.5px] font-bold tracking-wide text-black/60 uppercase dark:border-white/10 dark:bg-white/[0.06] dark:text-white/65">
            <span
              className="h-1.5 w-1.5 animate-pulse rounded-full"
              style={{
                backgroundColor: "rgb(var(--apex-primary))",
                boxShadow: "0 0 6px rgb(var(--apex-primary))",
              }}
            />
            Sponsored
          </span>
        </div>

        <span className="rounded-full border border-black/[0.06] bg-white/75 px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-black/65 tabular-nums dark:border-white/10 dark:bg-white/[0.06] dark:text-white/75">
          {activeIndex + 1}/{total}
        </span>
      </div>

      {/* Stacked 3D Card-Deck Shuffle & Swipe Stage */}
      <div
        className="-mx-3.5 overflow-hidden px-3.5 py-1"
        onPointerDown={() => {
          setIsHolding(true);
          bumpHold();
        }}
        onPointerUp={() => {
          setIsHolding(false);
          bumpHold();
        }}
        onPointerCancel={() => {
          setIsHolding(false);
          bumpHold();
        }}
        onPointerLeave={() => {
          if (isHolding) {
            setIsHolding(false);
            bumpHold();
          }
        }}
      >
        <div className="relative h-[188px] w-full">
          <AnimatePresence initial={false} custom={{ dir: direction, isBackEnter: false }}>
            {visibleStack.map(({ ad, offset }) => (
              <DeckCard
                key={ad.id}
                ad={ad}
                offset={offset}
                direction={direction}
                isClaimed={!!claimedIds[ad.id]}
                reduceMotion={!!reduceMotion}
                onSwipeNext={goNext}
                onSwipePrev={goPrev}
                onDragStateChange={(dragging) => {
                  setIsDragging(dragging);
                  if (!dragging) {
                    setIsHolding(false);
                    bumpHold();
                  }
                }}
                onCardTap={(tapped) => {
                  bumpHold();
                  setSelectedAd(tapped);
                }}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Progress Pills + Quick Swipe Controls */}
      <div className="mt-2 flex items-center justify-between px-0.5">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Advertisement slides">
          {PROMO_ADS.map((ad, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={ad.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show slide ${idx + 1}: ${ad.title}`}
                onClick={() => goTo(idx)}
                className={cn(
                  "relative h-1.5 overflow-hidden rounded-full transition-all duration-300",
                  isActive
                    ? "w-7 bg-black/15 dark:bg-white/20"
                    : "w-1.5 bg-black/15 hover:bg-black/30 dark:bg-white/20 dark:hover:bg-white/35"
                )}
              >
                {isActive && (
                  <motion.span
                    key={`progress-${activeIndex}-${holdTick}-${isHolding || isDragging || selectedAd !== null}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={
                      isHolding || isDragging || selectedAd !== null || reduceMotion
                        ? { duration: 0.2 }
                        : { duration: (AUTO_INTERVAL_MS - 200) / 1000, ease: "linear" }
                    }
                    style={{
                      transformOrigin: "left center",
                      backgroundColor: ad.accentHex,
                    }}
                    className="absolute inset-0 block rounded-full"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous offer"
            className="grid h-6 w-6 place-items-center rounded-full border border-black/[0.06] bg-white/80 text-black/65 transition active:scale-90 dark:border-white/10 dark:bg-white/[0.06] dark:text-white/75"
          >
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.3} />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next offer"
            className="grid h-6 w-6 place-items-center rounded-full border border-black/[0.06] bg-white/80 text-black/65 transition active:scale-90 dark:border-white/10 dark:bg-white/[0.06] dark:text-white/75"
          >
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.3} />
          </button>
        </div>
      </div>

      <style>{`
        @keyframes promoKen { from { transform: scale(1.04) translateX(0) } to { transform: scale(1.14) translateX(-2.5%) } }
        @keyframes promoSheen { 0% { transform: translateX(0) skewX(-18deg); opacity: 0 } 15% { opacity: 1 } 60%,100% { transform: translateX(520%) skewX(-18deg); opacity: 0 } }
        .promo-kenburns { animation: promoKen ${AUTO_INTERVAL_MS + 800}ms ease-out forwards }
        .promo-sheen { background: linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent); animation: promoSheen 2.6s 0.5s ease-in-out 1 both }
        @media (prefers-reduced-motion: reduce) { .promo-kenburns, .promo-sheen { animation: none } }
      `}</style>

      {/* Interactive Event / Offer Detail Bottom Sheet inside iPhone Screen */}
      {portalRoot ? createPortal(sheetContent, portalRoot) : null}
    </section>
  );
}
