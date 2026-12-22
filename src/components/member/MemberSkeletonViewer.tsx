"use client";

import { cn } from "@/lib/cn";
import type { MemberPageId } from "@/data/memberData";

function Bone({
  className,
  darkSurface = false,
}: {
  className?: string;
  darkSurface?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "block rounded-full",
        darkSurface ? "apex-skeleton-dark" : "apex-skeleton",
        className
      )}
    />
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-3.5 px-3.5 pt-2.5 pb-4">
      {/* Greeting Header */}
      <div className="flex flex-col gap-2.5">
        <div>
          <Bone className="h-6 w-48 rounded-lg" />
          <Bone className="mt-1.5 h-3.5 w-32" />
        </div>
        <div className="flex items-center justify-between gap-2">
          <Bone className="h-7 w-32" />
          <div className="flex flex-col items-end gap-1">
            <Bone className="h-2.5 w-20" />
            <Bone className="h-2.5 w-24" />
          </div>
        </div>
      </div>

      {/* 4 Quick Actions */}
      <div className="grid grid-cols-4 gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="flex flex-col items-center gap-1.5 rounded-[18px] border border-black/[0.06] bg-white/80 px-1.5 py-2.5 dark:border-white/10 dark:bg-white/[0.04]"
          >
            <Bone className="h-8 w-8 rounded-xl" />
            <Bone className="h-2.5 w-10" />
          </div>
        ))}
      </div>

      {/* Luxury ATM Card Deck Skeleton (Left + Center + Right Peeks) */}
      <div className="flex flex-col">
        <div className="mb-2.5 flex items-center justify-between px-0.5">
          <div className="flex items-center gap-2">
            <Bone className="h-4 w-12 rounded-md" />
            <Bone className="h-4 w-16" />
          </div>
          <Bone className="h-3 w-18" />
        </div>

        <div className="relative -mx-3.5 h-[214px] overflow-hidden pt-1">
          {/* Left Peeking Card */}
          <div className="absolute top-1 left-[7%] h-[204px] w-[86%] -translate-x-[99%] scale-[0.93] rounded-[22px] border border-black/10 bg-black/[0.06] p-4 dark:border-white/10 dark:bg-white/[0.05]" />

          {/* Center Platinum Card */}
          <div className="relative z-10 mx-auto flex h-[204px] w-[86%] flex-col justify-between rounded-[22px] border border-white/15 bg-[#12141a] p-4 shadow-[0_18px_36px_-12px_rgba(0,0,0,0.45)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bone darkSurface className="h-4 w-11 rounded-md" />
                <Bone darkSurface className="h-4 w-14" />
              </div>
              <Bone darkSurface className="h-4 w-4 rounded-md" />
            </div>

            <div className="flex items-center justify-between">
              <Bone darkSurface className="h-6 w-9 rounded-md" />
              <Bone darkSurface className="h-3 w-20" />
            </div>

            <div className="flex items-end justify-between">
              <div className="space-y-1.5">
                <Bone darkSurface className="h-2.5 w-28" />
                <Bone darkSurface className="h-5 w-24 rounded-md" />
              </div>
              <Bone darkSurface className="h-3.5 w-16" />
            </div>
          </div>

          {/* Right Peeking Card */}
          <div className="absolute top-1 left-[7%] h-[204px] w-[86%] translate-x-[99%] scale-[0.93] rounded-[22px] border border-black/10 bg-black/[0.06] p-4 dark:border-white/10 dark:bg-white/[0.05]" />
        </div>

        <div className="mt-2 flex items-center justify-center gap-1.5">
          <Bone className="h-1.5 w-1.5" />
          <Bone className="h-1.5 w-5" />
          <Bone className="h-1.5 w-1.5" />
        </div>
      </div>

      {/* Gym Streak Dark Banner Skeleton */}
      <div className="flex h-[108px] items-center justify-between rounded-[22px] bg-[#111317] p-4">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <Bone darkSurface className="h-11 w-11 rounded-2xl" />
            <div className="space-y-1.5">
              <Bone darkSurface className="h-2.5 w-16" />
              <Bone darkSurface className="h-5 w-28 rounded-md" />
            </div>
          </div>
          <Bone darkSurface className="h-3 w-40" />
        </div>
        <Bone darkSurface className="h-16 w-16 rounded-2xl" />
      </div>

      {/* Daily Activity Skeleton */}
      <div className="rounded-[22px] border border-black/[0.06] bg-white/85 p-4 dark:border-white/10 dark:bg-white/[0.04]">
        <div className="mb-3 flex items-center justify-between">
          <Bone className="h-4 w-24 rounded-md" />
          <Bone className="h-5 w-20" />
        </div>
        <div className="flex items-center gap-4">
          <Bone className="h-[5.25rem] w-[5.25rem] shrink-0 rounded-full" />
          <div className="flex flex-1 flex-col gap-2.5">
            <Bone className="h-3.5 w-full" />
            <Bone className="h-3.5 w-5/6" />
            <Bone className="h-3.5 w-4/6" />
          </div>
        </div>
      </div>
    </div>
  );
}

