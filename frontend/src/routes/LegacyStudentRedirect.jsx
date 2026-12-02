import { Navigate, useLocation } from "react-router-dom";

function LegacyStudentRedirect() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "");
  const editMatch = path.match(/^\/student\/applications\/([^/]+)\/edit$/);
  const applicationMatch = path.match(/^\/student\/applications\/([^/]+)$/);
  const documentsMatch = path.match(
    /^\/student\/applications\/([^/]+)\/documents$/,
  );

  if (editMatch) {
    return <Navigate to={`/opportunities/${editMatch[1]}/apply`} replace />;
  }
  if (documentsMatch) {
    return <Navigate to={`/applications/${documentsMatch[1]}`} replace />;
  }
  if (applicationMatch) {
    return <Navigate to={`/applications/${applicationMatch[1]}`} replace />;
  }
  if (path === "/student/bookmarks") {
    return <Navigate to="/favorites" replace />;
  }
  if (path === "/student/opportunities") {
    return <Navigate to="/opportunities" replace />;
  }
  if (path === "/student/applications") {
    return <Navigate to="/applications" replace />;
  }
  return <Navigate to="/profile" replace />;
}

export default LegacyStudentRedirect;
