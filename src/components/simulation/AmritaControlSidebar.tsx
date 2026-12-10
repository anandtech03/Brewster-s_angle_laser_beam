import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  PlusCircle,
  Power,
  RotateCcw,
} from 'lucide-react';
import { useLab } from '../../context/LabContext';
import {
  degToRad,
  formatSevenSegmentCurrent,
  MATERIAL_OPTIONS,
  MEDIUM_OPTIONS,
} from '../../physics/brewsterPhysics';

const LargeRedGuideArrow: React.FC<{ label?: string }> = ({ label }) => (
  <div
    className="flex flex-col items-center justify-center py-0.5 pointer-events-none select-none animate-guide-arrow"
    aria-hidden="true"
  >
    {label && (
      <span className="mb-0.5 rounded bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow-xs">
        {label}
      </span>
    )}
    <svg viewBox="0 0 44 44" className="w-10 h-10 drop-shadow-sm">
      <polygon
        points="22,40 5,20 15,20 15,4 29,4 29,20 39,20"
        fill="#dc2626"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

export const AmritaControlSidebar: React.FC = () => {
  const {
    allPlaced,
    viewMode,
    setViewMode,
    mediumId,
    setMediumId,
    materialId,
    setMaterialId,
    lightOn,
    toggleLight,
    plateAngle,
    setPlateAngle,
    hasRotatedPlate,
    markPlateRotated,
    showResult,
    setShowResult,
    resetSimulation,
    physics,
    observations,
    recordObservation,
  } = useLab();

  const [varsOpen, setVarsOpen] = useState(true);
  const [measOpen, setMeasOpen] = useState(true);

  const sliderPercent = ((plateAngle + 90) / 180) * 100;

  // Step-by-step arrow guide from initial step through final step:
  // 1. !allPlaced -> arrow shown on optical bench rack & table slots
  // 2. allPlaced && !lightOn -> arrow above SWITCH ON LIGHT
  // 3. allPlaced && lightOn && !hasRotatedPlate && observations.length === 0 -> arrow above Rotate Glass Plate
  // 4. allPlaced && lightOn && hasRotatedPlate && observations.length === 0 -> arrow above Record (vanishes after first click)
  // 5. allPlaced && lightOn && observations.length >= 1 && !showResult -> arrow above Show Result
  const arrowOnLight = allPlaced && !lightOn;
  const arrowOnRotate =
    allPlaced && lightOn && !hasRotatedPlate && observations.length === 0;
  const arrowOnRecord =
    allPlaced && lightOn && hasRotatedPlate && observations.length === 0;
  const arrowOnShowResult =
    allPlaced && lightOn && observations.length >= 1 && !showResult;

  return (
    <aside className="w-full lg:w-[340px] xl:w-[360px] shrink-0 bg-white border border-slate-300 rounded shadow-sm overflow-hidden flex flex-col">
      {/* ==================== VARIABLES ACCORDION ==================== */}
      <div>
        <button
          type="button"
          onClick={() => setVarsOpen((v) => !v)}
          className="w-full bg-[#1976d2] hover:bg-[#1565c0] text-white px-4 py-2.5 flex items-center justify-between text-xs font-bold tracking-wider uppercase transition cursor-pointer"
        >
          <span>VARIABLES</span>
          {varsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {varsOpen && (
          <div
            className={`p-4 space-y-4 text-xs transition-opacity ${
              !allPlaced ? 'opacity-55 pointer-events-none select-none' : 'opacity-100'
            }`}
          >
            {!allPlaced && (
              <div className="rounded border border-red-300 bg-red-50 px-2.5 py-2 text-[11px] font-semibold text-red-800">
                Follow the blinking red arrows on the bench to place all 5 instruments first.
              </div>
            )}

            {/* 1. View Radio Group: Side View / Top View */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                View
              </div>
              <div className="flex items-center gap-6">
                <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="radio"
                    name="bench-view-mode"
                    checked={viewMode === 'side'}
                    onChange={() => setViewMode('side')}
                    className="h-4 w-4 accent-[#e91e63] cursor-pointer"
                  />
                  <span>Side View</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                  <input
                    type="radio"
                    name="bench-view-mode"
                    checked={viewMode === 'top'}
                    onChange={() => setViewMode('top')}
                    className="h-4 w-4 accent-[#e91e63] cursor-pointer"
                  />
                  <span>Top View</span>
                </label>
              </div>
            </div>

            {/* 2. Choose Medium Dropdown */}
            <div>
              <label
                htmlFor="choose-medium"
                className="block font-semibold text-slate-700 mb-1"
              >
                Choose Medium
              </label>
              <select
                id="choose-medium"
                value={mediumId}
                onChange={(e) => setMediumId(e.target.value)}
                disabled={!allPlaced}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-[#1976d2] focus:outline-none"
              >
                {MEDIUM_OPTIONS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Choose Material Dropdown */}
            <div>
              <label
                htmlFor="choose-material"
                className="block font-semibold text-slate-700 mb-1"
              >
                Choose Material
              </label>
              <select
                id="choose-material"
                value={materialId}
                onChange={(e) => setMaterialId(e.target.value)}
                disabled={!allPlaced}
                className="w-full rounded border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-800 focus:border-[#1976d2] focus:outline-none"
              >
                {MATERIAL_OPTIONS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 4. SWITCH ON LIGHT / SWITCH OFF LIGHT with Large Red Arrow Above */}
            <div className="flex flex-col items-stretch">
              {arrowOnLight && <LargeRedGuideArrow label="Click Here" />}

              <button
                type="button"
                onClick={toggleLight}
                disabled={!allPlaced}
                className={`w-full inline-flex items-center justify-center gap-2 rounded py-2.5 px-3 text-xs font-bold uppercase tracking-wider shadow-xs transition cursor-pointer ${
                  lightOn
                    ? 'bg-[#e91e63] hover:bg-[#d81b60] text-white'
                    : arrowOnLight
                      ? 'bg-[#1976d2] hover:bg-[#1565c0] text-white ring-2 ring-red-500 ring-offset-1'
                      : 'bg-[#1976d2] hover:bg-[#1565c0] text-white'
                }`}
              >
                <Power className="w-4 h-4" />
                {lightOn ? 'SWITCH OFF LIGHT' : 'SWITCH ON LIGHT'}
              </button>
            </div>

            {/* 5. Rotate Glass Plate (-90° to 90°, step 0.1°) */}
            <div className="pt-1 space-y-2">
              {arrowOnRotate && <LargeRedGuideArrow label="Rotate to Min Current" />}

              <div className="flex items-center justify-between">
                <label htmlFor="plate-angle-num" className="font-semibold text-slate-800">
                  Rotate Glass Plate: <span className="text-[#e91e63] font-mono-tech">{plateAngle.toFixed(1)}°</span>
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPlateAngle(plateAngle - 0.1)}
                    disabled={!allPlaced}
                    className="rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 px-1.5 py-0.5 font-mono-tech text-[11px] cursor-pointer"
                    title="Decrease 0.1°"
                  >
                    −0.1
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlateAngle(plateAngle + 0.1)}
                    disabled={!allPlaced}
                    className="rounded border border-slate-300 bg-slate-50 hover:bg-slate-100 px-1.5 py-0.5 font-mono-tech text-[11px] cursor-pointer"
                    title="Increase 0.1°"
                  >
                    +0.1
                  </button>
                </div>
              </div>

              <div className="relative pt-6">
                <div
                  className="absolute top-0 -translate-x-1/2 rounded-full bg-[#e91e63] px-2 py-0.5 text-[10px] font-bold text-white font-mono-tech shadow-xs pointer-events-none"
                  style={{ left: `calc(${sliderPercent}% )` }}
                >
                  {plateAngle.toFixed(1)}°
                </div>
                <input
                  type="range"
                  min={-90}
                  max={90}
                  step={0.1}
                  value={plateAngle}
                  disabled={!allPlaced}
                  onPointerDown={markPlateRotated}
                  onClick={markPlateRotated}
                  onChange={(e) => setPlateAngle(parseFloat(e.target.value))}
                  className={`w-full accent-[#e91e63] cursor-pointer ${
                    arrowOnRotate ? 'ring-2 ring-red-400 rounded' : ''
                  }`}
                />
              </div>

              <div className="flex items-center justify-between text-[10.5px] text-slate-500 font-mono-tech">
                <span>−90°</span>
                <div className="flex items-center gap-1">
                  <span>Exact:</span>
                  <input
                    id="plate-angle-num"
                    type="number"
                    min={-90}
                    max={90}
                    step={0.1}
                    value={plateAngle}
                    disabled={!allPlaced}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      if (!Number.isNaN(val)) setPlateAngle(val);
                    }}
                    className="w-16 rounded border border-slate-300 px-1.5 py-0.5 text-right text-slate-800"
                  />
                </div>
                <span>+90°</span>
              </div>
            </div>

            {/* 6. Show Result Checkbox & Reset Button */}
            <div className="pt-1 border-t border-slate-200 space-y-1">
              {arrowOnShowResult && (
                <div className="flex justify-start pl-3">
                  <LargeRedGuideArrow label="View Final Result" />
                </div>
              )}

              <div className="flex items-center justify-between">
                <label
                  className={`inline-flex items-center gap-2 font-semibold text-slate-800 cursor-pointer rounded px-1.5 py-1 ${
                    arrowOnShowResult ? 'ring-2 ring-red-500 bg-red-50' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={showResult}
                    disabled={!allPlaced}
                    onChange={(e) => setShowResult(e.target.checked)}
                    className="h-4 w-4 accent-[#e91e63] rounded cursor-pointer"
                  />
                  <span>Show Result</span>
                </label>

                <button
                  type="button"
                  onClick={resetSimulation}
                  className="inline-flex items-center gap-1 rounded border border-slate-300 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ==================== MEASUREMENTS ACCORDION ==================== */}
      <div className="border-t border-slate-200">
        <button
          type="button"
          onClick={() => setMeasOpen((v) => !v)}
          className="w-full bg-[#1976d2] hover:bg-[#1565c0] text-white px-4 py-2.5 flex items-center justify-between text-xs font-bold tracking-wider uppercase transition cursor-pointer"
        >
          <span>MEASUREMENTS</span>
          {measOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {measOpen && (
          <div className="p-4 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded border border-slate-200 bg-slate-50 p-2">
                <div className="text-[10.5px] text-slate-500">Angle of Incidence |θ|</div>
                <div className="font-mono-tech font-bold text-slate-900 text-sm">
                  {allPlaced ? `${physics.incidentAngleDeg.toFixed(1)}°` : '---'}
                </div>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 p-2">
                <div className="text-[10.5px] text-slate-500">Refracted Angle θr</div>
                <div className="font-mono-tech font-bold text-slate-900 text-sm">
                  {allPlaced ? `${physics.refractionAngleDeg.toFixed(2)}°` : '---'}
                </div>
              </div>

              <div className="rounded border border-slate-200 bg-slate-50 p-2 col-span-2 space-y-1.5">
                {arrowOnRecord && (
                  <div className="flex justify-end pr-2">
                    <LargeRedGuideArrow label="Record Reading" />
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[10.5px] text-slate-500">Current Output Unit (I)</div>
                    <div
                      className={`font-mono-tech font-bold text-base ${
                        allPlaced && lightOn
                          ? physics.isAtBrewster
                            ? 'text-emerald-700'
                            : 'text-[#e91e63]'
                          : 'text-slate-400'
                      }`}
                    >
                      {allPlaced && lightOn
                        ? `${formatSevenSegmentCurrent(physics.detectorCurrentMa)} mA`
                        : 'Light OFF'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={recordObservation}
                    disabled={!allPlaced || !lightOn}
                    className={`inline-flex items-center gap-1 rounded bg-[#1976d2] hover:bg-[#1565c0] disabled:opacity-40 px-2.5 py-1.5 text-[11px] font-semibold text-white cursor-pointer ${
                      arrowOnRecord ? 'ring-2 ring-red-500 ring-offset-1' : ''
                    }`}
                  >
                    <PlusCircle className="w-3.5 h-3.5" /> Record
                  </button>
                </div>
              </div>
            </div>

            {allPlaced && showResult && (
              <div className="rounded border border-emerald-300 bg-emerald-50 p-2.5 space-y-1 text-emerald-950">
                <div className="font-bold text-[11px] uppercase tracking-wide text-emerald-800">
                  Calculated Verification
                </div>
                <div className="flex justify-between">
                  <span>Brewster&apos;s Angle (θB = tan⁻¹(µ₂/µ₁)):</span>
                  <strong className="font-mono-tech">{physics.brewsterAngleDeg.toFixed(2)}°</strong>
                </div>
                <div className="flex justify-between">
                  <span>Refractive Index (µ₂ = µ₁ tan θB):</span>
                  <strong className="font-mono-tech">
                    {(physics.mu1 * Math.tan(degToRad(physics.brewsterAngleDeg))).toFixed(3)}
                  </strong>
                </div>
                <div className="flex justify-between">
                  <span>Reflected + Refracted Angle:</span>
                  <strong className="font-mono-tech">
                    {(physics.incidentAngleDeg + physics.refractionAngleDeg).toFixed(1)}°
                  </strong>
                </div>
              </div>
            )}

            <div className="text-[11px] text-slate-600 bg-slate-50 rounded border border-slate-200 px-2.5 py-1.5 flex items-center justify-between">
              <span>Recorded Readings:</span>
              <strong className="font-mono-tech text-[#1976d2]">
                {observations.length} (see graph below)
              </strong>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
