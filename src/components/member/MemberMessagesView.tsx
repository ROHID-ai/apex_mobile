"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  CheckCheck,
  CornerUpLeft,
  Heart,
  Pin,
  Plus,
  QrCode,
  Radio,
  Search,
  Send,
  Users,
  X,
} from "lucide-react";
import type { ChatMessage, ChatReplyRef, ChatThread } from "@/data/memberData";
import { ApexStylizedQrCode } from "@/components/member/GroupQrModal";
import { cn } from "@/lib/cn";

type FolderTab = "all" | "dm" | "group";

const SENDER_COLORS = [
  "text-[#2563eb] dark:text-[#60a5fa]",
  "text-[#7c3aed] dark:text-[#c084fc]",
  "text-[#db2777] dark:text-[#f472b6]",
  "text-[#0d9488] dark:text-[#2dd4bf]",
  "text-[#ea580c] dark:text-[#fb923c]",
];

function getSenderNameColor(name: string) {
  let sum = 0;
  for (let i = 0; i < name.length; i += 1) sum += name.charCodeAt(i);
  return SENDER_COLORS[sum % SENDER_COLORS.length];
}

export default function MemberMessagesView({
  threads,
  activeThreadId,
  typingThreadId,
  memberName,
  onSelectThread,
  onSendMessage,
  onReceiveDemoMessage,
  onToggleLike,
  onSetReaction,
  onOpenJoinQr,
  onOpenGroupQr,
}: {
  threads: ChatThread[];
  activeThreadId: string | null;
  typingThreadId: string | null;
  memberName: string;
  onSelectThread: (threadId: string | null) => void;
  onSendMessage: (threadId: string, text: string, replyTo?: ChatReplyRef) => void;
  onReceiveDemoMessage: (threadId: string) => void;
  onToggleLike: (threadId: string, messageId: string) => void;
  onSetReaction: (threadId: string, messageId: string, emoji: string) => void;
  onOpenJoinQr: () => void;
  onOpenGroupQr: (group: ChatThread) => void;
}) {
  const [search, setSearch] = useState("");
  const [folder, setFolder] = useState<FolderTab>("all");
  const [draft, setDraft] = useState("");
  const [replyTarget, setReplyTarget] = useState<ChatReplyRef | null>(null);
  const [focusedMsgId, setFocusedMsgId] = useState<string | null>(null);
  const [showAttachTray, setShowAttachTray] = useState(false);

  const threadEndRef = useRef<HTMLDivElement>(null);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId && t.joined) ?? null,
    [threads, activeThreadId]
  );

  const joinedThreads = useMemo(() => threads.filter((t) => t.joined), [threads]);

  const unreadCounts = useMemo(() => {
    const dm = joinedThreads
      .filter((t) => t.kind === "dm")
      .reduce((acc, t) => acc + t.unreadCount, 0);
    const group = joinedThreads
      .filter((t) => t.kind === "group")
      .reduce((acc, t) => acc + t.unreadCount, 0);
    return { all: dm + group, dm, group };
  }, [joinedThreads]);

  const filteredThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return joinedThreads
      .filter((t) => (folder === "all" ? true : t.kind === folder))
      .filter((t) => {
        if (!q) return true;
        const last = t.messages[t.messages.length - 1]?.text.toLowerCase() ?? "";
        return (
          t.name.toLowerCase().includes(q) ||
          t.handle.toLowerCase().includes(q) ||
          last.includes(q)
        );
      })
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [joinedThreads, folder, search]);

  useEffect(() => {
    if (!activeThread) return;
    const id = window.setTimeout(() => {
      threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 60);
    return () => window.clearTimeout(id);
  }, [activeThread?.id, activeThread?.messages.length, typingThreadId, activeThread]);

  // ── INBOX VIEW (Instagram DM + Telegram Chats List) ─────────────────────────
  if (!activeThread) {
    return (
      <motion.div
        key="messages-inbox"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-1 flex-col gap-3 px-3.5 pt-2 pb-5"
      >
        {/* Search Bar + QR Join Pill */}
        <div className="flex items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border border-black/[0.06] bg-white/85 px-3 py-2 shadow-2xs backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.06]">
            <Search className="h-4 w-4 shrink-0 text-black/40 dark:text-white/40" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search coaches, groups…"
              className="min-w-0 flex-1 border-0 bg-transparent text-[13px] font-medium text-apex-heading outline-none placeholder:text-black/40 dark:placeholder:text-white/40"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="text-black/40 dark:text-white/40"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenJoinQr}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-[#111317] px-3 py-2 text-[12px] font-extrabold text-[rgb(var(--apex-primary))] shadow-xs transition active:scale-95 dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span>Join QR</span>
          </button>
        </div>

        {/* Instagram Notes / Active Coaches & Groups Strip */}
        <div className="-mx-3.5 flex gap-3 overflow-x-auto px-3.5 pt-2 pb-1 [scrollbar-width:none]">
          {/* User's own Note / Scan QR Bubble */}
          <button
            type="button"
            onClick={onOpenJoinQr}
            className="flex w-[64px] shrink-0 flex-col items-center gap-1 text-center transition active:scale-95"
          >
            <div className="relative">
              <div className="absolute -top-2.5 left-1/2 z-10 -translate-x-1/2 rounded-full border border-black/[0.06] bg-white px-2 py-0.5 text-[9px] font-bold whitespace-nowrap text-black shadow-xs dark:border-white/15 dark:bg-[#23262f] dark:text-white">
                Join QR
              </div>
              <div className="grid h-13 w-13 place-items-center rounded-full border border-dashed border-black/25 bg-white/80 text-black dark:border-white/25 dark:bg-white/10 dark:text-white">
                <QrCode className="h-5 w-5" />
              </div>
            </div>
            <span className="w-full truncate text-[10.5px] font-semibold text-apex-muted">
              Scan Group
            </span>
          </button>

          {joinedThreads.map((t) => (
            <button
              key={`note-${t.id}`}
              type="button"
              onClick={() => onSelectThread(t.id)}
              className="flex w-[66px] shrink-0 flex-col items-center gap-1 text-center transition active:scale-95"
            >
              <div className="relative">
                {t.noteText && (
                  <div className="absolute -top-2.5 left-1/2 z-10 max-w-[74px] -translate-x-1/2 truncate rounded-full border border-black/[0.06] bg-white px-1.5 py-0.5 text-[8.5px] font-bold text-black shadow-xs dark:border-white/15 dark:bg-[#23262f] dark:text-white">
                    {t.noteText}
                  </div>
                )}
                {/* IG Story Gradient Ring */}
                <div
                  className="grid h-13 w-13 place-items-center rounded-full p-[2.2px]"
                  style={{
                    background: t.online
                      ? "linear-gradient(135deg, #f59e0b, #ec4899, #6366f1)"
                      : "rgba(120,120,128,0.28)",
                  }}
                >
                  <div
                    className="grid h-full w-full place-items-center rounded-full border-2 border-[#f7f8f9] text-[12px] font-black text-white dark:border-[#111317]"
                    style={{ background: t.avatarTone }}
                  >
                    {t.avatarInitials}
                  </div>
                </div>
                {t.online && (
                  <span className="absolute right-0.5 bottom-0.5 h-3 w-3 rounded-full border-2 border-[#f7f8f9] bg-[#22c55e] dark:border-[#111317]" />
                )}
              </div>
              <span className="w-full truncate text-[10.5px] font-semibold text-apex-heading">
                {t.kind === "dm" ? t.name.replace("Coach ", "").split(" ")[0] : t.name.split(" ")[0]}
              </span>
            </button>
          ))}
        </div>

        {/* Telegram Folder Tabs */}
        <div className="flex items-center gap-1.5 rounded-2xl bg-black/[0.045] p-1 dark:bg-white/[0.06]">
          {(
            [
              { id: "all", label: "All Chats", count: unreadCounts.all },
              { id: "dm", label: "Coaches", count: unreadCounts.dm },
              { id: "group", label: "Groups", count: unreadCounts.group },
            ] as const
          ).map((tab) => {
            const active = folder === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFolder(tab.id)}
                className={cn(
                  "flex flex-1 items-center justify-center gap-1.5 rounded-xl py-1.5 text-[12px] font-extrabold transition",
                  active
                    ? "bg-white text-[#111317] shadow-2xs dark:bg-[#1e222b] dark:text-white"
                    : "text-apex-muted"
                )}
              >
                <span>{tab.label}</span>
                {tab.count > 0 && (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.2 text-[10px] font-black tabular-nums",
                      active
                        ? "bg-[rgb(var(--apex-primary))] text-[rgb(var(--apex-on-primary))]"
                        : "bg-black/10 text-black/65 dark:bg-white/15 dark:text-white/75"
                    )}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Thread Rows */}
        <div className="overflow-hidden rounded-[24px] border border-black/[0.05] bg-white/85 shadow-[0_1px_0_rgba(255,255,255,0.95)_inset,0_10px_24px_-8px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
          {filteredThreads.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <p className="m-0 text-[13px] font-bold text-apex-heading">No matching chats</p>
              <p className="mt-1 mb-0 text-[11.5px] text-apex-muted">
                Try another search or join a gym group via QR code.
              </p>
            </div>
          ) : (
            filteredThreads.map((thread, idx) => {
              const lastMsg = thread.messages[thread.messages.length - 1];
              const isTyping = typingThreadId === thread.id;
              const isOut = lastMsg?.sender === "member";
              return (
                <div
                  key={thread.id}
                  className={cn(
                    "flex items-center gap-3 px-3.5 py-3 transition hover:bg-black/[0.02] dark:hover:bg-white/[0.03]",
                    idx > 0 && "border-t border-black/[0.05] dark:border-white/[0.07]"
                  )}
                >
                  {/* Clickable main thread area */}
                  <button
                    type="button"
                    onClick={() => onSelectThread(thread.id)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left active:opacity-80"
                  >
                    <div className="relative shrink-0">
                      <div
                        className={cn(
                          "grid h-12 w-12 place-items-center text-[13px] font-black text-white shadow-xs",
                          thread.kind === "group" ? "rounded-[16px]" : "rounded-full"
                        )}
                        style={{ background: thread.avatarTone }}
                      >
                        {thread.avatarInitials}
                      </div>
                      {thread.online && (
                        <span className="absolute -right-0.5 -bottom-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#22c55e] dark:border-[#181a20]" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-1">
                          {thread.kind === "group" && (
                            <Users className="h-3.5 w-3.5 shrink-0 text-apex-muted" />
                          )}
                          <p className="m-0 truncate text-[13.5px] font-extrabold tracking-tight text-apex-heading">
                            {thread.name}
                          </p>
                          {thread.verified && (
                            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#0ea5e9]" />
                          )}
                          {thread.pinned && (
                            <Pin className="h-3 w-3 shrink-0 rotate-45 text-apex-muted/70" />
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-1 text-[10.5px] font-semibold text-apex-muted tabular-nums">
                          {isOut && (
                            <CheckCheck className="h-3.5 w-3.5 text-[#3f6212] dark:text-apex-primary" />
                          )}
                          <span>{lastMsg?.time ?? ""}</span>
                        </div>
                      </div>

                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p
                          className={cn(
                            "m-0 truncate text-[12px]",
                            isTyping
                              ? "font-bold text-[#16a34a] dark:text-[#4ade80]"
                              : thread.unreadCount > 0
                                ? "font-bold text-apex-heading"
                                : "font-medium text-apex-muted"
                          )}
                        >
                          {isTyping
                            ? "typing…"
                            : lastMsg
                              ? thread.kind === "group" && lastMsg.sender !== "system"
                                ? `${lastMsg.sender === "member" ? "You" : lastMsg.senderName.split(" ")[0]}: ${lastMsg.text}`
                                : lastMsg.text
                              : thread.subtitle}
                        </p>

                        {thread.unreadCount > 0 && (
                          <span className="grid h-5 min-w-[20px] shrink-0 place-items-center rounded-full bg-[rgb(var(--apex-primary))] px-1.5 text-[10.5px] font-black text-[rgb(var(--apex-on-primary))] tabular-nums">
                            {thread.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>

                  {/* Quick Group QR Code Button */}
                  {thread.kind === "group" && (
                    <button
                      type="button"
                      onClick={() => onOpenGroupQr(thread)}
                      aria-label={`Show QR code for ${thread.name}`}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-black/[0.045] text-apex-heading transition hover:bg-black/[0.08] active:scale-95 dark:bg-white/[0.08] dark:hover:bg-white/15"
                    >
                      <QrCode className="h-4 w-4" />
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </motion.div>
    );
  }

  // ── ACTIVE CONVERSATION THREAD (Instagram + Telegram) ───────────────────────
  const isGroup = activeThread.kind === "group";
  const isTypingHere = typingThreadId === activeThread.id;

  const submitDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSendMessage(activeThread.id, text, replyTarget ?? undefined);
    setDraft("");
    setReplyTarget(null);
    setFocusedMsgId(null);
    setShowAttachTray(false);
  };

  const quickSendChip = (text: string) => {
    onSendMessage(activeThread.id, text, replyTarget ?? undefined);
    setReplyTarget(null);
  };

  const handleBubbleTap = (msg: ChatMessage) => {
    if (msg.sender === "system") return;
    setFocusedMsgId((prev) => (prev === msg.id ? null : msg.id));
  };

  const quickChips = isGroup
    ? [
        "On my way to the gym floor!",
        "Anyone free for a bench spot?",
        "Just logged my set 💪",
      ]
    : [
        "Completed today's sets!",
        "Can we bump weights by 2.5kg?",
        "Ready for check-in!",
      ];

  return (
    <motion.div
      key={`thread-${activeThread.id}`}
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.18 }}
      className="flex flex-1 flex-col px-3.5 pt-1.5 pb-4"
    >
      {/* Compact Group QR Strip / Coach Status Bar */}
      {isGroup && (
        <div className="mb-2 flex items-center justify-between gap-2 rounded-2xl border border-black/[0.05] bg-white/80 px-3 py-2 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="grid h-7 w-7 shrink-0 place-items-center rounded-xl text-[10px] font-black text-white"
              style={{ background: activeThread.avatarTone }}
            >
              {activeThread.avatarInitials}
            </span>
            <div className="min-w-0">
              <p className="m-0 truncate text-[11.5px] font-extrabold text-apex-heading">
                {activeThread.membersCount} members · {activeThread.onlineCount} active
              </p>
              <p className="m-0 truncate text-[10px] font-medium text-apex-muted">
                Group QR: {activeThread.inviteCode}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenGroupQr(activeThread)}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#111317] px-2.5 py-1 text-[10.5px] font-extrabold text-[rgb(var(--apex-primary))] transition active:scale-95 dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
          >
            <QrCode className="h-3 w-3" />
            Group QR
          </button>
        </div>
      )}

      {/* Telegram / Instagram Message Canvas */}
      <div
        className="flex flex-1 flex-col gap-2.5 rounded-[24px] border border-black/[0.05] bg-white/85 p-3 shadow-[0_1px_0_rgba(255,255,255,0.95)_inset,0_10px_24px_-8px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 82% 12%, rgb(var(--apex-primary) / 0.1), transparent 46%), radial-gradient(circle at 15% 88%, rgba(59, 130, 246, 0.06), transparent 48%)",
        }}
      >
        <div className="mx-auto mb-0.5 rounded-full bg-black/[0.045] px-2.5 py-0.5 text-[10px] font-semibold text-apex-muted dark:bg-white/10">
          Today · Encrypted Club Chat
        </div>

        {activeThread.messages.map((m) => {
          if (m.sender === "system") {
            return (
              <div
                key={m.id}
                className="mx-auto my-0.5 rounded-full bg-black/[0.055] px-3 py-1 text-center text-[10.5px] font-semibold text-apex-muted dark:bg-white/10"
              >
                {m.text}
              </div>
            );
          }

          const isMe = m.sender === "member";
          const isFocused = focusedMsgId === m.id;

          return (
            <div
              key={m.id}
              className={cn(
                "flex max-w-[85%] flex-col gap-0.5",
                isMe ? "self-end items-end" : "self-start items-start"
              )}
            >
              {/* Quick Reaction Bar (Instagram / Telegram Tap Action) */}
              <AnimatePresence>
                {isFocused && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 4 }}
                    className="mb-1 inline-flex items-center gap-1 rounded-full border border-black/[0.07] bg-white px-2 py-1 shadow-md dark:border-white/15 dark:bg-[#1e222b]"
                  >
                    {["❤️", "🔥", "💪", "👏"].map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => {
                          onSetReaction(activeThread.id, m.id, emoji);
                          setFocusedMsgId(null);
                        }}
                        className="grid h-6 w-6 place-items-center rounded-full text-[13px] transition hover:bg-black/5 active:scale-90 dark:hover:bg-white/10"
                      >
                        {emoji}
                      </button>
                    ))}
                    <span className="mx-0.5 h-3.5 w-[1px] bg-black/10 dark:bg-white/15" />
                    <button
                      type="button"
                      onClick={() => {
                        setReplyTarget({
                          id: m.id,
                          senderName: m.senderName,
                          text: m.text,
                        });
                        setFocusedMsgId(null);
                      }}
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-bold text-apex-heading hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <CornerUpLeft className="h-3 w-3" />
                      Reply
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className={cn("flex items-end gap-1.5", isMe && "flex-row-reverse")}>
                {/* Group incoming avatar */}
                {!isMe && isGroup && (
                  <div
                    className="mb-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#1f2937] text-[9px] font-black text-white"
                    title={m.senderName}
                  >
                    {m.senderInitials ?? m.senderName.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div
                  onClick={() => handleBubbleTap(m)}
                  onDoubleClick={() => onToggleLike(activeThread.id, m.id)}
                  className={cn(
                    "relative cursor-pointer rounded-[18px] px-3 py-2 text-[13px] leading-relaxed shadow-2xs select-none transition active:scale-[0.99]",
                    isMe
                      ? "rounded-br-[5px] bg-[rgb(var(--apex-primary))] font-medium text-[rgb(var(--apex-on-primary))]"
                      : "rounded-bl-[5px] bg-[#f1f3f5] text-apex-heading dark:bg-white/10"
                  )}
                >
                  {/* Group Sender Label */}
                  {!isMe && isGroup && (
                    <p
                      className={cn(
                        "m-0 mb-0.5 text-[10.5px] font-extrabold",
                        getSenderNameColor(m.senderName)
                      )}
                    >
                      {m.senderName}
                    </p>
                  )}

                  {/* Quoted Reply Block */}
                  {m.replyTo && (
                    <div
                      className={cn(
                        "mb-1.5 rounded-lg border-l-2 px-2 py-1 text-[11px]",
                        isMe
                          ? "border-black/40 bg-black/10 text-black/80"
                          : "border-[rgb(var(--apex-primary))] bg-black/[0.045] text-apex-muted dark:bg-white/10"
                      )}
                    >
                      <p className="m-0 font-bold">{m.replyTo.senderName}</p>
                      <p className="m-0 line-clamp-1 opacity-85">{m.replyTo.text}</p>
                    </div>
                  )}

                  {/* Inline QR Invite Pass inside message bubble */}
                  {m.qrInvite ? (
                    <div className="space-y-2 py-0.5">
                      <p className="m-0 text-[12px] font-bold">{m.text}</p>
                      <div className="flex flex-col items-center rounded-2xl bg-white p-2.5 text-center text-[#111317] shadow-xs">
                        <ApexStylizedQrCode
                          value={`apex://join/${m.qrInvite.inviteCode}`}
                          badgeText={m.qrInvite.groupName.slice(0, 2).toUpperCase()}
                          accentHex={activeThread.avatarTone}
                          sizePx={104}
                        />
                        <p className="mt-1.5 mb-0 text-[11px] font-extrabold">
                          {m.qrInvite.groupName}
                        </p>
                        <p className="m-0 text-[9.5px] font-semibold text-black/55">
                          {m.qrInvite.membersCount} members · {m.qrInvite.inviteCode}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <span>{m.text}</span>
                  )}

                  {/* Heart / Emoji Reaction Pill */}
                  {(m.liked || m.reaction) && (
                    <span
                      className={cn(
                        "absolute -bottom-2 inline-flex items-center gap-0.5 rounded-full border border-black/[0.07] bg-white px-1.5 py-0.5 text-[10px] shadow-xs dark:border-white/15 dark:bg-[#1e222b]",
                        isMe ? "left-2" : "right-2"
                      )}
                    >
                      {m.reaction ?? "❤️"}
                    </span>
                  )}
                </div>
              </div>

              <span
                className={cn(
                  "inline-flex items-center gap-1 px-1 text-[9.5px] font-medium text-apex-muted tabular-nums",
                  (m.liked || m.reaction) && "mt-1.5",
                  !isMe && isGroup && "ml-7"
                )}
              >
                {m.time}
                {isMe && (
                  <CheckCheck
                    className="h-3 w-3 text-[#3f6212] dark:text-apex-primary"
                    strokeWidth={2.3}
                  />
                )}
              </span>
            </div>
          );
        })}

        {/* Animated Typing Indicator (Receiving Message Live) */}
        <AnimatePresence>
          {isTypingHere && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              className="flex items-center gap-1.5 self-start rounded-[18px] rounded-bl-[5px] bg-[#f1f3f5] px-3.5 py-2.5 dark:bg-white/10"
            >
              {[0, 1, 2].map((dot) => (
                <motion.span
                  key={dot}
                  animate={{ opacity: [0.35, 1, 0.35], y: [0, -3, 0] }}
                  transition={{
                    duration: 0.75,
                    repeat: Infinity,
                    delay: dot * 0.14,
                  }}
                  className="h-1.5 w-1.5 rounded-full bg-black/50 dark:bg-white/60"
                />
              ))}
              <span className="ml-1 text-[10.5px] font-semibold text-apex-muted">typing</span>
            </motion.div>
          )}
        </AnimatePresence>

        <div ref={threadEndRef} />
      </div>

      {/* Quick Action Strip: Simulate Incoming + Quick Replies */}
      <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none]">
        <button
          type="button"
          onClick={() => onReceiveDemoMessage(activeThread.id)}
          disabled={isTypingHere}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10.5px] font-extrabold text-emerald-700 transition active:scale-95 disabled:opacity-50 dark:text-emerald-300"
        >
          <Radio className="h-3 w-3" />
          Receive msg
        </button>

        {quickChips.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => quickSendChip(chip)}
            className="shrink-0 rounded-full border border-black/[0.06] bg-white/80 px-2.5 py-1 text-[10.5px] font-semibold text-apex-heading transition active:scale-95 dark:border-white/10 dark:bg-white/[0.07]"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Reply Banner */}
      <AnimatePresence>
        {replyTarget && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="mt-2 flex items-center justify-between gap-2 rounded-2xl border border-black/[0.06] bg-white/90 px-3 py-1.5 text-[11.5px] backdrop-blur-xl dark:border-white/10 dark:bg-[#1c1c1e]"
          >
            <div className="min-w-0 border-l-2 border-[rgb(var(--apex-primary))] pl-2">
              <p className="m-0 font-extrabold text-apex-heading">
                Replying to {replyTarget.senderName === memberName ? "yourself" : replyTarget.senderName}
              </p>
              <p className="m-0 truncate text-apex-muted">{replyTarget.text}</p>
            </div>
            <button
              type="button"
              onClick={() => setReplyTarget(null)}
              aria-label="Cancel reply"
              className="grid h-6 w-6 place-items-center rounded-full bg-black/[0.06] dark:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Attach Tray (+ button) */}
      <AnimatePresence>
        {showAttachTray && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="mt-2 flex items-center gap-2 rounded-2xl border border-black/[0.06] bg-white/90 p-2 backdrop-blur-xl dark:border-white/10 dark:bg-[#1c1c1e]"
          >
            <button
              type="button"
              onClick={() => {
                setShowAttachTray(false);
                onOpenJoinQr();
              }}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-black/[0.05] py-2 text-[11px] font-bold text-apex-heading dark:bg-white/10"
            >
              <QrCode className="h-3.5 w-3.5" />
              Join Group QR
            </button>
            {isGroup && (
              <button
                type="button"
                onClick={() => {
                  setShowAttachTray(false);
                  onOpenGroupQr(activeThread);
                }}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[rgb(var(--apex-primary))] py-2 text-[11px] font-extrabold text-[rgb(var(--apex-on-primary))]"
              >
                <QrCode className="h-3.5 w-3.5" />
                Show This Group QR
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instagram + Telegram Floating Pill Composer */}
      <form
        onSubmit={submitDraft}
        className="mt-2 flex items-center gap-1.5 rounded-full border border-black/[0.06] bg-white/90 p-1.5 shadow-[0_1px_0_rgba(255,255,255,0.95)_inset,0_8px_20px_-6px_rgba(15,23,42,0.1)] backdrop-blur-xl dark:border-white/15 dark:bg-[#1c1c1e]/90"
      >
        <button
          type="button"
          onClick={() => setShowAttachTray((v) => !v)}
          aria-label="Open attachments and QR options"
          className={cn(
            "grid h-9 w-9 shrink-0 place-items-center rounded-full transition active:scale-95",
            showAttachTray
              ? "bg-[#111317] text-[rgb(var(--apex-primary))] dark:bg-white dark:text-[#111317]"
              : "bg-black/[0.055] text-apex-heading dark:bg-white/10"
          )}
        >
          <Plus className={cn("h-4 w-4 transition-transform", showAttachTray && "rotate-45")} />
        </button>

        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={`Message ${isGroup ? activeThread.name : activeThread.name.split(" ")[1] ?? activeThread.name}…`}
          className="min-w-0 flex-1 border-0 bg-transparent px-1.5 py-1.5 text-[13px] text-black outline-none placeholder:text-black/40 dark:text-white dark:placeholder:text-white/40"
        />

        {draft.trim() ? (
          <button
            type="submit"
            aria-label="Send message"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[rgb(var(--apex-primary))] text-[rgb(var(--apex-on-primary))] shadow-sm transition active:scale-95"
          >
            <Send className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Send quick heart reaction"
            onClick={() => quickSendChip("❤️")}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-rose-500/12 text-rose-500 transition active:scale-90"
          >
            <Heart className="h-4 w-4 fill-rose-500" />
          </button>
        )}
      </form>
    </motion.div>
  );
}
