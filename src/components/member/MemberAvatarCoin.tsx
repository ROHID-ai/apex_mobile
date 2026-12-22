"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Camera, Check, Settings, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/cn";

export type MemberAvatarId =
  | "lime-coin"
  | "lime-sweat"
  | "crown-gold"
  | "cool-shades"
  | "cap-pink"
  | "cap-purple"
  | "initials"
  | "custom";

export interface MemberAvatarOption {
  id: MemberAvatarId;
  label: string;
  tagline: string;
  accentHex: string;
  svgVariant?: "you" | "crown" | "bolt" | "star" | "cap";
}

export const MEMBER_AVATARS: MemberAvatarOption[] = [
  {
    id: "lime-coin",
    label: "Apex Lime",
    tagline: "Animated Coin",
    accentHex: "#c5f135",
  },
  {
    id: "crown-gold",
    label: "Crown Gold",
    tagline: "Champion",
    accentHex: "#facc15",
    svgVariant: "crown",
  },
  {
    id: "lime-sweat",
    label: "Lime Band",
    tagline: "Cardio Mode",
    accentHex: "#a3e635",
    svgVariant: "you",
  },
  {
    id: "cool-shades",
    label: "Cool Shades",
    tagline: "Cyber Focus",
    accentHex: "#38bdf8",
    svgVariant: "bolt",
  },
  {
    id: "cap-pink",
    label: "Cap Pink",
    tagline: "Star Sprinter",
    accentHex: "#f43f5e",
    svgVariant: "star",
  },
  {
    id: "cap-purple",
    label: "Cap Purple",
    tagline: "Night Lifter",
    accentHex: "#8b5cf6",
    svgVariant: "cap",
  },
  {
    id: "initials",
    label: "Classic ID",
    tagline: "Initials",
    accentHex: "#c5f135",
  },
];

export async function resizeAvatarImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image"));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function getMemberAvatarOption(id: MemberAvatarId): MemberAvatarOption {
  if (id === "custom") {
    return {
      id: "custom",
      label: "Your Photo",
      tagline: "Custom",
      accentHex: "#c5f135",
    };
  }
  return MEMBER_AVATARS.find((item) => item.id === id) ?? MEMBER_AVATARS[0];
}

