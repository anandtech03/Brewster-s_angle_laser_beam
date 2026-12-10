import React, { useState } from 'react';
import { ChevronRight, ExternalLink, Menu, PlayCircle, X } from 'lucide-react';
import { useLab } from '../../context/LabContext';
import { SectionId } from '../../types/lab';

interface NavItem {
  id: SectionId;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'aim', label: 'Aim' },
  { id: 'theory', label: 'Theory' },
  { id: 'pretest', label: 'Pretest' },
  { id: 'procedure', label: 'Procedure' },
  { id: 'simulation', label: 'Simulation' },
  { id: 'posttest', label: 'Posttest' },
  { id: 'references', label: 'References' },
];

function detectEmbeddedSim(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('embed') === 'true' || params.get('embed') === 'sim') return true;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export const LabLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeSection, setActiveSection, videoModalOpen, setVideoModalOpen } = useLab();
  const [sidebarOpen, setSidebarOpen] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 640px)').matches
  );
  const [compactSimOnly, setCompactSimOnly] = useState<boolean>(detectEmbeddedSim);

  if (compactSimOnly) {
    return (
      <div className="min-h-screen bg-[#f2f2f2] text-slate-900 p-2 sm:p-4">
        <div className="mx-auto max-w-[1280px] space-y-2">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setCompactSimOnly(false)}
              className="rounded border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 cursor-pointer"
            >
              Show Virtual Labs Portal
            </button>
          </div>
          {children}
        </div>
        {videoModalOpen && (
          <div
            className="fixed inset-0 z-50 bg-slate-900/75 flex items-center justify-center p-4"
            onClick={() => setVideoModalOpen(false)}
          >
            <div
              className="w-full max-w-3xl rounded-lg bg-white shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-[#1976d2] text-white px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <PlayCircle className="w-4 h-4" />
                  <span>Simulation Video</span>
                </div>
                <button
                  type="button"
                  onClick={() => setVideoModalOpen(false)}
                  className="rounded p-1 hover:bg-white/20 cursor-pointer"
                  aria-label="Close Simulation Video"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="aspect-video w-full bg-black">
                <iframe
                  className="w-full h-full"
                  src="https://www.youtube.com/embed/ZlvAfXaG97E?autoplay=1&rel=0"
                  title="Simulation Video"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800">
      {/* ==================== TOP VIRTUAL LABS NAVBAR ==================== */}
      <header className="sticky top-0 z-30 bg-white border-b-[3px] border-[#f15a24]">
        <div className="flex items-center justify-between h-16 pr-4 sm:pr-6">
          {/* Left: Hamburger Box + Virtual Labs Logo */}
          <div className="flex items-center h-full">
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              className="h-full w-14 sm:w-16 flex items-center justify-center border-r border-slate-200 text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              aria-label="Toggle navigation sidebar"
              title="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setActiveSection('aim')}
              className="pl-3 sm:pl-5 flex items-center gap-2 cursor-pointer text-left"
            >
              {/* Clean Virtual Labs Flask & Gear Logo */}
              <svg viewBox="0 0 185 52" className="h-12 sm:h-14 w-auto">
                {/* Flask outline */}
                <path
                  d="M20 8 H32 V18 L43 38 C45 42 42 46 37 46 H15 C10 46 7 42 9 38 L20 18 Z"
                  fill="#ecfccb"
                  stroke="#1f6ba6"
                  strokeWidth="2.4"
                />
                {/* Green liquid wave inside flask */}
                <path
                  d="M12 35 Q20 31 26 35 T40 35 L42 39 C43 42 41 44 37 44 H15 C11 44 9 42 10 39 Z"
                  fill="#84cc16"
                />
                {/* Gear icon inside flask */}
                <circle cx="26" cy="29" r="5" fill="none" stroke="#1f6ba6" strokeWidth="2" />
                <circle cx="26" cy="29" r="1.8" fill="#1f6ba6" />
                {/* Virtual Labs wordmark */}
                <text x="52" y="23" fontSize="18" fontWeight="700" fill="#1f6ba6" fontFamily="sans-serif">
                  Virtual
                </text>
                <text x="52" y="40" fontSize="18" fontWeight="300" fill="#84cc16" fontFamily="sans-serif">
                  Labs
                </text>
                <text x="52" y="49" fontSize="6.5" fill="#475569" fontFamily="sans-serif">
                  An MoE Govt of India Initiative
                </text>
              </svg>
            </button>
          </div>
          <div className="hidden sm:block text-right leading-tight">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#1f6ba6]">
              Physical Sciences
            </p>
            <p className="mt-1 text-sm text-slate-600">Laser Optics Virtual Laboratory</p>
          </div>
        </div>
      </header>

      {/* ==================== BREADCRUMB STRIP ==================== */}
      <div className="px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#1f6ba6]">
        <button
          type="button"
          onClick={() => setActiveSection('aim')}
          className="hover:underline cursor-pointer"
        >
          Physical Sciences
        </button>
        <ChevronRight className="w-4 h-4 text-slate-500" />
        <button
          type="button"
          onClick={() => setActiveSection('simulation')}
          className="hover:underline cursor-pointer"
        >
          Laser Optics Virtual Lab
        </button>
        <ChevronRight className="w-4 h-4 text-slate-500" />
        <button
          type="button"
          className="hover:underline cursor-pointer"
          onClick={() => setActiveSection('aim')}
        >
          Experiments
        </button>
      </div>

      {/* ==================== MAIN BODY: CLEAN LEFT SIDEBAR + CONTENT ==================== */}
      <div className="flex-1 flex relative">
        {sidebarOpen && (
          <button
            type="button"
            className="fixed inset-0 z-30 bg-slate-900/30 sm:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation sidebar"
          />
        )}
        {/* Classic Virtual Labs Left Sidebar */}
        {sidebarOpen && (
          <aside className="fixed inset-y-0 left-0 z-40 w-64 border-r border-slate-200 bg-white pt-20 pb-8 shadow-xl sm:static sm:z-auto sm:w-52 sm:shrink-0 sm:pt-4 sm:shadow-none">
            <nav className="flex flex-col" aria-label="Experiment sections">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full text-left px-6 py-2.5 text-[15px] transition cursor-pointer ${
                      isActive
                        ? 'text-[#f15a24] font-medium'
                        : 'text-[#1e4e79] hover:text-[#2e94d1] hover:bg-slate-50/80 font-normal'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </aside>
        )}

        {/* Main Experiment Content Panel */}
        <main className="flex-1 min-w-0 px-4 sm:px-7 lg:px-10 pt-2 sm:pt-4 pb-12 bg-[#f8fafc]">
          {/* Centered Blue Experiment Title + Horizontal Divider (matches screenshot) */}
          <div className="border-b border-slate-200 pb-4 mb-6 text-center">
            <h1 className="text-xl sm:text-2xl font-semibold text-[#1f6ba6] tracking-tight font-sans">
              To determine the Brewster&apos;s Angle using Laser Beam
            </h1>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 lg:p-8 shadow-sm">
            {children}
          </div>
        </main>
      </div>

      {/* Simulation Video Modal (plays automatically when opened) */}
      {videoModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 flex items-center justify-center p-4"
          onClick={() => setVideoModalOpen(false)}
        >
          <div
            className="w-full max-w-3xl rounded-lg bg-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#1976d2] text-white px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <PlayCircle className="w-4 h-4" />
                <span>Simulation Video</span>
              </div>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                className="rounded p-1 hover:bg-white/20 cursor-pointer"
                aria-label="Close Simulation Video"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                className="w-full h-full"
                src="https://www.youtube.com/embed/ZlvAfXaG97E?autoplay=1&rel=0"
                title="Simulation Video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
              <span>To determine the Brewster&apos;s Angle using Laser Beam — Simulation Video</span>
              <a
                href="https://youtu.be/ZlvAfXaG97E?si=0zLwWg1BWE9aTj6h"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#1f6ba6] hover:underline font-medium"
              >
                Open in YouTube <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
