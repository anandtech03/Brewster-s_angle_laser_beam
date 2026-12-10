import React from 'react';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { useLab } from '../../context/LabContext';
import { MATERIAL_OPTIONS } from '../../physics/brewsterPhysics';

export const TheorySection: React.FC = () => {
  const { setActiveSection, setVideoModalOpen } = useLab();

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-900 underline underline-offset-4 font-sans">
          Theory
        </h2>

        {/* Clickable Simulation Video Icon Button at Top */}
        <button
          type="button"
          onClick={() => setVideoModalOpen(true)}
          title="Simulation Video"
          className="inline-flex items-center gap-2.5 rounded-full border border-red-200 bg-red-50 hover:bg-red-100 px-4 py-2 text-xs font-semibold text-red-700 shadow-2xs transition cursor-pointer group"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white group-hover:scale-105 transition">
            <PlayCircle className="w-4 h-4" />
          </span>
          <span>Simulation Video</span>
        </button>
      </div>

      {/* Main Theory Content Matching Reference Screenshot */}
      <div className="space-y-4 text-[14.5px] text-slate-800 leading-relaxed">
        <p>
          An ordinary light source consists of a very large number of randomly oriented atomic emitters. They radiate polarized wavetrains for roughly 10<sup>−8</sup> s. These wavetrains combine to form a single resultant polarized wave which persists for a short time, not more than 10<sup>−8</sup> s. Since natural light composes of a large number of rapidly varying succession of the different polarization states it is said to be an unpolarised or randomly polarized light.
        </p>

        {/* Paragraph 2 + Figure (a) and Figure (b) side-by-side */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          <p className="md:col-span-8">
            The natural light can be expressed in terms of two arbitrary, incoherent, orthogonal, linearly polarized waves of equal amplitude. Figure (a) shows randomly polarized natural light and figure (b) shows the splitting at 50% horizontal and 50% vertical states.
          </p>

          <div className="md:col-span-4 flex items-center justify-center gap-6">
            {/* Figure (a): Randomly polarized starburst */}
            <div className="flex flex-col items-center">
              <svg viewBox="0 0 90 90" className="w-20 h-20">
                <defs>
                  <marker id="arrA" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a" />
                  </marker>
                </defs>
                {[0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5].map((deg) => {
                  const r = (deg * Math.PI) / 180;
                  const dx = Math.cos(r) * 32;
                  const dy = Math.sin(r) * 32;
                  return (
                    <line
                      key={deg}
                      x1={45 - dx}
                      y1={45 - dy}
                      x2={45 + dx}
                      y2={45 + dy}
                      stroke="#0f172a"
                      strokeWidth="1.4"
                      markerStart="url(#arrA)"
                      markerEnd="url(#arrA)"
                    />
                  );
                })}
              </svg>
              <span className="text-[11px] text-slate-600">Figure (a)</span>
            </div>

            {/* Figure (b): Orthogonal 50% horizontal & 50% vertical */}
            <div className="flex flex-col items-center">
              <svg viewBox="0 0 90 90" className="w-20 h-20">
                <defs>
                  <marker id="arrB" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a" />
                  </marker>
                </defs>
                <line x1="45" y1="10" x2="45" y2="80" stroke="#0f172a" strokeWidth="1.6" markerStart="url(#arrB)" markerEnd="url(#arrB)" />
                <line x1="10" y1="45" x2="80" y2="45" stroke="#0f172a" strokeWidth="1.6" markerStart="url(#arrB)" markerEnd="url(#arrB)" />
              </svg>
              <span className="text-[11px] text-slate-600">Figure (b)</span>
            </div>
          </div>
        </div>

        <p>
          A light is said to be a plane polarised light, if all the vibrations are confined to a single plane. Consider an unpolarised light incidents on a transparent surface. If the angle of incidence is equal to a particular angle of incidence, the reflected light produced will be completely plane polarized. This particular angle is called the Brewster&apos;s angle or the polarizing angle <em>θ<sub>B</sub></em>.
        </p>

        <p>
          Sir David Brewster, in 1892, found that the maximum polarization of the reflected ray occurs when the reflected ray is perpendicular to the refracted ray. This is called the Brewster&apos;s law.
        </p>

        {/* Centered r = 90° - θB and Ray Diagram */}
        <div className="flex flex-col items-center py-2 space-y-2">
          <div className="text-base font-serif-academic text-slate-900">
            <em>r</em> = 90<sup>0</sup> − <em>θ<sub>B</sub></em>
          </div>

          <svg viewBox="0 0 360 230" className="w-full max-w-[340px] h-auto">
            <defs>
              <marker id="rayArr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#0f172a" />
              </marker>
            </defs>

            {/* Dielectric slab */}
            <rect x="75" y="120" width="210" height="80" fill="#cbd5e1" />
            <line x1="75" y1="120" x2="285" y2="120" stroke="#334155" strokeWidth="1.2" />

            {/* Vertical Dashed Normal */}
            <line x1="180" y1="35" x2="180" y2="215" stroke="#334155" strokeWidth="1.1" strokeDasharray="4 4" />

            {/* Incident Ray (unpolarized: arrows + dots) */}
            <line x1="88" y1="54" x2="180" y2="120" stroke="#0f172a" strokeWidth="1.6" />
            <polygon points="134,87 125,84 129,78" fill="#0f172a" />
            {[0.25, 0.45, 0.68, 0.85].map((t, i) => {
              const px = 88 + (180 - 88) * t;
              const py = 54 + (120 - 54) * t;
              return (
                <g key={i}>
                  <line
                    x1={px - 6}
                    y1={py + 8}
                    x2={px + 6}
                    y2={py - 8}
                    stroke="#0f172a"
                    strokeWidth="1.1"
                    markerStart="url(#rayArr)"
                    markerEnd="url(#rayArr)"
                  />
                  <circle cx={px - 7} cy={py - 5} r="2" fill="#0f172a" />
                </g>
              );
            })}
            <text x="108" y="38" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#991b1b">
              Incident ray
            </text>
            <text x="108" y="49" textAnchor="middle" fontSize="9" fill="#991b1b">
              (unpolarised)
            </text>

            {/* Angle theta_B arc */}
            <path d="M 155 102 A 30 30 0 0 1 180 90" fill="none" stroke="#0f172a" strokeWidth="1" />
            <text x="163" y="84" fontSize="11" fontStyle="italic" fill="#0f172a">
              θB
            </text>

            {/* Reflected Ray (polarised: perpendicular dots only) */}
            <line x1="180" y1="120" x2="272" y2="54" stroke="#0f172a" strokeWidth="1.6" />
            <polygon points="228,85 219,86 223,93" fill="#0f172a" />
            {[0.25, 0.48, 0.72, 0.9].map((t, i) => (
              <circle
                key={i}
                cx={180 + (272 - 180) * t}
                cy={120 + (54 - 120) * t}
                r="2.4"
                fill="#0f172a"
              />
            ))}
            <text x="242" y="38" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#991b1b">
              Reflected ray
            </text>
            <text x="242" y="49" textAnchor="middle" fontSize="9" fill="#991b1b">
              (polarised)
            </text>

            {/* Refracted Ray (slightly polarised: arrows + dots, perpendicular to reflected ray) */}
            <line x1="180" y1="120" x2="236" y2="198" stroke="#0f172a" strokeWidth="1.6" />
            <polygon points="209,161 201,155 207,151" fill="#0f172a" />
            {[0.25, 0.5, 0.75].map((t, i) => {
              const px = 180 + (236 - 180) * t;
              const py = 120 + (198 - 120) * t;
              return (
                <g key={i}>
                  <line
                    x1={px - 7}
                    y1={py + 5}
                    x2={px + 7}
                    y2={py - 5}
                    stroke="#0f172a"
                    strokeWidth="1.1"
                    markerStart="url(#rayArr)"
                    markerEnd="url(#rayArr)"
                  />
                  <circle cx={px} cy={py} r="2" fill="#0f172a" />
                </g>
              );
            })}
            <text x="236" y="213" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#991b1b">
              Refracted ray
            </text>
            <text x="236" y="224" textAnchor="middle" fontSize="9" fill="#991b1b">
              (slightly polarised)
            </text>

            {/* 90-degree square between reflected and refracted rays */}
            <polyline
              points="192,111 200,123 188,131"
              fill="none"
              stroke="#0f172a"
              strokeWidth="1.1"
            />
          </svg>
        </div>

        {/* Brewster's Equation Subsection */}
        <div className="pt-2 space-y-3">
          <h3 className="text-base font-semibold text-slate-900 underline underline-offset-4 font-sans">
            Brewster&apos;s equation
          </h3>

          <div className="flex justify-center py-2">
            <div className="inline-flex items-center gap-2 text-base font-serif-academic text-slate-900">
              <span>
                tan <em>θ<sub>B</sub></em> =
              </span>
              <span className="inline-flex flex-col items-center leading-tight">
                <span className="border-b border-slate-800 px-1.5 pb-0.5">
                  <em>µ</em><sub>2</sub>
                </span>
                <span className="px-1.5 pt-0.5">
                  <em>µ</em><sub>1</sub>
                </span>
              </span>
            </div>
          </div>

          <p>
            Where, <em>µ</em><sub>2</sub> is the refractive index of the reflecting surface and <em>µ</em><sub>1</sub> is the refractive index of the surrounding medium. The refracted ray so produced will be partially polarized. As the refractive index changes the polarizing angle differs but it is independent of the wavelength of light used.
          </p>
        </div>
      </div>

      {/* Reference Table for Quick Student Verification */}
      <div className="pt-2">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse border border-slate-200 rounded">
            <thead>
              <tr className="bg-slate-100 text-slate-800 border-b border-slate-200">
                <th className="py-2 px-3 border-r border-slate-200">Material</th>
                <th className="py-2 px-3 border-r border-slate-200">Refractive Index (µ₂)</th>
                <th className="py-2 px-3 border-r border-slate-200">Brewster&apos;s Angle in Air (µ₁ = 1)</th>
                <th className="py-2 px-3">Expected Detector Minimum</th>
              </tr>
            </thead>
            <tbody>
              {MATERIAL_OPTIONS.map((mat) => {
                const tb = ((Math.atan(mat.mu) * 180) / Math.PI).toFixed(2);
                return (
                  <tr key={mat.id} className="border-b border-slate-100">
                    <td className="py-2 px-3 border-r border-slate-200 font-semibold text-slate-800">
                      {mat.name}
                    </td>
                    <td className="py-2 px-3 border-r border-slate-200 font-mono-tech">{mat.mu}</td>
                    <td className="py-2 px-3 border-r border-slate-200 font-mono-tech font-bold text-[#1976d2]">
                      {tb}°
                    </td>
                    <td className="py-2 px-3 font-mono-tech text-emerald-700 font-semibold">
                      01.0000 mA
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="button"
          onClick={() => setActiveSection('pretest')}
          className="inline-flex items-center gap-1.5 rounded bg-[#f15a24] hover:bg-[#d94d1a] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          Continue to Pretest <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
