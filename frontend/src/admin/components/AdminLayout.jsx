import { Link, Outlet, useNavigate } from "react-router-dom";
import { useState } from "react";
import useAuth from "../../hooks/useAuth";
import AdminPageNav from "./AdminPageNav";
import "../../guest/styles/guest.css";
import "../styles/admin.css";

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      navigate("/", { replace: true });
    } catch {
      setLogoutError("Sign-out could not be confirmed. Please retry.");
    }
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <Link className="admin-brand" to="/admin/dashboard">
          Opportunii <span>Admin</span>
        </Link>
        <div className="admin-topbar-actions">
          <span>{user?.fullName}</span>
          <Link to="/">Public site</Link>
          <button type="button" onClick={handleLogout}>Logout</button>
        </div>
      </header>
      <div className="admin-workspace">
        <aside className="admin-sidebar">
          <p className="admin-sidebar-label">PLATFORM MANAGEMENT</p>
          <AdminPageNav />
          {logoutError && <p className="admin-inline-error" role="alert">{logoutError}</p>}
        </aside>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default AdminLayout;