function PlansSkeleton() {
  return (
    <div className="flex flex-col gap-3 px-3.5 pt-2.5 pb-4">
      <div className="flex items-center justify-between">
        <Bone className="h-9 w-48 rounded-full" />
        <Bone className="h-7 w-16 rounded-full" />
      </div>
      <div className="flex gap-2 overflow-hidden">
        {[0, 1, 2, 3].map((i) => (
          <Bone key={i} className="h-7 w-20 shrink-0 rounded-full" />
        ))}
      </div>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex min-h-[11.2rem] items-stretch justify-between rounded-[26px] border border-black/[0.06] bg-white p-3.5 dark:border-white/10 dark:bg-[#111317]"
        >
          <div className="flex w-[50%] flex-col justify-between py-1">
            <div className="space-y-2">
              <Bone className="h-4 w-20" />
              <Bone className="h-6 w-28 rounded-md" />
              <Bone className="h-3 w-full" />
            </div>
            <div className="flex gap-3">
              <Bone className="h-7 w-8 rounded-md" />
              <Bone className="h-7 w-8 rounded-md" />
              <Bone className="h-7 w-8 rounded-md" />
            </div>
            <Bone className="h-8 w-28 rounded-full" />
          </div>
          <Bone className="w-[44%] rounded-[20px]" />
        </div>
      ))}
    </div>
  );
}

