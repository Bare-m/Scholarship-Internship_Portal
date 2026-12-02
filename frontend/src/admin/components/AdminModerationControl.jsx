import { useState } from "react";

function AdminModerationControl({ status, onSubmit }) {
  const [targetStatus, setTargetStatus] = useState("closed");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (!reason.trim()) {
      setError("Enter a moderation reason.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    try {
      await onSubmit({ status: targetStatus, reason: reason.trim() });
      setReason("");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to apply this moderation action.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (status === "archived") {
    return <p className="admin-form-note">This opportunity is already archived.</p>;
  }

  return (
    <form className="admin-action-form" onSubmit={submit}>
      <label>
        Moderation action
        <select
          onChange={(event) => setTargetStatus(event.target.value)}
          value={targetStatus}
        >
          <option value="closed">Close opportunity</option>
          <option value="archived">Archive opportunity</option>
        </select>
      </label>
      <label>
        Reason
        <textarea
          maxLength={5000}
          onChange={(event) => setReason(event.target.value)}
          required
          rows={4}
          value={reason}
        />
      </label>
      {error && <p className="admin-inline-error" role="alert">{error}</p>}
      <button
        className="guest-button guest-button--primary"
        disabled={isSubmitting || targetStatus === status}
        type="submit"
      >
        {isSubmitting ? "Saving..." : "Record moderation action"}
      </button>
    </form>
  );
}

export default AdminModerationControl;
