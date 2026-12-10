import React from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';

export const ReferencesSection: React.FC = () => {
  const refs = [
    {
      title: 'NCERT Class XII Physics — Part II, Chapter 10: Wave Optics (Section 10.7: Polarisation)',
      detail:
        'National Council of Educational Research and Training (NCERT). Covers Malus’s Law, polarisation by reflection, and Brewster’s Law derivation.',
    },
    {
      title: 'Optics (5th Edition) — Eugene Hecht',
      detail:
        'Pearson Education. Chapter 4 (The Propagation of Light — Fresnel Equations) and Chapter 8 (Polarization — Reflection and Brewster’s Angle).',
    },
    {
      title: 'Optics (7th Edition) — Ajoy Ghatak',
      detail:
        'McGraw Hill Education (India). Detailed engineering-level treatment of electromagnetic boundary conditions, Fresnel reflection coefficients Rp & Rs, and Brewster’s phenomenon.',
    },
    {
      title: 'Fundamentals of Optics (4th Edition) — Francis A. Jenkins & Harvey E. White',
      detail:
        'McGraw-Hill. Standard undergraduate laboratory reference for goniometer measurements, polarization by reflection, and refractive index determination.',
    },
    {
      title: 'Engineering Physics — M.N. Avadhanulu, P.G. Kshirsagar & T.V.S. Arun Murthy',
      detail:
        'S. Chand Publishing. Practical laser optics experiment workflows and error analysis for engineering students.',
    },
  ];

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 underline underline-offset-4 mb-1 font-sans">
          References
        </h2>
        <p className="text-sm text-slate-600">
          Standard textbooks, curriculum guides, and optical laboratory references.
        </p>
      </div>

      <div className="space-y-3">
        {refs.map((r, idx) => (
          <div
            key={idx}
            className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm flex items-start gap-3"
          >
            <BookOpen className="w-5 h-5 text-blue-800 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">{r.title}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{r.detail}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4 text-xs text-blue-950 flex items-center justify-between">
        <span>
          <strong>Virtual Labs Initiative (MoE, Govt. of India):</strong> Designed following IIT Virtual Labs pedagogical standards.
        </span>
        <ExternalLink className="w-4 h-4 text-blue-700 shrink-0" />
      </div>
    </div>
  );
};
