import { Link } from "react-router-dom";

function NotFound() {
  return (
    <main className="not-found">
      <h1>Page not found</h1>
      <p>The page you requested does not exist.</p>
      <Link to="/">Return to the homepage</Link>
    </main>
  );
}

export default NotFound;
