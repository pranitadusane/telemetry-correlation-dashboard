import React, { useEffect, useMemo, useState } from 'react';

export interface TelemetryPoint {
  timeMs: number;
  physicalForceKn: number;
  simulatedForceKn: number;
  variancePercent: number;
}

const PROGRAMS = ['EV-TRAY-2026', 'FRONT-RAIL-A1'] as const;

const FALLBACK_DATA: Record<string, TelemetryPoint[]> = {
  'EV-TRAY-2026': [
    { timeMs: 0, physicalForceKn: 0.0, simulatedForceKn: 0.0, variancePercent: 0.0 },
    { timeMs: 10, physicalForceKn: 42.5, simulatedForceKn: 41.8, variancePercent: 1.67 },
    { timeMs: 20, physicalForceKn: 118.4, simulatedForceKn: 121.0, variancePercent: 2.15 },
    { timeMs: 30, physicalForceKn: 164.2, simulatedForceKn: 160.5, variancePercent: 2.31 },
  ],
  'FRONT-RAIL-A1': [
    { timeMs: 0, physicalForceKn: 0.0, simulatedForceKn: 0.0, variancePercent: 0.0 },
    { timeMs: 10, physicalForceKn: 88.0, simulatedForceKn: 85.4, variancePercent: 3.04 },
    { timeMs: 20, physicalForceKn: 210.6, simulatedForceKn: 204.0, variancePercent: 3.24 },
    { timeMs: 30, physicalForceKn: 245.1, simulatedForceKn: 250.0, variancePercent: 1.96 },
  ],
};

interface ForceChartProps {
  points: TelemetryPoint[];
}

