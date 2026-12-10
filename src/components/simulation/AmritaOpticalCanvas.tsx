import React, { useRef, useState } from 'react';
import { Sparkles, Eye, EyeOff } from 'lucide-react';
import { useLab } from '../../context/LabContext';
import { HELP_TOUR_STEPS, RACK_INSTRUMENTS } from '../../data/educationalContent';
import {
  degToRad,
  formatSevenSegmentCurrent,
  MATERIAL_OPTIONS,
  MEDIUM_OPTIONS,
} from '../../physics/brewsterPhysics';
import { InstrumentId } from '../../types/lab';

// Bench X positions left-to-right: currentUnit -> detector -> materialHolder -> polariser -> emitter
const BENCH_SLOTS: Record<InstrumentId, { x: number; label: string }> = {
  currentUnit: { x: 90, label: 'Current Output Unit' },
  detector: { x: 222, label: 'Detector' },
  materialHolder: { x: 370, label: 'Material Holder' },
  polariser: { x: 506, label: 'Polariser' },
  emitter: { x: 618, label: 'Emitter' },
};

const RACK_SLOTS_X = [82, 214, 348, 484, 616];

export const AmritaOpticalCanvas: React.FC = () => {
  const {
    placed,
    allPlaced,
    placeInstrument,
    autoAssembleAll,
    viewMode,
    lightOn,
    plateAngle,
    showResult,
    showLaserRays,
    setShowLaserRays,
    mediumId,
    materialId,
    physics,
    helpOpen,
    setHelpOpen,
    helpStep,
    setHelpStep,
  } = useLab();

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingId, setDraggingId] = useState<InstrumentId | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const mediumObj = MEDIUM_OPTIONS.find((m) => m.id === mediumId) ?? MEDIUM_OPTIONS[0];
  const materialObj = MATERIAL_OPTIONS.find((m) => m.id === materialId) ?? MATERIAL_OPTIONS[0];

  const getSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 700,
      y: ((clientY - rect.top) / rect.height) * 560,
    };
  };

  const handleRackPointerDown = (id: InstrumentId) => (e: React.PointerEvent) => {
    if (placed[id]) return;
    e.stopPropagation();
    const pt = getSvgCoords(e.clientX, e.clientY);
    setDraggingId(id);
    setDragPos(pt);
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingId) return;
    setDragPos(getSvgCoords(e.clientX, e.clientY));
  };

  const handlePointerUp = () => {
    if (!draggingId) return;
    // Check if dropped anywhere near the optical bench (y > 240) or near its target slot, OR treat click as place
    const target = BENCH_SLOTS[draggingId];
    const distToSlot = Math.hypot(dragPos.x - target.x, dragPos.y - 380);
    if (dragPos.y > 235 || distToSlot < 120) {
      placeInstrument(draggingId);
    }
    setDraggingId(null);
  };

  // Magnified protractor geometry at (370, 126)
  const protCx = 370;
  const protCy = 126;
  const protR = 88;
  const protTicks = Array.from({ length: 72 }, (_, i) => i * 5);

  // Ray geometry centered on Material Holder (x = 370)
  const sidePlateCy = 365;
  const topPlateCy = 378;
  const activePlateCy = viewMode === 'side' ? sidePlateCy : topPlateCy;

  // Compute rays in XY plane around plate center:
  // Incident beam comes horizontally from Emitter (right -> left) along (-1, 0)
  // At plateAngle = 0, plate normal points along (+1, 0) (facing emitter), plate surface is vertical.
  const thetaSignedRad = degToRad(plateAngle);
  const theta1AbsRad = degToRad(Math.min(89.9, Math.abs(plateAngle)));
  const theta2AbsRad = degToRad(physics.refractionAngleDeg);
  const sign = plateAngle >= 0 ? 1 : -1;

  // Reflected direction when incident dir = (-1, 0) and outward normal = (cos(theta), -sin(theta)):
  // reflectedDir = (cos(2*theta), -sin(2*theta)) so positive angles reflect upward in Side View
  const reflDirX = Math.cos(2 * thetaSignedRad);
  const reflDirY = -Math.sin(2 * thetaSignedRad);

  // Refracted ray direction inside medium:
  // Inward normal is (-cos(theta), +sin(theta)). Refracted ray sits at angle pi - sign*(|theta| - theta2)
  const refrScreenAngle = Math.PI - sign * (theta1AbsRad - theta2AbsRad);
  const refrDirX = Math.cos(refrScreenAngle);
  const refrDirY = Math.sin(refrScreenAngle);

  const reflectedOpacity =
    physics.rp < 0.001 ? 0 : Math.min(1, 0.25 + physics.rp * 3.8);

  const currentDisplayStr = formatSevenSegmentCurrent(physics.detectorCurrentMa);
  const nextUnplacedItem = RACK_INSTRUMENTS.find((item) => !placed[item.id]);
  const nextUnplacedIdx = nextUnplacedItem
    ? RACK_INSTRUMENTS.findIndex((item) => item.id === nextUnplacedItem.id)
    : -1;

  const guideStepText = !allPlaced
    ? 'Step 1 of 3: Drag each of the 5 instruments onto its white slot on the table (or click Auto-Assemble).'
    : !lightOn
      ? 'Step 2 of 3: Click "SWITCH ON LIGHT" in the right VARIABLES panel to turn on the Emitter.'
      : physics.isAtBrewster
        ? `Brewster’s Angle Reached (${Math.abs(plateAngle).toFixed(1)}°)! Current is minimum (${currentDisplayStr} mA). Check "Show Result" or click "Record".`
        : 'Step 3 of 3: Adjust "Rotate Glass Plate" until Current Output reaches its minimum (~01.0000 mA).';

  return (
    <div className="flex flex-col items-center w-full">
      {/* Helpful beginner instruction & quick action bar */}
      <div className="w-full max-w-[760px] mb-2 flex flex-wrap items-center justify-between gap-2 rounded bg-white border border-slate-300 px-3 py-2 text-xs shadow-xs">
        <div
          className={`flex-1 min-w-[200px] font-medium ${
            allPlaced && lightOn && physics.isAtBrewster
              ? 'text-emerald-800'
              : 'text-slate-700'
          }`}
        >
          {guideStepText}
        </div>
        {!allPlaced ? (
          <button
            type="button"
            onClick={autoAssembleAll}
            className="inline-flex items-center gap-1 rounded bg-[#1976d2] hover:bg-[#1565c0] px-2.5 py-1 text-[11px] font-semibold text-white transition cursor-pointer shrink-0"
          >
            <Sparkles className="w-3 h-3" /> Auto-Assemble
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setShowLaserRays(!showLaserRays)}
            className="inline-flex items-center gap-1 rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 cursor-pointer shrink-0"
            title="Toggle visible laser ray & 90° angle overlay"
          >
            {showLaserRays ? <Eye className="w-3 h-3 text-[#1976d2]" /> : <EyeOff className="w-3 h-3" />}
            {showLaserRays ? 'Laser Rays: ON' : 'Laser Rays: OFF'}
          </button>
        )}
      </div>

      {/* Main Centered 700x560 Canvas Frame (Amrita style) */}
      <div className="relative w-full max-w-[760px] bg-white p-2 rounded border border-slate-300 shadow-md">
        <svg
          ref={svgRef}
          viewBox="0 0 700 560"
          className="w-full h-auto block select-none touch-none rounded-xs overflow-hidden"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          <defs>
            <linearGradient id="amritaWallGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#85563b" />
              <stop offset="65%" stopColor="#6c422a" />
              <stop offset="100%" stopColor="#4f2f1d" />
            </linearGradient>
            <linearGradient id="amritaTableTop" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#d8dee6" />
              <stop offset="100%" stopColor="#aeb8c4" />
            </linearGradient>
            <linearGradient id="amritaTopViewBoard" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7c5338" />
              <stop offset="100%" stopColor="#5e3d28" />
            </linearGradient>
            <linearGradient id="meterBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e2e8f0" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
          </defs>

          {/* Background Wall / Lab Backdrop */}
          <rect x="0" y="0" width="700" height="560" fill="url(#amritaWallGrad)" />

          {/* ==================== TABLE / OPTICAL BREADBOARD ==================== */}
          {viewMode === 'side' ? (
            <g>
              {/* Side View Brushed Steel Breadboard */}
              <polygon
                points="20,434 680,434 696,464 4,464"
                fill="url(#amritaTableTop)"
                stroke="#475569"
                strokeWidth="1.2"
              />
              {/* Breadboard mounting holes perspective */}
              {Array.from({ length: 19 }, (_, i) => (
                <ellipse
                  key={i}
                  cx={36 + i * 35}
                  cy={449}
                  rx={3}
                  ry={1.4}
                  fill="#475569"
                  opacity={0.55}
                />
              ))}
              {/* Charcoal Front Skirt */}
              <rect x="4" y="464" width="692" height="56" fill="#2d333b" stroke="#1e2329" />
              <rect x="0" y="520" width="700" height="40" fill="#1f242a" />
            </g>
          ) : (
            <g>
              {/* Top View Optical Breadboard Surface with Grid of Mounting Holes */}
              <rect x="0" y="0" width="700" height="236" fill="#593a27" />
              <rect
                x="14"
                y="236"
                width="672"
                height="294"
                rx="4"
                fill="url(#amritaTopViewBoard)"
                stroke="#3b2619"
                strokeWidth="2"
              />
              {Array.from({ length: 17 }, (_, col) =>
                Array.from({ length: 7 }, (_, row) => (
                  <circle
                    key={`${col}-${row}`}
                    cx={42 + col * 38.5}
                    cy={262 + row * 40}
                    r={3.2}
                    fill="#2b1b11"
                    opacity={0.55}
                  />
                ))
              )}
              <text
                x="24"
                y="518"
                fontSize="10"
                fill="#e2e8f0"
                opacity={0.75}
                fontWeight="600"
              >
                TOP VIEW — OPTICAL BREADBOARD
              </text>
            </g>
          )}

          {/* ==================== UPPER EQUIPMENT RACK (when unplaced items exist) ==================== */}
          {!allPlaced && (
            <g>
              <rect x="12" y="10" width="676" height="122" rx="6" fill="#4f2e1c" stroke="#2c180e" strokeWidth="2" />
              {RACK_INSTRUMENTS.map((item, idx) => {
                const slotX = RACK_SLOTS_X[idx];
                const isPlaced = placed[item.id];
                return (
                  <g key={item.id}>
                    {/* Recessed brown slot */}
                    <rect
                      x={slotX - 58}
                      y={18}
                      width={116}
                      height={82}
                      rx="4"
                      fill="#694028"
                      stroke="#382012"
                    />
                    {/* Dark nameplate */}
                    <rect x={slotX - 54} y={104} width={108} height={20} rx="3" fill="#2c190e" />
                    <text
                      x={slotX}
                      y={117}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="600"
                      fill="#f8fafc"
                    >
                      {item.name}
                    </text>

                    {/* Instrument inside rack if not placed yet */}
                    {!isPlaced && (
                      <g
                        onPointerDown={handleRackPointerDown(item.id)}
                        onClick={() => placeInstrument(item.id)}
                        className="cursor-grab active:cursor-grabbing hover:opacity-90"
                      >
                        <title>Drag to bench or click to place {item.name}</title>
                        <RackMiniatureSvg id={item.id} cx={slotX} cy={60} />
                      </g>
                    )}
                  </g>
                );
              })}

              {/* 5 White Drop-Zone Outlines on the Optical Table */}
              {(Object.keys(BENCH_SLOTS) as InstrumentId[]).map((id) => {
                if (placed[id]) return null;
                const slot = BENCH_SLOTS[id];
                const isActiveTarget = draggingId === id || nextUnplacedItem?.id === id;
                return (
                  <g
                    key={id}
                    onClick={() => placeInstrument(id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={slot.x - 46}
                      y={viewMode === 'side' ? 360 : 335}
                      width={92}
                      height={viewMode === 'side' ? 78 : 88}
                      rx="5"
                      fill="#ffffff"
                      fillOpacity={isActiveTarget ? 0.28 : 0.1}
                      stroke={isActiveTarget ? '#ef4444' : '#ffffff'}
                      strokeWidth={isActiveTarget ? 2.5 : 1.5}
                      strokeDasharray="6 4"
                    />
                    <text
                      x={slot.x}
                      y={viewMode === 'side' ? 404 : 382}
                      textAnchor="middle"
                      fontSize="8.5"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      {slot.label}
                    </text>
                  </g>
                );
              })}

              {/* Large Blinking Red Arrow pointing to next unplaced instrument on Rack & target slot */}
              {nextUnplacedItem && nextUnplacedIdx >= 0 && (
                <g pointerEvents="none" className="animate-guide-arrow">
                  {/* Large Red Arrow pointing DOWN onto the next Rack Instrument */}
                  <g transform={`translate(${RACK_SLOTS_X[nextUnplacedIdx]}, 146)`}>
                    <polygon
                      points="0,-16 -16,4 -7,4 -7,24 7,24 7,4 16,4"
                      fill="#dc2626"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  </g>
                  {/* Large Red Arrow pointing DOWN onto its target Optical Bench Slot */}
                  <g
                    transform={`translate(${BENCH_SLOTS[nextUnplacedItem.id].x}, ${
                      viewMode === 'side' ? 326 : 302
                    })`}
                  >
                    <polygon
                      points="0,24 -16,4 -7,4 -7,-16 7,-16 7,4 16,4"
                      fill="#dc2626"
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  </g>
                </g>
              )}
            </g>
          )}

          {/* ==================== BNC CABLE (Current Output Unit <-> Detector) ==================== */}
          {allPlaced && (
            <path
              d={
                viewMode === 'side'
                  ? 'M 134 416 Q 162 456 196 420'
                  : 'M 134 398 Q 162 442 196 398'
              }
              fill="none"
              stroke="#0f172a"
              strokeWidth="4"
              strokeLinecap="round"
            />
          )}

          {/* ==================== MAGNIFIED 360° PROTRACTOR OVERLAY (when all 5 placed) ==================== */}
          {allPlaced && (
            <g>
              {/* Dotted Zoom Lines down to Material Holder */}
              <line
                x1={protCx - protR + 8}
                y1={protCy + 34}
                x2={346}
                y2={activePlateCy - 18}
                stroke="#0f172a"
                strokeWidth="1.4"
                strokeDasharray="4 4"
              />
              <line
                x1={protCx + protR - 8}
                y1={protCy + 34}
                x2={394}
                y2={activePlateCy - 18}
                stroke="#0f172a"
                strokeWidth="1.4"
                strokeDasharray="4 4"
              />

              {/* Protractor Hub Background */}
              <circle cx={protCx} cy={protCy} r={protR + 6} fill="#111827" stroke="#e2e8f0" strokeWidth="2" />

              {/* Rotating 360° Scale + Glass Plate inside Protractor */}
              <g transform={`rotate(${-plateAngle}, ${protCx}, ${protCy})`}>
                {protTicks.map((deg) => {
                  const rad = degToRad(deg + 90); // 0 deg at bottom pointer
                  const isMajor = deg % 10 === 0;
                  const r1 = protR - (isMajor ? 12 : 6);
                  const r2 = protR;
                  const x1 = protCx + Math.cos(rad) * r1;
                  const y1 = protCy + Math.sin(rad) * r1;
                  const x2 = protCx + Math.cos(rad) * r2;
                  const y2 = protCy + Math.sin(rad) * r2;
                  const lx = protCx + Math.cos(rad) * (protR - 22);
                  const ly = protCy + Math.sin(rad) * (protR - 22);
                  return (
                    <g key={deg}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="#f8fafc"
                        strokeWidth={isMajor ? 1.5 : 0.75}
                      />
                      {deg % 30 === 0 && (
                        <text
                          x={lx}
                          y={ly + 3}
                          textAnchor="middle"
                          fontSize="8.5"
                          fontWeight="700"
                          fill="#f8fafc"
                          transform={`rotate(${plateAngle}, ${lx}, ${ly})`}
                        >
                          {deg}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Translucent Dielectric Plate inside Magnified Protractor */}
                <rect
                  x={protCx - 6}
                  y={protCy - 46}
                  width={12}
                  height={92}
                  rx="2"
                  fill={materialObj.color}
                  fillOpacity={0.72}
                  stroke="#ffffff"
                  strokeWidth="1.3"
                />
                {/* Normal Reference Line across magnified plate */}
                <line
                  x1={protCx - 48}
                  y1={protCy}
                  x2={protCx + 48}
                  y2={protCy}
                  stroke="#38bdf8"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
              </g>

              {/* Fixed Red Pointer Arrow at Bottom Index */}
              <polygon
                points={`${protCx},${protCy + protR - 4} ${protCx - 6},${protCy + protR + 10} ${protCx + 6},${protCy + protR + 10}`}
                fill="#ef4444"
                stroke="#ffffff"
                strokeWidth="0.8"
              />

              {/* Clear live angle badge next to Protractor */}
              <rect
                x={protCx + protR + 16}
                y={protCy - 26}
                width={126}
                height={52}
                rx="6"
                fill="#0f172a"
                fillOpacity={0.88}
                stroke="#475569"
              />
              <text x={protCx + protR + 26} y={protCy - 7} fontSize="9.5" fill="#94a3b8" fontWeight="600">
                Incidence Angle |θ|
              </text>
              <text
                x={protCx + protR + 26}
                y={protCy + 14}
                fontSize="15"
                fill="#ffffff"
                fontWeight="700"
                className="font-mono-tech"
              >
                {Math.abs(plateAngle).toFixed(1)}°
              </text>
            </g>
          )}

          {/* ==================== PLACED INSTRUMENTS ON OPTICAL TABLE ==================== */}
          {/* 1. Current Output Unit */}
          {placed.currentUnit && (
            <PlacedCurrentUnitSvg
              x={BENCH_SLOTS.currentUnit.x}
              viewMode={viewMode}
              lightOn={lightOn && allPlaced}
              displayStr={currentDisplayStr}
              isAtBrewster={physics.isAtBrewster}
            />
          )}

          {/* 2. Detector */}
          {placed.detector && (
            <PlacedDetectorSvg
              x={BENCH_SLOTS.detector.x}
              viewMode={viewMode}
              lightOn={lightOn && allPlaced}
              isAtBrewster={physics.isAtBrewster}
            />
          )}

          {/* 3. Material Holder + Rotating Sample Plate */}
          {placed.materialHolder && (
            <PlacedMaterialHolderSvg
              x={BENCH_SLOTS.materialHolder.x}
              viewMode={viewMode}
              allPlaced={allPlaced}
              plateAngle={plateAngle}
              plateColor={materialObj.color}
            />
          )}

          {/* 4. Polariser */}
          {placed.polariser && (
            <PlacedPolariserSvg x={BENCH_SLOTS.polariser.x} viewMode={viewMode} />
          )}

          {/* 5. Emitter */}
          {placed.emitter && (
            <PlacedEmitterSvg
              x={BENCH_SLOTS.emitter.x}
              viewMode={viewMode}
              lightOn={lightOn && allPlaced}
            />
          )}

          {/* ==================== CLARITY UPGRADE: VISIBLE LASER BEAM & ORTHOGONALITY ==================== */}
          {allPlaced && lightOn && showLaserRays && (
            <g pointerEvents="none">
              {/* Incident Beam: Emitter -> Polariser -> Material Plate */}
              <line
                x1={574}
                y1={activePlateCy}
                x2={370}
                y2={activePlateCy}
                stroke="#fca5a5"
                strokeWidth="6"
                opacity="0.45"
              />
              <line
                x1={574}
                y1={activePlateCy}
                x2={370}
                y2={activePlateCy}
                stroke="#ef4444"
                strokeWidth="2.4"
              />

              {/* Polarization oscillation arrows after Polariser */}
              {[470, 440, 410].map((px) => (
                <g key={px}>
                  <line
                    x1={px}
                    y1={activePlateCy - 8}
                    x2={px}
                    y2={activePlateCy + 8}
                    stroke="#dc2626"
                    strokeWidth="1.2"
                  />
                  <circle cx={px} cy={activePlateCy} r="2" fill="#dc2626" />
                </g>
              ))}

              {/* Refracted Ray through sample */}
              <line
                x1={370}
                y1={activePlateCy}
                x2={370 + refrDirX * 110}
                y2={activePlateCy + refrDirY * 110}
                stroke="#ef4444"
                strokeWidth="2.2"
                opacity="0.92"
              />

              {/* Reflected Ray (fades to zero at Brewster's angle!) */}
              {reflectedOpacity > 0 ? (
                <>
                  <line
                    x1={370}
                    y1={activePlateCy}
                    x2={370 + reflDirX * 125}
                    y2={activePlateCy + reflDirY * 125}
                    stroke="#fca5a5"
                    strokeWidth="5.5"
                    opacity={reflectedOpacity * 0.45}
                  />
                  <line
                    x1={370}
                    y1={activePlateCy}
                    x2={370 + reflDirX * 125}
                    y2={activePlateCy + reflDirY * 125}
                    stroke="#ef4444"
                    strokeWidth="2.2"
                    opacity={reflectedOpacity}
                  />
                </>
              ) : (
                <line
                  x1={370}
                  y1={activePlateCy}
                  x2={370 + reflDirX * 110}
                  y2={activePlateCy + reflDirY * 110}
                  stroke="#22c55e"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
              )}

              {/* 90-degree Perpendicularity Marker at Brewster's Angle */}
              {physics.isPerpendicular && (
                <g>
                  <polyline
                    points={`${370 + reflDirX * 22},${activePlateCy + reflDirY * 22} ${
                      370 + (reflDirX + refrDirX) * 22
                    },${activePlateCy + (reflDirY + refrDirY) * 22} ${
                      370 + refrDirX * 22
                    },${activePlateCy + refrDirY * 22}`}
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="2"
                  />
                  <rect
                    x={370 + (reflDirX + refrDirX) * 28 - 18}
                    y={activePlateCy + (reflDirY + refrDirY) * 28 - 10}
                    width="36"
                    height="18"
                    rx="4"
                    fill="#16a34a"
                  />
                  <text
                    x={370 + (reflDirX + refrDirX) * 28}
                    y={activePlateCy + (reflDirY + refrDirY) * 28 + 3}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill="#ffffff"
                  >
                    90°
                  </text>
                </g>
              )}
            </g>
          )}

          {/* Drag Ghost Preview */}
          {draggingId && (
            <g transform={`translate(${dragPos.x}, ${dragPos.y})`} opacity={0.85} pointerEvents="none">
              <RackMiniatureSvg id={draggingId} cx={0} cy={0} />
            </g>
          )}
        </svg>

        {/* ==================== SHOW RESULT CANVAS OVERLAY CARD ==================== */}
        {allPlaced && showResult && (
          <div className="mt-2 rounded-md border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="font-bold text-[#1976d2] uppercase tracking-wide mr-2">
                Result ({materialObj.name} in {mediumObj.name}):
              </span>
              <span>
                Brewster&apos;s Angle (θ<sub>B</sub>) ={' '}
                <strong className="font-mono-tech text-emerald-700 text-sm">
                  {physics.brewsterAngleDeg.toFixed(2)}°
                </strong>
              </span>
              <span className="mx-2 text-slate-400">|</span>
              <span>
                Refractive Index (µ<sub>2</sub> = µ<sub>1</sub> tan θ<sub>B</sub>) ={' '}
                <strong className="font-mono-tech text-blue-900 text-sm">
                  {(physics.mu1 * Math.tan(degToRad(physics.brewsterAngleDeg))).toFixed(3)}
                </strong>
              </span>
            </div>
            <div className="text-[11px] font-medium text-emerald-800">
              {physics.isAtBrewster
                ? '✓ Live plate is aligned at θB (Minimum current 01.0000)'
                : `Tip: Set slider to ±${physics.brewsterAngleDeg.toFixed(1)}° to observe minimum current`}
            </div>
          </div>
        )}

        {/* ==================== HELP (?) BOTTOM-LEFT INTERACTIVE TOUR ==================== */}
        {helpOpen && (
          <div className="mt-2 rounded-md bg-slate-900 text-white px-4 py-3 text-xs shadow-lg flex flex-wrap items-center justify-between gap-3">
            <div className="flex-1 min-w-[220px]">
              <div className="text-[10px] uppercase tracking-wider text-sky-300 font-bold mb-0.5">
                Simulator Help ({helpStep + 1} / {HELP_TOUR_STEPS.length})
              </div>
              <p className="leading-relaxed">{HELP_TOUR_STEPS[helpStep]}</p>
            </div>
            <div className="flex items-center gap-2">
              {helpStep > 0 && (
                <button
                  type="button"
                  onClick={() => setHelpStep(helpStep - 1)}
                  className="rounded border border-slate-600 px-2.5 py-1 text-[11px] hover:bg-slate-800 cursor-pointer"
                >
                  BACK
                </button>
              )}
              {helpStep < HELP_TOUR_STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setHelpStep(helpStep + 1)}
                  className="rounded bg-[#1976d2] hover:bg-[#1565c0] px-3 py-1 text-[11px] font-bold cursor-pointer"
                >
                  NEXT
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setHelpOpen(false);
                    setHelpStep(0);
                  }}
                  className="rounded bg-[#e91e63] hover:bg-[#d81b60] px-3 py-1 text-[11px] font-bold cursor-pointer"
                >
                  CLOSE
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Amrita attribution footer matching simulation layout */}
      <div className="mt-2 text-[11px] text-slate-500 text-center">
        Interactive Virtual Labs Optics Bench • Inspired by Amrita Virtual Labs Brewster&apos;s Angle Determination (Enhanced with Live Ray Visualization &amp; Measurements)
      </div>
    </div>
  );
};

/* ==================== MINIATURE & PLACED INSTRUMENT SVG ARTWORK ==================== */

const RackMiniatureSvg: React.FC<{ id: InstrumentId; cx: number; cy: number }> = ({
  id,
  cx,
  cy,
}) => {
  switch (id) {
    case 'materialHolder':
      return (
        <g transform={`translate(${cx}, ${cy})`}>
          <ellipse cx="0" cy="24" rx="22" ry="6" fill="#0f172a" />
          <rect x="-4" y="-8" width="8" height="32" fill="#334155" />
          <rect x="-14" y="-14" width="28" height="10" rx="2" fill="#1e293b" stroke="#64748b" />
          <rect x="-2" y="-26" width="4" height="14" fill="#bae6fd" opacity="0.85" />
        </g>
      );
    case 'polariser':
      return (
        <g transform={`translate(${cx}, ${cy})`}>
          <ellipse cx="0" cy="24" rx="16" ry="5" fill="#0f172a" />
          <rect x="-3" y="4" width="6" height="20" fill="#334155" />
          <circle cx="0" cy="-8" r="14" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
          <circle cx="0" cy="-8" r="9" fill="#38bdf8" fillOpacity="0.4" />
        </g>
      );
    case 'detector':
      return (
        <g transform={`translate(${cx}, ${cy})`}>
          <rect x="-24" y="14" width="48" height="12" rx="2" fill="#334155" stroke="#0f172a" />
          <rect x="-14" y="-8" width="28" height="22" rx="2" fill="#0f172a" stroke="#475569" />
          <circle cx="14" cy="3" r="5" fill="#38bdf8" opacity="0.7" />
          <rect x="24" y="18" width="12" height="5" rx="1" fill="#94a3b8" />
        </g>
      );
    case 'currentUnit':
      return (
        <g transform={`translate(${cx}, ${cy})`}>
          <rect x="-32" y="-14" width="64" height="40" rx="3" fill="#cbd5e1" stroke="#334155" />
          <rect x="-24" y="-8" width="48" height="18" rx="2" fill="#0f172a" />
          <text x="0" y="4" textAnchor="middle" fontSize="8" fill="#ef4444" className="font-mono-tech">
            00.0000
          </text>
          <circle cx="-18" cy="18" r="3" fill="#2563eb" />
          <circle cx="18" cy="18" r="3" fill="#dc2626" />
        </g>
      );
    case 'emitter':
      return (
        <g transform={`translate(${cx}, ${cy})`}>
          <rect x="-20" y="-12" width="44" height="34" rx="3" fill="#1e293b" stroke="#0f172a" />
          <rect x="-32" y="-4" width="12" height="14" rx="1" fill="#475569" />
          <circle cx="8" cy="4" r="3" fill="#ef4444" />
          <path d="M 24 14 Q 36 16 38 26" fill="none" stroke="#0f172a" strokeWidth="2.5" />
        </g>
      );
  }
};

const PlacedCurrentUnitSvg: React.FC<{
  x: number;
  viewMode: 'side' | 'top';
  lightOn: boolean;
  displayStr: string;
  isAtBrewster: boolean;
}> = ({ x, viewMode, lightOn, displayStr, isAtBrewster }) => {
  if (viewMode === 'top') {
    return (
      <g transform={`translate(${x}, 378)`}>
        <rect x="-42" y="-32" width="84" height="64" rx="4" fill="url(#meterBody)" stroke="#334155" strokeWidth="1.5" />
        <rect x="-32" y="-18" width="64" height="24" rx="2" fill="#0f172a" />
        {lightOn && (
          <text
            x="0"
            y="-2"
            textAnchor="middle"
            fontSize="11.5"
            fontWeight="700"
            fill={isAtBrewster ? '#4ade80' : '#ff3b30'}
            className="font-mono-tech"
          >
            {displayStr}
          </text>
        )}
        <text x="0" y="20" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1e293b">
          CURRENT UNIT (mA)
        </text>
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, 386)`}>
      <rect x="-44" y="-26" width="88" height="72" rx="4" fill="url(#meterBody)" stroke="#334155" strokeWidth="1.5" />
      {/* Dark 7-segment bezel */}
      <rect x="-35" y="-16" width="70" height="26" rx="2" fill="#0f172a" stroke="#475569" />
      {lightOn && (
        <text
          x="0"
          y="2"
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="700"
          fill={isAtBrewster ? '#4ade80' : '#ff3b30'}
          className="font-mono-tech"
        >
          {displayStr}
        </text>
      )}
      <circle cx="-22" cy="24" r="4" fill="#2563eb" stroke="#0f172a" />
      <circle cx="22" cy="24" r="4" fill="#dc2626" stroke="#0f172a" />
      <text x="0" y="39" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1e293b">
        CURRENT OUTPUT
      </text>
    </g>
  );
};

const PlacedDetectorSvg: React.FC<{
  x: number;
  viewMode: 'side' | 'top';
  lightOn: boolean;
  isAtBrewster: boolean;
}> = ({ x, viewMode, lightOn, isAtBrewster }) => {
  if (viewMode === 'top') {
    return (
      <g transform={`translate(${x}, 378)`}>
        <rect x="-26" y="-24" width="52" height="48" rx="3" fill="#334155" stroke="#0f172a" />
        <rect x="-14" y="-14" width="28" height="28" rx="2" fill="#0f172a" />
        <rect x="-40" y="-4" width="14" height="8" rx="1" fill="#94a3b8" />
        <circle cx="14" cy="0" r="4" fill={lightOn ? (isAtBrewster ? '#22c55e' : '#ef4444') : '#64748b'} />
        <text x="0" y="38" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#f8fafc">
          Detector
        </text>
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, 392)`}>
      {/* Micrometer translation stage */}
      <rect x="-32" y="24" width="64" height="18" rx="2" fill="#475569" stroke="#0f172a" />
      <rect x="-46" y="29" width="14" height="8" rx="1" fill="#cbd5e1" stroke="#334155" />
      {/* Detector housing */}
      <rect x="-18" y="-38" width="36" height="62" rx="3" fill="#0f172a" stroke="#475569" />
      {/* Sensor lens facing material holder */}
      <rect x="16" y="-34" width="7" height="16" rx="1" fill="#38bdf8" opacity="0.7" />
      <circle cx="0" cy="-26" r="4" fill={lightOn ? (isAtBrewster ? '#22c55e' : '#ef4444') : '#64748b'} />
      <text x="0" y="-5" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#e2e8f0">
        DETECTOR
      </text>
    </g>
  );
};

const PlacedMaterialHolderSvg: React.FC<{
  x: number;
  viewMode: 'side' | 'top';
  allPlaced: boolean;
  plateAngle: number;
  plateColor: string;
}> = ({ x, viewMode, allPlaced, plateAngle, plateColor }) => {
  if (viewMode === 'top') {
    return (
      <g transform={`translate(${x}, 378)`}>
        <circle cx="0" cy="0" r="32" fill="#334155" stroke="#0f172a" strokeWidth="1.8" />
        <circle cx="0" cy="0" r="22" fill="#64748b" stroke="#cbd5e1" strokeWidth="1" />
        {allPlaced && (
          <g transform={`rotate(${-plateAngle})`}>
            <rect
              x="-5"
              y="-28"
              width="10"
              height="56"
              rx="1.5"
              fill={plateColor}
              fillOpacity={0.85}
              stroke="#ffffff"
              strokeWidth="1.2"
            />
          </g>
        )}
        <text x="0" y="45" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#f8fafc">
          Material Holder
        </text>
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, 392)`}>
      {/* Pedestal base */}
      <rect x="-28" y="30" width="56" height="12" rx="2" fill="#1e293b" stroke="#0f172a" />
      <rect x="-6" y="-8" width="12" height="38" fill="#475569" stroke="#1e293b" />
      <rect x="-18" y="-14" width="36" height="10" rx="2" fill="#1e293b" stroke="#64748b" />
      {/* Small rotating sample plate */}
      {allPlaced && (
        <g transform={`translate(0, -27) rotate(${-plateAngle * 0.4})`}>
          <rect
            x="-4"
            y="-22"
            width="8"
            height="44"
            rx="1"
            fill={plateColor}
            fillOpacity={0.82}
            stroke="#ffffff"
            strokeWidth="1.2"
          />
        </g>
      )}
    </g>
  );
};

const PlacedPolariserSvg: React.FC<{ x: number; viewMode: 'side' | 'top' }> = ({
  x,
  viewMode,
}) => {
  if (viewMode === 'top') {
    return (
      <g transform={`translate(${x}, 378)`}>
        <rect x="-8" y="-26" width="16" height="52" rx="2" fill="#1e293b" stroke="#94a3b8" />
        <rect x="-3" y="-20" width="6" height="40" fill="#38bdf8" fillOpacity={0.65} />
        <text x="0" y="40" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#f8fafc">
          Polariser
        </text>
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, 392)`}>
      <rect x="-18" y="30" width="36" height="12" rx="2" fill="#1e293b" stroke="#0f172a" />
      <rect x="-4" y="-6" width="8" height="36" fill="#475569" />
      <circle cx="0" cy="-27" r="20" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
      <circle cx="0" cy="-27" r="14" fill="#38bdf8" fillOpacity={0.4} stroke="#7dd3fc" />
      <line x1="-10" y1="-27" x2="10" y2="-27" stroke="#e91e63" strokeWidth="1.5" />
      <text x="0" y="-52" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#f8fafc">
        p-Polariser
      </text>
    </g>
  );
};

const PlacedEmitterSvg: React.FC<{
  x: number;
  viewMode: 'side' | 'top';
  lightOn: boolean;
}> = ({ x, viewMode, lightOn }) => {
  if (viewMode === 'top') {
    return (
      <g transform={`translate(${x}, 378)`}>
        <rect x="-26" y="-22" width="56" height="44" rx="3" fill="#1e293b" stroke="#0f172a" />
        <rect x="-44" y="-8" width="18" height="16" rx="1" fill="#475569" />
        <circle cx="8" cy="0" r="4" fill={lightOn ? '#22c55e' : '#ef4444'} />
        <path d="M 30 6 Q 55 12 62 35" fill="none" stroke="#0f172a" strokeWidth="3" />
        <text x="0" y="38" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#f8fafc">
          Emitter
        </text>
      </g>
    );
  }

  return (
    <g transform={`translate(${x}, 392)`}>
      <rect x="-24" y="28" width="52" height="14" rx="2" fill="#334155" stroke="#0f172a" />
      <rect x="-28" y="-44" width="60" height="72" rx="3" fill="#1e293b" stroke="#0f172a" />
      {/* Front cylindrical barrel pointing left toward polariser */}
      <rect x="-44" y="-34" width="16" height="14" rx="1" fill="#64748b" stroke="#0f172a" />
      <circle cx="-44" cy="-27" r="3" fill={lightOn ? '#ef4444' : '#334155'} />
      <circle cx="14" cy="-28" r="4" fill={lightOn ? '#22c55e' : '#ef4444'} />
      {/* Power cord exiting right */}
      <path d="M 32 10 Q 56 14 60 44" fill="none" stroke="#0f172a" strokeWidth="3" />
      <text x="2" y="-10" textAnchor="middle" fontSize="8" fontWeight="700" fill="#e2e8f0">
        EMITTER
      </text>
    </g>
  );
};
