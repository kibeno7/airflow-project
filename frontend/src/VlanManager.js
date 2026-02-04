import React, { useState } from "react";
import axios from "axios";

const VlanManager = () => {
  const [device, setDevice] = useState("sw1");
  const [vlanId, setVlanId] = useState("");

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // null, success,error
  const [message, setMessage] = useState("");
  const [logs, setLogs] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    setMessage("Submitting job to Network Orchestrator...");
    setLogs([]);

    try {
      const response = await axios.post("http://localhost:8000/create-vlan/", {
        device: device,
        vlan_id: parseInt(vlanId),
      });

      setStatus("success");
      setMessage(`Job ID ${response.data.job_id} submitted successfully!`);

      setLogs([
        `[INFO] Job received by Airflow`,
        `[INFO] Target: ${device}`,
        `[INFO] Triggering Ansible Playbook...`,
        `[SUCCESS] Airflow DAG Run ID: ${response.data.airflow_response.dag_run_id}`,
      ]);
    } catch (error) {
      setStatus("error");
      setMessage("Failed to submit job. Is the backend running?");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card shadow-sm">
      <div className="card-header bg-primary text-white">
        <h5 className="mb-0">Network Task: Create VLAN</h5>
      </div>
      <div className="card-body">
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-bold">Select Network Device</label>
            <select
              className="form-select"
              value={device}
              onChange={(e) => setDevice(e.target.value)}
            >
              <option value="sw1">Switch 01 (Core)</option>
              <option value="sw2">Switch 02 (Access)</option>
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label fw-bold">VLAN ID</label>
            <input
              type="number"
              className="form-control"
              placeholder="e.g. 100"
              value={vlanId}
              onChange={(e) => setVlanId(e.target.value)}
              required
              min="1"
              max="4094"
            />
          </div>

          <button
            type="submit"
            className="btn btn-success w-100"
            disabled={loading}
          >
            {loading ? (
              <span>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                Provisioning...
              </span>
            ) : (
              "Execute Task"
            )}
          </button>
        </form>

        {message && (
          <div
            className={`mt-4 alert ${status === "error" ? "alert-danger" : "alert-success"}`}
          >
            <strong>{status === "error" ? "Error:" : "Success:"}</strong>{" "}
            {message}
          </div>
        )}

        {logs.length > 0 && (
          <div
            className="mt-3 bg-dark text-light p-3 rounded font-monospace"
            style={{ fontSize: "0.85rem" }}
          >
            <div className="mb-2 border-bottom border-secondary pb-1">
              <strong>&gt;_ Live Orchestration Log</strong>
            </div>
            {logs.map((log, index) => (
              <div key={index}>{log}</div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default VlanManager;
