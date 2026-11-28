import { useEffect, useState, useMemo } from "react";
import { useToast } from "../../context/ToastContext";
import "./Inventory.css";
import { API_BASE_URL } from "../../services/api";

function Inventory() {
  const { showToast } = useToast();

  // ─── Main state — stores inventory records from backend ───────────────────
  const [inventoryItems, setInventoryItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filters
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [stockFilter, setStockFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  // Sorting state
  const [sortConfig, setSortConfig] = useState({ key: "id", direction: "asc" });

  // Bulk selection state
  const [selectedIds, setSelectedIds] = useState([]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  // Selected inventory item (contains .product inside)
  const [selectedItem, setSelectedItem] = useState(null);

  // Modals
  const [showActionModal, setShowActionModal] = useState(false);
  const [showAddStockModal, setShowAddStockModal] = useState(false);
  const [addQty, setAddQty] = useState("");

  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [adjustValue, setAdjustValue] = useState("");

  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [stockHistory, setStockHistory] = useState([]);

  const [showProductThresholdModal, setShowProductThresholdModal] = useState(false);
  const [productThresholdInput, setProductThresholdInput] = useState("");

  const [showViewProductModal, setShowViewProductModal] = useState(false);

  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [newItemData, setNewItemData] = useState({
    name: "",
    description: "",
    category: "",
    stock: "",
    price: "",
    status: "Active",
  });

  // Global threshold state
  const [lowStockThreshold, setLowStockThreshold] = useState(5);
  const [showThresholdModal, setShowThresholdModal] = useState(false);
  const [thresholdInput, setThresholdInput] = useState(5);

  // ─── Currency Formatter ───────────────────────────────────────────────────
  const formatCurrency = (val) => {
    if (val === null || val === undefined || val === "" || isNaN(Number(val))) {
      return "—";
    }
    return "₹" + Number(val).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // ─── Load inventory + global settings from backend ────────────────────────
  const fetchInventory = () => {
    setIsLoading(true);
    fetch(`${API_BASE_URL}/api/inventory`)
      .then((res) => res.json())
      .then((data) => {
        setInventoryItems(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching inventory:", err);
        setIsLoading(false);
        showToast("Failed to load inventory data", "error");
      });
  };

  const fetchSettings = () => {
    fetch(`${API_BASE_URL}/api/inventory/settings`)
      .then((res) => res.json())
      .then((settings) => {
        const gt = Number(settings?.globalLowStockThreshold);
        if (!isNaN(gt) && gt >= 1) {
          setLowStockThreshold(gt);
          setThresholdInput(gt);
        }
      })
      .catch((err) => console.error("Error fetching settings:", err));
  };

  useEffect(() => {
    fetchInventory();
    fetchSettings();
  }, []);

  // Reset pagination when search or filters change
  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [search, category, stockFilter, statusFilter]);

  // ─── Helpers ──────────────────────────────────────────────────────────────
  const getEffectiveThreshold = (inv) =>
    inv.lowStockThreshold != null ? inv.lowStockThreshold : lowStockThreshold;

  const getStockStatus = (inv) => {
    const available = Number(inv.availableStock || 0);
    const threshold = getEffectiveThreshold(inv);
    if (available === 0) return { label: "Out of Stock", cls: "out-of-stock" };
    if (available <= threshold) return { label: "Low Stock", cls: "low-stock" };
    return { label: "In Stock", cls: "in-stock" };
  };

  const addHistory = (inv, actionType, qty, prevTotal, newTotal, prevAvail, newAvail, notes = "") => {
    setStockHistory((prev) => [
      {
        id: Date.now(),
        productId: inv.product.id,
        date: new Date().toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" }),
        actionType,
        qty,
        prevTotal,
        newTotal,
        prevAvail,
        newAvail,
        notes,
      },
      ...prev,
    ]);
  };

  // ─── Stats ────────────────────────────────────────────────────────────────
  const totalProductsCount = inventoryItems.length;
  const totalStock = inventoryItems.reduce((s, inv) => s + Number(inv.totalStock || 0), 0);
  const availableStockTotal = inventoryItems.reduce((s, inv) => s + Number(inv.availableStock || 0), 0);
  const lowStockItems = inventoryItems.filter((inv) => {
    const a = Number(inv.availableStock || 0);
    return a > 0 && a <= getEffectiveThreshold(inv);
  }).length;

  // ─── Sorting handler ──────────────────────────────────────────────────────
  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === "asc" ? "desc" : "asc" };
      }
      return { key, direction: "asc" };
    });
  };

  // ─── Filtered and Sorted list ─────────────────────────────────────────────
  const processedItems = useMemo(() => {
    let result = inventoryItems.filter((inv) => {
      const { label: stockStatus } = getStockStatus(inv);
      const productStatus = inv.product?.status || "Active";
      const searchText = search.toLowerCase();
      const matchesSearch =
        inv.product?.name?.toLowerCase().includes(searchText) ||
        inv.product?.category?.toLowerCase().includes(searchText) ||
        String(inv.product?.id).includes(searchText);

      const matchesCategory = category === "" || inv.product?.category === category;
      const matchesStock = stockFilter === "" || stockStatus === stockFilter;
      const matchesStatus =
        statusFilter === "" || productStatus.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesCategory && matchesStock && matchesStatus;
    });

    if (sortConfig.key) {
      result.sort((a, b) => {
        let aVal, bVal;

        switch (sortConfig.key) {
          case "id":
            aVal = a.product?.id || 0;
            bVal = b.product?.id || 0;
            break;
          case "name":
            aVal = (a.product?.name || "").toLowerCase();
            bVal = (b.product?.name || "").toLowerCase();
            break;
          case "category":
            aVal = (a.product?.category || "").toLowerCase();
            bVal = (b.product?.category || "").toLowerCase();
            break;
          case "totalStock":
            aVal = Number(a.totalStock || 0);
            bVal = Number(b.totalStock || 0);
            break;
          case "availableStock":
            aVal = Number(a.availableStock || 0);
            bVal = Number(b.availableStock || 0);
            break;
          case "rentedStock":
            aVal = Number(a.rentedStock || 0);
            bVal = Number(b.rentedStock || 0);
            break;
          case "threshold":
            aVal = getEffectiveThreshold(a);
            bVal = getEffectiveThreshold(b);
            break;
          case "status":
            aVal = (a.product?.status || "Active").toLowerCase();
            bVal = (b.product?.status || "Active").toLowerCase();
            break;
          default:
            return 0;
        }

        if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
        if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [inventoryItems, search, category, stockFilter, statusFilter, sortConfig, lowStockThreshold]);

  // ─── Pagination Math ──────────────────────────────────────────────────────
  const totalItems = processedItems.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedItems = processedItems.slice(startIndex, startIndex + pageSize);

  // ─── Bulk selection handlers ──────────────────────────────────────────────
  const isAllCurrentPageSelected =
    paginatedItems.length > 0 &&
    paginatedItems.every((item) => selectedIds.includes(item.product?.id));

  const handleSelectAll = () => {
    if (isAllCurrentPageSelected) {
      const pageIds = paginatedItems.map((item) => item.product?.id);
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      const pageIds = paginatedItems.map((item) => item.product?.id);
      setSelectedIds((prev) => [...new Set([...prev, ...pageIds])]);
    }
  };

  const handleSelectRow = (productId) => {
    setSelectedIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  // ─── Action Handlers ──────────────────────────────────────────────────────
  const openActionModal = (inv) => {
    setSelectedItem(inv);
    setShowActionModal(true);
  };

  const closeAllModals = () => {
    setShowActionModal(false);
    setShowAddStockModal(false);
    setShowAdjustModal(false);
    setShowHistoryModal(false);
    setShowProductThresholdModal(false);
    setShowViewProductModal(false);
    setShowAddItemModal(false);
    setShowThresholdModal(false);
    setSelectedItem(null);
  };

  const returnToActionModal = () => {
    setShowAddStockModal(false);
    setShowAdjustModal(false);
    setShowHistoryModal(false);
    setShowProductThresholdModal(false);
    setShowViewProductModal(false);
    setShowActionModal(true);
  };

  const handleAddStock = () => {
    const qty = Number(addQty);
    if (isNaN(qty) || qty <= 0) {
      showToast("Please enter a valid stock quantity greater than 0", "warning");
      return;
    }

    const prevTotal = Number(selectedItem.totalStock || 0);
    const prevAvail = Number(selectedItem.availableStock || 0);
    const newTotal = prevTotal + qty;
    const newAvail = prevAvail + qty;

    fetch(`${API_BASE_URL}/api/inventory/product/${selectedItem.product.id}/add-stock`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity: qty }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to update stock");
        return res.json();
      })
      .then((updated) => {
        addHistory(selectedItem, "Add Stock", qty, prevTotal, newTotal, prevAvail, newAvail, "Stock shipment received");
        showToast(`Added ${qty} units to ${selectedItem.product?.name}`, "success");
        closeAllModals();
        fetchInventory();
      })
      .catch((err) => {
        console.error(err);
        showToast("Error updating stock quantity", "error");
      });
  };

  const handleAdjustStock = () => {
    const newAvailable = Number(adjustValue);
    if (isNaN(newAvailable) || newAvailable < 0) {
      showToast("Please enter a valid non-negative number", "warning");
      return;
    }
    if (newAvailable > selectedItem.totalStock) {
      showToast(`Available stock cannot exceed total stock (${selectedItem.totalStock})`, "warning");
      return;
    }

    const prevTotal = Number(selectedItem.totalStock || 0);
    const prevAvail = Number(selectedItem.availableStock || 0);
    const diff = newAvailable - prevAvail;

    fetch(`${API_BASE_URL}/api/inventory/product/${selectedItem.product.id}/adjust-stock`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ availableStock: newAvailable }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to adjust available stock");
        return res.json();
      })
      .then((updated) => {
        addHistory(
          selectedItem,
          "Adjust Stock",
          diff,
          prevTotal,
          prevTotal,
          prevAvail,
          newAvailable,
          `Stock audit adjustment (${diff >= 0 ? "+" : ""}${diff})`
        );
        showToast(`Adjusted available stock for ${selectedItem.product?.name} to ${newAvailable}`, "success");
        closeAllModals();
        fetchInventory();
      })
      .catch((err) => {
        console.error(err);
        showToast("Error adjusting inventory stock", "error");
      });
  };

  const handleSaveProductThreshold = () => {
    const val = Number(productThresholdInput);
    if (isNaN(val) || val < 1) {
      showToast("Threshold must be a valid number of at least 1", "warning");
      return;
    }

    fetch(`${API_BASE_URL}/api/inventory/product/${selectedItem.product.id}/threshold`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ threshold: val }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to update item threshold");
        return res.json();
      })
      .then(() => {
        showToast(`Set custom threshold for ${selectedItem.product?.name} to ${val}`, "success");
        closeAllModals();
        fetchInventory();
      })
      .catch((err) => {
        console.error(err);
        showToast("Error saving threshold", "error");
      });
  };

  const handleResetToGlobalThreshold = () => {
    fetch(`${API_BASE_URL}/api/inventory/product/${selectedItem.product.id}/threshold`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ threshold: null }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to reset threshold");
        return res.json();
      })
      .then(() => {
        showToast(`Reset ${selectedItem.product?.name} to global threshold (${lowStockThreshold})`, "success");
        closeAllModals();
        fetchInventory();
      })
      .catch((err) => {
        console.error(err);
        showToast("Error resetting threshold", "error");
      });
  };

  const openRowThresholdModal = (inv) => {
    setSelectedItem(inv);
    setProductThresholdInput(String(getEffectiveThreshold(inv)));
    setShowProductThresholdModal(true);
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItemData.name.trim()) {
      showToast("Please enter a product name", "warning");
      return;
    }

    const payload = {
      name: newItemData.name.trim(),
      description: newItemData.description.trim(),
      category: newItemData.category,
      stock: Number(newItemData.stock) || 0,
      price: Number(newItemData.price) || 0,
      status: newItemData.status,
    };

    fetch(`${API_BASE_URL}/api/products`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to create inventory item");
        return res.json();
      })
      .then(() => {
        showToast(`Created product "${newItemData.name}" and initialized inventory`, "success");
        closeAllModals();
        setNewItemData({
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
        showToast("Error creating inventory item", "error");
      });
  };

  const handleBulkExport = () => {
    const selected = inventoryItems.filter((i) => selectedIds.includes(i.product?.id));
    if (selected.length === 0) return;

    const headers = ["ID", "Product Name", "Category", "Total Stock", "Available Stock", "Rented Stock", "Threshold", "Stock Status", "Product Status"];
    const rows = selected.map((i) => [
      i.product?.id,
      `"${i.product?.name?.replace(/"/g, '""')}"`,
      i.product?.category || "General",
      i.totalStock,
      i.availableStock,
      i.rentedStock,
      getEffectiveThreshold(i),
      getStockStatus(i).label,
      i.product?.status || "Active",
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `inventory-export-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Exported ${selected.length} items to CSV`, "success");
  };

  return (
    <div className="inventory-page">

      {/* HEADER SECTION */}
      <div className="inventory-header">
        <div>
          <h1>Inventory</h1>
          <p>Monitor warehouse stock, manage thresholds, and track availability.</p>
        </div>

        <div className="inventory-header-actions">
          <button
            className="threshold-btn"
            onClick={() => {
              setThresholdInput(lowStockThreshold);
              setShowThresholdModal(true);
            }}
            title="Configure Global Low-Stock Alert Threshold"
          >
            <span className="threshold-icon">⚑</span>
            Global Threshold: <strong>≤ {lowStockThreshold}</strong>
          </button>

          <button className="add-item-btn" onClick={() => setShowAddItemModal(true)}>
            + Add New Item & Stock
          </button>
        </div>
      </div>

      {/* STATISTICS OVERVIEW CARDS */}
      <div className="inventory-stats">
        <div className="inventory-stat-card">
          <span>Total Products</span>
          <strong>{totalProductsCount}</strong>
        </div>

        <div className="inventory-stat-card">
          <span>Total Stock Units</span>
          <strong>{totalStock}</strong>
        </div>

        <div className="inventory-stat-card">
          <span>Available Stock</span>
          <strong>{availableStockTotal}</strong>
        </div>

        <div className="inventory-stat-card">
          <span>Low Stock Items</span>
          <strong>{lowStockItems}</strong>
        </div>
      </div>

      {/* MAIN INVENTORY CARD */}
      <div className="inventory-card">

        {/* TOOLBAR */}
        <div className="inventory-toolbar">
          <div className="toolbar-left">
            <div className="inventory-search-box">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search by ID, product name, category..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search inventory"
              />
              {search && (
                <button
                  className="search-clear-btn"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="toolbar-right">
            <button
              className={`inventory-filter-btn ${showFilters || category || stockFilter || statusFilter ? "active" : ""}`}
              onClick={() => setShowFilters(!showFilters)}
            >
              <span>⚙</span>
              Filters
              {(category || stockFilter || statusFilter) && (
                <span className="filter-count-badge">
                  {[category, stockFilter, statusFilter].filter(Boolean).length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* FILTER PANEL */}
        {showFilters && (
          <div className="inventory-filter-options">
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
              <label>Stock Status</label>
              <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}>
                <option value="">All Stock States</option>
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>

            <div className="filter-group">
              <label>Product Status</label>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {(category || stockFilter || statusFilter) && (
              <button
                className="inventory-clear-filter-btn"
                onClick={() => {
                  setCategory("");
                  setStockFilter("");
                  setStatusFilter("");
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        )}

        {/* BULK ACTIONS BAR */}
        {selectedIds.length > 0 && (
          <div className="bulk-action-bar">
            <div className="bulk-count">
              <span>{selectedIds.length} item{selectedIds.length > 1 ? "s" : ""} selected</span>
            </div>

            <div className="bulk-actions-group">
              <button className="bulk-btn" onClick={handleBulkExport}>
                Export Selected CSV
              </button>
              <button className="bulk-btn bulk-btn-clear" onClick={() => setSelectedIds([])}>
                Clear
              </button>
            </div>
          </div>
        )}

        {/* TABLE (Rock-solid layout with fully visible ID and PRODUCT columns) */}
        <div className="inventory-table-container">
          <table className="inventory-table">
            <thead>
              <tr>
                <th className="col-checkbox">
                  <input
                    type="checkbox"
                    className="custom-checkbox"
                    checked={isAllCurrentPageSelected}
                    onChange={handleSelectAll}
                    aria-label="Select all inventory items on page"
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

                <th className={`col-total sortable ${sortConfig.key === "totalStock" ? "sorted-active" : ""}`} onClick={() => handleSort("totalStock")}>
                  <div className="th-content">
                    TOTAL
                    <span className="sort-icon">
                      {sortConfig.key === "totalStock" ? (sortConfig.direction === "asc" ? "▲" : "▼") : "⇅"}
                    </span>
                  </div>
                </th>

                <th className={`col-available sortable ${sortConfig.key === "availableStock" ? "sorted-active" : ""}`} onClick={() => handleSort("availableStock")}>
                  <div className="th-content">
                    AVAILABLE
                    <span className="sort-icon">
                      {sortConfig.key === "availableStock" ? (sortConfig.direction === "asc" ? "▲" : "▼") : "⇅"}
                    </span>
                  </div>
                </th>

                <th className={`col-rented sortable ${sortConfig.key === "rentedStock" ? "sorted-active" : ""}`} onClick={() => handleSort("rentedStock")}>
                  <div className="th-content">
                    RENTED
                    <span className="sort-icon">
                      {sortConfig.key === "rentedStock" ? (sortConfig.direction === "asc" ? "▲" : "▼") : "⇅"}
                    </span>
                  </div>
                </th>

                <th className={`col-threshold sortable ${sortConfig.key === "threshold" ? "sorted-active" : ""}`} onClick={() => handleSort("threshold")}>
                  <div className="th-content">
                    THRESHOLD
                    <span className="sort-icon">
                      {sortConfig.key === "threshold" ? (sortConfig.direction === "asc" ? "▲" : "▼") : "⇅"}
                    </span>
                  </div>
                </th>

                <th className="col-stock-status">STOCK STATUS</th>
                <th className="col-status">STATUS</th>
                <th className="col-action">ACTION</th>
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
                    <td className="col-category"><div className="skeleton-shimmer" style={{ width: 70 }} /></td>
                    <td className="col-total"><div className="skeleton-shimmer" style={{ width: 35 }} /></td>
                    <td className="col-available"><div className="skeleton-shimmer" style={{ width: 45 }} /></td>
                    <td className="col-rented"><div className="skeleton-shimmer" style={{ width: 35 }} /></td>
                    <td className="col-threshold"><div className="skeleton-shimmer" style={{ width: 80 }} /></td>
                    <td className="col-stock-status"><div className="skeleton-shimmer" style={{ width: 75 }} /></td>
                    <td className="col-status"><div className="skeleton-shimmer" style={{ width: 65 }} /></td>
                    <td className="col-action"><div className="skeleton-shimmer" style={{ width: 24, marginLeft: "auto" }} /></td>
                  </tr>
                ))
              ) : paginatedItems.length > 0 ? (
                paginatedItems.map((inv) => {
                  const total = Number(inv.totalStock || 0);
                  const available = Number(inv.availableStock || 0);
                  const rented = Number(inv.rentedStock || 0);
                  const { label: stockStatus, cls: statusClass } = getStockStatus(inv);
                  const hasCustomThreshold = inv.lowStockThreshold != null;
                  const currentThreshold = getEffectiveThreshold(inv);
                  const isProductActive = (inv.product?.status || "Active").toLowerCase() === "active";
                  const isSelected = selectedIds.includes(inv.product?.id);

                  return (
                    <tr key={inv.id} className={isSelected ? "row-selected" : ""}>
                      <td className="col-checkbox">
                        <input
                          type="checkbox"
                          className="custom-checkbox"
                          checked={isSelected}
                          onChange={() => handleSelectRow(inv.product.id)}
                          aria-label={`Select ${inv.product?.name}`}
                        />
                      </td>

                      <td className="col-id">
                        <strong className="id-cell-text">#{inv.product?.id}</strong>
                      </td>

                      <td className="col-product">
                        <div className="inventory-product-info">
                          <div className="inventory-product-icon">
                            {inv.product?.name?.charAt(0).toUpperCase()}
                          </div>
                          <div className="inventory-product-details">
                            <h4>{inv.product?.name}</h4>
                            <p title={inv.product?.description}>{inv.product?.description || "No description"}</p>
                          </div>
                        </div>
                      </td>

                      <td className="col-category">
                        <span className="category-chip">
                          {inv.product?.category || "General"}
                        </span>
                      </td>

                      <td className="col-total">
                        <strong className="primary-num">{total}</strong>
                      </td>

                      <td className="col-available">
                        <strong className="primary-num">{available}</strong>
                        <span className="secondary-meta"> / {total}</span>
                      </td>

                      <td className="col-rented">
                        <span className="rented-text">{rented}</span>
                      </td>

                      {/* ─── THRESHOLD COLUMN ─── */}
                      <td className="col-threshold">
                        <button
                          type="button"
                          className={`threshold-pill-badge ${hasCustomThreshold ? "custom" : "global"}`}
                          onClick={() => openRowThresholdModal(inv)}
                          title={
                            hasCustomThreshold
                              ? "Custom threshold active — Click to modify"
                              : `Using global default (${lowStockThreshold}) — Click to set custom override`
                          }
                        >
                          ≤ {currentThreshold} {hasCustomThreshold ? "(Custom)" : "(Global)"} <span className="edit-glyph">✎</span>
                        </button>
                      </td>

                      {/* Differentiated Stock Status Badge */}
                      <td className="col-stock-status">
                        <span className={`stock-status-badge ${statusClass}`}>
                          {stockStatus}
                        </span>
                      </td>

                      {/* Product Status Badge */}
                      <td className="col-status">
                        <span className={`product-status-badge ${isProductActive ? "active" : "inactive"}`}>
                          {inv.product?.status || "Active"}
                        </span>
                      </td>

                      {/* Action Menu */}
                      <td className="col-action">
                        <button
                          className="action-btn"
                          onClick={() => openActionModal(inv)}
                          title="Actions"
                          aria-label={`Actions for ${inv.product?.name}`}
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
                  <td colSpan="11" className="empty-state">
                    <div className="empty-state-icon">📋</div>
                    <h3>No inventory items found</h3>
                    <p>
                      {search || category || stockFilter || statusFilter
                        ? "No inventory matches your current search and filter settings."
                        : "There are no inventory items registered yet."}
                    </p>
                    {(search || category || stockFilter || statusFilter) && (
                      <button
                        className="empty-reset-btn"
                        onClick={() => {
                          setSearch("");
                          setCategory("");
                          setStockFilter("");
                          setStatusFilter("");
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
                Showing <strong>{startIndex + 1}–{Math.min(startIndex + pageSize, totalItems)}</strong> of <strong>{totalItems}</strong> items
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

      {/* ══════════════════════════════════════════
          MODAL: ADD ITEM & INITIAL STOCK
      ══════════════════════════════════════════ */}
      {showAddItemModal && (
        <div className="modal-overlay" onClick={closeAllModals}>
          <div className="product-modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal-btn" onClick={closeAllModals}>✕</button>

            <div className="modal-header">
              <h2>Add New Item & Stock</h2>
              <p>Add a new rental product and set its initial inventory.</p>
            </div>

            <form onSubmit={handleAddItem}>
              <div className="form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Projector 4K"
                  value={newItemData.name}
                  onChange={(e) => setNewItemData({ ...newItemData, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  placeholder="Product description and specifications..."
                  value={newItemData.description}
                  onChange={(e) => setNewItemData({ ...newItemData, description: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select
                    required
                    value={newItemData.category}
                    onChange={(e) => setNewItemData({ ...newItemData, category: e.target.value })}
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
                    min="0"
                    step="0.01"
                    required
                    placeholder="e.g. 500.00"
                    value={newItemData.price}
                    onChange={(e) => setNewItemData({ ...newItemData, price: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Initial Stock Units</label>
                  <input
                    type="number"
                    min="0"
                    required
                    placeholder="e.g. 10"
                    value={newItemData.stock}
                    onChange={(e) => setNewItemData({ ...newItemData, stock: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={newItemData.status}
                    onChange={(e) => setNewItemData({ ...newItemData, status: e.target.value })}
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
                  Add Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          ACTION MODAL
      ══════════════════════════════════════════ */}
      {showActionModal && selectedItem && (
        <div className="modal-overlay" onClick={closeAllModals}>
          <div className="action-modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal-btn" onClick={closeAllModals}>✕</button>

            <h2>Inventory Actions</h2>

            <div className="selected-product-info">
              <div className="action-product-icon">
                {selectedItem.product?.name?.charAt(0).toUpperCase()}
              </div>

              <div>
                <h3 style={{ margin: "0 0 2px" }}>{selectedItem.product?.name}</h3>
                <p>#{selectedItem.product?.id} • Total: {selectedItem.totalStock} • Avail: {selectedItem.availableStock}</p>
              </div>
            </div>

            <div className="action-modal-buttons">
              <button
                className="edit-action-btn"
                onClick={() => {
                  setShowActionModal(false);
                  setAddQty("");
                  setShowAddStockModal(true);
                }}
              >
                + Add Stock Units
              </button>

              <button
                className="edit-action-btn"
                onClick={() => {
                  setShowActionModal(false);
                  setAdjustValue(String(selectedItem.availableStock));
                  setShowAdjustModal(true);
                }}
              >
                ↕ Adjust Available Stock
              </button>

              <button
                className="edit-action-btn"
                onClick={() => {
                  setShowActionModal(false);
                  setProductThresholdInput(String(getEffectiveThreshold(selectedItem)));
                  setShowProductThresholdModal(true);
                }}
              >
                ⚑ Set Low Stock Threshold
              </button>

              <button
                className="edit-action-btn"
                onClick={() => {
                  setShowActionModal(false);
                  setShowHistoryModal(true);
                }}
              >
                ≡ View Stock History
              </button>

              <button
                className="edit-action-btn"
                onClick={() => {
                  setShowActionModal(false);
                  setShowViewProductModal(true);
                }}
              >
                ◉ View Product Details
              </button>

              <button className="action-cancel-btn" onClick={closeAllModals}>
                Back
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          MODAL 1 — ADD STOCK
      ══════════════════════════════════════════ */}
      {showAddStockModal && selectedItem && (
        <div className="modal-overlay" onClick={closeAllModals}>
          <div className="product-modal inventory-detail-modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal-btn" onClick={closeAllModals}>✕</button>

            <div className="modal-header">
              <h2>Add New Stock</h2>
              <p>Enter the quantity of newly received units.</p>
            </div>

            <div className="selected-product-info">
              <div className="action-product-icon">
                {selectedItem.product?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3>{selectedItem.product?.name}</h3>
                <p>#{selectedItem.product?.id} • {selectedItem.product?.category || "No category"}</p>
              </div>
            </div>

            <div className="inventory-modal-info">
              <span>Total: <strong>{selectedItem.totalStock}</strong></span>
              <span>Available: <strong>{selectedItem.availableStock}</strong></span>
              <span>Rented: <strong>{selectedItem.rentedStock}</strong></span>
            </div>

            <div className="form-group">
              <label>Quantity Received</label>
              <input
                type="number"
                min="1"
                value={addQty}
                onChange={(e) => setAddQty(e.target.value)}
                placeholder="e.g. 10"
                autoFocus
              />
            </div>

            <div className="modal-buttons">
              <button className="cancel-btn" onClick={returnToActionModal}>Back</button>
              <button className="save-btn" onClick={handleAddStock}>Add Stock</button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          MODAL 2 — ADJUST STOCK
      ══════════════════════════════════════════ */}
      {showAdjustModal && selectedItem && (
        <div className="modal-overlay" onClick={closeAllModals}>
          <div className="product-modal inventory-detail-modal" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal-btn" onClick={closeAllModals}>✕</button>

            <div className="modal-header">
              <h2>Adjust Available Stock</h2>
              <p>Set the accurate available quantity in warehouse.</p>
            </div>

            <div className="selected-product-info">
              <div className="action-product-icon">
                {selectedItem.product?.name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3>{selectedItem.product?.name}</h3>
                <p>#{selectedItem.product?.id} • {selectedItem.product?.category || "No category"}</p>
              </div>
            </div>

            <div className="inventory-modal-info">
              <span>Total: <strong>{selectedItem.totalStock}</strong></span>
              <span>Available: <strong>{selectedItem.availableStock}</strong></span>
              <span>Rented: <strong>{selectedItem.rentedStock}</strong></span>
            </div>

            <div className="form-group">
              <label>New Available Stock (max: {selectedItem.totalStock})</label>
              <input
                type="number"
                min="0"
                max={selectedItem.totalStock}
                value={adjustValue}
                onChange={(e) => setAdjustValue(e.target.value)}
                autoFocus
              />
            </div>

            <div className="modal-buttons">
              <button className="cancel-btn" onClick={returnToActionModal}>Back</button>
              <button className="save-btn" onClick={handleAdjustStock}>Save Adjustment</button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          MODAL 3 — STOCK HISTORY
      ══════════════════════════════════════════ */}
      {showHistoryModal && selectedItem && (
        <div className="modal-overlay" onClick={closeAllModals}>
          <div className="product-modal inventory-modal--wide" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal-btn" onClick={closeAllModals}>✕</button>

            <div className="modal-header">
              <h2>Stock History</h2>
              <p>{selectedItem.product?.name} — session transaction log.</p>
            </div>

            {(() => {
              const entries = stockHistory.filter((e) => e.productId === selectedItem.product?.id);
              return entries.length > 0 ? (
                <div className="history-table-wrapper">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th>Date & Time</th>
                        <th>Action</th>
                        <th>Qty Changed</th>
                        <th>Prev Total</th>
                        <th>New Total</th>
                        <th>Prev Avail.</th>
                        <th>New Avail.</th>
                        <th>Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {entries.map((entry) => (
                        <tr key={entry.id}>
                          <td>{entry.date}</td>
                          <td>
                            <span className="history-action-badge">
                              {entry.actionType}
                            </span>
                          </td>
                          <td>{entry.qty > 0 ? `+${entry.qty}` : entry.qty}</td>
                          <td>{entry.prevTotal}</td>
                          <td>{entry.newTotal}</td>
                          <td>{entry.prevAvail}</td>
                          <td>{entry.newAvail}</td>
                          <td>{entry.notes || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="history-empty">
                  <p>No stock transactions recorded for this product in the current session.</p>
                  <p>Transactions are automatically logged whenever you use Add Stock or Adjust Stock.</p>
                </div>
              );
            })()}

            <div className="modal-buttons" style={{ marginTop: "20px" }}>
              <button className="cancel-btn" onClick={returnToActionModal}>Back</button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          MODAL 4 — PER-PRODUCT THRESHOLD
      ══════════════════════════════════════════ */}
      {showProductThresholdModal && selectedItem && (
        <div className="modal-overlay" onClick={closeAllModals}>
          <div className="threshold-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={closeAllModals}>✕</button>

            <h2>Low Stock Threshold</h2>
            <p>
              Set a custom low-stock alert threshold for <strong>{selectedItem.product?.name}</strong>.
              This overrides the global threshold ({lowStockThreshold}) for this item.
            </p>

            <div className="form-group">
              <label>Custom Threshold Value</label>
              <input
                type="number"
                min="1"
                value={productThresholdInput}
                onChange={(e) => setProductThresholdInput(e.target.value)}
                placeholder={`Default: ${lowStockThreshold}`}
                autoFocus
              />
            </div>

            <div className="threshold-modal-actions">
              {selectedItem.lowStockThreshold != null && (
                <button
                  type="button"
                  className="cancel-threshold-btn"
                  style={{ marginRight: "auto" }}
                  onClick={handleResetToGlobalThreshold}
                >
                  Use Global ({lowStockThreshold})
                </button>
              )}
              <button type="button" className="cancel-threshold-btn" onClick={closeAllModals}>Cancel</button>
              <button type="button" className="save-threshold-btn" onClick={handleSaveProductThreshold}>Save Threshold</button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════
          MODAL 5 — VIEW PRODUCT
      ══════════════════════════════════════════ */}
      {showViewProductModal && selectedItem && (() => {
        const total = Number(selectedItem.totalStock || 0);
        const available = Number(selectedItem.availableStock || 0);
        const rented = Number(selectedItem.rentedStock || 0);
        const { label: statusLabel, cls: statusClass } = getStockStatus(selectedItem);
        const threshold = getEffectiveThreshold(selectedItem);
        const hasCustomThreshold = selectedItem.lowStockThreshold != null;
        const isProductActive = (selectedItem.product?.status || "Active").toLowerCase() === "active";

        return (
          <div className="modal-overlay" onClick={closeAllModals}>
            <div className="product-modal inventory-detail-modal" onClick={(e) => e.stopPropagation()}>
              <button className="close-modal-btn" onClick={closeAllModals}>✕</button>

              <div className="modal-header">
                <h2>Product Details</h2>
                <p>Full information and current stock summary.</p>
              </div>

              {/* Icon + name */}
              <div className="view-product-hero">
                <div className="view-product-icon">
                  {selectedItem.product?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3>{selectedItem.product?.name}</h3>
                  <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
                    <span className={`stock-status-badge ${statusClass}`}>
                      {statusLabel}
                    </span>
                    <span className={`product-status-badge ${isProductActive ? "active" : "inactive"}`}>
                      {selectedItem.product?.status || "Active"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Details grid */}
              <div className="view-product-grid">
                <div className="view-product-field">
                  <span>Product Status</span>
                  <strong>{selectedItem.product?.status || "Active"}</strong>
                </div>
                <div className="view-product-field">
                  <span>Category</span>
                  <strong>{selectedItem.product?.category || "—"}</strong>
                </div>
                <div className="view-product-field">
                  <span>Price / Day</span>
                  <strong>{formatCurrency(selectedItem.product?.price)}</strong>
                </div>
                <div className="view-product-field">
                  <span>Total Stock</span>
                  <strong>{total}</strong>
                </div>
                <div className="view-product-field">
                  <span>Available</span>
                  <strong>{available}</strong>
                </div>
                <div className="view-product-field">
                  <span>Rented</span>
                  <strong>{rented}</strong>
                </div>
                <div className="view-product-field" style={{ gridColumn: "1 / -1" }}>
                  <span>Low Stock Alert Rule</span>
                  <strong>≤ {threshold} units {hasCustomThreshold ? "(Custom Threshold)" : "(Global Threshold)"}</strong>
                </div>
              </div>

              {/* Description */}
              {selectedItem.product?.description && (
                <div className="view-product-description">
                  <span>Description</span>
                  <p>{selectedItem.product.description}</p>
                </div>
              )}

              <div className="modal-buttons" style={{ marginTop: "20px" }}>
                <button className="cancel-btn" onClick={returnToActionModal}>Back</button>
                <button
                  className="save-btn"
                  onClick={() => {
                    setShowViewProductModal(false);
                    setAddQty("");
                    setShowAddStockModal(true);
                  }}
                >
                  + Add Stock
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ══════════════════════════════════════════
          MODAL — GLOBAL THRESHOLD
      ══════════════════════════════════════════ */}
      {showThresholdModal && (
        <div className="modal-overlay" onClick={() => setShowThresholdModal(false)}>
          <div className="threshold-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setShowThresholdModal(false)}>✕</button>

            <h2>Global Low Stock Threshold</h2>
            <p>
              Products with available stock at or below this number will trigger a <strong>Low Stock</strong> warning across the dashboard.
            </p>

            <div className="form-group">
              <label>Threshold Value</label>
              <input
                type="number"
                min="1"
                value={thresholdInput}
                onChange={(e) => setThresholdInput(e.target.value)}
                autoFocus
              />
            </div>

            <div className="threshold-modal-actions">
              <button className="cancel-threshold-btn" onClick={() => setShowThresholdModal(false)}>Cancel</button>
              <button
                className="save-threshold-btn"
                onClick={() => {
                  const value = Number(thresholdInput);
                  if (isNaN(value) || value < 1) {
                    showToast("Threshold must be at least 1", "warning");
                    return;
                  }
                  fetch(`${API_BASE_URL}/api/inventory/settings/global-threshold`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ globalLowStockThreshold: value }),
                  })
                    .then((res) => {
                      if (!res.ok) throw new Error("Failed to update global threshold");
                      return res.json();
                    })
                    .then((updated) => {
                      const gt = Number(updated.globalLowStockThreshold ?? value);
                      setLowStockThreshold(gt);
                      setThresholdInput(gt);
                      setShowThresholdModal(false);
                      showToast(`Global threshold updated to ${gt}`, "success");
                      fetchInventory();
                    })
                    .catch((err) => {
                      console.error(err);
                      showToast("Failed to save global threshold", "error");
                    });
                }}
              >
                Save Global Threshold
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Inventory;