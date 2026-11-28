import { useEffect, useState, useMemo } from "react";
import { useToast } from "../../context/ToastContext";
import "./Products.css";
import { API_BASE_URL, getAuthHeaders } from "../../services/api";

function Products() {
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  // Sorting state
  const [sortConfig, setSortConfig] = useState({ key: "id", direction: "asc" });

  // Bulk selection state
  const [selectedIds, setSelectedIds] = useState([]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showActionModal, setShowActionModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isBulkDelete, setIsBulkDelete] = useState(false);

  // Selected single product for edit/delete
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Form data for add/edit
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    stock: "",
    price: "",
    status: "Active",
  });

  // Currency formatter
  const formatCurrency = (val) => {
    if (val === null || val === undefined || val === "" || isNaN(Number(val))) {
      return "—";
    }
    return "₹" + Number(val).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // Load products from Product Service (source of truth)
  const fetchInventory = () => {
    setIsLoading(true);
    fetch(`${API_BASE_URL}/api/products`)
      .then((response) => response.json())
      .then((data) => {
        const mapped = (Array.isArray(data) ? data : []).map((item) => {
          const totalStock = item.stock ?? 0;
          const availableStock = item.available ?? totalStock;
          return {
            ...item,
            stock: totalStock,
            available: availableStock,
            rented: Math.max(0, totalStock - availableStock),
            lowStockThreshold: 5,
          };
        });
        setProducts(mapped);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching products:", error);
        setIsLoading(false);
        showToast("Failed to load products from server", "error");
      });
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  // Reset pagination when search or filters change
  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [search, category, status]);

  // Handle column sorting
  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
      }
      return { key, direction: "asc" };
    });
  };

  // Filtered & Sorted products list
  const processedProducts = useMemo(() => {
    let result = products.filter((product) => {
      const searchText = search.toLowerCase();
      const matchesSearch =
        product.name?.toLowerCase().includes(searchText) ||
        product.category?.toLowerCase().includes(searchText) ||
        product.status?.toLowerCase().includes(searchText) ||
        String(product.id).includes(searchText);

      const matchesCategory = category === "" || product.category === category;
      const matchesStatus =
        status === "" || product.status?.toLowerCase() === status.toLowerCase();

      return matchesSearch && matchesCategory && matchesStatus;
    });

    if (sortConfig.key) {
      result.sort((a, b) => {
        let aVal = a[sortConfig.key];
        let bVal = b[sortConfig.key];

        if (typeof aVal === "string") {
          aVal = aVal.toLowerCase();
          bVal = (bVal || "").toLowerCase();
          return sortConfig.direction === "asc"
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        }

        aVal = Number(aVal) || 0;
        bVal = Number(bVal) || 0;
        return sortConfig.direction === "asc" ? aVal - bVal : bVal - aVal;
      });
    }

    return result;
  }, [products, search, category, status, sortConfig]);

  // Pagination calculations
  const totalItems = processedProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedProducts = processedProducts.slice(startIndex, startIndex + pageSize);

  // Checkbox selection handlers
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const allCurrentPageIds = paginatedProducts.map((p) => p.id);
      setSelectedIds(Array.from(new Set([...selectedIds, ...allCurrentPageIds])));
    } else {
      const currentPageIdSet = new Set(paginatedProducts.map((p) => p.id));
      setSelectedIds(selectedIds.filter((id) => !currentPageIdSet.has(id)));
    }
  };

  const handleSelectRow = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isAllCurrentPageSelected =
    paginatedProducts.length > 0 &&
    paginatedProducts.every((p) => selectedIds.includes(p.id));

  // Form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const closeAllModals = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setShowActionModal(false);
    setShowDeleteModal(false);
    setSelectedProduct(null);
    setIsBulkDelete(false);
  };

  // Add product submission
  const handleAddProduct = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast("Please enter a product name", "warning");
      return;
    }

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      category: formData.category,
      stock: Number(formData.stock) || 0,
      price: Number(formData.price) || 0,
      status: formData.status,
    };

    fetch(`${API_BASE_URL}/api/products`, {
      method: "POST",
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to add product");
        return res.json();
      })
      .then(() => {
        showToast(`Product "${formData.name}" added successfully`, "success");
        closeAllModals();
        setFormData({
          name: "",
          description: "",
          category: "",
          stock: "",
          price: "",
          status: "Active",
        });
        fetchInventory();
      })
      .catch((err) => {
        console.error(err);
        showToast("Error creating product", "error");
      });
  };

  // Edit product submission
  const openEditModal = () => {
    if (!selectedProduct) return;
    setFormData({
      name: selectedProduct.name || "",
      description: selectedProduct.description || "",
      category: selectedProduct.category || "",
      stock: selectedProduct.stock ?? 0,
      price: selectedProduct.price ?? "",
      status: selectedProduct.status || "Active",
    });
    setShowActionModal(false);
    setShowEditModal(true);
  };

  const handleUpdateProduct = (e) => {
    e.preventDefault();
    if (!selectedProduct) return;

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      category: formData.category,
      price: Number(formData.price) || 0,
      status: formData.status,
    };

    fetch(`${API_BASE_URL}/api/products/${selectedProduct.id}`, {
      method: "PUT",
      headers: getAuthHeaders(true),
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to update product");
        return res.json();
      })
      .then(() => {
        showToast(`Product "${formData.name}" updated successfully`, "success");
        closeAllModals();
        fetchInventory();
      })
      .catch((err) => {
        console.error(err);
        showToast("Error updating product", "error");
      });
  };

  // Delete product handling
  const openDeleteModal = () => {
    setIsBulkDelete(false);
    setShowActionModal(false);
    setShowDeleteModal(true);
  };

  const handleBulkDeleteTrigger = () => {
    if (selectedIds.length === 0) return;
    setIsBulkDelete(true);
    setShowDeleteModal(true);
  };

  const confirmDeleteAction = () => {
    if (isBulkDelete) {
      const deletePromises = selectedIds.map((id) =>
        fetch(`${API_BASE_URL}/api/products/${id}`, {
          method: "DELETE",
          headers: getAuthHeaders(),
        })
      );

      Promise.all(deletePromises)
        .then(() => {
          showToast(`Deleted ${selectedIds.length} products successfully`, "success");
          setSelectedIds([]);
          closeAllModals();
          fetchInventory();
        })
        .catch((err) => {
          console.error(err);
          showToast("Error during bulk delete", "error");
        });
    } else if (selectedProduct) {
      fetch(`${API_BASE_URL}/api/products/${selectedProduct.id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      })
        .then((res) => {
          if (!res.ok) throw new Error("Failed to delete product");
          showToast(`Deleted "${selectedProduct.name}"`, "success");
          closeAllModals();
          fetchInventory();
        })
        .catch((err) => {
          console.error(err);
          showToast("Error deleting product", "error");
        });
    }
  };

  // Bulk status update
  const handleBulkStatusChange = (newStatus) => {
    if (selectedIds.length === 0) return;

    const updates = selectedIds.map((id) => {
      const prod = products.find((p) => p.id === id);
      if (!prod) return Promise.resolve();
      return fetch(`${API_BASE_URL}/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: prod.name,
          description: prod.description,
          category: prod.category,
          price: prod.price,
          status: newStatus,
        }),
      });
    });

    Promise.all(updates)
      .then(() => {
        showToast(`Updated ${selectedIds.length} products to ${newStatus}`, "success");
        setSelectedIds([]);
        fetchInventory();
      })
      .catch((err) => {
        console.error(err);
        showToast("Error updating status in bulk", "error");
      });
  };

  // Bulk CSV export
  const handleBulkExport = () => {
    const selected = products.filter((p) => selectedIds.includes(p.id));
    if (selected.length === 0) return;

    const headers = ["ID", "Name", "Category", "Total Stock", "Available", "Price / Day", "Status"];
    const rows = selected.map((p) => [
      p.id,
      `"${p.name?.replace(/"/g, '""')}"`,
      p.category || "General",
      p.stock ?? 0,
      p.available ?? 0,
      p.price ?? 0,
      p.status || "Active",
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `products-export-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Exported ${selected.length} products to CSV`, "success");
  };

  const openActionModal = (product) => {
    setSelectedProduct(product);
    setShowActionModal(true);
  };

  return (
    <div className="products-page">

      {/* HEADER SECTION */}
      <div className="products-header">
        <div>
          <h1>Products</h1>
          <p>Manage rental inventory catalog, pricing rates, and equipment status.</p>
        </div>

        <button
          className="add-product-btn"
          onClick={() => {
            setFormData({
              name: "",
              description: "",
              category: "",
              stock: "",
              price: "",
              status: "Active",
            });
            setShowAddModal(true);
          }}
        >
          + Add Product
        </button>
      </div>

      {/* MAIN CARD CONTAINER */}
      <div className="products-card">

        {/* TOOLBAR */}
        <div className="toolbar">
          <div className="toolbar-left">
            <div className="search-box">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search by ID, name, or category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search products"
              />
              {search && (
                <button
                  className="search-clear-btn"
                  onClick={() => setSearch("")}
                  aria-label="Clear search text"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="toolbar-right">
            <button
              className={`filter-btn ${showFilters || category || status ? "active" : ""}`}
              onClick={() => setShowFilters(!showFilters)}
            >
              <span>⚙</span>
              Filters
              {(category || status) && (
                <span className="filter-count-badge">
                  {[category, status].filter(Boolean).length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* FILTER PANEL */}
        {showFilters && (
          <div className="filter-options">
            <div className="filter-group">
              <label>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">All Categories</option>
                <option value="Electronics">Electronics</option>
                <option value="Furniture">Furniture</option>
                <option value="Tools">Tools</option>
                <option value="Sports">Sports</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {(category || status) && (
              <button
                className="clear-filter-btn"
                onClick={() => {
                  setCategory("");
                  setStatus("");
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* BULK ACTION BAR */}
        {selectedIds.length > 0 && (
          <div className="bulk-action-bar">
            <div className="bulk-count">
              <span>{selectedIds.length} product{selectedIds.length > 1 ? "s" : ""} selected</span>
            </div>

            <div className="bulk-actions-group">
              <button className="bulk-btn" onClick={() => handleBulkStatusChange("Active")}>
                Set Active
              </button>
              <button className="bulk-btn" onClick={() => handleBulkStatusChange("Inactive")}>
                Set Inactive
              </button>
              <button className="bulk-btn" onClick={handleBulkExport}>
                Export CSV
              </button>
              <button className="bulk-btn bulk-btn-delete" onClick={handleBulkDeleteTrigger}>
                Delete Selected
              </button>
              <button className="bulk-btn bulk-btn-clear" onClick={() => setSelectedIds([])}>
                Clear
              </button>
            </div>
          </div>
        )}

        {/* TABLE */}
        <div className="table-container">
          <table className="products-table">
            <thead>
              <tr>
                <th className="col-checkbox">
                  <input
                    type="checkbox"
                    className="custom-checkbox"
                    checked={isAllCurrentPageSelected}
                    onChange={handleSelectAll}
                    aria-label="Select all products on page"
                  />
                </th>

                <th className={`col-id sortable ${sortConfig.key === "id" ? "sorted-active" : ""}`} onClick={() => handleSort("id")}>
                  <div className="th-content">
                    ID
                    <span className="sort-icon">
                      {sortConfig.key === "id" ? (sortConfig.direction === "asc" ? "▲" : "▼") : "⇅"}
                    </span>
                  </div>
                </th>

                <th className={`col-product sortable ${sortConfig.key === "name" ? "sorted-active" : ""}`} onClick={() => handleSort("name")}>
                  <div className="th-content">
                    PRODUCT
                    <span className="sort-icon">
                      {sortConfig.key === "name" ? (sortConfig.direction === "asc" ? "▲" : "▼") : "⇅"}
                    </span>
                  </div>
                </th>

                <th className={`col-category sortable ${sortConfig.key === "category" ? "sorted-active" : ""}`} onClick={() => handleSort("category")}>
                  <div className="th-content">
                    CATEGORY
                    <span className="sort-icon">
                      {sortConfig.key === "category" ? (sortConfig.direction === "asc" ? "▲" : "▼") : "⇅"}
                    </span>
                  </div>
                </th>

                <th className={`col-stock sortable ${sortConfig.key === "stock" ? "sorted-active" : ""}`} onClick={() => handleSort("stock")}>
                  <div className="th-content">
                    TOTAL STOCK
                    <span className="sort-icon">
                      {sortConfig.key === "stock" ? (sortConfig.direction === "asc" ? "▲" : "▼") : "⇅"}
                    </span>
                  </div>
                </th>

                <th className={`col-available sortable ${sortConfig.key === "available" ? "sorted-active" : ""}`} onClick={() => handleSort("available")}>
                  <div className="th-content">
                    AVAILABLE
                    <span className="sort-icon">
                      {sortConfig.key === "available" ? (sortConfig.direction === "asc" ? "▲" : "▼") : "⇅"}
                    </span>
                  </div>
                </th>

                <th className={`col-price sortable ${sortConfig.key === "price" ? "sorted-active" : ""}`} onClick={() => handleSort("price")}>
                  <div className="th-content">
                    PRICE / DAY
                    <span className="sort-icon">
                      {sortConfig.key === "price" ? (sortConfig.direction === "asc" ? "▲" : "▼") : "⇅"}
                    </span>
                  </div>
                </th>

                <th className={`col-status sortable ${sortConfig.key === "status" ? "sorted-active" : ""}`} onClick={() => handleSort("status")}>
                  <div className="th-content">
                    STATUS
                    <span className="sort-icon">
                      {sortConfig.key === "status" ? (sortConfig.direction === "asc" ? "▲" : "▼") : "⇅"}
                    </span>
                  </div>
                </th>

                <th className="col-action">ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                // SKELETON LOADING ROWS
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="skeleton-row">
                    <td className="col-checkbox"><div className="skeleton-shimmer" style={{ width: 16 }} /></td>
                    <td className="col-id"><div className="skeleton-shimmer" style={{ width: 30 }} /></td>
                    <td className="col-product"><div className="skeleton-shimmer" style={{ width: 140 }} /></td>
                    <td className="col-category"><div className="skeleton-shimmer" style={{ width: 80 }} /></td>
                    <td className="col-stock"><div className="skeleton-shimmer" style={{ width: 40 }} /></td>
                    <td className="col-available"><div className="skeleton-shimmer" style={{ width: 40 }} /></td>
                    <td className="col-price"><div className="skeleton-shimmer" style={{ width: 60 }} /></td>
                    <td className="col-status"><div className="skeleton-shimmer" style={{ width: 70 }} /></td>
                    <td className="col-action"><div className="skeleton-shimmer" style={{ width: 24, marginLeft: "auto" }} /></td>
                  </tr>
                ))
              ) : paginatedProducts.length > 0 ? (
                paginatedProducts.map((product) => {
                  const isSelected = selectedIds.includes(product.id);
                  const isProductActive = (product.status || "Active").toLowerCase() === "active";

                  return (
                    <tr key={product.id} className={isSelected ? "row-selected" : ""}>
                      <td className="col-checkbox">
                        <input
                          type="checkbox"
                          className="custom-checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectRow(product.id)}
                          aria-label={`Select ${product.name}`}
                        />
                      </td>

                      <td className="col-id">
                        <strong className="id-cell-text">#{product.id}</strong>
                      </td>

                      <td className="col-product">
                        <div className="product-info">
                          <div className="product-icon">
                            {product.name?.charAt(0).toUpperCase()}
                          </div>

                          <div className="product-details">
                            <h4>{product.name}</h4>
                            <p title={product.description}>{product.description || "No description"}</p>
                          </div>
                        </div>
                      </td>

                      <td className="col-category">
                        <span className="category-chip">
                          {product.category || "General"}
                        </span>
                      </td>

                      <td className="col-stock">
                        <strong className="primary-num">{product.stock ?? 0}</strong>
                      </td>

                      <td className="col-available">
                        <strong className="primary-num">
                          {product.available ?? 0}
                        </strong>
                      </td>

                      <td className="col-price">
                        <strong className="primary-num">{formatCurrency(product.price)}</strong>
                      </td>

                      <td className="col-status">
                        <span className={`product-status-badge ${isProductActive ? "active" : "inactive"}`}>
                          {product.status || "Active"}
                        </span>
                      </td>

                      <td className="col-action">
                        <button
                          className="action-btn"
                          onClick={() => openActionModal(product)}
                          title="Actions"
                          aria-label={`Actions for ${product.name}`}
                        >
                          •••
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                // EMPTY STATE
                <tr>
                  <td colSpan="9" className="empty-state">
                    <div className="empty-state-icon">📦</div>
                    <h3>No products found</h3>
                    <p>
                      {search || category || status
                        ? "No products match your current search and filter criteria."
                        : "There are no products in the catalog yet."}
                    </p>
                    {(search || category || status) && (
                      <button
                        className="empty-reset-btn"
                        onClick={() => {
                          setSearch("");
                          setCategory("");
                          setStatus("");
                        }}
                      >
                        Reset All Filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER / WORKING PAGINATION */}
        {!isLoading && totalItems > 0 && (
          <div className="table-footer">
            <div className="table-footer-left">
              <div className="table-row-count">
                Showing <strong>{startIndex + 1}–{Math.min(startIndex + pageSize, totalItems)}</strong> of <strong>{totalItems}</strong> products
              </div>

              <div className="page-size-selector">
                <label>Rows per page:</label>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value={5}>5</option>
                  <option value={8}>8</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
              </div>
            </div>

            <div className="pagination">
              <button
                className="page-btn"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                aria-label="Previous page"
              >
                ‹ Prev
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  className={`page-btn ${currentPage === page ? "active" : ""}`}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}

              <button
                className="page-btn"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                aria-label="Next page"
              >
                Next ›
              </button>
            </div>
          </div>
        )}

      </div>

      {/* ================= ADD PRODUCT MODAL ================= */}
      {showAddModal && (
        <div className="modal-overlay" onClick={closeAllModals}>
          <div className="product-modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal-btn" onClick={closeAllModals}>✕</button>

            <div className="modal-header">
              <h2>Add New Product</h2>
              <p>Create a rental product and establish initial inventory.</p>
            </div>

            <form onSubmit={handleAddProduct}>
              <div className="form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Sony Alpha A7 III Camera"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Detailed specifications and accessories included..."
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Category</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Tools">Tools</option>
                    <option value="Sports">Sports</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Price / Day (₹)</label>
                  <input
                    type="number"
                    name="price"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="e.g. 1200.00"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Initial Stock Units</label>
                  <input
                    type="number"
                    name="stock"
                    min="0"
                    value={formData.stock}
                    onChange={handleChange}
                    placeholder="e.g. 15"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="modal-buttons">
                <button type="button" className="cancel-btn" onClick={closeAllModals}>
                  Cancel
                </button>
                <button type="submit" className="save-btn">
                  Create Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= ACTION MODAL ================= */}
      {showActionModal && selectedProduct && (
        <div className="modal-overlay" onClick={closeAllModals}>
          <div className="action-modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal-btn" onClick={closeAllModals}>✕</button>

            <h2>Product Actions</h2>

            <div className="selected-product-info">
              <div className="action-product-icon">
                {selectedProduct.name?.charAt(0).toUpperCase()}
              </div>

              <div>
                <h3>{selectedProduct.name}</h3>
                <p>#{selectedProduct.id} • {selectedProduct.category || "General"}</p>
              </div>
            </div>

            <div className="action-modal-buttons">
              <button className="edit-action-btn" onClick={openEditModal}>
                ✎ Edit Product Details
              </button>

              <button className="edit-action-btn delete-action-btn" onClick={openDeleteModal}>
                ✕ Delete Product
              </button>

              <button className="action-cancel-btn" onClick={closeAllModals}>
                Back
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= EDIT PRODUCT MODAL ================= */}
      {showEditModal && selectedProduct && (
        <div className="modal-overlay" onClick={closeAllModals}>
          <div className="product-modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal-btn" onClick={closeAllModals}>✕</button>

            <div className="modal-header">
              <h2>Edit Product Details</h2>
              <p>Update specifications and rental pricing for #{selectedProduct.id}.</p>
            </div>

            <form onSubmit={handleUpdateProduct}>
              <div className="form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Category</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Tools">Tools</option>
                    <option value="Sports">Sports</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Price / Day (₹)</label>
                  <input
                    type="number"
                    name="price"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="modal-buttons">
                <button type="button" className="cancel-btn" onClick={closeAllModals}>
                  Cancel
                </button>
                <button type="submit" className="save-btn">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= DESTRUCTIVE CONFIRMATION MODAL ================= */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={closeAllModals}>
          <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
            <h2>{isBulkDelete ? `Delete ${selectedIds.length} Products?` : "Delete Product?"}</h2>

            <p>
              {isBulkDelete ? (
                <>
                  Are you sure you want to delete <strong>{selectedIds.length} selected products</strong>? This will permanently remove their inventory records and cannot be undone.
                </>
              ) : (
                <>
                  Are you sure you want to delete <strong>"{selectedProduct?.name}"</strong>? This will also remove associated inventory records.
                </>
              )}
            </p>

            <div className="delete-modal-buttons">
              <button className="cancel-btn" onClick={closeAllModals}>
                Cancel
              </button>

              <button className="confirm-delete-btn" onClick={confirmDeleteAction}>
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Products;