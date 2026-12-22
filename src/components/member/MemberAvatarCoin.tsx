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
  | "custom"
  | "m-aesthetic" | "m-beard" | "m-curly" | "m-coach" | "m-calisthenics" | "m-shades"
  | "f-fitgirl" | "f-yoga" | "f-braids" | "f-glow" | "f-sprinter" | "f-crossfit";

export interface MemberAvatarOption {
  id: MemberAvatarId;
  label: string;
  tagline: string;
  accentHex: string;
  svgVariant?: "you" | "crown" | "bolt" | "star" | "cap";
  /** Detailed athlete illustration (men / women gym characters). */
  athlete?: AthleteSpec;
  group?: "men" | "women" | "classic";
}

type HairStyle = "fade" | "buzz" | "quiff" | "curly" | "manbun" | "ponytail" | "bun" | "braids" | "long" | "bob";
type Accessory = "none" | "headband" | "shades" | "headphones" | "cap" | "beard";
export interface AthleteSpec {
  gender: "m" | "f";
  skin: string;
  skinShade: string;
  hair: HairStyle;
  hairColor: string;
  outfit: string;
  outfitTrim: string;
  acc: Accessory;
  accent: string;
}

const SKIN = {
  light: { skin: "#ffdbac", skinShade: "#e8b98a" },
  fair: { skin: "#f1c27d", skinShade: "#d9a25f" },
  tan: { skin: "#e0ac69", skinShade: "#c28a4c" },
  brown: { skin: "#c68642", skinShade: "#a2682c" },
  deep: { skin: "#8d5524", skinShade: "#6f3f14" },
};
const athlete = (a: Omit<AthleteSpec, "skin" | "skinShade"> & { tone: keyof typeof SKIN }): AthleteSpec => {
  const { tone, ...rest } = a;
  return { ...SKIN[tone], ...rest };
};

const ATHLETE_PHOTOS: Record<string, string> = {
  "m-aesthetic": "/member/avatars/1.jpg",
  "m-beard": "/member/avatars/2.jpg",
  "m-curly": "/member/avatars/3.jpg",
  "m-coach": "/member/avatars/4.jpg",
  "m-calisthenics": "/member/avatars/5.jpg",
  "m-shades": "/member/avatars/6.jpg",
  "f-fitgirl": "/member/avatars/7.jpg",
  "f-yoga": "/member/avatars/8.jpg",
  "f-braids": "/member/avatars/9.jpg",
  "f-glow": "/member/avatars/10.jpg",
  "f-sprinter": "/member/avatars/11.jpg",
  "f-crossfit": "/member/avatars/12.jpg",
};

