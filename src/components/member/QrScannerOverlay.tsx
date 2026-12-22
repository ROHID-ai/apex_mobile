"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Flashlight, FlashlightOff, Loader2, QrCode, X } from "lucide-react";
import { RocketSuccessTickAnimation } from "@/components/member/SuccessTickAnimation";
import { cn } from "@/lib/cn";

export interface AttendanceSuccessInfo {
  checkedOut: boolean;
  time: string;
  detail?: string;
}

interface QrScannerOverlayProps {
  open: boolean;
  activeSession: boolean;
  successInfo: AttendanceSuccessInfo | null;
  onSimulateScan: () => void;
  onCloseScanner: () => void;
  onCloseSuccess: () => void;
}

export default function QrScannerOverlay({
  open,
  activeSession,
  successInfo,
  onSimulateScan,
  onCloseScanner,
  onCloseSuccess,
}: QrScannerOverlayProps) {
  const [torchOn, setTorchOn] = useState(false);
  const [processing, setProcessing] = useState(false);

  const handleTapScan = () => {
    if (processing) return;
    setProcessing(true);
    window.setTimeout(() => {
      setProcessing(false);
      onSimulateScan();
    }, 850);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="qr-scanner"
            className="qs-root"
            role="dialog"
            aria-modal="true"
            aria-label="Scan QR code"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {/* Simulated dark gym camera ambient backdrop */}
            <div
              className="absolute inset-0 bg-cover bg-center opacity-35 blur-[2px]"
              style={{
                backgroundImage: "url('/member/dashboard/journey.png')",
              }}
            />
            {torchOn && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: "radial-gradient(circle at 50% 45%, rgba(255,248,210,0.28), transparent 60%)",
                }}
              />
            )}

            {/* Viewfinder stage */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center pb-20">
              <motion.div
                className={cn("qs-frame", processing && "is-locked")}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="qs-corner qs-tl" />
                <span className="qs-corner qs-tr" />
                <span className="qs-corner qs-bl" />
                <span className="qs-corner qs-br" />
                {!processing && <span className="qs-line" />}
                {processing ? (
                  <span className="absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-[#34d672] backdrop-blur-md">
                    <Loader2 className="h-7 w-7 animate-spin" strokeWidth={2.2} />
                  </span>
                ) : (
                  <div className="flex h-full w-full items-center justify-center opacity-25">
                    <QrCode className="h-24 w-24 text-white" strokeWidth={1.2} />
                  </div>
                )}
              </motion.div>
            </div>

            {/* Top bar */}
            <div className="qs-topbar absolute inset-x-0 flex items-center justify-between px-4 py-3">
              <button
                type="button"
                onClick={onCloseScanner}
                disabled={processing}
                aria-label="Close scanner"
                className="grid h-10 w-10 place-items-center rounded-full bg-white/15 text-white backdrop-blur-md transition hover:bg-white/25"
              >
                <X className="h-5 w-5" strokeWidth={2.2} />
              </button>
              <p className="m-0 text-sm font-semibold tracking-tight text-white">
                {activeSession ? "Scan Check-Out QR" : "Scan QR code"}
              </p>
              <button
                type="button"
                onClick={() => setTorchOn((v) => !v)}
                aria-label="Toggle flashlight"
                className={cn(
                  "grid h-10 w-10 place-items-center rounded-full backdrop-blur-md transition",
                  torchOn ? "bg-[#ffd60a] text-black" : "bg-white/15 text-white hover:bg-white/25"
                )}
              >
                {torchOn ? <FlashlightOff className="h-4 w-4" /> : <Flashlight className="h-4 w-4" />}
              </button>
            </div>

            {/* Bottom Controls */}
            <div className="qs-controls absolute inset-x-0 flex flex-col items-center gap-3 px-5">
              <div
                className={cn(
                  "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold backdrop-blur-xl",
                  processing
                    ? "bg-[#34d672]/20 text-[#b8ffd2] ring-1 ring-[#34d672]/50"
                    : "bg-white/15 text-white ring-1 ring-white/20"
                )}
              >
                {processing ? "QR detected — marking attendance…" : "Align the gym QR code within the frame"}
              </div>

              <button
                type="button"
                onClick={handleTapScan}
                disabled={processing}
                className="inline-flex w-full max-w-[260px] items-center justify-center gap-2 rounded-full bg-[#34d672] px-5 py-3 text-sm font-extrabold text-black shadow-[0_10px_28px_rgba(52,214,114,0.4)] transition active:scale-95 disabled:opacity-60"
              >
                <QrCode className="h-4 w-4" strokeWidth={2.3} />
                {activeSession ? "Complete Check-Out Scan" : "Simulate Check-In Scan"}
              </button>

              <p className="m-0 max-w-[18rem] text-center text-[11px] leading-relaxed text-white/60">
                Point at the front desk check-in or check-out QR poster to log your visit.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Attendance Marked Confirmation */}
      <AnimatePresence>
        {successInfo && (
          <motion.div
            key="attendance-success"
            className="qs-success"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCloseSuccess}
          >
            <RocketSuccessTickAnimation size="md" className="mb-6" />

            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="m-0 text-2xl font-extrabold tracking-tight text-white"
            >
              Attendance marked
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22 }}
              className="m-0 mt-1.5 text-sm font-medium text-white/75"
            >
              {successInfo.checkedOut ? "Checked out" : "Checked in"} · {successInfo.time}
            </motion.p>
            {successInfo.detail && (
              <motion.span
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.28 }}
                className="mt-3 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#b8ffd2] ring-1 ring-[#34d672]/40"
              >
                {successInfo.detail}
              </motion.span>
            )}

            <button
              type="button"
              onClick={onCloseSuccess}
              className="mt-10 rounded-full bg-white px-8 py-2.5 text-sm font-bold text-black transition active:scale-95"
            >
              Done
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
