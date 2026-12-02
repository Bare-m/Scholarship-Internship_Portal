import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ContentCard from "../../components/ContentCard";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import adminService from "../../services/adminService";
import AdminModerationControl from "../components/AdminModerationControl";
import "../styles/admin.css";

function AdminOpportunityDetails() {
  const { opportunityId } = useParams();
  const [opportunity, setOpportunity] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    adminService
      .getOpportunity(opportunityId)
      .then((result) => {
        if (active) setOpportunity(result);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load this opportunity.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [opportunityId]);

  async function moderate(decision) {
    const updated = await adminService.moderateOpportunity(
      opportunityId,
      decision,
    );
    setOpportunity(updated);
    setMessage(`Opportunity status changed to ${updated.status}.`);
  }

  return (
    <main className="admin-page">
      <Link className="admin-back-link" to="/admin/opportunities">
        Back to opportunities
      </Link>
      {isLoading ? (
        <LoadingState message="Loading opportunity details..." />
      ) : error ? (
        <ErrorState title="Opportunity unavailable" message={error} />
      ) : (
        <>
          <header className="admin-page-heading">
            <p className="guest-eyebrow">OPPORTUNITY REVIEW</p>
            <h1>{opportunity.title}</h1>
            <p>
              {opportunity.type} · {opportunity.category?.name} ·{" "}
              {opportunity.organizationProfile?.name ||
                opportunity.organization ||
                "Unlinked organization"}
            </p>
          </header>
          {message && (
            <p className="admin-success-message" role="status">{message}</p>
          )}
          <div className="admin-detail-grid">
            <ContentCard className="admin-panel" title="Listing details">
              <dl className="admin-definition-list">
                <div><dt>Status</dt><dd>{opportunity.status}</dd></div>
                <div><dt>Deadline</dt><dd>{new Date(opportunity.deadline).toLocaleString()}</dd></div>
                <div className="admin-definition-wide">
                  <dt>Description</dt><dd>{opportunity.description}</dd>
                </div>
                <div className="admin-definition-wide">
                  <dt>Eligibility</dt><dd>{opportunity.eligibility}</dd>
                </div>
                <div>
                  <dt>Requirements</dt>
                  <dd>
                    {opportunity.requirements?.length ? (
                      <ul>{opportunity.requirements.map((item) => <li key={item}>{item}</li>)}</ul>
                    ) : "No requirements listed"}
                  </dd>
                </div>
                <div>
                  <dt>Benefits</dt>
                  <dd>
                    {opportunity.benefits?.length ? (
                      <ul>{opportunity.benefits.map((item) => <li key={item}>{item}</li>)}</ul>
                    ) : "No benefits listed"}
                  </dd>
                </div>
              </dl>
            </ContentCard>
            <ContentCard className="admin-panel" title="Moderation">
              <p className="admin-form-note">
                Moderation actions are recorded and preserve application history.
                Admins cannot edit organization listings or decide applications.
              </p>
              <AdminModerationControl
                onSubmit={moderate}
                status={opportunity.status}
              />
            </ContentCard>
          </div>
        </>
      )}
    </main>
  );
}

export default AdminOpportunityDetails;
