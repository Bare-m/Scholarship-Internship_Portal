import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import ContentCard from "../../components/ContentCard";
import accountService from "../../services/accountService";
import ApplicationStatusBadge from "../components/ApplicationStatusBadge";
import "../styles/applications.css";
import "../../guest/styles/guest.css";

function ApplicationDetails() {
  const { applicationId } = useParams();
  const [application, setApplication] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    accountService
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

  async function withdraw() {
    setError("");
    setMessage("");
    setIsWithdrawing(true);
    try {
      const updated = await accountService.withdrawApplication(applicationId);
      setApplication(updated);
      setMessage("Application withdrawn.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to withdraw this application.",
      );
    } finally {
      setIsWithdrawing(false);
    }
  }

  if (isLoading) {
    return (
      <main className="guest-container guest-section">
        <LoadingState message="Loading application..." />
      </main>
    );
  }

  if (error && !application) {
    return (
      <main className="guest-container guest-section">
        <ErrorState title="Application unavailable" message={error} />
        <Link className="guest-text-link" to="/applications">Back to history</Link>
      </main>
    );
  }

  return (
    <main className="guest-container guest-section application-page">
      <Link className="guest-text-link" to="/applications">← Application history</Link>
      <div className="guest-page-heading">
        <p className="guest-eyebrow">APPLICATION DETAILS</p>
        <h1>{application.opportunity?.title || "Opportunity unavailable"}</h1>
        <p>{application.opportunity?.organization || "Details unavailable"}</p>
      </div>
      <ContentCard
        actions={<ApplicationStatusBadge status={application.status} />}
        className="application-card application-detail-card"
        title="Application status"
        titleLevel={2}
      >
        <dl className="application-metadata">
          <div>
            <dt>Opportunity type</dt>
            <dd>{application.opportunity?.type || "Unavailable"}</dd>
          </div>
          <div>
            <dt>Submitted</dt>
            <dd>{new Date(application.submittedAt).toLocaleString()}</dd>
          </div>
        </dl>
        <section className="application-statement">
          <h2>Personal statement</h2>
          <p>{application.personalStatement}</p>
        </section>
        {application.status === "rejected" && application.decisionReason && (
          <section className="application-statement">
            <h2>Organization decision</h2>
            <p>{application.decisionReason}</p>
          </section>
        )}
      </ContentCard>
      {error && <p className="account-form-error" role="alert">{error}</p>}
      {message && <p className="account-form-success" role="status">{message}</p>}
      <div className="application-detail-actions">
        {application.status === "submitted" && (
          <button
            className="guest-button guest-button--secondary"
            disabled={isWithdrawing}
            onClick={withdraw}
            type="button"
          >
            {isWithdrawing ? "Withdrawing..." : "Withdraw application"}
          </button>
        )}
      </div>
    </main>
  );
}

export default ApplicationDetails;