function AttendanceSkeleton() {
  return (
    <div className="flex flex-col gap-3 px-3.5 pt-2.5 pb-4">
      <div className="flex h-[11rem] items-stretch justify-between rounded-[26px] border border-black/[0.06] bg-white p-3.5 dark:border-white/10 dark:bg-[#111317]">
        <div className="flex w-[50%] flex-col justify-between py-1">
          <Bone className="h-4 w-20" />
          <Bone className="h-7 w-28 rounded-md" />
          <Bone className="h-8 w-28 rounded-full" />
        </div>
        <Bone className="w-[44%] rounded-[20px]" />
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-[20px] border border-black/[0.06] bg-white p-3.5 dark:border-white/10 dark:bg-[#16181d]"
          >
            <Bone className="h-8 w-8 rounded-xl" />
            <Bone className="mt-3 h-3 w-16" />
            <Bone className="mt-1.5 h-5 w-20 rounded-md" />
          </div>
        ))}
      </div>
      <div className="rounded-[24px] border border-black/[0.06] bg-white p-4 dark:border-white/10 dark:bg-[#16181d]">
        <div className="mb-3 flex items-center justify-between">
          <Bone className="h-4 w-28 rounded-md" />
          <Bone className="h-4 w-16" />
        </div>
        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: 28 }).map((_, idx) => (
            <Bone key={idx} className="h-7 w-full rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}

function SettingsOrProfileSkeleton() {
  return (
    <div className="flex flex-col gap-3.5 px-3.5 pt-2.5 pb-4">
      <Bone className="h-10 w-full rounded-2xl" />
      <div className="rounded-[28px] border border-black/[0.06] bg-white p-3.5 dark:border-white/10 dark:bg-[#16181d]">
        <div className="flex h-[182px] flex-col justify-between rounded-[22px] bg-[#12141a] p-4">
          <div className="flex items-center justify-between">
            <Bone darkSurface className="h-4 w-28" />
            <Bone darkSurface className="h-8 w-8 rounded-full" />
          </div>
          <div className="flex items-center justify-between">
            <Bone darkSurface className="h-6 w-16 rounded-md" />
            <Bone darkSurface className="h-5 w-24" />
          </div>
          <div className="space-y-1.5">
            <Bone darkSurface className="h-3 w-36" />
            <Bone darkSurface className="h-5 w-32 rounded-md" />
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between px-1">
          <div className="space-y-1.5">
            <Bone className="h-4 w-32 rounded-md" />
            <Bone className="h-3 w-44" />
          </div>
          <Bone className="h-10 w-10 rounded-full" />
        </div>
      </div>
      <div className="rounded-[22px] border border-black/[0.06] bg-white p-3.5 dark:border-white/10 dark:bg-[#16181d]">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3 py-2.5">
            <Bone className="h-8 w-8 rounded-lg" />
            <div className="flex-1 space-y-1.5">
              <Bone className="h-3.5 w-32" />
              <Bone className="h-2.5 w-24" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MembershipPocketSkeleton() {
  return (
    <div className="flex flex-col gap-4 px-3.5 pt-2.5 pb-4">
      <div className="flex items-center justify-between">
        <Bone className="h-9 w-9 rounded-full" />
        <Bone className="h-4 w-28 rounded-md" />
        <Bone className="h-9 w-9 rounded-full" />
      </div>

      {/* Stacked Wallet Pocket Silhouette */}
      <div className="mx-auto w-full max-w-[356px] pt-1">
        <div className="space-y-1 px-3.5">
          <Bone className="h-11 w-full rounded-t-[18px] rounded-b-none" />
          <Bone className="-mt-3 h-11 w-full rounded-t-[18px] rounded-b-none" />
          <Bone className="-mt-3 h-11 w-full rounded-t-[18px] rounded-b-none" />
        </div>
        <div className="-mt-4 flex h-[132px] items-end justify-between rounded-[24px] bg-[#16181d] p-5">
          <div className="space-y-2">
            <Bone darkSurface className="h-3 w-28" />
            <Bone darkSurface className="h-7 w-32 rounded-md" />
            <Bone darkSurface className="h-2.5 w-36" />
          </div>
          <div className="flex flex-col items-end gap-2">
            <Bone darkSurface className="h-8 w-8 rounded-full" />
            <Bone darkSurface className="h-6 w-16" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <Bone className="h-10 w-full rounded-full" />
        <Bone className="h-10 w-10 rounded-full" />
        <Bone className="h-10 w-full rounded-full" />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Bone className="h-24 w-full rounded-[20px]" />
        <Bone className="h-24 w-full rounded-[20px]" />
      </div>
    </div>
  );
}

function GenericSubpageSkeleton() {
  return (
    <div className="flex flex-col gap-3.5 px-3.5 pt-2.5 pb-4">
      <div className="flex items-center justify-between">
        <Bone className="h-9 w-9 rounded-full" />
        <Bone className="h-4 w-32 rounded-md" />
        <Bone className="h-9 w-9 rounded-full" />
      </div>
      <div className="rounded-[24px] border border-black/[0.06] bg-white p-4 dark:border-white/10 dark:bg-[#16181d]">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-3 py-2.5">
            <Bone className="h-9 w-9 rounded-xl" />
            <div className="flex-1 space-y-1.5">
              <Bone className="h-3.5 w-36" />
              <Bone className="h-2.5 w-48" />
            </div>
          </div>
        ))}
      </div>
      <Bone className="h-32 w-full rounded-[24px]" />
    </div>
  );
}

export default function MemberSkeletonViewer({
  page = "dashboard",
}: {
  page?: MemberPageId;
}) {
  return (
    <div role="status" aria-label="Loading view" aria-busy="true">
      {page === "dashboard" ? (
        <DashboardSkeleton />
      ) : page === "my-workout" || page === "my-diet" ? (
        <PlansSkeleton />
      ) : page === "my-attendance" ? (
        <AttendanceSkeleton />
      ) : page === "settings" || page === "my-profile" ? (
        <SettingsOrProfileSkeleton />
      ) : page === "membership-details" ? (
        <MembershipPocketSkeleton />
      ) : (
        <GenericSubpageSkeleton />
      )}
    </div>
  );
}
