import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { ADMIN_EMAIL, getCurrentUser, isAuthorizedAdmin, logoutSession } from "../services/api";
import "./AdminLayout.css";

function AdminLayout() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  if (!isAuthorizedAdmin()) {
    const user = getCurrentUser();
    return (
      <div className="no-access-screen">
        <div className="no-access-card">
          <div className="no-access-badge">403 — NO ACCESS</div>
          <h1>Admin Access Restricted</h1>
          <p>
            {user?.email
              ? `Signed in as ${user.email} (${user.role || "CUSTOMER"}). Only ${ADMIN_EMAIL} is authorized to access the OmniStock Admin Portal.`
              : `Please sign in as ${ADMIN_EMAIL} to access the OmniStock Admin Portal.`}
          </p>
          <button
            type="button"
            className="no-access-btn"
            onClick={async () => {
              await logoutSession();
              navigate("/login");
            }}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <Sidebar
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />

      <div className="admin-main-wrapper">
        <Topbar onMenuToggle={() => setIsOpen(true)} />
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
