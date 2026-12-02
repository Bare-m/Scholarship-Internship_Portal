import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useStudentDemo } from "../context/useStudentDemo";
import "../styles/applications.css";

function formatFileSize(size) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function ApplicationDocuments() {
  const { applicationId } = useParams();
  const { applications, documents, addDocument, removeDocument } = useStudentDemo();
  const application = applications.find((item) => item.id === applicationId);
  const [message, setMessage] = useState("");
  const applicationDocuments = documents[applicationId] || [];
  const isDraft = application?.status === "draft";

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

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    const result = addDocument(applicationId, file);
    setMessage(result.message);
    event.target.value = "";
  }

  function handleRemove(documentId) {
    const result = removeDocument(applicationId, documentId);
    setMessage(result.message);
  }

  return (
    <section className="student-page application-page">
      <div className="student-page-heading">
        <div>
          <span className="eyebrow">SUPPORTING FILES</span>
          <h1>Application documents</h1>
          <p>Files for this application are demo metadata only; no file is uploaded.</p>
        </div>
        <span className="student-demo-tag">Demo mode</span>
      </div>

      {!isDraft && (
        <div className="application-notice">
          This application has been submitted. Its documents are read-only.
        </div>
      )}

      {isDraft && (
        <label className="document-upload-control" htmlFor="application-document">
          <span>Add a document</span>
          <input
            id="application-document"
            onChange={handleFileChange}
            type="file"
          />
        </label>
      )}

      <p aria-live="polite" className="application-message">{message}</p>
      {applicationDocuments.length > 0 ? (
        <ul className="application-document-list">
          {applicationDocuments.map((document) => (
            <li className="application-document-item" key={document.id}>
              <div>
                <strong>{document.name}</strong>
                <span>{formatFileSize(document.size)}</span>
              </div>
              {isDraft && (
                <button
                  aria-label={`Remove ${document.name}`}
                  className="bookmark-remove-button"
                  onClick={() => handleRemove(document.id)}
                  type="button"
                >
                  Remove
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="application-empty-documents">
          <h2>No documents added</h2>
          <p>{isDraft ? "Choose a file above to add it to this draft." : "No files are attached to this application."}</p>
        </div>
      )}

      <div className="application-back-links">
        {isDraft ? (
          <Link to={`/student/applications/${application.id}/edit`}>
            Back to application draft
          </Link>
        ) : (
          <Link to={`/student/applications/${application.id}`}>
            Back to application details
          </Link>
        )}
      </div>
    </section>
  );
}

export default ApplicationDocuments;
