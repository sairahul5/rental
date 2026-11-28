import "./Settings.css";

function Settings() {
  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1>Settings</h1>
        <p>Manage your company profile, default rental configurations, and notification alerts.</p>
      </div>

      <div className="settings-container">
        {/* Company Information */}
        <section className="settings-section">
          <h2>Company Information</h2>

          <div className="settings-form">
            <div className="form-group">
              <label>Company Name</label>
              <input type="text" placeholder="Enter company name" defaultValue="Omni Rentals" />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input type="email" placeholder="Enter company email" defaultValue="admin@omnirental.com" />
            </div>

            <div className="form-group">
              <label>Phone</label>
              <input type="tel" placeholder="Enter phone number" defaultValue="+91 98765 43210" />
            </div>

            <div className="form-group">
              <label>Address</label>
              <input type="text" placeholder="Enter company address" defaultValue="12 Tech Park, Bangalore" />
            </div>
          </div>
        </section>

        {/* Rental Settings */}
        <section className="settings-section">
          <h2>Rental Settings</h2>

          <div className="settings-form">
            <div className="form-group">
              <label>Default Rental Period (days)</label>
              <input type="number" placeholder="Number of days" defaultValue={3} />
            </div>

            <div className="form-group">
              <label>Late Return Fee (₹/day)</label>
              <input type="number" placeholder="Fee per day" defaultValue={100} />
            </div>
          </div>
        </section>

        {/* Notifications */}
        <section className="settings-section">
          <h2>Notifications</h2>

          <div className="settings-option">
            <div>
              <h3>Email Notifications</h3>
              <p>Receive notifications about rentals and returns.</p>
            </div>

            <input type="checkbox" defaultChecked />
          </div>

          <div className="settings-option">
            <div>
              <h3>Low Stock Alerts</h3>
              <p>Get notified when product stock reaches threshold level.</p>
            </div>

            <input type="checkbox" defaultChecked />
          </div>
        </section>

        <button className="save-settings-button">
          Save Changes
        </button>
      </div>
    </div>
  );
}

export default Settings;