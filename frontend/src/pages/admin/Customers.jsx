import "./Customers.css";

function Customers() {
  return (
    <div className="customers-page">
      <div className="customers-header">
        <div>
          <h1>Customers</h1>
          <p>Manage your customer directory, rental history, and account information.</p>
        </div>

        <button className="customers-button">
          + Add Customer
        </button>
      </div>

      <div className="customers-table-container">
        <table className="customers-table">
          <thead>
            <tr>
              <th>Customer ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Active Rentals</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td colSpan="6" className="empty-customers">
                No customers available
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Customers;