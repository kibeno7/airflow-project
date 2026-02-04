import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const TrafficDashboard = () => {
  const [data, setData] = useState([]);
  const [latestRx, setLatestRx] = useState(0);
  const [latestTx, setLatestTx] = useState(0);
  const [lastUpdated, setLastUpdated] = useState("Loading...");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await axios.get("http://localhost:8000/metrics/sw1");

        const formattedData = result.data.map((item) => ({
          ...item,
          time: new Date(item.timestamp).toLocaleTimeString([], {
            hour12: false,
          }),
          rx_kb: parseFloat((item.rx_bytes / 1024).toFixed(2)),
          tx_kb: parseFloat((item.tx_bytes / 1024).toFixed(2)),
        }));

        setData(formattedData);

        if (formattedData.length > 0) {
          const latest = formattedData[formattedData.length - 1];
          setLatestRx(latest.rx_kb);
          setLatestTx(latest.tx_kb);
          setLastUpdated(new Date().toLocaleTimeString());
        }
      } catch (err) {
        console.error("Error fetching metrics", err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <div className="row mb-4">
        <div className="col-md-6">
          <div
            className="card shadow h-100 py-2 border-0"
            style={{ borderLeft: "4px solid #8884d8" }}
          >
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-primary text-uppercase mb-1">
                    Download (RX)
                  </div>
                  <div className="h4 mb-0 font-weight-bold text-gray-800">
                    {latestRx} <span className="text-muted small">KB/s</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div
            className="card shadow h-100 py-2 border-0"
            style={{ borderLeft: "4px solid #82ca9d" }}
          >
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                    Upload (TX)
                  </div>
                  <div className="h4 mb-0 font-weight-bold text-gray-800">
                    {latestTx} <span className="text-muted small">KB/s</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow mb-4">
        <div className="card-header py-3 d-flex flex-row align-items-center justify-content-between bg-white">
          <h6 className="m-0 font-weight-bold text-dark">
            Live Network Traffic
          </h6>
          <span className="badge bg-light text-dark border">
            Live Sync: {lastUpdated}
          </span>
        </div>
        <div className="card-body">
          <div style={{ width: "100%", height: 350 }}>
            <ResponsiveContainer>
              <AreaChart
                data={data}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorRx" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorTx" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#82ca9d" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <XAxis
                  dataKey="time"
                  tick={{ fontSize: 12 }}
                  minTickGap={50}
                  stroke="#ccc"
                />
                <YAxis tick={{ fontSize: 12 }} stroke="#ccc" />
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#eee"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff",
                    borderRadius: "8px",
                    border: "1px solid #ddd",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  }}
                />
                <Legend verticalAlign="top" height={36} />

                <Area
                  type="monotone"
                  dataKey="rx_kb"
                  stroke="#8884d8"
                  fillOpacity={1}
                  fill="url(#colorRx)"
                  name="Download (KB/s)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="tx_kb"
                  stroke="#82ca9d"
                  fillOpacity={1}
                  fill="url(#colorTx)"
                  name="Upload (KB/s)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrafficDashboard;
