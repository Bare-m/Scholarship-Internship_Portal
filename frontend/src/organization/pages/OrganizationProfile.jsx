import { useEffect, useState } from "react";
import ContentCard from "../../components/ContentCard";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import organizationService from "../services/organizationService";
import OrganizationPageNav from "../components/OrganizationPageNav";
import "../styles/organization.css";

const editableFields = [
  { name: "name", label: "Organization name", type: "text", required: true },
  { name: "contactEmail", label: "Public contact email", type: "email" },
  { name: "contactPhone", label: "Contact phone", type: "tel" },
  { name: "website", label: "Website (HTTPS)", type: "url" },
  { name: "logoUrl", label: "Logo URL (HTTPS)", type: "url" },
];

function OrganizationProfile() {
  const [profile, setProfile] = useState(null);
  const [draft, setDraft] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    organizationService
      .getProfile()
      .then((result) => {
        if (active) {
          setProfile(result);
          setDraft(result);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load your organization profile.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [retry]);

  function updateField(event) {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
    setMessage("");
  }

  async function saveProfile(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSaving(true);
    try {
      const updates = Object.fromEntries(
        editableFields.map(({ name }) => [name, draft[name] || ""]),
      );
      updates.description = draft.description || "";
      const saved = await organizationService.updateProfile(updates);
      setProfile(saved);
      setDraft(saved);
      setIsEditing(false);
      setMessage("Organization profile updated.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to save the organization profile.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  function cancelEdit() {
    setDraft(profile);
    setIsEditing(false);
    setError("");
    setMessage("");
  }

  return (
    <main className="guest-container guest-section organization-page">
      <header className="guest-page-heading">
        <p className="guest-eyebrow">ORGANIZATION ACCOUNT</p>
        <h1>Organization Profile</h1>
        <p>Keep your organization’s public contact and description current.</p>
      </header>
      <OrganizationPageNav />
      {isLoading ? (
        <LoadingState message="Loading organization profile..." />
      ) : error && !profile ? (
        <>
          <ErrorState title="Profile unavailable" message={error} />
          <button
            className="guest-button guest-button--secondary"
            onClick={() => {
              setIsLoading(true);
              setRetry((current) => current + 1);
            }}
            type="button"
          >
            Try again
          </button>
        </>
      ) : (
        <ContentCard
          actions={
            !isEditing && (
              <button
                className="guest-button guest-button--secondary"
                onClick={() => setIsEditing(true)}
                type="button"
              >
                Edit profile
              </button>
            )
          }
          className="organization-panel"
          title={profile.name}
          titleLevel={1}
        >
          {error && (
            <p className="organization-message organization-message--error" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p className="organization-message organization-message--success" role="status">
              {message}
            </p>
          )}
          <div className="organization-profile-summary">
            {profile.logoUrl ? (
              <img src={profile.logoUrl} alt={`${profile.name} logo`} />
            ) : (
              <span aria-hidden="true">
                {profile.name
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")
                  .toUpperCase()}
              </span>
            )}
            <div>
              <h2>{profile.name}</h2>
              <p>{profile.accountEmail}</p>
              <p>Account status: {profile.accountStatus}</p>
            </div>
          </div>
          {isEditing ? (
            <form className="organization-form" onSubmit={saveProfile}>
              {editableFields.map(({ name, label, type, required }) => (
                <label key={name}>
                  {label}
                  <input
                    autoComplete={name === "contactEmail" ? "email" : undefined}
                    maxLength={name === "name" ? 255 : name === "contactPhone" ? 40 : 2048}
                    name={name}
                    onChange={updateField}
                    required={required}
                    type={type}
                    value={draft?.[name] || ""}
                  />
                </label>
              ))}
              <label className="organization-form-wide">
                Description
                <textarea
                  maxLength={10000}
                  name="description"
                  onChange={updateField}
                  rows={5}
                  value={draft?.description || ""}
                />
              </label>
              <div className="organization-form-actions organization-form-wide">
                <button
                  className="guest-button guest-button--secondary"
                  onClick={cancelEdit}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="guest-button guest-button--primary"
                  disabled={isSaving}
                  type="submit"
                >
                  {isSaving ? "Saving..." : "Save profile"}
                </button>
              </div>
              <p className="organization-form-note organization-form-wide">
                Profile images are currently provided through a secure HTTPS URL;
                file uploads require a storage service.
              </p>
            </form>
          ) : (
            <div className="organization-profile-details">
              <p>{profile.description || "No organization description provided."}</p>
              <dl className="organization-definition-list">
                <div><dt>Contact email</dt><dd>{profile.contactEmail || "Not provided"}</dd></div>
                <div><dt>Contact phone</dt><dd>{profile.contactPhone || "Not provided"}</dd></div>
                <div>
                  <dt>Website</dt>
                  <dd>
                    {profile.website ? (
                      <a href={profile.website} rel="noreferrer" target="_blank">
                        {profile.website}
                      </a>
                    ) : "Not provided"}
                  </dd>
                </div>
                <div><dt>Account contact</dt><dd>{profile.accountContactName}</dd></div>
              </dl>
            </div>
          )}
        </ContentCard>
      )}
    </main>
  );
}

export default OrganizationProfile;
