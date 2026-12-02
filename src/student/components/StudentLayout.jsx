import { NavLink, Outlet } from "react-router-dom";
import "../../styles/footer.css";
import "../../styles/header.css";
import "../styles/student.css";

function StudentLayout() {
  return (
    <div className="student-shell">
      <header className="header student-header">
        <a className="logo" href="/">
          Scholar&Intern Portal
        </a>

        <nav aria-label="Student navigation">
          <NavLink to="/student/profile">Profile</NavLink>
          <NavLink to="/student/opportunities">Opportunities</NavLink>
          <NavLink to="/student/bookmarks">Bookmarks</NavLink>
          <NavLink to="/student/applications">Applications</NavLink>
        </nav>
      </header>

      <main className="student-main">
        <Outlet />
      </main>

      <footer className="footer student-footer">
        <div>
          <h3>Scholar&Intern Portal</h3>
          <p>Manage your student profile and saved opportunities.</p>
        </div>
        <p>Student workspace</p>
      </footer>
    </div>
  );
}

export default StudentLayout;
