import { NavLink } from "react-router-dom";

function AdminPageNav() {
  return (
    <nav aria-label="Admin panel" className="admin-page-nav">
      <NavLink end to="/admin/dashboard">Dashboard</NavLink>
      <NavLink to="/admin/organizations">Organizations</NavLink>
      <NavLink to="/admin/students">Students</NavLink>
      <NavLink to="/admin/opportunities">Opportunities</NavLink>
      <NavLink to="/admin/applications">Applications Overview</NavLink>
    </nav>
  );
}

export default AdminPageNav;
