import { Link, Outlet } from "react-router-dom";
import GuestNavigation from "./GuestNavigation";
import "../styles/guest.css";

function GuestLayout() {
  return (
    <div className="guest-shell">
      <GuestNavigation />
      <Outlet />
      <footer className="guest-footer">
        <div className="guest-container guest-footer-content">
          <div>
            <Link className="guest-brand" to="/">
              ScholarPortal
            </Link>
            <p>
              Discover scholarships and internships for your education and
              career journey.
            </p>
          </div>
          <nav aria-label="Footer navigation">
            <Link to="/opportunities">Opportunities</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
          </nav>
          <p className="guest-footer-note">
            Student login and registration are pending authentication
            integration.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default GuestLayout;
