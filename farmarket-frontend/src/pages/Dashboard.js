import React from "react";
import "../styles/Dashboard.css";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Filler
);

const revenueData = {
  labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan"],
  datasets: [
    {
      label: "Revenue",
      data: [12, 18, 14, 22, 28, 33, 39],
      fill: true,
      backgroundColor: (ctx) => {
        const c = ctx.chart.ctx;
        const g = c.createLinearGradient(0, 0, 0, 200);
        g.addColorStop(0, "rgba(201,163,75,0.16)");
        g.addColorStop(1, "rgba(201,163,75,0.02)");
        return g;
      },
      borderColor: "#C9A34B",
      tension: 0.36,
      pointRadius: 3,
      pointBackgroundColor: "#fff",
    },
  ],
};

const revenueOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: "#0f1724",
      titleColor: "#fff",
      bodyColor: "#d1d5db",
      padding: 10,
      cornerRadius: 8,
    },
  },
  scales: {
    x: { grid: { display: false }, ticks: { color: "#6b7280" } },
    y: {
      grid: { color: "rgba(15,23,36,0.06)" },
      ticks: { color: "#6b7280", callback: (v) => `$${v}k` },
    },
  },
};

export default function Dashboard() {
  const kpis = [
    { title: "Sales", value: "$12.4k", delta: "+8.3%", positive: true },
    { title: "Active Users", value: "1,240", delta: "+2.1%", positive: true },
    { title: "Pending Orders", value: "18", delta: "-1", positive: false },
    { title: "Monthly Rev", value: "$39k", delta: "+12%", positive: true },
  ];

  return (
    <div className="dashboard-root">
      <div className="dashboard-inner">
        <header className="topbar">
          <div className="title">Dashboard</div>
          <div className="actions">
            <div className="search" role="search" aria-label="Search">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden
              >
                <path
                  d="M21 21l-4.35-4.35"
                  stroke="#9CA3AF"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              <input placeholder="Search orders, products..." />
            </div>
            <button
              className="card"
              style={{ padding: "8px 12px", borderRadius: 10, minWidth: 84 }}
            >
              Export
            </button>
            <div
              className="avatar"
              style={{
                width: 36,
                height: 36,
                borderRadius: 999,
                background: "#e6e9ec",
              }}
            />
          </div>
        </header>

        <section className="kpi-grid" aria-label="Key metrics">
          {kpis.map((k) => (
            <div className="kpi-card" key={k.title}>
              <div>
                <div className="kpi-label">{k.title}</div>
                <div className="kpi-value">{k.value}</div>
              </div>
              <div
                className={`kpi-delta ${
                  k.positive ? "positive" : "negative"
                }`}
              >
                {k.delta}
              </div>
            </div>
          ))}
        </section>

        <section className="charts-grid" aria-label="Analytics charts">
          <div className="card revenue-card" role="region" aria-label="Revenue">
            <div className="revenue-header">
              <div>
                <div className="revenue-title">Revenue</div>
                <div className="revenue-amount">$39,000</div>
              </div>
              <div>
                <select
                  className="range-select"
                  aria-label="Date range"
                >
                  <option>Last 30 days</option>
                  <option>Last 90 days</option>
                </select>
              </div>
            </div>

            <div style={{ height: 220 }}>
              <Line data={revenueData} options={revenueOptions} />
            </div>

            <div className="card-footer">
              <div>
                {" "}
                M/M{" "}
                <strong
                  style={{
                    color: "var(--accent)",
                    marginLeft: 6,
                  }}
                >
                  +12.3%
                </strong>
              </div>
              <div>•</div>
              <div>Orders up 8%</div>
            </div>
          </div>

          <div className="stack">
            <div className="card small-card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <div style={{ fontSize: 13, color: "var(--muted)" }}>
                  Top Products
                </div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>
                  This month
                </div>
              </div>
              <div className="small-chart" aria-hidden>
                {/* placeholder or insert Bar chart */}
                <svg width="100%" height="64" />
              </div>
            </div>

            <div className="card small-card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <div style={{ fontSize: 13, color: "var(--muted)" }}>
                  User Demographics
                </div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>
                  Active users
                </div>
              </div>
              <div className="small-chart" aria-hidden>
                {/* placeholder or insert Pie chart */}
                <svg width="120" height="120" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}