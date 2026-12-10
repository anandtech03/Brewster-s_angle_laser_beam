import React, { useRef, useState } from 'react';
import { HelpCircle, Maximize2, Minimize2, PlayCircle } from 'lucide-react';
import { useLab } from '../../context/LabContext';
import { AmritaOpticalCanvas } from './AmritaOpticalCanvas';
import { AmritaControlSidebar } from './AmritaControlSidebar';
import { SimulationGraphPanel } from './SimulationGraphPanel';

export const SimulationSection: React.FC = () => {
  const { helpOpen, setHelpOpen, setHelpStep, setVideoModalOpen } = useLab();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="rounded-lg overflow-hidden border border-slate-300 bg-[#f2f2f2] shadow-sm flex flex-col"
    >
      {/* Amrita-Style Material Blue App Bar */}
      <div className="bg-[#1976d2] text-white px-4 py-2.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-2">
          <h2 className="text-sm sm:text-base font-semibold tracking-wide font-sans">
            To determine the Brewster&apos;s Angle using Laser Beam
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVideoModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
            title="Simulation Video"
            aria-label="Simulation Video"
          >
            <PlayCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Simulation Video</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setHelpStep(0);
              setHelpOpen(!helpOpen);
            }}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
            title="Simulator Help Guide"
            aria-label="Toggle Simulator Help"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
            title="Toggle Fullscreen"
            aria-label="Toggle Fullscreen"
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Main #f2f2f2 Workspace: Optical Bench Stage + Right Sidebar + Full-Width Table & Graph */}
      <div className="p-3 sm:p-4 space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 items-start justify-center">
          <div className="flex-1 w-full min-w-0 flex justify-center">
            <AmritaOpticalCanvas />
          </div>
          <AmritaControlSidebar />
        </div>

        <SimulationGraphPanel />
      </div>
    </div>
  );
};
