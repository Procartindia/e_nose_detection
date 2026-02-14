import React from "react";
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid
} from "recharts";

function ChartBox({ title, children }) {
  return (
    <div className="chartBox">
      <div className="chartTitle">{title}</div>
      <div className="chartArea">{children}</div>
    </div>
  );
}

export default function SensorCharts({ series }) {
  // series: [{t, gas, sound, gas_raw, sound_raw, temperature, humidity}]
  const fmt = (v) => (typeof v === "number" ? Math.round(v) : v);

  return (
    <div className="chartsGrid">
      <ChartBox title="Combined (Gas + Sound)">
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={series}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="t" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={fmt} />
            <Legend />
            <Line type="monotone" dataKey="gas" dot={false} />
            <Line type="monotone" dataKey="sound" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartBox>

      <ChartBox title="Gas (mapped)">
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={series}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="t" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={fmt} />
            <Line type="monotone" dataKey="gas" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartBox>

      <ChartBox title="Sound (mapped)">
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={series}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="t" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={fmt} />
            <Line type="monotone" dataKey="sound" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartBox>

      <ChartBox title="Temperature + Humidity">
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={series}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="t" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={fmt} />
            <Legend />
            <Line type="monotone" dataKey="temperature" dot={false} />
            <Line type="monotone" dataKey="humidity" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartBox>

      <ChartBox title="Raw Signals (gas_raw + sound_raw)">
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={series}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="t" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={fmt} />
            <Legend />
            <Line type="monotone" dataKey="gas_raw" dot={false} />
            <Line type="monotone" dataKey="sound_raw" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartBox>
    </div>
  );
}
    