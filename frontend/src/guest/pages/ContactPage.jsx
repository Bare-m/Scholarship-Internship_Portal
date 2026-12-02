import { useEffect, useState } from "react";
import ContentCard from "../../components/ContentCard";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import LoadingState from "../../components/LoadingState";
import guestService from "../services/guestService";

function ContactPage() {
  const [contact, setContact] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;
    guestService
      .getContact()
      .then((details) => {
        if (isMounted) {
          setContact(details);
        }
      })
      .catch((requestError) => {
        if (isMounted) {
          setError(
            requestError.response?.data?.message ||
              requestError.message ||
              "Please try again later.",
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="guest-container guest-section guest-prose">
      <ContentCard title="Contact us" titleLevel={1}>
        <span className="guest-eyebrow">CONTACT</span>
        <h2>Get in touch</h2>
        {isLoading ? (
          <LoadingState message="Loading contact information..." />
        ) : error ? (
          <ErrorState
            title="Unable to load contact information"
            message={error}
          />
        ) : contact?.email ? (
          <p>
            Email the portal team at{" "}
            <a href={`mailto:${contact.email}`}>{contact.email}</a>.
          </p>
        ) : (
          <EmptyState title="Contact information unavailable">
            Please try again later.
          </EmptyState>
        )}
      </ContentCard>
    </main>
  );
}

export default ContactPage;
