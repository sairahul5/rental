import { useState, useEffect, useRef } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { logoutSession } from "../services/api";
import "./Topbar.css";

function Topbar({ onMenuToggle }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const notifRef = useRef(null);
  const userRef = useRef(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (userRef.current && !userRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Compute breadcrumbs from location
  const pathParts = location.pathname.split("/").filter(Boolean);
  const pageTitle = pathParts[pathParts.length - 1] || "Dashboard";
  const formattedPageTitle =
    pageTitle.charAt(0).toUpperCase() + pageTitle.slice(1);

  // Simulated notifications
  const notifications = [
    { id: 1, text: "Low stock alert for DSLR Camera (2 left)", time: "10m ago", unread: true },
    { id: 2, text: "New rental request #1042 received", time: "1h ago", unread: true },
    { id: 3, text: "Daily inventory sync completed", time: "3h ago", unread: false },
  ];

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="topbar-menu-toggle"
          onClick={onMenuToggle}
          aria-label="Open sidebar"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link to="/admin/dashboard" className="breadcrumb-item">
            Admin
          </Link>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-current">{formattedPageTitle}</span>
        </nav>
      </div>

      <div className="topbar-right">
        {/* Notification Bell */}
        <div className="topbar-dropdown-wrap" ref={notifRef}>
          <button
            className="topbar-icon-btn"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            aria-label="Notifications"
            title="Notifications"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
            <span className="notification-badge">2</span>
          </button>

          {showNotifications && (
            <div className="topbar-menu notif-menu">
              <div className="menu-header">
                <h4>Notifications</h4>
                <span className="badge-pill">2 new</span>
              </div>
              <div className="notif-list">
                {notifications.map((n) => (
                  <div key={n.id} className={`notif-item ${n.unread ? "unread" : ""}`}>
                    <div className="notif-dot" />
                    <div className="notif-content">
                      <p>{n.text}</p>
                      <span>{n.time}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="menu-footer">
                <button className="text-btn">Mark all as read</button>
              </div>
            </div>
          )}
        </div>

        {/* User Avatar + Dropdown */}
        <div className="topbar-dropdown-wrap" ref={userRef}>
          <button
            className="user-profile-btn"
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifications(false);
            }}
            aria-label="User menu"
          >
            <div className="topbar-avatar">AD</div>
            <div className="user-text">
              <span className="user-name">Rahul</span>
              <span className="user-role">Admin</span>
            </div>
            <svg className="chevron-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {showUserMenu && (
            <div className="topbar-menu user-menu">
              <div className="user-menu-header">
                <strong>Rahul (Administrator)</strong>
                <span>admin@omnirental.com</span>
              </div>
              <div className="menu-divider" />
              <Link to="/admin/settings" className="menu-link" onClick={() => setShowUserMenu(false)}>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.75">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
                Account Settings
              </Link>
              <Link to="/admin/reports" className="menu-link" onClick={() => setShowUserMenu(false)}>
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.75">
                  <line x1="18" y1="20" x2="18" y2="10" />
                  <line x1="12" y1="20" x2="12" y2="4" />
                  <line x1="6" y1="20" x2="6" y2="14" />
                </svg>
                Activity Reports
              </Link>
              <div className="menu-divider" />
              <button
                className="menu-link logout-link"
                onClick={async () => {
                  setShowUserMenu(false);
                  await logoutSession();
                  navigate("/login");
                }}
              >
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.75">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;