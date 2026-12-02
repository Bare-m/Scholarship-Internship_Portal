import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useStudentDemo } from "../context/useStudentDemo";
import "../styles/applications.css";
import "../styles/profile.css";

function ApplicationSubmit() {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const { applications, opportunities, updateApplicationDraft, submitApplication } =
    useStudentDemo();
  const application = applications.find((item) => item.id === applicationId);
  const opportunity = opportunities.find(
    (item) => item.id === application?.opportunityId,
  );
  const [personalStatement, setPersonalStatement] = useState(
    application?.personalStatement || "",
  );
  const [message, setMessage] = useState("");

  if (!application) {
    return (
      <section className="student-page application-page">
        <h1>Application not found</h1>
        <p>This demo application is unavailable.</p>
        <Link className="student-primary-button" to="/student/opportunities">
          Browse opportunities
        </Link>
      </section>
    );
  }

  if (application.status !== "draft") {
    return (
      <section className="student-page application-page">
        <div className="student-page-heading">
          <div>
            <span className="eyebrow">APPLICATION</span>
            <h1>Application submitted</h1>
          </div>
          <span className="student-demo-tag">Demo mode</span>
        </div>
        <div className="application-notice">
          Submitted applications cannot be edited or resubmitted.
        </div>
        <Link
          className="student-primary-button"
          to={`/student/applications/${application.id}`}
        >
          View application
        </Link>
      </section>
    );
  }

  function saveDraft(event) {
    event.preventDefault();
    const result = updateApplicationDraft(application.id, personalStatement);
    setMessage(result.message);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const result = submitApplication(application.id, personalStatement);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    navigate(`/student/applications/${application.id}`);
  }

  return (
    <section className="student-page application-page">
      <div className="student-page-heading">
        <div>
          <span className="eyebrow">APPLICATION DRAFT</span>
          <h1>{opportunity?.title || "Opportunity application"}</h1>
          <p>{opportunity?.organization || "Opportunity details unavailable"}</p>
        </div>
        <span className="student-demo-tag">Demo mode</span>
      </div>

      <div className="application-card">
        <p className="application-help">
          Add your statement, manage supporting documents, then submit. Submission
          locks the application against further edits.
        </p>
        <form className="application-form" onSubmit={handleSubmit}>
          <label className="profile-field" htmlFor="personal-statement">
            <span>Personal statement <span aria-hidden="true">*</span></span>
            <textarea
              id="personal-statement"
              onChange={(event) => {
                setPersonalStatement(event.target.value);
                setMessage("");
              }}
              required
              rows="8"
              value={personalStatement}
            />
          </label>

          <Link
            className="application-documents-link"
            to={`/student/applications/${application.id}/documents`}
          >
            Manage application documents
          </Link>

          <div className="application-form-actions">
            <p aria-live="polite" className="application-message">{message}</p>
            <div className="application-action-buttons">
              <button
                className="opportunity-secondary-button"
                onClick={saveDraft}
                type="button"
              >
                Save draft
              </button>
              <button className="student-primary-button" type="submit">
                Submit application
              </button>
            </div>
          </div>
        </form>
      </div>
      <p className="application-demo-note">
        Draft and submission changes are kept in this demo session only.
      </p>
    </section>
  );
}

export default ApplicationSubmit;
