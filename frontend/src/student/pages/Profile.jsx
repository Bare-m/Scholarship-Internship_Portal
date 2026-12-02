import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import OpportunityCard from "../../guest/components/OpportunityCard";
import accountService from "../../services/accountService";
import useAuth from "../../hooks/useAuth";
import useFavorites from "../../hooks/useFavorites";
import ApplicationStatusBadge from "../components/ApplicationStatusBadge";
import "../styles/profile.css";
import "../styles/applications.css";
import "../../guest/styles/guest.css";

const personalFields = [
  { name: "fullName", label: "Full name", type: "text", required: true },
  { name: "phone", label: "Phone number", type: "tel" },
  { name: "dateOfBirth", label: "Date of birth", type: "date" },
  { name: "location", label: "Location", type: "text" },
];

const educationFields = [
  { name: "institution", label: "Institution", type: "text" },
  { name: "program", label: "Program / major", type: "text" },
  { name: "studyLevel", label: "Study level", type: "text" },
  { name: "graduationYear", label: "Expected graduation year", type: "number" },
  { name: "gpa", label: "GPA", type: "text" },
];

function formatDate(value) {
  if (!value) return "Not provided";
  return new Date(value).toLocaleDateString();
}

function getInitials(name) {
  return (
    name
      ?.split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U"
  );
}

