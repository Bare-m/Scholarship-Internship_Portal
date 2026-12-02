import { NavLink } from "react-router-dom";

function OrganizationPageNav() {
  return (
    <nav aria-label="Organization workspace" className="organization-page-nav">
      <NavLink to="/organization/dashboard">Dashboard</NavLink>
      <NavLink to="/organization/opportunities">My Opportunities</NavLink>
      <NavLink to="/organization/applications">Applications</NavLink>
      <NavLink to="/organization/profile">Organization Profile</NavLink>
    </nav>
  );
}

export default OrganizationPageNav;
