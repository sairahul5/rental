import { useEffect, useState } from "react";
import "./Rentals.css";
import { API_BASE_URL } from "../../services/api";

function AdminRentals() {
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRentals = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE_URL}/api/rentals`);

      if (!response.ok) {
        throw new Error("Failed to fetch rentals");
      }

      const data = await response.json();

      setRentals(data);
    } catch (error) {
      console.error(error);
      setError("Failed to load rentals.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRentals();
  }, []);

  const totalRentals = rentals.length;

const activeRentals = rentals.filter(
  (rental) => rental.status?.toUpperCase() === "ACTIVE"
).length;

const returnedRentals = rentals.filter(
  (rental) => rental.status?.toUpperCase() === "RETURNED"
).length;

const cancelledRentals = rentals.filter(
  (rental) => rental.status?.toUpperCase() === "CANCELLED"
).length;

  return (
    <div className="admin-rentals-page">
      <div className="rentals-header">
        <div>
          <h1>Rentals</h1>
          <p>
            Track active rental agreements, dispatch equipment, and manage
            returns.
          </p>
        </div>
      </div>

      <div className="rentals-table-container">

        <div className="rentals-summary">
  <div className="rental-summary-card">
    <span>Total Rentals</span>
    <strong>{totalRentals}</strong>
  </div>

  <div className="rental-summary-card">
    <span>Active</span>
    <strong>{activeRentals}</strong>
  </div>

  <div className="rental-summary-card">
    <span>Returned</span>
    <strong>{returnedRentals}</strong>
  </div>

  <div className="rental-summary-card">
    <span>Cancelled</span>
    <strong>{cancelledRentals}</strong>
  </div>
</div>
        <table className="rentals-table">
          <thead>
            <tr>
              <th>Rental ID</th>
              <th>Customer</th>
              <th>Product</th>
              <th>Quantity</th>
              <th>Start Date</th>
              <th>Due Date</th>
              <th>Total Amount</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="empty-rentals">
                  Loading rentals...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan="8" className="empty-rentals">
                  {error}
                </td>
              </tr>
            ) : rentals.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty-rentals">
                  No rental agreements found.
                </td>
              </tr>
            ) : (
              rentals.map((rental) => (
                <tr key={rental.id}>
                  <td>#{rental.id}</td>

                  <td>
                    Customer #{rental.customerId}
                  </td>

                  <td>
                    {rental.product?.name || "Unknown Product"}
                  </td>

                  <td>{rental.quantity}</td>

                  <td>{rental.rentalStartDate}</td>

                  <td>{rental.expectedReturnDate}</td>

                  <td>₹{rental.amount}</td>

                  <td>
                    <span
                      className={`rental-status ${rental.status?.toLowerCase()}`}
                    >
                      {rental.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminRentals;