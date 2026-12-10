import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useLab } from '../../context/LabContext';
import { MATERIAL_OPTIONS, MEDIUM_OPTIONS } from '../../physics/brewsterPhysics';

export const AimSection: React.FC = () => {
  const { setActiveSection } = useLab();

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 underline underline-offset-4 mb-3 font-sans">
          Aim of the experiment
        </h2>
        <p className="text-[15px] text-slate-800 leading-relaxed">
          To verify the Brewster&apos;s law and to find the Brewster&apos;s angle (θ<sub>B</sub>) for transparent dielectric materials (Topaz, Crown Glass, and Flint Glass) across different surrounding media.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        <div className="space-y-2.5">
          <h3 className="text-sm font-bold text-[#1e4e79] uppercase tracking-wide font-sans">
            Apparatus Required
          </h3>
          <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
            <li>Material Holder (rotary goniometer stage with 360° protractor)</li>
            <li>Polariser (linear polariser aligned to p-polarization)</li>
            <li>Detector (photodiode on micrometer translation stage)</li>
            <li>Current Output Unit (digital microammeter display)</li>
            <li>Emitter (monochromatic laser light source)</li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-sm font-bold text-[#1e4e79] uppercase tracking-wide font-sans">
            Media &amp; Dielectric Samples
          </h3>
          <div className="text-sm text-slate-700 space-y-2">
            <div>
              <span className="font-semibold text-slate-900">Surrounding Media (µ₁): </span>
              {MEDIUM_OPTIONS.map((m) => m.name).join(', ')}
            </div>
            <div>
              <span className="font-semibold text-slate-900">Sample Materials (µ₂): </span>
              {MATERIAL_OPTIONS.map((m) => m.name).join(', ')}
            </div>
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setActiveSection('theory')}
          className="inline-flex items-center gap-1.5 rounded bg-[#2e94d1] hover:bg-[#2381ba] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          Read Theory <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setActiveSection('simulation')}
          className="inline-flex items-center gap-1.5 rounded bg-[#f15a24] hover:bg-[#d94d1a] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          Go to Simulation <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
