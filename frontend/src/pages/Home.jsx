import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <p className="hero-kicker">THE RENTAL DESK / 2026</p>
          <h1>Rent What You Need, When You Need It</h1>

          <p>
            A simpler way to access useful things. Browse a focused collection,
            choose your dates, and get on with your day.
          </p>

          <div className="hero-buttons">
            <Link to="/rentals" className="primary-btn">
  Explore Rentals
</Link>

<a href="#how-it-works" className="secondary-btn">
  How It Works
</a>
          </div>
        </div>

        <div className="hero-mark" aria-hidden="true">
          <span>OMNI</span>
          <strong>R</strong>
          <span>RENTAL SYSTEM</span>
        </div>
      </section>

      {/* Categories */}
      <section className="categories">
        <div className="section-header">
          <h2>Rental Categories</h2>
          <p>Choose from different types of rental products.</p>
        </div>

        <div className="category-grid">
          <div className="category-card">
            <h3>Electronics</h3>
            <p>Laptops, cameras, projectors and more.</p>
          </div>

          <div className="category-card">
            <h3>Vehicles</h3>
            <p>Cars, bikes and other vehicles.</p>
          </div>

          <div className="category-card">
            <h3>Equipment</h3>
            <p>Tools and equipment for different needs.</p>
          </div>

          <div className="category-card">
            <h3>Other</h3>
            <p>Browse other available rental products.</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works" id="how-it-works">
        <div className="section-header">
          <h2>How It Works</h2>
          <p>Rent a product in three simple steps.</p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <span>1</span>
            <h3>Browse</h3>
            <p>Find the product you want to rent.</p>
          </div>

          <div className="step-card">
            <span>2</span>
            <h3>Book</h3>
            <p>Select your rental period and submit your request.</p>
          </div>

          <div className="step-card">
            <span>3</span>
            <h3>Return</h3>
            <p>Return the product when your rental period ends.</p>
          </div>
        </div>
      </section>

      {/* Featured Rentals */}
      <section className="featured-rentals">
        <div className="section-header">
          <h2>Featured Rentals</h2>
          <p>Popular products available for rent.</p>
        </div>

        <div className="featured-grid">
          <div className="featured-card">
            <h3>No products available</h3>
            <p>Products will appear here when added.</p>
          </div>

          <div className="featured-card">
            <h3>No products available</h3>
            <p>Products will appear here when added.</p>
          </div>

          <div className="featured-card">
            <h3>No products available</h3>
            <p>Products will appear here when added.</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="home-cta">
        <h2>Ready to Rent?</h2>
        <p>Browse available products and find what you need.</p>

        <Link to="/rentals" className="primary-btn">
  Browse Rentals
</Link>
      </section>
    </div>
  );
}

export default Home;