import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
} from "react-router-dom";
import AboutPage from "../guest/pages/AboutPage";
import ContactPage from "../guest/pages/ContactPage";
import GuestLayout from "../guest/components/GuestLayout";
import HomePage from "../guest/pages/HomePage";
import LoginPage from "../guest/pages/LoginPage";
import OpportunitiesPage from "../guest/pages/OpportunitiesPage";
import OpportunityDetailPage from "../guest/pages/OpportunityDetailPage";
import RegisterPage from "../guest/pages/RegisterPage";
import AdminLayout from "../admin/components/AdminLayout";
import AdminDashboard from "../admin/pages/AdminDashboard";
import AdminOrganizations from "../admin/pages/AdminOrganizations";
import AdminOrganizationDetails from "../admin/pages/AdminOrganizationDetails";
import AdminStudents from "../admin/pages/AdminStudents";
import AdminOpportunities from "../admin/pages/AdminOpportunities";
import AdminOpportunityDetails from "../admin/pages/AdminOpportunityDetails";
import AdminApplicationsOverview from "../admin/pages/AdminApplicationsOverview";
import OrganizationRegisterPage from "../organization/pages/OrganizationRegisterPage";
import OrganizationDashboard from "../organization/pages/OrganizationDashboard";
import OrganizationOpportunities from "../organization/pages/OrganizationOpportunities";
import OrganizationOpportunityForm from "../organization/pages/OrganizationOpportunityForm";
import OrganizationApplications from "../organization/pages/OrganizationApplications";
import OrganizationApplicationDetails from "../organization/pages/OrganizationApplicationDetails";
import OrganizationProfile from "../organization/pages/OrganizationProfile";
import NotFound from "../pages/NotFound";
import ApplicationDetails from "../student/pages/ApplicationDetails";
import ApplicationHistory from "../student/pages/ApplicationHistory";
import ApplicationSubmit from "../student/pages/ApplicationSubmit";
import Favorites from "../student/pages/Favorites";
import Profile from "../student/pages/Profile";
import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";
import LegacyStudentRedirect from "./LegacyStudentRedirect";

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
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route
            path="register/organization"
            element={<OrganizationRegisterPage />}
          />
          <Route
            element={
              <ProtectedRoute>
                <RoleRoute role="student">
                  <Outlet />
                </RoleRoute>
              </ProtectedRoute>
            }
          >
            <Route path="profile" element={<Profile />} />
            <Route path="favorites" element={<Favorites />} />
            <Route path="applications" element={<ApplicationHistory />} />
            <Route
              path="applications/:applicationId"
              element={<ApplicationDetails />}
            />
            <Route
              path="opportunities/:id/apply"
              element={<ApplicationSubmit />}
            />
          </Route>
          <Route
            element={
              <ProtectedRoute>
                <RoleRoute role="organization">
                  <Outlet />
                </RoleRoute>
              </ProtectedRoute>
            }
          >
            <Route
              path="organization"
              element={<Navigate to="/organization/dashboard" replace />}
            />
            <Route
              path="organization/dashboard"
              element={<OrganizationDashboard />}
            />
            <Route
              path="organization/opportunities"
              element={<OrganizationOpportunities />}
            />
            <Route
              path="organization/opportunities/new"
              element={<OrganizationOpportunityForm />}
            />
            <Route
              path="organization/opportunities/:opportunityId/edit"
              element={<OrganizationOpportunityForm />}
            />
            <Route
              path="organization/applications"
              element={<OrganizationApplications />}
            />
            <Route
              path="organization/applications/:applicationId"
              element={<OrganizationApplicationDetails />}
            />
            <Route
              path="organization/profile"
              element={<OrganizationProfile />}
            />
          </Route>
        </Route>
        <Route
          path="/student/*"
          element={
            <ProtectedRoute>
              <RoleRoute role="student">
                <LegacyStudentRedirect />
              </RoleRoute>
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <RoleRoute role="admin">
                <AdminLayout />
              </RoleRoute>
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="organizations" element={<AdminOrganizations />} />
          <Route
            path="organizations/:organizationId"
            element={<AdminOrganizationDetails />}
          />
          <Route path="students" element={<AdminStudents />} />
          <Route path="opportunities" element={<AdminOpportunities />} />
          <Route
            path="opportunities/:opportunityId"
            element={<AdminOpportunityDetails />}
          />
          <Route
            path="applications"
            element={<AdminApplicationsOverview />}
          />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
