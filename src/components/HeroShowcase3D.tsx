"use client";

import { useCallback, useRef, useState, type PointerEvent } from "react";
import { Clock, Coffee, FileSpreadsheet, Moon, Sparkles, TrendingUp } from "lucide-react";

const MINI_BARS = [42, 68, 55, 84, 72, 96, 78] as const;

export function HeroShowcase3D() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const [tilt, setTilt] = useState({ rx: 6, ry: -8, gx: 50, gy: 35 });

  const handlePointerMove = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    const node = stageRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    const nextRy = (x - 0.5) * 18;
    const nextRx = (0.5 - y) * 14;
    const nextGx = Math.round(x * 100);
    const nextGy = Math.round(y * 100);

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = requestAnimationFrame(() => {
      setTilt({ rx: nextRx, ry: nextRy, gx: nextGx, gy: nextGy });
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }
    setTilt({ rx: 6, ry: -8, gx: 50, gy: 35 });
  }, []);

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="perspective-stage relative mx-auto my-2 w-full max-w-[430px] select-none py-6"
    >
      {/* Subtle 3D glowing ambient halo behind card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full bg-sky-400/25 blur-3xl"
      />

      <div className="animate-float-3d">
        <div
          className="preserve-3d relative rounded-3xl border border-white/20 bg-gradient-to-br from-white/14 via-white/8 to-sky-950/35 p-6 shadow-[0_30px_80px_-20px_rgba(2,12,27,0.75)] backdrop-blur-xl transition-transform duration-300 ease-out"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          {/* Dynamic Specular Light Sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-3xl opacity-55 transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(125,211,252,0.22), transparent 55%)`,
            }}
          />

          {/* Floating 3D Pill Top-Right */}
          <div className="animate-float-badge pointer-events-none absolute -right-4 -top-5 z-20 flex items-center gap-2 rounded-2xl border border-cyan-300/40 bg-[#072646]/90 px-3.5 py-2 shadow-xl backdrop-blur-md">
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-cyan-400/20 text-cyan-300">
              <TrendingUp className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <p className="text-[10px] font-medium text-sky-200/80">วันนี้</p>
              <p className="text-sm font-bold text-white tabular-nums">+฿1,350</p>
            </div>
          </div>

          {/* Floating 3D Pill Bottom-Left */}
          <div className="animate-float-badge-alt pointer-events-none absolute -bottom-5 -left-4 z-20 flex items-center gap-2.5 rounded-2xl border border-white/25 bg-white/95 px-3.5 py-2.5 text-[#0c1b33] shadow-2xl">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#e0f2fe] text-[#0369a1]">
              <Clock className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <p className="text-xs font-bold tabular-nums">08:30 – 17:30</p>
              <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-amber-700">
                <Coffee className="h-3 w-3" />
                หักพัก 1 ชม. · สุทธิ 8 ชม.
              </p>
            </div>
          </div>

          {/* Inner Card Content (Depth Layer 1) */}
          <div className="depth-layer-1 relative z-10">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/25 bg-sky-400/15 px-2.5 py-1 text-[11px] font-semibold text-sky-200">
                <Sparkles className="h-3 w-3" />
                สรุปรายได้เรียลไทม์
              </span>
              <span className="text-[11px] font-medium text-sky-200/75 tabular-nums">
                ธ.ค. 2569
              </span>
            </div>

            <div className="mt-5">
              <p className="text-xs font-medium text-sky-200/80">รายได้รวมเดือนนี้</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold tracking-tight text-white tabular-nums">
                  ฿18,450.00
                </span>
                <span className="rounded-md bg-emerald-400/20 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-300 tabular-nums">
                  +14.2%
                </span>
              </div>
            </div>

            {/* Glowing Animated SVG Sparkline */}
            <div className="mt-4 h-16 w-full overflow-hidden rounded-xl border border-white/10 bg-[#05182e]/50 px-2 pt-2">
              <svg
                viewBox="0 0 280 56"
                fill="none"
                className="h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="sparkLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="55%" stopColor="#22d3ee" />
                    <stop offset="100%" stopColor="#a5f3fc" />
                  </linearGradient>
                </defs>
                <path
                  d="M4 44 C 34 38, 48 26, 78 30 C 108 34, 128 16, 162 20 C 194 24, 214 10, 246 12 C 260 13, 270 6, 276 4 L 276 56 L 4 56 Z"
                  fill="url(#sparkFill)"
                />
                <path
                  d="M4 44 C 34 38, 48 26, 78 30 C 108 34, 128 16, 162 20 C 194 24, 214 10, 246 12 C 260 13, 270 6, 276 4"
                  stroke="url(#sparkLine)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="animate-sparkline"
                />
                <circle cx="276" cy="4" r="3.5" fill="#a5f3fc" />
              </svg>
            </div>

            {/* Compact Weekly Rhythm Bars + Mini Stats */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-white/10 bg-white/8 px-3 py-2">
                <p className="text-[10px] text-sky-200/75">ชั่วโมงรวม</p>
                <p className="mt-0.5 text-xs font-bold text-white tabular-nums">
                  142 ชม.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/8 px-3 py-2">
                <p className="text-[10px] text-sky-200/75">OT พิเศษ</p>
                <p className="mt-0.5 text-xs font-bold text-cyan-300 tabular-nums">
                  +12.5 ชม.
                </p>
              </div>
              <div className="flex items-end justify-between gap-1 rounded-xl border border-white/10 bg-white/8 px-2.5 py-2">
                {MINI_BARS.map((height, idx) => (
                  <span
                    key={idx}
                    className="w-1.5 rounded-full bg-gradient-to-t from-sky-500/70 to-cyan-300"
                    style={{ height: `${Math.round(height * 0.24)}px` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ultra-Minimal 3 Feature Chips (Short & Clean) */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-medium text-sky-100 backdrop-blur-sm">
          <Clock className="h-3.5 w-3.5 text-cyan-300" />
          แม่นยำระดับนาที
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-medium text-sky-100 backdrop-blur-sm">
          <Moon className="h-3.5 w-3.5 text-cyan-300" />
          กะข้ามคืน & OT
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-medium text-sky-100 backdrop-blur-sm">
          <FileSpreadsheet className="h-3.5 w-3.5 text-cyan-300" />
          Excel / PDF
        </span>
      </div>
    </div>
  );
}
