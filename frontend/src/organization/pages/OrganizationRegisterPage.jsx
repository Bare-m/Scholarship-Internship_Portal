import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import ContentCard from "../../components/ContentCard";
import useAuth from "../../hooks/useAuth";
import "../styles/organization.css";
import "../../guest/styles/auth.css";

function OrganizationRegisterPage() {
  const { user, registerOrganization } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    fullName: "",
    email: "",
    password: "",
    organizationName: "",
    contactEmail: "",
    contactPhone: "",
    website: "",
    logoUrl: "",
    description: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    return (
      <Navigate
        to={user.role === "organization" ? "/organization/dashboard" : "/"}
        replace
      />
    );
  }

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (
      [...values.password].length < 8 ||
      new TextEncoder().encode(values.password).length > 72
    ) {
      setError("Password must be at least 8 characters and no more than 72 UTF-8 bytes.");
      return;
    }

    setIsSubmitting(true);
    try {
      await registerOrganization({
        ...values,
        contactEmail: values.contactEmail || values.email,
        website: values.website || undefined,
        logoUrl: values.logoUrl || undefined,
      });
      navigate("/login", {
        replace: true,
        state: { registered: true, email: values.email.trim() },
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to create the organization account. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page organization-register-page">
      <ContentCard
        bodyClassName="auth-card-body"
        className="auth-card organization-register-card"
        title="Create an organization account"
        titleLevel={1}
      >
        <p className="guest-eyebrow">JOIN SCHOLARPORTAL</p>
        <p className="organization-form-intro">
          Register your organization to publish and manage scholarship and
          internship opportunities.
        </p>
        {error && (
          <p className="auth-message auth-message--error" role="alert">
            {error}
          </p>
        )}
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="organization-contact-name">Account contact name</label>
          <input
            autoComplete="name"
            id="organization-contact-name"
            maxLength={150}
            name="fullName"
            onChange={updateField}
            required
            value={values.fullName}
          />
          <label htmlFor="organization-account-email">Account email</label>
          <input
            autoComplete="email"
            id="organization-account-email"
            maxLength={255}
            name="email"
            onChange={updateField}
            required
            type="email"
            value={values.email}
          />
          <label htmlFor="organization-password">Password</label>
          <input
            autoComplete="new-password"
            id="organization-password"
            minLength={8}
            name="password"
            onChange={updateField}
            required
            type="password"
            value={values.password}
          />
          <label htmlFor="organization-name">Organization name</label>
          <input
            id="organization-name"
            maxLength={255}
            name="organizationName"
            onChange={updateField}
            required
            value={values.organizationName}
          />
          <label htmlFor="organization-contact-email">Public contact email</label>
          <input
            id="organization-contact-email"
            maxLength={255}
            name="contactEmail"
            onChange={updateField}
            type="email"
            value={values.contactEmail}
          />
          <label htmlFor="organization-phone">Contact phone</label>
          <input
            autoComplete="tel"
            id="organization-phone"
            maxLength={40}
            name="contactPhone"
            onChange={updateField}
            type="tel"
            value={values.contactPhone}
          />
          <label htmlFor="organization-website">Website (HTTPS)</label>
          <input
            id="organization-website"
            maxLength={2048}
            name="website"
            onChange={updateField}
            placeholder="https://example.org"
            type="url"
            value={values.website}
          />
          <label htmlFor="organization-logo">Logo URL (HTTPS)</label>
          <input
            id="organization-logo"
            maxLength={2048}
            name="logoUrl"
            onChange={updateField}
            placeholder="https://example.org/logo.png"
            type="url"
            value={values.logoUrl}
          />
          <label htmlFor="organization-description">About the organization</label>
          <textarea
            id="organization-description"
            maxLength={10000}
            name="description"
            onChange={updateField}
            rows={4}
            value={values.description}
          />
          <p className="auth-help">
            Logo and website links must use HTTPS. You can update these details
            later from your organization profile.
          </p>
          <button
            className="guest-button guest-button--primary"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Creating account..." : "Create organization account"}
          </button>
        </form>
        <p className="auth-alternate">
          Need a student account? <Link to="/register">Register as a student</Link>
          {" "}· Already registered? <Link to="/login">Sign in</Link>
        </p>
      </ContentCard>
    </main>
  );
}

export default OrganizationRegisterPage;
