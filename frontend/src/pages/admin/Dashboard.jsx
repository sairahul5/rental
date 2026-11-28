import "./Dashboard.css";

function Dashboard() {
  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of your rental catalog, warehouse inventory, and business operations.</p>
        </div>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card">
          <span className="stat-label">Total Products</span>
          <span className="stat-value">0</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Available Items</span>
          <span className="stat-value">0</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Active Rentals</span>
          <span className="stat-value">0</span>
        </div>

        <div className="stat-card">
          <span className="stat-label">Total Customers</span>
          <span className="stat-value">0</span>
        </div>
      </div>

      <div className="recent-rentals-card">
        <h2>Recent Rentals</h2>
        <p className="empty-message">No recent rentals available.</p>
      </div>
    </div>
  );
}

export default Dashboard;