import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useLab } from '../../context/LabContext';

export const AimSection: React.FC = () => {
  const { setActiveSection } = useLab();

  const openTheory = () => {
    setActiveSection('theory');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 underline underline-offset-4 mb-3 font-sans">
          Aim of the experiment
        </h2>
        <p className="text-[15px] text-slate-800 leading-relaxed">
          To determine the refractive index of a given transparent medium (Topaz, Crown Glass, and Flint Glass) by measuring its Brewster&apos;s angle using a laser beam, and to study the phenomenon of polarization of light by reflection.
        </p>
      </div>

      <div className="pt-2">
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
      </div>

      <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={openTheory}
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
