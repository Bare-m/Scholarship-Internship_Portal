import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ContentCard from "../../components/ContentCard";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import adminService from "../../services/adminService";
import AdminStatusControl from "../components/AdminStatusControl";
import "../styles/admin.css";

function AdminOrganizationDetails() {
  const { organizationId } = useParams();
  const [organization, setOrganization] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminService
      .getOrganization(organizationId)
      .then((result) => {
        if (active) setOrganization(result);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load this organization profile.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [organizationId]);

  async function changeStatus(decision) {
    const user = await adminService.updateOrganizationStatus(
      organizationId,
      decision,
    );
    setOrganization((current) => ({
      ...current,
      user: { ...current.user, status: user.status },
    }));
  }

  return (
    <main className="admin-page">
      <Link className="admin-back-link" to="/admin/organizations">
        Back to organizations
      </Link>
      {isLoading ? (
        <LoadingState message="Loading organization profile..." />
      ) : error ? (
        <ErrorState title="Organization unavailable" message={error} />
      ) : (
        <>
          <header className="admin-page-heading">
            <p className="guest-eyebrow">ORGANIZATION REVIEW</p>
            <h1>{organization.name}</h1>
            <p>{organization.user?.email}</p>
          </header>
          <ContentCard className="admin-panel" title="Organization account">
            <div className="admin-organization-summary">
              {organization.logoUrl && (
                <img src={organization.logoUrl} alt={`${organization.name} logo`} />
              )}
              <dl className="admin-definition-list">
                <div><dt>Account contact</dt><dd>{organization.user?.fullName}</dd></div>
                <div><dt>Account status</dt><dd>{organization.user?.status}</dd></div>
                <div><dt>Public email</dt><dd>{organization.contactEmail || "Not provided"}</dd></div>
                <div><dt>Phone</dt><dd>{organization.contactPhone || "Not provided"}</dd></div>
                <div>
                  <dt>Website</dt>
                  <dd>
                    {organization.website ? (
                      <a href={organization.website} rel="noreferrer" target="_blank">
                        {organization.website}
                      </a>
                    ) : "Not provided"}
                  </dd>
                </div>
                <div className="admin-definition-wide">
                  <dt>Description</dt>
                  <dd>{organization.description || "No description provided."}</dd>
                </div>
              </dl>
            </div>
            <AdminStatusControl
              label="organization account"
              onSubmit={changeStatus}
              status={organization.user?.status}
            />
          </ContentCard>
          <ContentCard className="admin-panel" title="Organization opportunities">
            {organization.opportunities?.length ? (
              <div className="admin-record-list">
                {organization.opportunities.map((opportunity) => (
                  <article className="admin-record-row" key={opportunity.id}>
                    <div className="admin-record-main">
                      <h2>
                        <Link to={`/admin/opportunities/${opportunity.id}`}>
                          {opportunity.title}
                        </Link>
                      </h2>
                      <p>
                        {opportunity.type} · {opportunity.category?.name}
                      </p>
                      <span>
                        Deadline {new Date(opportunity.deadline).toLocaleDateString()}
                      </span>
                    </div>
                    <span className={`admin-status admin-status--${opportunity.status}`}>
                      {opportunity.status}
                    </span>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState title="No opportunities">
                This organization has no associated opportunities.
              </EmptyState>
            )}
          </ContentCard>
        </>
      )}
    </main>
  );
}

export default AdminOrganizationDetails;
