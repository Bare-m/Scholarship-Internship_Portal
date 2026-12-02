import { useState } from "react";

function AdminStatusControl({ status, onSubmit, label = "account" }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const nextStatus = status === "active" ? "suspended" : "active";
  const action = nextStatus === "suspended" ? "Suspend" : "Reactivate";

  async function submit(event) {
    event.preventDefault();
    if (!reason.trim()) {
      setError("Enter a reason for this status change.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    try {
      await onSubmit({ status: nextStatus, reason: reason.trim() });
      setReason("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          `Unable to ${action.toLowerCase()} this ${label}.`,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <details className="admin-action-details">
      <summary className="guest-button guest-button--secondary">
        {action} {label}
      </summary>
      <form className="admin-action-form" onSubmit={submit}>
        <label>
          Reason
          <textarea
            maxLength={5000}
            onChange={(event) => setReason(event.target.value)}
            required
            rows={3}
            value={reason}
          />
        </label>
        {error && <p className="admin-inline-error" role="alert">{error}</p>}
        <button
          className="guest-button guest-button--primary"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Saving..." : `${action} ${label}`}
        </button>
      </form>
    </details>
  );
}

export default AdminStatusControl;
