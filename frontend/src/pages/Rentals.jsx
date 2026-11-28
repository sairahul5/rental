import { useEffect, useState } from "react";
import "./Rentals.css";
import { API_BASE_URL } from "../services/api";

function Rentals() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/products`)
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch((err) => console.error("Error fetching products:", err));
  }, []);

  // Filter products by search and category
  const filteredProducts = products.filter((product) => {
    const searchText = search.toLowerCase();
    const matchesSearch =
      product.name?.toLowerCase().includes(searchText) ||
      product.description?.toLowerCase().includes(searchText) ||
      product.category?.toLowerCase().includes(searchText);

    const matchesCategory =
      category === "" || product.category?.toLowerCase() === category.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="rentals-page">
      <section className="rentals-hero">
        <h1>Browse Rentals</h1>
        <p>Find products available for your rental needs.</p>
      </section>

      <section className="rentals-content">
        <div className="rentals-toolbar">
          <input
            type="text"
            placeholder="Search products..."
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="category-filter"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Furniture">Furniture</option>
            <option value="Tools">Tools</option>
            <option value="Sports">Sports</option>
          </select>
        </div>

        <div className="rental-products-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => {
              const isActive = (product.status || "Active").toLowerCase() === "active";
              const availableStock = Number(product.available || 0);

              let statusText = "";
              let statusClass = "";
              let isRentable = false;

              if (!isActive) {
                statusText = "Currently unavailable for rent";
                statusClass = "status-inactive";
                isRentable = false;
              } else if (availableStock > 0) {
                statusText = "Available for Rent";
                statusClass = "status-available";
                isRentable = true;
              } else {
                statusText = "Out of Stock";
                statusClass = "status-out-of-stock";
                isRentable = false;
              }

              return (
                <div className="rental-product-card" key={product.id}>
                  <div className="product-image-placeholder">
                    {product.name?.charAt(0).toUpperCase()}
                  </div>

                  <div className="product-details">
                    <div className="product-header-info">
                      <h3>{product.name}</h3>
                      {product.category && (
                        <span className="product-category-tag">{product.category}</span>
                      )}
                    </div>

                    <p className="product-desc">
                      {product.description || "No description provided."}
                    </p>

                    {/* Stock Status info */}
                    <div className="rental-stock-status">
                      <span className={`rental-status-badge ${statusClass}`}>
                        {statusText}
                      </span>
                      {/* Only show available stock count if active */}
                      {isActive && (
                        <span className="available-units-count">
                          {availableStock > 0 ? `${availableStock} units available` : "0 available"}
                        </span>
                      )}
                    </div>

                    <div className="product-footer">
                      <span className="price-tag">₹{product.price || 0} / day</span>
                      <button disabled={!isRentable}>
                        {isRentable ? "Rent Now" : "Unavailable"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="no-rentals-available">
              <h3>No products found</h3>
              <p>Products matching your criteria will appear here.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default Rentals;
