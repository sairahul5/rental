import "./Reports.css";

function Reports() {
  return (
    <div className="reports-page">
      <div className="reports-header">
        <div>
          <h1>Reports</h1>
          <p>View rental performance metrics, inventory turnover, and operational activity.</p>
        </div>
      </div>

      <div className="reports-grid">
        <div className="report-card">
          <h3>Total Rentals</h3>
          <p>0</p>
        </div>

        <div className="report-card">
          <h3>Active Rentals</h3>
          <p>0</p>
        </div>

        <div className="report-card">
          <h3>Completed Rentals</h3>
          <p>0</p>
        </div>

        <div className="report-card">
          <h3>Available Products</h3>
          <p>0</p>
        </div>
      </div>

      <div className="reports-section">
        <h2>Recent Activity</h2>
        <div className="reports-empty">
          No activity logs recorded yet.
        </div>
      </div>
    </div>
  );
}

export default Reports;