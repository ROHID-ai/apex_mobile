"use client";

import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Camera,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  CreditCard,
  Download,
  FileText,
  LockKeyhole,
  LogOut,
  MoreHorizontal,
  Pencil,
  Plus,
  RotateCw,
  Send,
  ShieldCheck,
  Sparkles,
  Wifi,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { GymMemberProfileCard } from "@/components/member/GymMemberProfileCard";
import {
  MemberAvatarCoin,
  resizeAvatarImageFile,
  type MemberAvatarId,
} from "@/components/member/MemberAvatarCoin";
import MembershipWalletPocket from "@/components/member/MembershipWalletPocket";
import MemberNotificationsView, {
  type MemberNotificationsViewProps,
} from "@/components/member/MemberNotificationsView";
import RazorpayCardCheckout, { type PaymentMethodKind } from "@/components/member/RazorpayCardCheckout";
import { SuccessTickAnimation } from "@/components/member/SuccessTickAnimation";
import { cn } from "@/lib/cn";
import {
  formatINR,
  GYM_PLANS,
  MONTHLY_DUES,
  type ChatMessage,
  type MemberProfileData,
} from "@/data/memberData";

function SubpageHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-1 flex flex-col gap-0.5">
      <h2 className="m-0 text-2xl font-extrabold tracking-tight">{title}</h2>
      {subtitle && <p className="m-0 text-xs text-[var(--ap-muted)]">{subtitle}</p>}
    </div>
  );
}

