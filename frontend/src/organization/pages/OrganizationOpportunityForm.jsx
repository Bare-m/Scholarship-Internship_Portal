import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ContentCard from "../../components/ContentCard";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import guestService from "../../guest/services/guestService";
import organizationService from "../services/organizationService";
import OrganizationPageNav from "../components/OrganizationPageNav";
import "../styles/organization.css";

const blankOpportunity = {
  title: "",
  type: "scholarship",
  categoryId: "",
  description: "",
  eligibility: "",
  requirements: "",
  benefits: "",
  deadline: "",
};

function toDateTimeLocal(value) {
  if (!value) return "";
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

function OrganizationOpportunityForm() {
  const { opportunityId } = useParams();
  const navigate = useNavigate();
  const [values, setValues] = useState(blankOpportunity);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(Boolean(opportunityId));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const requests = [guestService.getCategories()];
    if (opportunityId) requests.push(organizationService.getOpportunity(opportunityId));
    Promise.all(requests)
      .then(([availableCategories, opportunity]) => {
        if (!active) return;
        setCategories(availableCategories);
        if (opportunity) {
          setValues({
            title: opportunity.title,
            type: opportunity.type,
            categoryId: opportunity.categoryId,
            description: opportunity.description,
            eligibility: opportunity.eligibility,
            requirements: opportunity.requirements.join("\n"),
            benefits: opportunity.benefits.join("\n"),
            deadline: toDateTimeLocal(opportunity.deadline),
          });
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Unable to load opportunity information.",
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [opportunityId]);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function save(event) {
    event.preventDefault();
    setError("");
    setIsSaving(true);
    const payload = {
      ...values,
      deadline: new Date(values.deadline).toISOString(),
      requirements: values.requirements
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
      benefits: values.benefits
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
    };
    try {
      if (opportunityId) {
        await organizationService.updateOpportunity(opportunityId, payload);
      } else {
        await organizationService.createOpportunity(payload);
      }
      navigate("/organization/opportunities", { replace: true });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to save the opportunity. Check the form and retry.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="guest-container guest-section organization-page">
      <header className="guest-page-heading">
        <p className="guest-eyebrow">OPPORTUNITY MANAGEMENT</p>
        <h1>{opportunityId ? "Edit opportunity" : "Create opportunity"}</h1>
        <p>
          Provide accurate details so students can decide whether to apply.
        </p>
      </header>
      <OrganizationPageNav />
      {isLoading ? (
        <LoadingState message="Loading opportunity..." />
      ) : error && opportunityId ? (
        <ErrorState title="Opportunity unavailable" message={error} />
      ) : (
        <ContentCard className="organization-panel" title="Opportunity details">
          {error && <p className="organization-message organization-message--error" role="alert">{error}</p>}
          <form className="organization-form" onSubmit={save}>
            <label>
              Title
              <input
                maxLength={255}
                name="title"
                onChange={updateField}
                required
                value={values.title}
              />
            </label>
            <label>
              Type
              <select name="type" onChange={updateField} value={values.type}>
                <option value="scholarship">Scholarship</option>
                <option value="internship">Internship</option>
              </select>
            </label>
            <label>
              Category
              <select
                name="categoryId"
                onChange={updateField}
                required
                value={values.categoryId}
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Deadline
              <input
                name="deadline"
                onChange={updateField}
                required
                type="datetime-local"
                value={values.deadline}
              />
            </label>
            <label className="organization-form-wide">
              Description
              <textarea
                maxLength={10000}
                name="description"
                onChange={updateField}
                required
                rows={6}
                value={values.description}
              />
            </label>
            <label className="organization-form-wide">
              Eligibility
              <textarea
                maxLength={10000}
                name="eligibility"
                onChange={updateField}
                required
                rows={4}
                value={values.eligibility}
              />
            </label>
            <label className="organization-form-wide">
              Requirements (one per line)
              <textarea
                maxLength={15000}
                name="requirements"
                onChange={updateField}
                required
                rows={4}
                value={values.requirements}
              />
            </label>
            <label className="organization-form-wide">
              Benefits (one per line)
              <textarea
                maxLength={15000}
                name="benefits"
                onChange={updateField}
                required
                rows={4}
                value={values.benefits}
              />
            </label>
            <div className="organization-form-actions organization-form-wide">
              <Link
                className="guest-button guest-button--secondary"
                to="/organization/opportunities"
              >
                Cancel
              </Link>
              <button
                className="guest-button guest-button--primary"
                disabled={isSaving}
                type="submit"
              >
                {isSaving ? "Saving..." : "Save as draft"}
              </button>
            </div>
            <p className="organization-form-note organization-form-wide">
              New opportunities are saved as drafts. Publish them from your
              opportunities list when ready.
            </p>
          </form>
        </ContentCard>
      )}
    </main>
  );
}

export default OrganizationOpportunityForm;
