import ContentCard from "../../components/ContentCard";

function AboutPage() {
  return (
    <main className="guest-container guest-section guest-prose">
      <ContentCard className="guest-about-card" title="About us" titleLevel={1}>
        <span className="guest-eyebrow">ABOUT THE PORTAL</span>
        <h2>Opportunities for your next step.</h2>
        <p>
          The Scholarship &amp; Internship Portal helps students discover
          scholarship and internship opportunities that support their education
          and career goals.
        </p>
        <p>
          Guests can explore available opportunities and review their eligibility,
          requirements, benefits, and deadlines.
        </p>
      </ContentCard>
    </main>
  );
}

export default AboutPage;
