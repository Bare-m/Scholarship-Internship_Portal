import { useState } from "react";
import { useStudentDemo } from "../context/useStudentDemo";
import "../styles/profile.css";

const personalFields = [
  { name: "fullName", label: "Full name", type: "text", required: true },
  { name: "email", label: "Email address", type: "email", required: true },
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

function Profile() {
  const { profile, updateProfile } = useStudentDemo();
  const [draft, setDraft] = useState(profile);
  const [message, setMessage] = useState("");

  function updateField(event) {
    const { name, value } = event.target;
    setDraft((currentProfile) => ({ ...currentProfile, [name]: value }));
    setMessage("");
  }

  function saveProfile(event) {
    event.preventDefault();
    updateProfile(draft);
    setMessage("Profile saved for this demo session.");
  }

  return (
    <section className="student-page profile-page">
      <div className="student-page-heading">
        <div>
          <span className="eyebrow">STUDENT ACCOUNT</span>
          <h1>Your profile</h1>
          <p>Keep your personal and educational information up to date.</p>
        </div>
        <span className="student-demo-tag">Demo mode</span>
      </div>

      <form className="profile-form" onSubmit={saveProfile}>
        <section className="profile-section" aria-labelledby="personal-heading">
          <div className="profile-section-heading">
            <h2 id="personal-heading">Personal information</h2>
            <p>Basic details used to personalize your student account.</p>
          </div>
          <div className="profile-fields">
            {personalFields.map((field) => (
              <label className="profile-field" htmlFor={field.name} key={field.name}>
                <span>{field.label}{field.required && <span aria-hidden="true"> *</span>}</span>
                <input
                  autoComplete={field.name === "fullName" ? "name" : undefined}
                  id={field.name}
                  name={field.name}
                  onChange={updateField}
                  required={field.required}
                  type={field.type}
                  value={draft[field.name]}
                />
              </label>
            ))}
          </div>
        </section>

        <section className="profile-section" aria-labelledby="education-heading">
          <div className="profile-section-heading">
            <h2 id="education-heading">Educational information</h2>
            <p>Add your current studies and academic background.</p>
          </div>
          <div className="profile-fields">
            {educationFields.map((field) => (
              <label className="profile-field" htmlFor={field.name} key={field.name}>
                <span>{field.label}</span>
                <input
                  id={field.name}
                  name={field.name}
                  onChange={updateField}
                  type={field.type}
                  value={draft[field.name]}
                />
              </label>
            ))}
            <label className="profile-field profile-field-wide" htmlFor="bio">
              <span>About you</span>
              <textarea
                id="bio"
                name="bio"
                onChange={updateField}
                rows="4"
                value={draft.bio}
              />
            </label>
          </div>
        </section>

        <div className="profile-form-actions">
          <p aria-live="polite" className="profile-save-message">{message}</p>
          <button className="student-primary-button" type="submit">Save profile</button>
        </div>
      </form>
    </section>
  );
}

export default Profile;
