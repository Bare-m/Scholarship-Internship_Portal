import { NavLink } from "react-router-dom";

function GuestNavigation() {
  return (
    <header className="guest-header">
      <div className="guest-container guest-header-content">
        <NavLink className="guest-brand" to="/" end>
          ScholarPortal
        </NavLink>
        <nav className="guest-nav-links" aria-label="Main navigation">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/opportunities">Opportunities</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </nav>
        <span
          className="guest-auth-pending"
          title="Authentication integration is not available yet"
        >
          Student access pending
        </span>
      </div>
    </header>
  );
}

export default GuestNavigation;
