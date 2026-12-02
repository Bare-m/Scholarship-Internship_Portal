import { useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

function GuestNavigation() {
  const { user, isLoading, logout } = useAuth();
  const [logoutError, setLogoutError] = useState("");
  const navigate = useNavigate();
  const profileMenu = useRef(null);

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      if (profileMenu.current) {
        profileMenu.current.open = false;
      }
      navigate("/", { replace: true });
    } catch {
      setLogoutError("Sign-out could not be confirmed. Please retry.");
    }
  }

  function closeProfileMenu() {
    if (profileMenu.current) {
      profileMenu.current.open = false;
    }
  }

  return (
    <header className="guest-header">
      <div className="guest-container guest-header-content">
        <NavLink className="guest-brand" to="/" end>
          Opportunii
        </NavLink>
        <nav className="guest-nav-links" aria-label="Main navigation">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/opportunities">Opportunities</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </nav>
        <div className="guest-auth-actions">
          {isLoading ? (
            <span className="guest-auth-pending">Checking session...</span>
          ) : user ? (
            user.role === "student" || user.role === "organization" ? (
              <details className="guest-profile-menu" ref={profileMenu}>
                <summary
                  aria-label={`Open account menu for ${user.fullName}`}
                  className="guest-profile-trigger"
                >
                  {user.profilePictureUrl ? (
                    <img
                      alt=""
                      className="guest-profile-avatar"
                      src={user.profilePictureUrl}
                    />
                  ) : (
                    <span aria-hidden="true" className="guest-profile-avatar">
                      {user.fullName
                        ?.split(/\s+/)
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join("")
                        .toUpperCase() || "U"}
                    </span>
                  )}
                  <span className="guest-profile-name">{user.fullName}</span>
                </summary>
                <nav aria-label="Account menu" className="guest-profile-dropdown">
                  {user.role === "organization" ? (
                    <>
                      <Link onClick={closeProfileMenu} to="/organization/dashboard">Organization Dashboard</Link>
                      <Link onClick={closeProfileMenu} to="/organization/opportunities">My Opportunities</Link>
                      <Link onClick={closeProfileMenu} to="/organization/applications">Applications</Link>
                      <Link onClick={closeProfileMenu} to="/organization/profile">Organization Profile</Link>
                    </>
                  ) : (
                    <>
                      <Link onClick={closeProfileMenu} to="/profile">My Profile</Link>
                      <Link onClick={closeProfileMenu} to="/favorites">My Favorites</Link>
                      <Link onClick={closeProfileMenu} to="/applications">Application History</Link>
                    </>
                  )}
                  <button type="button" onClick={handleLogout}>
                    Logout
                  </button>
                </nav>
              </details>
            ) : (
              <>
              <Link className="guest-button guest-button--secondary" to="/admin">
                Admin
              </Link>
              <button
                className="guest-button guest-button--secondary"
                type="button"
                onClick={handleLogout}
              >
                Logout
              </button>
              </>
            )
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <Link
                className="guest-button guest-button--secondary guest-button--auth"
                to="/register"
              >
                Register
              </Link>
            </>
          )}
        </div>
        {logoutError && (
          <span className="guest-logout-error" role="alert">
            {logoutError}
          </span>
        )}
      </div>
    </header>
  );
}

export default GuestNavigation;
