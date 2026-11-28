import { NavLink, useNavigate } from "react-router-dom";
import { logoutSession } from "../services/api";
import "./Sidebar.css";

function Sidebar({ isOpen, onClose }) {
  const navigate = useNavigate();

  const handleLogout = async (e) => {
    e.preventDefault();
    await logoutSession();
    navigate("/login");
  };
  return (
    <>
      <aside className={`sidebar ${isOpen ? "open" : ""}`}>
        {/* Top brand header */}
        <div className="sidebar-header">
          <div className="logo">
            <div className="logo-badge" style={{ background: "linear-gradient(135deg, #4f46e5, #818cf8)", color: "#fff", borderRadius: "10px" }}>OS</div>
            <div className="logo-text">
              <span className="logo-title">OMNI</span>
              <span className="logo-sub">STOCK</span>
            </div>
          </div>

          <button className="close-menu" onClick={onClose} aria-label="Close sidebar">
            ✕
          </button>
        </div>

        {/* Navigation links with unified monochrome stroke icons */}
        <nav className="sidebar-nav">
          <NavLink to="/admin/dashboard" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
            <span className="material-symbols-rounded nav-icon" aria-hidden="true">space_dashboard</span>
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/admin/products" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
            <span className="material-symbols-rounded nav-icon" aria-hidden="true">inventory_2</span>
            <span>Products</span>
          </NavLink>

          <NavLink to="/admin/inventory" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
            <span className="material-symbols-rounded nav-icon" aria-hidden="true">inventory</span>
            <span>Inventory</span>
          </NavLink>

          <NavLink to="/admin/rentals" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
            <span className="material-symbols-rounded nav-icon" aria-hidden="true">home_work</span>
            <span>Rentals</span>
          </NavLink>

          <NavLink to="/admin/orders" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
            <span className="material-symbols-rounded nav-icon" aria-hidden="true">local_shipping</span>
            <span>Warehouses &amp; Orders</span>
          </NavLink>

          <NavLink to="/admin/customers" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
            <span className="material-symbols-rounded nav-icon" aria-hidden="true">group</span>
            <span>Customers</span>
          </NavLink>

          <NavLink to="/admin/reports" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
            <span className="material-symbols-rounded nav-icon" aria-hidden="true">monitoring</span>
            <span>Reports</span>
          </NavLink>

          <NavLink to="/admin/settings" onClick={onClose} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
            <span className="material-symbols-rounded nav-icon" aria-hidden="true">settings</span>
            <span>Settings</span>
          </NavLink>
        </nav>

        {/* Pinned User / Account Section at bottom */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-user-avatar">AD</div>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name">Admin User</span>
              <span className="sidebar-user-role">Administrator</span>
            </div>
          </div>
          <button type="button" onClick={handleLogout} className="sidebar-logout-btn" title="Sign out" aria-label="Sign out">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </aside>

      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
    </>
  );
}

export default Sidebar;