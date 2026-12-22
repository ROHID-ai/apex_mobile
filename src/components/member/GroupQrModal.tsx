"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, QrCode, ScanLine, Share2, Users, X } from "lucide-react";
import type { ChatThread } from "@/data/memberData";
import { cn } from "@/lib/cn";

function hashCode(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function isFinderCell(r: number, c: number, size: number) {
  const inTopLeft = r < 7 && c < 7;
  const inTopRight = r < 7 && c >= size - 7;
  const inBottomLeft = r >= size - 7 && c < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

function isQuietSeparator(r: number, c: number, size: number) {
  const nearTL = r < 8 && c < 8 && !isFinderCell(r, c, size);
  const nearTR = r < 8 && c >= size - 8 && !isFinderCell(r, c, size);
  const nearBL = r >= size - 8 && c < 8 && !isFinderCell(r, c, size);
  return nearTL || nearTR || nearBL;
}

export function ApexStylizedQrCode({
  value,
  badgeText,
  accentHex = "#0f172a",
  sizePx = 176,
}: {
  value: string;
  badgeText: string;
  accentHex?: string;
  sizePx?: number;
}) {
  const gridSize = 25;

  const cells = useMemo(() => {
    let seed = hashCode(value);
    const list: Array<{ r: number; c: number }> = [];
    for (let r = 0; r < gridSize; r += 1) {
      for (let c = 0; c < gridSize; c += 1) {
        if (isFinderCell(r, c, gridSize) || isQuietSeparator(r, c, gridSize)) continue;
        // Center brand cutout (5x5)
        if (r >= 10 && r <= 14 && c >= 10 && c <= 14) continue;
        // Timing strips
        if (r === 6 || c === 6) {
          if ((r + c) % 2 === 0) list.push({ r, c });
          continue;
        }
        // Deterministic pseudo-random module fill
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        if ((seed & 0xff) < 138) {
          list.push({ r, c });
        }
      }
    }
    return list;
  }, [value]);

  const finderCoords = [
    { x: 0, y: 0 },
    { x: gridSize - 7, y: 0 },
    { x: 0, y: gridSize - 7 },
  ];

  return (
    <div
      className="relative inline-flex items-center justify-center rounded-[22px] bg-white p-3.5 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.28)] ring-1 ring-black/[0.06]"
      style={{ width: sizePx + 28, height: sizePx + 28 }}
    >
      <svg
        viewBox={`0 0 ${gridSize} ${gridSize}`}
        width={sizePx}
        height={sizePx}
        className="block"
        role="img"
        aria-label={`QR code for ${value}`}
      >
        {finderCoords.map((pos, idx) => (
          <g key={idx} transform={`translate(${pos.x}, ${pos.y})`}>
            <rect width={7} height={7} rx={1.6} fill="#111317" />
            <rect x={1} y={1} width={5} height={5} rx={1} fill="#ffffff" />
            <rect x={2} y={2} width={3} height={3} rx={0.6} fill={accentHex} />
          </g>
        ))}

        {cells.map((cell) => (
          <rect
            key={`${cell.r}-${cell.c}`}
            x={cell.c + 0.08}
            y={cell.r + 0.08}
            width={0.84}
            height={0.84}
            rx={0.28}
            fill="#111317"
          />
        ))}
      </svg>

      {/* Instagram / Telegram style center badge */}
      <div
        className="absolute grid h-9 w-9 place-items-center rounded-xl border-2 border-white text-[11px] font-black text-white shadow-md"
        style={{ background: accentHex }}
      >
        {badgeText}
      </div>
    </div>
  );
}

export default function GroupQrModal({
  open,
  initialMode,
  shareGroup,
  allGroups,
  onClose,
  onJoinGroup,
  onShareQrToChat,
  onToast,
}: {
  open: boolean;
  initialMode: "join" | "share";
  shareGroup: ChatThread | null;
  allGroups: ChatThread[];
  onClose: () => void;
  onJoinGroup: (group: ChatThread) => void;
  onShareQrToChat?: (group: ChatThread) => void;
  onToast: (msg: string) => void;
}) {
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const [mode, setMode] = useState<"join" | "share">(initialMode);
  const [selectedShareId, setSelectedShareId] = useState<string>(shareGroup?.id ?? "");
  const [codeInput, setCodeInput] = useState("");
  const [scanningId, setScanningId] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setPortalRoot(document.getElementById("member-overlay-root"));
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      setMode(initialMode);
      if (shareGroup) {
        setSelectedShareId(shareGroup.id);
      } else {
        const firstJoined = allGroups.find((g) => g.joined);
        if (firstJoined) setSelectedShareId(firstJoined.id);
      }
      setScanningId(null);
      setCodeInput("");
    }, 0);
    return () => window.clearTimeout(id);
  }, [open, initialMode, shareGroup, allGroups]);

  const joinedGroups = useMemo(() => allGroups.filter((g) => g.joined), [allGroups]);
  const activeShareGroup =
    allGroups.find((g) => g.id === selectedShareId) ?? shareGroup ?? joinedGroups[0] ?? allGroups[0];

  const triggerJoinWithScan = (group: ChatThread) => {
    if (scanningId) return;
    setScanningId(group.id);
    window.setTimeout(() => {
      setScanningId(null);
      onJoinGroup(group);
    }, 620);
  };

  const handleJoinByCode = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = codeInput.trim().toUpperCase();
    if (!normalized) return;
    const matched = allGroups.find(
      (g) =>
        (g.inviteCode && g.inviteCode.toUpperCase() === normalized) ||
        g.handle.toLowerCase() === codeInput.trim().toLowerCase()
    );
    if (!matched) {
      onToast("Invalid QR code — try APX-GRP-6AM18 or APX-GRP-PR31");
      return;
    }
    triggerJoinWithScan(matched);
  };

  const handleCopyInvite = (group: ChatThread) => {
    const code = group.inviteCode ?? "APX-GRP-JOIN";
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(`https://apexfit.in/join/${code}`).catch(() => {});
    }
    setCopiedCode(code);
    onToast(`Copied QR link (${code})`);
    window.setTimeout(() => setCopiedCode(null), 1800);
  };

  if (!portalRoot) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="group-qr-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-[72] flex flex-col justify-end bg-black/55 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 34, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 34, opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88%] overflow-y-auto rounded-t-[30px] border-t border-white/20 bg-[#f6f7f9] px-4 pt-3 pb-7 text-[#111317] shadow-2xl dark:border-white/10 dark:bg-[#121419] dark:text-white"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-black/15 dark:bg-white/20" />

            {/* Header + Segmented IG/TG Toggle */}
            <div className="mb-3.5 flex items-center justify-between gap-2">
              <div className="inline-flex rounded-full bg-black/[0.06] p-1 dark:bg-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setMode("join")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-bold transition",
                    mode === "join"
                      ? "bg-[#111317] text-white shadow-xs dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
                      : "text-black/60 dark:text-white/60"
                  )}
                >
                  <ScanLine className="h-3.5 w-3.5" />
                  Join via QR
                </button>
                <button
                  type="button"
                  onClick={() => setMode("share")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] font-bold transition",
                    mode === "share"
                      ? "bg-[#111317] text-white shadow-xs dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
                      : "text-black/60 dark:text-white/60"
                  )}
                >
                  <QrCode className="h-3.5 w-3.5" />
                  Group QR Code
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close group QR sheet"
                className="grid h-8 w-8 place-items-center rounded-full bg-black/[0.06] text-black/70 transition active:scale-95 dark:bg-white/10 dark:text-white/80"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {mode === "join" ? (
              <div className="space-y-3.5">
                {/* Camera QR Viewfinder */}
                <div className="relative overflow-hidden rounded-[24px] bg-[#0d1016] p-4 text-white shadow-lg">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-white/70">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[#22c55e]" />
                      {scanningId ? "QR detected — joining…" : "Point at Gym Group QR Poster"}
                    </span>
                    <span className="font-mono text-[10px] text-white/50">APEX QR</span>
                  </div>

                  <div className="relative mx-auto my-3.5 grid h-36 w-36 place-items-center rounded-2xl border border-white/15 bg-white/[0.03]">
                    {/* Corner brackets */}
                    <span className="absolute top-0 left-0 h-5 w-5 rounded-tl-xl border-t-2 border-l-2 border-[rgb(var(--apex-primary))]" />
                    <span className="absolute top-0 right-0 h-5 w-5 rounded-tr-xl border-t-2 border-r-2 border-[rgb(var(--apex-primary))]" />
                    <span className="absolute bottom-0 left-0 h-5 w-5 rounded-bl-xl border-b-2 border-l-2 border-[rgb(var(--apex-primary))]" />
                    <span className="absolute right-0 bottom-0 h-5 w-5 rounded-br-xl border-r-2 border-b-2 border-[rgb(var(--apex-primary))]" />

                    <QrCode className="h-20 w-20 text-white/25" strokeWidth={1.3} />

                    <motion.div
                      animate={{ y: [-52, 52, -52] }}
                      transition={{ duration: 2.3, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute inset-x-3 h-[2px] rounded-full bg-[rgb(var(--apex-primary))] shadow-[0_0_12px_rgb(var(--apex-primary))]"
                    />
                  </div>

                  {/* Manual Invite Code Form */}
                  <form onSubmit={handleJoinByCode} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                      placeholder="Enter QR code (e.g. APX-GRP-6AM18)"
                      className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-[12px] font-medium text-white outline-none placeholder:text-white/45 focus:border-[rgb(var(--apex-primary))]"
                    />
                    <button
                      type="submit"
                      disabled={!codeInput.trim() || !!scanningId}
                      className="shrink-0 rounded-xl bg-[rgb(var(--apex-primary))] px-3.5 py-2 text-[12px] font-extrabold text-[rgb(var(--apex-on-primary))] transition active:scale-95 disabled:opacity-45"
                    >
                      Join
                    </button>
                  </form>
                </div>

                {/* Existing Groups Ready to Scan & Join */}
                <div>
                  <p className="mb-2 px-1 text-[11px] font-bold tracking-wider text-black/50 uppercase dark:text-white/50">
                    Existing Gym Groups (Tap QR to Join)
                  </p>
                  <div className="space-y-2">
                    {allGroups.map((group) => {
                      const isScanning = scanningId === group.id;
                      return (
                        <div
                          key={group.id}
                          className="flex items-center justify-between gap-2.5 rounded-2xl border border-black/[0.06] bg-white p-2.5 shadow-2xs dark:border-white/10 dark:bg-white/[0.05]"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <div
                              className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-xs font-extrabold text-white"
                              style={{ background: group.avatarTone }}
                            >
                              {group.avatarInitials}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <p className="m-0 truncate text-[13px] font-extrabold">{group.name}</p>
                                {group.joined && (
                                  <span className="rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 dark:text-emerald-300">
                                    Joined
                                  </span>
                                )}
                              </div>
                              <p className="m-0 truncate text-[11px] text-black/55 dark:text-white/55">
                                {group.membersCount ?? 12} members · {group.inviteCode}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => triggerJoinWithScan(group)}
                            disabled={!!scanningId}
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11.5px] font-extrabold transition active:scale-95",
                              group.joined
                                ? "bg-black/[0.06] text-black dark:bg-white/10 dark:text-white"
                                : "bg-[rgb(var(--apex-primary))] text-[rgb(var(--apex-on-primary))] shadow-xs"
                            )}
                          >
                            <QrCode className="h-3.5 w-3.5" />
                            {isScanning ? "Scanning…" : group.joined ? "Open" : "Scan & Join"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : activeShareGroup ? (
              <div className="space-y-3.5">
                {/* Group Switcher Chips */}
                {allGroups.length > 1 && (
                  <div className="flex gap-1.5 overflow-x-auto pb-1">
                    {allGroups.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setSelectedShareId(g.id)}
                        className={cn(
                          "shrink-0 rounded-full px-3 py-1.5 text-[11.5px] font-bold transition",
                          activeShareGroup.id === g.id
                            ? "bg-[#111317] text-white dark:bg-white dark:text-[#111317]"
                            : "bg-black/[0.06] text-black/65 dark:bg-white/10 dark:text-white/65"
                        )}
                      >
                        {g.name}
                      </button>
                    ))}
                  </div>
                )}

                {/* Instagram + Telegram Styled QR Invite Card */}
                <div
                  className="flex flex-col items-center rounded-[26px] border border-black/[0.06] bg-white p-5 text-center shadow-sm dark:border-white/10 dark:bg-[#191c24]"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 15% 10%, rgba(0,68,255,0.08), transparent 45%), radial-gradient(circle at 85% 90%, rgb(var(--apex-primary) / 0.14), transparent 50%)",
                  }}
                >
                  <div className="mb-3 flex items-center gap-2">
                    <span
                      className="grid h-7 w-7 place-items-center rounded-xl text-[10px] font-black text-white"
                      style={{ background: activeShareGroup.avatarTone }}
                    >
                      {activeShareGroup.avatarInitials}
                    </span>
                    <div className="text-left">
                      <p className="m-0 text-[14px] leading-tight font-extrabold">
                        {activeShareGroup.name}
                      </p>
                      <p className="m-0 text-[11px] font-semibold text-black/50 dark:text-white/55">
                        {activeShareGroup.handle} · {activeShareGroup.membersCount ?? 18} members
                      </p>
                    </div>
                  </div>

                  <ApexStylizedQrCode
                    value={`apex://join/${activeShareGroup.inviteCode ?? activeShareGroup.id}`}
                    badgeText={activeShareGroup.avatarInitials}
                    accentHex={activeShareGroup.avatarTone}
                    sizePx={164}
                  />

                  <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-black/[0.05] px-3 py-1 text-[11px] font-bold text-black/70 dark:bg-white/10 dark:text-white/80">
                    <Users className="h-3.5 w-3.5" />
                    <span>Invite Code: {activeShareGroup.inviteCode}</span>
                  </div>

                  <p className="mt-2 mb-0 text-[11px] text-black/50 dark:text-white/50">
                    Friends can scan this QR code in Messages to join the group instantly.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopyInvite(activeShareGroup)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-black/[0.08] bg-white py-2.5 text-[12.5px] font-bold shadow-2xs transition active:scale-95 dark:border-white/15 dark:bg-white/10"
                  >
                    {copiedCode === activeShareGroup.inviteCode ? (
                      <Check className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                    Copy Invite
                  </button>

                  {activeShareGroup.joined ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (onShareQrToChat) onShareQrToChat(activeShareGroup);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[rgb(var(--apex-primary))] py-2.5 text-[12.5px] font-extrabold text-[rgb(var(--apex-on-primary))] shadow-xs transition active:scale-95"
                    >
                      <Share2 className="h-4 w-4" />
                      Send QR to Chat
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => triggerJoinWithScan(activeShareGroup)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[rgb(var(--apex-primary))] py-2.5 text-[12.5px] font-extrabold text-[rgb(var(--apex-on-primary))] shadow-xs transition active:scale-95"
                    >
                      <ScanLine className="h-4 w-4" />
                      Join Group Now
                    </button>
                  )}
                </div>
              </div>
            ) : null}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    portalRoot
  );
}