const ForceComparisonChart: React.FC<ForceChartProps> = ({ points }) => {
  const width = 680;
  const height = 280;
  const padLeft = 56;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 42;

  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;

  const { maxTime, maxForce, physicalPath, simulatedPath, xTicks, yTicks } = useMemo(() => {
    if (!points.length) {
      return {
        maxTime: 30,
        maxForce: 100,
        physicalPath: '',
        simulatedPath: '',
        xTicks: [0, 10, 20, 30],
        yTicks: [0, 50, 100],
      };
    }

    const times = points.map((p) => p.timeMs);
    const forces = points.flatMap((p) => [p.physicalForceKn, p.simulatedForceKn]);

    const tMax = Math.max(...times, 1);
    const rawFMax = Math.max(...forces, 10);
    const fMax = Math.ceil((rawFMax * 1.15) / 10) * 10;

    const toX = (t: number) => padLeft + (t / tMax) * plotWidth;
    const toY = (f: number) => padTop + plotHeight - (f / fMax) * plotHeight;

    const buildLine = (selector: (p: TelemetryPoint) => number) =>
      points
        .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(pt.timeMs).toFixed(1)} ${toY(selector(pt)).toFixed(1)}`)
        .join(' ');

    const xCount = 4;
    const yCount = 4;

    return {
      maxTime: tMax,
      maxForce: fMax,
      physicalPath: buildLine((p) => p.physicalForceKn),
      simulatedPath: buildLine((p) => p.simulatedForceKn),
      xTicks: Array.from({ length: xCount + 1 }, (_, i) => Math.round((tMax / xCount) * i)),
      yTicks: Array.from({ length: yCount + 1 }, (_, i) => Math.round((fMax / yCount) * i)),
    };
  }, [points, plotHeight, plotWidth]);

  const toX = (t: number) => padLeft + (t / maxTime) * plotWidth;
  const toY = (f: number) => padTop + plotHeight - (f / maxForce) * plotHeight;

  return (
    <div style={{ border: '1px solid #d1d5db', borderRadius: 8, padding: 16, marginBottom: 20, background: '#fff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <strong>Force vs. Time Comparison (kN)</strong>
        <div style={{ display: 'flex', gap: 16, fontSize: 13 }}>
          <span style={{ color: '#1d4ed8', fontWeight: 600 }}>● Physical Test (kN)</span>
          <span style={{ color: '#dc2626', fontWeight: 600 }}>● CAE Simulation (kN)</span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        {yTicks.map((tick) => {
          const y = toY(tick);
          return (
            <g key={`y-${tick}`}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#e5e7eb"
                strokeDasharray="4 4"
              />
              <text x={padLeft - 8} y={y + 4} textAnchor="end" fontSize={11} fill="#4b5563">
                {tick}
              </text>
            </g>
          );
        })}

        {xTicks.map((tick) => {
          const x = toX(tick);
          return (
            <g key={`x-${tick}`}>
              <line x1={x} y1={padTop} x2={x} y2={padTop + plotHeight} stroke="#f3f4f6" />
              <text x={x} y={padTop + plotHeight + 18} textAnchor="middle" fontSize={11} fill="#4b5563">
                {tick}
              </text>
            </g>
          );
        })}

        <line
          x1={padLeft}
          y1={padTop + plotHeight}
          x2={width - padRight}
          y2={padTop + plotHeight}
          stroke="#374151"
          strokeWidth={1.2}
        />
        <line
          x1={padLeft}
          y1={padTop}
          x2={padLeft}
          y2={padTop + plotHeight}
          stroke="#374151"
          strokeWidth={1.2}
        />

        {simulatedPath && (
          <path d={simulatedPath} fill="none" stroke="#dc2626" strokeWidth={2.5} strokeDasharray="6 3" />
        )}
        {physicalPath && (
          <path d={physicalPath} fill="none" stroke="#1d4ed8" strokeWidth={2.5} />
        )}

        {points.map((pt) => (
          <g key={`pt-${pt.timeMs}`}>
            <circle cx={toX(pt.timeMs)} cy={toY(pt.physicalForceKn)} r={4} fill="#1d4ed8">
              <title>{`t=${pt.timeMs}ms | Physical=${pt.physicalForceKn} kN`}</title>
            </circle>
            <circle cx={toX(pt.timeMs)} cy={toY(pt.simulatedForceKn)} r={4} fill="#dc2626">
              <title>{`t=${pt.timeMs}ms | Simulated=${pt.simulatedForceKn} kN`}</title>
            </circle>
          </g>
        ))}

        <text
          x={padLeft + plotWidth / 2}
          y={height - 6}
          textAnchor="middle"
          fontSize={12}
          fill="#111827"
        >
          Time (ms)
        </text>
        <text
          x={14}
          y={padTop + plotHeight / 2}
          textAnchor="middle"
          fontSize={12}
          fill="#111827"
          transform={`rotate(-90 14 ${padTop + plotHeight / 2})`}
        >
          Force (kN)
        </text>
      </svg>
    </div>
  );
};

export default function App() {
  const [programId, setProgramId] = useState<string>('EV-TRAY-2026');
  const [points, setPoints] = useState<TelemetryPoint[]>(FALLBACK_DATA['EV-TRAY-2026']);
  const [sourceNote, setSourceNote] = useState<string>('Sample dataset');

  useEffect(() => {
    let active = true;
    const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:8080';

    fetch(`${baseUrl}/api/telemetry/${encodeURIComponent(programId)}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<TelemetryPoint[]>;
      })
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setPoints(data);
          setSourceNote('Live API');
        }
      })
      .catch(() => {
        if (active) {
          setPoints(FALLBACK_DATA[programId] || FALLBACK_DATA['EV-TRAY-2026']);
          setSourceNote('Local sample fallback');
        }
      });

    return () => {
      active = false;
    };
  }, [programId]);

  const summary = useMemo(() => {
    if (!points.length) {
      return { peakPhysical: 0, peakSimulated: 0, avgVariance: 0 };
    }
    const peakPhysical = Math.max(...points.map((p) => p.physicalForceKn));
    const peakSimulated = Math.max(...points.map((p) => p.simulatedForceKn));
    const avgVariance =
      points.reduce((sum, p) => sum + p.variancePercent, 0) / points.length;

    return {
      peakPhysical: peakPhysical.toFixed(1),
      peakSimulated: peakSimulated.toFixed(1),
      avgVariance: avgVariance.toFixed(2),
    };
  }, [points]);

  return (
    <main style={{ maxWidth: 820, margin: '32px auto', padding: '0 16px', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ marginBottom: 6 }}>Telemetry Correlation Dashboard</h1>
      <p style={{ color: '#4b5563', marginTop: 0 }}>
        Physical test sensor measurements vs. CAE simulation force curves ({sourceNote})
      </p>

      <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
        <label htmlFor="program-select" style={{ fontWeight: 600 }}>
          Test Program:
        </label>
        <select
          id="program-select"
          value={programId}
          onChange={(e) => setProgramId(e.target.value)}
          style={{ padding: '6px 10px', borderRadius: 6, border: '1px solid #9ca3af' }}
        >
          {PROGRAMS.map((id) => (
            <option key={id} value={id}>
              {id}
            </option>
          ))}
        </select>

        <div style={{ display: 'flex', gap: 12, marginLeft: 'auto', fontSize: 14 }}>
          <span>Peak Physical: <strong>{summary.peakPhysical} kN</strong></span>
          <span>Peak Sim: <strong>{summary.peakSimulated} kN</strong></span>
          <span>Mean Variance: <strong>{summary.avgVariance}%</strong></span>
        </div>
      </div>

      <ForceComparisonChart points={points} />

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr style={{ background: '#f3f4f6', textAlign: 'left' }}>
            <th style={{ padding: 8, borderBottom: '1px solid #d1d5db' }}>Time (ms)</th>
            <th style={{ padding: 8, borderBottom: '1px solid #d1d5db' }}>Physical Force (kN)</th>
            <th style={{ padding: 8, borderBottom: '1px solid #d1d5db' }}>Simulated Force (kN)</th>
            <th style={{ padding: 8, borderBottom: '1px solid #d1d5db' }}>Variance (%)</th>
          </tr>
        </thead>
        <tbody>
          {points.map((pt) => (
            <tr key={pt.timeMs}>
              <td style={{ padding: 8, borderBottom: '1px solid #e5e7eb' }}>{pt.timeMs}</td>
              <td style={{ padding: 8, borderBottom: '1px solid #e5e7eb' }}>{pt.physicalForceKn.toFixed(1)}</td>
              <td style={{ padding: 8, borderBottom: '1px solid #e5e7eb' }}>{pt.simulatedForceKn.toFixed(1)}</td>
              <td style={{ padding: 8, borderBottom: '1px solid #e5e7eb' }}>{pt.variancePercent.toFixed(2)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}