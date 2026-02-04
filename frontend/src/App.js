import VlanManager from "./VlanManager";
import TrafficDashboard from "./TrafficDashboard";
import "bootstrap/dist/css/bootstrap.min.css";

function App() {
  return (
    <div
      className="bg-light"
      style={{
        minHeight: "100vh",
        fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
      }}
    >
      <nav className="navbar navbar-dark bg-dark shadow-sm mb-4">
        <div className="container-fluid px-4">
          <span className="navbar-brand mb-0 h1">
            <span className="fw-bold" style={{ color: "#4e73df" }}>
              Self Service
            </span>{" "}
            Portal
          </span>
          <span className="text-white-50 small">
            <span className="badge bg-success me-2">ONLINE</span>
            System Operational
          </span>
        </div>
      </nav>

      <div className="container-fluid px-4">
        <div className="row">
          <div className="col-lg-4 mb-4">
            <div className="card shadow border-0">
              <div className="card-header py-3 bg-white border-bottom-0">
                <h6 className="m-0 font-weight-bold text-dark">
                  Network Automation
                </h6>
              </div>
              <div className="card-body">
                <VlanManager />
              </div>
            </div>
          </div>
          <div className="col-lg-8">
            <TrafficDashboard />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
