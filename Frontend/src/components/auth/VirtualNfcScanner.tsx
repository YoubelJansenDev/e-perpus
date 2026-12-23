"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Nfc } from "lucide-react";

interface VirtualNfcScannerProps {
  onScanComplete: () => Promise<void>;
  busy?: boolean;
  error?: string | null;
}

const HOLD_DURATION_MS = 1200;
const RING_RADIUS = 38;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function VirtualNfcScanner({
  onScanComplete,
  busy = false,
  error = null,
}: VirtualNfcScannerProps) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [detected, setDetected] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const completedRef = useRef(false);

  const cancelFrame = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => cancelFrame();
  }, [cancelFrame]);

  const finishHold = useCallback(async () => {
    cancelFrame();
    completedRef.current = true;
    setHolding(false);
    setProgress(1);
    setDetected(true);
    setHint(null);

    try {
      await onScanComplete();
    } catch {
      completedRef.current = false;
      setDetected(false);
      setProgress(0);
    }
  }, [cancelFrame, onScanComplete]);

  const startHold = useCallback(() => {
    if (busy || detected || holding) return;
    setHint(null);
    setHolding(true);
    completedRef.current = false;
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const ratio = Math.min(elapsed / HOLD_DURATION_MS, 1);
      setProgress(ratio);

      if (ratio >= 1) {
        void finishHold();
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [busy, detected, finishHold, holding]);

  const stopHold = useCallback(() => {
    if (completedRef.current) return;
    if (holding) {
      cancelFrame();
      setHolding(false);
      if (progress < 1) {
        setProgress(0);
        setHint("Tahan ikon kartu NFC selama ±1 detik hingga lingkaran penuh.");
      }
    }
  }, [cancelFrame, holding, progress]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === " " || e.key === "Enter") && !e.repeat) {
      e.preventDefault();
      startHold();
    }
  };

  const handleKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      stopHold();
    }
  };

  const dashOffset = RING_CIRCUMFERENCE * (1 - progress);

  return (
    <div className="rounded-[16px] border border-[#DCE1EC] bg-white px-6 py-8 text-center">
      <div className="relative mx-auto mb-5 flex h-[92px] w-[92px] items-center justify-center">
        <svg
          className="absolute inset-0 h-full w-full -rotate-90"
          viewBox="0 0 92 92"
          aria-hidden="true"
        >
          <circle
            cx="46"
            cy="46"
            r={RING_RADIUS}
            stroke="#EDF1FF"
            strokeWidth="5"
            fill="none"
          />
          <circle
            cx="46"
            cy="46"
            r={RING_RADIUS}
            stroke={detected ? "#21664F" : "#294BB8"}
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>

        <button
          type="button"
          onPointerDown={startHold}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          onPointerCancel={stopHold}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          disabled={busy}
          aria-label="Tahan untuk simulasi tempel kartu NFC virtual"
          className={`relative z-10 flex h-[64px] w-[64px] select-none touch-none cursor-pointer items-center justify-center rounded-[16px] transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294BB8] ${
            detected
              ? "bg-[#E3F3EB] text-[#21664F]"
              : holding
                ? "scale-95 bg-[#DFE7FF] text-[#294BB8]"
                : "bg-[#EDF1FF] text-[#294BB8] hover:bg-[#DFE7FF]"
          }`}
        >
          {detected ? (
            <Check className="h-7 w-7" strokeWidth={2.2} />
          ) : (
            <Nfc className="h-7 w-7" strokeWidth={1.75} />
          )}
        </button>
      </div>

      <h2 className="text-[17px] font-bold text-[#172349]">
        {detected
          ? "Kartu NFC terdeteksi!"
          : holding
            ? "Membaca kartu NFC..."
            : "Tahan ikon NFC untuk absen"}
      </h2>
      <p className="mt-1.5 text-[13px] text-[#55617C]">
        {detected
          ? "Mencatat kunjungan Anda ke Perpustakaan Karawang."
          : "Mode NFC virtual aktif — tekan & tahan logo di atas hingga penuh."}
      </p>

      <div className="mt-4 flex justify-center">
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12px] font-bold ${
            detected
              ? "bg-[#E3F3EB] text-[#21664F]"
              : holding
                ? "bg-[#DFE7FF] text-[#294BB8]"
                : "bg-[#EDF1FF] text-[#294BB8]"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              detected
                ? "bg-[#21664F]"
                : holding
                  ? "animate-pulse bg-[#294BB8]"
                  : "bg-[#294BB8]"
            }`}
          />
          {detected
            ? "Kartu terdeteksi"
            : holding
              ? `Memindai ${Math.round(progress * 100)}%`
              : "Menunggu kartu"}
        </span>
      </div>

      {hint ? (
        <p className="mt-3 text-[12px] font-medium text-[#945527]">{hint}</p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-[10px] bg-[#FBE3E3] px-3 py-2 text-[12px] font-semibold text-[#922C38]"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
