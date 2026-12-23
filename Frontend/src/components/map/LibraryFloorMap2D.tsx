"use client";

import { useRouter } from "next/navigation";
import type { Rack } from "@/types";

interface LibraryFloorMap2DProps {
  targetRack: Rack;
  floorRacks: Rack[];
  bookId?: string | null;
}

export function LibraryFloorMap2D({
  targetRack,
  floorRacks,
  bookId,
}: LibraryFloorMap2DProps) {
  const router = useRouter();

  const points = targetRack.route_path.length > 0
    ? targetRack.route_path
    : [
        { x: 270, y: 360 },
        { x: 270, y: 220 },
        {
          x: Math.round(targetRack.map_x + targetRack.map_width / 2),
          y: 220,
        },
        {
          x: Math.round(targetRack.map_x + targetRack.map_width / 2),
          y: Math.round(targetRack.map_y + targetRack.map_height),
        },
      ];

  const polylineStr = points.map((p) => `${p.x},${p.y}`).join(" ");
  const startPoint = points[0];

  function handleSelectRack(code: string) {
    if (code.toLowerCase() === targetRack.code.toLowerCase()) return;
    const query = bookId ? `?bookId=${encodeURIComponent(bookId)}` : "";
    router.push(`/denah/${encodeURIComponent(code)}${query}`);
  }

  return (
    <div className="rounded-[16px] border border-[#DCE1EC] bg-white p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-[18px] font-bold text-[#172349]">
          Denah perpustakaan
        </h2>
        <span className="rounded-full bg-[#EDF1FF] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-[#294BB8]">
          Lantai {targetRack.floor}
        </span>
      </div>

      {/* 2D Top-Down Floor Canvas */}
      <div className="overflow-hidden rounded-[12px] bg-[#F5F4EF] p-3 sm:p-4">
        <svg
          viewBox="0 0 700 420"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Denah 2D menuju ${targetRack.name} ${targetRack.theme_name || ""}`}
        >
          <defs>
            <marker
              id="route-arrow"
              markerWidth="7"
              markerHeight="7"
              refX="5"
              refY="3.5"
              orient="auto"
            >
              <path
                d="M0,0 L7,3.5 L0,7"
                fill="none"
                stroke="#294BB8"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </marker>
          </defs>

          {/* Structural Reading Zones */}
          <rect x="20" y="20" width="290" height="200" rx="8" fill="#EAECEB" />
          <rect x="390" y="20" width="290" height="200" rx="8" fill="#EAECEB" />
          <rect x="20" y="275" width="290" height="125" rx="8" fill="#EAECEB" />
          <rect x="390" y="275" width="290" height="125" rx="8" fill="#EAECEB" />

          {/* Main Corridors (white) */}
          <rect x="310" y="20" width="80" height="380" fill="#FDFDFB" />
          <rect x="20" y="220" width="660" height="55" fill="#FDFDFB" />

          {/* Racks from DB */}
          {floorRacks.map((rk) => {
            const isTarget = rk.code.toLowerCase() === targetRack.code.toLowerCase();
            return (
              <g
                key={rk.id}
                onClick={() => handleSelectRack(rk.code)}
                className={isTarget ? "" : "cursor-pointer"}
              >
                <rect
                  x={rk.map_x}
                  y={rk.map_y}
                  width={rk.map_width}
                  height={rk.map_height}
                  rx="12"
                  fill={isTarget ? "#DFE7FF" : "#FFFFFF"}
                  stroke={isTarget ? "#294BB8" : "#DCE1EC"}
                  strokeWidth={isTarget ? "2" : "1.5"}
                />
                <text
                  x={rk.map_x + 18}
                  y={rk.map_y + 34}
                  fill={isTarget ? "#294BB8" : "#172349"}
                  fontSize="17"
                  fontWeight="700"
                  fontFamily="var(--font-plus-jakarta-sans), sans-serif"
                >
                  {rk.code} · {rk.theme_name || rk.zone_label || rk.name}
                </text>
                <text
                  x={rk.map_x + 18}
                  y={rk.map_y + 56}
                  fill={isTarget ? "#294BB8" : "#55617C"}
                  fontSize="13"
                  fontWeight="500"
                  fontFamily="var(--font-plus-jakarta-sans), sans-serif"
                >
                  {isTarget ? "Rak tujuan" : rk.zone_label || `Sisi ${rk.side_direction}`}
                </text>

                {/* Miniature shelf icon bars */}
                {[0, 1, 2].map((idx) => (
                  <rect
                    key={idx}
                    x={rk.map_x + 18 + idx * 16}
                    y={rk.map_y + rk.map_height - 32}
                    width="10"
                    height="18"
                    rx="2"
                    fill={isTarget ? "#768EF0" : "#C5CBD8"}
                  />
                ))}
              </g>
            );
          })}

          {/* Route Polyline with Arrowhead */}
          <polyline
            points={polylineStr}
            fill="none"
            stroke="#294BB8"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            markerEnd="url(#route-arrow)"
          />

          {/* Starting Point Marker */}
          <circle cx={startPoint.x} cy={startPoint.y} r="10" fill="#FFFFFF" />
          <circle cx={startPoint.x} cy={startPoint.y} r="7" fill="#294BB8" />
          <text
            x={startPoint.x}
            y={startPoint.y + 26}
            textAnchor="middle"
            fill="#294BB8"
            fontSize="13"
            fontWeight="700"
            fontFamily="var(--font-plus-jakarta-sans), sans-serif"
          >
            Layar pencarian
          </text>
        </svg>
      </div>

      {/* Map Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px] font-semibold text-[#55617C]">
        <span className="inline-flex items-center gap-2 text-[#294BB8]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#294BB8]" />
          Posisi Anda
        </span>
        <span className="inline-flex items-center gap-2 text-[#294BB8]">
          <span className="h-1 w-5 rounded-full bg-[#294BB8]" />
          Rute yang disarankan
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded-[3px] border border-[#294BB8] bg-[#DFE7FF]" />
          Rak tujuan
        </span>
      </div>
    </div>
  );
}
