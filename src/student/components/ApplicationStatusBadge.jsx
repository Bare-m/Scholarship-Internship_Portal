function ApplicationStatusBadge({ status }) {
  const labels = {
    draft: "Draft",
    submitted: "Submitted",
    under_review: "Under review",
    approved: "Approved",
    rejected: "Rejected",
    withdrawn: "Withdrawn",
  };

  return (
    <span className={`application-status application-status-${status}`}>
      {labels[status] || "Status unavailable"}
    </span>
  );
}

export default ApplicationStatusBadge;