export function MemberAvatarCoin({
  avatarId = "lime-coin",
  customPhotoUrl,
  initials = "AS",
  size = "sm",
  animated = true,
  className,
}: {
  avatarId?: MemberAvatarId;
  customPhotoUrl?: string | null;
  initials?: string;
  size?: "xs" | "sm" | "md" | "lg";
  animated?: boolean;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const option = getMemberAvatarOption(avatarId);
  const shouldAnimate = animated && !reduceMotion;

  const sizeCls =
    size === "lg"
      ? "h-14 w-14 text-base"
      : size === "md"
        ? "h-11 w-11 text-xs"
        : size === "xs"
          ? "h-6 w-6 text-[9.5px]"
          : "h-8 w-8 text-[11px]";

  if (avatarId === "custom" && customPhotoUrl) {
    return (
      <motion.span
        animate={
          shouldAnimate
            ? {
                boxShadow: [
                  "0 0 0 0 rgba(197,241,53,0.45)",
                  "0 0 12px 2px rgba(197,241,53,0.28)",
                  "0 0 0 0 rgba(197,241,53,0.45)",
                ],
              }
            : undefined
        }
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        className={cn(
          "relative inline-block shrink-0 overflow-hidden rounded-full border-[1.5px] border-[#c5f135] bg-[#10140f]",
          sizeCls,
          className
        )}
      >
        <img
          src={customPhotoUrl}
          alt="Your custom profile"
          className="h-full w-full object-cover object-center"
        />
      </motion.span>
    );
  }

  if (avatarId === "initials") {
    return (
      <motion.span
        animate={
          shouldAnimate
            ? {
                boxShadow: [
                  "0 0 6px rgba(197,241,53,0.35)",
                  "0 0 14px rgba(197,241,53,0.55)",
                  "0 0 6px rgba(197,241,53,0.35)",
                ],
              }
            : undefined
        }
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        className={cn(
          "relative inline-grid shrink-0 place-items-center rounded-full border-[1.5px] border-[#c5f135] bg-[#10240b] font-extrabold tracking-tight text-[#c5f135]",
          sizeCls,
          className
        )}
      >
        {initials}
      </motion.span>
    );
  }

  if (option.id === "lime-coin") {
    return (
      <motion.span
        animate={
          shouldAnimate
            ? {
                boxShadow: [
                  "0 0 8px rgba(197,241,53,0.35)",
                  "0 0 16px rgba(197,241,53,0.65)",
                  "0 0 8px rgba(197,241,53,0.35)",
                ],
              }
            : undefined
        }
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        className={cn(
          "relative inline-block shrink-0 overflow-hidden rounded-full border-[1.5px] border-[#c5f135] bg-[#10140f]",
          sizeCls,
          className
        )}
      >
        <img
          src="/member/avatar-badge.jpg"
          alt={option.label}
          className="h-full w-full scale-[1.22] object-cover object-center"
        />
      </motion.span>
    );
  }

  const variant = option.svgVariant ?? "you";
  const uid = `mac-${avatarId}-${size}`;

  return (
    <motion.span
      animate={
        shouldAnimate
          ? {
              y: [0, -1, 0],
              boxShadow: [
                `0 0 6px ${option.accentHex}55`,
                `0 0 14px ${option.accentHex}90`,
                `0 0 6px ${option.accentHex}55`,
              ],
            }
          : undefined
      }
      transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      className={cn(
        "relative inline-block shrink-0 overflow-hidden rounded-full border-[1.5px] border-[#c5f135]/85",
        sizeCls,
        className
      )}
      style={{
        background: `radial-gradient(circle at 28% 22%, #ffffff 0%, ${option.accentHex} 78%, #0f172a 140%)`,
      }}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-skin`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffd79a" />
            <stop offset="100%" stopColor="#f3b365" />
          </linearGradient>
        </defs>
        <path
          d="M10 64C10 49.5 20 43.5 32 43.5C44 43.5 54 49.5 54 64Z"
          fill="#181c24"
          stroke="#111317"
          strokeWidth="2"
        />
        <path
          d="M24 44.5C27 48.5 37 48.5 40 44.5"
          fill="none"
          stroke={option.accentHex}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <rect x="27" y="38" width="10" height="8" rx="4" fill="#f3b365" />
        <circle cx="17.5" cy="31" r="3.6" fill="#f3b365" stroke="#111317" strokeWidth="1.6" />
        <circle cx="46.5" cy="31" r="3.6" fill="#f3b365" stroke="#111317" strokeWidth="1.6" />
        <rect
          x="18"
          y="15"
          width="28"
          height="27"
          rx="13.5"
          fill={`url(#${uid}-skin)`}
          stroke="#111317"
          strokeWidth="2"
        />

        {variant === "you" && (
          <>
            <path
              d="M17 26C16.5 14.5 24 9.5 33 10C41 10.5 47 16 46.5 25.5C43 20 38 18 32 18C25.5 18 20.5 20 17 26Z"
              fill="#111317"
            />
            <rect
              x="16.5"
              y="19.5"
              width="31"
              height="5.2"
              rx="2.6"
              fill="#c5f135"
              stroke="#111317"
              strokeWidth="1.6"
            />
          </>
        )}

        {variant === "crown" && (
          <>
            <path
              d="M17 25C17 15 24 11 32 11C40 11 47 15 47 25C43 20 37 19 32 19C26 19 21 20.5 17 25Z"
              fill="#3b1d12"
            />
            <path
              d="M21 16L23.5 7.5L29 12L32 6L35 12L40.5 7.5L43 16Z"
              fill="#facc15"
              stroke="#111317"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          </>
        )}

        {variant === "bolt" && (
          <>
            <path
              d="M17 25C17 14.5 23 10 32 10C41 10 47 15 47 25C44 20 39 18 32 18C25 18 20 20 17 25Z"
              fill="#0f172a"
            />
            <rect x="20" y="25" width="10.5" height="6.5" rx="2.5" fill="#111317" stroke="#38bdf8" strokeWidth="1.3" />
            <rect x="33.5" y="25" width="10.5" height="6.5" rx="2.5" fill="#111317" stroke="#38bdf8" strokeWidth="1.3" />
            <line x1="30.5" y1="27.5" x2="33.5" y2="27.5" stroke="#111317" strokeWidth="1.6" />
          </>
        )}

        {variant === "star" && (
          <>
            <path
              d="M16.5 27C16 14 23 9.5 32 9.5C41 9.5 48 14 47.5 27C44.5 21 39 18.5 32 18.5C25 18.5 19.5 21 16.5 27Z"
              fill="#9d174d"
            />
            <circle cx="42.5" cy="18.5" r="3" fill="#fde047" stroke="#111317" strokeWidth="1.4" />
          </>
        )}

        {variant === "cap" && (
          <path
            d="M16.5 22.5C17.5 13.5 24 10 32.5 10C40.5 10 46.5 14 47.5 22.5H52.5C52.5 24.8 49.5 25 46.5 25H16.5V22.5Z"
            fill="#6d28d9"
            stroke="#111317"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        )}

        {variant !== "bolt" && (
          <>
            <ellipse cx="25.5" cy="28.5" rx="2.4" ry="2.7" fill="#111317" />
            <ellipse cx="38.5" cy="28.5" rx="2.4" ry="2.7" fill="#111317" />
            <circle cx="26.3" cy="27.5" r="0.9" fill="#ffffff" />
            <circle cx="39.3" cy="27.5" r="0.9" fill="#ffffff" />
          </>
        )}

        <ellipse cx="21.5" cy="33" rx="2.6" ry="1.4" fill="#fb7185" opacity="0.5" />
        <ellipse cx="42.5" cy="33" rx="2.6" ry="1.4" fill="#fb7185" opacity="0.5" />
        <path
          d="M27 35C29 37.8 35 37.8 37 35"
          fill="none"
          stroke="#111317"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </motion.span>
  );
}

interface AvatarPickerModalProps {
  open: boolean;
  currentAvatarId: MemberAvatarId;
  customPhotoUrl?: string | null;
  memberName: string;
  onSelect: (avatarId: MemberAvatarId, uploadedDataUrl?: string) => void;
  onOpenSettings: () => void;
  onClose: () => void;
}

export function AvatarPickerModal({
  open,
  currentAvatarId,
  customPhotoUrl,
  memberName,
  onSelect,
  onOpenSettings,
  onClose,
}: AvatarPickerModalProps) {
  const reduceMotion = useReducedMotion();
  const [draftId, setDraftId] = useState<MemberAvatarId>(currentAvatarId);
  const [draftPhoto, setDraftPhoto] = useState<string | null>(customPhotoUrl ?? null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initials = memberName
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  const portalRoot =
    typeof document !== "undefined" ? document.getElementById("member-overlay-root") : null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeAvatarImageFile(file);
      setDraftPhoto(dataUrl);
      setDraftId("custom");
    } catch {
      // Ignore unreadable image files
    }
    e.target.value = "";
  };

  const optionsList: MemberAvatarOption[] = draftPhoto
    ? [
        {
          id: "custom",
          label: "Your Photo",
          tagline: "Uploaded",
          accentHex: "#c5f135",
        },
        ...MEMBER_AVATARS,
      ]
    : MEMBER_AVATARS;

  const modalContent = (
    <AnimatePresence>
      {open && (
        <div
          key="avatar-picker-modal"
          role="dialog"
          aria-modal="true"
          aria-label="Choose your athlete avatar"
          className="absolute inset-0 z-[95] flex items-center justify-center p-4"
        >
          <motion.button
            type="button"
            aria-label="Close avatar selector"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 border-0 bg-black/55 p-0 backdrop-blur-md"
          />

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.92, y: 10 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="relative z-10 flex max-h-[82vh] w-full max-w-[342px] flex-col gap-3 rounded-[28px] border border-white/15 bg-[#111512]/95 p-4 text-white shadow-[0_28px_60px_-14px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute top-3.5 right-3.5 grid h-7 w-7 place-items-center rounded-full bg-white/10 text-white/75 transition hover:bg-white/20 active:scale-90"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2.5} />
            </button>

            <div className="flex flex-col items-center text-center">
              <MemberAvatarCoin
                avatarId={draftId}
                customPhotoUrl={draftPhoto}
                initials={initials}
                size="lg"
              />
              <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#c5f135]/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#c5f135]">
                <Sparkles className="h-3 w-3" />
                Avatar &amp; Photo
              </div>
              <h3 className="m-0 mt-1 text-base font-extrabold tracking-tight text-white">
                Choose Your Badge
              </h3>
            </div>

            {/* Gallery / Custom Photo Upload */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[#c5f135]/45 bg-[#c5f135]/10 px-3 py-2 text-xs font-extrabold text-[#c5f135] transition hover:bg-[#c5f135]/16 active:scale-[0.98]"
            >
              <Camera className="h-4 w-4" strokeWidth={2.2} />
              <span>{draftPhoto ? "Change Own Photo" : "Upload Own Photo"}</span>
            </button>

            <div className="grid max-h-[245px] grid-cols-3 gap-2 overflow-y-auto pr-0.5">
              {optionsList.map((item) => {
                const selected = draftId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDraftId(item.id)}
                    className={cn(
                      "relative flex flex-col items-center gap-1 rounded-2xl border p-2 text-center transition active:scale-95",
                      selected
                        ? "border-[#c5f135] bg-[#c5f135]/14 shadow-[0_0_16px_rgba(197,241,53,0.2)]"
                        : "border-white/10 bg-white/[0.04] hover:border-white/25"
                    )}
                  >
                    <MemberAvatarCoin
                      avatarId={item.id}
                      customPhotoUrl={draftPhoto}
                      initials={initials}
                      size="md"
                      animated={selected}
                    />
                    <span className="truncate text-[10px] font-extrabold text-white">
                      {item.label}
                    </span>
                    <span className="text-[8.5px] font-semibold text-white/55">
                      {item.tagline}
                    </span>
                    {selected && (
                      <span className="absolute top-1.5 right-1.5 grid h-4 w-4 place-items-center rounded-full bg-[#c5f135] text-[#111317]">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2.5 text-[11.5px] font-bold text-white/90 transition hover:bg-white/12 active:scale-95"
              >
                <Settings className="h-3.5 w-3.5" />
                Settings
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelect(draftId, draftPhoto ?? undefined);
                  onClose();
                }}
                className="flex-1 rounded-full bg-[#c5f135] py-2.5 text-[12px] font-extrabold text-[#111317] shadow-[0_8px_20px_-6px_rgba(197,241,53,0.45)] transition hover:brightness-95 active:scale-[0.98]"
              >
                Save Badge
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  return portalRoot ? createPortal(modalContent, portalRoot) : null;
}
