"use client";

import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Legend,
  Tooltip,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(LineElement, CategoryScale, LinearScale, PointElement, Legend, Tooltip);

export default function Home() {
  const [data, setData] = useState<any[]>([]);
  const [lastUpdate, setLastUpdate] = useState("");

  async function loadData() {
    try {
      const res = await fetch("/api/metrics");
      const json = await res.json();
      setData(json);
      setLastUpdate(new Date().toLocaleTimeString());
    } catch {}
  }

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 1000);
    return () => clearInterval(interval);
  }, []);

  const cpuData = data.map((d) => d.cpu);
  const memData = data.map((d) => d.memory);
  const labels = data.map((_, i) => i + 1);

  return (
    <div
      style={{
        padding: "20px",
        background: "#0f172a",
        minHeight: "100vh",
        color: "white",
      }}
    >
      {/* HEADER */}
      <div
        style={{
          background: "#1e293b",
          padding: "10px 20px",
          borderRadius: "10px",
          marginBottom: "20px",
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <b>🚀 Cloud Monitoring System</b>
        <span style={{ color: "#22c55e" }}>● Live</span>
      </div>

      <h2 style={{ textAlign: "center" }}>Cloud Stress Monitor Dashboard</h2>

      <p style={{ textAlign: "center", color: "#22c55e" }}>
        ● Live Monitoring Active
      </p>

      <p style={{ textAlign: "center", fontSize: "12px", color: "gray" }}>
        Last Updated: {lastUpdate}
      </p>

      {/* TOP CARDS */}
      <div style={{ display: "flex", gap: "15px", marginBottom: "20px" }}>
        <Card title="Systems" value={data.length} />
        <Card title="Avg CPU" value={avg(data, "cpu") + "%"} />
        <Card title="Avg Memory" value={avg(data, "memory") + "%"} />
      </div>

      {/* MAIN GRID */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "3fr 1fr",
          gap: "20px",
        }}
      >
        {/* LEFT */}
        <div>
          {/* STATUS BOXES */}
          <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
            <StatusBox title="🟢 Normal" count={countStatus(data, "Normal")} color="#22c55e" />
            <StatusBox title="🟠 Warning" count={countStatus(data, "Warning")} color="#f59e0b" />
            <StatusBox title="🔴 Critical" count={countStatus(data, "Critical")} color="#ef4444" />
          </div>

          {/* GRAPH */}
          <div
            style={{
              background: "#1e293b",
              padding: "15px",
              borderRadius: "12px",
              marginBottom: "20px",
            }}
          >
            <h3>📊 System Performance</h3>

            <Line
              data={{
                labels,
                datasets: [
                  {
                    label: "CPU %",
                    data: cpuData,
                    borderColor: "#00e5ff",
                    backgroundColor: "rgba(0,229,255,0.2)",
                    tension: 0.4,
                  },
                  {
                    label: "Memory %",
                    data: memData,
                    borderColor: "#ff4081",
                    backgroundColor: "rgba(255,64,129,0.2)",
                    tension: 0.4,
                  },
                ],
              }}
              options={{
                plugins: {
                  legend: { labels: { color: "white" } },
                },
                scales: {
                  x: { ticks: { color: "white" } },
                  y: { ticks: { color: "white" } },
                },
              }}
            />
          </div>

          {/* TABLE */}
          <h3>📋 Live System Data</h3>

          <div style={{ maxHeight: "300px", overflowY: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", background: "#1e293b" }}>
              <thead style={{ background: "#334155" }}>
                <tr>
                  <th style={th}>System</th>
                  <th style={th}>CPU</th>
                  <th style={th}>Memory</th>
                  <th style={th}>Status</th>
                  <th style={th}>Time</th>
                </tr>
              </thead>

              <tbody>
                {data.map((item, i) => (
                  <tr key={i}>
                    <td style={td}>{item.system_id}</td>
                    <td style={td}>{item.cpu}%</td>
                    <td style={td}>{item.memory}%</td>
                    <td
                      style={{
                        ...td,
                        fontWeight: "bold",
                        color:
                          item.status === "Critical"
                            ? "#ef4444"
                            : item.status === "Warning"
                            ? "#f59e0b"
                            : "#22c55e",
                      }}
                    >
                      {item.status}
                    </td>
                    <td style={td}>{item.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <Sticky title="🟢 Normal" color="green">
            System stable. No action needed.
          </Sticky>

          <Sticky title="🟠 Warning" color="orange">
            Load increasing. Monitor system closely.
          </Sticky>

          <Sticky title="🔴 Critical" color="red">
            System overloaded! Immediate action required.
          </Sticky>

          <Sticky title="💡 Precautions" color="#38bdf8">
            Close apps, reduce load, optimize system.
          </Sticky>
        </div>
      </div>
    </div>
  );
}

/* COMPONENTS */

function Card({ title, value }: any) {
  return (
    <div style={{
      flex: 1,
      background: "#1e293b",
      padding: "20px",
      borderRadius: "10px",
      textAlign: "center",
    }}>
      <h4>{title}</h4>
      <h2>{value}</h2>
    </div>
  );
}

function StatusBox({ title, count, color }: any) {
  return (
    <div style={{
      flex: 1,
      background: "#1e293b",
      padding: "15px",
      borderRadius: "10px",
      borderLeft: `5px solid ${color}`,
    }}>
      <h4>{title}</h4>
      <h2>{count}</h2>
    </div>
  );
}

function Sticky({ title, children, color }: any) {
  return (
    <div style={{
      background: "#1e293b",
      padding: "10px",
      borderRadius: "10px",
      borderLeft: `5px solid ${color}`,
    }}>
      <b>{title}</b>
      <p>{children}</p>
    </div>
  );
}

/* UTILS */

function avg(data: any[], key: string) {
  if (!data.length) return 0;
  return (data.reduce((a, b) => a + b[key], 0) / data.length).toFixed(1);
}

function countStatus(data: any[], type: string) {
  return data.filter((d) => d.status === type).length;
}

const th = { padding: "10px", border: "1px solid #475569" };
const td = { padding: "10px", border: "1px solid #475569", textAlign: "center" as const };