export function MemberProfilePage({
  profile,
  visitsCount = 34,
  avatarId = "lime-coin",
  customPhotoUrl,
  onOpenAvatarPicker,
  onUploadCustomPhoto,
  onSaveProfile,
  onOpenScanner,
  onToast,
  onLogout,
}: {
  profile: MemberProfileData;
  visitsCount?: number;
  avatarId?: MemberAvatarId;
  customPhotoUrl?: string | null;
  onOpenAvatarPicker?: () => void;
  onUploadCustomPhoto?: (dataUrl: string) => void;
  onSaveProfile?: (patch: Partial<MemberProfileData>) => void;
  onOpenScanner?: () => void;
  onToast?: (msg: string) => void;
  onLogout: () => void;
}) {
  // Inline Edit Profile state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftEmail, setDraftEmail] = useState(profile.email);
  const [draftPhone, setDraftPhone] = useState(profile.phone);
  const [draftAge, setDraftAge] = useState(String(profile.age));
  const [profileSavedBanner, setProfileSavedBanner] = useState(false);
  const profilePhotoInputRef = useRef<HTMLInputElement>(null);

  const initials = profile.name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  const handleProfilePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeAvatarImageFile(file);
      onUploadCustomPhoto?.(dataUrl);
    } catch {
      onToast?.("Could not load photo");
    }
    e.target.value = "";
  };

  // Inline Privacy & Security state
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currPw, setCurrPw] = useState("");
  const [nextPw, setNextPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwMsg, setPwMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [biometricLock, setBiometricLock] = useState(true);
  const [privateStreak, setPrivateStreak] = useState(false);

  const openEditProfile = () => {
    setDraftName(profile.name);
    setDraftEmail(profile.email);
    setDraftPhone(profile.phone);
    setDraftAge(String(profile.age));
    setIsEditingProfile(true);
  };

  const handleSaveInlineProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile?.({
      name: draftName.trim() || profile.name,
      email: draftEmail.trim() || profile.email,
      phone: draftPhone.trim() || profile.phone,
      age: Number(draftAge) || profile.age,
    });
    setIsEditingProfile(false);
    setProfileSavedBanner(true);
    window.setTimeout(() => setProfileSavedBanner(false), 2400);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nextPw.length < 6) {
      setPwMsg({ type: "err", text: "New password must be at least 6 characters." });
      return;
    }
    if (nextPw !== confirmPw) {
      setPwMsg({ type: "err", text: "New passwords do not match." });
      return;
    }
    setPwMsg({ type: "ok", text: "Password updated securely." });
    setCurrPw("");
    setNextPw("");
    setConfirmPw("");
    onToast?.("Password updated");
    window.setTimeout(() => setShowPasswordForm(false), 1200);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="ma-apple px-3.5 pt-2.5 pb-4">
      <div className="mb-1 flex items-center justify-between gap-2 px-0.5">
        <h2 className="m-0 text-xl font-extrabold tracking-tight text-[#111317] dark:text-white">
          My Profile
        </h2>
        <button
          type="button"
          onClick={() => (isEditingProfile ? setIsEditingProfile(false) : openEditProfile())}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold shadow-xs transition active:scale-95",
            isEditingProfile
              ? "border border-black/[0.08] bg-white text-[#111317] dark:border-white/15 dark:bg-[#1c1c1e] dark:text-white"
              : "bg-[rgb(var(--apex-primary))] text-[rgb(var(--apex-on-primary))]"
          )}
        >
          {isEditingProfile ? (
            <>
              <X className="h-3.5 w-3.5" strokeWidth={2.4} />
              Cancel
            </>
          ) : (
            <>
              <Pencil className="h-3.5 w-3.5" strokeWidth={2.3} />
              Edit Profile
            </>
          )}
        </button>
      </div>

      {/* Gym-Themed Athlete Club Pass Card */}
      <GymMemberProfileCard
        profile={profile}
        visitsCount={visitsCount}
        avatarId={avatarId}
        customPhotoUrl={customPhotoUrl}
        footerTitle="QR Gym Floor Pass"
        footerSubtitle="Tap avatar to customize · QR to scan"
        actionKind="qr"
        onAvatarClick={() => (onOpenAvatarPicker ? onOpenAvatarPicker() : openEditProfile())}
        onActionClick={() => (onOpenScanner ? onOpenScanner() : openEditProfile())}
      />

      {profileSavedBanner && (
        <div className="rounded-2xl bg-[#30D158]/15 px-3.5 py-2.5 text-xs font-bold text-[#15803d] dark:text-[#4ade80]">
          Profile updated successfully.
        </div>
      )}

      {/* Personal Details & Inline Edit Profile */}
      <section className="space-y-1.5">
        <div className="flex items-center justify-between px-3">
          <p className="m-0 text-[11px] uppercase tracking-wide text-[var(--ap-muted)]">
            {isEditingProfile ? "Edit Profile" : "Personal Details"}
          </p>
          {!isEditingProfile && (
            <button
              type="button"
              onClick={openEditProfile}
              className="inline-flex items-center gap-1 border-0 bg-transparent p-0 text-[11px] font-bold text-[#007AFF] dark:text-[rgb(var(--apex-primary))]"
            >
              <Pencil className="h-3 w-3" />
              Edit
            </button>
          )}
        </div>

        {isEditingProfile ? (
          <form onSubmit={handleSaveInlineProfile} className="space-y-2.5">
            {/* Avatar & Custom Photo Upload Bar */}
            <div className="ma-apple-card flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex items-center gap-3">
                <MemberAvatarCoin
                  avatarId={avatarId}
                  customPhotoUrl={customPhotoUrl}
                  initials={initials}
                  size="md"
                />
                <div className="min-w-0">
                  <p className="m-0 text-xs font-extrabold text-[var(--ap-text)]">
                    Avatar &amp; Photo
                  </p>
                  <p className="m-0 text-[10.5px] font-medium text-[var(--ap-muted)]">
                    Animated coin, AS badge or gallery photo
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <input
                  ref={profilePhotoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePhotoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => profilePhotoInputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-full bg-[rgb(var(--apex-primary))] px-2.5 py-1.5 text-[10.5px] font-extrabold text-[#111317] transition active:scale-95"
                >
                  <Camera className="h-3 w-3" strokeWidth={2.3} />
                  Photo
                </button>
                {onOpenAvatarPicker && (
                  <button
                    type="button"
                    onClick={onOpenAvatarPicker}
                    aria-label="Choose illustrated avatar"
                    className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white px-2.5 py-1.5 text-[10.5px] font-bold text-[#111317] transition active:scale-95 dark:border-white/15 dark:bg-white/10 dark:text-white"
                  >
                    <Sparkles className="h-3 w-3" strokeWidth={2.2} />
                    Icons
                  </button>
                )}
              </div>
            </div>

            <div className="ma-apple-card">
              <div className="border-b border-[var(--ap-hairline)] px-4 py-2.5">
                <label htmlFor="mp-edit-name" className="block text-[11px] text-[var(--ap-muted)]">
                  Full Name
                </label>
                <input
                  id="mp-edit-name"
                  type="text"
                  required
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="mt-1 w-full border-0 bg-transparent p-0 text-sm font-semibold text-[var(--ap-text)] outline-none"
                />
              </div>
              <div className="border-b border-[var(--ap-hairline)] px-4 py-2.5">
                <label htmlFor="mp-edit-email" className="block text-[11px] text-[var(--ap-muted)]">
                  Email
                </label>
                <input
                  id="mp-edit-email"
                  type="email"
                  required
                  value={draftEmail}
                  onChange={(e) => setDraftEmail(e.target.value)}
                  className="mt-1 w-full border-0 bg-transparent p-0 text-sm font-semibold text-[var(--ap-text)] outline-none"
                />
              </div>
              <div className="border-b border-[var(--ap-hairline)] px-4 py-2.5">
                <label htmlFor="mp-edit-phone" className="block text-[11px] text-[var(--ap-muted)]">
                  Phone
                </label>
                <input
                  id="mp-edit-phone"
                  type="tel"
                  value={draftPhone}
                  onChange={(e) => setDraftPhone(e.target.value)}
                  className="mt-1 w-full border-0 bg-transparent p-0 text-sm font-semibold text-[var(--ap-text)] outline-none"
                />
              </div>
              <div className="px-4 py-2.5">
                <label htmlFor="mp-edit-age" className="block text-[11px] text-[var(--ap-muted)]">
                  Age
                </label>
                <input
                  id="mp-edit-age"
                  type="number"
                  min={14}
                  max={95}
                  value={draftAge}
                  onChange={(e) => setDraftAge(e.target.value)}
                  className="mt-1 w-full border-0 bg-transparent p-0 text-sm font-semibold text-[var(--ap-text)] outline-none"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="flex-1 rounded-full border border-black/[0.08] bg-white py-2.5 text-xs font-bold text-[#111317] transition active:scale-[0.98] dark:border-white/15 dark:bg-white/10 dark:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex flex-[1.6] items-center justify-center gap-1.5 rounded-full bg-[rgb(var(--apex-primary))] py-2.5 text-xs font-extrabold text-[rgb(var(--apex-on-primary))] shadow-xs transition active:scale-[0.98]"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <div className="ma-apple-card">
            {[
              { label: "Name", value: profile.name },
              { label: "Email", value: profile.email },
              { label: "Phone", value: profile.phone },
              { label: "Age", value: String(profile.age) },
            ].map((row) => (
              <div key={row.label} className="ma-apple-row">
                <p className="m-0 text-sm">{row.label}</p>
                <p className="m-0 truncate text-sm font-medium text-[var(--ap-muted)]">{row.value}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Membership Info */}
      <section className="space-y-1.5">
        <p className="m-0 px-3 text-[11px] uppercase tracking-wide text-[var(--ap-muted)]">Membership</p>
        <div className="ma-apple-card">
          {[
            { label: "Plan", value: profile.plan },
            { label: "Membership ID", value: profile.membershipId },
            { label: "Home Studio", value: profile.gymName },
          ].map((row) => (
            <div key={row.label} className="ma-apple-row">
              <p className="m-0 text-sm">{row.label}</p>
              <p className="m-0 truncate text-sm font-medium text-[var(--ap-muted)]">{row.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy & Security inside My Profile */}
      <section className="space-y-1.5">
        <p className="m-0 px-3 text-[11px] uppercase tracking-wide text-[var(--ap-muted)]">
          Privacy & Security
        </p>
        <div className="ma-apple-card">
          {/* Expandable Change Password row */}
          <button
            type="button"
            onClick={() => {
              setShowPasswordForm((v) => !v);
              setPwMsg(null);
            }}
            className="ma-apple-row w-full text-left"
          >
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#111317] text-[rgb(var(--apex-primary))] dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]">
                <LockKeyhole className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <div>
                <p className="m-0 text-sm font-semibold">Change Password</p>
                <p className="m-0 text-[11px] text-[var(--ap-muted)]">
                  Keep your account password secure
                </p>
              </div>
            </div>
            <ChevronDown
              className={cn(
                "h-4 w-4 text-[var(--ap-muted)] transition-transform",
                showPasswordForm && "rotate-180"
              )}
            />
          </button>

          <AnimatePresence initial={false}>
            {showPasswordForm && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handlePasswordSubmit}
                className="overflow-hidden border-t border-[var(--ap-hairline)] px-4 py-3"
              >
                {pwMsg && (
                  <p
                    className={cn(
                      "m-0 mb-2.5 rounded-xl px-3 py-2 text-xs font-semibold",
                      pwMsg.type === "ok"
                        ? "bg-[#30D158]/15 text-[#15803d] dark:text-[#4ade80]"
                        : "bg-[#FF3B30]/15 text-[#FF3B30]"
                    )}
                  >
                    {pwMsg.text}
                  </p>
                )}
                <div className="space-y-2.5">
                  {[
                    { id: "mp-pw-curr", label: "Current Password", value: currPw, set: setCurrPw },
                    { id: "mp-pw-next", label: "New Password", value: nextPw, set: setNextPw },
                    { id: "mp-pw-confirm", label: "Confirm Password", value: confirmPw, set: setConfirmPw },
                  ].map((field) => (
                    <div key={field.id} className="rounded-xl bg-black/[0.035] px-3 py-2 dark:bg-white/[0.06]">
                      <label htmlFor={field.id} className="block text-[10.5px] font-semibold text-[var(--ap-muted)]">
                        {field.label}
                      </label>
                      <input
                        id={field.id}
                        type="password"
                        required
                        value={field.value}
                        onChange={(e) => field.set(e.target.value)}
                        className="mt-0.5 w-full border-0 bg-transparent p-0 text-sm text-[var(--ap-text)] outline-none"
                      />
                    </div>
                  ))}
                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#111317] py-2 text-xs font-extrabold text-[rgb(var(--apex-primary))] transition active:scale-[0.98] dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
                  >
                    Update Password
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Biometric / Face ID Lock Toggle */}
          <button
            type="button"
            onClick={() => {
              const next = !biometricLock;
              setBiometricLock(next);
              onToast?.(next ? "Face ID lock enabled" : "Face ID lock disabled");
            }}
            className="ma-apple-row w-full text-left"
          >
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <div>
                <p className="m-0 text-sm font-semibold">Face ID & Passkey Lock</p>
                <p className="m-0 text-[11px] text-[var(--ap-muted)]">
                  Protect payments & floor pass
                </p>
              </div>
            </div>
            <span
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                biometricLock ? "bg-[#22c55e]" : "bg-black/15 dark:bg-white/20"
              )}
            >
              <span
                className={cn(
                  "h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                  biometricLock && "translate-x-5"
                )}
              />
            </span>
          </button>

          {/* Private Workout Activity Toggle */}
          <button
            type="button"
            onClick={() => {
              const next = !privateStreak;
              setPrivateStreak(next);
              onToast?.(next ? "Activity status set to private" : "Activity visible in club groups");
            }}
            className="ma-apple-row w-full text-left"
          >
            <div className="pr-2">
              <p className="m-0 text-sm font-semibold">Private Workout Streak</p>
              <p className="m-0 text-[11px] text-[var(--ap-muted)]">
                Hide live check-in badge from gym groups
              </p>
            </div>
            <span
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors",
                privateStreak ? "bg-[#22c55e]" : "bg-black/15 dark:bg-white/20"
              )}
            >
              <span
                className={cn(
                  "h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                  privateStreak && "translate-x-5"
                )}
              />
            </span>
          </button>
        </div>
      </section>

      <div className="ma-apple-card">
        <div className="ma-apple-row">
          <div>
            <p className="m-0 text-sm font-semibold">Sign Out</p>
            <p className="m-0 text-xs text-[var(--ap-muted)]">End your session on this iPhone.</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FF3B30]/15 px-3.5 py-2 text-xs font-bold text-[#FF3B30]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function EditProfilePage({
  profile,
  onSave,
}: {
  profile: MemberProfileData;
  onSave: (patch: Partial<MemberProfileData>) => void;
}) {
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [age, setAge] = useState(String(profile.age));
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: name.trim() || profile.name,
      phone: phone.trim() || profile.phone,
      age: Number(age) || profile.age,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2400);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="ma-apple px-3.5 pt-2.5 pb-4">
      <SubpageHeader title="Edit Profile" subtitle="Update your personal details." />
      {saved && (
        <p className="m-0 rounded-xl bg-[#30D158]/15 px-3.5 py-2.5 text-xs font-semibold text-[#30D158]">
          Profile updated successfully.
        </p>
      )}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="ma-apple-card">
          <div className="border-b border-[var(--ap-hairline)] px-4 py-3">
            <label htmlFor="ep-name" className="block text-[11px] text-[var(--ap-muted)]">
              Name
            </label>
            <input
              id="ep-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full border-0 bg-transparent p-0 text-sm font-medium text-[var(--ap-text)] outline-none"
            />
          </div>
          <div className="border-b border-[var(--ap-hairline)] px-4 py-3">
            <label htmlFor="ep-phone" className="block text-[11px] text-[var(--ap-muted)]">
              Phone
            </label>
            <input
              id="ep-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full border-0 bg-transparent p-0 text-sm font-medium text-[var(--ap-text)] outline-none"
            />
          </div>
          <div className="px-4 py-3">
            <label htmlFor="ep-age" className="block text-[11px] text-[var(--ap-muted)]">
              Age
            </label>
            <input
              id="ep-age"
              type="number"
              min={14}
              max={95}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="mt-1 w-full border-0 bg-transparent p-0 text-sm font-medium text-[var(--ap-text)] outline-none"
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full rounded-full bg-[#007AFF] py-2.5 text-sm font-semibold text-white transition active:scale-[0.98]"
        >
          Save Changes
        </button>
      </form>
    </motion.div>
  );
}

export function ChangePasswordPage() {
  const [curr, setCurr] = useState("");
  const [nextPw, setNextPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (nextPw.length < 6) {
      setMsg({ type: "err", text: "New password must be at least 6 characters." });
      return;
    }
    if (nextPw !== confirm) {
      setMsg({ type: "err", text: "New passwords do not match." });
      return;
    }
    setMsg({ type: "ok", text: "Password updated securely." });
    setCurr("");
    setNextPw("");
    setConfirm("");
  };

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="ma-apple px-3.5 pt-2.5 pb-4">
      <SubpageHeader title="Change Password" subtitle="Keep your account secure." />
      {msg && (
        <p
          className={cn(
            "m-0 rounded-xl px-3.5 py-2.5 text-xs font-semibold",
            msg.type === "ok" ? "bg-[#30D158]/15 text-[#30D158]" : "bg-[#FF3B30]/15 text-[#FF3B30]"
          )}
        >
          {msg.text}
        </p>
      )}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="ma-apple-card">
          {[
            { id: "cp-1", label: "Current Password", value: curr, set: setCurr },
            { id: "cp-2", label: "New Password", value: nextPw, set: setNextPw },
            { id: "cp-3", label: "Confirm New Password", value: confirm, set: setConfirm },
          ].map((f, i) => (
            <div key={f.id} className={cn("px-4 py-3", i < 2 && "border-b border-[var(--ap-hairline)]")}>
              <label htmlFor={f.id} className="block text-[11px] text-[var(--ap-muted)]">
                {f.label}
              </label>
              <input
                id={f.id}
                type="password"
                required
                value={f.value}
                onChange={(e) => f.set(e.target.value)}
                className="mt-1 w-full border-0 bg-transparent p-0 text-sm text-[var(--ap-text)] outline-none"
              />
            </div>
          ))}
        </div>
        <button
          type="submit"
          className="w-full rounded-full bg-[#007AFF] py-2.5 text-sm font-semibold text-white transition active:scale-[0.98]"
        >
          Update Password
        </button>
      </form>
    </motion.div>
  );
}

export function MembershipDetailsPage({
  profile,
  onToast,
  onPlanChanged,
}: {
  profile: MemberProfileData;
  onToast: (msg: string) => void;
  /** Called after a successful payment so the whole app can switch to the purchased plan. */
  onPlanChanged?: (plan: (typeof GYM_PLANS)[number]) => void;
}) {
  const currentPlanIdx = Math.max(
    0,
    GYM_PLANS.findIndex((p) => p.name.toLowerCase() === profile.plan.toLowerCase())
  );
  const currentPlan = GYM_PLANS[currentPlanIdx] ?? GYM_PLANS[1];

  // "Renew Plans" modal state holds the 3-card interactive Shuffle Deck (Basic / Pro / Luxury)
  const [renewOpen, setRenewOpen] = useState(false);
  const [checkoutPlanIdx, setCheckoutPlanIdx] = useState<number | null>(null);
  const [historyTab, setHistoryTab] = useState<"payments" | "subscriptions">("payments");
  const [paymentHistory, setPaymentHistory] = useState(() => [
    ...MONTHLY_DUES.map((m, idx) => ({
      id: m.monthKey,
      title: `${m.label} · Auto-Pay`,
      method: idx === 0 ? "HDFC Card •••• 4380" : "UPI Auto-Pay · Verified",
      amount: m.paid,
      txnId: `RZP-APX-84${12 - idx}`,
      status: "Paid" as const,
    })),
    {
      id: "annual-init",
      title: `${currentPlan.name} Activation · Apr 2026`,
      method: "HDFC Card •••• 4380",
      amount: currentPlan.price,
      txnId: "RZP-APX-4220",
      status: "Paid" as const,
    },
  ]);
  const [subscriptionHistory, setSubscriptionHistory] = useState(() => [
    {
      id: "sub-current",
      planName: profile.plan,
      cycle: `${profile.startDate} → ${profile.endDate}`,
      detail: `${profile.daysRemaining} days left · Auto-Pay Active`,
      amount: currentPlan.price,
      status: "Active" as const,
    },
    {
      id: "sub-prev",
      planName: "Basic Monthly",
      cycle: `${profile.joinDate} → 2026-04-21`,
      detail: "7 monthly cycles completed · Upgraded",
      amount: GYM_PLANS[0].price,
      status: "Completed" as const,
    },
  ]);
  const [paymentSuccess, setPaymentSuccess] = useState<{
    plan: (typeof GYM_PLANS)[number];
    isRenewal: boolean;
    tierLabel: string;
    txnId: string;
  } | null>(null);
  const [deckOrder, setDeckOrder] = useState<number[]>(() => [
    ...GYM_PLANS.map((_, i) => i).filter((i) => i !== currentPlanIdx),
    currentPlanIdx,
  ]);
  const [shuffling, setShuffling] = useState<{ idx: number; dir: -1 | 1 } | null>(null);
  const [deckFlipAngle, setDeckFlipAngle] = useState(0);

  const selectedDeckIdx = deckOrder[deckOrder.length - 1] ?? currentPlanIdx;
  const selectedDeckPlan = GYM_PLANS[selectedDeckIdx] ?? GYM_PLANS[1];
  const isSelectedCurrent = selectedDeckPlan.name.toLowerCase() === profile.plan.toLowerCase();
  const isDeckFlipped = Math.abs(Math.round(deckFlipAngle / 180)) % 2 === 1;

  const triggerShuffle = (direction: "to-back" | "to-front") => {
    if (shuffling) return;
    setDeckFlipAngle(0);
    if (direction === "to-back") {
      const frontIdx = deckOrder[deckOrder.length - 1];
      setShuffling({ idx: frontIdx, dir: -1 });
      window.setTimeout(() => {
        setDeckOrder((prev) => [prev[prev.length - 1], ...prev.slice(0, -1)]);
        setShuffling(null);
      }, 190);
    } else {
      const backIdx = deckOrder[0];
      setShuffling({ idx: backIdx, dir: 1 });
      window.setTimeout(() => {
        setDeckOrder((prev) => [...prev.slice(1), prev[0]]);
        setShuffling(null);
      }, 190);
    }
  };

  const selectCardToFront = (targetIdx: number) => {
    if (shuffling || targetIdx === selectedDeckIdx) return;
    setDeckFlipAngle(0);
    setDeckOrder((prev) => [...prev.filter((i) => i !== targetIdx), targetIdx]);
  };

  const cardThemes = [
    {
      // Basic: matte black
      bg: "radial-gradient(circle at 85% 0%, rgba(255,255,255,0.10), transparent 45%), linear-gradient(135deg, #202329 0%, #0b0c0f 62%, #050506 100%)",
      tierLabel: "Basic",
      cardClass: "border-white/10 text-white shadow-[0_14px_30px_-10px_rgba(0,0,0,0.55)]",
      selectedRing: "ring-1 ring-white/25",
      currentBadgeClass: "bg-white text-[#111317]",
      tierBadgeClass: "bg-white/12 text-white/85",
      flipBtnClass: "bg-white/12 text-white",
      mutedClass: "text-white/55",
      accentTextClass: "text-white/85",
      dividerClass: "border-white/12",
      benefitsClass: "text-white/75",
      ctaClass: "bg-white text-[#111317]",
      chipClass: "border-white/20 bg-white text-[#111317]",
      idPillClass: "border-white/15 bg-white/10 text-white",
    },
    {
      // Pro: silver / platinum
      bg: "linear-gradient(135deg, #fbfcfd 0%, #dfe3ea 30%, #b3bac6 62%, #eef1f5 100%)",
      tierLabel: "Pro",
      cardClass: "border-white/60 text-[#10131a] shadow-[0_14px_30px_-10px_rgba(70,84,110,0.45),inset_0_1px_0_rgba(255,255,255,0.9)]",
      selectedRing: "ring-1 ring-[#10131a]/20",
      currentBadgeClass: "bg-[#10131a] text-[#e7ebf2]",
      tierBadgeClass: "bg-[#10131a]/10 text-[#10131a]",
      flipBtnClass: "bg-[#10131a]/12 text-[#10131a]",
      mutedClass: "text-[#10131a]/60",
      accentTextClass: "text-[#10131a]/85",
      dividerClass: "border-[#10131a]/15",
      benefitsClass: "text-[#10131a]/75",
      ctaClass: "bg-[#10131a] text-[#e7ebf2]",
      chipClass: "border-[#10131a]/20 bg-[#10131a] text-[#e7ebf2]",
      idPillClass: "border-[#10131a]/20 bg-[#10131a]/10 text-[#10131a]",
    },
    {
      bg: "linear-gradient(135deg, #FFF1B8 0%, #F0CB63 26%, #C9962B 58%, #F6DC85 82%, #B98420 100%)",
      tierLabel: "Luxury VIP",
      cardClass: "border-[#8f6210]/30 text-[#181207] shadow-[0_14px_30px_-10px_rgba(154,107,19,0.42)]",
      selectedRing: "ring-1 ring-[#8f6210]/40",
      currentBadgeClass: "bg-[#181207] text-[#F9DE82]",
      tierBadgeClass: "bg-[#181207]/12 text-[#181207]",
      flipBtnClass: "bg-[#181207]/12 text-[#181207]",
      mutedClass: "text-[#181207]/70",
      accentTextClass: "text-[#181207]/90",
      dividerClass: "border-[#181207]/15",
      benefitsClass: "text-[#181207]/80",
      ctaClass: "bg-[#181207] text-[#F9DE82]",
      chipClass: "border-[#181207]/20 bg-[#181207] text-[#F9DE82]",
      idPillClass: "border-[#181207]/20 bg-[#181207]/10 text-[#181207]",
    },
  ];

  const recordPlanPurchase = (
    plan: (typeof GYM_PLANS)[number],
    isRenewal: boolean,
    methodLabel: string,
    txnId: string
  ) => {
    setPaymentHistory((prev) => [
      {
        id: `${txnId}-${prev.length}`,
        title: `${plan.name} · ${isRenewal ? "Renewal" : "Upgrade"}`,
        method: methodLabel,
        amount: plan.price,
        txnId,
        status: "Paid" as const,
      },
      ...prev,
    ]);
    setSubscriptionHistory((prev) => [
      {
        id: `sub-${txnId}-${prev.length}`,
        planName: plan.name,
        cycle: `Today → ${plan.durationMonths} mo cycle`,
        detail: `${plan.durationMonths * 30} days validity · Ref ${txnId}`,
        amount: plan.price,
        status: "Active" as const,
      },
      ...prev.map((item) =>
        item.status === "Active" ? { ...item, status: "Completed" as const } : item
      ),
    ]);
  };

  const confirmPlanPayment = (
    plan: (typeof GYM_PLANS)[number],
    isRenewal: boolean,
    tierLabel: string
  ) => {
    const code = `${plan.price}${profile.membershipId.slice(-2)}`.slice(-5);
    const txnId = `APX-PAY-${code}`;
    recordPlanPurchase(plan, isRenewal, "Apex Pay · Card •••• 4380", txnId);
    setPaymentSuccess({
      plan,
      isRenewal,
      tierLabel,
      txnId,
    });
  };

  const closePaymentSuccess = () => {
    if (paymentSuccess) {
      onToast(
        paymentSuccess.isRenewal
          ? `Renewed ${paymentSuccess.plan.name} (${formatINR(paymentSuccess.plan.price)})`
          : `Switched to ${paymentSuccess.plan.name} (${formatINR(paymentSuccess.plan.price)})`
      );
    }
    if (paymentSuccess) {
      const boughtIdx = GYM_PLANS.findIndex((p) => p.id === paymentSuccess.plan.id);
      if (boughtIdx >= 0) setDeckOrder((prev) => [...prev.filter((i) => i !== boughtIdx), boughtIdx]);
      onPlanChanged?.(paymentSuccess.plan);
    }
    setPaymentSuccess(null);
    setRenewOpen(false);
  };

  const renewModal = (
    <AnimatePresence>
      {renewOpen && (
        <motion.div
          key="renew-plans-sheet"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 z-[75] flex flex-col bg-[#f7f8f9] text-[#111317] dark:bg-[#0d0f13] dark:text-white"
        >
          <motion.div
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 28, opacity: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="flex h-full w-full flex-col overflow-y-auto px-3.5 pt-3.5 pb-6 scrollbar-none"
          >
            {/* Header Bar inside Renew Plans */}
            <div className="mb-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setRenewOpen(false)}
                aria-label="Back to My Subscription"
                className="grid h-9 w-9 place-items-center rounded-full border border-black/[0.06] bg-white text-[#111317] shadow-xs transition active:scale-95 dark:border-white/10 dark:bg-[#1c1c1e] dark:text-white"
              >
                <ChevronLeft className="h-4.5 w-4.5" strokeWidth={2.3} />
              </button>
              <div className="text-center">
                <h3 className="m-0 text-base font-extrabold tracking-tight">Renew &amp; Upgrade</h3>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#3f6212] dark:text-[rgb(var(--apex-primary))]">
                  Basic · Pro · Luxury VIP
                </span>
              </div>
              <button
                type="button"
                onClick={() => setRenewOpen(false)}
                aria-label="Close plans"
                className="grid h-9 w-9 place-items-center rounded-full border border-black/[0.06] bg-white text-[#111317] shadow-xs transition active:scale-95 dark:border-white/10 dark:bg-[#1c1c1e] dark:text-white"
              >
                <X className="h-4 w-4" strokeWidth={2.3} />
              </button>
            </div>

            {/* Tier Quick Switcher Pills (Basic / Pro / Luxury) */}
            <div className="mb-3 grid grid-cols-3 gap-1.5 rounded-full border border-black/[0.06] bg-white p-1 shadow-2xs dark:border-white/10 dark:bg-[#16181d]">
              {GYM_PLANS.map((plan, idx) => {
                const isActiveDeck = idx === selectedDeckIdx;
                const tierName = cardThemes[idx]?.tierLabel ?? plan.name;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => selectCardToFront(idx)}
                    className={cn(
                      "rounded-full py-1.5 text-[11px] font-extrabold transition active:scale-95",
                      isActiveDeck
                        ? "bg-[#111317] text-[rgb(var(--apex-primary))] dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
                        : "text-black/55 hover:text-black dark:text-white/60 dark:hover:text-white"
                    )}
                  >
                    {tierName}
                  </button>
                );
              })}
            </div>

            {/* Interactive 3-Card Shuffle Deck (Basic / Pro / Luxury VIP) */}
            <div className="relative h-[16.4rem] w-full select-none" style={{ perspective: 1200 }}>
              {deckOrder.map((planIdx, slot) => {
                const plan = GYM_PLANS[planIdx];
                const isPlanCurrent = plan.name.toLowerCase() === profile.plan.toLowerCase();
                const isSelected = slot === deckOrder.length - 1;
                const isShufflingThis = shuffling?.idx === planIdx;
                const theme = cardThemes[planIdx % cardThemes.length];

                const slotOffsets = [0, 38, 76];
                const slotScales = [0.92, 0.96, 1];
                const slotOpacities = [0.88, 0.95, 1];

                return (
                  <motion.div
                    key={plan.id}
                    drag={isSelected && !shuffling ? "x" : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.42}
                    onDragEnd={(_, info) => {
                      if (!isSelected) return;
                      if (info.offset.x < -30 || info.velocity.x < -180) {
                        triggerShuffle("to-back");
                      } else if (info.offset.x > 30 || info.velocity.x > 180) {
                        triggerShuffle("to-front");
                      }
                    }}
                    onClick={() => {
                      if (!isSelected) selectCardToFront(planIdx);
                    }}
                    animate={{
                      top: slotOffsets[slot],
                      scale: isShufflingThis ? 0.92 : slotScales[slot],
                      x: isShufflingThis ? shuffling.dir * 215 : 0,
                      rotateZ: isShufflingThis ? shuffling.dir * 11 : 0,
                      rotateY: isSelected ? deckFlipAngle : 0,
                      opacity: isShufflingThis ? 0.28 : slotOpacities[slot],
                    }}
                    transition={{ type: "spring", stiffness: 320, damping: 26, mass: 0.85 }}
                    style={{
                      zIndex: isShufflingThis ? 0 : slot + 1,
                      transformStyle: "preserve-3d",
                      touchAction: "pan-y",
                    }}
                    className={cn(
                      "absolute right-0.5 left-0.5 h-[11.6rem]",
                      isSelected ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
                    )}
                  >
                    {/* FRONT FACE */}
                    <div
                      style={{
                        backfaceVisibility: "hidden",
                        background: theme.bg,
                      }}
                      className={cn(
                        "absolute inset-0 flex flex-col justify-between rounded-[24px] border p-4",
                        theme.cardClass,
                        isSelected && theme.selectedRing
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold tracking-tight">{plan.name}</span>
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase",
                              isPlanCurrent ? theme.currentBadgeClass : theme.tierBadgeClass
                            )}
                          >
                            {isPlanCurrent ? "Current" : theme.tierLabel}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <strong className="text-sm font-extrabold tracking-tight tabular-nums">
                            {formatINR(plan.price)}
                          </strong>
                          {isSelected ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setDeckFlipAngle((a) => a - 180);
                              }}
                              aria-label="Flip card to backside"
                              className={cn(
                                "grid h-6 w-6 place-items-center rounded-full transition active:scale-90",
                                theme.flipBtnClass
                              )}
                            >
                              <RotateCw className="h-3 w-3" strokeWidth={2.4} />
                            </button>
                          ) : (
                            <Wifi className="h-3.5 w-3.5 rotate-90 opacity-75" strokeWidth={2.2} />
                          )}
                        </div>
                      </div>

                      <div className="flex items-end justify-between gap-2">
                        <div>
                          <span className={cn("block text-[10px] font-semibold", theme.mutedClass)}>
                            {formatINR(plan.monthlyFee)} / mo ·{" "}
                            {plan.durationMonths === 1 ? "Monthly" : `${plan.durationMonths} Months`}
                          </span>
                          <div className="mt-0.5 flex items-baseline gap-1.5">
                            <strong className="text-[1.7rem] leading-none font-extrabold tracking-tight tabular-nums">
                              {plan.durationMonths * 30}
                            </strong>
                            <span className={cn("text-xs font-extrabold", theme.accentTextClass)}>
                              days validity
                            </span>
                          </div>
                        </div>

                        <Wifi className={cn("h-4 w-4 rotate-90", theme.accentTextClass)} strokeWidth={2.2} />
                      </div>

                      <div className={cn("flex items-center justify-between gap-2 border-t pt-2.5", theme.dividerClass)}>
                        <span className={cn("text-[10.5px] font-semibold", theme.benefitsClass)}>
                          {plan.features.length} VIP benefits included
                        </span>
                        <span className={cn("rounded-full px-2.5 py-0.5 text-[10px] font-extrabold", theme.ctaClass)}>
                          {isPlanCurrent ? "Renew" : "Select"}
                        </span>
                      </div>
                    </div>

                    {/* BACKSIDE FACE */}
                    <div
                      style={{
                        backfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                      }}
                      className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[24px] border border-[rgb(var(--apex-primary)/0.38)] bg-[#0b0d11] pb-3.5 text-white shadow-[0_20px_38px_-12px_rgba(17,19,23,0.65)]"
                    >
                      <div className="mt-3.5 h-7 w-full border-y border-white/10 bg-gradient-to-r from-[#020203] via-[#1c1f26] to-[#020203]" />
                      <div className="flex items-center gap-2 px-4">
                        <div className="flex flex-1 items-center justify-between rounded-lg bg-[#f3f5f8] px-2.5 py-1.5 text-[#111317]">
                          <span className="text-[11px] font-bold italic">{profile.name}</span>
                          <span className="text-[9px] font-extrabold uppercase text-black/45">
                            {theme.tierLabel}
                          </span>
                        </div>
                        <div className="rounded-lg border border-[rgb(var(--apex-primary)/0.4)] bg-[#161920] px-2.5 py-1 text-center">
                          <span className="block text-[8px] font-bold uppercase text-white/50">RATE</span>
                          <strong className="text-[10.5px] font-extrabold text-[rgb(var(--apex-primary))] tabular-nums">
                            {formatINR(plan.monthlyFee)}/m
                          </strong>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2.5 px-4">
                        <div className="min-w-0">
                          <p className="m-0 text-[11px] font-extrabold text-white">{plan.name}</p>
                          <p className="m-0 truncate text-[9.5px] text-white/55">{plan.description}</p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeckFlipAngle((a) => a + 180);
                          }}
                          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/12 px-2.5 py-1 text-[10px] font-bold text-white"
                        >
                          <RotateCw className="h-3 w-3 text-[rgb(var(--apex-primary))]" />
                          Front
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-2 flex items-center justify-between px-1">
              <p className="m-0 text-[10px] font-semibold text-black/55 dark:text-white/55">
                {isDeckFlipped
                  ? "Backside · Tap Front or swipe to shuffle"
                  : "Swipe ← right-to-left or → to browse plans"}
              </p>
              <div className="flex items-center gap-1.5">
                {GYM_PLANS.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectCardToFront(idx)}
                    aria-label={`Select ${p.name}`}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      idx === selectedDeckIdx
                        ? "w-5 bg-[#111317] dark:bg-[rgb(var(--apex-primary))]"
                        : "w-1.5 bg-black/20 dark:bg-white/25"
                    )}
                  />
                ))}
              </div>
            </div>

            {/* Detailed Plan Benefits for the Selected Shuffle Card */}
            <section className="mt-3.5 rounded-[22px] border border-black/[0.06] bg-white p-4 shadow-2xs dark:border-white/10 dark:bg-[#16181d]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#3f6212] dark:text-[rgb(var(--apex-primary))]">
                    {cardThemes[selectedDeckIdx]?.tierLabel} Membership
                  </span>
                  <h4 className="m-0 mt-0.5 text-base font-extrabold tracking-tight">
                    {selectedDeckPlan.name}
                  </h4>
                </div>
                <strong className="text-base font-extrabold tracking-tight tabular-nums">
                  {formatINR(selectedDeckPlan.price)}
                </strong>
              </div>
              <p className="m-0 mt-1 text-xs leading-relaxed text-black/60 dark:text-white/60">
                {selectedDeckPlan.description}
              </p>

              <ul className="m-0 mt-3 list-none space-y-2 border-t border-black/[0.06] pt-3 p-0 dark:border-white/10">
                {selectedDeckPlan.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2 text-xs font-semibold">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#111317] text-[rgb(var(--apex-primary))]">
                      <Check className="h-3 w-3" strokeWidth={2.8} />
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Confirm Renew / Upgrade CTA */}
            <button
              type="button"
              onClick={() =>
                confirmPlanPayment(
                  selectedDeckPlan,
                  isSelectedCurrent,
                  cardThemes[selectedDeckIdx]?.tierLabel ?? "Member"
                )
              }
              className="mt-3.5 w-full rounded-full bg-[#111317] py-3.5 text-sm font-extrabold text-[rgb(var(--apex-primary))] shadow-[0_12px_28px_-8px_rgba(17,19,23,0.45)] transition active:scale-[0.98] dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
            >
              {isSelectedCurrent
                ? `Renew ${selectedDeckPlan.name} · ${formatINR(selectedDeckPlan.price)}`
                : `Upgrade to ${selectedDeckPlan.name} · ${formatINR(selectedDeckPlan.price)}`}
            </button>
          </motion.div>

          {/* Google Pay / Paytm / Google Play style Payment & Plan Confirmation Overlay */}
          <AnimatePresence>
            {paymentSuccess && (
              <motion.div
                key="plan-payment-success"
                role="status"
                aria-live="polite"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-between bg-white px-5 pt-12 pb-8 text-center text-[#111317] dark:bg-[#0d0f13] dark:text-white"
              >
                <div className="flex flex-1 flex-col items-center justify-center">
                  <SuccessTickAnimation size="lg" className="mb-7" />

                  <motion.span
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="rounded-full bg-[#22c55e]/12 px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#15803d] dark:bg-[#22c55e]/20 dark:text-[#4ade80]"
                  >
                    {paymentSuccess.isRenewal ? "Subscription Renewed" : "Plan Activated"}
                  </motion.span>

                  <motion.strong
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.32 }}
                    className="mt-3 text-[2.25rem] leading-none font-extrabold tracking-tight tabular-nums"
                  >
                    {formatINR(paymentSuccess.plan.price)}
                  </motion.strong>

                  <motion.h4
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.38 }}
                    className="m-0 mt-2 text-base font-extrabold tracking-tight"
                  >
                    {paymentSuccess.plan.name} · {paymentSuccess.tierLabel}
                  </motion.h4>

                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.44 }}
                    className="m-0 mt-1 text-xs font-medium text-black/55 dark:text-white/60"
                  >
                    Payment confirmed via Apex Pay
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="mt-6 w-full max-w-[18.5rem] rounded-[20px] border border-black/[0.06] bg-[#f7f8f9] p-3.5 text-left dark:border-white/10 dark:bg-white/[0.05]"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-black/50 dark:text-white/55">Reference ID</span>
                      <strong className="font-bold tabular-nums">{paymentSuccess.txnId}</strong>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <span className="text-black/50 dark:text-white/55">Validity Cycle</span>
                      <strong className="font-bold">
                        {paymentSuccess.plan.durationMonths === 1
                          ? "30 Days (Monthly)"
                          : `${paymentSuccess.plan.durationMonths * 30} Days (${paymentSuccess.plan.durationMonths} Mo)`}
                      </strong>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <span className="text-black/50 dark:text-white/55">Status</span>
                      <strong className="font-extrabold text-[#16a34a] dark:text-[#4ade80]">
                        Verified &amp; Active
                      </strong>
                    </div>
                  </motion.div>
                </div>

                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.56 }}
                  onClick={closePaymentSuccess}
                  className="w-full rounded-full bg-[#16a34a] py-3.5 text-sm font-extrabold text-white shadow-[0_12px_28px_-8px_rgba(22,163,74,0.5)] transition active:scale-[0.98]"
                >
                  Done
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );

  const overlayRoot =
    typeof document !== "undefined" ? document.getElementById("member-overlay-root") : null;

  const checkoutPlan = checkoutPlanIdx !== null ? GYM_PLANS[checkoutPlanIdx] ?? currentPlan : null;
  const methodLabelMap: Record<PaymentMethodKind, string> = {
    card: "HDFC Card •••• 4380",
    upi: "UPI / GPay · Instant",
    autopay: "Razorpay Auto-Pay",
  };

  const razorpayModal = (
    <RazorpayCardCheckout
      open={checkoutPlanIdx !== null}
      plan={checkoutPlan}
      planIdx={checkoutPlanIdx ?? currentPlanIdx}
      isRenewal={checkoutPlan ? checkoutPlan.name.toLowerCase() === profile.plan.toLowerCase() : true}
      profile={profile}
      onClose={() => setCheckoutPlanIdx(null)}
      onPaymentComplete={({ plan, isRenewal, method, txnId }) => {
        recordPlanPurchase(plan, isRenewal, methodLabelMap[method], txnId);
        onToast(`${plan.name} confirmed (${txnId})`);
      }}
    />
  );

  return (
    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="ma-apple px-3.5 pt-2.5 pb-4">
      <div className="mb-1 flex items-center justify-between gap-2 px-0.5">
        <h2 className="m-0 text-xl font-extrabold tracking-tight text-[#111317] dark:text-white">
          My Subscription
        </h2>
        <button
          type="button"
          onClick={() => onToast("Membership receipt PDF exported")}
          aria-label="Export statement"
          className="grid h-9 w-9 place-items-center rounded-full border border-black/[0.06] bg-white text-[#111317] shadow-xs transition active:scale-95 dark:border-white/10 dark:bg-[#1c1c1e] dark:text-white"
        >
          <MoreHorizontal className="h-4.5 w-4.5" strokeWidth={2.2} />
        </button>
      </div>

      {/* Membership Wallet Pocket UI (3 stacked plan cards inside stitched pocket) */}
      <MembershipWalletPocket
        profile={profile}
        currentPlanIdx={currentPlanIdx}
        onCardClick={(planIdx) => setCheckoutPlanIdx(planIdx)}
        onSelectPlanForRenew={(planIdx) => {
          selectCardToFront(planIdx);
          setRenewOpen(true);
        }}
        onVerifyToast={() => onToast("Digital pass verified · Active status")}
      />

      {/* Action Pill Row (+ Renew Plans | Arrow | Statement) */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <button
          type="button"
          onClick={() => setRenewOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111317] py-2.5 text-xs font-extrabold text-white shadow-xs transition active:scale-95 dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
        >
          <Plus className="h-3.5 w-3.5 text-[rgb(var(--apex-primary))] dark:text-[#111317]" strokeWidth={2.6} />
          Renew Plans
        </button>

        <button
          type="button"
          onClick={() => onToast("Digital pass link copied")}
          aria-label="Share membership pass"
          className="grid h-10 w-10 place-items-center rounded-full border border-black/[0.08] bg-white text-[#111317] shadow-xs transition active:scale-95 dark:border-white/12 dark:bg-[#1c1c1e] dark:text-white"
        >
          <ArrowUpRight className="h-4 w-4" strokeWidth={2.3} />
        </button>

        <button
          type="button"
          onClick={() => onToast("Statement PDF downloaded")}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#111317] py-2.5 text-xs font-extrabold text-white shadow-xs transition active:scale-95 dark:bg-white/12 dark:text-white"
        >
          <Download className="h-3.5 w-3.5 text-[rgb(var(--apex-primary))]" strokeWidth={2.3} />
          Statement
        </button>
      </div>

      {/* 2-Column Subscription Highlights Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-[20px] border border-black/[0.05] bg-white p-3.5 shadow-2xs dark:border-white/10 dark:bg-[#16181d]">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#111317] text-[rgb(var(--apex-primary))]">
            <ShieldCheck className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <p className="m-0 mt-2.5 text-[11px] font-semibold text-[var(--ap-muted)]">Payment Status</p>
          <strong className="mt-0.5 block text-sm font-extrabold capitalize tracking-tight text-[#111317] dark:text-white">
            {profile.paymentStatus} · Auto-Pay
          </strong>
        </div>

        <div className="rounded-[20px] border border-black/[0.05] bg-white p-3.5 shadow-2xs dark:border-white/10 dark:bg-[#16181d]">
          <div className="flex items-center justify-between">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#ecfccb] text-[#3f6212] dark:bg-[rgb(var(--apex-primary)/0.2)] dark:text-[rgb(var(--apex-primary))]">
              <CreditCard className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <span className="rounded-full bg-[#ecfccb] px-2 py-0.5 text-[9.5px] font-extrabold text-[#3f6212] dark:bg-[rgb(var(--apex-primary)/0.2)] dark:text-[rgb(var(--apex-primary))]">
              Save 25%
            </span>
          </div>
          <p className="m-0 mt-2.5 text-[11px] font-semibold text-[var(--ap-muted)]">Monthly Rate</p>
          <strong className="mt-0.5 block text-sm font-extrabold tracking-tight text-[#111317] tabular-nums dark:text-white">
            {formatINR(currentPlan.monthlyFee)} / mo
          </strong>
        </div>
      </div>

      {/* Current Plan Detailed Coverage & Perks */}
      <section className="rounded-[22px] border border-black/[0.05] bg-white p-4 shadow-2xs dark:border-white/10 dark:bg-[#16181d]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#3f6212] dark:text-[rgb(var(--apex-primary))]">
              Subscription Details
            </span>
            <h3 className="m-0 mt-0.5 text-base font-extrabold tracking-tight text-[#111317] dark:text-white">
              {currentPlan.name} Coverage
            </h3>
          </div>
          <span className="rounded-full bg-[rgb(var(--apex-primary))] px-2.5 py-0.5 text-[10px] font-extrabold text-[#111317]">
            Current Plan
          </span>
        </div>
        <p className="m-0 mt-1.5 text-xs leading-relaxed text-[var(--ap-muted)]">
          {currentPlan.description}
        </p>

        <ul className="m-0 mt-3 list-none space-y-2 border-t border-black/[0.06] pt-3 p-0 dark:border-white/10">
          {currentPlan.features.map((feat) => (
            <li key={feat} className="flex items-center gap-2 text-xs font-semibold text-[#111317] dark:text-white/90">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#111317] text-[rgb(var(--apex-primary))]">
                <Check className="h-3 w-3" strokeWidth={2.8} />
              </span>
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* User Payment & Subscription History */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <h3 className="m-0 text-sm font-extrabold tracking-tight text-[#111317] dark:text-white">
            Payment &amp; Subscriptions
          </h3>
          <div className="inline-flex rounded-full border border-black/[0.06] bg-white p-0.5 dark:border-white/10 dark:bg-[#16181d]">
            {(
              [
                { id: "payments", label: "Payments" },
                { id: "subscriptions", label: "Plans" },
              ] as const
            ).map((tab) => {
              const active = historyTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHistoryTab(tab.id)}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[10px] font-extrabold transition",
                    active
                      ? "bg-[#111317] text-[rgb(var(--apex-primary))] dark:bg-[rgb(var(--apex-primary))] dark:text-[#111317]"
                      : "text-black/55 dark:text-white/55"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-[22px] border border-black/[0.05] bg-white p-1.5 shadow-2xs dark:border-white/10 dark:bg-[#16181d]">
          {historyTab === "payments"
            ? paymentHistory.map((item, idx) => (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center justify-between gap-2.5 px-3 py-2.5",
                    idx < paymentHistory.length - 1 &&
                      "border-b border-black/[0.05] dark:border-white/[0.07]"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#111317] text-[rgb(var(--apex-primary))]">
                      <FileText className="h-4 w-4" strokeWidth={2.1} />
                    </span>
                    <div className="min-w-0">
                      <strong className="block truncate text-xs font-extrabold text-[#111317] dark:text-white">
                        {item.title}
                      </strong>
                      <p className="m-0 truncate text-[10.5px] font-medium text-[var(--ap-muted)] tabular-nums">
                        {item.method} · {item.txnId}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <div className="text-right">
                      <strong className="block text-xs font-extrabold text-[#111317] tabular-nums dark:text-white">
                        {formatINR(item.amount)}
                      </strong>
                      <span className="text-[9.5px] font-bold text-[#16a34a] dark:text-[#4ade80]">
                        {item.status}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToast(`${item.title} receipt downloaded`)}
                      aria-label={`Download ${item.title} invoice`}
                      className="grid h-7 w-7 place-items-center rounded-full bg-black/[0.05] text-[#111317] transition active:scale-90 dark:bg-white/10 dark:text-white"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.3} />
                    </button>
                  </div>
                </div>
              ))
            : subscriptionHistory.map((sub, idx) => (
                <div
                  key={sub.id}
                  className={cn(
                    "flex items-center justify-between gap-2.5 px-3 py-2.5",
                    idx < subscriptionHistory.length - 1 &&
                      "border-b border-black/[0.05] dark:border-white/[0.07]"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#111317] text-[rgb(var(--apex-primary))]">
                      <ShieldCheck className="h-4 w-4" strokeWidth={2.1} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <strong className="truncate text-xs font-extrabold text-[#111317] dark:text-white">
                          {sub.planName}
                        </strong>
                        <span
                          className={cn(
                            "rounded-full px-1.5 py-[1px] text-[8.5px] font-extrabold uppercase",
                            sub.status === "Active"
                              ? "bg-[#22c55e]/15 text-[#15803d] dark:text-[#4ade80]"
                              : "bg-black/[0.06] text-black/55 dark:bg-white/10 dark:text-white/60"
                          )}
                        >
                          {sub.status}
                        </span>
                      </div>
                      <p className="m-0 truncate text-[10px] font-medium text-[var(--ap-muted)] tabular-nums">
                        {sub.cycle} · {sub.detail}
                      </p>
                    </div>
                  </div>
                  <strong className="shrink-0 text-xs font-extrabold text-[#111317] tabular-nums dark:text-white">
                    {formatINR(sub.amount)}
                  </strong>
                </div>
              ))}
        </div>
      </section>

      {/* Renew Plans Modal Sheet Portal */}
      {overlayRoot ? createPortal(renewModal, overlayRoot) : renewModal}
      {overlayRoot ? createPortal(razorpayModal, overlayRoot) : razorpayModal}
    </motion.div>
  );
}

export function MemberNotificationsPage(props: MemberNotificationsViewProps) {
  return <MemberNotificationsView {...props} />;
}

export function MemberChatPage({
  messages,
  onSendMessage,
}: {
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
}) {
  const [draft, setDraft] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSendMessage(text);
    setDraft("");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-1 flex-col px-3.5 pt-2 pb-4"
    >
      {/* Coach Header */}
      <div className="mb-2.5 flex items-center justify-center gap-2 rounded-2xl border border-black/[0.05] bg-white/85 px-3 py-2 shadow-2xs backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]">
        <div className="relative grid h-8 w-8 place-items-center rounded-full bg-[#111317] text-[11px] font-extrabold text-[rgb(var(--apex-primary))]">
          VN
          <span className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[rgb(var(--apex-primary))] dark:border-[#111]" />
        </div>
        <div className="text-left">
          <p className="m-0 text-[13px] leading-tight font-extrabold tracking-tight">Coach Vikram Nair</p>
          <p className="m-0 text-[10px] font-semibold text-[#3f6212] dark:text-apex-primary">
            Online · Head Coach
          </p>
        </div>
      </div>

      {/* Chat Thread */}
      <div
        className="flex flex-1 flex-col gap-2.5 rounded-[24px] border border-black/[0.05] bg-white/80 p-3.5 shadow-[0_1px_0_rgba(255,255,255,0.95)_inset,0_10px_24px_-8px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.05]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 85% 15%, rgb(var(--apex-primary) / 0.08), transparent 45%)",
        }}
      >
        <div className="mx-auto mb-1 rounded-full bg-black/[0.045] px-2.5 py-0.5 text-[10px] font-semibold text-apex-muted dark:bg-white/10">
          Today
        </div>
        {messages.map((m) => {
          const isMe = m.sender === "member";
          return (
            <div
              key={m.id}
              className={cn("flex max-w-[82%] flex-col gap-0.5", isMe ? "self-end items-end" : "self-start items-start")}
            >
              <div
                className={cn(
                  "rounded-[18px] px-3.5 py-2.5 text-[13px] leading-relaxed shadow-2xs",
                  isMe
                    ? "rounded-br-[5px] bg-[rgb(var(--apex-primary))] text-[rgb(var(--apex-on-primary))] font-medium"
                    : "rounded-bl-[5px] bg-[#f1f3f5] text-apex-heading dark:bg-white/10"
                )}
              >
                {m.text}
              </div>
              <span className="inline-flex items-center gap-1 px-1 text-[10px] font-medium text-apex-muted tabular-nums">
                {m.time}
                {isMe && <CheckCheck className="h-3 w-3 text-[#3f6212] dark:text-apex-primary" strokeWidth={2.3} />}
              </span>
            </div>
          );
        })}
      </div>

      {/* Floating Pill Composer */}
      <form onSubmit={submit} className="mt-2.5 flex items-center gap-2 rounded-full border border-black/[0.06] bg-white/85 p-1.5 pl-4 shadow-[0_1px_0_rgba(255,255,255,0.95)_inset,0_8px_20px_-6px_rgba(15,23,42,0.1)] backdrop-blur-xl dark:border-white/15 dark:bg-[#1c1c1e]/85">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Message Coach Vikram…"
          className="min-w-0 flex-1 border-0 bg-transparent py-1.5 text-[13px] text-black outline-none placeholder:text-black/40 dark:text-white dark:placeholder:text-white/40"
        />
        <button
          type="submit"
          aria-label="Send message"
          disabled={!draft.trim()}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[rgb(var(--apex-primary))] text-[rgb(var(--apex-on-primary))] shadow-sm transition active:scale-95 disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </motion.div>
  );
}
