import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import ContentCard from "../../components/ContentCard";
import guestService from "../../guest/services/guestService";
import accountService from "../../services/accountService";
import "../styles/applications.css";
import "../styles/profile.css";
import "../../guest/styles/guest.css";

function ApplicationSubmit() {
  const { id: opportunityId } = useParams();
  const navigate = useNavigate();
  const [opportunity, setOpportunity] = useState(null);
  const [existingApplication, setExistingApplication] = useState(null);
  const [personalStatement, setPersonalStatement] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      guestService.getOpportunity(opportunityId),
      accountService.getApplications(),
    ])
      .then(([loadedOpportunity, applications]) => {
        if (!active) return;
        setOpportunity(loadedOpportunity);
        setExistingApplication(
          applications.find((item) => item.opportunityId === opportunityId) ||
            null,
        );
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

  async function submit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const application = await accountService.submitApplication({
        opportunityId,
        personalStatement,
      });
      navigate(`/applications/${application.id}`);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to submit your application.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <main className="guest-container guest-section">
        <LoadingState message="Preparing your application..." />
      </main>
    );
  }

  if (error && !opportunity) {
    return (
      <main className="guest-container guest-section">
        <ErrorState title="Opportunity unavailable" message={error} />
        <Link className="guest-text-link" to="/opportunities">Browse opportunities</Link>
      </main>
    );
  }

  if (existingApplication) {
    return (
      <main className="guest-container guest-section application-page">
        <div className="guest-page-heading">
          <p className="guest-eyebrow">APPLICATION</p>
          <h1>You already applied</h1>
          <p>{opportunity.title}</p>
        </div>
        <p className="application-notice">
          Each account can submit one application per opportunity.
        </p>
        <Link
          className="guest-button guest-button--primary"
          to={`/applications/${existingApplication.id}`}
        >
          View application
        </Link>
      </main>
    );
  }

  return (
    <main className="guest-container guest-section application-page">
      <Link className="guest-text-link" to={`/opportunities/${opportunity.id}`}>
        ← Opportunity details
      </Link>
      <div className="guest-page-heading">
        <p className="guest-eyebrow">NEW APPLICATION</p>
        <h1>{opportunity.title}</h1>
        <p>{opportunity.organization}</p>
      </div>
      <ContentCard
        className="application-card"
        title="Application form"
        titleLevel={2}
      >
        <p className="application-help">
          Complete your personal statement. Your application is saved when you submit it.
        </p>
        {error && <p className="account-form-error" role="alert">{error}</p>}
        <form className="application-form" onSubmit={submit}>
          <label className="profile-field" htmlFor="personal-statement">
            <span>Personal statement <span aria-hidden="true">*</span></span>
            <textarea
              id="personal-statement"
              maxLength={10000}
              onChange={(event) => setPersonalStatement(event.target.value)}
              required
              rows="8"
              value={personalStatement}
            />
          </label>
          <button
            className="guest-button guest-button--primary"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Submitting..." : "Submit application"}
          </button>
        </form>
      </ContentCard>
    </main>
  );
}

export default ApplicationSubmit;
