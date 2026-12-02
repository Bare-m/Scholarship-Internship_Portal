import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import ApplicationStatusBadge from "../components/ApplicationStatusBadge";
import { useStudentDemo } from "../context/useStudentDemo";
import "../styles/applications.css";

function formatDate(value) {
  if (!value) return "Not submitted";
  return new Date(value).toLocaleString();
}

function ApplicationDetails() {
  const { applicationId } = useParams();
  const { applications, opportunities, documents, withdrawApplication } =
    useStudentDemo();
  const application = applications.find((item) => item.id === applicationId);
  const opportunity = opportunities.find(
    (item) => item.id === application?.opportunityId,
  );
  const [message, setMessage] = useState("");
  const applicationDocuments = documents[applicationId] || [];

  if (!application) {
    return (
      <section className="student-page application-page">
        <h1>Application not found</h1>
        <Link className="student-primary-button" to="/student/applications">
          View applications
        </Link>
      </section>
    );
  }

  function handleWithdraw() {
    const result = withdrawApplication(application.id);
    setMessage(result.message);
  }

  if (application.status === "draft") {
    return (
      <section className="student-page application-page">
        <h1>This application is still a draft</h1>
        <p>Complete and submit it before viewing a submission record.</p>
        <Link
          className="student-primary-button"
          to={`/student/applications/${application.id}/edit`}
        >
          Continue application
        </Link>
      </section>
    );
  }

  return (
    <section className="student-page application-page">
      <div className="student-page-heading">
        <div>
          <span className="eyebrow">APPLICATION DETAILS</span>
          <h1>{opportunity?.title || "Opportunity unavailable"}</h1>
          <p>{opportunity?.organization || "Details unavailable"}</p>
        </div>
        <ApplicationStatusBadge status={application.status} />
      </div>

      <div className="application-card application-detail-card">
        <dl className="application-metadata">
          <div>
            <dt>Submitted</dt>
            <dd>{formatDate(application.submittedAt)}</dd>
          </div>
          <div>
            <dt>Opportunity type</dt>
            <dd>{opportunity?.type || "Unavailable"}</dd>
          </div>
        </dl>
        <section className="application-statement">
          <h2>Personal statement</h2>
          <p>{application.personalStatement}</p>
        </section>
        <section className="application-attached-documents">
          <div className="application-history-heading">
            <h2>Attached documents</h2>
            <Link to={`/student/applications/${application.id}/documents`}>
              View documents
            </Link>
          </div>
          {applicationDocuments.length ? (
            <ul>
              {applicationDocuments.map((document) => (
                <li key={document.id}>{document.name}</li>
              ))}
            </ul>
          ) : (
            <p>No documents attached.</p>
          )}
        </section>
      </div>

      <div className="application-detail-actions">
        <p aria-live="polite" className="application-message">{message}</p>
        {application.status === "submitted" && (
          <button
            className="bookmark-remove-button"
            onClick={handleWithdraw}
            type="button"
          >
            Withdraw application
          </button>
        )}
        <Link to="/student/applications">Back to application history</Link>
      </div>
      <p className="application-demo-note">
        Statuses are controlled by the demo data; students cannot directly change them.
      </p>
    </section>
  );
}

export default ApplicationDetails;
