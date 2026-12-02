import { BrowserRouter, Route, Routes } from "react-router-dom";
import AboutPage from "../guest/pages/AboutPage";
import ContactPage from "../guest/pages/ContactPage";
import GuestLayout from "../guest/components/GuestLayout";
import HomePage from "../guest/pages/HomePage";
import OpportunitiesPage from "../guest/pages/OpportunitiesPage";
import OpportunityDetailPage from "../guest/pages/OpportunityDetailPage";
import NotFound from "../pages/NotFound";
import WorkspacePending from "../pages/WorkspacePending";
import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestLayout />}>
          <Route index element={<HomePage />} />
          <Route path="opportunities" element={<OpportunitiesPage />} />
          <Route
            path="opportunities/:id"
            element={<OpportunityDetailPage />}
          />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
        </Route>
        <Route
          path="/student/*"
          element={
            <ProtectedRoute>
              <RoleRoute role="student">
                <WorkspacePending role="Student" />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute>
              <RoleRoute role="admin">
                <WorkspacePending role="Administrator" />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