function Profile() {
  const { user, establishSession } = useAuth();
  const { favorites, isLoading: favoritesLoading, error: favoritesError } =
    useFavorites();
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [draft, setDraft] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      accountService.getProfile(),
      accountService.getApplications(),
    ])
      .then(([loadedProfile, loadedApplications]) => {
        if (active) {
          setProfile(loadedProfile);
          setDraft(loadedProfile);
          setApplications(loadedApplications);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Unable to load your account information.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const recentApplications = useMemo(
    () => applications.slice(0, 3),
    [applications],
  );

  function updateField(event) {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
    setMessage("");
  }

  function cancelEditing() {
    setDraft(profile);
    setIsEditing(false);
    setError("");
    setMessage("");
  }

  async function saveProfile(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setIsSaving(true);
    try {
      const updates = {
        fullName: draft.fullName,
        phone: draft.phone ?? "",
        dateOfBirth: draft.dateOfBirth ?? "",
        location: draft.location ?? "",
        institution: draft.institution ?? "",
        program: draft.program ?? "",
        studyLevel: draft.studyLevel ?? "",
        graduationYear: draft.graduationYear
          ? Number(draft.graduationYear)
          : null,
        gpa: draft.gpa ?? "",
        bio: draft.bio ?? "",
      };
      const savedProfile = await accountService.updateProfile(updates);
      setProfile(savedProfile);
      setDraft(savedProfile);
      establishSession({ ...user, fullName: savedProfile.fullName });
      setIsEditing(false);
      setMessage("Profile updated.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to save your profile. Please retry.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <main className="guest-container guest-section">
        <LoadingState message="Loading your account..." />
      </main>
    );
  }

  if (error && !profile) {
    return (
      <main className="guest-container guest-section">
        <ErrorState title="Unable to load your account" message={error} />
      </main>
    );
  }

  return (
    <main className="guest-container guest-section account-page">
      <div className="guest-page-heading">
        <p className="guest-eyebrow">YOUR ACCOUNT</p>
        <h1>My Profile</h1>
        <p>Manage your personal information, favorites, and applications.</p>
      </div>

      <section className="account-profile-section" aria-labelledby="profile-info-heading">
        <div className="account-profile-summary">
          <div aria-hidden="true" className="account-profile-avatar">
            {profile.profilePictureUrl ? (
              <img src={profile.profilePictureUrl} alt="" />
            ) : (
              getInitials(profile.fullName)
            )}
          </div>
          <div>
            <h2 id="profile-info-heading">Profile information</h2>
            <p>{profile.fullName}</p>
            <p>{profile.email}</p>
          </div>
          <div className="account-profile-actions">
            <button
              className="guest-button guest-button--secondary"
              disabled
              title="Profile picture storage has not been configured."
              type="button"
            >
              Change profile picture
            </button>
            {!isEditing && (
              <button
                className="guest-button guest-button--secondary"
                onClick={() => setIsEditing(true)}
                type="button"
              >
                Edit profile
              </button>
            )}
          </div>
        </div>
        <p className="account-upload-note">
          Profile-picture uploads will be enabled after persistent file storage is selected.
        </p>

        {error && <p className="account-form-error" role="alert">{error}</p>}
        {message && <p className="account-form-success" role="status">{message}</p>}

        {isEditing ? (
          <form className="profile-form" onSubmit={saveProfile}>
            <section className="profile-section" aria-labelledby="personal-heading">
              <div className="profile-section-heading">
                <h3 id="personal-heading">Personal information</h3>
                <p>Update your contact and account details.</p>
              </div>
              <div className="profile-fields">
                {personalFields.map((field) => (
                  <label className="profile-field" htmlFor={field.name} key={field.name}>
                    <span>{field.label}{field.required && <span aria-hidden="true"> *</span>}</span>
                    <input
                      autoComplete={field.name === "fullName" ? "name" : undefined}
                      id={field.name}
                      maxLength={field.name === "fullName" ? 150 : undefined}
                      name={field.name}
                      onChange={updateField}
                      required={field.required}
                      type={field.type}
                      value={draft[field.name] ?? ""}
                    />
                  </label>
                ))}
                <label className="profile-field" htmlFor="account-email">
                  <span>Email address</span>
                  <input id="account-email" readOnly value={profile.email} />
                </label>
              </div>
            </section>
            <section className="profile-section" aria-labelledby="education-heading">
              <div className="profile-section-heading">
                <h3 id="education-heading">Education information</h3>
                <p>Keep your academic background up to date.</p>
              </div>
              <div className="profile-fields">
                {educationFields.map((field) => (
                  <label className="profile-field" htmlFor={field.name} key={field.name}>
                    <span>{field.label}</span>
                    <input
                      id={field.name}
                      max={field.name === "graduationYear" ? 2150 : undefined}
                      min={field.name === "graduationYear" ? 1900 : undefined}
                      name={field.name}
                      onChange={updateField}
                      type={field.type}
                      value={draft[field.name] ?? ""}
                    />
                  </label>
                ))}
                <label className="profile-field profile-field-wide" htmlFor="bio">
                  <span>About you</span>
                  <textarea
                    id="bio"
                    maxLength={5000}
                    name="bio"
                    onChange={updateField}
                    rows="4"
                    value={draft.bio ?? ""}
                  />
                </label>
              </div>
            </section>
            <div className="profile-form-actions">
              <button
                className="guest-button guest-button--secondary"
                onClick={cancelEditing}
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
          </form>
        ) : (
          <dl className="account-profile-details">
            <div><dt>Account type</dt><dd>{profile.role}</dd></div>
            <div><dt>Account status</dt><dd>{profile.status}</dd></div>
            <div><dt>Phone</dt><dd>{profile.phone || "Not provided"}</dd></div>
            <div><dt>Location</dt><dd>{profile.location || "Not provided"}</dd></div>
            <div><dt>Institution</dt><dd>{profile.institution || "Not provided"}</dd></div>
            <div><dt>Program</dt><dd>{profile.program || "Not provided"}</dd></div>
            <div><dt>Study level</dt><dd>{profile.studyLevel || "Not provided"}</dd></div>
            <div><dt>Graduation year</dt><dd>{profile.graduationYear || "Not provided"}</dd></div>
            <div><dt>GPA</dt><dd>{profile.gpa || "Not provided"}</dd></div>
            <div><dt>Member since</dt><dd>{formatDate(profile.createdAt)}</dd></div>
            {profile.bio && <div className="account-profile-bio"><dt>About you</dt><dd>{profile.bio}</dd></div>}
          </dl>
        )}
      </section>

      <section className="account-section" aria-labelledby="my-favorites-heading">
        <div className="account-section-heading">
          <div>
            <p className="guest-eyebrow">SAVED OPPORTUNITIES</p>
            <h2 id="my-favorites-heading">My Favorites</h2>
          </div>
          <Link className="guest-text-link" to="/favorites">View all favorites</Link>
        </div>
        {favoritesError ? (
          <ErrorState title="Unable to load favorites" message={favoritesError} />
        ) : favoritesLoading ? (
          <LoadingState message="Loading your favorites..." />
        ) : favorites.length ? (
          <div className="guest-opportunity-grid">
            {favorites.slice(0, 3).map(({ opportunity }) => (
              <OpportunityCard
                key={opportunity.id}
                opportunity={opportunity}
                variant="profile"
              />
            ))}
          </div>
        ) : (
          <EmptyState title="No favorites yet">
            <Link className="guest-text-link" to="/opportunities">Browse opportunities</Link>
          </EmptyState>
        )}
      </section>

      <section className="account-section" aria-labelledby="application-history-heading">
        <div className="account-section-heading">
          <div>
            <p className="guest-eyebrow">YOUR SUBMISSIONS</p>
            <h2 id="application-history-heading">Application History</h2>
          </div>
          <Link className="guest-text-link" to="/applications">View all applications</Link>
        </div>
        {recentApplications.length ? (
          <div className="application-history-list">
            {recentApplications.map((application) => (
              <article className="application-history-card" key={application.id}>
                <div className="application-history-content">
                  <div className="application-history-heading">
                    <h3>{application.opportunity?.title || "Opportunity unavailable"}</h3>
                    <ApplicationStatusBadge status={application.status} />
                  </div>
                  <p>{application.opportunity?.type || "Opportunity"} · {application.opportunity?.organization || "Details unavailable"}</p>
                  <span>Submitted: {formatDate(application.submittedAt)}</span>
                </div>
                <Link
                  className="guest-button guest-button--secondary"
                  to={`/applications/${application.id}`}
                >
                  View details
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="No applications yet">
            <Link className="guest-text-link" to="/opportunities">Browse opportunities</Link>
          </EmptyState>
        )}
      </section>
    </main>
  );
}

export default Profile;
