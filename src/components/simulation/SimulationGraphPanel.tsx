import React from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, PlusCircle, Trash2 } from 'lucide-react';
import { useLab } from '../../context/LabContext';

export const SimulationGraphPanel: React.FC = () => {
  const {
    allPlaced,
    lightOn,
    observations,
    recordObservation,
    deleteObservation,
    clearObservations,
  } = useLab();

  const sortedObs = [...observations].sort((a, b) => a.angleDeg - b.angleDeg);
  const minObs =
    sortedObs.length > 0
      ? sortedObs.reduce((m, c) => (c.currentMa < m.currentMa ? c : m), sortedObs[0])
      : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Recorded Observations Table */}
      <div className="lg:col-span-5 bg-white border border-slate-300 rounded shadow-xs overflow-hidden flex flex-col">
        <div className="bg-[#1976d2] text-white px-4 py-2 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider">
            Recorded Observations ({observations.length})
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={recordObservation}
              disabled={!allPlaced || !lightOn}
              className="inline-flex items-center gap-1 rounded bg-white/20 hover:bg-white/30 disabled:opacity-40 px-2.5 py-1 text-[11px] font-semibold text-white cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" /> Record
            </button>
            {observations.length > 0 && (
              <button
                type="button"
                onClick={clearObservations}
                className="rounded bg-red-500/80 hover:bg-red-500 px-2 py-1 text-[11px] font-semibold text-white cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-x-auto max-h-[340px] overflow-y-auto">
          {observations.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 space-y-1">
              <p className="font-semibold text-slate-700">No readings recorded yet</p>
              <p>
                Assemble the bench, click <strong>SWITCH ON LIGHT</strong>, rotate the glass plate across angles (e.g. 0°, 30°, 45°, 56°, 58.1°, 60°, 75°), and click <strong>Record</strong>.
              </p>
            </div>
          ) : (
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-slate-100 text-slate-700 sticky top-0 border-b border-slate-200">
                <tr>
                  <th className="py-2 px-2.5">#</th>
                  <th className="py-2 px-2.5">Angle θ (°)</th>
                  <th className="py-2 px-2.5">θr (°)</th>
                  <th className="py-2 px-2.5">Current (mA)</th>
                  <th className="py-2 px-2 text-right">Del</th>
                </tr>
              </thead>
              <tbody>
                {observations.map((r) => {
                  const isMin = minObs && r.id === minObs.id && observations.length >= 2;
                  return (
                    <tr
                      key={r.id}
                      className={`border-t border-slate-100 ${
                        isMin ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-2 px-2.5 font-mono-tech">{r.sNo}</td>
                      <td className="py-2 px-2.5 font-mono-tech">{r.angleDeg.toFixed(1)}</td>
                      <td className="py-2 px-2.5 font-mono-tech">{r.refractionDeg.toFixed(2)}</td>
                      <td
                        className={`py-2 px-2.5 font-mono-tech font-semibold ${
                          isMin ? 'text-emerald-700' : 'text-[#1976d2]'
                        }`}
                      >
                        {r.currentMa.toFixed(4)}
                      </td>
                      <td className="py-2 px-2 text-right">
                        <button
                          type="button"
                          onClick={() => deleteObservation(r.id)}
                          className="text-red-500 hover:text-red-700 cursor-pointer"
                          title="Delete reading"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Spacious Detector Current vs Plate Angle Graph */}
      <div className="lg:col-span-7 bg-white border border-slate-300 rounded shadow-xs overflow-hidden flex flex-col">
        <div className="bg-[#1976d2] text-white px-4 py-2 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4" />
            Detector Current vs. Plate Angle Graph
          </h3>
          {minObs && sortedObs.length >= 2 && (
            <span className="rounded bg-emerald-500/25 border border-emerald-300/50 px-2 py-0.5 text-[11px] font-mono-tech font-semibold text-emerald-100">
              Min at {minObs.angleDeg.toFixed(1)}° ({minObs.currentMa.toFixed(4)} mA)
            </span>
          )}
        </div>

        <div className="p-4 flex-1 flex flex-col justify-center">
          {sortedObs.length < 2 ? (
            <div className="h-[290px] rounded border border-dashed border-slate-300 bg-slate-50 flex flex-col items-center justify-center text-center px-6 text-xs text-slate-600">
              <BarChart3 className="w-8 h-8 text-[#1976d2] opacity-70 mb-2" />
              <p className="font-semibold text-slate-800">
                Record at least 2 readings to plot the graph
              </p>
              <p className="mt-1 max-w-md">
                Take readings across multiple angles (for example: 0°, 30°, 45°, 56°, 58.1°, 65°, 80°) to visualize the sharp dip at Brewster&apos;s angle.
              </p>
            </div>
          ) : (
            <div className="w-full h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={sortedObs}
                  margin={{ top: 22, right: 24, left: 12, bottom: 26 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="angleDeg"
                    type="number"
                    domain={['dataMin - 2', 'dataMax + 2']}
                    tick={{ fontSize: 11, fill: '#334155' }}
                    label={{
                      value: 'Glass Plate Angle θ (degrees)',
                      position: 'bottom',
                      offset: 6,
                      style: { fontSize: 12, fill: '#1e4e79', fontWeight: 600 },
                    }}
                  />
                  <YAxis
                    domain={[0, 'auto']}
                    tick={{ fontSize: 11, fill: '#334155' }}
                    width={46}
                    label={{
                      value: 'Current Output I (mA)',
                      angle: -90,
                      position: 'insideLeft',
                      offset: 4,
                      style: { fontSize: 12, fill: '#1e4e79', fontWeight: 600 },
                    }}
                  />
                  <Tooltip
                    contentStyle={{
                      fontSize: '12px',
                      borderRadius: '6px',
                      borderColor: '#cbd5e1',
                    }}
                    formatter={(v: number) => [`${v.toFixed(4)} mA`, 'Current Output']}
                    labelFormatter={(l) => `Plate Angle: ${l}°`}
                  />
                  <Line
                    type="monotone"
                    dataKey="currentMa"
                    stroke="#1976d2"
                    strokeWidth={2.5}
                    dot={{ r: 4.5, fill: '#e91e63', stroke: '#ffffff', strokeWidth: 1.5 }}
                    activeDot={{ r: 6.5, fill: '#1976d2' }}
                  />
                  {minObs && (
                    <>
                      <ReferenceLine
                        x={minObs.angleDeg}
                        stroke="#16a34a"
                        strokeDasharray="4 4"
                        label={{
                          value: `θB ≈ ${minObs.angleDeg.toFixed(1)}°`,
                          position: 'top',
                          fill: '#15803d',
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      />
                      <ReferenceDot
                        x={minObs.angleDeg}
                        y={minObs.currentMa}
                        r={6.5}
                        fill="#16a34a"
                        stroke="#ffffff"
                        strokeWidth={2}
                      />
                    </>
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