const ATHLETE_AVATARS: MemberAvatarOption[] = [
  { id: "m-aesthetic", label: "Aesthetic", tagline: "Lean Physique", accentHex: "#c5f135", group: "men",
    athlete: athlete({ gender: "m", tone: "fair", hair: "fade", hairColor: "#16181d", outfit: "#f8fafc", outfitTrim: "#c5f135", acc: "none", accent: "#c5f135" }) },
  { id: "m-beard", label: "Beard Boss", tagline: "Heavy Lifter", accentHex: "#fb923c", group: "men",
    athlete: athlete({ gender: "m", tone: "brown", hair: "buzz", hairColor: "#16181d", outfit: "#20242c", outfitTrim: "#fb923c", acc: "beard", accent: "#fb923c" }) },
  { id: "m-curly", label: "Curly Flow", tagline: "Hypertrophy", accentHex: "#2dd4bf", group: "men",
    athlete: athlete({ gender: "m", tone: "deep", hair: "curly", hairColor: "#111317", outfit: "#0f766e", outfitTrim: "#99f6e4", acc: "headphones", accent: "#2dd4bf" }) },
  { id: "m-coach", label: "Pro Coach", tagline: "Strength Coach", accentHex: "#60a5fa", group: "men",
    athlete: athlete({ gender: "m", tone: "light", hair: "quiff", hairColor: "#5b3a1e", outfit: "#1e3a8a", outfitTrim: "#bfdbfe", acc: "none", accent: "#60a5fa" }) },
  { id: "m-calisthenics", label: "Street Workout", tagline: "Calisthenics", accentHex: "#a78bfa", group: "men",
    athlete: athlete({ gender: "m", tone: "tan", hair: "manbun", hairColor: "#3b2314", outfit: "#374151", outfitTrim: "#ddd6fe", acc: "headband", accent: "#a78bfa" }) },
  { id: "m-shades", label: "Iron Cool", tagline: "Cyber Focus", accentHex: "#38bdf8", group: "men",
    athlete: athlete({ gender: "m", tone: "tan", hair: "fade", hairColor: "#111317", outfit: "#111827", outfitTrim: "#38bdf8", acc: "shades", accent: "#38bdf8" }) },
  { id: "f-fitgirl", label: "Fit Queen", tagline: "Gym Girl", accentHex: "#f9a8d4", group: "women",
    athlete: athlete({ gender: "f", tone: "light", hair: "ponytail", hairColor: "#4a2c17", outfit: "#ec4899", outfitTrim: "#fbcfe8", acc: "none", accent: "#ec4899" }) },
  { id: "f-yoga", label: "Yoga Flow", tagline: "Mobility", accentHex: "#86efac", group: "women",
    athlete: athlete({ gender: "f", tone: "tan", hair: "bun", hairColor: "#16181d", outfit: "#15803d", outfitTrim: "#bbf7d0", acc: "headband", accent: "#f8fafc" }) },
  { id: "f-braids", label: "Braid Boss", tagline: "Power Lifter", accentHex: "#fbbf24", group: "women",
    athlete: athlete({ gender: "f", tone: "deep", hair: "braids", hairColor: "#0f1115", outfit: "#7c3aed", outfitTrim: "#ddd6fe", acc: "none", accent: "#fbbf24" }) },
  { id: "f-glow", label: "Glow Up", tagline: "Aesthetic Girl", accentHex: "#fda4af", group: "women",
    athlete: athlete({ gender: "f", tone: "fair", hair: "long", hairColor: "#d9a441", outfit: "#18181b", outfitTrim: "#fda4af", acc: "none", accent: "#fda4af" }) },
  { id: "f-sprinter", label: "Sprinter", tagline: "Cardio Queen", accentHex: "#7dd3fc", group: "women",
    athlete: athlete({ gender: "f", tone: "brown", hair: "bob", hairColor: "#111317", outfit: "#ea580c", outfitTrim: "#fed7aa", acc: "headphones", accent: "#7dd3fc" }) },
  { id: "f-crossfit", label: "WOD Ready", tagline: "CrossFit Cap", accentHex: "#5eead4", group: "women",
    athlete: athlete({ gender: "f", tone: "light", hair: "ponytail", hairColor: "#b45309", outfit: "#0d9488", outfitTrim: "#99f6e4", acc: "cap", accent: "#14b8a6" }) },
];

