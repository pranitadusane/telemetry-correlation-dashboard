import React, { useEffect, useState } from 'react';
import { TelemetryPoint } from './types/telemetry';

export default function App() {
  const [programId, setProgramId] = useState<string>('EV-TRAY-2026');
  const [data, setData] = useState<TelemetryPoint[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    setLoading(true);
    fetch(`http://localhost:8080/api/telemetry/${programId}`)
      .then((res) => res.json())
      .then((points: TelemetryPoint[]) => setData(points))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [programId]);

  return (
    <div style={{ fontFamily: 'sans-serif', maxWidth: '900px', margin: '40px auto', padding: '0 20px' }}>
      <h1>Telemetry Correlation Dashboard</h1>
      <p>Physical Test vs. Virtual Simulation Force Curves (Java 21 + Spring Boot 3 + React)</p>

      <div style={{ marginBottom: '20px' }}>
        <label htmlFor="program-select"><strong>Select Vehicle Program: </strong></label>
        <select
          id="program-select"
          value={programId}
          onChange={(e) => setProgramId(e.target.value)}
          style={{ padding: '6px 12px', marginLeft: '8px' }}
        >
          <option value="EV-TRAY-2026">EV-TRAY-2026 (Battery Enclosure)</option>
          <option value="FRONT-RAIL-A1">FRONT-RAIL-A1 (Crash Management)</option>
        </select>
      </div>

      {loading ? (
        <p>Loading correlated telemetry...</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #ccc' }}>
              <th style={{ padding: '10px' }}>Time (ms)</th>
              <th style={{ padding: '10px' }}>Physical Force (kN)</th>
              <th style={{ padding: '10px' }}>Simulated Force (kN)</th>
              <th style={{ padding: '10px' }}>Variance (%)</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.timeMs} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '10px' }}>{row.timeMs} ms</td>
                <td style={{ padding: '10px' }}>{row.physicalForceKn} kN</td>
                <td style={{ padding: '10px' }}>{row.simulatedForceKn} kN</td>
                <td style={{ padding: '10px' }}>{row.variancePercent}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
