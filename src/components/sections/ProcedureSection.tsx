import React from 'react';
import { ArrowRight, PlayCircle } from 'lucide-react';
import { useLab } from '../../context/LabContext';
import { RACK_INSTRUMENTS } from '../../data/educationalContent';

export const ProcedureSection: React.FC = () => {
  const { setActiveSection } = useLab();

  const steps = [
    {
      title: '1. Assemble the Optical Bench',
      body: 'Drag all 5 instruments from the top equipment rack onto their highlighted drop-zones on the optical breadboard table: Material Holder, Polariser, Detector, Current Output Unit, and Emitter (or click "Auto-Assemble Bench"). Once placed, the BNC cable, sample plate, and magnified 360° protractor appear.',
    },
    {
      title: '2. Choose View, Medium & Material',
      body: 'Switch between Side View and Top View in the VARIABLES panel. Select your surrounding medium (Air, Helium, Hydrogen, or Carbon Dioxide) and dielectric sample (Topaz µ = 1.607, Crown Glass µ = 1.52, or Flint Glass µ = 1.57).',
    },
    {
      title: '3. Switch On Light',
      body: 'Click "SWITCH ON LIGHT" to energize the Emitter. The Current Output Unit illuminates with a live 7-segment current reading, and the laser beam path shows incident, refracted, and reflected rays.',
    },
    {
      title: '4. Rotate Glass Plate to Find Minimum Current',
      body: 'Use the "Rotate Glass Plate" slider (−90° to +90°, step 0.1°) or the ±0.1° fine buttons. Watch the Current Output Unit drop sharply to its minimum (~01.0000 mA). At this exact angle (Brewster’s angle θB), the reflected p-polarized ray vanishes and the reflected and refracted directions form a 90° right angle.',
    },
    {
      title: '5. Record Readings & Verify Result',
      body: 'Click "Record" inside MEASUREMENTS at multiple angles to plot the current dip curve. Check "Show Result" to verify θB = tan⁻¹(µ₂ / µ₁) and µ₂ = µ₁ tan(θB). Click "Reset" to repeat for another material.',
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 underline underline-offset-4 mb-1 font-sans">
            Procedure
          </h2>
          <p className="text-sm text-slate-600">
            Step-by-step instructions aligned directly with the interactive simulation controls.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveSection('simulation')}
          className="inline-flex items-center gap-1.5 rounded bg-[#2e94d1] hover:bg-[#2381ba] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          <PlayCircle className="w-4 h-4" /> Open Simulation
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
        {RACK_INSTRUMENTS.map((inst) => (
          <div key={inst.id} className="rounded border border-slate-200 bg-slate-50 p-3 text-xs">
            <div className="font-bold text-[#1976d2]">{inst.name}</div>
            <p className="text-slate-600 mt-1 text-[11px]">{inst.shortHint}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {steps.map((s, idx) => (
          <div
            key={idx}
            className="rounded-lg border-l-4 border-l-orange-500 border border-slate-200 bg-white p-4 shadow-xs"
          >
            <h3 className="text-sm font-bold text-slate-900">{s.title}</h3>
            <p className="text-xs text-slate-700 mt-1 leading-relaxed">{s.body}</p>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setActiveSection('simulation')}
          className="inline-flex items-center gap-1.5 rounded bg-orange-600 hover:bg-orange-700 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          Proceed to Simulation <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
