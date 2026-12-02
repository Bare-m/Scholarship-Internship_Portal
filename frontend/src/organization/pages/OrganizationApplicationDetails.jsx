import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ContentCard from "../../components/ContentCard";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import organizationService from "../services/organizationService";
import OrganizationPageNav from "../components/OrganizationPageNav";
import "../styles/organization.css";

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : "Not provided";
}

function OrganizationApplicationDetails() {
  const { applicationId } = useParams();
  const [application, setApplication] = useState(null);
  const [decisionReason, setDecisionReason] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    organizationService
      .getApplication(applicationId)
      .then((result) => {
        if (active) setApplication(result);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load this application.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applicationId]);

  async function updateStatus(status) {
    setError("");
    setIsSaving(true);
    try {
      const updated = await organizationService.updateApplicationStatus(
        applicationId,
        status === "rejected"
          ? { status, decisionReason: decisionReason.trim() }
          : { status },
      );
      setApplication(updated);
      setDecisionReason("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to update the application status.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <main className="guest-container guest-section organization-page">
        <LoadingState message="Loading application..." />
      </main>
    );
  }
  if (error && !application) {
    return (
      <main className="guest-container guest-section organization-page">
        <ErrorState title="Application unavailable" message={error} />
      </main>
    );
  }

  const applicant = application?.user || {};
  const opportunity = application?.opportunity || {};

  return (
    <main className="guest-container guest-section organization-page">
      <header className="guest-page-heading">
        <p className="guest-eyebrow">APPLICATION REVIEW</p>
        <h1>{applicant.fullName || "Applicant"}</h1>
        <p>
          {opportunity.title || "Opportunity"} · Submitted{" "}
          {formatDate(application?.submittedAt)}
        </p>
      </header>
      <OrganizationPageNav />
      {error && (
        <p className="organization-message organization-message--error" role="alert">
          {error}
        </p>
      )}
      <div className="organization-detail-grid">
        <ContentCard className="organization-panel" title="Applicant information">
          <dl className="organization-definition-list">
            <div><dt>Email</dt><dd><a href={`mailto:${applicant.email}`}>{applicant.email || "Not provided"}</a></dd></div>
            <div><dt>Phone</dt><dd>{applicant.phone || "Not provided"}</dd></div>
            <div><dt>Institution</dt><dd>{applicant.institution || "Not provided"}</dd></div>
            <div><dt>Program</dt><dd>{applicant.program || "Not provided"}</dd></div>
            <div><dt>Study level</dt><dd>{applicant.studyLevel || "Not provided"}</dd></div>
            <div><dt>Graduation year</dt><dd>{applicant.graduationYear || "Not provided"}</dd></div>
            <div><dt>GPA</dt><dd>{applicant.gpa || "Not provided"}</dd></div>
          </dl>
        </ContentCard>
        <ContentCard className="organization-panel" title="Application details">
          <p className="organization-detail-label">Personal statement</p>
          <p className="organization-statement">
            {application?.personalStatement || "No personal statement provided."}
          </p>
          <div className="organization-application-meta">
            <span className={`organization-status organization-status--${application?.status}`}>
              {application?.status?.replaceAll("_", " ")}
            </span>
            <span>Submitted {formatDate(application?.submittedAt)}</span>
          </div>
          {application?.decisionReason && (
            <div className="organization-rejection-reason">
              <strong>Decision reason</strong>
              <p>{application.decisionReason}</p>
            </div>
          )}
          <p className="organization-form-note">
            Document uploads are not currently collected by the application form.
          </p>
        </ContentCard>
      </div>
      {application?.status === "submitted" && (
        <ContentCard className="organization-panel" title="Review application">
          <p>Move this application into review before making a decision.</p>
          <div className="organization-form-actions">
            <button
              className="guest-button guest-button--primary"
              disabled={isSaving}
              onClick={() => updateStatus("under_review")}
              type="button"
            >
              Mark under review
            </button>
          </div>
        </ContentCard>
      )}
      {application?.status === "under_review" && (
        <ContentCard className="organization-panel" title="Record a decision">
          <label className="organization-reason-field">
            Rejection reason (required when rejecting)
            <textarea
              maxLength={5000}
              onChange={(event) => setDecisionReason(event.target.value)}
              rows={4}
              value={decisionReason}
            />
          </label>
          <div className="organization-form-actions">
            <button
              className="guest-button guest-button--secondary"
              disabled={isSaving || !decisionReason.trim()}
              onClick={() => updateStatus("rejected")}
              type="button"
            >
              Reject with reason
            </button>
            <button
              className="guest-button guest-button--primary"
              disabled={isSaving}
              onClick={() => updateStatus("approved")}
              type="button"
            >
              Approve
            </button>
          </div>
        </ContentCard>
      )}
      <Link
        className="guest-text-link organization-back-link"
        to="/organization/applications"
      >
        Back to applications
      </Link>
    </main>
  );
}

export default OrganizationApplicationDetails;