export const MEMBER_AVATARS: MemberAvatarOption[] = [
  ...ATHLETE_AVATARS,
  {
    id: "initials",
    label: "Classic ID",
    tagline: "Initials",
    accentHex: "#c5f135",
    group: "classic",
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

/** Semi-realistic gym athlete portrait (men & women): shaded skin, defined shoulders, real eyes, lit hair, studio look. */
function mixHex(a: string, b: string, t: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

function AthleteFigure({ spec, uid }: { spec: AthleteSpec; uid: string }) {
  const { gender: g, skin, skinShade, hair, hairColor, outfit, outfitTrim, acc, accent } = spec;
  const fem = g === "f";
  const skinHi = mixHex(skin, "#ffffff", 0.28);
  const skinDeep = mixHex(skinShade, "#000000", 0.22);
  const hairHi = mixHex(hairColor, "#ffffff", 0.34);
  const hairLo = mixHex(hairColor, "#000000", 0.35);
  const outHi = mixHex(outfit, "#ffffff", 0.22);
  const outLo = mixHex(outfit, "#000000", 0.38);
  const lip = fem ? "#b8324f" : mixHex(skinShade, "#8a2f2f", 0.4);
  const iris = spec.skin === "#8d5524" || spec.skin === "#c68642" ? "#3a2412" : hairColor === "#d9a441" || hairColor === "#4a2c17" ? "#5b7a3a" : "#4a3220";
  const head = fem
    ? "M32 11.8C40 11.8 45 16.8 45 25C45 28.5 44.4 31.5 43.4 34.2C41.8 39.2 37.4 44.4 32 44.4C26.6 44.4 22.2 39.2 20.6 34.2C19.6 31.5 19 28.5 19 25C19 16.8 24 11.8 32 11.8Z"
    : "M32 11.5C40.5 11.5 45.6 16.5 45.6 25.5C45.6 29 45.2 32 44.4 34.6C43 39.8 38.8 44.4 32 44.4C25.2 44.4 21 39.8 19.6 34.6C18.8 32 18.4 29 18.4 25.5C18.4 16.5 23.5 11.5 32 11.5Z";
  const g1 = `${uid}-skin`, g2 = `${uid}-side`, g3 = `${uid}-hair`, g4 = `${uid}-top`, g5 = `${uid}-delt`, g6 = `${uid}-metal`;

  const hairFront: Record<HairStyle, React.ReactNode> = {
    fade: <path d="M18.6 26C16.8 14 23.6 8.4 32 8.4C40.4 8.4 47.2 14 45.4 26C44.8 21.4 43 18.6 40.6 17.4C37.4 19 26.6 19 23.4 17.4C21 18.6 19.2 21.4 18.6 26Z" fill={`url(#${g3})`} />,
    buzz: <path d="M19 25C18.4 15.4 24.4 10.8 32 10.8C39.6 10.8 45.6 15.4 45 25C44 21 42 18.8 39.4 18C35.4 19.2 28.6 19.2 24.6 18C22 18.8 20 21 19 25Z" fill={hairColor} opacity=".92" />,
    quiff: (
      <>
        <path d="M18.4 26C16.2 12.5 25 6 34 6.6C43 7.2 48.4 14 45.6 26C44.6 21.4 42.4 18.8 39.4 17.8C35.6 14.6 27 14.8 22.4 18.6C20.2 20.4 19 22.6 18.4 26Z" fill={`url(#${g3})`} />
        <path d="M24 12.4C28 8 37 7.6 43 11.6" fill="none" stroke={hairHi} strokeWidth="1" strokeLinecap="round" opacity=".55" />
      </>
    ),
    curly: (
      <g fill={`url(#${g3})`}>
        {[[21, 19.5, 6], [26.4, 13.6, 6.4], [33, 11.4, 6.8], [39.6, 13.6, 6.4], [44.4, 19.5, 6], [32, 17, 7.4]].map(([cx, cy, r], i) => (<circle key={i} cx={cx} cy={cy} r={r} />))}
      </g>
    ),
    manbun: (
      <>
        <circle cx="32" cy="6.6" r="5.6" fill={`url(#${g3})`} />
        <path d="M18.6 26C16.8 14.6 23.8 9.4 32 9.4C40.2 9.4 47.2 14.6 45.4 26C44.8 21.4 43 18.6 40.6 17.4C37.4 19 26.6 19 23.4 17.4C21 18.6 19.2 21.4 18.6 26Z" fill={`url(#${g3})`} />
      </>
    ),
    ponytail: <path d="M18.4 27C16.4 13.6 24.6 8.2 33 8.6C42 9 48.6 14.6 45.6 27C44 20.6 40 17.4 32.6 17.4C25.4 17.4 20.4 20.6 18.4 27Z" fill={`url(#${g3})`} />,
    bun: (
      <>
        <circle cx="32" cy="6" r="6.2" fill={`url(#${g3})`} />
        <path d="M18.4 27C16.6 14 24 9.2 32 9.4C40.4 9.2 47.6 14 45.6 27C44 20.6 40 17.4 32.6 17.4C25.4 17.4 20.2 20.6 18.4 27Z" fill={`url(#${g3})`} />
      </>
    ),
    braids: <path d="M18.4 27C16.4 13.6 24.6 8.2 33 8.6C42 9 48.6 14.6 45.6 27C44 20.6 40 17 32.6 17C25.4 17 20.4 20.6 18.4 27Z" fill={`url(#${g3})`} />,
    long: <path d="M17.6 30C15.4 13.4 24.6 8 32.6 8.4C41.4 8 50.2 13.4 46.6 30C45.4 22 41.4 17.2 33 17.4C24.4 17.2 19.6 22 17.6 30Z" fill={`url(#${g3})`} />,
    bob: <path d="M17.6 30C15.4 13.4 24.6 8 32.6 8.4C41.4 8 50.2 13.4 46.6 30C45 22 41 17.4 32.6 17.4C24.6 17.4 19.4 22 17.6 30Z" fill={`url(#${g3})`} />,
  };
  const hairBack: Partial<Record<HairStyle, React.ReactNode>> = {
    ponytail: <path d="M42 11C58 7 61 31 50 42C54 29 49.5 21 42 18Z" fill={`url(#${g3})`} />,
    long: <path d="M15 30C12.6 12.6 22.6 6.8 32.4 6.8C42.2 6.8 52 12.6 49.4 30L53.4 54C47 57 45 49 45 43L19 43C19 49 17 57 10.6 54Z" fill={`url(#${g3})`} />,
    bob: <path d="M14.6 31C12.6 12.6 22.6 6.8 32.4 6.8C42.2 6.8 52 12.6 50 31C50 41 46 44.6 43 41.4L21 41.4C18 44.6 14.6 41 14.6 31Z" fill={`url(#${g3})`} />,
  };

  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={g1} cx=".42" cy=".3" r=".85">
          <stop offset="0" stopColor={skinHi} /><stop offset=".5" stopColor={skin} /><stop offset="1" stopColor={skinShade} />
        </radialGradient>
        <linearGradient id={g2} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={skinDeep} stopOpacity=".5" /><stop offset=".22" stopColor={skinDeep} stopOpacity="0" />
          <stop offset=".78" stopColor={skinDeep} stopOpacity="0" /><stop offset="1" stopColor={skinDeep} stopOpacity=".5" />
        </linearGradient>
        <linearGradient id={g3} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={hairHi} /><stop offset=".35" stopColor={hairColor} /><stop offset="1" stopColor={hairLo} />
        </linearGradient>
        <linearGradient id={g4} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={outHi} /><stop offset=".55" stopColor={outfit} /><stop offset="1" stopColor={outLo} />
        </linearGradient>
        <radialGradient id={g5} cx=".4" cy=".3" r=".8">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".34" /><stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={g6} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4b5563" /><stop offset="1" stopColor="#111827" />
        </linearGradient>
      </defs>
      <g transform="translate(5.2 8.6) scale(.836)">
        {hairBack[hair]}

        {/* shoulders, traps and arms */}
        <path
          d={fem ? "M8 80C8 56 14 49.4 25 46.4L39 46.4C50 49.4 56 56 56 80Z" : "M0 80C0 58 6 50 19 47.4C23 46.4 25 46 26 45.4L38 45.4C39 46 41 46.4 45 47.4C58 50 64 58 64 80Z"}
          fill={`url(#${g1})`}
        />
        {/* deltoid / bicep light */}
        <ellipse cx={fem ? 16 : 14} cy="58" rx={fem ? 5 : 6.4} ry={fem ? 7 : 9} fill={`url(#${g5})`} />
        <ellipse cx={fem ? 48 : 50} cy="58" rx={fem ? 5 : 6.4} ry={fem ? 7 : 9} fill={`url(#${g5})`} opacity=".7" />
        {!fem && <path d="M17 50C13 52.5 10.5 57 9.6 63M47 50C51 52.5 53.5 57 54.4 63" fill="none" stroke={skinDeep} strokeWidth=".9" strokeLinecap="round" opacity=".55" />}
        {/* top */}
        {fem ? (
          <>
            <path d="M20.4 80L22 52C26.6 54.4 37.4 54.4 42 52L43.6 80Z" fill={`url(#${g4})`} />
            <path d="M22 52C26.6 54.4 37.4 54.4 42 52" fill="none" stroke={outfitTrim} strokeWidth="1.5" strokeLinecap="round" />
            <path d="M23 48.4L22 52M41 48.4L42 52" stroke={outfit} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M27 58C30 60 34 60 37 58" fill="none" stroke={outLo} strokeWidth=".8" opacity=".5" />
          </>
        ) : (
          <>
            <path d="M15.4 80L18.8 47.4C25 51.6 39 51.6 45.2 47.4L48.6 80Z" fill={`url(#${g4})`} />
            <path d="M18.8 47.4C25 51.6 39 51.6 45.2 47.4" fill="none" stroke={outfitTrim} strokeWidth="1.7" strokeLinecap="round" />
            <path d="M25 56C28.6 58 35.4 58 39 56M22 64C27 67 37 67 42 64" fill="none" stroke={outLo} strokeWidth=".9" strokeLinecap="round" opacity=".45" />
          </>
        )}
        {/* clavicles */}
        <path d={fem ? "M26.4 47.2C24 47.8 22.4 48.6 21 50M37.6 47.2C40 47.8 41.6 48.6 43 50" : "M26.2 47C23.4 47.4 21.4 48.2 19.6 49.6M37.8 47C40.6 47.4 42.6 48.2 44.4 49.6"} fill="none" stroke={skinDeep} strokeWidth=".8" strokeLinecap="round" opacity=".6" />

        {/* neck */}
        <path d={fem ? "M27.2 40L26.6 48.6C26.6 51 37.4 51 37.4 48.6L36.8 40Z" : "M25.6 39L24.6 49C24.6 51.8 39.4 51.8 39.4 49L38.4 39Z"} fill={`url(#${g1})`} />
        <path d={fem ? "M27 40L37 40L36.6 44.4C34 46 30 46 27.4 44.4Z" : "M25.6 39L38.4 39L38 44.6C35 46.4 29 46.4 26 44.6Z"} fill={skinDeep} opacity=".42" />

        {/* ears */}
        <ellipse cx="18.4" cy="30.6" rx="2.2" ry="3.4" fill={skin} /><ellipse cx="45.6" cy="30.6" rx="2.2" ry="3.4" fill={skin} />
        <ellipse cx="18.8" cy="30.8" rx="1" ry="2" fill={skinShade} opacity=".5" /><ellipse cx="45.2" cy="30.8" rx="1" ry="2" fill={skinShade} opacity=".5" />

        {/* head */}
        <path d={head} fill={`url(#${g1})`} />
        <path d={head} fill={`url(#${g2})`} />
        {!fem && acc !== "beard" && <path d="M19.6 33C20 40 25 44.2 32 44.2C39 44.2 44 40 44.4 33C42 38.6 38 41 32 41C26 41 22 38.6 19.6 33Z" fill={hairColor} opacity=".14" />}
        {acc === "beard" && (
          <path d="M18.8 30C18.4 40.4 23.6 46.4 32 46.4C40.4 46.4 45.6 40.4 45.2 30C44.2 36.4 40.4 40.2 32 38.4C23.6 40.2 19.8 36.4 18.8 30Z" fill={`url(#${g3})`} />
        )}
        {hairFront[hair]}
        {(hair === "fade" || hair === "quiff" || hair === "buzz" || hair === "manbun") && <path d="M23.4 17.4C26 15.8 30 15.2 33 15.4" fill="none" stroke={hairHi} strokeWidth=".9" strokeLinecap="round" opacity=".5" />}
        {fem && <path d="M24 17.6C28 14.6 36 14.6 40.4 17.6" fill="none" stroke={hairHi} strokeWidth=".9" strokeLinecap="round" opacity=".45" />}
        {hair === "braids" && (
          <g>
            {[0, 1, 2, 3].map((i) => (<ellipse key={`l${i}`} cx={15 - i * 0.5} cy={36 + i * 4.6} rx="3" ry="2.6" fill={`url(#${g3})`} stroke={hairLo} strokeWidth=".6" />))}
            {[0, 1, 2, 3].map((i) => (<ellipse key={`r${i}`} cx={49 + i * 0.5} cy={36 + i * 4.6} rx="3" ry="2.6" fill={`url(#${g3})`} stroke={hairLo} strokeWidth=".6" />))}
          </g>
        )}
        {hair === "ponytail" && <ellipse cx="43.4" cy="13.4" rx="2.4" ry="2" fill={accent} />}
        {hair === "bun" && <rect x="27.6" y="9.4" width="8.8" height="2.4" rx="1.2" fill={accent} />}

        {/* eyebrows */}
        <path d={fem ? "M22.8 25.2C24.8 23.4 28 23.2 30 24.4L29.8 25.4C27.8 24.8 25 25 23 26.4Z" : "M22.2 25.4C24.4 22.8 28.6 22.8 30.6 24.4L30.4 26C28.2 24.8 25 24.8 22.6 26.8Z"} fill={hairColor} opacity={fem ? ".8" : ".95"} />
        <path d={fem ? "M41.2 25.2C39.2 23.4 36 23.2 34 24.4L34.2 25.4C36.2 24.8 39 25 41 26.4Z" : "M41.8 25.4C39.6 22.8 35.4 22.8 33.4 24.4L33.6 26C35.8 24.8 39 24.8 41.4 26.8Z"} fill={hairColor} opacity=".95" />
        {/* eyes */}
        {acc !== "shades" && (
          <g>
            {[[26.4, 1], [37.6, -1]].map(([cx, dir]) => (
              <g key={cx}>
                <ellipse cx={cx} cy="28.8" rx="2.8" ry="1.8" fill="#f4f1ec" />
                <circle cx={cx} cy="28.8" r="1.55" fill={iris} />
                <circle cx={cx} cy="28.8" r=".78" fill="#0b0b0d" />
                <circle cx={Number(cx) + dir * -0.55} cy="28.2" r=".48" fill="#fff" />
                <path d={`M${Number(cx) - 3} 28.6C${Number(cx) - 1.8} 26.6 ${Number(cx) + 1.8} 26.6 ${Number(cx) + 3} 28.6`} fill="none" stroke={fem ? "#0b0b0d" : skinDeep} strokeWidth={fem ? 1.25 : 1} strokeLinecap="round" />
                {fem && <path d={`M${Number(cx) + dir * 2.8} 28.4L${Number(cx) + dir * 3.9} 27.4`} stroke="#0b0b0d" strokeWidth=".9" strokeLinecap="round" />}
                <path d={`M${Number(cx) - 2.4} 30.8C${Number(cx) - 1} 31.5 ${Number(cx) + 1} 31.5 ${Number(cx) + 2.4} 30.8`} fill="none" stroke={skinDeep} strokeWidth=".5" opacity=".5" />
              </g>
            ))}
          </g>
        )}
        {/* nose, cheeks, mouth */}
        <path d="M32 27.6C31.6 30.8 30.8 32.8 29.6 34C30.8 35.2 33.2 35.2 34.4 34C33.2 32.8 32.4 30.8 32 27.6" fill="none" stroke={skinDeep} strokeWidth=".8" strokeLinecap="round" strokeLinejoin="round" opacity=".6" />
        <path d="M31.4 28L31.2 32.6" stroke="#ffffff" strokeWidth=".9" strokeLinecap="round" opacity=".22" />
        <ellipse cx="24" cy="34.4" rx="3.2" ry="2.2" fill={fem ? "#f472b6" : "#e11d48"} opacity={fem ? ".2" : ".1"} />
        <ellipse cx="40" cy="34.4" rx="3.2" ry="2.2" fill={fem ? "#f472b6" : "#e11d48"} opacity={fem ? ".2" : ".1"} />
        <path d="M27.8 38.4C29.4 37.2 30.9 37.4 32 37.9C33.1 37.4 34.6 37.2 36.2 38.4C34.6 39.2 33.1 39.4 32 39.4C30.9 39.4 29.4 39.2 27.8 38.4Z" fill={lip} />
        <path d="M28.4 38.8C30 41 34 41 35.6 38.8C34.4 39.8 33.2 40 32 40C30.8 40 29.6 39.8 28.4 38.8Z" fill={mixHex(lip, "#ffffff", 0.16)} />
        <path d="M27.6 38.3Q32 39.6 36.4 38.3" fill="none" stroke={skinDeep} strokeWidth=".5" opacity=".6" />

        {/* accessories */}
        {acc === "headband" && (
          <g>
            <path d="M18.6 22.4C26 19.4 38 19.4 45.4 22.4L45.6 26.2C38 23.4 26 23.4 18.4 26.2Z" fill={accent} />
            <path d="M19 23.2C26 20.6 38 20.6 45 23.2" fill="none" stroke="#fff" strokeWidth=".7" opacity=".45" />
          </g>
        )}
        {acc === "shades" && (
          <g>
            <path d="M20.4 27C20.4 25.8 21.4 25.4 22.6 25.4L29 25.4C30.2 25.4 30.8 26.2 30.8 27.4C30.8 30.6 28.6 32.2 25.6 32.2C22.6 32.2 20.4 30.4 20.4 27Z" fill={`url(#${g6})`} />
            <path d="M33.2 27.4C33.2 26.2 33.8 25.4 35 25.4L41.4 25.4C42.6 25.4 43.6 25.8 43.6 27C43.6 30.4 41.4 32.2 38.4 32.2C35.4 32.2 33.2 30.6 33.2 27.4Z" fill={`url(#${g6})`} />
            <path d="M30.8 27H33.2" stroke="#111827" strokeWidth="1.1" />
            <path d="M22 27.2L26 27M35 27.2L39 27" stroke={accent} strokeWidth="1.1" strokeLinecap="round" opacity=".85" />
          </g>
        )}
        {acc === "headphones" && (
          <g>
            <path d="M18 29C16 6.6 48 6.6 46 29" fill="none" stroke={`url(#${g6})`} strokeWidth="3.2" strokeLinecap="round" />
            <rect x="13.4" y="25" width="6.4" height="12" rx="3.2" fill={`url(#${g6})`} /><rect x="14.4" y="27" width="4.2" height="8" rx="2.1" fill={accent} />
            <rect x="44.2" y="25" width="6.4" height="12" rx="3.2" fill={`url(#${g6})`} /><rect x="45.4" y="27" width="4.2" height="8" rx="2.1" fill={accent} />
          </g>
        )}
        {acc === "cap" && (
          <g>
            <path d="M18.4 24C17.6 11.6 25 7.6 32.6 8C40.4 7.6 47.4 11.6 46.6 24Z" fill={accent} />
            <path d="M18.6 22.6C25 21 40 21 46.4 22.6L46.6 24.4C40 22.8 25 22.8 18.4 24.4Z" fill="#000" opacity=".22" />
            <path d="M14.4 24.6C22 21.2 42 21.2 49.6 24.6C48.6 27.4 15.4 27.4 14.4 24.6Z" fill={mixHex(accent, "#000000", 0.18)} />
            <path d="M24 13.4C27 10.6 35 10.4 40 13" fill="none" stroke="#fff" strokeWidth=".9" strokeLinecap="round" opacity=".4" />
          </g>
        )}
      </g>
    </svg>
  );
}

export function MemberAvatarCoin({
  avatarId = "m-aesthetic",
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

  if (option.athlete && ATHLETE_PHOTOS[avatarId]) {
    return (
      <motion.span
        animate={shouldAnimate ? { y: [0, -1, 0], boxShadow: [`0 0 6px ${option.accentHex}55`, `0 0 14px ${option.accentHex}90`, `0 0 6px ${option.accentHex}55`] } : undefined}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        className={cn("relative inline-block shrink-0 overflow-hidden rounded-full border-[1.5px] border-white/70", sizeCls, className)}
      >
        <img src={ATHLETE_PHOTOS[avatarId]} alt={option.label} className="h-full w-full object-cover" draggable={false} />
      </motion.span>
    );
  }

  if (option.athlete) {
    return (
      <motion.span
        animate={shouldAnimate ? { y: [0, -1, 0], boxShadow: [`0 0 6px ${option.accentHex}55`, `0 0 14px ${option.accentHex}90`, `0 0 6px ${option.accentHex}55`] } : undefined}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        className={cn("relative inline-block shrink-0 overflow-hidden rounded-full border-[1.5px] border-white/70", sizeCls, className)}
        style={{ background: `radial-gradient(circle at 50% 26%, ${option.accentHex} 0%, ${option.accentHex}88 34%, #0e1116 82%)` }}
      >
        <AthleteFigure spec={option.athlete} uid={`ath-${avatarId}-${size}`} />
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

  const [filter, setFilter] = useState<"all" | "men" | "women" | "classic">("all");
  const groupOf = (item: MemberAvatarOption) => item.group ?? "classic";
  const shown = MEMBER_AVATARS.filter((item) => filter === "all" || groupOf(item) === filter);
  const optionsList: MemberAvatarOption[] = draftPhoto
    ? [
        {
          id: "custom",
          label: "Your Photo",
          tagline: "Uploaded",
          accentHex: "#c5f135",
        },
        ...shown,
      ]
    : shown;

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

            <div role="tablist" aria-label="Avatar style" className="flex gap-1.5">
              {(["all", "men", "women", "classic"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  role="tab"
                  aria-selected={filter === f}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "flex-1 rounded-full border px-2 py-1.5 text-[10.5px] font-extrabold capitalize transition active:scale-95",
                    filter === f ? "border-[#c5f135] bg-[#c5f135] text-[#111317]" : "border-white/12 bg-white/[0.05] text-white/70"
                  )}
                >
                  {f}
                </button>
              ))}
            </div>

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
