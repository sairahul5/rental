import { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext";
import { API_BASE_URL, getAuthHeaders } from "../../services/api";
import "./Products.css";

function Orders() {
  const { showToast } = useToast();

  const [warehouses, setWarehouses] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [warehouseForm, setWarehouseForm] = useState({ code: "", name: "", location: "" });
  const [stockForm, setStockForm] = useState({ warehouseId: "", productId: "", physicalStock: "20", lowStockThreshold: "5" });
  const [orderForm, setOrderForm] = useState({ customerId: "1", warehouseId: "", productId: "", quantity: "1", shippingAddress: "123 OmniStock Hub Rd" });

  const fetchAllData = async () => {
    setIsLoading(true);
    try {
      const headers = getAuthHeaders();
      const [whRes, stRes, alRes, orRes, prRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/inventory/warehouses`, { headers }),
        fetch(`${API_BASE_URL}/api/inventory/stock`, { headers }),
        fetch(`${API_BASE_URL}/api/inventory/alerts/low-stock`, { headers }),
        fetch(`${API_BASE_URL}/api/orders`, { headers }),
        fetch(`${API_BASE_URL}/api/products`),
      ]);

      const whData = whRes.ok ? await whRes.json() : [];
      const stData = stRes.ok ? await stRes.json() : [];
      const alData = alRes.ok ? await alRes.json() : [];
      const orData = orRes.ok ? await orRes.json() : [];
      const prData = prRes.ok ? await prRes.json() : [];

      setWarehouses(Array.isArray(whData) ? whData : []);
      setStocks(Array.isArray(stData) ? stData : []);
      setAlerts(Array.isArray(alData) ? alData : []);
      setOrders(Array.isArray(orData) ? orData : []);
      setProducts(Array.isArray(prData) ? prData : []);

      if (whData.length > 0) {
        setStockForm((prev) => ({ ...prev, warehouseId: prev.warehouseId || String(whData[0].id) }));
        setOrderForm((prev) => ({ ...prev, warehouseId: prev.warehouseId || String(whData[0].id) }));
      }
      if (prData.length > 0) {
        setStockForm((prev) => ({ ...prev, productId: prev.productId || String(prData[0].id) }));
        setOrderForm((prev) => ({ ...prev, productId: prev.productId || String(prData[0].id) }));
      }
    } catch (err) {
      console.error("Failed to load warehouse/order data:", err);
      showToast("Failed to load microservice data", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleCreateWarehouse = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/api/inventory/warehouses`, {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify(warehouseForm),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to create warehouse");
      }
      showToast(`Warehouse "${warehouseForm.code}" created`, "success");
      setWarehouseForm({ code: "", name: "", location: "" });
      fetchAllData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleAdjustStock = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/api/inventory/stock/adjust`, {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          warehouseId: Number(stockForm.warehouseId),
          productId: Number(stockForm.productId),
          physicalStock: Number(stockForm.physicalStock),
          lowStockThreshold: Number(stockForm.lowStockThreshold) || 5,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Failed to adjust warehouse stock");
      }
      showToast("Warehouse stock updated", "success");
      fetchAllData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/api/orders`, {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          customerId: Number(orderForm.customerId) || 1,
          warehouseId: Number(orderForm.warehouseId),
          shippingAddress: orderForm.shippingAddress,
          items: [
            {
              productId: Number(orderForm.productId),
              quantity: Number(orderForm.quantity) || 1,
            },
          ],
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Order placement failed");
      }
      const created = await res.json();
      showToast(`Order ${created.orderNumber} placed & stock reserved!`, "success");
      fetchAllData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: getAuthHeaders(true),
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update order status");
      showToast(`Order #${orderId} marked ${status}`, "success");
      fetchAllData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/orders/${orderId}/cancel`, {
        method: "POST",
        headers: getAuthHeaders(),
      });
      if (!res.ok) throw new Error("Failed to cancel order");
      showToast(`Order #${orderId} cancelled & stock released`, "success");
      fetchAllData();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  return (
    <div className="products-page">
      <div className="products-header">
        <div>
          <h1>Warehouses &amp; Orders</h1>
          <p>Multi-warehouse stock allocation, low-stock alerts, and OpenFeign order fulfillment.</p>
        </div>
        <button className="add-btn" onClick={fetchAllData}>
          Refresh All
        </button>
      </div>

      {alerts.length > 0 && (
        <div style={{
          padding: "12px 16px",
          marginBottom: "20px",
          backgroundColor: "#fef2f2",
          border: "1px solid #fecaca",
          borderRadius: "8px",
          color: "#991b1b",
          fontSize: "14px"
        }}>
          <strong>Low-Stock Alerts ({alerts.length}):</strong>{" "}
          {alerts.map((a, idx) => (
            <span key={idx} style={{ marginRight: "12px" }}>
              [{a.severity}] {a.warehouseCode} / Product #{a.productId} ({a.availableStock} left)
            </span>
          ))}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px", marginBottom: "24px" }}>
        {/* Create Warehouse */}
        <form onSubmit={handleCreateWarehouse} className="table-card" style={{ padding: "16px" }}>
          <h3 style={{ marginTop: 0 }}>1. Add Distribution Hub</h3>
          <input placeholder="Code (e.g. WH-EAST)" value={warehouseForm.code} onChange={(e) => setWarehouseForm({ ...warehouseForm, code: e.target.value })} required style={{ width: "100%", marginBottom: "8px", padding: "8px" }} />
          <input placeholder="Name (e.g. East Hub)" value={warehouseForm.name} onChange={(e) => setWarehouseForm({ ...warehouseForm, name: e.target.value })} required style={{ width: "100%", marginBottom: "8px", padding: "8px" }} />
          <input placeholder="Location (e.g. Hyderabad)" value={warehouseForm.location} onChange={(e) => setWarehouseForm({ ...warehouseForm, location: e.target.value })} required style={{ width: "100%", marginBottom: "10px", padding: "8px" }} />
          <button type="submit" className="add-btn" style={{ width: "100%" }}>Create Warehouse</button>
        </form>

        {/* Adjust Warehouse Stock */}
        <form onSubmit={handleAdjustStock} className="table-card" style={{ padding: "16px" }}>
          <h3 style={{ marginTop: 0 }}>2. Allocate Hub Stock</h3>
          <select value={stockForm.warehouseId} onChange={(e) => setStockForm({ ...stockForm, warehouseId: e.target.value })} required style={{ width: "100%", marginBottom: "8px", padding: "8px" }}>
            <option value="">Select Warehouse</option>
            {warehouses.map((w) => <option key={w.id} value={w.id}>{w.code} — {w.name}</option>)}
          </select>
          <select value={stockForm.productId} onChange={(e) => setStockForm({ ...stockForm, productId: e.target.value })} required style={{ width: "100%", marginBottom: "8px", padding: "8px" }}>
            <option value="">Select Product</option>
            {products.map((p) => <option key={p.id} value={p.id}>#{p.id} — {p.name}</option>)}
          </select>
          <input type="number" min="0" placeholder="Physical Stock" value={stockForm.physicalStock} onChange={(e) => setStockForm({ ...stockForm, physicalStock: e.target.value })} required style={{ width: "100%", marginBottom: "10px", padding: "8px" }} />
          <button type="submit" className="add-btn" style={{ width: "100%" }}>Set Stock Level</button>
        </form>

        {/* Place Order (OpenFeign) */}
        <form onSubmit={handlePlaceOrder} className="table-card" style={{ padding: "16px" }}>
          <h3 style={{ marginTop: 0 }}>3. Place Order (OpenFeign)</h3>
          <select value={orderForm.warehouseId} onChange={(e) => setOrderForm({ ...orderForm, warehouseId: e.target.value })} required style={{ width: "100%", marginBottom: "8px", padding: "8px" }}>
            <option value="">Select Warehouse</option>
            {warehouses.map((w) => <option key={w.id} value={w.id}>{w.code} — {w.name}</option>)}
          </select>
          <select value={orderForm.productId} onChange={(e) => setOrderForm({ ...orderForm, productId: e.target.value })} required style={{ width: "100%", marginBottom: "8px", padding: "8px" }}>
            <option value="">Select Product</option>
            {products.map((p) => <option key={p.id} value={p.id}>#{p.id} — {p.name} (₹{p.price})</option>)}
          </select>
          <input type="number" min="1" placeholder="Quantity" value={orderForm.quantity} onChange={(e) => setOrderForm({ ...orderForm, quantity: e.target.value })} required style={{ width: "100%", marginBottom: "10px", padding: "8px" }} />
          <button type="submit" className="add-btn" style={{ width: "100%" }}>Place Order &amp; Reserve Stock</button>
        </form>
      </div>

      {/* Warehouse Stock Table */}
      <div className="table-card" style={{ marginBottom: "24px" }}>
        <div style={{ padding: "14px 16px", borderBottom: "1px solid #e5e7eb", fontWeight: 700 }}>
          Multi-Warehouse Stock ({stocks.length})
        </div>
        <div className="table-wrapper">
          <table className="products-table">
            <thead>
              <tr>
                <th>WAREHOUSE</th>
                <th>PRODUCT ID</th>
                <th>PHYSICAL</th>
                <th>AVAILABLE</th>
                <th>RESERVED</th>
                <th>THRESHOLD</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan="6" style={{ textAlign: "center", padding: "20px" }}>Loading...</td></tr>
              ) : stocks.length === 0 ? (
                <tr><td colSpan="6" style={{ textAlign: "center", padding: "20px" }}>No warehouse stock allocated yet.</td></tr>
              ) : (
                stocks.map((s) => (
                  <tr key={s.id}>
                    <td>{s.warehouseCode || `WH-${s.warehouseId}`}</td>
                    <td>#{s.productId}</td>
                    <td>{s.physicalStock}</td>
                    <td><strong>{s.availableStock}</strong></td>
                    <td>{s.reservedStock}</td>
                    <td>{s.lowStockThreshold}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Orders Table */}
      <div className="table-card">
        <div style={{ padding: "14px 16px", borderBottom: "1px solid #e5e7eb", fontWeight: 700 }}>
          Fulfillment Orders ({orders.length})
        </div>
        <div className="table-wrapper">
          <table className="products-table">
            <thead>
              <tr>
                <th>ORDER #</th>
                <th>WAREHOUSE</th>
                <th>TOTAL</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr><td colSpan="5" style={{ textAlign: "center", padding: "20px" }}>No orders placed yet.</td></tr>
              ) : (
                orders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.orderNumber}</strong></td>
                    <td>WH #{o.warehouseId}</td>
                    <td>₹{Number(o.totalAmount || 0).toLocaleString("en-IN")}</td>
                    <td><span className="status-badge active">{o.status}</span></td>
                    <td style={{ display: "flex", gap: "6px" }}>
                      {o.status === "CONFIRMED" && (
                        <>
                          <button type="button" onClick={() => handleOrderStatus(o.id, "SHIPPED")} style={{ padding: "4px 8px", cursor: "pointer" }}>Ship</button>
                          <button type="button" onClick={() => handleCancelOrder(o.id)} style={{ padding: "4px 8px", cursor: "pointer" }}>Cancel</button>
                        </>
                      )}
                      {o.status === "SHIPPED" && (
                        <button type="button" onClick={() => handleOrderStatus(o.id, "DELIVERED")} style={{ padding: "4px 8px", cursor: "pointer" }}>Deliver</button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Orders;
