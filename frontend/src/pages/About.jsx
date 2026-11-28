import "./About.css";

function About() {
  return (
    <div className="about">
      <section className="about-hero">
        <h1>About OmniRental</h1>
        <p>
          A simple platform for managing and renting products.
        </p>
      </section>

      <section className="about-content">
        <div className="about-section">
          <h2>Who We Are</h2>
          <p>
            OmniRental helps businesses manage rental products,
            inventory, customers, and rental transactions from one system.
          </p>
        </div>

        <div className="about-grid">
          <div className="about-card">
            <h3>Products</h3>
            <p>
              Manage products available for rent and track their details.
            </p>
          </div>

          <div className="about-card">
            <h3>Inventory</h3>
            <p>
              Track available, rented, and maintenance stock.
            </p>
          </div>

          <div className="about-card">
            <h3>Rentals</h3>
            <p>
              Manage rental periods, returns, and rental records.
            </p>
          </div>
        </div>

        <div className="about-section">
          <h2>Our Goal</h2>
          <p>
            Make rental management simple and organised for businesses
            and their customers.
          </p>
        </div>
      </section>
    </div>
  );
}

export default About;